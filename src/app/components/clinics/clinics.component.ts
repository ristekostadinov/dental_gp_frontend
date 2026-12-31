import { ChangeDetectionStrategy, Component, computed, inject, Input, signal } from '@angular/core';
import { map } from 'rxjs';
import { ResourceDTO } from '../../domains/Resource';
import { ResourceService } from '../../services/resource.service';
import { ListPageComponent } from '../shared/list-page/list-page.component';
import { ALL_ROWS, matches, RecordList } from '../shared/record-list';
import { ClinicPanelComponent } from './clinic-panel.component';

/** The backend still calls clinics resources. */
@Component({
  selector: 'app-clinics',
  imports: [ListPageComponent, ClinicPanelComponent],
  template: `
    <app-list-page
      title="Clinics" i18n-title
      addLabel="Add clinic" i18n-addLabel
      searchLabel="Search by name or address" i18n-searchLabel
      link="/clinics"
      [columns]="columns"
      [rows]="rows()"
      [failed]="list.failed()"
      [selected]="id"
      [(query)]="query"
      (retry)="list.load()"
    >
      <ng-container count i18n>{rows()?.length, plural, =1 {1 clinic} other {{{ rows()?.length }} clinics}}</ng-container>
      @if (id) {
        <app-clinic-panel panel [id]="id" (changed)="list.load()" />
      }
    </app-list-page>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class ClinicsComponent {
  @Input() id?: string;
  private service = inject(ResourceService);
  columns = [$localize`Name`, $localize`Address`, $localize`Description`];
  query = signal('');
  list = new RecordList<ResourceDTO>(() => this.service.findAll(0, ALL_ROWS).pipe(map((page) => page.content)));
  rows = computed(
    () =>
      this.list
        .items()
        ?.filter((clinic) => matches(this.query(), clinic.name, clinic.address))
        .map((clinic) => ({
          id: clinic.id,
          cells: [clinic.name, clinic.address, clinic.description],
          summary: clinic.address,
        })) ?? null
  );

  constructor() {
    this.list.load();
  }
}

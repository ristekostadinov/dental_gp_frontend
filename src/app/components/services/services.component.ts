import { ChangeDetectionStrategy, Component, computed, inject, Input, signal } from '@angular/core';
import { map } from 'rxjs';
import { DentalServiceDTO } from '../../domains/DentalService';
import { DentalServiceManager } from '../../services/dental.service.manager';
import { ListPageComponent } from '../shared/list-page/list-page.component';
import { ALL_ROWS, matches, RecordList } from '../shared/record-list';
import { ServicePanelComponent } from './service-panel.component';

@Component({
  selector: 'app-services',
  imports: [ListPageComponent, ServicePanelComponent],
  template: `
    <app-list-page
      title="Services" i18n-title
      addLabel="Add service" i18n-addLabel
      searchLabel="Search by name" i18n-searchLabel
      link="/services"
      [columns]="columns"
      [rows]="rows()"
      [failed]="list.failed()"
      [selected]="id"
      [pageSize]="12"
      [(query)]="query"
      (retry)="list.load()"
    >
      <ng-container count i18n>{rows()?.length, plural, =1 {1 service} other {{{ rows()?.length }} services}}</ng-container>
      @if (id) {
        <app-service-panel panel [id]="id" (changed)="list.load()" />
      }
    </app-list-page>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class ServicesComponent {
  @Input() id?: string;
  private service = inject(DentalServiceManager);
  columns = [$localize`Name`];
  query = signal('');
  list = new RecordList<DentalServiceDTO>(() => this.service.findAll(0, ALL_ROWS).pipe(map((page) => page.content)));
  rows = computed(
    () =>
      this.list
        .items()
        ?.filter((service) => matches(this.query(), service.name))
        .map((service) => ({ id: service.id, cells: [service.name] })) ?? null
  );

  constructor() {
    this.list.load();
  }
}

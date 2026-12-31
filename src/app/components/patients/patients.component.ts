import { ChangeDetectionStrategy, Component, computed, inject, Input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PatientDTO } from '../../domains/Patient';
import { PatientService } from '../../services/patient.service';
import { ListPageComponent } from '../shared/list-page/list-page.component';
import { matches, RecordList } from '../shared/record-list';
import { PatientPanelComponent } from './patient-panel.component';

@Component({
  selector: 'app-patients',
  imports: [FormsModule, ListPageComponent, PatientPanelComponent],
  template: `
    <app-list-page
      title="Patients" i18n-title
      addLabel="Add patient" i18n-addLabel
      searchLabel="Search by name" i18n-searchLabel
      link="/patients"
      [columns]="columns"
      [rows]="rows()"
      [failed]="list.failed()"
      [selected]="id"
      [(query)]="query"
      (retry)="list.load()"
    >
      <div filter>
        <label for="insurance" class="field-label" i18n>Insurance</label>
        <select id="insurance" class="field min-w-[170px]" [(ngModel)]="insured">
          <option value="" i18n>All</option>
          <option value="yes" i18n>Insured</option>
          <option value="no" i18n>Not insured</option>
        </select>
      </div>
      <ng-container count i18n>{rows()?.length, plural, =1 {1 patient} other {{{ rows()?.length }} patients}}</ng-container>
      @if (id) {
        <app-patient-panel panel [id]="id" (changed)="list.load()" />
      }
    </app-list-page>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class PatientsComponent {
  @Input() id?: string;
  private service = inject(PatientService);
  columns = [$localize`Name`, $localize`Insurance`];
  query = signal('');
  insured = signal<'' | 'yes' | 'no'>('');
  list = new RecordList<PatientDTO>(() => this.service.findAll());
  rows = computed(
    () =>
      this.list
        .items()
        ?.filter((patient) => !this.insured() || patient.insurance === (this.insured() === 'yes'))
        .filter((patient) => matches(this.query(), `${patient.firstName} ${patient.lastName}`))
        .map((patient) => {
          const insurance = patient.insurance ? $localize`Insured` : $localize`Not insured`;
          return { id: patient.id, cells: [`${patient.firstName} ${patient.lastName}`, insurance], summary: insurance };
        }) ?? null
  );

  constructor() {
    this.list.load();
  }
}

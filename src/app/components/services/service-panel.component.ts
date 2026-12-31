import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DentalService, IDentalServiceForm } from '../../domains/DentalService';
import { DentalServiceManager } from '../../services/dental.service.manager';
import { FieldErrorComponent } from '../shared/field-error/field-error.component';
import { RecordForm } from '../shared/record-form';
import { RecordPanelComponent } from '../shared/record-panel/record-panel.component';

@Component({
  selector: 'app-service-panel',
  imports: [ReactiveFormsModule, FieldErrorComponent, RecordPanelComponent],
  template: `
    <app-record-panel
      [state]="this"
      [title]="isNew ? addTitle : editTitle"
      backLabel="All services" i18n-backLabel
      deleteLabel="Delete service" i18n-deleteLabel
      [name]="record()?.name ?? ''"
    >
      <div [formGroup]="form">
        <label for="name" class="field-label" i18n>Name</label>
        <input id="name" formControlName="name" class="field" />
        <app-field-error [control]="form.controls.name" />
      </div>
    </app-record-panel>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class ServicePanelComponent extends RecordForm<DentalService> {
  readonly link = '/services';
  readonly addTitle = $localize`Add service`;
  readonly editTitle = $localize`Edit service`;
  readonly form = new FormGroup<IDentalServiceForm>({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });
  private service = inject(DentalServiceManager);

  protected fetch = (id: string) => this.service.findById(id);
  protected fill = (service: DentalService) => this.form.patchValue(service);
  protected create = () => this.service.save(this.form.getRawValue());
  protected update = (id: string) => this.service.edit(id, this.form.getRawValue());
  protected remove = (id: string) => this.service.delete(id);
}

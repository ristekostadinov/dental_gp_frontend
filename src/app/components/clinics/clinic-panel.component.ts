import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { IResourceForm, Resource } from '../../domains/Resource';
import { ResourceService } from '../../services/resource.service';
import { FieldErrorComponent } from '../shared/field-error/field-error.component';
import { RecordForm } from '../shared/record-form';
import { RecordPanelComponent } from '../shared/record-panel/record-panel.component';

@Component({
  selector: 'app-clinic-panel',
  imports: [ReactiveFormsModule, FieldErrorComponent, RecordPanelComponent],
  template: `
    <app-record-panel
      [state]="this"
      [title]="isNew ? addTitle : editTitle"
      backLabel="All clinics" i18n-backLabel
      deleteLabel="Delete clinic" i18n-deleteLabel
      [name]="record()?.name ?? ''"
    >
      <div [formGroup]="form" class="space-y-4">
        <div>
          <label for="name" class="field-label" i18n>Name</label>
          <input id="name" autocomplete="off" formControlName="name" class="field" />
          <app-field-error [control]="form.controls.name" />
        </div>
        <div>
          <label for="address" class="field-label" i18n>Address</label>
          <input id="address" autocomplete="off" formControlName="address" class="field" />
          <app-field-error [control]="form.controls.address" />
        </div>
        <div>
          <label for="description" class="field-label" i18n>Description</label>
          <textarea id="description" rows="3" formControlName="description" class="field" aria-describedby="description-hint"></textarea>
          <app-field-error [control]="form.controls.description" />
          <p id="description-hint" class="hint" i18n>Patients see this when they choose a clinic.</p>
        </div>
      </div>
    </app-record-panel>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class ClinicPanelComponent extends RecordForm<Resource> {
  readonly link = '/clinics';
  readonly addTitle = $localize`Add clinic`;
  readonly editTitle = $localize`Edit clinic`;
  readonly form = new FormGroup<IResourceForm>({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    address: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    description: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });
  private service = inject(ResourceService);

  protected fetch = (id: string) => this.service.findById(id);
  protected fill = (clinic: Resource) => this.form.patchValue(clinic);
  protected create = () => this.service.save(this.form.getRawValue());
  protected update = (id: string) => this.service.edit(id, this.form.getRawValue());
  protected remove = (id: string) => this.service.delete(id);
}

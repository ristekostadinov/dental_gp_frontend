import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Patient, PatientRequest } from '../../domains/Patient';
import { PatientService } from '../../services/patient.service';
import { FieldErrorComponent } from '../shared/field-error/field-error.component';
import { RecordForm } from '../shared/record-form';
import { RecordPanelComponent } from '../shared/record-panel/record-panel.component';

@Component({
  selector: 'app-patient-panel',
  imports: [ReactiveFormsModule, FieldErrorComponent, RecordPanelComponent],
  templateUrl: './patient-panel.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class PatientPanelComponent extends RecordForm<Patient> {
  readonly link = '/patients';
  readonly addTitle = $localize`Add patient`;
  readonly editTitle = $localize`Edit patient`;
  readonly form = new FormGroup({
    firstName: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    lastName: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    phoneNumber: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern('[- +()0-9]+')] }),
    insurance: new FormControl(true, { nonNullable: true }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(8)] }),
  });
  private service = inject(PatientService);

  get name(): string {
    const patient = this.record();
    return patient ? `${patient.firstName} ${patient.lastName}` : '';
  }

  override load(): void {
    super.load();
    // The backend only accepts a password for a new patient
    this.isNew ? this.form.controls.password.enable() : this.form.controls.password.disable();
  }

  protected fetch = (id: string) => this.service.findById(id);
  protected fill = (patient: Patient) => this.form.patchValue({ ...patient, phoneNumber: patient.phoneNumber ?? '' });
  protected create = () => this.service.save(this.form.getRawValue());
  protected update = (id: string) => this.service.edit(id, this.form.value as PatientRequest);
  protected remove = (id: string) => this.service.delete(id);

  protected override errorFor(error: HttpErrorResponse, deleting: boolean): string {
    if (error.status === 403) {
      return $localize`This patient also has a staff account, so only change them under Users.`;
    }
    return !deleting && error.status === 400
      ? $localize`This email is already used by another account.`
      : super.errorFor(error, deleting);
  }
}

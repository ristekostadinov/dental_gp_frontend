import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { AbstractControl } from '@angular/forms';

/** Says what is wrong with a form field once the user has left it or tried to save. */
@Component({
  selector: 'app-field-error',
  template: `
    @if (control.touched && control.errors; as errors) {
      <p class="mt-1.5 text-sm text-danger">
        @if (errors['required']) {
          <ng-container i18n>Fill in this field.</ng-container>
        } @else if (errors['email']) {
          <ng-container i18n>Enter a valid email address.</ng-container>
        } @else if (errors['minlength']) {
          <ng-container i18n>Use at least {{ errors['minlength'].requiredLength }} characters.</ng-container>
        } @else if (errors['pattern']) {
          <ng-container i18n>Use only digits, spaces and + - ( ).</ng-container>
        }
      </p>
    }
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class FieldErrorComponent {
  @Input({ required: true }) control!: AbstractControl;
}

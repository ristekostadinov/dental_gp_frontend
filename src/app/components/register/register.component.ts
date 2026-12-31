import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { AuthLayoutComponent } from '../shared/auth-layout/auth-layout.component';
import { FieldErrorComponent } from '../shared/field-error/field-error.component';

const required = () => new FormControl('', { nonNullable: true, validators: [Validators.required] });

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink, AuthLayoutComponent, FieldErrorComponent],
  templateUrl: './register.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class RegisterComponent {
  busy = signal(false);
  failed = signal(false);

  signupForm = new FormGroup({
    firstName: required(),
    lastName: required(),
    username: required(),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(8)] }),
  });

  constructor(private _router: Router, private _auth: AuthService) {}

  onSubmit() {
    this.failed.set(false);
    if (this.signupForm.invalid) {
      this.signupForm.markAllAsTouched();
      return;
    }
    this.busy.set(true);
    this._auth.signUp(this.signupForm.getRawValue()).subscribe({
      next: () => this._router.navigate(['/login']),
      error: () => {
        this.busy.set(false);
        this.failed.set(true);
      },
    });
  }
}

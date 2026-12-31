import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService, NotStaffError } from '../../services/auth.service';
import { AuthLayoutComponent } from '../shared/auth-layout/auth-layout.component';
import { FieldErrorComponent } from '../shared/field-error/field-error.component';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, AuthLayoutComponent, FieldErrorComponent],
  templateUrl: './login.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class LoginComponent {
  hide = signal(true);
  busy = signal(false);
  error = signal('');

  loginForm = new FormGroup({
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  constructor(private _auth: AuthService, private _router: Router) {}

  onSubmit() {
    this.error.set('');
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    const { email, password } = this.loginForm.getRawValue();
    this.busy.set(true);
    this._auth.login(email, password).subscribe({
      next: () => this._router.navigate(['/appointments']),
      error: (err: unknown) => {
        this.busy.set(false);
        this.error.set(this.messageFor(err));
      },
    });
  }

  private messageFor(err: unknown): string {
    if (err instanceof NotStaffError) {
      return $localize`This account is for patients. Ask an admin for staff access.`;
    }
    if (err instanceof HttpErrorResponse && err.status === 401) {
      return $localize`Wrong email or password.`;
    }
    return $localize`Logging in didn't work. Try again in a moment.`;
  }
}

import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { api, setUp } from '../../testing';
import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  let http: HttpTestingController;
  let fixture: ComponentFixture<LoginComponent>;

  beforeEach(() => {
    http = setUp();
    fixture = TestBed.createComponent(LoginComponent);
    fixture.componentInstance.loginForm.setValue({ email: 'a@example.com', password: 'secret123' });
    fixture.componentInstance.onSubmit();
  });

  it('stores the user after logging in', () => {
    const user = { token: 't', username: 'a', email: 'a@example.com', roles: [{ id: 3, name: 'CLINIC_STAFF' }] };
    http.expectOne(api('v1/auth/sign_in')).flush(user);
    expect(JSON.parse(localStorage.getItem('currentUser')!)).toEqual(user);
  });

  it('turns patients away', () => {
    http.expectOne(api('v1/auth/sign_in')).flush({ token: 't', roles: [{ id: 4, name: 'PATIENT' }] });
    fixture.detectChanges();
    expect(localStorage.getItem('currentUser')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('This account is for patients.');
  });

  it('says when the password is wrong', () => {
    http.expectOne(api('v1/auth/sign_in')).flush('no', { status: 401, statusText: 'Unauthorized' });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Wrong email or password.');
  });
});

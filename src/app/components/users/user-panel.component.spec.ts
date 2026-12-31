import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Role, RoleName } from '../../domains/Role';
import { api, page, setUp } from '../../testing';
import { UserPanelComponent } from './user-panel.component';

const ROLES: Role[] = [
  { id: 1, name: 'SUPER_ADMIN' },
  { id: 2, name: 'ADMIN' },
  { id: 3, name: 'CLINIC_STAFF' },
  { id: 4, name: 'PATIENT' },
];

describe('UserPanelComponent', () => {
  let http: HttpTestingController;
  let fixture: ComponentFixture<UserPanelComponent>;

  function open(actor: RoleName, roles: RoleName[], email = 'other@example.com') {
    http = setUp(actor);
    fixture = TestBed.createComponent(UserPanelComponent);
    fixture.componentRef.setInput('id', '9');
    fixture.detectChanges();
    const user = { id: 9, firstName: 'A', lastName: 'B', username: 'a.b', email, clinicId: 5 };
    http.expectOne(api('users/9')).flush({ ...user, roles: ROLES.filter((role) => roles.includes(role.name)) });
    http.expectOne(api('resources')).flush(page([{ id: 5, name: 'Nikol Dent' }]));
    fixture.detectChanges();
  }

  function saved() {
    fixture.componentInstance.save();
    http.expectOne(api('roles')).flush(ROLES);
    return http.expectOne((request) => request.method === 'PUT').request.body;
  }

  it('lets an admin look at another admin but not change them', () => {
    open('ADMIN', ['ADMIN']);
    expect(fixture.nativeElement.textContent).toContain('Only the super admin can change admin accounts.');
    expect(fixture.nativeElement.querySelector('button')).toBeNull();
  });

  it('lets admins edit themselves, but not delete themselves or change their role', () => {
    open('ADMIN', ['ADMIN'], 'me@example.com');
    expect(fixture.nativeElement.querySelector('[type=radio]')).toBeNull();
    expect(fixture.nativeElement.textContent).not.toContain('Delete user');
    expect(saved().rolesId).toEqual([2]);
  });

  it('keeps the patient role of clinic staff', () => {
    open('ADMIN', ['CLINIC_STAFF', 'PATIENT']);
    const body = saved();
    expect(body.rolesId.sort()).toEqual([3, 4]);
    expect(body.clinicId).toBe(5);
    expect(body.password).toBe('');
  });

  it('lets the super admin promote staff, which removes their clinic', () => {
    open('SUPER_ADMIN', ['CLINIC_STAFF']);
    fixture.componentInstance.form.controls.role.setValue('ADMIN');
    const body = saved();
    expect(body.rolesId).toEqual([2]);
    expect(body.clinicId).toBeNull();
  });
});

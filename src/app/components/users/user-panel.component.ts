import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin, map, Observable, of, switchMap } from 'rxjs';
import { ResourceDTO } from '../../domains/Resource';
import { Role, RoleName } from '../../domains/Role';
import { User, UserRequest } from '../../domains/User';
import { AuthService } from '../../services/auth.service';
import { ResourceService } from '../../services/resource.service';
import { RoleService } from '../../services/role.service';
import { UserService } from '../../services/user.service';
import { FieldErrorComponent } from '../shared/field-error/field-error.component';
import { RecordForm } from '../shared/record-form';
import { ALL_ROWS } from '../shared/record-list';
import { RecordPanelComponent } from '../shared/record-panel/record-panel.component';

type StaffRole = Extract<RoleName, 'ADMIN' | 'CLINIC_STAFF'>;

@Component({
  selector: 'app-user-panel',
  imports: [ReactiveFormsModule, FieldErrorComponent, RecordPanelComponent],
  templateUrl: './user-panel.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class UserPanelComponent extends RecordForm<User> {
  readonly link = '/users';
  readonly deleteLabel = $localize`Delete user`;
  readonly form = new FormGroup({
    firstName: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    lastName: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    username: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    role: new FormControl<StaffRole>('CLINIC_STAFF', { nonNullable: true }),
    clinicId: new FormControl<number | null>(null),
    password: new FormControl('', { nonNullable: true }),
  });
  clinics: ResourceDTO[] = [];
  private roles: Role[] = [];
  private users = inject(UserService);
  private roleService = inject(RoleService);
  private clinicService = inject(ResourceService);
  protected auth = inject(AuthService);

  constructor() {
    super();
    this.form.controls.role.valueChanges.subscribe((role) => this.requireClinic(role === 'CLINIC_STAFF'));
  }

  get title(): string {
    if (this.isNew) return $localize`Add user`;
    return this.readOnly ? $localize`Admin account` : $localize`Edit user`;
  }

  get name(): string {
    const user = this.record();
    return user ? `${user.firstName} ${user.lastName}` : '';
  }

  /** The backend applies the same rules; this only avoids offering what it would refuse. */
  get readOnly(): boolean {
    return this.isPlatformAdmin && !this.isSelf && !this.auth.isSuperAdmin;
  }

  get canDelete(): boolean {
    return !this.readOnly && !this.isSelf;
  }

  /** Role changes that would touch admins are for the super admin, whose own role never changes here. */
  get canChangeRole(): boolean {
    return !this.has('SUPER_ADMIN') && (!this.has('ADMIN') || this.auth.isSuperAdmin);
  }

  private get isPlatformAdmin(): boolean {
    return this.has('ADMIN') || this.has('SUPER_ADMIN');
  }

  private get isSelf(): boolean {
    return this.record()?.email === this.auth.currentUserValue?.email;
  }

  private has(role: RoleName): boolean {
    return this.record()?.roles.some((held) => held.name === role) ?? false;
  }

  override load(): void {
    super.load();
    const password = this.form.controls.password;
    password.setValidators(this.isNew ? [Validators.required, Validators.minLength(8)] : [Validators.minLength(8)]);
    password.updateValueAndValidity();
    if (this.isNew && !this.clinics.length) {
      this.fetchClinics().subscribe((clinics) => (this.clinics = clinics));
    }
  }

  protected fetch(id: string): Observable<User> {
    return forkJoin([this.users.findById(id), this.fetchClinics()]).pipe(
      map(([user, clinics]) => {
        this.clinics = clinics;
        return user;
      })
    );
  }

  protected fill(user: User): void {
    this.form.patchValue({ ...user, role: this.isPlatformAdmin ? 'ADMIN' : 'CLINIC_STAFF' });
  }

  protected create(): Observable<User> {
    return this.request().pipe(switchMap((request) => this.users.save(request)));
  }

  protected update(id: string): Observable<User> {
    return this.request().pipe(switchMap((request) => this.users.update(id, request)));
  }

  protected remove(id: string): Observable<unknown> {
    return this.users.delete(id);
  }

  protected override errorFor(error: HttpErrorResponse, deleting: boolean): string {
    return !deleting && error.status === 400
      ? $localize`This email is already used by another account.`
      : super.errorFor(error, deleting);
  }

  private fetchClinics(): Observable<ResourceDTO[]> {
    return this.clinics.length
      ? of(this.clinics)
      : this.clinicService.findAll(0, ALL_ROWS).pipe(map((page) => page.content));
  }

  private requireClinic(required: boolean): void {
    this.form.controls.clinicId.setValidators(required ? [Validators.required] : []);
    this.form.controls.clinicId.updateValueAndValidity();
  }

  private request(): Observable<UserRequest> {
    const { role, clinicId, ...details } = this.form.getRawValue();
    const roles$ = this.roles.length ? of(this.roles) : this.roleService.findAll();
    return roles$.pipe(
      map((roles) => {
        this.roles = roles;
        return { ...details, clinicId: role === 'CLINIC_STAFF' ? clinicId : null, rolesId: this.roleIds(role, roles) };
      })
    );
  }

  /** Swaps only the admin or staff role. Someone who is also a patient stays one. */
  private roleIds(chosen: StaffRole, roles: Role[]): number[] {
    const held = this.record()?.roles ?? [];
    if (held.length && !this.canChangeRole) {
      return held.map((role) => role.id);
    }
    const kept = held.filter((role) => role.name !== 'ADMIN' && role.name !== 'CLINIC_STAFF');
    return [...kept, ...roles.filter((role) => role.name === chosen)].map((role) => role.id);
  }
}

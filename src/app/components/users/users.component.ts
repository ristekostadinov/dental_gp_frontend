import { ChangeDetectionStrategy, Component, computed, inject, Input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { roleLabel, RoleName } from '../../domains/Role';
import { UserDTO } from '../../domains/User';
import { UserService } from '../../services/user.service';
import { ListPageComponent } from '../shared/list-page/list-page.component';
import { matches, RecordList } from '../shared/record-list';
import { UserPanelComponent } from './user-panel.component';

/** Staff accounts. Patients have their own section. */
@Component({
  selector: 'app-users',
  imports: [FormsModule, ListPageComponent, UserPanelComponent],
  template: `
    <app-list-page
      title="Users" i18n-title
      addLabel="Add user" i18n-addLabel
      searchLabel="Search by username" i18n-searchLabel
      link="/users"
      [columns]="columns"
      [rows]="rows()"
      [failed]="list.failed()"
      [selected]="id"
      [(query)]="query"
      (retry)="list.load()"
    >
      <div filter>
        <label for="role" class="field-label" i18n>Role</label>
        <select id="role" class="field min-w-[170px]" [(ngModel)]="role">
          <option value="" i18n>All</option>
          <option value="ADMIN" i18n>Admin</option>
          <option value="CLINIC_STAFF" i18n>Clinic staff</option>
        </select>
      </div>
      <ng-container count i18n>{rows()?.length, plural, =1 {1 user} other {{{ rows()?.length }} users}}</ng-container>
      @if (id) {
        <app-user-panel panel [id]="id" (changed)="list.load()" />
      }
    </app-list-page>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class UsersComponent {
  @Input() id?: string;
  private service = inject(UserService);
  columns = [$localize`Username`, $localize`Role`];
  query = signal('');
  role = signal<RoleName | ''>('');
  list = new RecordList<UserDTO>(() => this.service.findAll());
  rows = computed(
    () =>
      this.list
        .items()
        ?.filter((user) => !this.role() || user.roles.some((role) => role.name === this.role()))
        .filter((user) => matches(this.query(), user.username))
        .map((user) => ({ id: user.id, cells: [user.username, roleLabel(user.roles)], summary: roleLabel(user.roles) })) ??
      null
  );

  constructor() {
    this.list.load();
  }
}

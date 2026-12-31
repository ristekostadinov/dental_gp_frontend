import { ChangeDetectionStrategy, Component, computed, inject, Input, signal } from '@angular/core';
import { map } from 'rxjs';
import { CategoryDTO } from '../../domains/Category';
import { CategoryService } from '../../services/category.service';
import { ListPageComponent } from '../shared/list-page/list-page.component';
import { ALL_ROWS, matches, RecordList } from '../shared/record-list';
import { CategoryPanelComponent } from './category-panel.component';

@Component({
  selector: 'app-categories',
  imports: [ListPageComponent, CategoryPanelComponent],
  template: `
    <app-list-page
      title="Categories" i18n-title
      addLabel="Add category" i18n-addLabel
      searchLabel="Search by name" i18n-searchLabel
      link="/categories"
      [columns]="columns"
      [rows]="rows()"
      [failed]="list.failed()"
      [selected]="id"
      [(query)]="query"
      (retry)="list.load()"
    >
      <ng-container count i18n>{rows()?.length, plural, =1 {1 category} other {{{ rows()?.length }} categories}}</ng-container>
      @if (id) {
        <app-category-panel panel [id]="id" (changed)="list.load()" />
      }
    </app-list-page>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class CategoriesComponent {
  @Input() id?: string;
  private service = inject(CategoryService);
  columns = [$localize`Name`];
  query = signal('');
  list = new RecordList<CategoryDTO>(() => this.service.findAll(0, ALL_ROWS).pipe(map((page) => page.content)));
  rows = computed(
    () =>
      this.list
        .items()
        ?.filter((category) => matches(this.query(), category.name))
        .map((category) => ({ id: category.id, cells: [category.name] })) ?? null
  );

  constructor() {
    this.list.load();
  }
}

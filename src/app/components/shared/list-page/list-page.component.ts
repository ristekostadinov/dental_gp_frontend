import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, model, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

export interface ListRow {
  id: number;
  /** One text per column. The first one is the record's name. */
  cells: string[];
  /** Shown under the name on phones, where there are no columns. */
  summary?: string;
}

/**
 * The layout every admin section shares: a title, a searchable list, and a panel beside it for the
 * selected record. The parent filters the rows and passes what goes in the `count`, `filter` and
 * `panel` slots.
 */
@Component({
  selector: 'app-list-page',
  imports: [FormsModule, RouterLink],
  templateUrl: './list-page.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class ListPageComponent {
  title = input.required<string>();
  addLabel = input.required<string>();
  searchLabel = input.required<string>();
  columns = input.required<string[]>();
  /** The section's address, such as /patients. */
  link = input.required<string>();
  /** Null while loading. */
  rows = input.required<ListRow[] | null>();
  failed = input(false);
  /** The id in the address: undefined when no panel is open, 'new' when adding. */
  selected = input<string>();
  pageSize = input(20);
  query = model('');
  retry = output<void>();

  page = linkedSignal<number | undefined, number>({ source: () => this.rows()?.length, computation: () => 0 });
  first = computed(() => this.page() * this.pageSize());
  total = computed(() => this.rows()?.length ?? 0);
  last = computed(() => Math.min(this.first() + this.pageSize(), this.total()));
  visibleRows = computed(() => this.rows()?.slice(this.first(), this.last()) ?? []);
}

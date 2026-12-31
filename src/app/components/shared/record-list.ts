import { signal } from '@angular/core';
import { Observable } from 'rxjs';

/** The backend has no search or filters, so sections load everything and filter in the browser. */
export const ALL_ROWS = 10000;

/** A section's records: null until the first load finishes. */
export class RecordList<T> {
  readonly items = signal<T[] | null>(null);
  readonly failed = signal(false);

  constructor(private fetch: () => Observable<T[]>) {}

  /** Keeps showing the old rows until the new ones arrive. */
  load(): void {
    this.failed.set(false);
    this.fetch().subscribe({
      next: (items) => this.items.set(items),
      error: () => this.failed.set(true),
    });
  }
}

/** True when any of the texts contains the query, ignoring case and accents (so "kicevo" finds "Kičevo"). */
export function matches(query: string, ...texts: (string | null | undefined)[]): boolean {
  const wanted = simplify(query.trim());
  return texts.some((text) => simplify(text ?? '').includes(wanted));
}

function simplify(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

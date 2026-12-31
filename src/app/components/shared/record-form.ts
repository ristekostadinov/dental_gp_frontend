import { Directive, EventEmitter, inject, Input, OnChanges, OnDestroy, Output, signal, SimpleChanges } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { Observable, Subscription } from 'rxjs';

/**
 * Loading, saving and deleting for the panels that add or edit one record. A panel supplies its form
 * and the requests; the `id` input comes from the address and is 'new' when adding.
 */
@Directive()
export abstract class RecordForm<T extends { id: number }> implements OnChanges, OnDestroy {
  @Input({ required: true }) id!: string;
  /** Something was saved or deleted, so the list is out of date. */
  @Output() changed = new EventEmitter<void>();

  record = signal<T | null>(null);
  loadFailed = signal(false);
  busy = signal(false);
  saved = signal(false);
  error = signal('');

  abstract readonly form: FormGroup;
  /** The section's address, such as /patients. */
  abstract readonly link: string;

  protected abstract fetch(id: string): Observable<T>;
  protected abstract fill(record: T): void;
  protected abstract create(): Observable<T>;
  protected abstract update(id: string): Observable<unknown>;
  protected abstract remove(id: string): Observable<unknown>;

  private router = inject(Router);
  private loading?: Subscription;
  private destroyed = false;

  get isNew(): boolean {
    return this.id === 'new';
  }

  get ready(): boolean {
    return this.isNew || this.record() !== null;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['id']) {
      this.load();
    }
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.loading?.unsubscribe();
  }

  load(): void {
    this.loading?.unsubscribe();
    this.form.reset();
    this.record.set(null);
    this.loadFailed.set(false);
    this.busy.set(false);
    this.saved.set(false);
    this.error.set('');
    if (!this.isNew) {
      this.loading = this.fetch(this.id).subscribe({
        next: (record) => {
          this.record.set(record);
          this.fill(record);
        },
        error: () => this.loadFailed.set(true),
      });
    }
  }

  save(): void {
    this.saved.set(false);
    this.error.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.isNew) {
      this.send(this.create(), (created) => this.router.navigate([this.link, created.id]));
    } else {
      this.send(this.update(this.id), () => {
        this.form.markAsPristine();
        this.saved.set(true);
      });
    }
  }

  delete(): void {
    this.saved.set(false);
    this.error.set('');
    this.send(this.remove(this.id), () => this.router.navigate([this.link]), true);
  }

  /** The message for a failed save or delete. Panels override it where they can be more precise. */
  protected errorFor(error: HttpErrorResponse, deleting: boolean): string {
    if (error.status === 403) {
      return $localize`You aren't allowed to do this.`;
    }
    if (error.status === 0) {
      return $localize`The server can't be reached. Try again in a moment.`;
    }
    return deleting
      ? $localize`It couldn't be deleted. It may still be in use.`
      : $localize`The changes couldn't be saved. Check the fields and try again.`;
  }

  private send<R>(request: Observable<R>, done: (result: R) => void, deleting = false): void {
    const id = this.id;
    this.busy.set(true);
    request.subscribe({
      next: (result) => {
        this.changed.emit();
        // The user may have opened another record in the meantime
        if (!this.destroyed && this.id === id) {
          this.busy.set(false);
          done(result);
        }
      },
      error: (error: HttpErrorResponse) => {
        if (this.id === id) {
          this.busy.set(false);
          this.error.set(this.errorFor(error, deleting));
        }
      },
    });
  }
}

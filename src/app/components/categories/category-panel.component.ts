import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Category, ICategoryForm } from '../../domains/Category';
import { CategoryService } from '../../services/category.service';
import { FieldErrorComponent } from '../shared/field-error/field-error.component';
import { RecordForm } from '../shared/record-form';
import { RecordPanelComponent } from '../shared/record-panel/record-panel.component';

@Component({
  selector: 'app-category-panel',
  imports: [ReactiveFormsModule, FieldErrorComponent, RecordPanelComponent],
  template: `
    <app-record-panel
      [state]="this"
      [title]="isNew ? addTitle : editTitle"
      backLabel="All categories" i18n-backLabel
      deleteLabel="Delete category" i18n-deleteLabel
      [name]="record()?.name ?? ''"
    >
      <div [formGroup]="form">
        <label for="name" class="field-label" i18n>Name</label>
        <input id="name" formControlName="name" class="field" />
        <app-field-error [control]="form.controls.name" />
      </div>
    </app-record-panel>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class CategoryPanelComponent extends RecordForm<Category> {
  readonly link = '/categories';
  readonly addTitle = $localize`Add category`;
  readonly editTitle = $localize`Edit category`;
  readonly form = new FormGroup<ICategoryForm>({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });
  private service = inject(CategoryService);

  protected fetch = (id: string) => this.service.findById(id);
  protected fill = (category: Category) => this.form.patchValue(category);
  protected create = () => this.service.save(this.form.getRawValue());
  protected update = (id: string) => this.service.edit(id, this.form.getRawValue());
  protected remove = (id: string) => this.service.delete(id);

  protected override errorFor(error: HttpErrorResponse, deleting: boolean): string {
    return deleting && error.status === 409
      ? $localize`To delete this category, first move its services to another one.`
      : super.errorFor(error, deleting);
  }
}

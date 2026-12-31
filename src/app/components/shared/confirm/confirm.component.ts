import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, signal } from '@angular/core';

/** A delete or cancel button that asks "are you sure?" in place before it does anything. */
@Component({
  selector: 'app-confirm',
  templateUrl: './confirm.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class ConfirmComponent {
  @Input({ required: true }) label!: string;
  @Input({ required: true }) question!: string;
  @Input({ required: true }) detail!: string;
  @Input({ required: true }) yes!: string;
  @Input({ required: true }) no!: string;
  @Input() busy = false;
  @Output() confirmed = new EventEmitter<void>();

  asking = signal(false);
}

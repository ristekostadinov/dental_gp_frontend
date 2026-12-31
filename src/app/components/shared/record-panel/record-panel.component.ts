import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RecordForm } from '../record-form';
import { ConfirmComponent } from '../confirm/confirm.component';
import { SidePanelComponent } from '../side-panel/side-panel.component';

/**
 * The frame of an add or edit panel: loading and error messages, the save button and the delete
 * question. The fields go inside it.
 */
@Component({
  selector: 'app-record-panel',
  imports: [SidePanelComponent, ConfirmComponent],
  templateUrl: './record-panel.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class RecordPanelComponent {
  @Input({ required: true }) state!: RecordForm<any>;
  @Input({ required: true }) title!: string;
  @Input({ required: true }) backLabel!: string;
  /** Leave out when the record can't be deleted. */
  @Input() deleteLabel = '';
  /** The record's name, for the delete question. */
  @Input() name = '';
  /** Hides the save button when the user may only look. */
  @Input() readOnly = false;

  get question(): string {
    return $localize`Delete ${this.name}?`;
  }
}

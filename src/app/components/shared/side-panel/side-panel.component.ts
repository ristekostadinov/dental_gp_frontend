import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, Input, ViewChild } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * The card for viewing or editing one record. On wide screens it sits beside the list and closes
 * with an X; on narrow ones it replaces the list and has a back button above it.
 */
@Component({
  selector: 'app-side-panel',
  imports: [RouterLink],
  templateUrl: './side-panel.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class SidePanelComponent implements AfterViewInit {
  @Input({ required: true }) title!: string;
  @Input({ required: true }) backLabel!: string;
  @Input({ required: true }) backLink!: string;
  @ViewChild('heading') private heading!: ElementRef<HTMLElement>;

  /** On narrow screens the clicked link has just disappeared, so keyboard users need a new starting point. */
  ngAfterViewInit(): void {
    this.heading.nativeElement.focus({ preventScroll: true });
  }
}

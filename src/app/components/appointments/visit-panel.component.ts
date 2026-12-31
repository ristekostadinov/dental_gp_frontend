import { ChangeDetectionStrategy, Component, inject, input, LOCALE_ID, output, signal } from '@angular/core';
import { Appointment } from '../../domains/Appointment';
import { AppointmentService } from '../../services/appointment.service';
import { ConfirmComponent } from '../shared/confirm/confirm.component';
import { SidePanelComponent } from '../shared/side-panel/side-panel.component';
import { formatDay, formatTime } from './clinic-time';
import { Visit } from './visit';

@Component({
  selector: 'app-visit-panel',
  imports: [SidePanelComponent, ConfirmComponent],
  templateUrl: './visit-panel.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class VisitPanelComponent {
  visit = input.required<Visit>();
  cancelled = output<Appointment>();
  busy = signal(false);
  failed = signal(false);
  time = formatTime;
  private service = inject(AppointmentService);
  private locale = inject(LOCALE_ID);

  get date(): string {
    return formatDay(this.visit().day, this.locale, { weekday: 'long', day: 'numeric', month: 'long' });
  }

  cancel(): void {
    this.busy.set(true);
    this.failed.set(false);
    this.service.cancel(this.visit().id).subscribe({
      next: (appointment) => {
        this.busy.set(false);
        this.cancelled.emit(appointment);
      },
      error: () => {
        this.busy.set(false);
        this.failed.set(true);
      },
    });
  }
}

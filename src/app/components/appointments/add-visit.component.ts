import { ChangeDetectionStrategy, Component, computed, effect, inject, input, LOCALE_ID, model, OnInit, output, signal, untracked } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { map } from 'rxjs';
import { Appointment } from '../../domains/Appointment';
import { DentalServiceDTO } from '../../domains/DentalService';
import { AppointmentService } from '../../services/appointment.service';
import { DentalServiceManager } from '../../services/dental.service.manager';
import { FieldErrorComponent } from '../shared/field-error/field-error.component';
import { ALL_ROWS } from '../shared/record-list';
import { SidePanelComponent } from '../shared/side-panel/side-panel.component';
import { formatDay, formatTime, toInstant } from './clinic-time';
import { CLOSES, OPENS, overlaps, Period, Visit } from './visit';

const STEP = 30;

@Component({
  selector: 'app-add-visit',
  imports: [ReactiveFormsModule, FieldErrorComponent, SidePanelComponent],
  templateUrl: './add-visit.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class AddVisitComponent implements OnInit {
  clinicId = input.required<number>();
  /** The clinic's visits, to warn about overlaps. The backend doesn't check for them. */
  visits = input.required<Visit[]>();
  /** The days of the week on screen. */
  days = input.required<string[]>();
  /** The chosen time, highlighted on the calendar. */
  period = model.required<Period>();
  booked = output<Appointment>();

  services = signal<DentalServiceDTO[]>([]);
  busy = signal(false);
  error = signal('');
  time = formatTime;
  starts = Array.from({ length: (CLOSES - OPENS) / STEP }, (_, i) => OPENS + i * STEP);
  lengths = [30, 60, 90, 120, 150, 180];

  form = new FormGroup({
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    serviceId: new FormControl<number | null>(null, [Validators.required]),
    day: new FormControl('', { nonNullable: true }),
    start: new FormControl(OPENS, { nonNullable: true }),
    length: new FormControl(60, { nonNullable: true }),
  });
  private value = toSignal(this.form.valueChanges.pipe(map(() => this.form.getRawValue())), { initialValue: this.form.getRawValue() });

  conflict = computed(() => this.visits().find((visit) => !visit.cancelled && overlaps(visit, this.period())));

  private appointments = inject(AppointmentService);
  private serviceManager = inject(DentalServiceManager);
  private locale = inject(LOCALE_ID);

  constructor() {
    effect(() => {
      const { day, start, length } = this.value();
      if (day) {
        this.period.set({ day, start, end: start + length });
      }
    });
    // Moving to another week keeps the same weekday
    effect(() => {
      const days = this.days();
      const day = untracked(() => this.form.controls.day.value);
      if (day && !days.includes(day)) {
        this.form.controls.day.setValue(days[(new Date(day).getUTCDay() + 6) % 7]);
      }
    });
  }

  ngOnInit(): void {
    const { day, start, end } = this.period();
    this.form.patchValue({ day, start, length: end - start });
    this.serviceManager.findAll(0, ALL_ROWS).subscribe({
      next: (page) => this.services.set(page.content),
      error: () => this.error.set($localize`The services couldn't be loaded. Close this and try again.`),
    });
  }

  weekday(day: string): string {
    return formatDay(day, this.locale, { weekday: 'long', day: 'numeric', month: 'short' });
  }

  book(): void {
    this.error.set('');
    if (this.form.invalid || this.conflict()) {
      this.form.markAllAsTouched();
      return;
    }
    const { email, serviceId, day, start, length } = this.form.getRawValue();
    this.busy.set(true);
    this.appointments
      .save({
        patientEmail: email,
        dentalServiceId: serviceId!,
        resourceId: this.clinicId(),
        fromDateTime: toInstant(day, start),
        toDateTime: toInstant(day, start + length),
      })
      .subscribe({
        next: (appointment) => this.booked.emit(appointment),
        error: (error: HttpErrorResponse) => {
          this.busy.set(false);
          this.error.set(
            error.status === 404
              ? $localize`No patient has this email. Add them under Patients first.`
              : $localize`The visit couldn't be booked. Try again in a moment.`
          );
        },
      });
  }
}

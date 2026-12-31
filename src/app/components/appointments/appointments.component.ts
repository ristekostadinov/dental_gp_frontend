import { ChangeDetectionStrategy, Component, computed, effect, inject, input, LOCALE_ID, signal, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { Appointment } from '../../domains/Appointment';
import { ResourceDTO } from '../../domains/Resource';
import { AppointmentService } from '../../services/appointment.service';
import { AuthService } from '../../services/auth.service';
import { ResourceService } from '../../services/resource.service';
import { ALL_ROWS, RecordList } from '../shared/record-list';
import { AddVisitComponent } from './add-visit.component';
import { addDays, formatDay, formatTime, mondayOf, today } from './clinic-time';
import { CLOSES, dayItems, OPENS, Period, placeVisits, shortName, toVisit, Visit } from './visit';
import { VisitPanelComponent } from './visit-panel.component';

/** One clinic's visits: a week calendar on wide screens, one day as a list on phones. */
@Component({
  selector: 'app-appointments',
  imports: [FormsModule, RouterLink, AddVisitComponent, VisitPanelComponent],
  templateUrl: './appointments.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class AppointmentsComponent {
  /** The open visit, or 'new' when adding one. */
  id = input<string>();

  private auth = inject(AuthService);
  private router = inject(Router);
  private locale = inject(LOCALE_ID);
  private appointments = inject(AppointmentService);
  private clinicService = inject(ResourceService);

  /** Staff can't add visits yet: the backend doesn't tell the app which clinic they work at. */
  isAdmin = this.auth.isAdmin;
  list = new RecordList<Appointment>(() => this.appointments.findAll());
  clinicList = new RecordList<ResourceDTO>(() =>
    this.clinicService.findAll(0, ALL_ROWS).pipe(map((page) => page.content))
  );
  chosenClinic = signal<number | null>(null);
  /** Null for clinic staff, who only receive their own clinic's visits. */
  clinicId = computed(() => (this.isAdmin ? this.chosenClinic() ?? this.clinicList.items()?.[0]?.id ?? null : null));
  staffClinicName = computed(() => (this.isAdmin ? null : this.list.items()?.find((item) => item.clinicName)?.clinicName));
  showCancelled = signal(false);
  day = signal(today());
  period = signal<Period>({ day: today(), start: OPENS, end: OPENS + 60 });

  readonly today = today();
  time = formatTime;
  shortName = shortName;

  days = computed(() => {
    const monday = mondayOf(this.day());
    return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  });
  allVisits = computed(() => this.list.items()?.map(toVisit) ?? []);
  clinicVisits = computed(() =>
    this.allVisits().filter((visit) => !this.isAdmin || visit.appointment.clinicId === this.clinicId())
  );
  private shown = computed(() => this.clinicVisits().filter((visit) => this.showCancelled() || !visit.cancelled));
  week = computed(() =>
    this.days().map((day) => ({ day, visits: placeVisits(this.shown().filter((visit) => visit.day === day)) }))
  );
  dayList = computed(() => dayItems(this.shown().filter((visit) => visit.day === this.day())));
  selected = computed(() => this.allVisits().find((visit) => '' + visit.id === this.id()));

  /** The calendar grows when a visit falls outside opening hours. One minute is one pixel. */
  hours = computed(() => {
    const visits = this.week().flatMap((day) => day.visits.map((item) => item.visit));
    const from = Math.floor(Math.min(OPENS, ...visits.map((visit) => visit.start)) / 60) * 60;
    const to = Math.max(CLOSES, ...visits.map((visit) => visit.end));
    return { from, to, lines: Array.from({ length: Math.ceil((to - from) / 60) }, (_, i) => from + i * 60) };
  });

  weekTitle = computed(() => {
    const [first, last] = [this.days()[0], this.days()[6]];
    const sameMonth = first.slice(0, 7) === last.slice(0, 7);
    const from = formatDay(first, this.locale, { day: 'numeric', ...(sameMonth ? {} : { month: 'long' }) });
    const to = `${formatDay(last, this.locale, { day: 'numeric', month: 'long' })} ${last.slice(0, 4)}`;
    return $localize`${from}:from: to ${to}:to:`;
  });

  constructor() {
    this.load();
    // Opening a visit by its address, or from another week or clinic, brings it into view
    effect(() => {
      const visit = this.selected();
      if (visit) {
        untracked(() => {
          this.day.set(visit.day);
          this.chosenClinic.set(visit.appointment.clinicId);
          if (visit.cancelled) {
            this.showCancelled.set(true);
          }
        });
      }
    });
  }

  load(): void {
    this.list.load();
    if (this.isAdmin) {
      this.clinicList.load();
    }
  }

  get loading(): boolean {
    return !this.list.items() || (this.isAdmin && !this.clinicList.items());
  }

  get failed(): boolean {
    return this.list.failed() || this.clinicList.failed();
  }

  get dayTitle(): string {
    return this.longDay(this.day());
  }

  longDay(day: string): string {
    return formatDay(day, this.locale, { weekday: 'long', day: 'numeric', month: 'long' });
  }

  weekday(day: string): string {
    return formatDay(day, this.locale, { weekday: 'short' });
  }

  dayNumber(day: string): string {
    return String(Number(day.slice(8)));
  }

  move(days: number): void {
    this.goTo(addDays(this.day(), days));
  }

  /** An open visit would no longer be on screen, so its panel closes. */
  goTo(day: string): void {
    this.day.set(day);
    if (this.id() && this.id() !== 'new') {
      this.router.navigate(['/appointments']);
    }
  }

  chooseClinic(id: number): void {
    this.chosenClinic.set(id);
    if (this.id() && this.id() !== 'new') {
      this.router.navigate(['/appointments']);
    }
  }

  /** Starts a new visit in the given free time, or at opening time on the day in view. */
  add(free?: { start: number; end: number }): void {
    if (this.id() === 'new') {
      return;
    }
    const start = Math.min(Math.ceil((free?.start ?? OPENS) / 30) * 30, CLOSES - 30);
    const room = free ? free.end - start : 60;
    this.period.set({ day: this.day(), start, end: start + (room < 60 ? 30 : 60) });
    this.router.navigate(['/appointments', 'new']);
  }

  booked(appointment: Appointment): void {
    this.list.items.update((items) => [...(items ?? []), appointment]);
    this.router.navigate(['/appointments', appointment.id]);
  }

  cancelled(appointment: Appointment): void {
    this.list.items.update((items) => items?.map((item) => (item.id === appointment.id ? appointment : item)) ?? null);
  }

  describe(visit: Visit): string {
    const kind = visit.cancelled
      ? $localize`Cancelled`
      : visit.appointment.type === 'CONSULTATION'
        ? $localize`Consultation`
        : $localize`Treatment`;
    return `${this.time(visit.start)}–${this.time(visit.end)}, ${visit.name}, ${kind}`;
  }
}

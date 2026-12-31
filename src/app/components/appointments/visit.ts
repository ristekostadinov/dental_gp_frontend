import { Appointment } from '../../domains/Appointment';
import { toClinicTime } from './clinic-time';

/** When the clinics take visits. The backend offers patients the same hours. */
export const OPENS = 9 * 60;
export const CLOSES = 20 * 60 + 30;

/** An appointment placed on the calendar, in clinic time. */
export interface Visit {
  id: number;
  day: string;
  start: number;
  end: number;
  cancelled: boolean;
  name: string;
  appointment: Appointment;
}

export type Period = Pick<Visit, 'day' | 'start' | 'end'>;

export function toVisit(appointment: Appointment): Visit {
  const from = toClinicTime(appointment.fromDateTime);
  const to = toClinicTime(appointment.toDateTime);
  return {
    id: appointment.id,
    day: from.day,
    start: from.minutes,
    end: to.day === from.day ? to.minutes : 24 * 60,
    cancelled: appointment.status === 'CANCELLED',
    name: appointment.patientName ?? $localize`Unknown patient`,
    appointment,
  };
}

export function overlaps(a: Period, b: Period): boolean {
  return a.day === b.day && a.start < b.end && b.start < a.end;
}

/** Ivana Dimitrova becomes I. Dimitrova, for visits too short to fit more. */
export function shortName(name: string): string {
  const [first, ...rest] = name.split(' ');
  return rest.length ? `${first.charAt(0)}. ${rest.join(' ')}` : name;
}

export interface PlacedVisit {
  visit: Visit;
  /** Overlapping visits share the day's width: this one takes column `lane` of `lanes`. */
  lane: number;
  lanes: number;
}

export function placeVisits(visits: Visit[]): PlacedVisit[] {
  const placed: PlacedVisit[] = [];
  let group: PlacedVisit[] = [];
  let laneEnds: number[] = [];
  const closeGroup = () => {
    group.forEach((item) => (item.lanes = laneEnds.length));
    group = [];
    laneEnds = [];
  };
  for (const visit of [...visits].sort((a, b) => a.start - b.start || a.end - b.end)) {
    if (laneEnds.every((end) => end <= visit.start)) {
      closeGroup();
    }
    const free = laneEnds.findIndex((end) => end <= visit.start);
    const lane = free === -1 ? laneEnds.length : free;
    laneEnds[lane] = visit.end;
    const item = { visit, lane, lanes: 1 };
    group.push(item);
    placed.push(item);
  }
  closeGroup();
  return placed;
}

export type DayItem = { start: number; end: number; visit?: Visit };

/** A day as a list, with the free time between visits filled in. Cancelled visits don't take up time. */
export function dayItems(visits: Visit[]): DayItem[] {
  const items: DayItem[] = [];
  let freeFrom = OPENS;
  for (const visit of [...visits].sort((a, b) => a.start - b.start)) {
    if (!visit.cancelled) {
      if (visit.start > freeFrom) {
        items.push({ start: freeFrom, end: visit.start });
      }
      freeFrom = Math.max(freeFrom, visit.end);
    }
    items.push({ start: visit.start, end: visit.end, visit });
  }
  if (freeFrom < CLOSES) {
    items.push({ start: freeFrom, end: CLOSES });
  }
  return items.sort((a, b) => a.start - b.start);
}

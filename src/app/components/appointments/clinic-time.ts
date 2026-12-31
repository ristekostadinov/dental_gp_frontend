/**
 * Appointments happen in the clinics' local time, whatever zone the browser is in. Days are
 * YYYY-MM-DD strings and times are minutes since midnight, both in that zone.
 */
const CLINIC_ZONE = 'Europe/Skopje';
const MINUTE = 60_000;

const clinicClock = new Intl.DateTimeFormat('en-CA', {
  timeZone: CLINIC_ZONE,
  hourCycle: 'h23',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
});

export interface ClinicTime {
  day: string;
  minutes: number;
}

export function toClinicTime(instant: string | number): ClinicTime {
  const parts = Object.fromEntries(clinicClock.formatToParts(new Date(instant)).map((part) => [part.type, part.value]));
  return {
    day: `${parts['year']}-${parts['month']}-${parts['day']}`,
    minutes: Number(parts['hour']) * 60 + Number(parts['minute']),
  };
}

/** The reverse of toClinicTime, as a UTC timestamp for the backend. */
export function toInstant(day: string, minutes: number): string {
  const wanted = Date.parse(day) + minutes * MINUTE;
  let instant = wanted;
  // The offset depends on the instant itself; a second round settles it around clock changes
  for (let round = 0; round < 2; round++) {
    const shown = toClinicTime(instant);
    instant += wanted - (Date.parse(shown.day) + shown.minutes * MINUTE);
  }
  return new Date(instant).toISOString();
}

export function today(): string {
  return toClinicTime(Date.now()).day;
}

export function addDays(day: string, count: number): string {
  const date = new Date(day);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}

export function mondayOf(day: string): string {
  return addDays(day, -((new Date(day).getUTCDay() + 6) % 7));
}

/** 630 becomes 10:30. */
export function formatTime(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

export function formatDay(day: string, locale: string, options: Intl.DateTimeFormatOptions): string {
  // Day before month, as in the rest of the app
  const language = locale.startsWith('en') ? 'en-GB' : locale;
  return new Intl.DateTimeFormat(language, { ...options, timeZone: 'UTC' }).format(new Date(day)).replace(',', '');
}

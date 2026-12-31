import { addDays, formatTime, mondayOf, toClinicTime, toInstant } from './clinic-time';

describe('clinic time', () => {
  it('shows an instant in the clinics zone, in winter and in summer', () => {
    expect(toClinicTime('2027-01-14T09:30:00Z')).toEqual({ day: '2027-01-14', minutes: 630 });
    expect(toClinicTime('2027-07-14T09:30:00Z')).toEqual({ day: '2027-07-14', minutes: 690 });
    expect(toClinicTime('2027-01-14T23:30:00Z')).toEqual({ day: '2027-01-15', minutes: 30 });
  });

  it('turns a clinic time back into the same instant, also on the days the clock changes', () => {
    expect(toInstant('2027-01-14', 630)).toBe('2027-01-14T09:30:00.000Z');
    expect(toInstant('2027-03-28', 540)).toBe('2027-03-28T07:00:00.000Z');
    expect(toInstant('2027-10-31', 540)).toBe('2027-10-31T08:00:00.000Z');
  });

  it('finds the Monday and moves across months', () => {
    expect(mondayOf('2027-01-11')).toBe('2027-01-11');
    expect(mondayOf('2027-01-17')).toBe('2027-01-11');
    expect(addDays('2027-01-31', 1)).toBe('2027-02-01');
  });

  it('formats minutes', () => {
    expect(formatTime(545)).toBe('09:05');
  });
});

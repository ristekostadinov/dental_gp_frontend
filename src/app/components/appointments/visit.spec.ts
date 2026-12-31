import { CLOSES, dayItems, OPENS, overlaps, placeVisits, Visit } from './visit';

const visit = (id: number, start: number, end: number, cancelled = false) =>
  ({ id, day: '2027-01-14', start, end, cancelled }) as Visit;

describe('visits', () => {
  it('overlap only when they share time on the same day', () => {
    expect(overlaps(visit(1, 540, 600), visit(2, 570, 630))).toBeTrue();
    expect(overlaps(visit(1, 540, 600), visit(2, 600, 660))).toBeFalse();
    expect(overlaps(visit(1, 540, 600), { ...visit(2, 540, 600), day: '2027-01-15' })).toBeFalse();
  });

  it('sit side by side when they overlap', () => {
    const placed = placeVisits([visit(1, 540, 600), visit(2, 570, 630), visit(3, 600, 660), visit(4, 700, 730)]);
    expect(placed.map(({ visit, lane, lanes }) => [visit.id, lane, lanes])).toEqual([
      [1, 0, 2],
      [2, 1, 2],
      [3, 0, 2],
      [4, 0, 1],
    ]);
  });

  it('leave the rest of the day free, and a cancelled one frees its time', () => {
    const items = dayItems([visit(1, 600, 660), visit(2, 700, 730, true)]);
    expect(items.map((item) => [item.start, item.end, item.visit?.id])).toEqual([
      [OPENS, 600, undefined],
      [600, 660, 1],
      [660, CLOSES, undefined],
      [700, 730, 2],
    ]);
  });
});

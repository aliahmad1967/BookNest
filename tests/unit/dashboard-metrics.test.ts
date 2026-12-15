import { describe, expect, it } from 'vitest';

import {
  computeStreak,
  countUniqueDays,
  findBestMonth,
  localDayNumber,
} from '@/lib/dashboard/metrics';

/** Midday avoids daylight-saving edges around midnight. */
function day(year: number, month: number, date: number): Date {
  return new Date(year, month - 1, date, 12, 0, 0, 0);
}

describe('localDayNumber', () => {
  it('returns the same integer for two instants on the same local day', () => {
    const morning = new Date(2026, 11, 13, 6, 30);
    const night = new Date(2026, 11, 13, 23, 45);

    expect(localDayNumber(morning)).toBe(localDayNumber(night));
  });

  it('advances by exactly one per calendar day', () => {
    expect(localDayNumber(day(2026, 12, 14)) - localDayNumber(day(2026, 12, 13))).toBe(1);
  });
});

describe('computeStreak', () => {
  const now = day(2026, 12, 13);

  it('returns zero for an empty history', () => {
    expect(computeStreak([], now)).toEqual({ current: 0, longest: 0 });
  });

  it('counts a run ending today', () => {
    const dates = [day(2026, 12, 11), day(2026, 12, 12), day(2026, 12, 13)];

    expect(computeStreak(dates, now)).toEqual({ current: 3, longest: 3 });
  });

  it('still counts a run that ended yesterday', () => {
    const dates = [day(2026, 12, 10), day(2026, 12, 11), day(2026, 12, 12)];

    expect(computeStreak(dates, now).current).toBe(3);
  });

  it('breaks the current streak after a missed day', () => {
    const dates = [day(2026, 12, 9), day(2026, 12, 10), day(2026, 12, 12)];

    expect(computeStreak(dates, now)).toEqual({ current: 1, longest: 2 });
  });

  it('counts a single day only once', () => {
    const dates = [day(2026, 12, 13), day(2026, 12, 13), day(2026, 12, 13)];

    expect(computeStreak(dates, now)).toEqual({ current: 1, longest: 1 });
  });

  it('keeps the longest run even when the current one is shorter', () => {
    const dates = [
      day(2026, 11, 1),
      day(2026, 11, 2),
      day(2026, 11, 3),
      day(2026, 11, 4),
      day(2026, 12, 13),
    ];

    expect(computeStreak(dates, now)).toEqual({ current: 1, longest: 4 });
  });

  it('ignores a future session when counting back from today', () => {
    const dates = [day(2026, 12, 12), day(2026, 12, 13), day(2026, 12, 20)];

    expect(computeStreak(dates, now).current).toBe(2);
  });
});

describe('findBestMonth', () => {
  it('returns null without pages', () => {
    expect(findBestMonth([])).toBeNull();
    expect(findBestMonth([{ date: day(2026, 1, 4), pagesRead: 0, minutes: 20 }])).toBeNull();
  });

  it('sums sessions inside each month', () => {
    const best = findBestMonth([
      { date: day(2026, 1, 4), pagesRead: 10, minutes: 20 },
      { date: day(2026, 1, 20), pagesRead: 15, minutes: 25 },
      { date: day(2026, 2, 2), pagesRead: 20, minutes: 30 },
    ]);

    expect(best?.pages).toBe(25);
    expect(best?.month.getMonth()).toBe(0);
  });

  it('breaks a tie in favour of the latest month', () => {
    const best = findBestMonth([
      { date: day(2026, 1, 4), pagesRead: 30, minutes: 20 },
      { date: day(2026, 3, 4), pagesRead: 30, minutes: 20 },
      { date: day(2026, 2, 4), pagesRead: 30, minutes: 20 },
    ]);

    expect(best?.month.getMonth()).toBe(2);
  });
});

describe('countUniqueDays', () => {
  it('counts distinct local days', () => {
    expect(countUniqueDays([day(2026, 12, 13), day(2026, 12, 13), day(2026, 12, 12)])).toBe(2);
  });

  it('returns zero for no sessions', () => {
    expect(countUniqueDays([])).toBe(0);
  });
});

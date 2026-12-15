import { describe, expect, it } from 'vitest';

import {
  isFutureDate,
  parseSessionDate,
  readingProgressSchema,
  readingSessionSchema,
} from '@/lib/reading/schemas';

describe('parseSessionDate', () => {
  it('parses a calendar date at local noon', () => {
    const date = parseSessionDate('2026-02-28');

    expect(date).not.toBeNull();
    expect(date?.getFullYear()).toBe(2026);
    expect(date?.getMonth()).toBe(1);
    expect(date?.getDate()).toBe(28);
    expect(date?.getHours()).toBe(12);
  });

  it('rejects impossible dates', () => {
    expect(parseSessionDate('2026-02-30')).toBeNull();
    expect(parseSessionDate('15/06/2026')).toBeNull();
    expect(parseSessionDate('')).toBeNull();
  });
});

describe('isFutureDate', () => {
  it('accepts today and rejects tomorrow', () => {
    const now = new Date(2026, 5, 15, 10, 0, 0);

    expect(isFutureDate(new Date(2026, 5, 15, 12, 0, 0), now)).toBe(false);
    expect(isFutureDate(new Date(2026, 5, 16, 12, 0, 0), now)).toBe(true);
  });
});

describe('readingSessionSchema', () => {
  const valid = {
    entryId: 'entry-1',
    pagesRead: '20',
    minutes: '30',
    date: '2026-06-14',
    note: 'فكرة جميلة',
  };

  it('coerces numeric form values', () => {
    const parsed = readingSessionSchema.safeParse(valid);

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.pagesRead).toBe(20);
      expect(parsed.data.minutes).toBe(30);
      expect(parsed.data.note).toBe('فكرة جميلة');
    }
  });

  it('treats empty optional values as missing', () => {
    const parsed = readingSessionSchema.safeParse({
      ...valid,
      minutes: '',
      note: '',
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.minutes).toBeUndefined();
      expect(parsed.data.note).toBeUndefined();
    }
  });

  it('rejects zero pages and future sessions', () => {
    expect(readingSessionSchema.safeParse({ ...valid, pagesRead: '0' }).success).toBe(false);
    expect(readingSessionSchema.safeParse({ ...valid, date: '2999-01-01' }).success).toBe(false);
  });

  it('limits note length', () => {
    const parsed = readingSessionSchema.safeParse({ ...valid, note: 'x'.repeat(501) });
    expect(parsed.success).toBe(false);
  });
});

describe('readingProgressSchema', () => {
  it('accepts a page inside the book', () => {
    const parsed = readingProgressSchema.safeParse({ entryId: 'entry-1', currentPage: '214' });

    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.currentPage).toBe(214);
  });

  it('rejects negative pages', () => {
    expect(readingProgressSchema.safeParse({ entryId: 'entry-1', currentPage: '-1' }).success).toBe(
      false,
    );
  });
});

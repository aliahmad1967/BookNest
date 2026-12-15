import { describe, expect, it } from 'vitest';
import {
  createFormatter,
  formatDate,
  formatHijriDate,
  formatMonthYear,
  formatNumber,
  formatPercent,
} from '@/lib/format';

describe('formatNumber', () => {
  it('uses western digits for English', () => {
    expect(formatNumber(1234, 'en')).toBe('1,234');
  });

  it('uses Arabic-Indic digits for Arabic', () => {
    const formatted = formatNumber(1234, 'ar');
    expect(formatted).toMatch(/[٠-٩]/);
    expect(formatted).not.toMatch(/[0-9]/);
  });

  it('supports unit options', () => {
    expect(formatNumber(12, 'en', { minimumIntegerDigits: 3 })).toBe('012');
  });
});

describe('formatPercent', () => {
  it('formats a ratio as a percentage', () => {
    expect(formatPercent(0.42, 'en')).toBe('42%');
  });

  it('treats zero as 0%', () => {
    expect(formatPercent(0, 'en')).toBe('0%');
  });
});

describe('formatDate', () => {
  const sample = new Date('2026-12-09T12:00:00Z');

  it('formats Gregorian dates in English', () => {
    expect(formatDate(sample, 'en', { timeZone: 'UTC' })).toBe('December 9, 2026');
  });

  it('formats Gregorian dates in Arabic', () => {
    const formatted = formatDate(sample, 'ar', { timeZone: 'UTC' });
    expect(formatted).toContain('ديسمبر');
    expect(formatted).toMatch(/[٠-٩]/);
  });

  it('formats month and year', () => {
    expect(formatMonthYear(sample, 'en', { timeZone: 'UTC' })).toBe('December 2026');
  });
});

describe('formatHijriDate', () => {
  it('returns a Hijri year for the same instant', () => {
    const formatted = formatHijriDate(new Date('2026-12-09T12:00:00Z'), 'en', {
      timeZone: 'UTC',
    });
    expect(formatted).toMatch(/14(4[0-9]|5[0-9])/);
    expect(formatted).toMatch(/AH/);
  });

  it('returns Arabic month names for Arabic', () => {
    const formatted = formatHijriDate(new Date('2026-12-09T12:00:00Z'), 'ar', {
      timeZone: 'UTC',
    });
    expect(formatted).toMatch(/[٠-٩]/);
  });
});

describe('createFormatter', () => {
  const sample = new Date('2026-12-09T12:00:00Z');

  it('pins Arabic-Indic digits for Arabic by default', () => {
    const fmt = createFormatter('ar');

    expect(fmt.number(1234)).toMatch(/[٠-٩]/);
    expect(fmt.number(1234)).not.toMatch(/[0-9]/);
  });

  it('lets an Arabic reader switch to western digits', () => {
    const fmt = createFormatter('ar', { numerals: 'latn' });

    expect(fmt.number(1234)).toBe('1,234');
  });

  it('lets an English reader switch to Arabic-Indic digits', () => {
    const fmt = createFormatter('en', { numerals: 'arab' });

    expect(fmt.number(1234)).toMatch(/[٠-٩]/);
    expect(fmt.number(1234)).not.toMatch(/[0-9]/);
  });

  it('formats dates in Hijri when the preference asks for it', () => {
    const fmt = createFormatter('en', { calendar: 'hijri' });
    const formatted = fmt.date(sample, { timeZone: 'UTC' });

    expect(formatted).toMatch(/14(4[0-9]|5[0-9])/);
    expect(formatted).toMatch(/AH/);
  });

  it('keeps Gregorian dates when the preference is Gregorian', () => {
    const fmt = createFormatter('en', { calendar: 'gregory' });

    expect(fmt.date(sample, { timeZone: 'UTC' })).toBe('December 9, 2026');
    expect(fmt.monthYear(sample, { timeZone: 'UTC' })).toBe('December 2026');
  });

  it('keeps the activity bucket labels Gregorian even with a Hijri preference', () => {
    const fmt = createFormatter('en', { calendar: 'hijri' });

    expect(fmt.monthShort(sample, { timeZone: 'UTC' })).toBe('Dec');
    expect(fmt.monthYear(sample, { timeZone: 'UTC' })).toBe('December 2026');
  });

  it('scales percent output with the chosen digits', () => {
    const western = createFormatter('ar', { numerals: 'latn' }).percent(0.42);
    expect(western).toContain('42');
    expect(western).not.toMatch(/[٠-٩]/);
    expect(createFormatter('ar').percent(0.42)).toMatch(/[٠-٩]/);
  });

  it('still renders a Hijri date on demand', () => {
    expect(createFormatter('en').hijriDate(sample, { timeZone: 'UTC' })).toMatch(/AH/);
  });
});

import { describe, expect, it } from 'vitest';

import {
  DEFAULT_CALENDAR,
  DEFAULT_NUMERALS,
  isCalendarPreference,
  isNumeralPreference,
  normalizeCalendar,
  normalizeNumerals,
  resolveCalendar,
  resolveNumberingSystem,
} from '@/lib/preferences/options';
import { updatePreferencesSchema } from '@/lib/preferences/schemas';

describe('preference guards', () => {
  it('accepts known values only', () => {
    expect(isCalendarPreference('gregory')).toBe(true);
    expect(isCalendarPreference('hijri')).toBe(true);
    expect(isCalendarPreference('julian')).toBe(false);
    expect(isCalendarPreference(null)).toBe(false);

    expect(isNumeralPreference('locale')).toBe(true);
    expect(isNumeralPreference('arab')).toBe(true);
    expect(isNumeralPreference('latn')).toBe(true);
    expect(isNumeralPreference('roman')).toBe(false);
  });

  it('falls back to defaults for corrupt stored values', () => {
    expect(normalizeCalendar('nonsense')).toBe(DEFAULT_CALENDAR);
    expect(normalizeCalendar(undefined)).toBe(DEFAULT_CALENDAR);
    expect(normalizeNumerals(42)).toBe(DEFAULT_NUMERALS);
    expect(normalizeNumerals('')).toBe(DEFAULT_NUMERALS);
  });
});

describe('resolveCalendar', () => {
  it('maps Hijri to the Umm al-Qura Intl calendar', () => {
    expect(resolveCalendar('hijri')).toBe('islamic-umalqura');
  });

  it('defaults to Gregorian', () => {
    expect(resolveCalendar('gregory')).toBe('gregory');
    expect(resolveCalendar(null)).toBe('gregory');
    expect(resolveCalendar('invalid')).toBe('gregory');
  });
});

describe('resolveNumberingSystem', () => {
  it('follows the interface language by default', () => {
    expect(resolveNumberingSystem('locale', 'ar')).toBe('arab');
    expect(resolveNumberingSystem('locale', 'en')).toBe('latn');
    expect(resolveNumberingSystem(null, 'ar')).toBe('arab');
  });

  it('pins digits when the reader overrides the language default', () => {
    expect(resolveNumberingSystem('latn', 'ar')).toBe('latn');
    expect(resolveNumberingSystem('arab', 'en')).toBe('arab');
  });
});

describe('updatePreferencesSchema', () => {
  it('accepts a valid pair', () => {
    const parsed = updatePreferencesSchema.safeParse({ calendar: 'hijri', numerals: 'latn' });

    expect(parsed.success).toBe(true);
  });

  it('rejects an unknown calendar', () => {
    const parsed = updatePreferencesSchema.safeParse({ calendar: 'julian', numerals: 'latn' });

    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(parsed.error.issues[0]?.message).toBe('validation.calendarInvalid');
    }
  });

  it('rejects a missing numeral choice', () => {
    const parsed = updatePreferencesSchema.safeParse({ calendar: 'gregory' });

    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(parsed.error.issues[0]?.message).toBe('validation.numeralsInvalid');
    }
  });
});

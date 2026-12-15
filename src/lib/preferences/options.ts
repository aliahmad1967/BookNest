/**
 * Reader formatting preferences. Values are stored as plain strings in SQLite
 * and normalised here so a hand-edited database can never crash a render.
 */

export const CALENDAR_PREFERENCES = ['gregory', 'hijri'] as const;
export type CalendarPreference = (typeof CALENDAR_PREFERENCES)[number];

export const NUMERAL_PREFERENCES = ['locale', 'arab', 'latn'] as const;
export type NumeralPreference = (typeof NUMERAL_PREFERENCES)[number];

export const DEFAULT_CALENDAR: CalendarPreference = 'gregory';
export const DEFAULT_NUMERALS: NumeralPreference = 'locale';

export function isCalendarPreference(value: unknown): value is CalendarPreference {
  return typeof value === 'string' && (CALENDAR_PREFERENCES as readonly string[]).includes(value);
}

export function isNumeralPreference(value: unknown): value is NumeralPreference {
  return typeof value === 'string' && (NUMERAL_PREFERENCES as readonly string[]).includes(value);
}

export function normalizeCalendar(value: unknown): CalendarPreference {
  return isCalendarPreference(value) ? value : DEFAULT_CALENDAR;
}

export function normalizeNumerals(value: unknown): NumeralPreference {
  return isNumeralPreference(value) ? value : DEFAULT_NUMERALS;
}

/** `Intl` calendar keyword: Hijri here means Umm al-Qura, matching Saudi dates. */
export function resolveCalendar(
  value: CalendarPreference | string | null | undefined,
): 'gregory' | 'islamic-umalqura' {
  return normalizeCalendar(value) === 'hijri' ? 'islamic-umalqura' : 'gregory';
}

/**
 * `locale` follows the interface language (Arabic-Indic for Arabic, western for
 * English); the other two options pin digits regardless of language.
 */
export function resolveNumberingSystem(
  value: NumeralPreference | string | null | undefined,
  locale: string,
): 'arab' | 'latn' {
  switch (normalizeNumerals(value)) {
    case 'arab':
      return 'arab';
    case 'latn':
      return 'latn';
    default:
      return locale === 'ar' ? 'arab' : 'latn';
  }
}

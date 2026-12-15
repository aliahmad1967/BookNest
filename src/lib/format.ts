import {
  resolveCalendar,
  resolveNumberingSystem,
  type CalendarPreference,
  type NumeralPreference,
} from '@/lib/preferences/options';

/**
 * BookNest treats Arabic-Indic digits as the default for Arabic and western
 * digits for English. Tagging the locale explicitly keeps rendering stable
 * across Node, Chromium, and Firefox ICU builds (whose `ar` default can vary).
 * A reader can override this with the numeral preference stored on the account.
 */
function baseTag(locale: string): string {
  return locale === 'ar' ? 'ar' : 'en';
}

function numberTag(locale: string, numerals?: NumeralPreference | string | null): string {
  return `${baseTag(locale)}-u-nu-${resolveNumberingSystem(numerals, locale)}`;
}

function dateTag(locale: string, preferences: FormatPreferences): string {
  return `${baseTag(locale)}-u-ca-${resolveCalendar(
    preferences.calendar,
  )}-nu-${resolveNumberingSystem(preferences.numerals, locale)}`;
}

function toDate(value: Date | number | string): Date {
  return value instanceof Date ? value : new Date(value);
}

export type FormatPreferences = {
  numerals?: NumeralPreference | string | null;
  calendar?: CalendarPreference | string | null;
};

/**
 * Binds the reader's language and formatting preferences into one object, so a
 * page only threads a single `user`-derived value through its render tree.
 */
export function createFormatter(locale: string, preferences: FormatPreferences = {}) {
  const numberLocale = numberTag(locale, preferences.numerals);
  const dateLocale = dateTag(locale, preferences);
  const hijriLocale = `${baseTag(locale)}-u-ca-islamic-umalqura-nu-${resolveNumberingSystem(
    preferences.numerals,
    locale,
  )}`;

  const number = (value: number, options?: Intl.NumberFormatOptions): string =>
    new Intl.NumberFormat(numberLocale, options).format(value);

  const percent = (value: number, options?: Intl.NumberFormatOptions): string =>
    number(value, { style: 'percent', maximumFractionDigits: 1, ...options });

  const date = (value: Date | number | string, options?: Intl.DateTimeFormatOptions): string =>
    new Intl.DateTimeFormat(dateLocale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      ...options,
    }).format(toDate(value));

  /**
   * Month buckets in the activity chart are Gregorian (the query groups by
   * calendar month), so labels and best-month captions must stay Gregorian even
   * when the reader prefers Hijri for individual dates.
   */
  const monthYear = (value: Date | number | string, options?: Intl.DateTimeFormatOptions): string =>
    new Intl.DateTimeFormat(dateLocale, {
      calendar: 'gregory',
      year: 'numeric',
      month: 'long',
      ...options,
    }).format(toDate(value));

  const monthShort = (
    value: Date | number | string,
    options?: Intl.DateTimeFormatOptions,
  ): string =>
    new Intl.DateTimeFormat(dateLocale, {
      calendar: 'gregory',
      month: 'short',
      ...options,
    }).format(toDate(value));

  const hijriDate = (value: Date | number | string, options?: Intl.DateTimeFormatOptions): string =>
    new Intl.DateTimeFormat(hijriLocale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      ...options,
    }).format(toDate(value));

  return { number, percent, date, monthYear, monthShort, hijriDate };
}

export type Formatter = ReturnType<typeof createFormatter>;

export function formatNumber(
  value: number,
  locale: string,
  options?: Intl.NumberFormatOptions,
): string {
  return new Intl.NumberFormat(numberTag(locale), options).format(value);
}

export function formatPercent(
  value: number,
  locale: string,
  options?: Intl.NumberFormatOptions,
): string {
  return formatNumber(value, locale, {
    style: 'percent',
    maximumFractionDigits: 1,
    ...options,
  });
}

export function formatDate(
  value: Date | number | string,
  locale: string,
  options?: Intl.DateTimeFormatOptions,
): string {
  return createFormatter(locale).date(value, options);
}

/** Hijri (Umm al-Qura) calendar, used for optional reading dates. */
export function formatHijriDate(
  value: Date | number | string,
  locale: string,
  options?: Intl.DateTimeFormatOptions,
): string {
  return createFormatter(locale, { calendar: 'hijri' }).hijriDate(value, options);
}

export function formatMonthYear(
  value: Date | number | string,
  locale: string,
  options?: Intl.DateTimeFormatOptions,
): string {
  return createFormatter(locale).monthYear(value, options);
}

export function formatMonthShort(
  value: Date | number | string,
  locale: string,
  options?: Intl.DateTimeFormatOptions,
): string {
  return createFormatter(locale).monthShort(value, options);
}

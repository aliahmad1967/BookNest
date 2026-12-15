export type Direction = 'rtl' | 'ltr';

/**
 * Interface direction is derived from the locale only. Reading preferences
 * (calendar and numerals) live in `src/lib/preferences/options.ts` so there is a
 * single source of truth for the values persisted on the account.
 */
export function getDirection(locale: string): Direction {
  return locale === 'ar' ? 'rtl' : 'ltr';
}

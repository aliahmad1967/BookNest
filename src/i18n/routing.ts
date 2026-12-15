import { defineRouting } from 'next-intl/routing';

export const locales = ['ar', 'en'] as const;
export type Locale = (typeof locales)[number];

export const routing = defineRouting({
  locales,
  defaultLocale: 'ar',
  localePrefix: 'always',
  // Arabic is always the first experience; never negotiate from the browser headers.
  localeDetection: false,
});

export function isLocale(value: string | undefined): value is Locale {
  return value === 'ar' || value === 'en';
}

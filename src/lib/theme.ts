/**
 * Theme handling for BookNest.
 *
 * The *preference* (light / dark / system) lives in localStorage, while a
 * resolved cookie mirror (`light` or `dark`) lets the server render the right
 * palette on the very first byte — no blocking script, no flash of the wrong
 * theme, and no React warning about script tags inside components.
 */
export const THEME_STORAGE_KEY = 'booknest-theme';
export const THEME_COOKIE = 'booknest-theme';
export const THEME_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export const themeModes = ['light', 'dark', 'system'] as const;

export type ThemeMode = (typeof themeModes)[number];
export type ResolvedTheme = Exclude<ThemeMode, 'system'>;

export function isThemeMode(value: unknown): value is ThemeMode {
  return typeof value === 'string' && (themeModes as readonly string[]).includes(value);
}

export function parseResolvedTheme(value: string | undefined): ResolvedTheme | undefined {
  return value === 'light' || value === 'dark' ? value : undefined;
}

/** Reads the OS preference. Only call from the browser. */
export function getSystemTheme(): ResolvedTheme {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/** Applies a resolved theme to the document. */
export function applyTheme(theme: ResolvedTheme) {
  const root = document.documentElement;
  root.classList.remove('light', 'dark');
  root.classList.add(theme);
  root.style.colorScheme = theme;
}

/** Mirrors the resolved theme into a cookie so SSR can paint it instantly. */
export function writeThemeCookie(theme: ResolvedTheme) {
  document.cookie = `${THEME_COOKIE}=${theme}; path=/; max-age=${THEME_COOKIE_MAX_AGE}; samesite=lax`;
}

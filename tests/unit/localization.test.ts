import { describe, expect, it } from 'vitest';

import { isActivePath } from '@/config/navigation';
import { getDirection } from '@/lib/localization/config';
import { resolveCalendar, resolveNumberingSystem } from '@/lib/preferences/options';

describe('direction configuration', () => {
  it('maps Arabic to RTL and English to LTR', () => {
    expect(getDirection('ar')).toBe('rtl');
    expect(getDirection('en')).toBe('ltr');
  });
});

describe('locale-derived formatting defaults', () => {
  it('follows the interface language for digits', () => {
    expect(resolveNumberingSystem('locale', 'ar')).toBe('arab');
    expect(resolveNumberingSystem('locale', 'en')).toBe('latn');
  });

  it('pins digits when the reader overrides the language default', () => {
    expect(resolveNumberingSystem('latn', 'ar')).toBe('latn');
    expect(resolveNumberingSystem('arab', 'en')).toBe('arab');
  });

  it('maps the Hijri preference to the Umm al-Qura calendar', () => {
    expect(resolveCalendar('hijri')).toBe('islamic-umalqura');
    expect(resolveCalendar('gregory')).toBe('gregory');
    expect(resolveCalendar('unknown-value')).toBe('gregory');
  });
});

describe('isActivePath', () => {
  it('matches the dashboard only at the locale root', () => {
    expect(isActivePath('/', '/')).toBe(true);
    expect(isActivePath('/library', '/')).toBe(false);
  });

  it('matches nested routes under a section', () => {
    expect(isActivePath('/library', '/library')).toBe(true);
    expect(isActivePath('/library/read', '/library')).toBe(true);
    expect(isActivePath('/lists', '/library')).toBe(false);
  });
});

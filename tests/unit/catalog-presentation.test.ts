import { describe, expect, it } from 'vitest';

import { coverTone, languageKey, localizeBook, readingProgress } from '@/lib/catalog/presentation';

const book = {
  id: 'book-1',
  slug: 'muqaddimah',
  titleAr: 'المقدمة',
  titleEn: 'The Muqaddimah',
  authorAr: 'ابن خلدون',
  authorEn: 'Ibn Khaldun',
  descriptionAr: 'وصف عربي',
  descriptionEn: 'An English description',
  language: 'ar',
  coverPath: null,
  pageCount: 680,
  categories: [
    { slug: 'history', nameAr: 'تاريخ', nameEn: 'History' },
    { slug: 'philosophy', nameAr: 'فلسفة', nameEn: 'Philosophy' },
  ],
};

describe('localizeBook', () => {
  it('uses Arabic fields for Arabic', () => {
    const presented = localizeBook(book, 'ar');

    expect(presented.title).toBe('المقدمة');
    expect(presented.author).toBe('ابن خلدون');
    expect(presented.categories.map((category) => category.name)).toEqual(['تاريخ', 'فلسفة']);
  });

  it('uses English fields for English', () => {
    const presented = localizeBook(book, 'en');

    expect(presented.title).toBe('The Muqaddimah');
    expect(presented.author).toBe('Ibn Khaldun');
    expect(presented.description).toBe('An English description');
  });

  it('falls back to Arabic when an English field is missing', () => {
    const presented = localizeBook(
      { ...book, titleEn: null, authorEn: null, descriptionEn: null },
      'en',
    );

    expect(presented.title).toBe('المقدمة');
    expect(presented.author).toBe('ابن خلدون');
    expect(presented.description).toBe('وصف عربي');
  });

  it('keeps the catalogue id so cards can act on the book', () => {
    expect(localizeBook(book, 'ar').id).toBe('book-1');
  });
});

describe('readingProgress', () => {
  it('returns a clamped fraction', () => {
    expect(readingProgress(214, 680)).toBeCloseTo(214 / 680);
    expect(readingProgress(800, 680)).toBe(1);
    expect(readingProgress(-10, 680)).toBe(0);
  });

  it('returns null when the page count is unknown', () => {
    expect(readingProgress(10, null)).toBeNull();
    expect(readingProgress(10, 0)).toBeNull();
  });
});

describe('coverTone', () => {
  it('is deterministic per slug', () => {
    expect(coverTone('muqaddimah')).toBe(coverTone('muqaddimah'));
  });

  it('always returns a real class', () => {
    expect(coverTone('anything')).toContain('bg-');
  });
});

describe('languageKey', () => {
  it('maps known languages and falls back to other', () => {
    expect(languageKey('ar')).toBe('ar');
    expect(languageKey('en')).toBe('en');
    expect(languageKey('fr')).toBe('other');
  });
});

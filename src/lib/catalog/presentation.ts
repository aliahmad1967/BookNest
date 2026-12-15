/**
 * Presentation helpers for catalogue books. The database stores both Arabic
 * and English titles; screens pick the reader's locale with a graceful fallback.
 */

export type LocalisableBook = {
  id: string;
  slug: string;
  titleAr: string;
  titleEn: string | null;
  authorAr: string;
  authorEn: string | null;
  descriptionAr: string | null;
  descriptionEn: string | null;
  language: string;
  coverPath: string | null;
  pageCount: number | null;
};

export type LocalisedCategory = {
  slug: string;
  name: string;
};

export type PresentedBook = {
  id: string;
  slug: string;
  title: string;
  author: string;
  description: string | null;
  language: string;
  coverPath: string | null;
  pageCount: number | null;
  categories: LocalisedCategory[];
};

export function localizeBook(
  book: LocalisableBook & { categories?: { slug: string; nameAr: string; nameEn: string }[] },
  locale: string,
): PresentedBook {
  const isArabic = locale === 'ar';

  return {
    id: book.id,
    slug: book.slug,
    title: isArabic ? book.titleAr : (book.titleEn ?? book.titleAr),
    author: isArabic ? book.authorAr : (book.authorEn ?? book.authorAr),
    description: isArabic ? book.descriptionAr : (book.descriptionEn ?? book.descriptionAr),
    language: book.language,
    coverPath: book.coverPath,
    pageCount: book.pageCount,
    categories: (book.categories ?? []).map((category) => ({
      slug: category.slug,
      name: isArabic ? category.nameAr : category.nameEn,
    })),
  };
}

export function languageKey(language: string): 'ar' | 'en' | 'other' {
  if (language === 'ar') return 'ar';
  if (language === 'en') return 'en';
  return 'other';
}

const coverTones = [
  'bg-primary text-primary-foreground',
  'bg-sidebar text-sidebar-foreground',
  'bg-copper text-white',
  'bg-sage/85 text-foreground',
  'bg-secondary text-secondary-foreground',
] as const;

/** Deterministic, token-based cover colour so the same book always looks alike. */
export function coverTone(slug: string): (typeof coverTones)[number] {
  let hash = 0;

  for (let index = 0; index < slug.length; index += 1) {
    hash = (hash * 31 + slug.charCodeAt(index)) | 0;
  }

  return coverTones[Math.abs(hash) % coverTones.length]!;
}

/** Fraction (0–1) of a book that has been read, or null when unknown. */
export function readingProgress(currentPage: number, pageCount: number | null): number | null {
  if (!pageCount || pageCount <= 0) return null;
  return Math.min(1, Math.max(0, currentPage / pageCount));
}

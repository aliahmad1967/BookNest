import 'server-only';

import type { Prisma } from '@prisma/client';

import { prisma } from '@/lib/db/prisma';

import type { CatalogFilters } from './filters';

export { CATALOG_SORTS } from './filters';
export type { CatalogFilters, CatalogSort } from './filters';

export const bookSelect = {
  id: true,
  slug: true,
  titleAr: true,
  titleEn: true,
  authorAr: true,
  authorEn: true,
  descriptionAr: true,
  descriptionEn: true,
  pageCount: true,
  language: true,
  coverPath: true,
  categories: {
    select: { slug: true, nameAr: true, nameEn: true },
    orderBy: { slug: 'asc' },
  },
} satisfies Prisma.BookSelect;

export const bookDetailSelect = {
  ...bookSelect,
  isbn: true,
  publisher: true,
  publishedYear: true,
} satisfies Prisma.BookSelect;

export type CatalogBook = Prisma.BookGetPayload<{ select: typeof bookSelect }>;
export type CatalogBookDetail = Prisma.BookGetPayload<{ select: typeof bookDetailSelect }>;

function sortByLocalised(
  books: CatalogBook[],
  key: 'title' | 'author',
  locale: string,
): CatalogBook[] {
  const collator = new Intl.Collator(locale === 'ar' ? 'ar' : 'en', { sensitivity: 'base' });
  const isArabic = locale === 'ar';

  return [...books].sort((first, second) => {
    const a =
      key === 'title'
        ? isArabic
          ? first.titleAr
          : (first.titleEn ?? first.titleAr)
        : isArabic
          ? first.authorAr
          : (first.authorEn ?? first.authorAr);
    const b =
      key === 'title'
        ? isArabic
          ? second.titleAr
          : (second.titleEn ?? second.titleAr)
        : isArabic
          ? second.authorAr
          : (second.authorEn ?? second.authorAr);

    return collator.compare(a, b);
  });
}

export async function listCatalogBooks(
  filters: CatalogFilters,
  locale: string,
): Promise<CatalogBook[]> {
  const where: Prisma.BookWhereInput = {};

  if (filters.q) {
    where.OR = [
      { titleAr: { contains: filters.q } },
      { titleEn: { contains: filters.q } },
      { authorAr: { contains: filters.q } },
      { authorEn: { contains: filters.q } },
      { isbn: { contains: filters.q } },
    ];
  }

  if (filters.category) {
    where.categories = { some: { slug: filters.category } };
  }

  if (filters.language) {
    where.language = filters.language;
  }

  const orderBy: Prisma.BookOrderByWithRelationInput[] =
    filters.sort === 'pages'
      ? [{ pageCount: 'desc' }, { titleAr: 'asc' }]
      : [{ createdAt: 'desc' }, { titleAr: 'asc' }];

  const books = await prisma.book.findMany({ where, select: bookSelect, orderBy });

  if (filters.sort === 'title') return sortByLocalised(books, 'title', locale);
  if (filters.sort === 'author') return sortByLocalised(books, 'author', locale);

  return books;
}

export async function listCategories(locale: string) {
  const categories = await prisma.category.findMany({
    select: { slug: true, nameAr: true, nameEn: true },
  });
  const collator = new Intl.Collator(locale === 'ar' ? 'ar' : 'en', { sensitivity: 'base' });

  return categories
    .map((category) => ({
      slug: category.slug,
      name: locale === 'ar' ? category.nameAr : category.nameEn,
    }))
    .sort((first, second) => collator.compare(first.name, second.name));
}

export async function getBookBySlug(slug: string): Promise<CatalogBookDetail | null> {
  return prisma.book.findUnique({ where: { slug }, select: bookDetailSelect });
}

export async function countCatalogBooks(): Promise<number> {
  return prisma.book.count();
}

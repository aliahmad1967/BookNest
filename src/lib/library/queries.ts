import 'server-only';

import type { Prisma } from '@prisma/client';

import { bookSelect } from '@/lib/catalog/queries';
import { readingProgress } from '@/lib/catalog/presentation';
import { prisma } from '@/lib/db/prisma';

import type { LibraryFilters, LibrarySort, LibraryStatusCounts } from './filters';
import { isLibraryStatus, type LibraryStatus } from './status';

export { LIBRARY_FILTER_STATUSES, LIBRARY_SORTS } from './filters';
export type { LibraryFilters, LibrarySort, LibraryStatusCounts } from './filters';

export const libraryEntrySelect = {
  id: true,
  status: true,
  currentPage: true,
  pageCount: true,
  favorite: true,
  startedAt: true,
  finishedAt: true,
  createdAt: true,
  updatedAt: true,
  book: { select: bookSelect },
} satisfies Prisma.LibraryEntrySelect;

export const libraryEntryWithSessionsSelect = {
  ...libraryEntrySelect,
  sessions: {
    select: { id: true, date: true, pagesRead: true, minutes: true, note: true },
    orderBy: { date: 'desc' },
    take: 5,
  },
} satisfies Prisma.LibraryEntrySelect;

export type LibraryEntryRecord = Prisma.LibraryEntryGetPayload<{
  select: typeof libraryEntrySelect;
}>;
export type LibraryEntryWithSessions = Prisma.LibraryEntryGetPayload<{
  select: typeof libraryEntryWithSessionsSelect;
}>;

export async function getLibraryStatusCounts(userId: string): Promise<LibraryStatusCounts> {
  const rows = await prisma.libraryEntry.groupBy({
    by: ['status'],
    where: { userId },
    _count: { _all: true },
  });

  const counts: LibraryStatusCounts = {
    all: 0,
    wantToRead: 0,
    reading: 0,
    completed: 0,
    abandoned: 0,
  };

  for (const row of rows) {
    const count = row._count._all;
    counts.all += count;

    if (isLibraryStatus(row.status)) {
      counts[row.status] = count;
    }
  }

  return counts;
}

function sortLibraryEntries(
  entries: LibraryEntryRecord[],
  sort: LibrarySort,
  locale: string,
): LibraryEntryRecord[] {
  const collator = new Intl.Collator(locale === 'ar' ? 'ar' : 'en', { sensitivity: 'base' });
  const isArabic = locale === 'ar';

  return [...entries].sort((first, second) => {
    if (sort === 'progress') {
      const a = readingProgress(first.currentPage, first.pageCount) ?? -1;
      const b = readingProgress(second.currentPage, second.pageCount) ?? -1;
      if (a !== b) return b - a;
    }

    if (sort === 'title' || sort === 'progress') {
      const a = isArabic ? first.book.titleAr : (first.book.titleEn ?? first.book.titleAr);
      const b = isArabic ? second.book.titleAr : (second.book.titleEn ?? second.book.titleAr);
      return collator.compare(a, b);
    }

    const a = isArabic ? first.book.authorAr : (first.book.authorEn ?? first.book.authorAr);
    const b = isArabic ? second.book.authorAr : (second.book.authorEn ?? second.book.authorAr);
    return collator.compare(a, b);
  });
}

export async function listLibraryEntries(
  userId: string,
  filters: LibraryFilters,
  locale: string,
): Promise<LibraryEntryRecord[]> {
  const where: Prisma.LibraryEntryWhereInput = { userId };

  if (filters.status !== 'all') {
    where.status = filters.status;
  }

  if (filters.q) {
    where.book = {
      OR: [
        { titleAr: { contains: filters.q } },
        { titleEn: { contains: filters.q } },
        { authorAr: { contains: filters.q } },
        { authorEn: { contains: filters.q } },
      ],
    };
  }

  const entries = await prisma.libraryEntry.findMany({
    where,
    select: libraryEntrySelect,
    orderBy: { updatedAt: 'desc' },
  });

  if (filters.sort === 'updated') return entries;

  return sortLibraryEntries(entries, filters.sort, locale);
}

export async function getLibraryEntryForBook(
  userId: string,
  bookId: string,
): Promise<LibraryEntryWithSessions | null> {
  return prisma.libraryEntry.findUnique({
    where: { userId_bookId: { userId, bookId } },
    select: libraryEntryWithSessionsSelect,
  });
}

/** Shelf lookup for catalogue pages, so cards can show status instead of "add". */
export async function getLibraryEntryMap(
  userId: string,
  bookIds: string[],
): Promise<Map<string, { id: string; status: LibraryStatus }>> {
  if (bookIds.length === 0) return new Map();

  const entries = await prisma.libraryEntry.findMany({
    where: { userId, bookId: { in: bookIds } },
    select: { id: true, bookId: true, status: true },
  });

  const map = new Map<string, { id: string; status: LibraryStatus }>();
  for (const entry of entries) {
    if (isLibraryStatus(entry.status)) {
      map.set(entry.bookId, { id: entry.id, status: entry.status });
    }
  }

  return map;
}

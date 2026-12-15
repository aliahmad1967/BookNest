import 'server-only';

import type { Prisma } from '@prisma/client';

import { prisma } from '@/lib/db/prisma';
import { libraryEntrySelect } from '@/lib/library/queries';

const readingEntrySelect = {
  ...libraryEntrySelect,
  sessions: {
    select: { id: true, date: true, pagesRead: true, minutes: true, note: true },
    orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
    take: 1,
  },
} satisfies Prisma.LibraryEntrySelect;

const recentSessionBookSelect = {
  slug: true,
  titleAr: true,
  titleEn: true,
  authorAr: true,
  authorEn: true,
} satisfies Prisma.BookSelect;

export type ReadingEntry = Prisma.LibraryEntryGetPayload<{ select: typeof readingEntrySelect }>;

export type RecentReadingSession = Prisma.ReadingSessionGetPayload<{
  select: {
    id: true;
    date: true;
    pagesRead: true;
    minutes: true;
    note: true;
    entry: { select: { id: true; book: { select: typeof recentSessionBookSelect } } };
  };
}>;

export type ReadingOverview = {
  entries: ReadingEntry[];
  recentSessions: RecentReadingSession[];
  totals: {
    pages: number;
    minutes: number;
    sessions: number;
    weekPages: number;
  };
};

const recentSessionSelect = {
  id: true,
  date: true,
  pagesRead: true,
  minutes: true,
  note: true,
  entry: {
    select: {
      id: true,
      book: { select: recentSessionBookSelect },
    },
  },
} satisfies Prisma.ReadingSessionSelect;

export async function getReadingOverview(userId: string): Promise<ReadingOverview> {
  const weekStart = new Date();
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(weekStart.getDate() - 6);

  const [entries, recentSessions, totals, week] = await Promise.all([
    prisma.libraryEntry.findMany({
      where: { userId, status: 'reading' },
      select: readingEntrySelect,
      orderBy: { updatedAt: 'desc' },
    }),
    prisma.readingSession.findMany({
      where: { entry: { userId } },
      select: recentSessionSelect,
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
      take: 8,
    }),
    prisma.readingSession.aggregate({
      where: { entry: { userId } },
      _sum: { pagesRead: true, minutes: true },
      _count: { _all: true },
    }),
    prisma.readingSession.aggregate({
      where: { entry: { userId }, date: { gte: weekStart } },
      _sum: { pagesRead: true },
    }),
  ]);

  return {
    entries,
    recentSessions,
    totals: {
      pages: totals._sum.pagesRead ?? 0,
      minutes: totals._sum.minutes ?? 0,
      sessions: totals._count._all,
      weekPages: week._sum.pagesRead ?? 0,
    },
  };
}

export async function getSessionsForEntry(userId: string, entryId: string) {
  return prisma.readingSession.findMany({
    where: { entryId, entry: { userId } },
    select: { id: true, date: true, pagesRead: true, minutes: true, note: true },
    orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
    take: 5,
  });
}

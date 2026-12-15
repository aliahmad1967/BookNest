import 'server-only';

import { prisma } from '@/lib/db/prisma';
import { completionDate, goalProgress, type GoalProgress, yearRange } from '@/lib/goals/progress';
import type { LibraryStatus } from '@/lib/library/status';
import { libraryEntrySelect, type LibraryEntryRecord } from '@/lib/library/queries';

import { computeStreak, countUniqueDays, findBestMonth, type SessionPoint } from './metrics';

export type MonthActivity = {
  /** First day of the month, used for the label. */
  month: Date;
  pages: number;
  sessions: number;
};

export type GenreStat = {
  slug: string;
  nameAr: string;
  nameEn: string;
  count: number;
};

export type ReaderAnalytics = {
  totals: { pages: number; minutes: number; sessions: number };
  thisYear: { pages: number; minutes: number; sessions: number; daysRead: number };
  averages: { pagesPerSession: number; minutesPerSession: number };
  streak: { current: number; longest: number };
  bestMonth: { month: Date; pages: number } | null;
  favouriteGenres: GenreStat[];
  completedBooks: LibraryEntryRecord[];
  reviews: { count: number; average: number | null };
};

export type DashboardData = {
  counts: Record<LibraryStatus | 'all', number>;
  completedThisYear: number;
  currentReading: LibraryEntryRecord[];
  recentlyAdded: LibraryEntryRecord[];
  recentlyCompleted: LibraryEntryRecord[];
  activity: MonthActivity[];
  totals: { pages: number; minutes: number };
  goal: { year: number; progress: GoalProgress } | null;
  analytics: ReaderAnalytics;
};

function monthKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth()}`;
}

/** Twelve buckets ending with the current month, oldest first. */
function buildMonthBuckets(now: Date): Map<string, MonthActivity> {
  const buckets = new Map<string, MonthActivity>();

  for (let offset = 11; offset >= 0; offset -= 1) {
    const month = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    buckets.set(monthKey(month), { month, pages: 0, sessions: 0 });
  }

  return buckets;
}

function sumSessions(sessions: SessionPoint[]): { pages: number; minutes: number } {
  let pages = 0;
  let minutes = 0;

  for (const session of sessions) {
    pages += session.pagesRead;
    minutes += session.minutes ?? 0;
  }

  return { pages, minutes };
}

function rankGenres(
  rows: { book: { categories: { slug: string; nameAr: string; nameEn: string }[] } }[],
): GenreStat[] {
  const genres = new Map<string, GenreStat>();

  for (const row of rows) {
    for (const category of row.book.categories) {
      const existing = genres.get(category.slug);
      if (existing) {
        existing.count += 1;
      } else {
        genres.set(category.slug, { ...category, count: 1 });
      }
    }
  }

  return [...genres.values()]
    .sort((a, b) => b.count - a.count || a.nameAr.localeCompare(b.nameAr, 'ar'))
    .slice(0, 5);
}

export async function getDashboardData(
  userId: string,
  now: Date = new Date(),
): Promise<DashboardData> {
  const currentYear = now.getFullYear();
  const { start: yearStart, end: yearEnd } = yearRange(currentYear);
  const windowStart = new Date(now.getFullYear(), now.getMonth() - 11, 1);
  const windowEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  const [
    groups,
    completedRows,
    currentReading,
    recentlyAdded,
    recentlyCompleted,
    goal,
    allSessions,
    genreRows,
    completedBooks,
    reviewAggregate,
  ] = await Promise.all([
    prisma.libraryEntry.groupBy({
      by: ['status'],
      where: { userId },
      _count: { _all: true },
    }),
    prisma.libraryEntry.findMany({
      where: { userId, status: 'completed' },
      select: { finishedAt: true, updatedAt: true },
    }),
    prisma.libraryEntry.findMany({
      where: { userId, status: 'reading' },
      select: libraryEntrySelect,
      orderBy: { updatedAt: 'desc' },
      take: 4,
    }),
    prisma.libraryEntry.findMany({
      where: { userId },
      select: libraryEntrySelect,
      orderBy: { createdAt: 'desc' },
      take: 4,
    }),
    prisma.libraryEntry.findMany({
      where: { userId, status: 'completed' },
      select: libraryEntrySelect,
      orderBy: [{ finishedAt: 'desc' }, { updatedAt: 'desc' }],
      take: 3,
    }),
    prisma.readingGoal.findUnique({
      where: { userId_year: { userId, year: currentYear } },
      select: { target: true },
    }),
    prisma.readingSession.findMany({
      where: { entry: { userId } },
      select: { date: true, pagesRead: true, minutes: true },
      orderBy: { date: 'asc' },
    }),
    prisma.libraryEntry.findMany({
      where: { userId, status: { in: ['completed', 'reading'] } },
      select: {
        book: {
          select: { categories: { select: { slug: true, nameAr: true, nameEn: true } } },
        },
      },
    }),
    prisma.libraryEntry.findMany({
      where: { userId, status: 'completed' },
      select: libraryEntrySelect,
      orderBy: [{ finishedAt: 'desc' }, { updatedAt: 'desc' }],
      take: 8,
    }),
    prisma.review.aggregate({
      where: { userId },
      _avg: { rating: true },
      _count: { _all: true },
    }),
  ]);

  const counts: Record<LibraryStatus | 'all', number> = {
    all: 0,
    wantToRead: 0,
    reading: 0,
    completed: 0,
    abandoned: 0,
  };

  for (const group of groups) {
    const count = group._count._all;
    counts.all += count;
    if (group.status in counts && group.status !== 'all') {
      counts[group.status as LibraryStatus] = count;
    }
  }

  const from = yearStart.getTime();
  const to = yearEnd.getTime();
  const completedThisYear = completedRows.filter((row) => {
    const time = completionDate(row).getTime();
    return time >= from && time < to;
  }).length;

  const buckets = buildMonthBuckets(now);
  for (const session of allSessions) {
    if (session.date < windowStart || session.date >= windowEnd) continue;
    const bucket = buckets.get(monthKey(session.date));
    if (!bucket) continue;
    bucket.pages += session.pagesRead;
    bucket.sessions += 1;
  }

  const totals = sumSessions(allSessions);
  const thisYearSessions = allSessions.filter(
    (session) => session.date >= yearStart && session.date < yearEnd,
  );
  const thisYearTotals = sumSessions(thisYearSessions);
  const sessionCount = allSessions.length;

  return {
    counts,
    completedThisYear,
    currentReading,
    recentlyAdded,
    recentlyCompleted,
    activity: [...buckets.values()],
    totals,
    goal: goal
      ? {
          year: currentYear,
          progress: goalProgress(goal.target, completedThisYear),
        }
      : null,
    analytics: {
      totals: { ...totals, sessions: sessionCount },
      thisYear: {
        ...thisYearTotals,
        sessions: thisYearSessions.length,
        daysRead: countUniqueDays(thisYearSessions.map((session) => session.date)),
      },
      averages: {
        pagesPerSession: sessionCount ? Math.round(totals.pages / sessionCount) : 0,
        minutesPerSession: sessionCount ? Math.round(totals.minutes / sessionCount) : 0,
      },
      streak: computeStreak(
        allSessions.map((session) => session.date),
        now,
      ),
      bestMonth: findBestMonth(allSessions),
      favouriteGenres: rankGenres(genreRows),
      completedBooks,
      reviews: {
        count: reviewAggregate._count._all,
        average: reviewAggregate._avg.rating,
      },
    },
  };
}

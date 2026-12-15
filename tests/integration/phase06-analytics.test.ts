import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { hashPassword } from '@/lib/auth/password';
import { resolveSessionUser, startSession } from '@/lib/auth/session-service';
import { prisma } from '@/lib/db/prisma';
import { getDashboardData } from '@/lib/dashboard/queries';
import { updatePreferences } from '@/lib/preferences/service';

/**
 * Phase 06 analytics and preferences. This file builds a small, fully isolated
 * reading history so every aggregate can be asserted exactly instead of being
 * inferred from the shared demo seed.
 */
const stamp = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
const NOW = new Date(2026, 5, 15, 12, 0, 0);

function day(year: number, month: number, date: number): Date {
  return new Date(year, month - 1, date, 12, 0, 0);
}

describe('dashboard analytics', () => {
  let userId: string;
  let otherUserId: string;

  beforeAll(async () => {
    const passwordHash = await hashPassword('BookNest!2026');

    const user = await prisma.user.create({
      data: { email: `analytics-${stamp}@booknest.test`, name: 'Analytics Reader', passwordHash },
      select: { id: true },
    });
    userId = user.id;

    const other = await prisma.user.create({
      data: { email: `analytics-other-${stamp}@booknest.test`, name: 'Other Reader', passwordHash },
      select: { id: true },
    });
    otherUserId = other.id;

    const poetry = await prisma.category.create({
      data: { slug: `poetry-${stamp}`, nameAr: 'شعر', nameEn: 'Poetry' },
      select: { id: true },
    });
    const history = await prisma.category.create({
      data: { slug: `history-${stamp}`, nameAr: 'تاريخ', nameEn: 'History' },
      select: { id: true },
    });

    const [completedOne, completedTwo, abandoned] = await Promise.all([
      prisma.book.create({
        data: {
          slug: `analytics-poetry-1-${stamp}`,
          titleAr: 'ديوان أول',
          titleEn: 'First Collection',
          authorAr: 'شاعر',
          authorEn: 'Poet',
          pageCount: 200,
          categories: { connect: { id: poetry.id } },
        },
        select: { id: true },
      }),
      prisma.book.create({
        data: {
          slug: `analytics-poetry-2-${stamp}`,
          titleAr: 'ديوان ثانٍ',
          titleEn: 'Second Collection',
          authorAr: 'شاعر',
          authorEn: 'Poet',
          pageCount: 150,
          categories: { connect: { id: poetry.id } },
        },
        select: { id: true },
      }),
      prisma.book.create({
        data: {
          slug: `analytics-history-${stamp}`,
          titleAr: 'كتاب تاريخ',
          titleEn: 'History Book',
          authorAr: 'مؤرخ',
          authorEn: 'Historian',
          pageCount: 300,
          categories: { connect: { id: history.id } },
        },
        select: { id: true },
      }),
    ]);

    const [first, second] = await Promise.all([
      prisma.libraryEntry.create({
        data: {
          userId,
          bookId: completedOne.id,
          status: 'completed',
          currentPage: 200,
          pageCount: 200,
          finishedAt: day(2026, 2, 10),
        },
        select: { id: true },
      }),
      prisma.libraryEntry.create({
        data: {
          userId,
          bookId: completedTwo.id,
          status: 'completed',
          currentPage: 150,
          pageCount: 150,
          finishedAt: day(2026, 5, 1),
        },
        select: { id: true },
      }),
      prisma.libraryEntry.create({
        data: {
          userId,
          bookId: abandoned.id,
          status: 'abandoned',
          currentPage: 40,
          pageCount: 300,
          startedAt: day(2026, 1, 1),
        },
        select: { id: true },
      }),
    ]);

    await prisma.libraryEntry.create({
      data: {
        userId: otherUserId,
        bookId: abandoned.id,
        status: 'completed',
        currentPage: 300,
        pageCount: 300,
        finishedAt: day(2026, 3, 1),
      },
    });

    await prisma.readingSession.createMany({
      data: [
        // February: 30 pages across two sessions.
        { entryId: first.id, date: day(2026, 2, 4), pagesRead: 10, minutes: 20 },
        { entryId: first.id, date: day(2026, 2, 5), pagesRead: 20, minutes: 30 },
        // June: a two-day streak ending yesterday relative to NOW.
        { entryId: second.id, date: day(2026, 6, 13), pagesRead: 25, minutes: 40 },
        { entryId: second.id, date: day(2026, 6, 14), pagesRead: 15, minutes: 20 },
        // Previous year: counted in lifetime totals, not in this year.
        { entryId: first.id, date: day(2025, 12, 30), pagesRead: 5, minutes: 10 },
      ],
    });

    // A session belonging to someone else must never leak into this dashboard.
    const otherEntry = await prisma.libraryEntry.findFirstOrThrow({
      where: { userId: otherUserId },
      select: { id: true },
    });
    await prisma.readingSession.create({
      data: { entryId: otherEntry.id, date: day(2026, 6, 14), pagesRead: 999, minutes: 999 },
    });

    await prisma.readingGoal.create({ data: { userId, year: 2026, target: 10 } });
    await prisma.review.create({
      data: { userId, bookId: completedOne.id, rating: 4, body: 'مراجعة' },
    });
  });

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { id: { in: [userId, otherUserId] } } });
  });

  it('counts shelves and this year’s completions', async () => {
    const data = await getDashboardData(userId, NOW);

    expect(data.counts).toEqual({ all: 3, wantToRead: 0, reading: 0, completed: 2, abandoned: 1 });
    expect(data.completedThisYear).toBe(2);
    expect(data.goal?.progress.percent).toBe(20);
  });

  it('aggregates lifetime and yearly totals without other readers', async () => {
    const { analytics } = await getDashboardData(userId, NOW);

    expect(analytics.totals).toEqual({ pages: 75, minutes: 120, sessions: 5 });
    expect(analytics.thisYear).toEqual({ pages: 70, minutes: 110, sessions: 4, daysRead: 4 });
    expect(analytics.averages).toEqual({ pagesPerSession: 15, minutesPerSession: 24 });
  });

  it('computes streaks and the best month', async () => {
    const { analytics } = await getDashboardData(userId, NOW);

    expect(analytics.streak).toEqual({ current: 2, longest: 2 });
    expect(analytics.bestMonth?.pages).toBe(40);
    expect(analytics.bestMonth?.month.getMonth()).toBe(5);
  });

  it('ranks genres from finished and in-progress books', async () => {
    const { analytics } = await getDashboardData(userId, NOW);

    expect(analytics.favouriteGenres[0]).toMatchObject({ nameEn: 'Poetry', count: 2 });
    expect(analytics.favouriteGenres).toHaveLength(1);
  });

  it('returns recent completed books newest first', async () => {
    const { analytics } = await getDashboardData(userId, NOW);

    expect(analytics.completedBooks).toHaveLength(2);
    expect(analytics.completedBooks[0]?.book.titleEn).toBe('Second Collection');
    expect(analytics.reviews).toEqual({ count: 1, average: 4 });
  });

  it('keeps the twelve activity buckets month-aligned', async () => {
    const { activity } = await getDashboardData(userId, NOW);

    expect(activity).toHaveLength(12);
    expect(activity[11]?.month.getMonth()).toBe(5);
    expect(activity.reduce((sum, month) => sum + month.pages, 0)).toBe(75);
  });
});

describe('preferences service', () => {
  let userId: string;

  beforeAll(async () => {
    const user = await prisma.user.create({
      data: {
        email: `preferences-${stamp}@booknest.test`,
        name: 'Preferences Reader',
        passwordHash: await hashPassword('BookNest!2026'),
      },
      select: { id: true },
    });
    userId = user.id;
  });

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { id: userId } });
  });

  it('persists the reader’s choices', async () => {
    const result = await updatePreferences(userId, { calendar: 'hijri', numerals: 'latn' });

    expect(result).toEqual({ ok: true });
    const stored = await prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { calendar: true, numerals: true },
    });
    expect(stored).toEqual({ calendar: 'hijri', numerals: 'latn' });
  });

  it('exposes the choices through the session user', async () => {
    const token = await startSession(userId);
    const user = await resolveSessionUser(token);

    expect(user?.calendar).toBe('hijri');
    expect(user?.numerals).toBe('latn');
  });

  it('normalises a hand-edited value instead of returning it raw', async () => {
    await prisma.user.update({
      where: { id: userId },
      data: { calendar: 'julian', numerals: 'roman' },
    });

    const token = await startSession(userId);
    const user = await resolveSessionUser(token);

    expect(user?.calendar).toBe('gregory');
    expect(user?.numerals).toBe('locale');
  });
});

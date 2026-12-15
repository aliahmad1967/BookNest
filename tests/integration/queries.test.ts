import { PrismaClient } from '@prisma/client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import {
  countCatalogBooks,
  getBookBySlug,
  listCatalogBooks,
  listCategories,
} from '@/lib/catalog/queries';
import { getDashboardData } from '@/lib/dashboard/queries';
import { getGoalForYear, getGoalsOverview } from '@/lib/goals/queries';
import {
  getLibraryEntryForBook,
  getLibraryEntryMap,
  getLibraryStatusCounts,
  listLibraryEntries,
} from '@/lib/library/queries';
import { getReadingOverview } from '@/lib/reading/queries';

/**
 * Read-only assertions against the deterministic seeded demo library. The
 * expected numbers mirror prisma/seed.ts and are intentionally explicit so a
 * regression in a query shows up as a readable failure.
 */
const prisma = new PrismaClient();

const DEMO_EMAIL = 'demo@booknest.app';

describe('catalogue, library, reading, and goal queries', () => {
  let demoUserId: string;

  beforeAll(async () => {
    const demo = await prisma.user.findUniqueOrThrow({
      where: { email: DEMO_EMAIL },
      select: { id: true },
    });
    demoUserId = demo.id;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('catalogue', () => {
    it('counts every seeded book', async () => {
      expect(await countCatalogBooks()).toBe(10);
    });

    it('lists categories in the requested language', async () => {
      const arabic = await listCategories('ar');
      const english = await listCategories('en');

      expect(arabic).toHaveLength(15);
      expect(arabic.map((category) => category.slug)).toContain('novels');
      expect(arabic.find((category) => category.slug === 'novels')?.name).toBe('روايات');
      expect(english.find((category) => category.slug === 'novels')?.name).toBe('Novels');
    });

    it('filters by query, category, and language', async () => {
      const byQuery = await listCatalogBooks(
        { q: 'خلدون', category: null, language: null, sort: 'recent' },
        'ar',
      );
      expect(byQuery.map((book) => book.slug)).toEqual(['muqaddimah']);

      const byCategory = await listCatalogBooks(
        { q: '', category: 'psychology', language: null, sort: 'recent' },
        'en',
      );
      expect(byCategory.map((book) => book.slug)).toEqual(['thinking-fast-and-slow']);

      const byLanguage = await listCatalogBooks(
        { q: '', category: null, language: 'en', sort: 'recent' },
        'en',
      );
      expect(byLanguage).toHaveLength(4);
      expect(byLanguage.every((book) => book.language === 'en')).toBe(true);
    });

    it('sorts by page count descending', async () => {
      const books = await listCatalogBooks(
        { q: '', category: null, language: null, sort: 'pages' },
        'ar',
      );

      const counts = books.map((book) => book.pageCount ?? 0);
      expect(counts).toEqual([...counts].sort((a, b) => b - a));
      expect(books[0]?.slug).toBe('muqaddimah');
    });

    it('loads a full book detail and returns null for unknown slugs', async () => {
      const book = await getBookBySlug('muqaddimah');

      expect(book).not.toBeNull();
      expect(book?.titleEn).toBe('The Muqaddimah');
      expect(book?.publishedYear).toBe(1377);
      expect(book?.categories.map((category) => category.slug).sort()).toEqual([
        'history',
        'philosophy',
      ]);
      expect(await getBookBySlug('missing-book')).toBeNull();
    });
  });

  describe('library', () => {
    it('reports status counts for the demo reader', async () => {
      expect(await getLibraryStatusCounts(demoUserId)).toEqual({
        all: 10,
        wantToRead: 4,
        reading: 2,
        completed: 3,
        abandoned: 1,
      });
    });

    it('filters entries by shelf and search term', async () => {
      const completed = await listLibraryEntries(
        demoUserId,
        { status: 'completed', q: '', sort: 'updated' },
        'ar',
      );
      expect(completed).toHaveLength(3);
      expect(completed.every((entry) => entry.status === 'completed')).toBe(true);

      const search = await listLibraryEntries(
        demoUserId,
        { status: 'all', q: 'همنغواي', sort: 'updated' },
        'ar',
      );
      expect(search.map((entry) => entry.book.slug)).toEqual(['the-old-man-and-the-sea']);
    });

    it('sorts by reading progress without dropping finished books', async () => {
      const sorted = await listLibraryEntries(
        demoUserId,
        { status: 'all', q: '', sort: 'progress' },
        'ar',
      );

      expect(sorted).toHaveLength(10);
      // The three completed books sit at 100%, followed by the in-progress ones.
      expect(sorted.slice(0, 3).every((entry) => entry.status === 'completed')).toBe(true);
    });

    it('looks up one entry with its recent sessions', async () => {
      const book = await prisma.book.findUniqueOrThrow({
        where: { slug: 'muqaddimah' },
        select: { id: true },
      });
      const entry = await getLibraryEntryForBook(demoUserId, book.id);

      expect(entry?.status).toBe('reading');
      expect(entry?.currentPage).toBe(214);
      expect(entry?.sessions).toHaveLength(5);
      expect(entry?.sessions[0]?.date.getTime()).toBeGreaterThanOrEqual(
        entry?.sessions[1]?.date.getTime() ?? 0,
      );
    });

    it('maps shelf statuses for catalogue cards', async () => {
      const books = await prisma.book.findMany({ select: { id: true } });
      const map = await getLibraryEntryMap(
        demoUserId,
        books.map((book) => book.id),
      );

      expect(map.size).toBe(10);
      expect(map.get(books[0]!.id)?.status).toBeDefined();
      expect(await getLibraryEntryMap(demoUserId, [])).toEqual(new Map());
    });
  });

  describe('reading overview', () => {
    it('aggregates the seeded sessions', async () => {
      const overview = await getReadingOverview(demoUserId);

      expect(overview.totals).toEqual({
        pages: 987,
        minutes: 960,
        sessions: 24,
        weekPages: expect.any(Number),
      });
      expect(overview.entries.map((entry) => entry.book.slug).sort()).toEqual([
        'muqaddimah',
        'sapiens',
      ]);
      expect(overview.recentSessions).toHaveLength(8);
      expect(overview.recentSessions[0]?.entry.book.slug).toBeDefined();
      expect(overview.totals.weekPages).toBeGreaterThanOrEqual(0);
      expect(overview.totals.weekPages).toBeLessThanOrEqual(overview.totals.pages);
    });
  });

  describe('dashboard', () => {
    it('matches the seeded library and goal', async () => {
      const data = await getDashboardData(demoUserId);

      expect(data.counts).toEqual({
        all: 10,
        wantToRead: 4,
        reading: 2,
        completed: 3,
        abandoned: 1,
      });
      expect(data.completedThisYear).toBe(3);
      expect(data.currentReading).toHaveLength(2);
      expect(data.recentlyAdded).toHaveLength(4);
      expect(data.recentlyCompleted.map((entry) => entry.status)).toEqual([
        'completed',
        'completed',
        'completed',
      ]);
      expect(data.activity).toHaveLength(12);
      expect(data.totals).toEqual({ pages: 987, minutes: 960 });
      expect(data.goal?.progress.target).toBe(24);
      expect(data.goal?.progress.completed).toBe(3);
    });

    it('returns twelve month buckets ending with the current month', async () => {
      const now = new Date(2026, 5, 15, 12);
      const data = await getDashboardData(demoUserId, now);

      expect(data.activity).toHaveLength(12);
      expect(data.activity[11]?.month.getFullYear()).toBe(2026);
      expect(data.activity[11]?.month.getMonth()).toBe(5);
      expect(data.activity[0]?.month.getFullYear()).toBe(2025);
      expect(data.activity[0]?.month.getMonth()).toBe(6);
    });
  });

  describe('goals', () => {
    it('splits the current goal from the archive', async () => {
      const overview = await getGoalsOverview(demoUserId);
      const currentYear = new Date().getFullYear();

      expect(overview.currentYear).toBe(currentYear);
      expect(overview.current?.target).toBe(24);
      expect(overview.current?.progress.completed).toBe(3);
      expect(overview.completedThisYear).toBe(3);
      expect(overview.past.map((goal) => goal.year)).toEqual([currentYear - 1]);
      expect(overview.past[0]?.target).toBe(12);
    });

    it('loads one year on demand', async () => {
      const year = new Date().getFullYear();
      const goal = await getGoalForYear(demoUserId, year);

      expect(goal?.target).toBe(24);
      expect(await getGoalForYear(demoUserId, year - 5)).toBeNull();
    });
  });
});

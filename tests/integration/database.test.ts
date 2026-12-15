import { PrismaClient } from '@prisma/client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { LIBRARY_STATUSES } from '@/lib/library/status';

/**
 * Runs against the disposable database created by global-setup.ts, which
 * applies the real migrations and runs the real seed script.
 */
const prisma = new PrismaClient();

const DEMO_EMAIL = 'demo@booknest.app';

describe('BookNest database', () => {
  let demoUserId: string;

  beforeAll(async () => {
    const demo = await prisma.user.findUnique({ where: { email: DEMO_EMAIL } });
    if (!demo) throw new Error('Seed did not create the demo account.');
    demoUserId = demo.id;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('stores the demo account with a hashed password', async () => {
    const demo = await prisma.user.findUniqueOrThrow({
      where: { email: DEMO_EMAIL },
    });

    expect(demo.isDemo).toBe(true);
    expect(demo.name.length).toBeGreaterThan(0);
    expect(demo.passwordHash).not.toContain('BookNest!2026');
    expect(demo.passwordHash.startsWith('$2')).toBe(true);
  });

  it('seeds a catalogue with unique slugs and categories', async () => {
    const books = await prisma.book.findMany({
      include: { categories: true },
    });

    expect(books.length).toBeGreaterThanOrEqual(10);
    expect(new Set(books.map((book) => book.slug)).size).toBe(books.length);

    for (const book of books) {
      expect(book.titleAr.length).toBeGreaterThan(0);
      expect(book.authorAr.length).toBeGreaterThan(0);
      expect(book.pageCount).toBeGreaterThan(0);
      expect(book.categories.length).toBeGreaterThan(0);
    }
  });

  it('covers all four shelf states for the demo reader', async () => {
    const entries = await prisma.libraryEntry.findMany({
      where: { userId: demoUserId },
    });

    const statuses = entries.map((entry) => entry.status);
    for (const status of LIBRARY_STATUSES) {
      expect(statuses).toContain(status);
    }
    expect(statuses.filter((status) => status === 'completed').length).toBe(3);
  });

  it('keeps progress inside each book and consistent with sessions', async () => {
    const entries = await prisma.libraryEntry.findMany({
      where: { userId: demoUserId },
      include: { sessions: true },
    });

    for (const entry of entries) {
      expect(entry.pageCount).not.toBeNull();
      expect(entry.currentPage).toBeGreaterThanOrEqual(0);
      expect(entry.currentPage).toBeLessThanOrEqual(entry.pageCount ?? 0);

      const pagesRead = entry.sessions.reduce((total, session) => total + session.pagesRead, 0);
      expect(pagesRead).toBe(entry.currentPage);

      if (entry.status === 'completed') {
        expect(entry.currentPage).toBe(entry.pageCount);
        expect(entry.finishedAt).not.toBeNull();
        expect(entry.startedAt).not.toBeNull();
      }

      if (entry.status === 'wantToRead') {
        expect(entry.sessions).toHaveLength(0);
        expect(entry.currentPage).toBe(0);
      }
    }
  });

  it('stores rated reviews, one per book for the reader', async () => {
    const reviews = await prisma.review.findMany({
      where: { userId: demoUserId },
    });

    expect(reviews.length).toBeGreaterThanOrEqual(2);
    for (const review of reviews) {
      expect(review.rating).toBeGreaterThanOrEqual(1);
      expect(review.rating).toBeLessThanOrEqual(5);
      expect(review.body.length).toBeGreaterThan(0);
    }

    const bookIds = reviews.map((review) => review.bookId);
    expect(new Set(bookIds).size).toBe(bookIds.length);
  });

  it('orders reading-list items without duplicates', async () => {
    const lists = await prisma.readingList.findMany({
      where: { userId: demoUserId },
      include: { items: { orderBy: { position: 'asc' } } },
    });

    expect(lists.length).toBeGreaterThanOrEqual(3);
    for (const list of lists) {
      expect(list.items.length).toBeGreaterThan(0);
      list.items.forEach((item, index) => {
        expect(item.position).toBe(index);
      });
      const bookIds = list.items.map((item) => item.bookId);
      expect(new Set(bookIds).size).toBe(bookIds.length);
    }
  });

  it('has an annual goal for the current year', async () => {
    const goal = await prisma.readingGoal.findUnique({
      where: {
        userId_year: { userId: demoUserId, year: new Date().getFullYear() },
      },
    });

    expect(goal).not.toBeNull();
    expect(goal?.target).toBeGreaterThan(0);
  });

  it('rejects a second shelf entry for the same book', async () => {
    const entry = await prisma.libraryEntry.findFirstOrThrow({
      where: { userId: demoUserId },
    });

    await expect(
      prisma.libraryEntry.create({
        data: {
          userId: demoUserId,
          bookId: entry.bookId,
          status: 'wantToRead',
        },
      }),
    ).rejects.toThrow();
  });

  it('cascades deletes from a user to their library', async () => {
    const user = await prisma.user.create({
      data: {
        email: `cascade-${Date.now()}@booknest.test`,
        name: 'Cascade test',
        passwordHash: 'not-a-real-hash',
      },
    });
    const book = await prisma.book.findFirstOrThrow();

    const entry = await prisma.libraryEntry.create({
      data: { userId: user.id, bookId: book.id, status: 'wantToRead' },
    });

    await prisma.user.delete({ where: { id: user.id } });

    const remaining = await prisma.libraryEntry.findUnique({
      where: { id: entry.id },
    });
    expect(remaining).toBeNull();
  });
});

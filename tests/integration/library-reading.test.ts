import { PrismaClient } from '@prisma/client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { getGoalsOverview } from '@/lib/goals/queries';
import { removeReadingGoal, saveReadingGoal } from '@/lib/goals/service';
import {
  addBookToLibrary,
  removeLibraryEntry,
  toggleLibraryFavorite,
  updateLibraryStatus,
} from '@/lib/library/service';
import { logReadingSession, setEntryProgress } from '@/lib/reading/service';

/**
 * Exercises the library and reading services against the disposable database,
 * using throwaway accounts so the seeded demo library is never disturbed.
 */
const prisma = new PrismaClient();

const stamp = `${Date.now()}-${Math.random().toString(36).slice(2)}`;

async function createUser(label: string) {
  return prisma.user.create({
    data: {
      email: `${label}-${stamp}@booknest.test`,
      name: label,
      passwordHash: 'integration-test-hash',
    },
    select: { id: true },
  });
}

async function bookId(slug: string) {
  const book = await prisma.book.findUniqueOrThrow({
    where: { slug },
    select: { id: true },
  });
  return book.id;
}

describe('library and reading services', () => {
  let userId: string;
  let otherUserId: string;
  let azazeel: string;
  let oldMan: string;
  let menInTheSun: string;
  let azazeelEntryId: string;

  beforeAll(async () => {
    const [user, otherUser] = await Promise.all([createUser('reader'), createUser('other')]);
    userId = user.id;
    otherUserId = otherUser.id;

    [azazeel, oldMan, menInTheSun] = await Promise.all([
      bookId('azazeel'),
      bookId('the-old-man-and-the-sea'),
      bookId('men-in-the-sun'),
    ]);
  });

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { id: { in: [userId, otherUserId] } } });
    await prisma.$disconnect();
  });

  it('adds a catalogue book to a shelf with clean progress', async () => {
    const result = await addBookToLibrary(userId, azazeel, 'wantToRead');

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.created).toBe(true);
    azazeelEntryId = result.entryId;

    const entry = await prisma.libraryEntry.findUniqueOrThrow({
      where: { id: result.entryId },
    });
    expect(entry.userId).toBe(userId);
    expect(entry.status).toBe('wantToRead');
    expect(entry.currentPage).toBe(0);
    expect(entry.pageCount).toBe(384);
    expect(entry.startedAt).toBeNull();
    expect(entry.finishedAt).toBeNull();
  });

  it('re-adding the same book is idempotent', async () => {
    const result = await addBookToLibrary(userId, azazeel, 'reading');

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.created).toBe(false);
    expect(result.entryId).toBe(azazeelEntryId);

    expect(await prisma.libraryEntry.count({ where: { userId, bookId: azazeel } })).toBe(1);
  });

  it('reports catalogue and entry errors instead of throwing', async () => {
    expect(await addBookToLibrary(userId, 'missing-book', 'wantToRead')).toEqual({
      ok: false,
      code: 'errors.bookNotFound',
    });
    expect(await updateLibraryStatus(userId, 'missing-entry', 'reading')).toEqual({
      ok: false,
      code: 'errors.entryNotFound',
    });
    expect(await toggleLibraryFavorite(userId, 'missing-entry')).toEqual({
      ok: false,
      code: 'errors.entryNotFound',
    });
    expect(await removeLibraryEntry(userId, 'missing-entry')).toEqual({
      ok: false,
      code: 'errors.entryNotFound',
    });
  });

  it('moves an entry to reading and records the start date', async () => {
    expect(await updateLibraryStatus(userId, azazeelEntryId, 'reading')).toEqual({ ok: true });

    const entry = await prisma.libraryEntry.findUniqueOrThrow({
      where: { id: azazeelEntryId },
    });
    expect(entry.status).toBe('reading');
    expect(entry.startedAt).not.toBeNull();
    expect(entry.finishedAt).toBeNull();
  });

  it('toggles the favourite flag', async () => {
    expect(await toggleLibraryFavorite(userId, azazeelEntryId)).toEqual({ ok: true });
    expect(
      (await prisma.libraryEntry.findUniqueOrThrow({ where: { id: azazeelEntryId } })).favorite,
    ).toBe(true);

    expect(await toggleLibraryFavorite(userId, azazeelEntryId)).toEqual({ ok: true });
    expect(
      (await prisma.libraryEntry.findUniqueOrThrow({ where: { id: azazeelEntryId } })).favorite,
    ).toBe(false);
  });

  it('logs a session, advances progress, and keeps the note', async () => {
    const date = new Date(2026, 4, 10, 12, 0, 0);
    const result = await logReadingSession(userId, {
      entryId: azazeelEntryId,
      pagesRead: 20,
      minutes: 30,
      note: 'ملاحظة اختبار',
      date,
    });

    expect(result).toEqual({ ok: true });

    const entry = await prisma.libraryEntry.findUniqueOrThrow({
      where: { id: azazeelEntryId },
    });
    expect(entry.currentPage).toBe(20);
    expect(entry.status).toBe('reading');

    const session = await prisma.readingSession.findFirstOrThrow({
      where: { entryId: azazeelEntryId },
    });
    expect(session.pagesRead).toBe(20);
    expect(session.minutes).toBe(30);
    expect(session.note).toBe('ملاحظة اختبار');
    expect(session.date.getTime()).toBe(date.getTime());
  });

  it('rejects a session that exceeds the remaining pages', async () => {
    const result = await logReadingSession(userId, {
      entryId: azazeelEntryId,
      pagesRead: 400,
      date: new Date(),
    });

    expect(result).toEqual({ ok: false, code: 'errors.pagesOverRemaining' });
    expect(await prisma.readingSession.count({ where: { entryId: azazeelEntryId } })).toBe(1);
  });

  it('only logs sessions for books in progress', async () => {
    const added = await addBookToLibrary(userId, menInTheSun, 'wantToRead');
    if (!added.ok) throw new Error('setup failed');

    const result = await logReadingSession(userId, {
      entryId: added.entryId,
      pagesRead: 5,
      date: new Date(),
    });

    expect(result).toEqual({ ok: false, code: 'errors.notReading' });
  });

  it('completes a book when a session reaches the last page', async () => {
    const added = await addBookToLibrary(userId, oldMan, 'reading');
    if (!added.ok) throw new Error('setup failed');

    const result = await logReadingSession(userId, {
      entryId: added.entryId,
      pagesRead: 127,
      date: new Date(),
    });

    expect(result).toEqual({ ok: true });

    const entry = await prisma.libraryEntry.findUniqueOrThrow({
      where: { id: added.entryId },
    });
    expect(entry.status).toBe('completed');
    expect(entry.currentPage).toBe(127);
    expect(entry.finishedAt).not.toBeNull();
  });

  it('starts reading when direct progress moves past page zero', async () => {
    const added = await addBookToLibrary(userId, menInTheSun, 'wantToRead');
    if (!added.ok) throw new Error('setup failed');

    expect(await setEntryProgress(userId, added.entryId, 12)).toEqual({ ok: true });

    const entry = await prisma.libraryEntry.findUniqueOrThrow({
      where: { id: added.entryId },
    });
    expect(entry.status).toBe('reading');
    expect(entry.currentPage).toBe(12);
    expect(entry.startedAt).not.toBeNull();
  });

  it('rejects progress beyond the book length', async () => {
    const entry = await prisma.libraryEntry.findFirstOrThrow({
      where: { userId, bookId: menInTheSun },
    });

    expect(await setEntryProgress(userId, entry.id, 500)).toEqual({
      ok: false,
      code: 'errors.pageTooLarge',
    });
  });

  it('completes a book when direct progress reaches the last page', async () => {
    const entry = await prisma.libraryEntry.findFirstOrThrow({
      where: { userId, bookId: menInTheSun },
    });

    expect(await setEntryProgress(userId, entry.id, 160)).toEqual({ ok: true });

    const updated = await prisma.libraryEntry.findUniqueOrThrow({ where: { id: entry.id } });
    expect(updated.status).toBe('completed');
    expect(updated.currentPage).toBe(160);
    expect(updated.finishedAt).not.toBeNull();
  });

  it('keeps every mutation scoped to the signed-in reader', async () => {
    expect(await updateLibraryStatus(otherUserId, azazeelEntryId, 'completed')).toEqual({
      ok: false,
      code: 'errors.entryNotFound',
    });
    expect(await toggleLibraryFavorite(otherUserId, azazeelEntryId)).toEqual({
      ok: false,
      code: 'errors.entryNotFound',
    });
    expect(
      await logReadingSession(otherUserId, {
        entryId: azazeelEntryId,
        pagesRead: 5,
        date: new Date(),
      }),
    ).toEqual({ ok: false, code: 'errors.entryNotFound' });
    expect(await setEntryProgress(otherUserId, azazeelEntryId, 30)).toEqual({
      ok: false,
      code: 'errors.entryNotFound',
    });
    expect(await removeLibraryEntry(otherUserId, azazeelEntryId)).toEqual({
      ok: false,
      code: 'errors.entryNotFound',
    });

    expect(
      (await prisma.libraryEntry.findUniqueOrThrow({ where: { id: azazeelEntryId } })).status,
    ).toBe('reading');
  });

  it('removes an entry together with its sessions', async () => {
    expect(await removeLibraryEntry(userId, azazeelEntryId)).toEqual({ ok: true });

    expect(await prisma.libraryEntry.findUnique({ where: { id: azazeelEntryId } })).toBeNull();
    expect(await prisma.readingSession.count({ where: { entryId: azazeelEntryId } })).toBe(0);
  });
});

describe('goal service', () => {
  let userId: string;
  const year = 2026;

  beforeAll(async () => {
    const user = await createUser('goals');
    userId = user.id;
  });

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { id: userId } });
  });

  it('starts with no goal for a new reader', async () => {
    const overview = await getGoalsOverview(userId, new Date(2026, 5, 15, 12));

    expect(overview.current).toBeNull();
    expect(overview.past).toEqual([]);
    expect(overview.completedThisYear).toBe(0);
  });

  it('creates a yearly target and counts completions against it', async () => {
    expect(await saveReadingGoal(userId, year, 12)).toEqual({ ok: true });

    const book = await prisma.book.findUniqueOrThrow({
      where: { slug: 'al-ayyam' },
      select: { id: true },
    });
    await prisma.libraryEntry.create({
      data: {
        userId,
        bookId: book.id,
        status: 'completed',
        currentPage: 300,
        pageCount: 300,
        startedAt: new Date(2026, 0, 10, 12),
        finishedAt: new Date(2026, 1, 10, 12),
      },
    });

    const overview = await getGoalsOverview(userId, new Date(2026, 5, 15, 12));
    expect(overview.current).toMatchObject({
      year,
      target: 12,
      progress: { completed: 1, remaining: 11, percent: 8 },
    });
    expect(overview.completedThisYear).toBe(1);
  });

  it('updates the target in place instead of duplicating it', async () => {
    expect(await saveReadingGoal(userId, year, 5)).toEqual({ ok: true });

    const goals = await prisma.readingGoal.findMany({ where: { userId } });
    expect(goals).toHaveLength(1);
    expect(goals[0]?.target).toBe(5);

    const overview = await getGoalsOverview(userId, new Date(2026, 5, 15, 12));
    expect(overview.current?.progress.percent).toBe(20);
  });

  it('archives older goals and removes a goal on request', async () => {
    expect(await saveReadingGoal(userId, year - 1, 3)).toEqual({ ok: true });

    const overview = await getGoalsOverview(userId, new Date(2026, 5, 15, 12));
    expect(overview.past.map((goal) => goal.year)).toEqual([year - 1]);

    expect(await removeReadingGoal(userId, year)).toEqual({ ok: true });
    expect(await prisma.readingGoal.findMany({ where: { userId } })).toHaveLength(1);
  });
});

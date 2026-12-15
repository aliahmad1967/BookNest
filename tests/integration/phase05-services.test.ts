import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { hashPassword, verifyPassword } from '@/lib/auth/password';
import { hashSessionToken } from '@/lib/auth/tokens';
import { restoreDatabaseBackup } from '@/lib/backup/service';
import { prisma } from '@/lib/db/prisma';
import {
  addBookToList,
  createReadingList,
  deleteReadingList,
  moveListItem,
  removeListItem,
  updateReadingList,
} from '@/lib/lists/service';
import { getReadingList, listBooksAvailableForList, listReadingLists } from '@/lib/lists/queries';
import { detectImageExtension } from '@/lib/profile/avatar';
import { changePassword, updateProfile } from '@/lib/profile/service';
import { getReviewSummary, getUserReviewForBook, listUserReviews } from '@/lib/reviews/queries';
import { deleteReview, saveReview } from '@/lib/reviews/service';

/**
 * Phase 05 services share the disposable database with the other integration
 * tests. Each run creates throwaway readers so the seeded demo data is never
 * touched.
 */
const stamp = `${Date.now()}-${Math.random().toString(36).slice(2)}`;

async function createUser(label: string, password = 'BookNest!2026') {
  return prisma.user.create({
    data: {
      email: `${label}-${stamp}@booknest.test`,
      name: label,
      passwordHash: await hashPassword(password),
    },
    select: { id: true, email: true, passwordHash: true },
  });
}

async function bookId(slug: string) {
  const book = await prisma.book.findUniqueOrThrow({
    where: { slug },
    select: { id: true },
  });
  return book.id;
}

describe('review services', () => {
  let userId: string;
  let otherUserId: string;
  let azazeel: string;
  let menInTheSun: string;
  let reviewId: string;
  let otherReviewId: string;

  beforeAll(async () => {
    const [user, other] = await Promise.all([createUser('reviewer'), createUser('other-reviewer')]);
    userId = user.id;
    otherUserId = other.id;
    [azazeel, menInTheSun] = await Promise.all([bookId('azazeel'), bookId('men-in-the-sun')]);
  });

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { id: { in: [userId, otherUserId] } } });
  });

  it('creates a review for a catalogue book', async () => {
    const result = await saveReview(userId, {
      bookId: azazeel,
      rating: 4,
      title: 'قراءة أولى',
      body: 'كتاب يستحق العودة إليه.',
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.created).toBe(true);
    reviewId = result.reviewId;

    const stored = await getUserReviewForBook(userId, azazeel);
    expect(stored).toMatchObject({
      rating: 4,
      title: 'قراءة أولى',
      body: 'كتاب يستحق العودة إليه.',
    });
  });

  it('updates the same review instead of duplicating it', async () => {
    const result = await saveReview(userId, {
      bookId: azazeel,
      rating: 5,
      body: 'أعدت قراءته فاستحق خمس نجوم.',
    });

    expect(result).toEqual({ ok: true, reviewId, created: false });
    expect(await prisma.review.count({ where: { userId, bookId: azazeel } })).toBe(1);

    const stored = await getUserReviewForBook(userId, azazeel);
    expect(stored).toMatchObject({ rating: 5, title: null });
  });

  it('rejects reviews for books outside the catalogue', async () => {
    expect(await saveReview(userId, { bookId: 'missing-book', rating: 3, body: 'نص' })).toEqual({
      ok: false,
      code: 'errors.bookNotFound',
    });
  });

  it('summarises only the reader’s own reviews', async () => {
    const other = await saveReview(otherUserId, {
      bookId: menInTheSun,
      rating: 2,
      body: 'لم يصل إليّ كما توقعت.',
    });
    expect(other.ok).toBe(true);
    if (other.ok) otherReviewId = other.reviewId;

    const [mine, summary, others] = await Promise.all([
      listUserReviews(userId),
      getReviewSummary(userId),
      listUserReviews(otherUserId),
    ]);

    expect(mine.map((review) => review.id)).toEqual([reviewId]);
    expect(summary).toEqual({ count: 1, average: 5 });
    expect(others.map((review) => review.id)).toEqual([otherReviewId]);
    expect(others[0]?.book.slug).toBe('men-in-the-sun');
  });

  it('never deletes another reader’s review', async () => {
    expect(await deleteReview(userId, otherReviewId)).toEqual({
      ok: false,
      code: 'errors.reviewNotFound',
    });
    expect(await prisma.review.count({ where: { id: otherReviewId } })).toBe(1);
  });

  it('deletes the reader’s own review', async () => {
    expect(await deleteReview(userId, reviewId)).toEqual({ ok: true });
    expect(await getUserReviewForBook(userId, azazeel)).toBeNull();
    expect(await deleteReview(userId, reviewId)).toEqual({
      ok: false,
      code: 'errors.reviewNotFound',
    });
  });
});

describe('reading list services', () => {
  let userId: string;
  let otherUserId: string;
  let listId: string;
  let secondListId: string;
  let azazeel: string;
  let menInTheSun: string;
  let firstItemId: string;
  let secondItemId: string;

  beforeAll(async () => {
    const [user, other] = await Promise.all([createUser('list-owner'), createUser('other-lister')]);
    userId = user.id;
    otherUserId = other.id;
    [azazeel, menInTheSun] = await Promise.all([bookId('azazeel'), bookId('men-in-the-sun')]);
  });

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { id: { in: [userId, otherUserId] } } });
  });

  it('creates a list and rejects a duplicate name', async () => {
    const result = await createReadingList(userId, {
      name: `قراءات ${stamp}`,
      description: 'كتب للصيف',
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    listId = result.listId;

    expect(await createReadingList(userId, { name: `قراءات ${stamp}` })).toEqual({
      ok: false,
      code: 'errors.listNameTaken',
    });

    const lists = await listReadingLists(userId);
    expect(lists.map((list) => list.id)).toContain(listId);
    expect(lists.find((list) => list.id === listId)?.description).toBe('كتب للصيف');
  });

  it('renames a list and refuses another list’s name', async () => {
    const second = await createReadingList(userId, { name: `ثانية ${stamp}` });
    expect(second.ok).toBe(true);
    if (second.ok) secondListId = second.listId;

    expect(await updateReadingList(userId, { listId, name: `قراءات معدّلة ${stamp}` })).toEqual({
      ok: true,
    });

    expect(
      await updateReadingList(userId, { listId: secondListId, name: `قراءات معدّلة ${stamp}` }),
    ).toEqual({ ok: false, code: 'errors.listNameTaken' });

    expect(await updateReadingList(otherUserId, { listId, name: `محاولة ${stamp}` })).toEqual({
      ok: false,
      code: 'errors.listNotFound',
    });
  });

  it('appends books in order and refuses duplicates', async () => {
    expect(await addBookToList(userId, { listId, bookId: azazeel, note: 'أولاً' })).toEqual({
      ok: true,
    });
    expect(await addBookToList(userId, { listId, bookId: menInTheSun })).toEqual({ ok: true });

    expect(await addBookToList(userId, { listId, bookId: azazeel })).toEqual({
      ok: false,
      code: 'errors.bookAlreadyInList',
    });
    expect(await addBookToList(userId, { listId, bookId: 'missing-book' })).toEqual({
      ok: false,
      code: 'errors.bookNotFound',
    });
    expect(await addBookToList(otherUserId, { listId, bookId: azazeel })).toEqual({
      ok: false,
      code: 'errors.listNotFound',
    });

    const detail = await getReadingList(userId, listId);
    expect(detail?.items.map((item) => item.book.slug)).toEqual(['azazeel', 'men-in-the-sun']);
    expect(detail?.items.map((item) => item.position)).toEqual([0, 1]);
    expect(detail?.items[0]?.note).toBe('أولاً');
    [firstItemId, secondItemId] = detail?.items.map((item) => item.id) ?? [];
  });

  it('moves items up and down, healing positions', async () => {
    expect(await moveListItem(userId, secondItemId, 'up')).toEqual({ ok: true });

    let detail = await getReadingList(userId, listId);
    expect(detail?.items.map((item) => item.book.slug)).toEqual(['men-in-the-sun', 'azazeel']);
    expect(detail?.items.map((item) => item.position)).toEqual([0, 1]);

    expect(await moveListItem(userId, firstItemId, 'up')).toEqual({ ok: true });
    detail = await getReadingList(userId, listId);
    expect(detail?.items.map((item) => item.book.slug)).toEqual(['azazeel', 'men-in-the-sun']);

    expect(await moveListItem(userId, firstItemId, 'down')).toEqual({ ok: true });
    detail = await getReadingList(userId, listId);
    expect(detail?.items.map((item) => item.book.slug)).toEqual(['men-in-the-sun', 'azazeel']);
  });

  it('hides books that are already on the list', async () => {
    const available = await listBooksAvailableForList(listId);
    const ids = available.map((book) => book.id);

    expect(ids).not.toContain(azazeel);
    expect(ids).not.toContain(menInTheSun);
  });

  it('removes only the owner’s items', async () => {
    expect(await removeListItem(otherUserId, firstItemId)).toEqual({
      ok: false,
      code: 'errors.itemNotFound',
    });

    expect(await removeListItem(userId, firstItemId)).toEqual({ ok: true });
    expect(await removeListItem(userId, firstItemId)).toEqual({
      ok: false,
      code: 'errors.itemNotFound',
    });
  });

  it('deletes a list with its items and refuses another reader’s list', async () => {
    expect(await deleteReadingList(otherUserId, listId)).toEqual({
      ok: false,
      code: 'errors.listNotFound',
    });

    expect(await deleteReadingList(userId, listId)).toEqual({ ok: true });
    expect(await getReadingList(userId, listId)).toBeNull();
    expect(await prisma.readingListItem.count({ where: { listId } })).toBe(0);

    expect(await deleteReadingList(userId, secondListId)).toEqual({ ok: true });
    expect(await deleteReadingList(userId, listId)).toEqual({
      ok: false,
      code: 'errors.listNotFound',
    });
  });
});

describe('profile services', () => {
  let userId: string;
  const password = 'BookNest!2026';

  beforeAll(async () => {
    const user = await createUser('profile-reader', password);
    userId = user.id;
  });

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { id: userId } });
  });

  it('updates the name and bio, then clears the bio', async () => {
    expect(
      await updateProfile(userId, { name: 'قارئ محدّث', bio: 'أحب الروايات الطويلة.' }),
    ).toEqual({ ok: true });

    let user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
    expect(user.name).toBe('قارئ محدّث');
    expect(user.bio).toBe('أحب الروايات الطويلة.');

    expect(await updateProfile(userId, { name: 'قارئ محدّث' })).toEqual({ ok: true });
    user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
    expect(user.bio).toBeNull();
  });

  it('rejects a wrong current password', async () => {
    expect(
      await changePassword(
        userId,
        {
          currentPassword: 'WrongPass123',
          newPassword: 'NewPass456',
          confirmPassword: 'NewPass456',
        },
        undefined,
      ),
    ).toEqual({ ok: false, code: 'errors.currentPasswordWrong' });
  });

  it('stores a new hash and revokes every other session', async () => {
    const currentToken = `current-${stamp}`;
    const otherTokens = [`other-a-${stamp}`, `other-b-${stamp}`];

    await prisma.session.createMany({
      data: [currentToken, ...otherTokens].map((token) => ({
        tokenHash: hashSessionToken(token),
        userId,
        expiresAt: new Date(Date.now() + 60_000),
      })),
    });

    expect(
      await changePassword(
        userId,
        {
          currentPassword: password,
          newPassword: 'NewPass456',
          confirmPassword: 'NewPass456',
        },
        currentToken,
      ),
    ).toEqual({ ok: true });

    const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
    await expect(verifyPassword('NewPass456', user.passwordHash)).resolves.toBe(true);
    await expect(verifyPassword(password, user.passwordHash)).resolves.toBe(false);

    const sessions = await prisma.session.findMany({ where: { userId } });
    expect(sessions.map((session) => session.tokenHash)).toEqual([hashSessionToken(currentToken)]);
  });

  it('reports a missing account instead of throwing', async () => {
    expect(
      await changePassword(
        'missing-user',
        {
          currentPassword: 'anything1',
          newPassword: 'NewPass456',
          confirmPassword: 'NewPass456',
        },
        undefined,
      ),
    ).toEqual({ ok: false, code: 'errors.userNotFound' });
  });
});

describe('avatar sniffing', () => {
  const bytes = (...values: number[]) => new Uint8Array(values);

  it('recognises the four accepted image formats', () => {
    expect(detectImageExtension(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a))).toBe('png');
    expect(detectImageExtension(bytes(0xff, 0xd8, 0xff, 0xe0))).toBe('jpg');
    expect(
      detectImageExtension(bytes(0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50)),
    ).toBe('webp');
    expect(detectImageExtension(bytes(0x47, 0x49, 0x46, 0x38, 0x39, 0x61))).toBe('gif');
  });

  it('rejects renamed non-images', () => {
    expect(detectImageExtension(new TextEncoder().encode('MZ executable'))).toBeNull();
    expect(detectImageExtension(bytes(0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x41))).toBeNull();
    expect(detectImageExtension(new Uint8Array())).toBeNull();
  });
});

describe('backup validation', () => {
  it('refuses a file without the SQLite header before touching the database', async () => {
    const result = await restoreDatabaseBackup(new TextEncoder().encode('plain text'));

    expect(result).toEqual({ ok: false, code: 'errors.backupInvalidFile' });
  });

  it('refuses a SQLite header with an unusable database body', async () => {
    const header = new TextEncoder().encode('SQLite format 3\0');
    const bytes = new Uint8Array(header.length + 64);
    bytes.set(header, 0);

    const result = await restoreDatabaseBackup(bytes);

    expect(result).toEqual({ ok: false, code: 'errors.backupInvalidDatabase' });
  });
});

afterAll(async () => {
  await prisma.$disconnect();
});

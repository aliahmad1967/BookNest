import 'server-only';

import { prisma } from '@/lib/db/prisma';

import type { ReviewInput } from './schemas';

export type SaveReviewResult =
  { ok: true; reviewId: string; created: boolean } | { ok: false; code: string };

export type ServiceResult = { ok: true } | { ok: false; code: string };

/**
 * Creates or updates the reader's single review for a book. The schema has a
 * `@@unique([userId, bookId])` constraint, so the upsert is race-safe.
 */
export async function saveReview(userId: string, input: ReviewInput): Promise<SaveReviewResult> {
  const book = await prisma.book.findUnique({
    where: { id: input.bookId },
    select: { id: true },
  });

  if (!book) return { ok: false, code: 'errors.bookNotFound' };

  const existing = await prisma.review.findUnique({
    where: { userId_bookId: { userId, bookId: input.bookId } },
    select: { id: true },
  });

  const data = {
    rating: input.rating,
    title: input.title ?? null,
    body: input.body,
  };

  if (existing) {
    await prisma.review.update({ where: { id: existing.id }, data });
    return { ok: true, reviewId: existing.id, created: false };
  }

  const review = await prisma.review.create({
    data: { userId, bookId: input.bookId, ...data },
    select: { id: true },
  });

  return { ok: true, reviewId: review.id, created: true };
}

export async function deleteReview(userId: string, reviewId: string): Promise<ServiceResult> {
  const result = await prisma.review.deleteMany({ where: { id: reviewId, userId } });

  if (result.count === 0) return { ok: false, code: 'errors.reviewNotFound' };

  return { ok: true };
}

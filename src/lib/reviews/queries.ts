import 'server-only';

import type { Prisma } from '@prisma/client';

import { bookSelect } from '@/lib/catalog/queries';
import { prisma } from '@/lib/db/prisma';

export const reviewSelect = {
  id: true,
  rating: true,
  title: true,
  body: true,
  createdAt: true,
  updatedAt: true,
  book: { select: bookSelect },
} satisfies Prisma.ReviewSelect;

export type ReviewRecord = Prisma.ReviewGetPayload<{ select: typeof reviewSelect }>;

export type ReviewSummary = {
  count: number;
  average: number | null;
};

export async function listUserReviews(userId: string): Promise<ReviewRecord[]> {
  return prisma.review.findMany({
    where: { userId },
    select: reviewSelect,
    orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
  });
}

export async function getUserReviewForBook(
  userId: string,
  bookId: string,
): Promise<ReviewRecord | null> {
  return prisma.review.findUnique({
    where: { userId_bookId: { userId, bookId } },
    select: reviewSelect,
  });
}

export async function getReviewSummary(userId: string): Promise<ReviewSummary> {
  const aggregate = await prisma.review.aggregate({
    where: { userId },
    _count: { _all: true },
    _avg: { rating: true },
  });

  return {
    count: aggregate._count._all,
    average: aggregate._avg.rating,
  };
}

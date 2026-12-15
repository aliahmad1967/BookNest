import 'server-only';

import type { Prisma } from '@prisma/client';

import { bookSelect } from '@/lib/catalog/queries';
import { prisma } from '@/lib/db/prisma';

export const readingListSelect = {
  id: true,
  name: true,
  description: true,
  createdAt: true,
  updatedAt: true,
  _count: { select: { items: true } },
} satisfies Prisma.ReadingListSelect;

export const readingListItemSelect = {
  id: true,
  position: true,
  note: true,
  createdAt: true,
  book: { select: bookSelect },
} satisfies Prisma.ReadingListItemSelect;

export type ReadingListRecord = Prisma.ReadingListGetPayload<{
  select: typeof readingListSelect;
}>;

export type ReadingListDetail = Prisma.ReadingListGetPayload<{
  select: typeof readingListSelect & {
    items: { select: typeof readingListItemSelect };
  };
}>;

export type ReadingListItemRecord = Prisma.ReadingListItemGetPayload<{
  select: typeof readingListItemSelect;
}>;

export async function listReadingLists(userId: string): Promise<ReadingListRecord[]> {
  return prisma.readingList.findMany({
    where: { userId },
    select: readingListSelect,
    orderBy: [{ updatedAt: 'desc' }, { name: 'asc' }],
  });
}

export async function getReadingList(
  userId: string,
  listId: string,
): Promise<ReadingListDetail | null> {
  return prisma.readingList.findFirst({
    where: { id: listId, userId },
    select: {
      ...readingListSelect,
      items: {
        select: readingListItemSelect,
        orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
      },
    },
  });
}

/** Catalogue books that are not already on the list, for the add picker. */
export async function listBooksAvailableForList(listId: string) {
  return prisma.book.findMany({
    where: { NOT: { listItems: { some: { listId } } } },
    select: bookSelect,
    orderBy: [{ titleAr: 'asc' }],
    take: 500,
  });
}

import 'server-only';

import { Prisma } from '@prisma/client';

import { prisma } from '@/lib/db/prisma';

import type { AddListItemInput, CreateListInput, MoveDirection, UpdateListInput } from './schemas';

export type ServiceResult = { ok: true } | { ok: false; code: string };

export type CreateListResult = { ok: true; listId: string } | { ok: false; code: string };

function isUniqueViolation(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';
}

async function ownsList(userId: string, listId: string): Promise<boolean> {
  const list = await prisma.readingList.findFirst({
    where: { id: listId, userId },
    select: { id: true },
  });

  return Boolean(list);
}

export async function createReadingList(
  userId: string,
  input: CreateListInput,
): Promise<CreateListResult> {
  const existing = await prisma.readingList.findUnique({
    where: { userId_name: { userId, name: input.name } },
    select: { id: true },
  });

  if (existing) return { ok: false, code: 'errors.listNameTaken' };

  try {
    const list = await prisma.readingList.create({
      data: {
        userId,
        name: input.name,
        description: input.description ?? null,
      },
      select: { id: true },
    });

    return { ok: true, listId: list.id };
  } catch (error) {
    if (isUniqueViolation(error)) return { ok: false, code: 'errors.listNameTaken' };
    throw error;
  }
}

export async function updateReadingList(
  userId: string,
  input: UpdateListInput,
): Promise<ServiceResult> {
  if (!(await ownsList(userId, input.listId))) {
    return { ok: false, code: 'errors.listNotFound' };
  }

  const duplicate = await prisma.readingList.findFirst({
    where: { userId, name: input.name, NOT: { id: input.listId } },
    select: { id: true },
  });

  if (duplicate) return { ok: false, code: 'errors.listNameTaken' };

  try {
    await prisma.readingList.update({
      where: { id: input.listId },
      data: { name: input.name, description: input.description ?? null },
    });
  } catch (error) {
    if (isUniqueViolation(error)) return { ok: false, code: 'errors.listNameTaken' };
    throw error;
  }

  return { ok: true };
}

export async function deleteReadingList(userId: string, listId: string): Promise<ServiceResult> {
  const result = await prisma.readingList.deleteMany({ where: { id: listId, userId } });

  if (result.count === 0) return { ok: false, code: 'errors.listNotFound' };

  return { ok: true };
}

export async function addBookToList(
  userId: string,
  input: AddListItemInput,
): Promise<ServiceResult> {
  if (!(await ownsList(userId, input.listId))) {
    return { ok: false, code: 'errors.listNotFound' };
  }

  const book = await prisma.book.findUnique({
    where: { id: input.bookId },
    select: { id: true },
  });

  if (!book) return { ok: false, code: 'errors.bookNotFound' };

  const existing = await prisma.readingListItem.findUnique({
    where: { listId_bookId: { listId: input.listId, bookId: input.bookId } },
    select: { id: true },
  });

  if (existing) return { ok: false, code: 'errors.bookAlreadyInList' };

  const last = await prisma.readingListItem.aggregate({
    where: { listId: input.listId },
    _max: { position: true },
  });

  try {
    await prisma.readingListItem.create({
      data: {
        listId: input.listId,
        bookId: input.bookId,
        position: (last._max.position ?? -1) + 1,
        note: input.note ?? null,
      },
    });
  } catch (error) {
    if (isUniqueViolation(error)) return { ok: false, code: 'errors.bookAlreadyInList' };
    throw error;
  }

  return { ok: true };
}

export async function removeListItem(userId: string, itemId: string): Promise<ServiceResult> {
  const item = await prisma.readingListItem.findFirst({
    where: { id: itemId, list: { userId } },
    select: { id: true },
  });

  if (!item) return { ok: false, code: 'errors.itemNotFound' };

  await prisma.readingListItem.delete({ where: { id: itemId } });

  return { ok: true };
}

/**
 * Moves an item one place up or down by swapping its position with its
 * neighbour. A no-op at the edges is still a success so the UI stays calm.
 */
export async function moveListItem(
  userId: string,
  itemId: string,
  direction: MoveDirection,
): Promise<ServiceResult> {
  const item = await prisma.readingListItem.findFirst({
    where: { id: itemId, list: { userId } },
    select: { id: true, listId: true, position: true },
  });

  if (!item) return { ok: false, code: 'errors.itemNotFound' };

  const siblings = await prisma.readingListItem.findMany({
    where: { listId: item.listId },
    select: { id: true, position: true },
    orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
  });

  const index = siblings.findIndex((sibling) => sibling.id === item.id);
  const targetIndex = direction === 'up' ? index - 1 : index + 1;

  if (index < 0 || targetIndex < 0 || targetIndex >= siblings.length) {
    return { ok: true };
  }

  // Rewrite the whole order so duplicate or gap-y positions self-heal.
  const reordered = [...siblings];
  const [moved] = reordered.splice(index, 1);
  reordered.splice(targetIndex, 0, moved);

  await prisma.$transaction(
    reordered.map((sibling, position) =>
      prisma.readingListItem.update({ where: { id: sibling.id }, data: { position } }),
    ),
  );

  return { ok: true };
}

import 'server-only';

import { prisma } from '@/lib/db/prisma';

import type { LibraryStatus } from './status';
import { buildStatusUpdate, initialEntryState } from './transitions';

export type ServiceResult = { ok: true } | { ok: false; code: string };

export type AddToLibraryResult =
  { ok: true; entryId: string; created: boolean } | { ok: false; code: string };

/**
 * Adds a catalogue book to the reader's shelf. Re-adding is idempotent so a
 * double-click never creates duplicate entries.
 */
export async function addBookToLibrary(
  userId: string,
  bookId: string,
  status: LibraryStatus,
): Promise<AddToLibraryResult> {
  const book = await prisma.book.findUnique({
    where: { id: bookId },
    select: { id: true, pageCount: true },
  });

  if (!book) return { ok: false, code: 'errors.bookNotFound' };

  const existing = await prisma.libraryEntry.findUnique({
    where: { userId_bookId: { userId, bookId } },
    select: { id: true },
  });

  if (existing) return { ok: true, entryId: existing.id, created: false };

  const now = new Date();
  const progress = initialEntryState(status, book.pageCount, now);

  const entry = await prisma.libraryEntry.create({
    data: {
      userId,
      bookId,
      status,
      pageCount: book.pageCount,
      ...progress,
    },
    select: { id: true },
  });

  return { ok: true, entryId: entry.id, created: true };
}

export async function updateLibraryStatus(
  userId: string,
  entryId: string,
  status: LibraryStatus,
): Promise<ServiceResult> {
  const entry = await prisma.libraryEntry.findFirst({
    where: { id: entryId, userId },
    select: {
      currentPage: true,
      pageCount: true,
      startedAt: true,
      finishedAt: true,
    },
  });

  if (!entry) return { ok: false, code: 'errors.entryNotFound' };

  await prisma.libraryEntry.update({
    where: { id: entryId },
    data: buildStatusUpdate(entry, status),
  });

  return { ok: true };
}

export async function toggleLibraryFavorite(
  userId: string,
  entryId: string,
): Promise<ServiceResult> {
  const entry = await prisma.libraryEntry.findFirst({
    where: { id: entryId, userId },
    select: { favorite: true },
  });

  if (!entry) return { ok: false, code: 'errors.entryNotFound' };

  await prisma.libraryEntry.update({
    where: { id: entryId },
    data: { favorite: !entry.favorite },
  });

  return { ok: true };
}

export async function removeLibraryEntry(userId: string, entryId: string): Promise<ServiceResult> {
  const result = await prisma.libraryEntry.deleteMany({ where: { id: entryId, userId } });

  if (result.count === 0) return { ok: false, code: 'errors.entryNotFound' };

  return { ok: true };
}

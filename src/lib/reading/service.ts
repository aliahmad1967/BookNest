import 'server-only';

import { prisma } from '@/lib/db/prisma';

export type LogSessionInput = {
  entryId: string;
  pagesRead: number;
  minutes?: number;
  note?: string;
  date: Date;
};

export type ServiceResult = { ok: true } | { ok: false; code: string };

/**
 * Records a session and advances the entry's page counter. Reaching the last
 * page marks the book complete in the same transaction.
 */
export async function logReadingSession(
  userId: string,
  input: LogSessionInput,
): Promise<ServiceResult> {
  return prisma.$transaction(async (tx) => {
    const entry = await tx.libraryEntry.findFirst({
      where: { id: input.entryId, userId },
      select: {
        id: true,
        status: true,
        currentPage: true,
        pageCount: true,
        startedAt: true,
        finishedAt: true,
        book: { select: { pageCount: true } },
      },
    });

    if (!entry) return { ok: false, code: 'errors.entryNotFound' };
    if (entry.status !== 'reading') return { ok: false, code: 'errors.notReading' };

    const pageCount = entry.pageCount ?? entry.book.pageCount;
    const hasPageCount = pageCount !== null && pageCount > 0;

    if (hasPageCount) {
      const remaining = Math.max(0, pageCount - entry.currentPage);
      if (input.pagesRead > remaining) {
        return { ok: false, code: 'errors.pagesOverRemaining' };
      }
    }

    const now = new Date();
    const nextPage = entry.currentPage + input.pagesRead;
    const cappedPage = hasPageCount ? Math.min(nextPage, pageCount) : nextPage;
    const completed = hasPageCount && cappedPage >= pageCount;

    await tx.readingSession.create({
      data: {
        entryId: entry.id,
        date: input.date,
        pagesRead: input.pagesRead,
        minutes: input.minutes ?? null,
        note: input.note ?? null,
      },
    });

    await tx.libraryEntry.update({
      where: { id: entry.id },
      data: {
        currentPage: cappedPage,
        pageCount: pageCount ?? null,
        status: completed ? 'completed' : entry.status,
        startedAt: entry.startedAt ?? now,
        finishedAt: completed ? (entry.finishedAt ?? now) : entry.finishedAt,
      },
    });

    return { ok: true };
  });
}

/** Sets the current page directly, starting or completing the book as needed. */
export async function setEntryProgress(
  userId: string,
  entryId: string,
  currentPage: number,
): Promise<ServiceResult> {
  const entry = await prisma.libraryEntry.findFirst({
    where: { id: entryId, userId },
    select: {
      id: true,
      status: true,
      currentPage: true,
      pageCount: true,
      startedAt: true,
      finishedAt: true,
      book: { select: { pageCount: true } },
    },
  });

  if (!entry) return { ok: false, code: 'errors.entryNotFound' };

  const pageCount = entry.pageCount ?? entry.book.pageCount;
  const hasPageCount = pageCount !== null && pageCount > 0;
  const completed = hasPageCount && currentPage >= pageCount;

  if (hasPageCount && currentPage > pageCount) {
    return { ok: false, code: 'errors.pageTooLarge' };
  }

  const now = new Date();
  const startsReading = entry.status === 'wantToRead' && currentPage > 0;

  await prisma.libraryEntry.update({
    where: { id: entry.id },
    data: {
      currentPage: completed ? pageCount : currentPage,
      status: completed ? 'completed' : startsReading ? 'reading' : entry.status,
      startedAt: entry.startedAt ?? (currentPage > 0 ? now : null),
      finishedAt: completed ? (entry.finishedAt ?? now) : entry.finishedAt,
    },
  });

  return { ok: true };
}

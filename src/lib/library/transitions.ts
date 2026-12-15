import type { LibraryStatus } from './status';

export type EntryStatusSource = {
  currentPage: number;
  pageCount: number | null;
  startedAt: Date | null;
  finishedAt: Date | null;
};

export type EntryStatusUpdate = {
  status: LibraryStatus;
  currentPage: number;
  startedAt: Date | null;
  finishedAt: Date | null;
};

/**
 * Pure status-transition rules. Changing a shelf must never silently erase the
 * reader's page progress; completing a book does snap it to the last page.
 */
export function buildStatusUpdate(
  entry: EntryStatusSource,
  nextStatus: LibraryStatus,
  now: Date = new Date(),
): EntryStatusUpdate {
  const pageCount = entry.pageCount && entry.pageCount > 0 ? entry.pageCount : null;

  switch (nextStatus) {
    case 'completed':
      return {
        status: 'completed',
        currentPage: pageCount ?? entry.currentPage,
        startedAt: entry.startedAt ?? now,
        finishedAt: entry.finishedAt ?? now,
      };
    case 'reading':
      return {
        status: 'reading',
        currentPage: entry.currentPage,
        startedAt: entry.startedAt ?? now,
        finishedAt: null,
      };
    case 'abandoned':
      return {
        status: 'abandoned',
        currentPage: entry.currentPage,
        startedAt: entry.startedAt ?? now,
        finishedAt: null,
      };
    case 'wantToRead':
      return {
        status: 'wantToRead',
        currentPage: entry.currentPage,
        startedAt: null,
        finishedAt: null,
      };
  }
}

/** Progress values for a brand-new entry, based on its first shelf. */
export function initialEntryState(
  status: LibraryStatus,
  pageCount: number | null,
  now: Date = new Date(),
): Pick<EntryStatusUpdate, 'currentPage' | 'startedAt' | 'finishedAt'> {
  const knownPageCount = pageCount && pageCount > 0 ? pageCount : null;

  if (status === 'completed') {
    return {
      currentPage: knownPageCount ?? 0,
      startedAt: now,
      finishedAt: now,
    };
  }

  if (status === 'reading' || status === 'abandoned') {
    return { currentPage: 0, startedAt: now, finishedAt: null };
  }

  return { currentPage: 0, startedAt: null, finishedAt: null };
}

/**
 * Canonical reading states for a book on a user's shelf.
 *
 * SQLite has no native enums, so the database stores a plain string and this
 * module is the single source of truth for validation and labels.
 */

export const LIBRARY_STATUSES = ['wantToRead', 'reading', 'completed', 'abandoned'] as const;

export type LibraryStatus = (typeof LIBRARY_STATUSES)[number];

export const DEFAULT_LIBRARY_STATUS: LibraryStatus = 'wantToRead';

const LIBRARY_STATUS_SET: ReadonlySet<string> = new Set(LIBRARY_STATUSES);

export function isLibraryStatus(value: unknown): value is LibraryStatus {
  return typeof value === 'string' && LIBRARY_STATUS_SET.has(value);
}

export function parseLibraryStatus(
  value: unknown,
  fallback: LibraryStatus = DEFAULT_LIBRARY_STATUS,
): LibraryStatus {
  return isLibraryStatus(value) ? value : fallback;
}

/** How many of the four shelves count toward a finished-book goal. */
export function countsAsFinished(status: LibraryStatus): boolean {
  return status === 'completed';
}

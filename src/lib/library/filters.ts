import type { SearchParams } from '@/lib/search-params';
import { readParam } from '@/lib/search-params';

import { isLibraryStatus, LIBRARY_STATUSES, type LibraryStatus } from './status';

export const LIBRARY_SORTS = ['updated', 'title', 'author', 'progress'] as const;
export type LibrarySort = (typeof LIBRARY_SORTS)[number];

export type LibraryFilters = {
  status: LibraryStatus | 'all';
  q: string;
  sort: LibrarySort;
};

export type LibraryStatusCounts = Record<LibraryStatus | 'all', number>;

/** Every shelf label in product order, reused by tabs and tests. */
export const LIBRARY_FILTER_STATUSES = ['all', ...LIBRARY_STATUSES] as const;

function isLibrarySort(value: string): value is LibrarySort {
  return (LIBRARY_SORTS as readonly string[]).includes(value);
}

export function parseLibraryFilters(params: SearchParams): LibraryFilters {
  const statusValue = readParam(params.status);
  const sortValue = readParam(params.sort);

  return {
    status: statusValue === 'all' || isLibraryStatus(statusValue) ? statusValue : 'all',
    q: readParam(params.q).trim().slice(0, 80),
    sort: isLibrarySort(sortValue) ? sortValue : 'updated',
  };
}

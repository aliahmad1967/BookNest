import type { SearchParams } from '@/lib/search-params';
import { readParam } from '@/lib/search-params';

export const CATALOG_SORTS = ['recent', 'title', 'author', 'pages'] as const;
export type CatalogSort = (typeof CATALOG_SORTS)[number];

export type CatalogFilters = {
  q: string;
  category: string | null;
  language: string | null;
  sort: CatalogSort;
};

function isCatalogSort(value: string): value is CatalogSort {
  return (CATALOG_SORTS as readonly string[]).includes(value);
}

export function parseCatalogFilters(params: SearchParams): CatalogFilters {
  const q = readParam(params.q).trim().slice(0, 80);
  const category = readParam(params.category);
  const language = readParam(params.language);
  const sort = readParam(params.sort);

  return {
    q,
    category: /^[a-z0-9-]{1,60}$/.test(category) ? category : null,
    language: /^[a-z]{2}$/.test(language) ? language : null,
    sort: isCatalogSort(sort) ? sort : 'recent',
  };
}

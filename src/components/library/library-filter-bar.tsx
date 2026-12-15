import { Search } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Link } from '@/i18n/navigation';
import type { LibraryFilters, LibrarySort, LibraryStatusCounts } from '@/lib/library/queries';
import { LIBRARY_SORTS } from '@/lib/library/queries';
import { LIBRARY_FILTER_STATUSES } from '@/lib/library/queries';
import { withQuery } from '@/lib/search-params';
import { cn } from '@/lib/utils';

const selectClassName =
  'h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30';

export async function LibraryFilterBar({
  filters,
  counts,
}: {
  filters: LibraryFilters;
  counts: LibraryStatusCounts;
}) {
  const t = await getTranslations('Library');

  return (
    <div className="space-y-3">
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {LIBRARY_FILTER_STATUSES.map((status) => {
          const active = filters.status === status;
          const label = status === 'all' ? t('status.all') : t(`status.${status}`);
          const href = withQuery('/library', {
            status,
            q: filters.q,
            sort: filters.sort,
          });

          return (
            <Link
              key={status}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                active
                  ? 'border-primary/25 bg-primary/10 text-primary'
                  : 'border-border bg-card text-muted-foreground hover:bg-accent hover:text-accent-foreground',
              )}
            >
              {label}
              <span className="rounded-full bg-background/80 px-1.5 tnum text-[0.65rem] text-foreground/70">
                {counts[status]}
              </span>
            </Link>
          );
        })}
      </div>

      <form
        method="get"
        className="rounded-xl border border-border/80 bg-card p-4 shadow-none sm:p-5"
      >
        <input type="hidden" name="status" value={filters.status} />

        <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
          <div className="grid gap-1.5">
            <label htmlFor="library-q" className="text-xs font-medium text-muted-foreground">
              {t('filters.search')}
            </label>
            <Input
              id="library-q"
              name="q"
              defaultValue={filters.q}
              placeholder={t('filters.searchPlaceholder')}
              maxLength={80}
            />
          </div>

          <div className="grid gap-1.5">
            <label htmlFor="library-sort" className="text-xs font-medium text-muted-foreground">
              {t('filters.sort')}
            </label>
            <select
              id="library-sort"
              name="sort"
              defaultValue={filters.sort}
              className={selectClassName}
            >
              {LIBRARY_SORTS.map((sort) => (
                <option key={sort} value={sort}>
                  {t(`sortOptions.${sort as LibrarySort}`)}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end gap-2">
            <Button type="submit" size="sm">
              <Search aria-hidden="true" />
              {t('filters.apply')}
            </Button>
            <Button asChild size="sm" variant="ghost">
              <Link href={withQuery('/library', { status: filters.status })}>
                {t('filters.reset')}
              </Link>
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}

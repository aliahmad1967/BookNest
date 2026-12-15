import { Library as LibraryIcon } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { LibraryBookCard } from '@/components/library/library-book-card';
import { LibraryFilterBar } from '@/components/library/library-filter-bar';
import { EmptyState } from '@/components/common/empty-state';
import { PageHeader } from '@/components/common/page-header';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { requireUser } from '@/lib/auth/dal';
import { localizeBook } from '@/lib/catalog/presentation';
import { createFormatter } from '@/lib/format';
import { getLibraryStatusCounts, listLibraryEntries } from '@/lib/library/queries';
import { parseLibraryFilters } from '@/lib/library/filters';
import { parseLibraryStatus } from '@/lib/library/status';
import type { SearchParams } from '@/lib/search-params';

export const dynamic = 'force-dynamic';

export default async function LibraryPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('Library');
  const user = await requireUser();
  const filters = parseLibraryFilters(await searchParams);
  const fmt = createFormatter(locale, user);

  const [entries, counts] = await Promise.all([
    listLibraryEntries(user.id, filters, locale),
    getLibraryStatusCounts(user.id),
  ]);

  const hasFilters = Boolean(filters.q);
  const filtered = filters.status !== 'all' || hasFilters;

  return (
    <div>
      <PageHeader
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('description')}
        actions={
          <Button asChild size="sm" variant="outline">
            <Link href="/discover">
              <LibraryIcon aria-hidden="true" />
              {t('discover')}
            </Link>
          </Button>
        }
      />

      <LibraryFilterBar filters={filters} counts={counts} />

      <p className="mt-4 text-sm text-muted-foreground">
        {t('count', {
          count: entries.length,
          formatted: fmt.number(entries.length),
        })}
      </p>

      {entries.length === 0 ? (
        <EmptyState
          className="mt-3"
          icon={LibraryIcon}
          title={filtered ? t('emptyFilteredTitle') : t('emptyTitle')}
          description={filtered ? t('emptyFilteredDescription') : t('emptyDescription')}
          action={
            <Button asChild size="sm" variant="outline">
              <Link href={filtered ? '/library' : '/discover'}>
                {filtered ? t('clearFilters') : t('discover')}
              </Link>
            </Button>
          }
        />
      ) : (
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {entries.map((entry) => (
            <LibraryBookCard
              key={entry.id}
              entry={{
                id: entry.id,
                status: parseLibraryStatus(entry.status),
                currentPage: entry.currentPage,
                pageCount: entry.pageCount,
                favorite: entry.favorite,
              }}
              book={localizeBook(entry.book, locale)}
              locale={locale}
              numerals={user.numerals}
            />
          ))}
        </div>
      )}
    </div>
  );
}

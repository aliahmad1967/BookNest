import { Compass, Library } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { BookCard } from '@/components/books/book-card';
import { PageHeader } from '@/components/common/page-header';
import { EmptyState } from '@/components/common/empty-state';
import { AddBookDialog } from '@/components/discover/add-book-dialog';
import { CatalogFilterForm } from '@/components/discover/catalog-filter-form';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { requireUser } from '@/lib/auth/dal';
import { localizeBook } from '@/lib/catalog/presentation';
import { listCatalogBooks, listCategories } from '@/lib/catalog/queries';
import { parseCatalogFilters } from '@/lib/catalog/filters';
import { createFormatter } from '@/lib/format';
import { getLibraryEntryMap } from '@/lib/library/queries';
import type { SearchParams } from '@/lib/search-params';

export const dynamic = 'force-dynamic';

export default async function DiscoverPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('Discover');
  const nav = await getTranslations('Nav');
  const user = await requireUser();
  const fmt = createFormatter(locale, user);
  const filters = parseCatalogFilters(await searchParams);

  const [books, categories] = await Promise.all([
    listCatalogBooks(filters, locale),
    listCategories(locale),
  ]);
  const entries = await getLibraryEntryMap(
    user.id,
    books.map((book) => book.id),
  );

  const presented = books.map((book) => localizeBook(book, locale));

  return (
    <div>
      <PageHeader
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('description')}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <AddBookDialog categories={categories} />
            <Button asChild size="sm" variant="outline">
              <Link href="/library">
                <Library aria-hidden="true" />
                {nav('library')}
              </Link>
            </Button>
          </div>
        }
      />

      <CatalogFilterForm filters={filters} categories={categories} />

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          {t('results', {
            count: presented.length,
            formatted: fmt.number(presented.length),
          })}
        </p>
      </div>

      {presented.length === 0 ? (
        <EmptyState
          className="mt-3"
          icon={Compass}
          title={t('emptyTitle')}
          description={t('emptyDescription')}
          action={
            <Button asChild size="sm" variant="outline">
              <Link href="/discover">{t('clearFilters')}</Link>
            </Button>
          }
        />
      ) : (
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {presented.map((book) => (
            <BookCard
              key={book.slug}
              book={book}
              locale={locale}
              numerals={user.numerals}
              entryStatus={entries.get(book.id)?.status ?? null}
            />
          ))}
        </div>
      )}
    </div>
  );
}

import { BookOpen } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

import { BookCover } from '@/components/books/book-cover';
import { StatusBadge } from '@/components/books/status-badge';
import { BidiText } from '@/components/common/bidi-text';
import { AddToLibraryButton } from '@/components/library/add-to-library';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Link } from '@/i18n/navigation';
import type { PresentedBook } from '@/lib/catalog/presentation';
import { createFormatter } from '@/lib/format';
import type { LibraryStatus } from '@/lib/library/status';
import type { NumeralPreference } from '@/lib/preferences/options';

export async function BookCard({
  book,
  locale,
  entryStatus,
  numerals,
}: {
  book: PresentedBook;
  locale: string;
  entryStatus?: LibraryStatus | null;
  numerals?: NumeralPreference | null;
}) {
  const t = await getTranslations('Discover');
  const library = await getTranslations('Library');
  const fmt = createFormatter(locale, { numerals });

  return (
    <Card className="flex gap-4 gap-y-3 overflow-hidden p-4 shadow-none">
      <Link href={`/discover/${book.slug}`} className="w-20 shrink-0 self-start">
        <BookCover
          slug={book.slug}
          title={book.title}
          author={book.author}
          coverPath={book.coverPath}
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {book.categories.slice(0, 2).map((category) => (
            <Badge key={category.slug} variant="outline" className="font-normal">
              {category.name}
            </Badge>
          ))}
        </div>

        <div className="min-w-0">
          <h3 className="truncate font-display text-base font-semibold text-foreground">
            <Link href={`/discover/${book.slug}`} className="hover:underline">
              <BidiText>{book.title}</BidiText>
            </Link>
          </h3>
          <p className="truncate text-xs text-muted-foreground">
            <BidiText>{book.author}</BidiText>
          </p>
        </div>

        {book.description ? (
          <p dir="auto" className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {book.description}
          </p>
        ) : null}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-1">
          <span className="inline-flex items-center gap-1 text-[0.68rem] text-muted-foreground">
            <BookOpen aria-hidden="true" className="size-3.5" />
            {book.pageCount
              ? t('pages', {
                  count: book.pageCount,
                  formatted: fmt.number(book.pageCount),
                })
              : t('pagesUnknown')}
          </span>

          {entryStatus ? (
            <div className="flex items-center gap-1.5">
              <StatusBadge status={entryStatus} label={library(`status.${entryStatus}`)} />
              <Link
                href={`/discover/${book.slug}`}
                className="text-xs font-medium text-primary hover:underline"
              >
                {t('view')}
              </Link>
            </div>
          ) : (
            <AddToLibraryButton bookId={book.id} size="sm" variant="outline" />
          )}
        </div>
      </div>
    </Card>
  );
}

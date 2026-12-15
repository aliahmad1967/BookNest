import { BookOpen, Heart } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

import { BookCover } from '@/components/books/book-cover';
import { StatusBadge } from '@/components/books/status-badge';
import { BidiText } from '@/components/common/bidi-text';
import { EntryActions } from '@/components/library/entry-actions';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Link } from '@/i18n/navigation';
import { readingProgress, type PresentedBook } from '@/lib/catalog/presentation';
import { createFormatter } from '@/lib/format';
import type { LibraryStatus } from '@/lib/library/status';
import type { NumeralPreference } from '@/lib/preferences/options';

export type LibraryCardEntry = {
  id: string;
  status: LibraryStatus;
  currentPage: number;
  pageCount: number | null;
  favorite: boolean;
};

export async function LibraryBookCard({
  book,
  entry,
  locale,
  numerals,
}: {
  book: PresentedBook;
  entry: LibraryCardEntry;
  locale: string;
  numerals?: NumeralPreference | null;
}) {
  const t = await getTranslations('Library');
  const fmt = createFormatter(locale, { numerals });
  const progress = readingProgress(entry.currentPage, entry.pageCount);

  return (
    <Card className="flex flex-col gap-3 overflow-hidden p-4 shadow-none">
      <div className="flex gap-4">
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
            <StatusBadge status={entry.status} label={t(`status.${entry.status}`)} />
            {entry.favorite ? (
              <span
                className="inline-flex items-center gap-1 text-[0.68rem] text-copper"
                title={t('favorite')}
              >
                <Heart aria-hidden="true" className="size-3.5 fill-current" />
              </span>
            ) : null}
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

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-[0.68rem] text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <BookOpen aria-hidden="true" className="size-3.5" />
                {entry.pageCount
                  ? t('progress', {
                      current: fmt.number(entry.currentPage),
                      total: fmt.number(entry.pageCount),
                    })
                  : t('pagesRead', {
                      count: entry.currentPage,
                      formatted: fmt.number(entry.currentPage),
                    })}
              </span>
              {progress !== null ? (
                <span className="tnum font-medium text-foreground/70">{fmt.percent(progress)}</span>
              ) : null}
            </div>
            <Progress
              value={progress !== null ? progress * 100 : 0}
              aria-label={t('progressLabel')}
            />
          </div>
        </div>
      </div>

      <div className="border-t border-border/70 pt-3">
        <EntryActions entryId={entry.id} status={entry.status} favorite={entry.favorite} />
      </div>
    </Card>
  );
}

import { ArrowRight, BookOpen, Library as LibraryIcon } from 'lucide-react';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { BookCover } from '@/components/books/book-cover';
import { StatusBadge } from '@/components/books/status-badge';
import { BidiText } from '@/components/common/bidi-text';
import { EmptyState } from '@/components/common/empty-state';
import { BookCoverUploader } from '@/components/discover/book-cover-uploader';
import { AddToLibraryPanel } from '@/components/library/add-to-library';
import { EntryActions } from '@/components/library/entry-actions';
import { ProgressForm } from '@/components/reading/progress-form';
import { DeleteReviewButton } from '@/components/reviews/delete-review-button';
import { ReviewEditDialog } from '@/components/reviews/review-edit-dialog';
import { ReviewForm } from '@/components/reviews/review-form';
import { StarRating } from '@/components/reviews/star-rating';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Link } from '@/i18n/navigation';
import { requireUser } from '@/lib/auth/dal';
import { languageKey, localizeBook, readingProgress } from '@/lib/catalog/presentation';
import { getBookBySlug } from '@/lib/catalog/queries';
import { createFormatter } from '@/lib/format';
import { getLibraryEntryForBook } from '@/lib/library/queries';
import { parseLibraryStatus } from '@/lib/library/status';
import { getUserReviewForBook } from '@/lib/reviews/queries';

export const dynamic = 'force-dynamic';

export default async function BookDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const book = await getBookBySlug(slug);
  if (!book) notFound();

  const t = await getTranslations('BookDetail');
  const library = await getTranslations('Library');
  const reading = await getTranslations('Reading');
  const reviews = await getTranslations('Reviews');
  const common = await getTranslations('Common');
  const user = await requireUser();
  const entry = await getLibraryEntryForBook(user.id, book.id);
  const review = await getUserReviewForBook(user.id, book.id);
  const entryStatus = entry ? parseLibraryStatus(entry.status) : null;
  const presented = localizeBook(book, locale);
  const fmt = createFormatter(locale, user);

  const details: { label: string; value: string; dir?: 'auto' | 'ltr' }[] = [
    {
      label: t('pages'),
      value: book.pageCount ? fmt.number(book.pageCount) : t('unknown'),
    },
    {
      label: t('language'),
      value: common(`languages.${languageKey(book.language)}`),
    },
    {
      label: t('published'),
      value: book.publishedYear ? fmt.number(book.publishedYear) : t('unknown'),
    },
    {
      label: t('publisher'),
      value: book.publisher ?? t('unknown'),
      dir: 'auto',
    },
    { label: t('isbn'), value: book.isbn ?? t('unknown'), dir: 'ltr' },
  ];

  const progress = entry ? readingProgress(entry.currentPage, entry.pageCount) : null;

  return (
    <div className="space-y-5">
      <Button asChild size="sm" variant="ghost" className="-ms-2 text-muted-foreground">
        <Link href="/discover">
          <ArrowRight aria-hidden="true" className="rtl:rotate-180" />
          {t('back')}
        </Link>
      </Button>

      <Card className="shadow-none">
        <CardContent className="grid gap-6 px-5 py-5 sm:px-6 sm:py-6 md:grid-cols-[13rem_1fr]">
          <div className="mx-auto w-40 sm:w-44 md:mx-0 md:w-full">
            <BookCover
              slug={presented.slug}
              title={presented.title}
              author={presented.author}
              coverPath={presented.coverPath}
              priority
            />
          </div>

          <div className="min-w-0 space-y-4">
            <div className="space-y-2">
              <p className="eyebrow">{t('eyebrow')}</p>
              <h1 className="font-display text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                <BidiText>{presented.title}</BidiText>
              </h1>
              <p className="text-sm text-muted-foreground">
                <BidiText>{presented.author}</BidiText>
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {presented.categories.map((category) => (
                <Badge key={category.slug} variant="outline" className="font-normal">
                  {category.name}
                </Badge>
              ))}
            </div>

            {presented.description ? (
              <div className="space-y-1.5">
                <h2 className="font-display text-sm font-semibold">{t('about')}</h2>
                <p dir="auto" className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
                  {presented.description}
                </p>
              </div>
            ) : null}

            <dl className="grid gap-x-6 gap-y-2 border-t border-border/70 pt-4 text-xs sm:grid-cols-2">
              {details.map((detail) => (
                <div key={detail.label} className="flex justify-between gap-3 sm:block">
                  <dt className="text-muted-foreground">{detail.label}</dt>
                  <dd dir={detail.dir} className="font-medium text-foreground">
                    {detail.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </CardContent>
      </Card>

      <div className="grid items-start gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card className="gap-0 py-0 shadow-none">
          <CardHeader className="px-5 pt-5">
            <CardTitle className="font-display text-base">
              {entry ? t('inLibrary') : t('notInLibrary')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 px-5 pt-3 pb-5">
            {entry ? (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge
                    status={entryStatus ?? 'wantToRead'}
                    label={library(`status.${entryStatus ?? 'wantToRead'}`)}
                  />
                  {entry.pageCount ? (
                    <span className="tnum text-xs text-muted-foreground">
                      {library('progress', {
                        current: fmt.number(entry.currentPage),
                        total: fmt.number(entry.pageCount),
                      })}
                    </span>
                  ) : null}
                </div>

                {progress !== null ? (
                  <div className="space-y-1.5">
                    <Progress value={progress * 100} aria-label={library('progressLabel')} />
                    <p className="tnum text-xs text-muted-foreground">{fmt.percent(progress)}</p>
                  </div>
                ) : null}

                <ProgressForm
                  entryId={entry.id}
                  currentPage={entry.currentPage}
                  pageCount={entry.pageCount}
                  locale={locale}
                  numerals={user.numerals}
                />

                <div className="flex flex-wrap items-center gap-2">
                  {entry.status === 'reading' ? (
                    <Button asChild size="sm">
                      <Link href="/reading">
                        <BookOpen aria-hidden="true" />
                        {t('viewReading')}
                      </Link>
                    </Button>
                  ) : null}
                  <Button asChild size="sm" variant="outline">
                    <Link href="/library">
                      <LibraryIcon aria-hidden="true" />
                      {t('viewLibrary')}
                    </Link>
                  </Button>
                </div>

                <EntryActions
                  entryId={entry.id}
                  status={entryStatus ?? 'wantToRead'}
                  favorite={entry.favorite}
                />
              </>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">{t('addPrompt')}</p>
                <AddToLibraryPanel bookId={book.id} />
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="gap-0 py-0 shadow-none">
          <CardHeader className="px-5 pt-5">
            <CardTitle className="font-display text-base">{t('recentSessions')}</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pt-3 pb-5">
            {entry && entry.sessions.length > 0 ? (
              <ul className="space-y-3">
                {entry.sessions.map((session) => (
                  <li
                    key={session.id}
                    className="space-y-1 border-b border-border/60 pb-3 last:border-0 last:pb-0"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-muted-foreground">
                        {fmt.date(session.date, { year: undefined })}
                      </span>
                      <span className="tnum font-medium text-foreground/80">
                        {reading('pages', {
                          count: session.pagesRead,
                          formatted: fmt.number(session.pagesRead),
                        })}
                      </span>
                    </div>
                    {session.minutes ? (
                      <p className="tnum text-[0.68rem] text-muted-foreground">
                        {reading('minutes', {
                          count: session.minutes,
                          formatted: fmt.number(session.minutes),
                        })}
                      </p>
                    ) : null}
                    {session.note ? (
                      <p dir="auto" className="text-xs leading-relaxed text-muted-foreground">
                        {session.note}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                icon={BookOpen}
                title={t('noSessions')}
                description={entry ? undefined : t('notInLibrary')}
              />
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="gap-0 py-0 shadow-none">
        <CardHeader className="px-5 pt-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <CardTitle className="font-display text-base">{t('reviews')}</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">{t('reviewsDescription')}</p>
            </div>
            {review ? (
              <div className="flex items-center gap-1">
                <ReviewEditDialog
                  bookId={book.id}
                  bookTitle={presented.title}
                  numerals={user.numerals}
                  initial={{
                    id: review.id,
                    rating: review.rating,
                    title: review.title,
                    body: review.body,
                  }}
                />
                <DeleteReviewButton reviewId={review.id} withLabel={false} />
              </div>
            ) : null}
          </div>
        </CardHeader>
        <CardContent className="px-5 pt-3 pb-5">
          {review ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <StarRating
                  value={review.rating}
                  label={reviews('ratingLabel', {
                    rating: fmt.number(review.rating),
                    total: fmt.number(5),
                  })}
                />
                <span aria-hidden="true">·</span>
                <span>{fmt.date(review.updatedAt)}</span>
              </div>
              {review.title ? (
                <p dir="auto" className="font-display text-sm font-semibold">
                  {review.title}
                </p>
              ) : null}
              <p
                dir="auto"
                className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground"
              >
                {review.body}
              </p>
            </div>
          ) : null}

          {/*
            The form stays mounted once a review exists, only hidden, so its
            success toast survives the revalidation that swaps in the saved
            review above.
          */}
          <div className={review ? 'hidden' : 'mt-3'}>
            {review ? null : <p className="mb-3 text-sm text-muted-foreground">{t('noReview')}</p>}
            <ReviewForm bookId={book.id} numerals={user.numerals} />
          </div>
        </CardContent>
      </Card>

      <BookCoverUploader
        bookId={book.id}
        slug={presented.slug}
        title={presented.title}
        author={presented.author}
        coverPath={presented.coverPath}
      />
    </div>
  );
}

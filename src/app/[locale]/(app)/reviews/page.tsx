import { BookOpen, Star } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { BookCover } from '@/components/books/book-cover';
import { BidiText } from '@/components/common/bidi-text';
import { EmptyState } from '@/components/common/empty-state';
import { PageHeader } from '@/components/common/page-header';
import { DeleteReviewButton } from '@/components/reviews/delete-review-button';
import { ReviewEditDialog } from '@/components/reviews/review-edit-dialog';
import { StarRating } from '@/components/reviews/star-rating';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Link } from '@/i18n/navigation';
import { requireUser } from '@/lib/auth/dal';
import { localizeBook } from '@/lib/catalog/presentation';
import { createFormatter } from '@/lib/format';
import { getReviewSummary, listUserReviews } from '@/lib/reviews/queries';

export const dynamic = 'force-dynamic';

export default async function ReviewsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('Reviews');
  const user = await requireUser();
  const fmt = createFormatter(locale, user);
  const [reviews, summary] = await Promise.all([
    listUserReviews(user.id),
    getReviewSummary(user.id),
  ]);

  const average =
    summary.average === null ? null : fmt.number(summary.average, { maximumFractionDigits: 1 });

  return (
    <div>
      <PageHeader
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('description')}
        actions={
          <Button asChild size="sm" variant="outline">
            <Link href="/discover">
              <BookOpen aria-hidden="true" />
              {t('discover')}
            </Link>
          </Button>
        }
      />

      {reviews.length === 0 ? (
        <Card className="gap-0 py-0 shadow-none">
          <CardContent className="px-5 py-5 sm:px-6 sm:py-6">
            <EmptyState
              icon={Star}
              title={t('emptyTitle')}
              description={t('emptyDescription')}
              action={
                <Button asChild size="sm">
                  <Link href="/discover">{t('discover')}</Link>
                </Button>
              }
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="font-normal">
              {t('count', {
                count: summary.count,
                formatted: fmt.number(summary.count),
              })}
            </Badge>
            {average ? (
              <span className="inline-flex items-center gap-1.5 rounded-md border border-border/70 bg-card px-2 py-1 text-xs text-muted-foreground">
                <Star aria-hidden="true" className="size-3.5 fill-copper text-copper" />
                {t('average', { value: average, total: fmt.number(5) })}
              </span>
            ) : null}
          </div>

          <ul className="space-y-4">
            {reviews.map((review) => {
              const book = localizeBook(review.book, locale);

              return (
                <li key={review.id}>
                  <Card className="gap-0 py-0 shadow-none">
                    <CardContent className="flex gap-4 px-5 py-5">
                      <Link
                        href={`/discover/${book.slug}`}
                        className="w-16 shrink-0 self-start sm:w-20"
                      >
                        <BookCover
                          slug={book.slug}
                          title={book.title}
                          author={book.author}
                          coverPath={book.coverPath}
                        />
                      </Link>

                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h2 className="truncate font-display text-base font-semibold">
                              <Link href={`/discover/${book.slug}`} className="hover:underline">
                                <BidiText>{book.title}</BidiText>
                              </Link>
                            </h2>
                            <p className="truncate text-xs text-muted-foreground">
                              <BidiText>{book.author}</BidiText>
                            </p>
                          </div>

                          <div className="flex items-center gap-1">
                            <ReviewEditDialog
                              bookId={book.id}
                              bookTitle={book.title}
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
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <StarRating
                            value={review.rating}
                            label={t('ratingLabel', {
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
                    </CardContent>
                  </Card>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

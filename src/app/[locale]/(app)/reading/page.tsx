import { BookOpen, CalendarDays, Clock, NotebookPen } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { BookCover } from '@/components/books/book-cover';
import { BidiText } from '@/components/common/bidi-text';
import { EmptyState } from '@/components/common/empty-state';
import { PageHeader } from '@/components/common/page-header';
import { StatCard } from '@/components/common/stat-card';
import { SessionForm } from '@/components/reading/session-form';
import { ProgressForm } from '@/components/reading/progress-form';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Link } from '@/i18n/navigation';
import { requireUser } from '@/lib/auth/dal';
import { localizeBook, readingProgress } from '@/lib/catalog/presentation';
import { createFormatter } from '@/lib/format';
import { getReadingOverview } from '@/lib/reading/queries';

export const dynamic = 'force-dynamic';

function inputDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default async function ReadingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('Reading');
  const library = await getTranslations('Library');
  const user = await requireUser();
  const overview = await getReadingOverview(user.id);
  const fmt = createFormatter(locale, user);
  const today = inputDate(new Date());

  const stats = [
    {
      key: 'weekPages',
      icon: CalendarDays,
      value: overview.totals.weekPages,
      tone: 'copper' as const,
    },
    { key: 'totalPages', icon: BookOpen, value: overview.totals.pages, tone: 'forest' as const },
    { key: 'sessions', icon: NotebookPen, value: overview.totals.sessions, tone: 'sage' as const },
    { key: 'minutes', icon: Clock, value: overview.totals.minutes, tone: 'muted' as const },
  ];

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={t('eyebrow')} title={t('title')} description={t('description')} />

      <section aria-label={t('title')} className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard
            key={stat.key}
            icon={stat.icon}
            tone={stat.tone}
            label={t(`stats.${stat.key}`)}
            hint=""
            value={fmt.number(stat.value)}
          />
        ))}
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-semibold">{t('current')}</h2>
            <p className="text-sm text-muted-foreground">{t('currentDescription')}</p>
          </div>
          <Button asChild size="sm" variant="outline">
            <Link href="/discover">{t('discover')}</Link>
          </Button>
        </div>

        {overview.entries.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title={t('emptyTitle')}
            description={t('emptyDescription')}
            action={
              <Button asChild size="sm" variant="outline">
                <Link href="/discover">{t('discover')}</Link>
              </Button>
            }
          />
        ) : (
          <div className="grid gap-3 lg:grid-cols-2">
            {overview.entries.map((entry) => {
              const book = localizeBook(entry.book, locale);
              const progress = readingProgress(entry.currentPage, entry.pageCount);
              const remaining =
                entry.pageCount !== null ? Math.max(0, entry.pageCount - entry.currentPage) : null;

              return (
                <Card key={entry.id} className="flex flex-col gap-4 p-4 shadow-none sm:p-5">
                  <div className="flex gap-4">
                    <Link href={`/discover/${book.slug}`} className="w-20 shrink-0 self-start">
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
                          <h3 className="truncate font-display text-base font-semibold">
                            <Link href={`/discover/${book.slug}`} className="hover:underline">
                              <BidiText>{book.title}</BidiText>
                            </Link>
                          </h3>
                          <p className="truncate text-xs text-muted-foreground">
                            <BidiText>{book.author}</BidiText>
                          </p>
                        </div>
                        {progress !== null ? (
                          <Badge variant="secondary" className="tnum font-normal">
                            {fmt.percent(progress)}
                          </Badge>
                        ) : null}
                      </div>

                      <div className="space-y-1.5">
                        <Progress
                          value={progress !== null ? progress * 100 : 0}
                          aria-label={library('progressLabel')}
                        />
                        <p className="tnum text-[0.68rem] text-muted-foreground">
                          {entry.pageCount
                            ? library('progress', {
                                current: fmt.number(entry.currentPage),
                                total: fmt.number(entry.pageCount),
                              })
                            : library('pagesRead', {
                                count: entry.currentPage,
                                formatted: fmt.number(entry.currentPage),
                              })}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-border/70 pt-4">
                    <ProgressForm
                      entryId={entry.id}
                      currentPage={entry.currentPage}
                      pageCount={entry.pageCount}
                      locale={locale}
                      numerals={user.numerals}
                    />
                  </div>

                  <details className="group rounded-lg border border-border/70 bg-muted/20">
                    <summary className="cursor-pointer list-none px-3 py-2 text-sm font-medium text-foreground marker:content-none [&::-webkit-details-marker]:hidden">
                      <span className="inline-flex items-center gap-2">
                        <NotebookPen aria-hidden="true" className="size-4 text-muted-foreground" />
                        {t('session.submit')}
                      </span>
                    </summary>
                    <div className="border-t border-border/60 p-3">
                      <SessionForm
                        entryId={entry.id}
                        today={today}
                        maxPages={remaining}
                        locale={locale}
                        numerals={user.numerals}
                      />
                    </div>
                  </details>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      <Card className="gap-0 py-0 shadow-none">
        <CardHeader className="px-5 pt-5">
          <CardTitle className="font-display text-base">{t('recent')}</CardTitle>
          <p className="text-sm text-muted-foreground">{t('recentDescription')}</p>
        </CardHeader>
        <CardContent className="px-5 pt-3 pb-5">
          {overview.recentSessions.length === 0 ? (
            <EmptyState
              icon={NotebookPen}
              title={t('noSessions')}
              description={t('noSessionsDescription')}
            />
          ) : (
            <ul className="divide-y divide-border/60">
              {overview.recentSessions.map((session) => {
                const title =
                  locale === 'ar'
                    ? session.entry.book.titleAr
                    : (session.entry.book.titleEn ?? session.entry.book.titleAr);
                const author =
                  locale === 'ar'
                    ? session.entry.book.authorAr
                    : (session.entry.book.authorEn ?? session.entry.book.authorAr);

                return (
                  <li key={session.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">
                          <Link
                            href={`/discover/${session.entry.book.slug}`}
                            className="hover:underline"
                          >
                            <BidiText>{title}</BidiText>
                          </Link>
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          <BidiText>{author}</BidiText>
                        </p>
                      </div>
                      <p className="shrink-0 tnum text-xs text-muted-foreground">
                        {fmt.date(session.date, { month: 'short', day: 'numeric' })}
                      </p>
                    </div>
                    <p className="mt-1 tnum text-xs text-foreground/75">
                      {t('sessionMeta', {
                        pages: fmt.number(session.pagesRead),
                        minutes: fmt.number(session.minutes ?? 0),
                      })}
                    </p>
                    {session.note ? (
                      <p dir="auto" className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {session.note}
                      </p>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

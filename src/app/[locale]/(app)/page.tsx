import {
  Activity,
  ArrowRight,
  BookMarked,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock,
  Flame,
  NotebookPen,
  Plus,
  Sparkles,
  Target,
} from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { BookCover } from '@/components/books/book-cover';
import { BidiText } from '@/components/common/bidi-text';
import { EmptyState } from '@/components/common/empty-state';
import { StatCard } from '@/components/common/stat-card';
import { ActivityChart } from '@/components/dashboard/activity-chart';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Link } from '@/i18n/navigation';
import { requireUser } from '@/lib/auth/dal';
import { localizeBook, readingProgress } from '@/lib/catalog/presentation';
import { getDashboardData } from '@/lib/dashboard/queries';
import { createFormatter } from '@/lib/format';

export const dynamic = 'force-dynamic';

function greetingKey(hour: number) {
  if (hour >= 5 && hour < 12) return 'morning' as const;
  if (hour >= 12 && hour < 17) return 'afternoon' as const;
  if (hour >= 17 && hour < 21) return 'evening' as const;
  return 'night' as const;
}

export default async function DashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('Dashboard');
  const nav = await getTranslations('Nav');
  const brand = await getTranslations('Brand');
  const greetings = await getTranslations('Greeting');
  const library = await getTranslations('Library');
  const user = await requireUser();
  const data = await getDashboardData(user.id);
  const fmt = createFormatter(locale, user);
  const analytics = data.analytics;

  const greeting = greetings(greetingKey(new Date().getHours()));

  const stats = [
    {
      key: 'completed',
      icon: CheckCircle2,
      tone: 'forest' as const,
      value: data.counts.completed,
    },
    { key: 'reading', icon: BookOpen, tone: 'copper' as const, value: data.counts.reading },
    {
      key: 'wantToRead',
      icon: BookMarked,
      tone: 'sage' as const,
      value: data.counts.wantToRead,
    },
    {
      key: 'thisYear',
      icon: CalendarDays,
      tone: 'muted' as const,
      value: data.completedThisYear,
    },
  ];

  const analyticsStats = [
    {
      key: 'pages',
      icon: BookOpen,
      tone: 'forest' as const,
      value: analytics.totals.pages,
      hint: t('analytics.pagesHint', {
        count: analytics.totals.sessions,
        formatted: fmt.number(analytics.totals.sessions),
      }),
    },
    {
      key: 'minutes',
      icon: Clock,
      tone: 'copper' as const,
      value: analytics.totals.minutes,
      hint: t('analytics.minutesHint', {
        count: analytics.averages.minutesPerSession,
        formatted: fmt.number(analytics.averages.minutesPerSession),
      }),
    },
    {
      key: 'sessions',
      icon: NotebookPen,
      tone: 'sage' as const,
      value: analytics.totals.sessions,
      hint: t('analytics.sessionsHint', {
        count: analytics.averages.pagesPerSession,
        formatted: fmt.number(analytics.averages.pagesPerSession),
      }),
    },
    {
      key: 'streak',
      icon: Flame,
      tone: 'muted' as const,
      value: analytics.streak.current,
      hint: t('analytics.streakHint', {
        count: analytics.streak.longest,
        formatted: fmt.number(analytics.streak.longest),
      }),
    },
  ];

  const genreMax = Math.max(1, ...analytics.favouriteGenres.map((genre) => genre.count));

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-2xl border border-sidebar-border/50 bg-sidebar px-6 py-7 text-sidebar-foreground shadow-lift sm:px-8 sm:py-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -end-16 -top-24 size-64 rounded-full bg-sidebar-primary/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute start-1/3 -bottom-28 size-56 rounded-full bg-sage/10 blur-3xl"
        />

        <div className="relative">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[0.6875rem] font-semibold tracking-[0.14em] text-sidebar-foreground/50 uppercase">
              {t('eyebrow')}
            </span>
            <Badge
              variant="outline"
              className="border-white/15 bg-white/5 text-[0.65rem] font-normal text-sidebar-foreground/70"
            >
              {brand('localOnly')}
            </Badge>
          </div>

          <h1 className="mt-3 font-display text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
            {t('greeting', { greeting, name: user.name })}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-sidebar-foreground/70">
            {t('subtitle')}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Button
              asChild
              size="sm"
              className="bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90"
            >
              <Link href="/discover">
                <Plus aria-hidden="true" className="size-4" />
                {t('quickAdd')}
                <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
              </Link>
            </Button>
            <Button
              asChild
              size="sm"
              variant="outline"
              className="border-white/20 bg-transparent text-sidebar-foreground hover:bg-white/10 hover:text-sidebar-foreground"
            >
              <Link href="/goals">{nav('goals')}</Link>
            </Button>
          </div>
        </div>
      </section>

      <section aria-label={t('eyebrow')} className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard
            key={stat.key}
            icon={stat.icon}
            tone={stat.tone}
            label={t(`stats.${stat.key}`)}
            hint={t(`statsHint.${stat.key}`)}
            value={fmt.number(stat.value)}
          />
        ))}
      </section>

      <section aria-label={t('sections.analytics')} className="space-y-3">
        <div>
          <h2 className="font-display text-lg font-semibold">{t('sections.analytics')}</h2>
          <p className="text-sm text-muted-foreground">{t('sections.analyticsDescription')}</p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {analyticsStats.map((stat) => (
            <StatCard
              key={stat.key}
              icon={stat.icon}
              tone={stat.tone}
              label={t(`analytics.${stat.key}`)}
              hint={stat.hint}
              value={fmt.number(stat.value)}
            />
          ))}
        </div>
      </section>

      <div className="grid items-start gap-4 lg:grid-cols-3">
        <Card className="gap-0 py-0 shadow-none lg:col-span-2">
          <CardHeader className="px-5 pt-5">
            <CardTitle className="font-display text-base">{t('sections.current')}</CardTitle>
            <CardDescription>{t('sections.currentDescription')}</CardDescription>
          </CardHeader>
          <CardContent className="px-5 pt-3 pb-5">
            {data.currentReading.length === 0 ? (
              <EmptyState
                icon={BookOpen}
                title={t('empty.currentTitle')}
                description={t('empty.currentDescription')}
                action={
                  <Button asChild size="sm" variant="outline">
                    <Link href="/discover">{nav('discover')}</Link>
                  </Button>
                }
              />
            ) : (
              <ul className="divide-y divide-border/60">
                {data.currentReading.map((entry) => {
                  const book = localizeBook(entry.book, locale);
                  const progress = readingProgress(entry.currentPage, entry.pageCount);

                  return (
                    <li key={entry.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                      <Link href={`/discover/${book.slug}`} className="w-12 shrink-0 self-start">
                        <BookCover
                          slug={book.slug}
                          title={book.title}
                          author={book.author}
                          coverPath={book.coverPath}
                        />
                      </Link>
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <p className="truncate text-sm font-medium text-foreground">
                            <Link href={`/discover/${book.slug}`} className="hover:underline">
                              <BidiText>{book.title}</BidiText>
                            </Link>
                          </p>
                          {progress !== null ? (
                            <span className="tnum text-xs text-muted-foreground">
                              {fmt.percent(progress)}
                            </span>
                          ) : null}
                        </div>
                        <p className="truncate text-xs text-muted-foreground">
                          <BidiText>{book.author}</BidiText>
                        </p>
                        <Progress
                          value={progress !== null ? progress * 100 : 0}
                          aria-label={library('progressLabel')}
                        />
                        <p className="tnum text-[0.68rem] text-muted-foreground">
                          {library('progress', {
                            current: fmt.number(entry.currentPage),
                            total: fmt.number(entry.pageCount ?? 0),
                          })}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
            {data.currentReading.length > 0 ? (
              <Button asChild size="sm" variant="ghost" className="-ms-2 mt-3">
                <Link href="/reading">{nav('readingTracker')}</Link>
              </Button>
            ) : null}
          </CardContent>
        </Card>

        <Card className="gap-0 py-0 shadow-none">
          <CardHeader className="px-5 pt-5">
            <CardTitle className="font-display text-base">{t('sections.goal')}</CardTitle>
            <CardDescription>{t('sections.goalDescription')}</CardDescription>
          </CardHeader>
          <CardContent className="px-5 pt-3 pb-5">
            {data.goal ? (
              <div className="space-y-4">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-display tnum text-3xl font-semibold text-primary">
                    {t('goal.percent', {
                      percent: fmt.number(data.goal.progress.percent),
                    })}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {t('goal.year', { year: fmt.number(data.goal.year) })}
                  </span>
                </div>
                <Progress value={data.goal.progress.ratio * 100} aria-label={t('sections.goal')} />
                <p className="tnum text-sm text-muted-foreground">
                  {t('goal.of', {
                    completed: fmt.number(data.goal.progress.completed),
                    target: fmt.number(data.goal.progress.target),
                  })}
                </p>
                <p className="text-xs text-muted-foreground">
                  {data.goal.progress.isComplete
                    ? t('goal.complete')
                    : t('goal.remaining', {
                        count: data.goal.progress.remaining,
                        formatted: fmt.number(data.goal.progress.remaining),
                      })}
                </p>
                <Button asChild size="sm" variant="outline" className="w-full">
                  <Link href="/goals">{nav('goals')}</Link>
                </Button>
              </div>
            ) : (
              <EmptyState
                icon={Target}
                title={t('goal.emptyTitle')}
                description={t('goal.emptyDescription')}
                action={
                  <Button asChild size="sm" variant="outline">
                    <Link href="/goals">{nav('goals')}</Link>
                  </Button>
                }
              />
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-3">
        <Card className="gap-0 py-0 shadow-none lg:col-span-2">
          <CardHeader className="px-5 pt-5">
            <CardTitle className="font-display text-base">{t('sections.activity')}</CardTitle>
            <CardDescription>{t('sections.activityDescription')}</CardDescription>
          </CardHeader>
          <CardContent className="px-5 pt-3 pb-5">
            <ActivityChart activity={data.activity} locale={locale} numerals={user.numerals} />
            {analytics.bestMonth ? (
              <p className="mt-3 border-t border-border/60 pt-3 text-xs text-muted-foreground">
                {t('analytics.bestMonth', {
                  month: fmt.monthYear(analytics.bestMonth.month),
                  count: analytics.bestMonth.pages,
                  formatted: fmt.number(analytics.bestMonth.pages),
                })}
              </p>
            ) : null}
          </CardContent>
        </Card>

        <Card className="gap-0 py-0 shadow-none">
          <CardHeader className="px-5 pt-5">
            <CardTitle className="font-display text-base">{t('sections.genres')}</CardTitle>
            <CardDescription>{t('sections.genresDescription')}</CardDescription>
          </CardHeader>
          <CardContent className="px-5 pt-3 pb-5">
            {analytics.favouriteGenres.length === 0 ? (
              <EmptyState
                icon={Sparkles}
                title={t('empty.genresTitle')}
                description={t('empty.genresDescription')}
              />
            ) : (
              <ul className="space-y-3">
                {analytics.favouriteGenres.map((genre) => {
                  const name = locale === 'ar' ? genre.nameAr : genre.nameEn;
                  return (
                    <li key={genre.slug} className="space-y-1.5">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="truncate text-sm font-medium text-foreground">{name}</span>
                        <span className="shrink-0 tnum text-xs text-muted-foreground">
                          {t('genres.count', {
                            count: genre.count,
                            formatted: fmt.number(genre.count),
                          })}
                        </span>
                      </div>
                      <Progress
                        value={(genre.count / genreMax) * 100}
                        aria-label={t('genres.progress', { name })}
                      />
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Card className="gap-0 py-0 shadow-none">
          <CardHeader className="px-5 pt-5">
            <CardTitle className="font-display text-base">{t('sections.recentlyAdded')}</CardTitle>
            <CardDescription>{t('sections.recentlyAddedDescription')}</CardDescription>
          </CardHeader>
          <CardContent className="px-5 pt-3 pb-5">
            {data.recentlyAdded.length === 0 ? (
              <EmptyState
                icon={BookMarked}
                title={t('empty.booksTitle')}
                description={t('empty.booksDescription')}
                action={
                  <Button asChild size="sm" variant="outline">
                    <Link href="/discover">{nav('discover')}</Link>
                  </Button>
                }
              />
            ) : (
              <ul className="divide-y divide-border/60">
                {data.recentlyAdded.map((entry) => {
                  const book = localizeBook(entry.book, locale);
                  return (
                    <li key={entry.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                      <Link href={`/discover/${book.slug}`} className="w-10 shrink-0 self-start">
                        <BookCover
                          slug={book.slug}
                          title={book.title}
                          author={book.author}
                          coverPath={book.coverPath}
                        />
                      </Link>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          <Link href={`/discover/${book.slug}`} className="hover:underline">
                            <BidiText>{book.title}</BidiText>
                          </Link>
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          <BidiText>{book.author}</BidiText>
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="gap-0 py-0 shadow-none">
          <CardHeader className="px-5 pt-5">
            <CardTitle className="font-display text-base">
              {t('sections.recentlyCompleted')}
            </CardTitle>
            <CardDescription>{t('sections.recentlyCompletedDescription')}</CardDescription>
          </CardHeader>
          <CardContent className="px-5 pt-3 pb-5">
            {data.recentlyCompleted.length === 0 ? (
              <EmptyState
                icon={Activity}
                title={t('empty.completedTitle')}
                description={t('empty.completedDescription')}
              />
            ) : (
              <ul className="divide-y divide-border/60">
                {data.recentlyCompleted.map((entry) => {
                  const book = localizeBook(entry.book, locale);
                  return (
                    <li key={entry.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                      <Link href={`/discover/${book.slug}`} className="w-10 shrink-0 self-start">
                        <BookCover
                          slug={book.slug}
                          title={book.title}
                          author={book.author}
                          coverPath={book.coverPath}
                        />
                      </Link>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          <Link href={`/discover/${book.slug}`} className="hover:underline">
                            <BidiText>{book.title}</BidiText>
                          </Link>
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          <BidiText>{book.author}</BidiText>
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

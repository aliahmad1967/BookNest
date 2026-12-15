import {
  BarChart3,
  BookOpenCheck,
  CalendarRange,
  Flame,
  FlaskConical,
  LogOut,
  Settings2,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
} from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { BookCover } from '@/components/books/book-cover';
import { BidiText } from '@/components/common/bidi-text';
import { EmptyState } from '@/components/common/empty-state';
import { PageHeader } from '@/components/common/page-header';
import { AvatarUploader } from '@/components/profile/avatar-uploader';
import { PasswordForm } from '@/components/profile/password-form';
import { ProfileForm } from '@/components/profile/profile-form';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Link } from '@/i18n/navigation';
import { signOutAction } from '@/lib/auth/actions';
import { requireUser } from '@/lib/auth/dal';
import { localizeBook } from '@/lib/catalog/presentation';
import { getDashboardData } from '@/lib/dashboard/queries';
import { createFormatter } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function ProfilePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('Profile');
  const auth = await getTranslations('Auth.account');
  const settings = await getTranslations('Settings');
  const localeNames = await getTranslations('Locale');
  const nav = await getTranslations('Nav');
  const user = await requireUser();
  const data = await getDashboardData(user.id);
  const fmt = createFormatter(locale, user);
  const analytics = data.analytics;

  const memberSince = fmt.monthYear(user.createdAt);
  const averageRating =
    analytics.reviews.average === null
      ? '—'
      : fmt.number(analytics.reviews.average, { maximumFractionDigits: 1 });
  const genreMax = Math.max(1, ...analytics.favouriteGenres.map((genre) => genre.count));

  const stats = [
    { key: 'pages', value: fmt.number(analytics.totals.pages) },
    { key: 'minutes', value: fmt.number(analytics.totals.minutes) },
    { key: 'sessions', value: fmt.number(analytics.totals.sessions) },
    { key: 'thisYear', value: fmt.number(data.completedThisYear) },
    { key: 'streak', value: fmt.number(analytics.streak.current) },
    { key: 'rating', value: averageRating },
  ] as const;

  return (
    <div>
      <PageHeader
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('description')}
        actions={
          <Button asChild size="sm" variant="outline">
            <Link href="/settings">
              <Settings2 aria-hidden="true" className="size-4" />
              {nav('settings')}
            </Link>
          </Button>
        }
      />

      <div className="grid items-start gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-5">
          <Card className="gap-0 py-0 shadow-none">
            <CardContent className="px-5 py-5 sm:px-6">
              <AvatarUploader name={user.name} email={user.email} avatarPath={user.avatarPath} />

              <div className="mt-5 flex flex-wrap items-start justify-between gap-3 border-t border-border/70 pt-5">
                <div className="min-w-0">
                  <p dir="auto" className="font-display text-lg font-semibold text-foreground">
                    {user.name}
                  </p>
                  <p dir="ltr" className="truncate text-start text-xs text-muted-foreground">
                    {user.email}
                  </p>
                  {user.bio ? (
                    <p
                      dir="auto"
                      className="mt-2 max-w-prose text-sm leading-relaxed text-muted-foreground"
                    >
                      {user.bio}
                    </p>
                  ) : null}
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  <Badge variant="outline" className="text-[0.65rem] font-normal">
                    {auth('localBadge')}
                  </Badge>
                  {user.isDemo ? (
                    <Badge variant="secondary" className="text-[0.65rem] font-normal">
                      {auth('demoBadge')}
                    </Badge>
                  ) : null}
                </div>
              </div>

              <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-medium text-muted-foreground">{t('name')}</dt>
                  <dd dir="auto" className="mt-1 text-sm">
                    {user.name}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-muted-foreground">{t('email')}</dt>
                  <dd dir="ltr" className="mt-1 truncate text-start text-sm">
                    {user.email}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-muted-foreground">{t('memberSince')}</dt>
                  <dd className="mt-1 text-sm">{memberSince}</dd>
                </div>
              </dl>

              <p className="mt-5 flex items-start gap-2 rounded-lg bg-muted/35 px-3 py-2.5 text-xs leading-relaxed text-muted-foreground">
                <ShieldCheck aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                {t('securityHint')}
              </p>

              <div className="mt-6 border-t border-border/70 pt-5">
                <form action={signOutAction}>
                  <Button type="submit" size="sm" variant="outline">
                    <LogOut aria-hidden="true" className="size-4" />
                    {t('signOut')}
                  </Button>
                </form>
              </div>
            </CardContent>
          </Card>

          <Card className="gap-0 py-0 shadow-none">
            <CardHeader className="px-5 pt-5">
              <CardTitle className="font-display text-base">{t('editProfile')}</CardTitle>
            </CardHeader>
            <CardContent className="px-5 pt-3 pb-5">
              <ProfileForm name={user.name} bio={user.bio} />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-5">
          {user.isDemo ? (
            <Alert>
              <FlaskConical aria-hidden="true" />
              <AlertTitle>{t('demoTitle')}</AlertTitle>
              <AlertDescription>{t('demoDescription')}</AlertDescription>
            </Alert>
          ) : null}

          <Card className="gap-0 py-0 shadow-none">
            <CardHeader className="px-5 pt-5">
              <CardTitle className="font-display text-base">{t('passwordTitle')}</CardTitle>
            </CardHeader>
            <CardContent className="px-5 pt-3 pb-5">
              <PasswordForm />
            </CardContent>
          </Card>

          <Card className="gap-0 py-0 shadow-none">
            <CardHeader className="px-5 pt-5">
              <CardTitle className="font-display text-base">{t('preferencesTitle')}</CardTitle>
            </CardHeader>
            <CardContent className="px-5 pt-3 pb-5">
              <dl className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">{t('preferencesLanguage')}</dt>
                  <dd className="font-medium">{localeNames(locale === 'ar' ? 'ar' : 'en')}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">{settings('calendarLabel')}</dt>
                  <dd className="font-medium">{settings(`calendar.${user.calendar}`)}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">{settings('numeralsLabel')}</dt>
                  <dd className="font-medium">{settings(`numerals.${user.numerals}`)}</dd>
                </div>
              </dl>
              <Button asChild size="sm" variant="outline" className="mt-4 w-full">
                <Link href="/settings">
                  <CalendarRange aria-hidden="true" className="size-4" />
                  {t('managePreferences')}
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-3">
        <Card className="gap-0 py-0 shadow-none lg:col-span-2">
          <CardHeader className="px-5 pt-5">
            <CardTitle className="flex items-center gap-2 font-display text-base">
              <BarChart3 aria-hidden="true" className="size-4 text-primary" />
              {t('statisticsTitle')}
            </CardTitle>
            <CardDescription>{t('statisticsDescription')}</CardDescription>
          </CardHeader>
          <CardContent className="px-5 pt-3 pb-5">
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {stats.map((stat) => (
                <div
                  key={stat.key}
                  className="rounded-lg border border-border/70 bg-muted/20 px-3 py-3"
                >
                  <dt className="text-xs text-muted-foreground">{t(`stats.${stat.key}`)}</dt>
                  <dd className="mt-1 font-display tnum text-xl font-semibold text-foreground">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Flame aria-hidden="true" className="size-3.5" />
                {t('stats.longestStreak', {
                  count: analytics.streak.longest,
                  formatted: fmt.number(analytics.streak.longest),
                })}
              </span>
              <span className="inline-flex items-center gap-1">
                <Star aria-hidden="true" className="size-3.5" />
                {t('stats.reviewCount', {
                  count: analytics.reviews.count,
                  formatted: fmt.number(analytics.reviews.count),
                })}
              </span>
              <span>
                {t('stats.daysRead', {
                  count: analytics.thisYear.daysRead,
                  formatted: fmt.number(analytics.thisYear.daysRead),
                })}
              </span>
            </p>
          </CardContent>
        </Card>

        <Card className="gap-0 py-0 shadow-none">
          <CardHeader className="px-5 pt-5">
            <CardTitle className="flex items-center gap-2 font-display text-base">
              <Target aria-hidden="true" className="size-4 text-primary" />
              {t('goalTitle')}
            </CardTitle>
            <CardDescription>{t('goalDescription')}</CardDescription>
          </CardHeader>
          <CardContent className="px-5 pt-3 pb-5">
            {data.goal ? (
              <div className="space-y-4">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-display tnum text-3xl font-semibold text-primary">
                    {t('goalPercent', { percent: fmt.number(data.goal.progress.percent) })}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {t('goalYear', { year: fmt.number(data.goal.year) })}
                  </span>
                </div>
                <Progress value={data.goal.progress.ratio * 100} aria-label={t('goalTitle')} />
                <p className="tnum text-sm text-muted-foreground">
                  {t('goalOf', {
                    completed: fmt.number(data.goal.progress.completed),
                    target: fmt.number(data.goal.progress.target),
                  })}
                </p>
                <Button asChild size="sm" variant="outline" className="w-full">
                  <Link href="/goals">{nav('goals')}</Link>
                </Button>
              </div>
            ) : (
              <EmptyState
                icon={Target}
                title={t('goalEmptyTitle')}
                description={t('goalEmptyDescription')}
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

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-2">
        <Card className="gap-0 py-0 shadow-none">
          <CardHeader className="px-5 pt-5">
            <CardTitle className="flex items-center gap-2 font-display text-base">
              <Sparkles aria-hidden="true" className="size-4 text-primary" />
              {t('genresTitle')}
            </CardTitle>
            <CardDescription>{t('genresDescription')}</CardDescription>
          </CardHeader>
          <CardContent className="px-5 pt-3 pb-5">
            {analytics.favouriteGenres.length === 0 ? (
              <EmptyState
                icon={Sparkles}
                title={t('genresEmptyTitle')}
                description={t('genresEmptyDescription')}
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
                          {t('genresCount', {
                            count: genre.count,
                            formatted: fmt.number(genre.count),
                          })}
                        </span>
                      </div>
                      <Progress
                        value={(genre.count / genreMax) * 100}
                        aria-label={t('genresProgress', { name })}
                      />
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="gap-0 py-0 shadow-none">
          <CardHeader className="px-5 pt-5">
            <CardTitle className="flex items-center gap-2 font-display text-base">
              <BookOpenCheck aria-hidden="true" className="size-4 text-primary" />
              {t('completedTitle')}
            </CardTitle>
            <CardDescription>{t('completedDescription')}</CardDescription>
          </CardHeader>
          <CardContent className="px-5 pt-3 pb-5">
            {analytics.completedBooks.length === 0 ? (
              <EmptyState
                icon={BookOpenCheck}
                title={t('completedEmptyTitle')}
                description={t('completedEmptyDescription')}
                action={
                  <Button asChild size="sm" variant="outline">
                    <Link href="/discover">{nav('discover')}</Link>
                  </Button>
                }
              />
            ) : (
              <>
                <ul className="divide-y divide-border/60">
                  {analytics.completedBooks.map((entry) => {
                    const book = localizeBook(entry.book, locale);
                    const finished = entry.finishedAt ?? entry.updatedAt;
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
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">
                            <Link href={`/discover/${book.slug}`} className="hover:underline">
                              <BidiText>{book.title}</BidiText>
                            </Link>
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            <BidiText>{book.author}</BidiText>
                          </p>
                        </div>
                        <span className="shrink-0 tnum text-[0.68rem] text-muted-foreground">
                          {fmt.date(finished)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <Button asChild size="sm" variant="ghost" className="-ms-2 mt-3">
                  <Link href="/library?status=completed">{t('viewAllCompleted')}</Link>
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

import { History, Target, Trophy } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { EmptyState } from '@/components/common/empty-state';
import { PageHeader } from '@/components/common/page-header';
import { GoalForm } from '@/components/goals/goal-form';
import { RemoveGoalButton } from '@/components/goals/remove-goal-button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { requireUser } from '@/lib/auth/dal';
import { createFormatter } from '@/lib/format';
import { getGoalsOverview } from '@/lib/goals/queries';

export const dynamic = 'force-dynamic';

export default async function GoalsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('Goals');
  const user = await requireUser();
  const overview = await getGoalsOverview(user.id);
  const fmt = createFormatter(locale, user);
  const current = overview.current;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={t('eyebrow')} title={t('title')} description={t('description')} />

      <Card className="gap-0 overflow-hidden py-0 shadow-none">
        <CardHeader className="border-b border-border/70 bg-muted/25 px-5 pt-5 pb-4 sm:px-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="eyebrow">{t('yearTitle', { year: overview.currentYear })}</p>
              <CardTitle className="font-display text-xl">
                {current
                  ? t('progress', {
                      completed: fmt.number(current.progress.completed),
                      target: fmt.number(current.progress.target),
                    })
                  : t('noGoalTitle')}
              </CardTitle>
            </div>
            {current ? (
              <span className="font-display tnum text-4xl font-semibold text-primary">
                {t('percent', { percent: fmt.number(current.progress.percent) })}
              </span>
            ) : (
              <span className="grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
                <Target aria-hidden="true" className="size-5" />
              </span>
            )}
          </div>
        </CardHeader>

        <CardContent className="space-y-5 px-5 py-5 sm:px-6">
          {current ? (
            <div className="space-y-5">
              <div className="space-y-2">
                <Progress value={current.progress.ratio * 100} aria-label={t('targetLabel')} />
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span className="tnum">
                    {t('completedLabel')}: {fmt.number(current.progress.completed)}
                  </span>
                  <span className="tnum">
                    {current.progress.isComplete
                      ? t('achieved')
                      : t('remaining', {
                          count: current.progress.remaining,
                          formatted: fmt.number(current.progress.remaining),
                        })}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
              {t('noGoalDescription')}
            </p>
          )}

          {/* Keeping this block in one stable position keeps the form mounted
              when the first goal is saved, so its success toast can appear. */}
          <div className="flex flex-wrap items-end justify-between gap-4 border-t border-border/70 pt-4">
            <GoalForm year={overview.currentYear} target={current?.target ?? null} />
            {current ? <RemoveGoalButton year={overview.currentYear} /> : null}
          </div>
        </CardContent>
      </Card>

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <History aria-hidden="true" className="size-4 text-muted-foreground" />
          <div>
            <h2 className="font-display text-lg font-semibold">{t('past')}</h2>
            <p className="text-sm text-muted-foreground">{t('pastDescription')}</p>
          </div>
        </div>

        {overview.past.length === 0 ? (
          <EmptyState
            icon={Trophy}
            title={t('pastEmpty')}
            description={t('pastEmptyDescription')}
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {overview.past.map((goal) => (
              <Card key={goal.year} className="gap-0 py-0 shadow-none">
                <CardContent className="space-y-3 px-5 py-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-display text-sm font-semibold">
                      {t('yearTitle', { year: fmt.number(goal.year) })}
                    </p>
                    <span className="tnum text-xs text-muted-foreground">
                      {t('percent', {
                        percent: fmt.number(goal.progress.percent),
                      })}
                    </span>
                  </div>
                  <Progress
                    value={goal.progress.ratio * 100}
                    aria-label={t('yearTitle', { year: fmt.number(goal.year) })}
                  />
                  <p className="tnum text-xs text-muted-foreground">
                    {t('progress', {
                      completed: fmt.number(goal.progress.completed),
                      target: fmt.number(goal.progress.target),
                    })}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

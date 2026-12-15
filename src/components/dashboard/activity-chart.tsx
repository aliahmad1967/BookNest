import { getTranslations } from 'next-intl/server';

import type { MonthActivity } from '@/lib/dashboard/queries';
import { createFormatter } from '@/lib/format';
import type { NumeralPreference } from '@/lib/preferences/options';

export async function ActivityChart({
  activity,
  locale,
  numerals,
}: {
  activity: MonthActivity[];
  locale: string;
  numerals?: NumeralPreference | null;
}) {
  const t = await getTranslations('Dashboard');
  const fmt = createFormatter(locale, { numerals });
  const max = Math.max(1, ...activity.map((month) => month.pages));
  const total = activity.reduce((sum, month) => sum + month.pages, 0);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          {t('chart.total', { count: fmt.number(total) })}
        </p>
      </div>

      <ul className="flex h-44 items-end gap-1 sm:gap-2" aria-label={t('chart.months')}>
        {activity.map((month) => {
          const height = month.pages === 0 ? 2 : Math.max(6, (month.pages / max) * 100);
          const label = fmt.monthShort(month.month);
          const readable = t('chart.barLabel', {
            month: label,
            count: month.pages,
            formatted: fmt.number(month.pages),
          });

          return (
            <li
              key={month.month.toISOString()}
              className="flex min-w-0 flex-1 flex-col items-center gap-2"
            >
              <span className="text-[0.6rem] text-muted-foreground tabular-nums">
                {month.pages > 0 ? fmt.number(month.pages) : ''}
              </span>
              <div
                className="flex w-full flex-1 items-end"
                title={readable}
                aria-label={readable}
                role="img"
              >
                <div
                  className="w-full rounded-t-sm bg-primary/75 transition-colors hover:bg-primary"
                  style={{ height: `${height}%` }}
                />
              </div>
              <span className="truncate text-[0.6rem] text-muted-foreground">{label}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

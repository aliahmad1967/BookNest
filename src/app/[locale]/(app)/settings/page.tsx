import { CalendarRange, Database, Languages, Palette } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageHeader } from '@/components/common/page-header';
import { LocaleChoice } from '@/components/layout/locale-choice';
import { ThemeSegmented } from '@/components/layout/theme-segmented';
import { BackupDownloadButton } from '@/components/settings/backup-download-button';
import { ReadingPreferencesForm } from '@/components/settings/reading-preferences-form';
import { RestoreBackupForm } from '@/components/settings/restore-backup-form';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { siteConfig } from '@/config/site';
import { requireUser } from '@/lib/auth/dal';
import { createFormatter } from '@/lib/format';

export default async function SettingsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('Settings');
  const brand = await getTranslations('Brand');
  const user = await requireUser();
  const fmt = createFormatter(locale, user);
  const preview = {
    date: fmt.date(new Date()),
    number: fmt.number(1234),
    percent: fmt.percent(0.42),
  };

  return (
    <div>
      <PageHeader eyebrow={t('eyebrow')} title={t('title')} description={t('description')} />

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Card className="gap-4 py-0 shadow-none">
          <CardHeader className="flex-row items-center gap-3 px-5 pt-5">
            <span
              aria-hidden="true"
              className="grid size-9 place-items-center rounded-lg bg-primary/10 text-primary"
            >
              <Palette className="size-4" strokeWidth={1.9} />
            </span>
            <div>
              <CardTitle className="font-display text-base">{t('appearance')}</CardTitle>
              <CardDescription className="mt-1">{t('appearanceDescription')}</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="px-5 pt-0 pb-5">
            <ThemeSegmented />
          </CardContent>
        </Card>

        <Card className="gap-4 py-0 shadow-none">
          <CardHeader className="flex-row items-center gap-3 px-5 pt-5">
            <span
              aria-hidden="true"
              className="grid size-9 place-items-center rounded-lg bg-primary/10 text-primary"
            >
              <Languages className="size-4" strokeWidth={1.9} />
            </span>
            <div>
              <CardTitle className="font-display text-base">{t('language')}</CardTitle>
              <CardDescription className="mt-1">{t('languageDescription')}</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="px-5 pt-0 pb-5">
            <LocaleChoice />
          </CardContent>
        </Card>

        <Card className="gap-4 py-0 shadow-none lg:col-span-2">
          <CardHeader className="flex-row items-center gap-3 px-5 pt-5">
            <span
              aria-hidden="true"
              className="grid size-9 place-items-center rounded-lg bg-primary/10 text-primary"
            >
              <CalendarRange className="size-4" strokeWidth={1.9} />
            </span>
            <div>
              <CardTitle className="font-display text-base">{t('preferences')}</CardTitle>
              <CardDescription className="mt-1 max-w-2xl leading-relaxed">
                {t('preferencesDescription')}
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="px-5 pt-0 pb-5">
            <ReadingPreferencesForm calendar={user.calendar} numerals={user.numerals} />

            <div className="mt-5 rounded-lg border border-border/70 bg-muted/25 px-4 py-3">
              <p className="text-xs font-medium text-muted-foreground">{t('previewLabel')}</p>
              <p className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm text-foreground">
                <span className="tnum">{preview.date}</span>
                <span aria-hidden="true" className="text-muted-foreground">
                  ·
                </span>
                <span className="tnum">{preview.number}</span>
                <span aria-hidden="true" className="text-muted-foreground">
                  ·
                </span>
                <span className="tnum">{preview.percent}</span>
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="gap-4 py-0 shadow-none lg:col-span-2">
          <CardHeader className="flex-row items-center gap-3 px-5 pt-5">
            <span
              aria-hidden="true"
              className="grid size-9 place-items-center rounded-lg bg-primary/10 text-primary"
            >
              <Database className="size-4" strokeWidth={1.9} />
            </span>
            <div>
              <CardTitle className="font-display text-base">{t('data')}</CardTitle>
              <CardDescription className="mt-1 max-w-2xl leading-relaxed">
                {t('dataDescription')}
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="px-5 pt-0 pb-5">
            <div className="space-y-5">
              <div className="rounded-lg border border-border/70 bg-muted/25 px-4 py-3">
                <p className="font-display text-sm font-semibold text-foreground">
                  {t('backupTitle')}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {t('backupDescription')}
                </p>
                <div className="mt-3">
                  <BackupDownloadButton />
                </div>
              </div>

              <div className="border-t border-border/70 pt-4">
                <p className="font-display text-sm font-semibold text-foreground">
                  {t('restoreTitle')}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {t('restoreDescription')}
                </p>
                <div className="mt-3">
                  <RestoreBackupForm />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4">
                <Badge variant="secondary" className="font-normal">
                  {brand('localOnly')}
                </Badge>
                <p className="text-xs text-muted-foreground">
                  {t('version')}{' '}
                  <span dir="ltr" className="tnum font-medium text-foreground">
                    {siteConfig.version}
                  </span>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="gap-0 py-0 shadow-none lg:col-span-2">
          <CardContent className="flex flex-col gap-1 px-5 py-5">
            <p className="font-display text-sm font-semibold text-foreground">{t('about')}</p>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {t('aboutDescription')}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

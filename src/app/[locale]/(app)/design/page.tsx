import { BookMarked, Inbox, Plus } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageHeader } from '@/components/common/page-header';
import { EmptyState } from '@/components/common/empty-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { createFormatter } from '@/lib/format';

const brandSwatches = [
  { token: 'forest', label: 'Forest', className: 'bg-forest' },
  { token: 'parchment', label: 'Parchment', className: 'bg-parchment' },
  { token: 'sage', label: 'Sage', className: 'bg-sage' },
  { token: 'copper', label: 'Copper', className: 'bg-copper' },
  { token: 'charcoal', label: 'Charcoal', className: 'bg-charcoal' },
];

const semanticSwatches = [
  { token: 'background', label: 'background', className: 'bg-background' },
  { token: 'card', label: 'card', className: 'bg-card' },
  { token: 'primary', label: 'primary', className: 'bg-primary' },
  { token: 'secondary', label: 'secondary', className: 'bg-secondary' },
  { token: 'accent', label: 'accent', className: 'bg-accent' },
  { token: 'muted', label: 'muted', className: 'bg-muted' },
  { token: 'sidebar', label: 'sidebar', className: 'bg-sidebar' },
  { token: 'border', label: 'border', className: 'bg-border' },
];

const chartSwatches = [
  { token: 'chart-1', className: 'bg-chart-1' },
  { token: 'chart-2', className: 'bg-chart-2' },
  { token: 'chart-3', className: 'bg-chart-3' },
  { token: 'chart-4', className: 'bg-chart-4' },
  { token: 'chart-5', className: 'bg-chart-5' },
];

export default async function DesignPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Design');
  const fmt = createFormatter(locale);

  return (
    <div className="space-y-5">
      <PageHeader eyebrow={t('eyebrow')} title={t('title')} description={t('description')} />

      <Section title={t('colors')}>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {brandSwatches.map((swatch) => (
            <div key={swatch.token} className="space-y-2">
              <div
                className={`h-20 rounded-lg border border-black/5 shadow-sm ${swatch.className}`}
              />
              <p className="text-xs font-medium text-foreground">{swatch.label}</p>
              <p dir="ltr" className="text-[0.65rem] text-muted-foreground">
                --{swatch.token}
              </p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {semanticSwatches.map((swatch) => (
            <div key={swatch.token} className="space-y-2">
              <div className={`h-12 rounded-lg border border-border/80 ${swatch.className}`} />
              <p dir="ltr" className="text-[0.65rem] text-muted-foreground">
                {swatch.label}
              </p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {chartSwatches.map((swatch) => (
            <span
              key={swatch.token}
              aria-hidden="true"
              className={`size-8 rounded-full border border-black/5 ${swatch.className}`}
            />
          ))}
          <span dir="ltr" className="text-xs text-muted-foreground">
            chart-1 … chart-5
          </span>
        </div>
      </Section>

      <Section title={t('typography')}>
        <div className="space-y-4">
          <p className="font-display text-3xl font-semibold tracking-tight text-foreground">
            {t('typeDisplay')}
          </p>
          <p className="font-display text-xl font-semibold text-foreground">{t('typeHeading')}</p>
          <p className="max-w-3xl text-[0.95rem] leading-8 text-muted-foreground">
            {t('typeBody')}
          </p>
          <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            <span className="font-display text-sm font-semibold text-foreground">
              IBM Plex Sans Arabic · 500/600/700
            </span>
            <span className="tnum">٠١٢٣٤٥٦٧٨٩ · 0123456789</span>
          </div>
        </div>
      </Section>

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Section title={t('buttons')} className="h-full">
          <div className="flex flex-wrap items-center gap-2">
            <Button>
              <Plus aria-hidden="true" className="size-4" />
              {t('primaryAction')}
            </Button>
            <Button variant="secondary">{t('secondaryAction')}</Button>
            <Button variant="outline">{t('outlineAction')}</Button>
            <Button variant="ghost">{t('ghostAction')}</Button>
            <Button variant="destructive">{t('badgeDemo')}</Button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Badge>{t('badgeNew')}</Badge>
            <Badge variant="secondary">{t('badgeReading')}</Badge>
            <Badge variant="outline">{t('badgeDone')}</Badge>
            <Badge variant="destructive">{t('badgeDemo')}</Badge>
          </div>
        </Section>

        <Section title={t('form')} className="h-full">
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="design-title">{t('sampleLabel')}</Label>
              <Input id="design-title" placeholder={t('samplePlaceholder')} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="design-notes">{t('progress')}</Label>
              <Textarea id="design-notes" rows={2} placeholder={t('samplePlaceholder')} />
            </div>
          </div>
        </Section>
      </div>

      <Section title={t('bookCover')}>
        <div className="flex flex-wrap items-start gap-8">
          <div className="w-36 shrink-0">
            <div className="aspect-[2/3] w-full overflow-hidden rounded-s-sm rounded-e-lg bg-gradient-to-br from-[#2c5a45] via-[#234c3b] to-[#16332a] p-3 text-white shadow-book ring-1 ring-black/10">
              <div className="flex h-full flex-col justify-between border-s border-white/20 ps-2.5">
                <span dir="ltr" className="text-[0.5rem] tracking-[0.2em] text-white/55 uppercase">
                  BookNest
                </span>
                <div>
                  <p className="font-display text-[0.95rem] leading-snug font-semibold text-balance">
                    {t('sampleBookTitle')}
                  </p>
                  <p className="mt-1.5 text-[0.65rem] text-white/70">{t('sampleBookAuthor')}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="min-w-56 flex-1 space-y-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-foreground">{t('progress')}</span>
                <span className="tnum text-muted-foreground">{fmt.percent(0.35)}</span>
              </div>
              <Progress value={35} aria-label={t('progress')} />
            </div>

            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline">
                <BookMarked aria-hidden="true" className="size-4" />
                {t('primaryAction')}
              </Button>
              <Button size="sm" variant="ghost">
                {t('secondaryAction')}
              </Button>
            </div>
          </div>
        </div>
      </Section>

      <Section title={t('states')}>
        <div className="grid items-start gap-5 md:grid-cols-2">
          <EmptyState
            icon={Inbox}
            title={t('badgeNew')}
            description={t('typeBody')}
            action={
              <Button size="sm" variant="outline">
                {t('primaryAction')}
              </Button>
            }
          />
          <div className="space-y-3 rounded-xl border border-border/80 bg-card p-5">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-24 w-full rounded-lg" />
          </div>
        </div>
      </Section>
    </div>
  );
}

function Section({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Card className={`gap-0 py-0 shadow-none ${className ?? ''}`}>
      <CardHeader className="px-5 pt-5">
        <CardTitle className="font-display text-base">{title}</CardTitle>
        <CardDescription className="sr-only">{title}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 px-5 pt-4 pb-5">{children}</CardContent>
    </Card>
  );
}

import { getTranslations } from 'next-intl/server';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';

export default async function NotFound() {
  const t = await getTranslations('Errors');

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-center">
      <p className="font-display text-5xl font-semibold text-primary/25">404</p>
      <h1 className="font-display text-xl font-semibold text-foreground">{t('notFoundTitle')}</h1>
      <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
        {t('notFoundDescription')}
      </p>
      <Button asChild className="mt-2">
        <Link href="/">{t('goHome')}</Link>
      </Button>
    </div>
  );
}

'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { locales } from '@/i18n/routing';
import { useLocale } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/navigation';

export function LocaleChoice() {
  const t = useTranslations('Locale');
  const current = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={t('label')}>
      {locales.map((locale) => (
        <Button
          key={locale}
          type="button"
          size="sm"
          variant={locale === current ? 'default' : 'outline'}
          aria-pressed={locale === current}
          className="gap-2"
          onClick={() => router.replace(pathname, { locale })}
        >
          {t(locale)}
          <span className="text-[0.65rem] tracking-wider uppercase opacity-60">{locale}</span>
        </Button>
      ))}
    </div>
  );
}

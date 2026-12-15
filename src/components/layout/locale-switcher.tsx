'use client';

import { useTransition } from 'react';
import { Languages } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function LocaleSwitcher({ className }: { className?: string }) {
  const locale = useLocale();
  const t = useTranslations('Locale');
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const nextLocale = locale === 'ar' ? 'en' : 'ar';

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className={cn('gap-1.5 px-2.5', className)}
      disabled={isPending}
      aria-label={t('switchTo', { language: t(nextLocale) })}
      onClick={() => {
        startTransition(() => {
          router.replace(pathname, { locale: nextLocale });
        });
      }}
    >
      <Languages aria-hidden="true" className="size-4 opacity-80" />
      <span className={cn('text-xs font-semibold', locale === 'ar' ? 'font-display' : '')}>
        {t(nextLocale)}
      </span>
    </Button>
  );
}

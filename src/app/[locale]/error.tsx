'use client';

import { useEffect } from 'react';
import { TriangleAlert } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';

export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations('Errors');

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <span
        aria-hidden="true"
        className="grid size-14 place-items-center rounded-full bg-destructive/10 text-destructive"
      >
        <TriangleAlert className="size-6" strokeWidth={1.8} />
      </span>
      <h1 className="font-display text-xl font-semibold text-balance">{t('generic')}</h1>
      <Button type="button" onClick={reset}>
        {t('retry')}
      </Button>
    </div>
  );
}

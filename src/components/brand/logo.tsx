'use client';

import { BookOpen } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';

export function Logo({
  tone = 'default',
  showLatin = true,
  compact = false,
}: {
  tone?: 'default' | 'sidebar';
  showLatin?: boolean;
  compact?: boolean;
}) {
  const t = useTranslations('Brand');
  const name = t('name');
  const latin = t('latin');
  const showLatinLine = showLatin && latin !== name;

  return (
    <span className="flex items-center gap-2.5">
      <span
        className={cn(
          'grid size-10 shrink-0 place-items-center rounded-xl shadow-sm ring-1',
          tone === 'sidebar'
            ? 'bg-gradient-to-br from-sidebar-primary to-[#8c5a39] text-sidebar-primary-foreground ring-white/10'
            : 'bg-gradient-to-br from-primary to-[#17382b] text-primary-foreground ring-black/5',
        )}
        aria-hidden="true"
      >
        <BookOpen className="size-5" strokeWidth={1.75} />
      </span>
      <span className="min-w-0 leading-tight">
        <span
          className={cn(
            'block truncate font-display text-lg font-semibold tracking-tight',
            tone === 'sidebar' ? 'text-sidebar-foreground' : 'text-foreground',
          )}
        >
          {name}
        </span>
        {!compact && (
          <span
            className={cn(
              'block truncate text-[0.65rem]',
              showLatinLine ? 'tracking-[0.22em] uppercase' : '',
              tone === 'sidebar' ? 'text-sidebar-foreground/55' : 'text-muted-foreground',
            )}
          >
            {showLatinLine ? <bdi>{latin}</bdi> : t('shortTagline')}
          </span>
        )}
      </span>
    </span>
  );
}

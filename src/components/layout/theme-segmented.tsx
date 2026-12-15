'use client';

import { useSyncExternalStore } from 'react';
import { Laptop, Moon, Sun } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useThemeMode } from '@/components/providers/theme-provider';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const emptySubscribe = () => () => {};

const themeOptions = [
  { value: 'light', icon: Sun, labelKey: 'light' },
  { value: 'dark', icon: Moon, labelKey: 'dark' },
  { value: 'system', icon: Laptop, labelKey: 'system' },
] as const;

export function ThemeSegmented({ className }: { className?: string }) {
  const t = useTranslations('Theme');
  const { theme, setTheme } = useThemeMode();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  return (
    <div className={cn('flex flex-wrap gap-2', className)} role="group" aria-label={t('label')}>
      {themeOptions.map((option) => {
        const Icon = option.icon;
        const active = mounted && theme === option.value;

        return (
          <Button
            key={option.value}
            type="button"
            variant={active ? 'default' : 'outline'}
            size="sm"
            aria-pressed={active}
            className="gap-2"
            onClick={() => setTheme(option.value)}
          >
            <Icon aria-hidden="true" className="size-4" />
            {t(option.labelKey)}
          </Button>
        );
      })}
    </div>
  );
}

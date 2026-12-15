'use client';

import { useState } from 'react';
import { MoreHorizontal } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { isActivePath, mobileNavItems, moreNavItems } from '@/config/navigation';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import type { Direction } from '@/lib/localization/config';
import { cn } from '@/lib/utils';

export function MobileNav({ dir }: { dir: Direction }) {
  const t = useTranslations('Nav');
  const a11y = useTranslations('A11y');
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);

  return (
    <nav
      aria-label={a11y('mainNavigation')}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-card/95 backdrop-blur-md lg:hidden"
    >
      <ul className="mx-auto flex max-w-lg items-stretch justify-between px-1.5 pt-1 pb-[max(env(safe-area-inset-bottom),0.35rem)]">
        {mobileNavItems.map((item) => {
          const active = isActivePath(pathname, item.href);
          const Icon = item.icon;
          const shortKey = item.labelKey === 'readingTracker' ? 'reading' : item.labelKey;

          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex flex-col items-center gap-0.5 rounded-lg px-1 py-1.5 text-[0.63rem] font-medium transition-colors',
                  active ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <span
                  className={cn(
                    'grid size-8 place-items-center rounded-full transition-colors',
                    active ? 'bg-primary/10' : 'bg-transparent',
                  )}
                >
                  <Icon aria-hidden="true" className="size-[1.15rem]" strokeWidth={1.9} />
                </span>
                <span className="truncate">{t(`short.${shortKey}`)}</span>
              </Link>
            </li>
          );
        })}

        <li className="flex-1">
          <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                className="flex w-full flex-col items-center gap-0.5 rounded-lg px-1 py-1.5 text-[0.63rem] font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                <span className="grid size-8 place-items-center rounded-full">
                  <MoreHorizontal aria-hidden="true" className="size-[1.15rem]" />
                </span>
                <span className="truncate">{t('short.more')}</span>
              </button>
            </SheetTrigger>
            <SheetContent
              side={dir === 'rtl' ? 'right' : 'left'}
              closeLabel={t('closeMenu')}
              className="gap-0 border-sidebar-border bg-sidebar p-0 text-sidebar-foreground"
            >
              <SheetHeader className="border-b border-sidebar-border/60 px-5 py-4 text-start">
                <SheetTitle className="font-display text-base text-sidebar-foreground">
                  {t('more')}
                </SheetTitle>
                <SheetDescription className="text-xs text-sidebar-foreground/60">
                  {a11y('mainNavigation')}
                </SheetDescription>
              </SheetHeader>

              <ul className="space-y-1 overflow-y-auto p-3">
                {moreNavItems.map((item) => {
                  const Icon = item.icon;
                  const active = isActivePath(pathname, item.href);

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setMoreOpen(false)}
                        aria-current={active ? 'page' : undefined}
                        className={cn(
                          'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                          active
                            ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                            : 'text-sidebar-foreground/75 hover:bg-sidebar-accent/55 hover:text-sidebar-foreground',
                        )}
                      >
                        <Icon
                          aria-hidden="true"
                          className={cn(
                            'size-[1.15rem]',
                            active ? 'text-sidebar-primary' : 'text-sidebar-foreground/60',
                          )}
                        />
                        {t(item.labelKey)}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </SheetContent>
          </Sheet>
        </li>
      </ul>
    </nav>
  );
}

'use client';

import { useState } from 'react';
import { Menu } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Logo } from '@/components/brand/logo';
import { SidebarNav } from '@/components/layout/sidebar-nav';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import type { Direction } from '@/lib/localization/config';

export function MobileMenu({ dir }: { dir: Direction }) {
  const t = useTranslations('Nav');
  const a11y = useTranslations('A11y');
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-9 lg:hidden"
          aria-label={t('openMenu')}
        >
          <Menu aria-hidden="true" className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side={dir === 'rtl' ? 'right' : 'left'}
        closeLabel={t('closeMenu')}
        className="w-[19rem] gap-0 border-sidebar-border bg-sidebar p-0 text-sidebar-foreground sm:max-w-[19rem]"
      >
        <SheetTitle className="sr-only">{t('menu')}</SheetTitle>
        <SheetDescription className="sr-only">{a11y('mainNavigation')}</SheetDescription>

        <div className="flex h-16 shrink-0 items-center border-b border-sidebar-border/60 px-4">
          <Logo tone="sidebar" />
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-5">
          <SidebarNav onNavigate={() => setOpen(false)} />
        </div>
      </SheetContent>
    </Sheet>
  );
}

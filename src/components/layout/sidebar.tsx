'use client';

import { useTranslations } from 'next-intl';
import { Logo } from '@/components/brand/logo';
import { SidebarNav } from '@/components/layout/sidebar-nav';

export function Sidebar() {
  const t = useTranslations('Brand');
  const a11y = useTranslations('A11y');

  return (
    <aside className="sticky top-0 hidden h-svh w-72 shrink-0 flex-col border-e border-sidebar-border/70 bg-sidebar lg:flex">
      <div className="flex h-16 shrink-0 items-center border-b border-sidebar-border/60 px-5">
        <Logo tone="sidebar" />
      </div>

      <nav
        aria-label={a11y('mainNavigation')}
        className="flex-1 [scrollbar-width:thin] overflow-y-auto px-3 py-5"
      >
        <SidebarNav />
      </nav>

      <div className="shrink-0 border-t border-sidebar-border/60 p-4">
        <figure className="rounded-xl bg-sidebar-accent/45 px-3.5 py-3">
          <blockquote className="text-[0.8rem] leading-relaxed text-sidebar-foreground/80">
            {t('quote')}
          </blockquote>
          <figcaption className="mt-2 flex items-center gap-1.5 text-[0.65rem] text-sidebar-foreground/50">
            <span className="size-1.5 rounded-full bg-sidebar-primary" aria-hidden="true" />
            {t('localOnly')}
          </figcaption>
        </figure>
      </div>
    </aside>
  );
}

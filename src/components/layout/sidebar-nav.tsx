'use client';

import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { isActivePath, navGroups, navItems, type NavItem } from '@/config/navigation';
import { cn } from '@/lib/utils';

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const t = useTranslations('Nav');
  const pathname = usePathname();

  return (
    <div className="space-y-6">
      {navGroups.map((group) => {
        const items = navItems.filter((item) => item.group === group);
        if (items.length === 0) return null;

        return (
          <div key={group}>
            <p className="px-3 pb-2 text-[0.65rem] font-semibold tracking-[0.18em] text-sidebar-foreground/40 uppercase">
              {t(`groups.${group}`)}
            </p>
            <ul className="space-y-1">
              {items.map((item) => (
                <li key={item.href}>
                  <SidebarLink
                    item={item}
                    active={isActivePath(pathname, item.href)}
                    onNavigate={onNavigate}
                  />
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

function SidebarLink({
  item,
  active,
  onNavigate,
}: {
  item: NavItem;
  active: boolean;
  onNavigate?: () => void;
}) {
  const t = useTranslations('Nav');
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
        active
          ? 'bg-sidebar-accent text-sidebar-accent-foreground shadow-sm'
          : 'text-sidebar-foreground/72 hover:bg-sidebar-accent/55 hover:text-sidebar-foreground',
      )}
    >
      <Icon
        aria-hidden="true"
        className={cn(
          'size-[1.15rem] shrink-0 transition-colors',
          active
            ? 'text-sidebar-primary'
            : 'text-sidebar-foreground/60 group-hover:text-sidebar-primary',
        )}
        strokeWidth={1.9}
      />
      <span className="truncate">{t(item.labelKey)}</span>
      <span
        aria-hidden="true"
        className={cn(
          'ms-auto size-1.5 rounded-full transition-opacity',
          active ? 'bg-sidebar-primary opacity-100' : 'opacity-0',
        )}
      />
    </Link>
  );
}

'use client';

import { LogOut, Settings, UserRound } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Logo } from '@/components/brand/logo';
import { LocaleSwitcher } from '@/components/layout/locale-switcher';
import { MobileMenu } from '@/components/layout/mobile-menu';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { isActivePath, navItems } from '@/config/navigation';
import { Link, usePathname } from '@/i18n/navigation';
import { signOutAction } from '@/lib/auth/actions';
import type { AuthUser } from '@/lib/auth/types';
import type { Direction } from '@/lib/localization/config';

export function Topbar({ dir, user }: { dir: Direction; user: AuthUser }) {
  const t = useTranslations('Nav');
  const auth = useTranslations('Auth.account');
  const brand = useTranslations('Brand');
  const pathname = usePathname();

  const current = navItems.find((item) => isActivePath(pathname, item.href));
  const initial = user.name.trim().charAt(0) || user.email.charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b border-border/70 bg-background/85 px-3 backdrop-blur-md sm:px-5 lg:px-8">
      <MobileMenu dir={dir} />

      <div className="lg:hidden">
        <Logo compact />
      </div>

      <p className="hidden min-w-0 items-center gap-2.5 text-sm text-muted-foreground lg:flex">
        <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-copper" />
        <span className="truncate font-medium text-foreground/80">
          {current ? t(current.labelKey) : brand('tagline')}
        </span>
      </p>

      <div className="ms-auto flex items-center gap-0.5">
        <LocaleSwitcher />
        <ThemeToggle />
        <span aria-hidden="true" className="mx-1 hidden h-6 w-px bg-border sm:block" />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label={auth('menu')}
              className="ms-1 rounded-full ring-offset-background transition-shadow hover:ring-2 hover:ring-ring/40 hover:ring-offset-2 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              <Avatar className="size-8 border border-border/80">
                {user.avatarPath ? <AvatarImage src={user.avatarPath} alt="" /> : null}
                <AvatarFallback className="bg-secondary font-display text-xs font-semibold text-secondary-foreground">
                  {initial}
                </AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuLabel className="space-y-0.5 font-normal">
              <span className="block text-[0.65rem] tracking-wide text-muted-foreground uppercase">
                {auth('signedInAs')}
              </span>
              <span className="block truncate text-sm font-medium">{user.name}</span>
              <span dir="ltr" className="block truncate text-start text-xs text-muted-foreground">
                {user.email}
              </span>
              {user.isDemo ? (
                <Badge variant="secondary" className="mt-1.5 text-[0.65rem] font-normal">
                  {auth('demoBadge')}
                </Badge>
              ) : null}
            </DropdownMenuLabel>

            <DropdownMenuSeparator />

            <DropdownMenuItem asChild>
              <Link href="/profile">
                <UserRound aria-hidden="true" />
                {t('profile')}
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/settings">
                <Settings aria-hidden="true" />
                {t('settings')}
              </Link>
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <form action={signOutAction}>
              <DropdownMenuItem asChild>
                <button
                  type="submit"
                  className="w-full cursor-pointer text-start focus:bg-destructive/10 focus:text-destructive"
                >
                  <LogOut aria-hidden="true" />
                  {auth('signOut')}
                </button>
              </DropdownMenuItem>
            </form>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

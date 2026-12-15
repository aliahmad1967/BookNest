'use client';

import { Sidebar } from '@/components/layout/sidebar';
import { MobileNav } from '@/components/layout/mobile-nav';
import { Topbar } from '@/components/layout/topbar';
import type { AuthUser } from '@/lib/auth/types';
import type { Direction } from '@/lib/localization/config';

export function AppShell({
  dir,
  user,
  children,
}: {
  dir: Direction;
  user: AuthUser;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-svh">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar dir={dir} user={user} />
        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-28 outline-none sm:px-6 lg:px-8 lg:pt-8 lg:pb-14"
        >
          {children}
        </main>
      </div>

      <MobileNav dir={dir} />
    </div>
  );
}

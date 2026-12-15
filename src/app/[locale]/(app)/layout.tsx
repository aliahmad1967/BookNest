import { getLocale } from 'next-intl/server';

import { AppShell } from '@/components/layout/app-shell';
import { requireUser } from '@/lib/auth/dal';
import { getDirection } from '@/lib/localization/config';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const locale = await getLocale();

  return (
    <AppShell dir={getDirection(locale)} user={user}>
      {children}
    </AppShell>
  );
}

import { HardDrive, Languages, LibraryBig } from 'lucide-react';
import { getLocale, getTranslations } from 'next-intl/server';

import { Logo } from '@/components/brand/logo';
import { LocaleSwitcher } from '@/components/layout/locale-switcher';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { redirect } from '@/i18n/navigation';
import { getCurrentUser } from '@/lib/auth/dal';

const features = [
  {
    icon: HardDrive,
    title: 'featureLocalTitle',
    description: 'featureLocalDescription',
  },
  {
    icon: Languages,
    title: 'featureArabicTitle',
    description: 'featureArabicDescription',
  },
  {
    icon: LibraryBig,
    title: 'featureShelvesTitle',
    description: 'featureShelvesDescription',
  },
] as const;

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const user = await getCurrentUser();

  if (user) {
    redirect({ href: '/', locale });
  }

  const t = await getTranslations('Auth.panel');
  const brand = await getTranslations('Brand');

  return (
    <div className="lg:grid lg:min-h-svh lg:grid-cols-[1.05fr_1fr]">
      <section className="relative hidden overflow-hidden bg-sidebar text-sidebar-foreground lg:flex lg:flex-col">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -start-24 -top-24 size-80 rounded-full bg-sidebar-primary/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute end-1/4 -bottom-32 size-72 rounded-full bg-sage/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.055)_1px,transparent_0)] bg-[length:22px_22px] opacity-60"
        />

        <div className="relative flex h-full flex-col p-10 xl:p-12">
          <Logo tone="sidebar" />

          <div className="my-auto max-w-md py-12">
            <span className="text-[0.6875rem] font-semibold tracking-[0.14em] text-sidebar-foreground/50 uppercase">
              {t('eyebrow')}
            </span>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-balance">
              {t('title')}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-sidebar-foreground/70">
              {t('description')}
            </p>

            <ul className="mt-9 space-y-5">
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <li key={feature.title} className="flex items-start gap-3.5">
                    <span
                      aria-hidden="true"
                      className="grid size-9 shrink-0 place-items-center rounded-lg bg-sidebar-accent/60 text-sidebar-primary ring-1 ring-white/5"
                    >
                      <Icon className="size-4" strokeWidth={1.8} />
                    </span>
                    <span>
                      <span className="block text-sm font-medium text-sidebar-foreground">
                        {t(feature.title)}
                      </span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-sidebar-foreground/55">
                        {t(feature.description)}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <p className="text-[0.7rem] text-sidebar-foreground/40">{t('footer')}</p>
        </div>
      </section>

      <section className="flex min-h-svh flex-col bg-background">
        <header className="flex items-center justify-between gap-3 px-4 py-4 sm:px-8">
          <div className="lg:hidden">
            <Logo />
          </div>
          <div className="ms-auto flex items-center gap-1">
            <LocaleSwitcher />
            <ThemeToggle />
          </div>
        </header>

        <main
          id="main-content"
          className="flex flex-1 items-center justify-center px-4 pt-4 pb-12 sm:px-8"
        >
          <div className="w-full max-w-md">{children}</div>
        </main>

        <p className="px-4 pb-6 text-center text-[0.7rem] text-muted-foreground sm:px-8">
          {brand('localOnly')}
        </p>
      </section>
    </div>
  );
}

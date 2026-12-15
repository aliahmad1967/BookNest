import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { SignInForm } from '@/components/auth/sign-in-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Auth.signIn' });
  return { title: `${t('title')} — BookNest` };
}

export default async function SignInPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('Auth.signIn');

  return (
    <Card className="gap-5 py-0 shadow-sm">
      <CardHeader className="px-6 pt-6 pb-0">
        <span className="text-[0.6875rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
          {t('eyebrow')}
        </span>
        <CardTitle className="font-display text-2xl font-semibold tracking-tight">
          <h1>{t('title')}</h1>
        </CardTitle>
        <CardDescription className="text-sm leading-relaxed">{t('description')}</CardDescription>
      </CardHeader>
      <CardContent className="px-6 pb-6">
        <SignInForm />
      </CardContent>
    </Card>
  );
}

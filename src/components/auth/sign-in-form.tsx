'use client';

import { useActionState, useState } from 'react';
import { CircleAlert, FlaskConical } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { AuthField } from '@/components/auth/auth-field';
import { SubmitButton } from '@/components/auth/submit-button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { demoAccount } from '@/config/demo';
import { Link } from '@/i18n/navigation';
import { signInAction } from '@/lib/auth/actions';
import { initialAuthState } from '@/lib/auth/schemas';
import type { AuthField as AuthFieldName } from '@/lib/auth/types';

export function SignInForm() {
  const t = useTranslations('Auth');
  const [state, formAction] = useActionState(signInAction, initialAuthState);
  const [values, setValues] = useState({ email: '', password: '' });

  const fieldError = (field: AuthFieldName) => {
    const key = state.status === 'error' ? state.fields?.[field] : undefined;
    return key ? t(key) : undefined;
  };

  const errorCode = state.status === 'error' ? state.code : undefined;

  function fillDemoAccount() {
    setValues({ email: demoAccount.email, password: demoAccount.password });
  }

  return (
    <div className="space-y-5">
      {errorCode ? (
        <Alert variant="destructive">
          <CircleAlert aria-hidden="true" />
          <AlertTitle>{t('signIn.title')}</AlertTitle>
          <AlertDescription>{t(errorCode)}</AlertDescription>
        </Alert>
      ) : null}

      <form action={formAction} className="space-y-4" noValidate>
        <AuthField
          id="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          dir="ltr"
          className="text-start"
          label={t('fields.email')}
          placeholder={t('fields.emailPlaceholder')}
          value={values.email}
          onChange={(event) => setValues((current) => ({ ...current, email: event.target.value }))}
          error={fieldError('email')}
        />

        <AuthField
          id="password"
          type="password"
          autoComplete="current-password"
          dir="ltr"
          className="text-start"
          label={t('fields.password')}
          value={values.password}
          onChange={(event) =>
            setValues((current) => ({ ...current, password: event.target.value }))
          }
          error={fieldError('password')}
        />

        <SubmitButton label={t('signIn.submit')} pendingLabel={t('signIn.submitting')} />
      </form>

      <div className="rounded-xl border border-dashed border-border bg-muted/25 p-4">
        <div className="flex items-center gap-2">
          <FlaskConical aria-hidden="true" className="size-4 text-copper" />
          <p className="text-sm font-medium">{t('demo.title')}</p>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
          {t('demo.description')}
        </p>

        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
          <dt className="text-muted-foreground">{t('demo.email')}</dt>
          <dd dir="ltr" className="truncate text-start font-mono text-foreground">
            {demoAccount.email}
          </dd>
          <dt className="text-muted-foreground">{t('demo.password')}</dt>
          <dd dir="ltr" className="truncate text-start font-mono text-foreground">
            {demoAccount.password}
          </dd>
        </dl>

        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-3 w-full"
          onClick={fillDemoAccount}
        >
          {t('demo.fill')}
        </Button>
      </div>

      <p className="text-center text-sm text-muted-foreground">
        {t('signIn.noAccount')}{' '}
        <Link
          href="/sign-up"
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          {t('signIn.createAccount')}
        </Link>
      </p>
    </div>
  );
}

'use client';

import { useActionState, useState } from 'react';
import { CircleAlert } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { AuthField } from '@/components/auth/auth-field';
import { SubmitButton } from '@/components/auth/submit-button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Link } from '@/i18n/navigation';
import { signUpAction } from '@/lib/auth/actions';
import { initialAuthState } from '@/lib/auth/schemas';
import type { AuthField as AuthFieldName } from '@/lib/auth/types';

const emptyValues = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
};

export function SignUpForm() {
  const t = useTranslations('Auth');
  const [state, formAction] = useActionState(signUpAction, initialAuthState);
  const [values, setValues] = useState(emptyValues);

  const fieldError = (field: AuthFieldName) => {
    const key = state.status === 'error' ? state.fields?.[field] : undefined;
    return key ? t(key) : undefined;
  };

  function update(field: keyof typeof emptyValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  return (
    <div className="space-y-5">
      {state.status === 'error' && state.code ? (
        <Alert variant="destructive">
          <CircleAlert aria-hidden="true" />
          <AlertTitle>{t('signUp.title')}</AlertTitle>
          <AlertDescription>{t(state.code)}</AlertDescription>
        </Alert>
      ) : null}

      <form action={formAction} className="space-y-4" noValidate>
        <AuthField
          id="name"
          autoComplete="name"
          maxLength={80}
          label={t('fields.name')}
          placeholder={t('fields.namePlaceholder')}
          value={values.name}
          onChange={(event) => update('name', event.target.value)}
          error={fieldError('name')}
        />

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
          onChange={(event) => update('email', event.target.value)}
          error={fieldError('email')}
        />

        <AuthField
          id="password"
          type="password"
          autoComplete="new-password"
          dir="ltr"
          className="text-start"
          label={t('fields.password')}
          hint={t('fields.passwordPlaceholder')}
          value={values.password}
          onChange={(event) => update('password', event.target.value)}
          error={fieldError('password')}
        />

        <AuthField
          id="confirmPassword"
          type="password"
          autoComplete="new-password"
          dir="ltr"
          className="text-start"
          label={t('fields.confirmPassword')}
          placeholder={t('fields.confirmPasswordPlaceholder')}
          value={values.confirmPassword}
          onChange={(event) => update('confirmPassword', event.target.value)}
          error={fieldError('confirmPassword')}
        />

        <SubmitButton label={t('signUp.submit')} pendingLabel={t('signUp.submitting')} />
      </form>

      <p className="text-center text-sm text-muted-foreground">
        {t('signUp.haveAccount')}{' '}
        <Link
          href="/sign-in"
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          {t('signUp.signIn')}
        </Link>
      </p>
    </div>
  );
}

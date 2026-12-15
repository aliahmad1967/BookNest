'use client';

import { useActionState, useEffect, useRef } from 'react';
import { KeyRound, LoaderCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { initialActionResult } from '@/lib/action-result';
import { changePasswordAction } from '@/lib/profile/actions';

export function PasswordForm() {
  const t = useTranslations('Profile');
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState(changePasswordAction, initialActionResult);

  useEffect(() => {
    if (state.status === 'success') {
      toast.success(t('toast.passwordChanged'));
      formRef.current?.reset();
    }
  }, [state, t]);

  const fieldError = (key: 'currentPassword' | 'newPassword' | 'confirmPassword') =>
    state.status === 'error' && state.fields?.[key] ? t(state.fields[key]) : undefined;

  return (
    <form ref={formRef} action={formAction} className="space-y-3">
      <div className="space-y-1.5">
        <Label htmlFor="current-password">{t('currentPassword')}</Label>
        <Input
          id="current-password"
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={fieldError('currentPassword') ? true : undefined}
        />
        {fieldError('currentPassword') ? (
          <p className="text-xs text-destructive">{fieldError('currentPassword')}</p>
        ) : null}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="new-password">{t('newPassword')}</Label>
          <Input
            id="new-password"
            name="newPassword"
            type="password"
            autoComplete="new-password"
            required
            aria-invalid={fieldError('newPassword') ? true : undefined}
          />
          {fieldError('newPassword') ? (
            <p className="text-xs text-destructive">{fieldError('newPassword')}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="confirm-password">{t('confirmPassword')}</Label>
          <Input
            id="confirm-password"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            aria-invalid={fieldError('confirmPassword') ? true : undefined}
          />
          {fieldError('confirmPassword') ? (
            <p className="text-xs text-destructive">{fieldError('confirmPassword')}</p>
          ) : null}
        </div>
      </div>

      <p className="text-xs text-muted-foreground">{t('passwordHint')}</p>

      {state.status === 'error' && !state.fields ? (
        <p role="alert" className="text-xs text-destructive">
          {t(state.code ?? 'errors.invalidInput')}
        </p>
      ) : null}

      <Button type="submit" size="sm" variant="outline" disabled={pending}>
        {pending ? (
          <LoaderCircle aria-hidden="true" className="animate-spin" />
        ) : (
          <KeyRound aria-hidden="true" />
        )}
        {t('changePassword')}
      </Button>
    </form>
  );
}

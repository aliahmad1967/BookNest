'use client';

import { useActionState, useEffect } from 'react';
import { LoaderCircle, Save } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { initialActionResult } from '@/lib/action-result';
import { updateProfileAction } from '@/lib/profile/actions';

export function ProfileForm({ name, bio }: { name: string; bio: string | null }) {
  const t = useTranslations('Profile');
  const [state, formAction, pending] = useActionState(updateProfileAction, initialActionResult);

  useEffect(() => {
    if (state.status === 'success') toast.success(t('toast.profileSaved'));
  }, [state, t]);

  const fieldError = (key: 'name' | 'bio') =>
    state.status === 'error' && state.fields?.[key] ? t(state.fields[key]) : undefined;

  return (
    <form action={formAction} className="space-y-3">
      <div className="space-y-1.5">
        <Label htmlFor="profile-name">{t('name')}</Label>
        <Input
          id="profile-name"
          name="name"
          defaultValue={name}
          maxLength={80}
          required
          aria-invalid={fieldError('name') ? true : undefined}
          aria-describedby={fieldError('name') ? 'profile-name-error' : undefined}
        />
        {fieldError('name') ? (
          <p id="profile-name-error" className="text-xs text-destructive">
            {fieldError('name')}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="profile-bio">
          {t('bio')} <span className="font-normal text-muted-foreground">({t('optional')})</span>
        </Label>
        <Textarea
          id="profile-bio"
          name="bio"
          defaultValue={bio ?? ''}
          placeholder={t('bioPlaceholder')}
          rows={3}
          maxLength={500}
          aria-invalid={fieldError('bio') ? true : undefined}
          aria-describedby={fieldError('bio') ? 'profile-bio-error' : undefined}
        />
        {fieldError('bio') ? (
          <p id="profile-bio-error" className="text-xs text-destructive">
            {fieldError('bio')}
          </p>
        ) : null}
      </div>

      {state.status === 'error' && !state.fields ? (
        <p role="alert" className="text-xs text-destructive">
          {t(state.code ?? 'errors.invalidInput')}
        </p>
      ) : null}

      <Button type="submit" size="sm" disabled={pending}>
        {pending ? (
          <LoaderCircle aria-hidden="true" className="animate-spin" />
        ) : (
          <Save aria-hidden="true" />
        )}
        {t('save')}
      </Button>
    </form>
  );
}

'use client';

import { useActionState, useEffect, useRef, useTransition } from 'react';
import { ImagePlus, LoaderCircle, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { initialActionResult } from '@/lib/action-result';
import { removeAvatarAction, uploadAvatarAction } from '@/lib/profile/actions';

export function AvatarUploader({
  name,
  email,
  avatarPath,
}: {
  name: string;
  email: string;
  avatarPath: string | null;
}) {
  const t = useTranslations('Profile');
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState(uploadAvatarAction, initialActionResult);
  const [removePending, startRemove] = useTransition();

  useEffect(() => {
    if (state.status === 'success') {
      toast.success(t('toast.avatarSaved'));
      formRef.current?.reset();
    }
    if (state.status === 'error') toast.error(t(state.code ?? 'errors.invalidInput'));
  }, [state, t]);

  const initial = name.trim().charAt(0) || email.charAt(0).toUpperCase();

  function remove() {
    startRemove(async () => {
      const result = await removeAvatarAction();
      if (result.status === 'error') {
        toast.error(t(result.code));
        return;
      }
      toast.success(t('toast.avatarRemoved'));
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <Avatar className="size-16 border border-border/70">
        {avatarPath ? <AvatarImage src={avatarPath} alt={name} /> : null}
        <AvatarFallback className="bg-primary/10 font-display text-xl font-semibold text-primary">
          {initial}
        </AvatarFallback>
      </Avatar>

      <div className="min-w-0 space-y-2">
        <form ref={formRef} action={formAction} className="flex flex-wrap items-center gap-2">
          <Input
            type="file"
            name="avatar"
            accept="image/png,image/jpeg,image/webp,image/gif"
            required
            aria-label={t('avatar')}
            className="max-w-64 cursor-pointer file:cursor-pointer"
          />
          <Button type="submit" size="sm" variant="outline" disabled={pending}>
            {pending ? (
              <LoaderCircle aria-hidden="true" className="animate-spin" />
            ) : (
              <ImagePlus aria-hidden="true" />
            )}
            {t('uploadAvatar')}
          </Button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <p className="text-xs text-muted-foreground">{t('avatarHint')}</p>
          {avatarPath ? (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={remove}
              disabled={removePending}
              className="text-muted-foreground hover:text-destructive"
            >
              {removePending ? (
                <LoaderCircle aria-hidden="true" className="animate-spin" />
              ) : (
                <Trash2 aria-hidden="true" />
              )}
              {t('removeAvatar')}
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

'use client';

import { useActionState, useEffect, useState } from 'react';
import { Check, LoaderCircle, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { addToLibraryAction } from '@/lib/library/actions';
import { initialActionResult } from '@/lib/action-result';
import { LIBRARY_STATUSES, type LibraryStatus } from '@/lib/library/status';

export function AddToLibraryButton({
  bookId,
  size = 'sm',
  variant = 'default',
  className,
}: {
  bookId: string;
  size?: 'sm' | 'default';
  variant?: 'default' | 'outline' | 'secondary';
  className?: string;
}) {
  const t = useTranslations('Library');
  const [state, formAction, pending] = useActionState(addToLibraryAction, initialActionResult);

  useEffect(() => {
    if (state.status === 'success') toast.success(t('toast.added'));
    if (state.status === 'error') toast.error(t(state.code ?? 'errors.invalidInput'));
  }, [state, t]);

  const added = state.status === 'success';

  return (
    <form action={formAction} className={className}>
      <input type="hidden" name="bookId" value={bookId} />
      <input type="hidden" name="status" value="wantToRead" />
      <Button type="submit" size={size} variant={variant} disabled={pending || added}>
        {pending ? (
          <LoaderCircle aria-hidden="true" className="animate-spin" />
        ) : added ? (
          <Check aria-hidden="true" />
        ) : (
          <Plus aria-hidden="true" />
        )}
        {added ? t('added') : t('addToShelf')}
      </Button>
    </form>
  );
}

export function AddToLibraryPanel({ bookId, className }: { bookId: string; className?: string }) {
  const t = useTranslations('Library');
  const [status, setStatus] = useState<LibraryStatus>('wantToRead');
  const [state, formAction, pending] = useActionState(addToLibraryAction, initialActionResult);

  useEffect(() => {
    if (state.status === 'success') toast.success(t('toast.added'));
    if (state.status === 'error') toast.error(t(state.code ?? 'errors.invalidInput'));
  }, [state, t]);

  return (
    <form action={formAction} className={className}>
      <input type="hidden" name="bookId" value={bookId} />

      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="sr-only" htmlFor={`shelf-${bookId}`}>
          {t('shelf')}
        </label>
        <select
          id={`shelf-${bookId}`}
          name="status"
          value={status}
          onChange={(event) => setStatus(event.target.value as LibraryStatus)}
          className="h-9 rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30"
        >
          {LIBRARY_STATUSES.map((option) => (
            <option key={option} value={option}>
              {t(`status.${option}`)}
            </option>
          ))}
        </select>

        <Button type="submit" disabled={pending}>
          {pending ? (
            <LoaderCircle aria-hidden="true" className="animate-spin" />
          ) : (
            <Plus aria-hidden="true" />
          )}
          {pending ? t('adding') : t('addToShelf')}
        </Button>
      </div>

      {state.status === 'error' && state.fields?.status ? (
        <p className="mt-2 text-xs text-destructive">{t(state.fields.status)}</p>
      ) : null}
    </form>
  );
}

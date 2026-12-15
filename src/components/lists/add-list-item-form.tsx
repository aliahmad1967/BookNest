'use client';

import { useActionState, useEffect, useRef } from 'react';
import { LoaderCircle, Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { initialActionResult } from '@/lib/action-result';
import { addListItemAction } from '@/lib/lists/actions';

export type ListBookOption = {
  id: string;
  label: string;
};

export function AddListItemForm({
  listId,
  options,
}: {
  listId: string;
  options: ListBookOption[];
}) {
  const t = useTranslations('Lists');
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState(addListItemAction, initialActionResult);

  useEffect(() => {
    if (state.status === 'success') {
      toast.success(t('toast.itemAdded'));
      formRef.current?.reset();
    }
  }, [state, t]);

  const fieldError = (key: 'bookId' | 'note') =>
    state.status === 'error' && state.fields?.[key] ? t(state.fields[key]) : undefined;

  if (options.length === 0) {
    return <p className="text-sm text-muted-foreground">{t('allBooksAdded')}</p>;
  }

  return (
    <form ref={formRef} action={formAction} className="space-y-3">
      <input type="hidden" name="listId" value={listId} />

      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end">
        <div className="space-y-1.5">
          <Label htmlFor="list-book">{t('book')}</Label>
          <select
            id="list-book"
            name="bookId"
            required
            className="h-9 w-full rounded-md border border-input bg-transparent px-2.5 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30"
            aria-invalid={fieldError('bookId') ? true : undefined}
          >
            <option value="">{t('bookPlaceholder')}</option>
            {options.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
          {fieldError('bookId') ? (
            <p className="text-xs text-destructive">{fieldError('bookId')}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="list-note">
            {t('note')} <span className="font-normal text-muted-foreground">({t('optional')})</span>
          </Label>
          <Input
            id="list-note"
            name="note"
            placeholder={t('notePlaceholder')}
            maxLength={300}
            aria-invalid={fieldError('note') ? true : undefined}
          />
          {fieldError('note') ? (
            <p className="text-xs text-destructive">{fieldError('note')}</p>
          ) : null}
        </div>

        <Button type="submit" disabled={pending}>
          {pending ? (
            <LoaderCircle aria-hidden="true" className="animate-spin" />
          ) : (
            <Plus aria-hidden="true" />
          )}
          {t('addBook')}
        </Button>
      </div>

      {state.status === 'error' && !state.fields ? (
        <p role="alert" className="text-xs text-destructive">
          {t(state.code ?? 'errors.invalidInput')}
        </p>
      ) : null}
    </form>
  );
}

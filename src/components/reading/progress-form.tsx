'use client';

import { useActionState, useEffect } from 'react';
import { LoaderCircle, Save } from 'lucide-react';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { initialActionResult } from '@/lib/action-result';
import { createFormatter } from '@/lib/format';
import type { NumeralPreference } from '@/lib/preferences/options';
import { updateProgressAction } from '@/lib/reading/actions';

export function ProgressForm({
  entryId,
  currentPage,
  pageCount,
  locale,
  numerals,
}: {
  entryId: string;
  currentPage: number;
  pageCount: number | null;
  locale: string;
  numerals?: NumeralPreference | null;
}) {
  const t = useTranslations('Reading');
  const fmt = createFormatter(locale, { numerals });
  const [state, formAction, pending] = useActionState(updateProgressAction, initialActionResult);

  useEffect(() => {
    if (state.status === 'success') toast.success(t('toast.progressSaved'));
    if (state.status === 'error' && !state.fields) {
      toast.error(t(state.code ?? 'errors.invalidInput'));
    }
  }, [state, t]);

  const error = state.status === 'error' ? state.fields?.currentPage : undefined;

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-2">
      <input type="hidden" name="entryId" value={entryId} />
      <div className="grid gap-1.5">
        <Label htmlFor={`progress-${entryId}`} className="text-xs">
          {t('progress.currentPage')}
        </Label>
        <Input
          // Remount only the field when the server value changes, so the form
          // (and its success toast) survives a revalidation.
          key={currentPage}
          id={`progress-${entryId}`}
          name="currentPage"
          type="number"
          inputMode="numeric"
          min={0}
          max={pageCount ?? undefined}
          defaultValue={currentPage}
          className="h-8 w-24"
          aria-invalid={error ? true : undefined}
        />
      </div>
      <Button type="submit" size="sm" variant="outline" disabled={pending}>
        {pending ? (
          <LoaderCircle aria-hidden="true" className="animate-spin" />
        ) : (
          <Save aria-hidden="true" />
        )}
        {t('progress.submit')}
      </Button>
      {pageCount ? (
        <p className="pb-2 text-xs text-muted-foreground">
          {t('progress.ofPages', {
            count: pageCount,
            formatted: fmt.number(pageCount),
          })}
        </p>
      ) : null}
      {error ? <p className="w-full text-xs text-destructive">{t(error)}</p> : null}
    </form>
  );
}

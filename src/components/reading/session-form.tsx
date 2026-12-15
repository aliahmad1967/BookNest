'use client';

import { useActionState, useEffect, useRef } from 'react';
import { LoaderCircle, NotebookPen } from 'lucide-react';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { initialActionResult } from '@/lib/action-result';
import { createFormatter } from '@/lib/format';
import type { NumeralPreference } from '@/lib/preferences/options';
import { logSessionAction } from '@/lib/reading/actions';

export function SessionForm({
  entryId,
  today,
  maxPages,
  locale,
  numerals,
}: {
  entryId: string;
  today: string;
  maxPages: number | null;
  locale: string;
  numerals?: NumeralPreference | null;
}) {
  const t = useTranslations('Reading');
  const fmt = createFormatter(locale, { numerals });
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState(logSessionAction, initialActionResult);

  useEffect(() => {
    if (state.status === 'success') {
      toast.success(t('toast.sessionSaved'));
      formRef.current?.reset();
    }
    if (state.status === 'error' && !state.fields) {
      toast.error(t(state.code ?? 'errors.invalidInput'));
    }
  }, [state, t, today]);

  const fieldError = (field: string) => {
    const key = state.status === 'error' ? state.fields?.[field] : undefined;
    return key ? t(key) : undefined;
  };

  return (
    <form ref={formRef} action={formAction} className="grid gap-3">
      <input type="hidden" name="entryId" value={entryId} />

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="grid gap-1.5">
          <Label htmlFor={`pages-${entryId}`}>{t('session.pages')}</Label>
          <Input
            id={`pages-${entryId}`}
            name="pagesRead"
            type="number"
            inputMode="numeric"
            min={1}
            max={maxPages ?? undefined}
            defaultValue={1}
            required
            aria-invalid={fieldError('pagesRead') ? true : undefined}
          />
          {fieldError('pagesRead') ? (
            <p className="text-xs text-destructive">{fieldError('pagesRead')}</p>
          ) : maxPages ? (
            <p className="text-[0.68rem] text-muted-foreground">
              {t('session.remaining', {
                count: maxPages,
                formatted: fmt.number(maxPages),
              })}
            </p>
          ) : null}
        </div>

        <div className="grid gap-1.5">
          <Label htmlFor={`minutes-${entryId}`}>
            {t('session.minutes')}{' '}
            <span className="font-normal text-muted-foreground">({t('optional')})</span>
          </Label>
          <Input
            id={`minutes-${entryId}`}
            name="minutes"
            type="number"
            inputMode="numeric"
            min={0}
            max={1440}
            placeholder={t('session.minutesPlaceholder')}
            aria-invalid={fieldError('minutes') ? true : undefined}
          />
          {fieldError('minutes') ? (
            <p className="text-xs text-destructive">{fieldError('minutes')}</p>
          ) : null}
        </div>

        <div className="grid gap-1.5">
          <Label htmlFor={`date-${entryId}`}>{t('session.date')}</Label>
          <Input
            id={`date-${entryId}`}
            name="date"
            type="date"
            defaultValue={today}
            max={today}
            required
            aria-invalid={fieldError('date') ? true : undefined}
          />
          {fieldError('date') ? (
            <p className="text-xs text-destructive">{fieldError('date')}</p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor={`note-${entryId}`}>
          {t('session.note')}{' '}
          <span className="font-normal text-muted-foreground">({t('optional')})</span>
        </Label>
        <Textarea
          id={`note-${entryId}`}
          name="note"
          rows={2}
          maxLength={500}
          placeholder={t('session.notePlaceholder')}
          aria-invalid={fieldError('note') ? true : undefined}
        />
        {fieldError('note') ? (
          <p className="text-xs text-destructive">{fieldError('note')}</p>
        ) : null}
      </div>

      <Button type="submit" size="sm" disabled={pending} className="w-fit">
        {pending ? (
          <LoaderCircle aria-hidden="true" className="animate-spin" />
        ) : (
          <NotebookPen aria-hidden="true" />
        )}
        {pending ? t('saving') : t('session.submit')}
      </Button>
    </form>
  );
}

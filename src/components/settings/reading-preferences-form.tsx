'use client';

import { useActionState, useEffect } from 'react';
import { LoaderCircle, Save } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { initialActionResult } from '@/lib/action-result';
import { updatePreferencesAction } from '@/lib/preferences/actions';
import {
  CALENDAR_PREFERENCES,
  NUMERAL_PREFERENCES,
  type CalendarPreference,
  type NumeralPreference,
} from '@/lib/preferences/options';
import { cn } from '@/lib/utils';

function choiceClass(extra?: string) {
  return cn(
    'cursor-pointer rounded-md border border-input bg-background px-3 py-1.5 text-sm font-medium transition-colors',
    'hover:bg-muted/60',
    'peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground',
    'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring',
    extra,
  );
}

export function ReadingPreferencesForm({
  calendar,
  numerals,
}: {
  calendar: CalendarPreference;
  numerals: NumeralPreference;
}) {
  const t = useTranslations('Settings');
  const [state, formAction, pending] = useActionState(updatePreferencesAction, initialActionResult);

  useEffect(() => {
    if (state.status === 'success') toast.success(t('toast.preferencesSaved'));
    if (state.status === 'error' && !state.fields) {
      toast.error(t(state.code ?? 'errors.invalidInput'));
    }
  }, [state, t]);

  const fieldError = (key: 'calendar' | 'numerals') =>
    state.status === 'error' && state.fields?.[key] ? t(state.fields[key]) : undefined;

  return (
    <form action={formAction} className="space-y-5">
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-foreground">{t('calendarLabel')}</legend>
        <div className="flex flex-wrap gap-2">
          {CALENDAR_PREFERENCES.map((option) => (
            <label key={option} className="inline-flex">
              {/* Keying the input by the stored value remounts it after a save,
                  so the checked chip follows the refreshed server props. */}
              <input
                key={`${option}-${calendar}`}
                type="radio"
                name="calendar"
                value={option}
                defaultChecked={calendar === option}
                className="peer sr-only"
              />
              <span className={choiceClass()}>{t(`calendar.${option}`)}</span>
            </label>
          ))}
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">{t('calendarHint')}</p>
        {fieldError('calendar') ? (
          <p className="text-xs text-destructive">{fieldError('calendar')}</p>
        ) : null}
      </fieldset>

      <fieldset className="space-y-2 border-t border-border/70 pt-4">
        <legend className="text-sm font-medium text-foreground">{t('numeralsLabel')}</legend>
        <div className="flex flex-wrap gap-2">
          {NUMERAL_PREFERENCES.map((option) => (
            <label key={option} className="inline-flex">
              <input
                key={`${option}-${numerals}`}
                type="radio"
                name="numerals"
                value={option}
                defaultChecked={numerals === option}
                className="peer sr-only"
              />
              <span className={choiceClass()}>{t(`numerals.${option}`)}</span>
            </label>
          ))}
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">{t('numeralsHint')}</p>
        {fieldError('numerals') ? (
          <p className="text-xs text-destructive">{fieldError('numerals')}</p>
        ) : null}
      </fieldset>

      <Button type="submit" size="sm" disabled={pending}>
        {pending ? (
          <LoaderCircle aria-hidden="true" className="animate-spin" />
        ) : (
          <Save aria-hidden="true" />
        )}
        {t('savePreferences')}
      </Button>
    </form>
  );
}

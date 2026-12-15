'use client';

import { useActionState, useEffect, useState } from 'react';
import { LoaderCircle, Target } from 'lucide-react';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { initialActionResult } from '@/lib/action-result';
import { saveGoalAction } from '@/lib/goals/actions';

export function GoalForm({ year, target }: { year: number; target: number | null }) {
  const t = useTranslations('Goals');
  const [state, formAction, pending] = useActionState(saveGoalAction, initialActionResult);
  const [value, setValue] = useState(target ? String(target) : '12');

  useEffect(() => {
    if (state.status === 'success') toast.success(t('toast.saved'));
    if (state.status === 'error' && !state.fields) {
      toast.error(t(state.code ?? 'errors.invalidInput'));
    }
  }, [state, t]);

  const error = state.status === 'error' ? state.fields?.target : undefined;

  return (
    <form action={formAction} className="grid gap-3">
      <input type="hidden" name="year" value={year} />

      <div className="grid gap-1.5">
        <Label htmlFor="goal-target">{t('form.targetLabel', { year })}</Label>
        <div className="flex flex-wrap items-center gap-2">
          <Input
            id="goal-target"
            name="target"
            type="number"
            inputMode="numeric"
            min={1}
            max={1000}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            className="h-9 w-28"
            aria-invalid={error ? true : undefined}
            aria-describedby="goal-target-hint"
          />
          <Button type="submit" size="sm" disabled={pending}>
            {pending ? (
              <LoaderCircle aria-hidden="true" className="animate-spin" />
            ) : (
              <Target aria-hidden="true" />
            )}
            {pending ? t('form.saving') : target ? t('form.update') : t('form.save')}
          </Button>
        </div>
        <p id="goal-target-hint" className="text-xs text-muted-foreground">
          {t('form.hint')}
        </p>
        {error ? <p className="text-xs text-destructive">{t(error)}</p> : null}
      </div>
    </form>
  );
}

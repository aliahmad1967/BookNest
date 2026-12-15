'use client';

import { useActionState, useEffect, useId, useRef, useState } from 'react';
import { LoaderCircle, Save, Star } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { DeleteReviewButton } from '@/components/reviews/delete-review-button';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { initialActionResult } from '@/lib/action-result';
import { createFormatter } from '@/lib/format';
import type { NumeralPreference } from '@/lib/preferences/options';
import { saveReviewAction } from '@/lib/reviews/actions';

export type ReviewInitial = {
  id?: string;
  rating: number;
  title: string | null;
  body: string;
};

export function ReviewForm({
  bookId,
  initial,
  onSaved,
  onDeleted,
  showDelete = false,
  numerals,
}: {
  bookId: string;
  initial?: ReviewInitial | null;
  onSaved?: () => void;
  onDeleted?: () => void;
  showDelete?: boolean;
  numerals?: NumeralPreference | null;
}) {
  const t = useTranslations('Reviews');
  const locale = useLocale();
  const fmt = createFormatter(locale, { numerals });
  const [state, formAction, pending] = useActionState(saveReviewAction, initialActionResult);
  const [rating, setRating] = useState(initial?.rating ?? 0);
  const fieldId = useId();
  const onSavedRef = useRef(onSaved);
  const onDeletedRef = useRef(onDeleted);

  useEffect(() => {
    onSavedRef.current = onSaved;
    onDeletedRef.current = onDeleted;
  }, [onSaved, onDeleted]);

  useEffect(() => {
    if (state.status === 'success') {
      toast.success(t('toast.saved'));
      onSavedRef.current?.();
    }
  }, [state, t]);

  const fieldError = (key: 'rating' | 'title' | 'body') =>
    state.status === 'error' && state.fields?.[key] ? t(state.fields[key]) : undefined;

  return (
    <div className="space-y-3">
      <form action={formAction} className="space-y-3">
        <input type="hidden" name="bookId" value={bookId} />

        <div className="space-y-1.5">
          <span className="text-sm font-medium">{t('rating')}</span>
          <div
            role="radiogroup"
            aria-label={t('rating')}
            aria-describedby={fieldError('rating') ? `${fieldId}-rating-error` : undefined}
            className="flex items-center gap-1"
          >
            {[1, 2, 3, 4, 5].map((star) => (
              <label key={star} className="cursor-pointer p-0.5">
                <input
                  type="radio"
                  name="rating"
                  value={star}
                  checked={rating === star}
                  onChange={() => setRating(star)}
                  className="peer sr-only"
                  aria-label={t('starLabel', {
                    count: star,
                    formatted: fmt.number(star),
                  })}
                />
                <Star
                  aria-hidden="true"
                  className={
                    star <= rating
                      ? 'size-6 fill-copper text-copper transition-colors'
                      : 'size-6 text-muted-foreground/40 transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring'
                  }
                  strokeWidth={1.6}
                />
              </label>
            ))}
          </div>
          {fieldError('rating') ? (
            <p id={`${fieldId}-rating-error`} className="text-xs text-destructive">
              {fieldError('rating')}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`${fieldId}-title`}>{t('titleLabel')}</Label>
          <Input
            id={`${fieldId}-title`}
            name="title"
            defaultValue={initial?.title ?? ''}
            placeholder={t('titlePlaceholder')}
            maxLength={140}
            aria-invalid={fieldError('title') ? true : undefined}
            aria-describedby={fieldError('title') ? `${fieldId}-title-error` : undefined}
          />
          {fieldError('title') ? (
            <p id={`${fieldId}-title-error`} className="text-xs text-destructive">
              {fieldError('title')}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`${fieldId}-body`}>{t('body')}</Label>
          <Textarea
            id={`${fieldId}-body`}
            name="body"
            defaultValue={initial?.body ?? ''}
            placeholder={t('bodyPlaceholder')}
            rows={5}
            maxLength={2000}
            required
            aria-invalid={fieldError('body') ? true : undefined}
            aria-describedby={fieldError('body') ? `${fieldId}-body-error` : undefined}
          />
          {fieldError('body') ? (
            <p id={`${fieldId}-body-error`} className="text-xs text-destructive">
              {fieldError('body')}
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
          {initial ? t('update') : t('save')}
        </Button>
      </form>

      {showDelete && initial?.id ? (
        <DeleteReviewButton reviewId={initial.id} onDeleted={() => onDeletedRef.current?.()} />
      ) : null}
    </div>
  );
}

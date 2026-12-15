'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { ListPlus, LoaderCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { initialActionResult } from '@/lib/action-result';
import { createListAction } from '@/lib/lists/actions';

export function CreateListDialog() {
  const t = useTranslations('Lists');
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(createListAction, initialActionResult);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === 'success') {
      toast.success(t('toast.created'));
      formRef.current?.reset();
      window.setTimeout(() => setOpen(false), 0);
    }
  }, [state, t]);

  const fieldError = (key: 'name' | 'description') =>
    state.status === 'error' && state.fields?.[key] ? t(state.fields[key]) : undefined;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" size="sm">
          <ListPlus aria-hidden="true" />
          {t('create')}
        </Button>
      </DialogTrigger>
      <DialogContent closeLabel={t('dialog.close')}>
        <DialogHeader>
          <DialogTitle>{t('createTitle')}</DialogTitle>
          <DialogDescription>{t('createDescription')}</DialogDescription>
        </DialogHeader>

        <form ref={formRef} action={formAction} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="list-name">{t('name')}</Label>
            <Input
              id="list-name"
              name="name"
              placeholder={t('namePlaceholder')}
              maxLength={80}
              required
              aria-invalid={fieldError('name') ? true : undefined}
            />
            {fieldError('name') ? (
              <p className="text-xs text-destructive">{fieldError('name')}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="list-description">
              {t('description')}{' '}
              <span className="font-normal text-muted-foreground">({t('optional')})</span>
            </Label>
            <Textarea
              id="list-description"
              name="description"
              placeholder={t('descriptionPlaceholder')}
              rows={3}
              maxLength={500}
              aria-invalid={fieldError('description') ? true : undefined}
            />
            {fieldError('description') ? (
              <p className="text-xs text-destructive">{fieldError('description')}</p>
            ) : null}
          </div>

          {state.status === 'error' && !state.fields ? (
            <p role="alert" className="text-xs text-destructive">
              {t(state.code ?? 'errors.invalidInput')}
            </p>
          ) : null}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              {t('cancel')}
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? (
                <LoaderCircle aria-hidden="true" className="animate-spin" />
              ) : (
                <ListPlus aria-hidden="true" />
              )}
              {t('create')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

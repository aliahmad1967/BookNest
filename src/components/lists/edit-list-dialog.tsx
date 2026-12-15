'use client';

import { useActionState, useEffect, useState } from 'react';
import { LoaderCircle, Save } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { initialActionResult } from '@/lib/action-result';
import { updateListAction } from '@/lib/lists/actions';

export function EditListDialog({
  listId,
  name,
  description,
}: {
  listId: string;
  name: string;
  description: string | null;
}) {
  const t = useTranslations('Lists');
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(updateListAction, initialActionResult);

  useEffect(() => {
    if (state.status === 'success') {
      toast.success(t('toast.updated'));
      window.setTimeout(() => setOpen(false), 0);
    }
  }, [state, t]);

  const fieldError = (key: 'name' | 'description') =>
    state.status === 'error' && state.fields?.[key] ? t(state.fields[key]) : undefined;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" size="sm" variant="outline">
          {t('edit')}
        </Button>
      </DialogTrigger>
      <DialogContent closeLabel={t('dialog.close')}>
        <DialogHeader>
          <DialogTitle>{t('editTitle')}</DialogTitle>
        </DialogHeader>

        <form action={formAction} className="space-y-3">
          <input type="hidden" name="listId" value={listId} />

          <div className="space-y-1.5">
            <Label htmlFor="edit-list-name">{t('name')}</Label>
            <Input
              id="edit-list-name"
              name="name"
              defaultValue={name}
              maxLength={80}
              required
              aria-invalid={fieldError('name') ? true : undefined}
            />
            {fieldError('name') ? (
              <p className="text-xs text-destructive">{fieldError('name')}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edit-list-description">{t('description')}</Label>
            <Textarea
              id="edit-list-description"
              name="description"
              defaultValue={description ?? ''}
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
                <Save aria-hidden="true" />
              )}
              {t('save')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

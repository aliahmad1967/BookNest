'use client';

import { useState, useTransition } from 'react';
import { LoaderCircle, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';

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
import { removeGoalAction } from '@/lib/goals/actions';

export function RemoveGoalButton({ year }: { year: number }) {
  const t = useTranslations('Goals');
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);

  function remove() {
    startTransition(async () => {
      const result = await removeGoalAction(year);
      if (result.status === 'error') {
        toast.error(t(result.code));
        return;
      }

      setOpen(false);
      toast.success(t('toast.removed'));
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" size="sm" variant="ghost" className="text-muted-foreground">
          <Trash2 aria-hidden="true" />
          {t('remove')}
        </Button>
      </DialogTrigger>
      <DialogContent closeLabel={t('dialog.close')}>
        <DialogHeader>
          <DialogTitle>{t('dialog.removeTitle')}</DialogTitle>
          <DialogDescription>{t('dialog.removeDescription', { year })}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setOpen(false)}>
            {t('dialog.cancel')}
          </Button>
          <Button type="button" variant="destructive" onClick={remove} disabled={pending}>
            {pending ? <LoaderCircle aria-hidden="true" className="animate-spin" /> : null}
            {t('remove')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

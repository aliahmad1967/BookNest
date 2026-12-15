'use client';

import { useState, useTransition } from 'react';
import { LoaderCircle, Trash2 } from 'lucide-react';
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
import { useRouter } from '@/i18n/navigation';
import { deleteListAction } from '@/lib/lists/actions';

export function DeleteListButton({
  listId,
  redirectTo,
  withLabel = true,
}: {
  listId: string;
  redirectTo?: string;
  withLabel?: boolean;
}) {
  const t = useTranslations('Lists');
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function remove() {
    startTransition(async () => {
      const result = await deleteListAction(listId);
      if (result.status === 'error') {
        toast.error(t(result.code));
        return;
      }

      setOpen(false);
      toast.success(t('toast.deleted'));
      if (redirectTo) router.push(redirectTo);
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          aria-label={t('delete')}
          className="text-muted-foreground hover:text-destructive"
        >
          <Trash2 aria-hidden="true" />
          {withLabel ? t('delete') : null}
        </Button>
      </DialogTrigger>
      <DialogContent closeLabel={t('dialog.close')}>
        <DialogHeader>
          <DialogTitle>{t('dialog.deleteTitle')}</DialogTitle>
          <DialogDescription>{t('dialog.deleteDescription')}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setOpen(false)}>
            {t('dialog.cancel')}
          </Button>
          <Button type="button" variant="destructive" onClick={remove} disabled={pending}>
            {pending ? <LoaderCircle aria-hidden="true" className="animate-spin" /> : null}
            {t('delete')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

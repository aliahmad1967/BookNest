'use client';

import { useState, useTransition } from 'react';
import { ChevronDown, ChevronUp, LoaderCircle, Trash2 } from 'lucide-react';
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
import { moveListItemAction, removeListItemAction } from '@/lib/lists/actions';

export function ListItemActions({
  itemId,
  title,
  isFirst,
  isLast,
}: {
  itemId: string;
  title: string;
  isFirst: boolean;
  isLast: boolean;
}) {
  const t = useTranslations('Lists');
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function move(direction: 'up' | 'down') {
    startTransition(async () => {
      const result = await moveListItemAction(itemId, direction);
      if (result.status === 'error') toast.error(t(result.code));
    });
  }

  function remove() {
    startTransition(async () => {
      const result = await removeListItemAction(itemId);
      if (result.status === 'error') {
        toast.error(t(result.code));
        return;
      }

      setOpen(false);
      toast.success(t('toast.itemRemoved'));
    });
  }

  return (
    <div className="flex items-center gap-0.5">
      <Button
        type="button"
        size="icon-sm"
        variant="ghost"
        onClick={() => move('up')}
        disabled={pending || isFirst}
        aria-label={t('moveUp')}
        className="text-muted-foreground"
      >
        <ChevronUp aria-hidden="true" />
      </Button>
      <Button
        type="button"
        size="icon-sm"
        variant="ghost"
        onClick={() => move('down')}
        disabled={pending || isLast}
        aria-label={t('moveDown')}
        className="text-muted-foreground"
      >
        <ChevronDown aria-hidden="true" />
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            aria-label={t('removeItem')}
            className="text-muted-foreground hover:text-destructive"
          >
            <Trash2 aria-hidden="true" />
          </Button>
        </DialogTrigger>
        <DialogContent closeLabel={t('dialog.close')}>
          <DialogHeader>
            <DialogTitle>{t('dialog.removeTitle')}</DialogTitle>
            <DialogDescription>{t('dialog.removeDescription', { title })}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              {t('dialog.cancel')}
            </Button>
            <Button type="button" variant="destructive" onClick={remove} disabled={pending}>
              {pending ? <LoaderCircle aria-hidden="true" className="animate-spin" /> : null}
              {t('removeItem')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

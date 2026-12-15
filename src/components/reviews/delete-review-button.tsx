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
import { deleteReviewAction } from '@/lib/reviews/actions';

export function DeleteReviewButton({
  reviewId,
  onDeleted,
  size = 'sm',
  variant = 'ghost',
  withLabel = true,
}: {
  reviewId: string;
  onDeleted?: () => void;
  size?: 'sm' | 'icon-sm';
  variant?: 'ghost' | 'outline';
  withLabel?: boolean;
}) {
  const t = useTranslations('Reviews');
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function remove() {
    startTransition(async () => {
      const result = await deleteReviewAction(reviewId);
      if (result.status === 'error') {
        toast.error(t(result.code));
        return;
      }

      setOpen(false);
      toast.success(t('toast.deleted'));
      onDeleted?.();
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          size={size}
          variant={variant}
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

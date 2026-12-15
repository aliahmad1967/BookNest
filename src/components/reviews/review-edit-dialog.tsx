'use client';

import { useState } from 'react';
import { Pencil } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { ReviewForm, type ReviewInitial } from '@/components/reviews/review-form';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import type { NumeralPreference } from '@/lib/preferences/options';

export function ReviewEditDialog({
  bookId,
  initial,
  bookTitle,
  numerals,
}: {
  bookId: string;
  initial: ReviewInitial;
  bookTitle: string;
  numerals?: NumeralPreference | null;
}) {
  const t = useTranslations('Reviews');
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" size="sm" variant="outline">
          <Pencil aria-hidden="true" />
          {t('edit')}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-xl" closeLabel={t('dialog.close')}>
        <DialogHeader>
          <DialogTitle>{t('editTitle')}</DialogTitle>
          <DialogDescription>{bookTitle}</DialogDescription>
        </DialogHeader>
        <ReviewForm
          bookId={bookId}
          initial={initial}
          showDelete
          onSaved={() => setOpen(false)}
          onDeleted={() => setOpen(false)}
          numerals={numerals}
        />
      </DialogContent>
    </Dialog>
  );
}

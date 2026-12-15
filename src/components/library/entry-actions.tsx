'use client';

import { useState, useTransition } from 'react';
import { Heart, LoaderCircle, Trash2 } from 'lucide-react';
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
import {
  removeEntryAction,
  toggleFavoriteAction,
  updateEntryStatusAction,
} from '@/lib/library/actions';
import { LIBRARY_STATUSES, type LibraryStatus } from '@/lib/library/status';

export function EntryActions({
  entryId,
  status,
  favorite,
}: {
  entryId: string;
  status: LibraryStatus;
  favorite: boolean;
}) {
  const t = useTranslations('Library');
  const [pending, startTransition] = useTransition();
  const [currentStatus, setCurrentStatus] = useState<LibraryStatus>(status);
  const [isFavorite, setIsFavorite] = useState(favorite);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function changeStatus(next: LibraryStatus) {
    const previous = currentStatus;
    setCurrentStatus(next);
    setError(null);

    startTransition(async () => {
      const result = await updateEntryStatusAction({ entryId, status: next });
      if (result.status === 'error') {
        setCurrentStatus(previous);
        setError(t(result.code));
        toast.error(t(result.code));
      }
    });
  }

  function toggleFavorite() {
    const previous = isFavorite;
    setIsFavorite(!previous);
    setError(null);

    startTransition(async () => {
      const result = await toggleFavoriteAction(entryId);
      if (result.status === 'error') {
        setIsFavorite(previous);
        setError(t(result.code));
        toast.error(t(result.code));
      }
    });
  }

  function remove() {
    setError(null);

    startTransition(async () => {
      const result = await removeEntryAction(entryId);
      if (result.status === 'error') {
        setError(t(result.code));
        toast.error(t(result.code));
        return;
      }

      setOpen(false);
      toast.success(t('toast.removed'));
    });
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-1.5">
        <label className="sr-only" htmlFor={`status-${entryId}`}>
          {t('shelf')}
        </label>
        <select
          id={`status-${entryId}`}
          value={currentStatus}
          onChange={(event) => changeStatus(event.target.value as LibraryStatus)}
          disabled={pending}
          className="h-8 rounded-md border border-input bg-transparent px-2 text-xs shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-60 dark:bg-input/30"
        >
          {LIBRARY_STATUSES.map((option) => (
            <option key={option} value={option}>
              {t(`status.${option}`)}
            </option>
          ))}
        </select>

        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          onClick={toggleFavorite}
          disabled={pending}
          aria-pressed={isFavorite}
          aria-label={isFavorite ? t('unfavorite') : t('favorite')}
          className={isFavorite ? 'text-copper' : 'text-muted-foreground'}
        >
          <Heart aria-hidden="true" className={isFavorite ? 'fill-current' : undefined} />
        </Button>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              aria-label={t('remove')}
              className="text-muted-foreground hover:text-destructive"
            >
              <Trash2 aria-hidden="true" />
            </Button>
          </DialogTrigger>
          <DialogContent closeLabel={t('dialog.close')}>
            <DialogHeader>
              <DialogTitle>{t('dialog.removeTitle')}</DialogTitle>
              <DialogDescription>{t('dialog.removeDescription')}</DialogDescription>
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
      </div>

      {error ? (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

'use client';

import { useActionState, useEffect, useRef, useTransition } from 'react';
import { ImagePlus, LoaderCircle, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { BookCover } from '@/components/books/book-cover';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { initialActionResult } from '@/lib/action-result';
import { removeBookCoverAction, uploadBookCoverAction } from '@/lib/catalog/cover-actions';

export function BookCoverUploader({
  bookId,
  slug,
  title,
  author,
  coverPath,
}: {
  bookId: string;
  slug: string;
  title: string;
  author: string;
  coverPath: string | null;
}) {
  const t = useTranslations('BookDetail.cover');
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState(uploadBookCoverAction, initialActionResult);
  const [removePending, startRemove] = useTransition();

  useEffect(() => {
    if (state.status === 'success') {
      toast.success(t('saved'));
      formRef.current?.reset();
    }
    if (state.status === 'error') toast.error(t(state.code ?? 'errors.coverSaveFailed'));
  }, [state, t]);

  function remove() {
    startRemove(async () => {
      const result = await removeBookCoverAction(bookId);
      if (result.status === 'error') {
        toast.error(t(result.code));
        return;
      }
      toast.success(t('removed'));
    });
  }

  return (
    <Card className="gap-0 py-0 shadow-none">
      <CardHeader className="px-5 pt-5">
        <CardTitle className="font-display text-base">{t('title')}</CardTitle>
        <p className="text-xs text-muted-foreground">{t('description')}</p>
      </CardHeader>
      <CardContent className="px-5 pt-3 pb-5">
        <div className="flex flex-wrap items-start gap-4">
          <div className="w-24 shrink-0">
            <BookCover slug={slug} title={title} author={author} coverPath={coverPath} />
          </div>
          <div className="min-w-0 flex-1 space-y-2">
            <form ref={formRef} action={formAction} className="flex flex-wrap items-center gap-2">
              <input type="hidden" name="bookId" value={bookId} />
              <Input
                type="file"
                name="cover"
                accept="image/png,image/jpeg,image/webp,image/gif"
                required
                aria-label={t('title')}
                className="max-w-64 cursor-pointer file:cursor-pointer"
              />
              <Button type="submit" size="sm" variant="outline" disabled={pending}>
                {pending ? (
                  <LoaderCircle aria-hidden="true" className="animate-spin" />
                ) : (
                  <ImagePlus aria-hidden="true" />
                )}
                {t('upload')}
              </Button>
            </form>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs text-muted-foreground">{t('hint')}</p>
              {coverPath ? (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={remove}
                  disabled={removePending}
                  className="text-muted-foreground hover:text-destructive"
                >
                  {removePending ? (
                    <LoaderCircle aria-hidden="true" className="animate-spin" />
                  ) : (
                    <Trash2 aria-hidden="true" />
                  )}
                  {t('remove')}
                </Button>
              ) : null}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

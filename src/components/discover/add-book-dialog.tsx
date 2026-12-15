'use client';

import { useActionState, useEffect, useRef, useState, useTransition } from 'react';
import { BookPlus, LoaderCircle } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { useRouter } from '@/i18n/navigation';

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
import { uploadBookCoverAction } from '@/lib/catalog/cover-actions';
import { createBookAction, type CreateBookActionResult } from '@/lib/catalog/actions';
import type { LocalisedCategory } from '@/lib/catalog/presentation';

const selectClassName =
  'h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30';

export function AddBookDialog({ categories }: { categories: LocalisedCategory[] }) {
  const t = useTranslations('Discover.manual');
  const tCover = useTranslations('BookDetail.cover');
  const locale = useLocale();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState<CreateBookActionResult, FormData>(
    createBookAction,
    initialActionResult,
  );
  const formRef = useRef<HTMLFormElement>(null);
  const coverRef = useRef<HTMLInputElement>(null);
  const handled = useRef<string | null>(null);
  const [uploadingCover, startUpload] = useTransition();

  useEffect(() => {
    if (state.status === 'success' && state.slug && state.id && handled.current !== state.slug) {
      handled.current = state.slug;
      const bookId = state.id;
      const slug = state.slug;
      const file = coverRef.current?.files?.[0];

      const finish = () => {
        toast.success(t('success'));
        formRef.current?.reset();
        window.setTimeout(() => {
          setOpen(false);
          router.push(`/discover/${slug}`);
        }, 0);
      };

      if (file && file.size > 0) {
        startUpload(async () => {
          const fd = new FormData();
          fd.set('bookId', bookId);
          fd.set('cover', file);
          const result = await uploadBookCoverAction(initialActionResult, fd);
          if (result.status === 'error') {
            toast.error(tCover(result.code ?? 'errors.coverSaveFailed'));
          }
          finish();
        });
      } else {
        finish();
      }
    }
  }, [state, t, tCover, router]);

  const fieldError = (key: string) =>
    state.status === 'error' && state.fields?.[key] ? t(state.fields[key]) : undefined;

  const busy = pending || uploadingCover;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" size="sm">
          <BookPlus aria-hidden="true" />
          {t('open')}
        </Button>
      </DialogTrigger>
      <DialogContent closeLabel={t('cancel')} className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{t('title')}</DialogTitle>
          <DialogDescription>{t('description')}</DialogDescription>
        </DialogHeader>

        <form ref={formRef} action={formAction} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field id="titleAr" label={t('fields.titleAr')} error={fieldError('titleAr')} required>
              <Input
                id="titleAr"
                name="titleAr"
                required
                maxLength={180}
                dir="auto"
                aria-invalid={!!fieldError('titleAr')}
              />
            </Field>
            <Field
              id="titleEn"
              label={`${t('fields.titleEn')} (${t('fields.optional')})`}
              error={fieldError('titleEn')}
            >
              <Input
                id="titleEn"
                name="titleEn"
                maxLength={180}
                dir="auto"
                aria-invalid={!!fieldError('titleEn')}
              />
            </Field>
            <Field
              id="authorAr"
              label={t('fields.authorAr')}
              error={fieldError('authorAr')}
              required
            >
              <Input
                id="authorAr"
                name="authorAr"
                required
                maxLength={120}
                dir="auto"
                aria-invalid={!!fieldError('authorAr')}
              />
            </Field>
            <Field
              id="authorEn"
              label={`${t('fields.authorEn')} (${t('fields.optional')})`}
              error={fieldError('authorEn')}
            >
              <Input
                id="authorEn"
                name="authorEn"
                maxLength={120}
                dir="auto"
                aria-invalid={!!fieldError('authorEn')}
              />
            </Field>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Field
              id="language"
              label={t('fields.language')}
              error={fieldError('language')}
              required
            >
              <select
                id="language"
                name="language"
                defaultValue={locale === 'en' ? 'en' : 'ar'}
                className={selectClassName}
                aria-invalid={!!fieldError('language')}
              >
                <option value="ar">{locale === 'ar' ? 'العربية' : 'Arabic'}</option>
                <option value="en">{locale === 'ar' ? 'الإنجليزية' : 'English'}</option>
              </select>
            </Field>
            <Field
              id="categorySlug"
              label={t('fields.category')}
              error={fieldError('categorySlug')}
              required
            >
              <select
                id="categorySlug"
                name="categorySlug"
                defaultValue=""
                required
                className={selectClassName}
                aria-invalid={!!fieldError('categorySlug')}
              >
                <option value="">{t('fields.categoryPlaceholder')}</option>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field
              id="pageCount"
              label={`${t('fields.pageCount')} (${t('fields.optional')})`}
              error={fieldError('pageCount')}
            >
              <Input
                id="pageCount"
                name="pageCount"
                type="number"
                min={1}
                max={20000}
                inputMode="numeric"
                aria-invalid={!!fieldError('pageCount')}
              />
            </Field>
            <Field
              id="publishedYear"
              label={`${t('fields.publishedYear')} (${t('fields.optional')})`}
              error={fieldError('publishedYear')}
            >
              <Input
                id="publishedYear"
                name="publishedYear"
                type="number"
                min={1}
                max={new Date().getFullYear() + 1}
                inputMode="numeric"
                aria-invalid={!!fieldError('publishedYear')}
              />
            </Field>
            <Field
              id="publisher"
              label={`${t('fields.publisher')} (${t('fields.optional')})`}
              error={fieldError('publisher')}
            >
              <Input
                id="publisher"
                name="publisher"
                maxLength={160}
                dir="auto"
                aria-invalid={!!fieldError('publisher')}
              />
            </Field>
            <Field
              id="isbn"
              label={`${t('fields.isbn')} (${t('fields.optional')})`}
              error={fieldError('isbn')}
            >
              <Input
                id="isbn"
                name="isbn"
                maxLength={32}
                dir="ltr"
                aria-invalid={!!fieldError('isbn')}
              />
            </Field>
          </div>

          <Field id="cover" label={t('fields.cover')}>
            <Input
              ref={coverRef}
              id="cover"
              name="cover"
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="cursor-pointer file:cursor-pointer"
            />
            <p className="text-xs text-muted-foreground">{tCover('hint')}</p>
          </Field>

          <Field
            id="descriptionAr"
            label={`${t('fields.descriptionAr')} (${t('fields.optional')})`}
            error={fieldError('descriptionAr')}
          >
            <Textarea
              id="descriptionAr"
              name="descriptionAr"
              rows={3}
              maxLength={4000}
              dir="auto"
              aria-invalid={!!fieldError('descriptionAr')}
            />
          </Field>
          <Field
            id="descriptionEn"
            label={`${t('fields.descriptionEn')} (${t('fields.optional')})`}
            error={fieldError('descriptionEn')}
          >
            <Textarea
              id="descriptionEn"
              name="descriptionEn"
              rows={3}
              maxLength={4000}
              dir="auto"
              aria-invalid={!!fieldError('descriptionEn')}
            />
          </Field>

          {state.status === 'error' && !state.fields ? (
            <p role="alert" className="text-xs text-destructive">
              {t(state.code ?? 'errors.invalidInput')}
            </p>
          ) : null}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={busy}>
              {t('cancel')}
            </Button>
            <Button type="submit" disabled={busy}>
              {busy ? (
                <LoaderCircle aria-hidden="true" className="animate-spin" />
              ) : (
                <BookPlus aria-hidden="true" />
              )}
              {busy ? t('saving') : t('submit')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Field({
  id,
  label,
  error,
  required,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>
        {label}
        {required ? <span className="text-destructive"> *</span> : null}
      </Label>
      {children}
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}

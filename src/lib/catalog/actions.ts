'use server';

import { requireUser } from '@/lib/auth/dal';
import { initialActionResult, toFieldErrors, type ActionResult } from '@/lib/action-result';
import { revalidateReadingData } from '@/lib/revalidation';
import { createBookSchema } from './schemas';
import { createBook } from './service';

function field(formData: FormData, key: string): string | undefined {
  const value = formData.get(key);
  return typeof value === 'string' ? value : undefined;
}

export type CreateBookActionResult = ActionResult & { id?: string; slug?: string };

export async function createBookAction(
  _previous: CreateBookActionResult = initialActionResult,
  formData: FormData,
): Promise<CreateBookActionResult> {
  await requireUser();
  const parsed = createBookSchema.safeParse({
    titleAr: field(formData, 'titleAr'),
    titleEn: field(formData, 'titleEn'),
    authorAr: field(formData, 'authorAr'),
    authorEn: field(formData, 'authorEn'),
    descriptionAr: field(formData, 'descriptionAr'),
    descriptionEn: field(formData, 'descriptionEn'),
    language: field(formData, 'language'),
    pageCount: field(formData, 'pageCount'),
    publishedYear: field(formData, 'publishedYear'),
    publisher: field(formData, 'publisher'),
    isbn: field(formData, 'isbn'),
    categorySlug: field(formData, 'categorySlug'),
  });

  if (!parsed.success) {
    return { status: 'error', code: 'errors.invalidInput', fields: toFieldErrors(parsed.error) };
  }

  const result = await createBook(parsed.data);
  if (!result.ok) return { status: 'error', code: result.code, fields: result.fields };

  revalidateReadingData();
  return { status: 'success', id: result.id, slug: result.slug };
}

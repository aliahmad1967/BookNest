import { z } from 'zod';

const optionalText = (max: number, error: string) =>
  z.preprocess((value) => {
    if (typeof value !== 'string') return value ?? undefined;
    const trimmed = value.trim();
    return trimmed === '' ? undefined : trimmed;
  }, z.string().trim().max(max, { error }).optional());

const currentYear = new Date().getFullYear() + 1;

export const createBookSchema = z.object({
  titleAr: z
    .string({ error: 'errors.titleRequired' })
    .trim()
    .min(1, { error: 'errors.titleRequired' })
    .max(180, { error: 'errors.titleLength' }),
  titleEn: optionalText(180, 'errors.titleLength'),
  authorAr: z
    .string({ error: 'errors.authorRequired' })
    .trim()
    .min(1, { error: 'errors.authorRequired' })
    .max(120, { error: 'errors.authorLength' }),
  authorEn: optionalText(120, 'errors.authorLength'),
  descriptionAr: optionalText(4000, 'errors.descriptionLength'),
  descriptionEn: optionalText(4000, 'errors.descriptionLength'),
  language: z.enum(['ar', 'en'], { error: 'errors.invalidLanguage' }),
  pageCount: z.preprocess(
    (value) => {
      if (typeof value !== 'string') return value ?? undefined;
      const trimmed = value.trim();
      return trimmed === '' ? undefined : trimmed;
    },
    z.coerce
      .number({ error: 'errors.invalidPageCount' })
      .int({ error: 'errors.invalidPageCount' })
      .min(1, { error: 'errors.invalidPageCount' })
      .max(20000, { error: 'errors.invalidPageCount' })
      .optional(),
  ),
  publishedYear: z.preprocess(
    (value) => {
      if (typeof value !== 'string') return value ?? undefined;
      const trimmed = value.trim();
      return trimmed === '' ? undefined : trimmed;
    },
    z.coerce
      .number({ error: 'errors.invalidYear' })
      .int({ error: 'errors.invalidYear' })
      .min(1, { error: 'errors.invalidYear' })
      .max(currentYear, { error: 'errors.invalidYear' })
      .optional(),
  ),
  publisher: optionalText(160, 'errors.publisherLength'),
  isbn: optionalText(32, 'errors.isbnLength'),
  categorySlug: z
    .string({ error: 'errors.categoryRequired' })
    .trim()
    .min(1, { error: 'errors.categoryRequired' }),
});

export type CreateBookInput = z.infer<typeof createBookSchema>;

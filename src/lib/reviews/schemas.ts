import { z } from 'zod';

/**
 * Review input. `title` is optional and may arrive as an empty string from the
 * form, so it is normalised to `undefined` before the length check.
 */
function optionalText(max: number, error: string) {
  return z.preprocess((value) => {
    if (typeof value !== 'string') return value ?? undefined;
    return value.trim() === '' ? undefined : value;
  }, z.string().trim().max(max, { error }).optional());
}

export const reviewSchema = z.object({
  bookId: z
    .string({ error: 'errors.bookRequired' })
    .trim()
    .min(1, { error: 'errors.bookRequired' }),
  rating: z.coerce
    .number({ error: 'errors.ratingRange' })
    .int({ error: 'errors.ratingRange' })
    .min(1, { error: 'errors.ratingRange' })
    .max(5, { error: 'errors.ratingRange' }),
  title: optionalText(140, 'errors.titleLength'),
  body: z
    .string()
    .trim()
    .min(1, { error: 'errors.bodyRequired' })
    .max(2000, { error: 'errors.bodyLength' }),
});

export const reviewIdSchema = z.object({
  reviewId: z
    .string({ error: 'errors.reviewRequired' })
    .trim()
    .min(1, { error: 'errors.reviewRequired' }),
});

export type ReviewInput = z.infer<typeof reviewSchema>;

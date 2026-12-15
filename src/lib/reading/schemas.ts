import { z } from 'zod';

/**
 * Reading sessions are entered as calendar dates in the reader's local time.
 * Parsing them at noon avoids timezone shifts around midnight.
 */
export function parseSessionDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day, 12, 0, 0, 0);

  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null;
  }

  return date;
}

export function isFutureDate(date: Date, now: Date = new Date()): boolean {
  const endOfToday = new Date(now);
  endOfToday.setHours(23, 59, 59, 999);
  return date.getTime() > endOfToday.getTime();
}

function optionalNumber(schema: z.ZodType<number>) {
  return z.preprocess(
    (value) => (value === '' || value === null || value === undefined ? undefined : value),
    schema.optional(),
  );
}

function optionalText(max: number) {
  return z.preprocess(
    (value) => (value === '' || value === null || value === undefined ? undefined : value),
    z.string().trim().max(max, { error: 'errors.noteLength' }).optional(),
  );
}

const dateField = z
  .string()
  .trim()
  .min(1, { error: 'errors.dateRequired' })
  .refine((value) => parseSessionDate(value) !== null, { error: 'errors.dateInvalid' })
  .refine(
    (value) => {
      const date = parseSessionDate(value);
      return date === null || !isFutureDate(date);
    },
    { error: 'errors.dateFuture' },
  );

export const readingSessionSchema = z.object({
  entryId: z.string().trim().min(1, { error: 'errors.entryRequired' }),
  pagesRead: z.coerce
    .number({ error: 'errors.pagesRange' })
    .int({ error: 'errors.pagesRange' })
    .min(1, { error: 'errors.pagesRange' })
    .max(5000, { error: 'errors.pagesRange' }),
  minutes: optionalNumber(
    z.coerce
      .number({ error: 'errors.minutesRange' })
      .int({ error: 'errors.minutesRange' })
      .min(0, { error: 'errors.minutesRange' })
      .max(1440, { error: 'errors.minutesRange' }),
  ),
  date: dateField,
  note: optionalText(500),
});

export const readingProgressSchema = z.object({
  entryId: z.string().trim().min(1, { error: 'errors.entryRequired' }),
  currentPage: z.coerce
    .number({ error: 'errors.pageRange' })
    .int({ error: 'errors.pageRange' })
    .min(0, { error: 'errors.pageRange' })
    .max(100_000, { error: 'errors.pageRange' }),
});

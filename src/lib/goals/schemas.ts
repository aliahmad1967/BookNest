import { z } from 'zod';

/** A yearly target has to stay sane; one book is the floor, 1000 the ceiling. */
export const goalTargetSchema = z.object({
  year: z.coerce
    .number({ error: 'errors.yearInvalid' })
    .int({ error: 'errors.yearInvalid' })
    .min(2000, { error: 'errors.yearInvalid' })
    .max(2100, { error: 'errors.yearInvalid' }),
  target: z.coerce
    .number({ error: 'errors.targetRange' })
    .int({ error: 'errors.targetRange' })
    .min(1, { error: 'errors.targetRange' })
    .max(1000, { error: 'errors.targetRange' }),
});

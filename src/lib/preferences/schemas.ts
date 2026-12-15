import { z } from 'zod';

import { CALENDAR_PREFERENCES, NUMERAL_PREFERENCES } from './options';

export const updatePreferencesSchema = z.object({
  calendar: z.enum(CALENDAR_PREFERENCES, { error: 'validation.calendarInvalid' }),
  numerals: z.enum(NUMERAL_PREFERENCES, { error: 'validation.numeralsInvalid' }),
});

export type UpdatePreferencesInput = z.infer<typeof updatePreferencesSchema>;

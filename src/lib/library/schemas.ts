import { z } from 'zod';

import { LIBRARY_STATUSES } from './status';

export const addToLibrarySchema = z.object({
  bookId: z.string().trim().min(1, { error: 'errors.bookRequired' }),
  status: z.enum(LIBRARY_STATUSES, { error: 'errors.invalidStatus' }).default('wantToRead'),
});

export const updateLibraryStatusSchema = z.object({
  entryId: z.string().trim().min(1, { error: 'errors.entryRequired' }),
  status: z.enum(LIBRARY_STATUSES, { error: 'errors.invalidStatus' }),
});

export const libraryEntryIdSchema = z.object({
  entryId: z.string().trim().min(1, { error: 'errors.entryRequired' }),
});

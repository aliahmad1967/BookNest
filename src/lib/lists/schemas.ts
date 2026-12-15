import { z } from 'zod';

const name = z
  .string({ error: 'errors.nameRequired' })
  .trim()
  .min(1, { error: 'errors.nameRequired' })
  .max(80, { error: 'errors.nameLength' });

function optionalText(max: number, error: string) {
  return z.preprocess((value) => {
    if (typeof value !== 'string') return value ?? undefined;
    return value.trim() === '' ? undefined : value;
  }, z.string().trim().max(max, { error }).optional());
}

const description = optionalText(500, 'errors.descriptionLength');
const note = optionalText(300, 'errors.noteLength');

export const createListSchema = z.object({
  name,
  description,
});

export const updateListSchema = z.object({
  listId: z
    .string({ error: 'errors.listRequired' })
    .trim()
    .min(1, { error: 'errors.listRequired' }),
  name,
  description,
});

export const listIdSchema = z.object({
  listId: z
    .string({ error: 'errors.listRequired' })
    .trim()
    .min(1, { error: 'errors.listRequired' }),
});

export const addListItemSchema = z.object({
  listId: z
    .string({ error: 'errors.listRequired' })
    .trim()
    .min(1, { error: 'errors.listRequired' }),
  bookId: z
    .string({ error: 'errors.bookRequired' })
    .trim()
    .min(1, { error: 'errors.bookRequired' }),
  note,
});

export const listItemIdSchema = z.object({
  itemId: z
    .string({ error: 'errors.itemRequired' })
    .trim()
    .min(1, { error: 'errors.itemRequired' }),
});

export const moveListItemSchema = z.object({
  itemId: z
    .string({ error: 'errors.itemRequired' })
    .trim()
    .min(1, { error: 'errors.itemRequired' }),
  direction: z.enum(['up', 'down'], { error: 'errors.invalidDirection' }),
});

export type CreateListInput = z.infer<typeof createListSchema>;
export type UpdateListInput = z.infer<typeof updateListSchema>;
export type AddListItemInput = z.infer<typeof addListItemSchema>;
export type MoveDirection = z.infer<typeof moveListItemSchema>['direction'];

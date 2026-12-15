import { join } from 'node:path';

import { afterEach, describe, expect, it, vi } from 'vitest';

import { backupFileName, databaseFilePath, safetyBackupFileName } from '@/lib/backup/paths';
import {
  addListItemSchema,
  createListSchema,
  moveListItemSchema,
  updateListSchema,
} from '@/lib/lists/schemas';
import { changePasswordSchema, updateProfileSchema } from '@/lib/profile/schemas';
import { reviewSchema } from '@/lib/reviews/schemas';

function firstError(result: { success: boolean; error?: { issues: { message: string }[] } }) {
  return result.error?.issues[0]?.message;
}

describe('review schema', () => {
  const valid = {
    bookId: 'book-1',
    rating: '4',
    title: '  عنوان  ',
    body: '  مراجعة قصيرة  ',
  };

  it('coerces the rating and trims the text', () => {
    const parsed = reviewSchema.safeParse(valid);

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.rating).toBe(4);
      expect(parsed.data.title).toBe('عنوان');
      expect(parsed.data.body).toBe('مراجعة قصيرة');
    }
  });

  it('treats an empty title as missing', () => {
    const parsed = reviewSchema.safeParse({ ...valid, title: '   ' });

    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.title).toBeUndefined();
  });

  it('rejects out-of-range and fractional ratings', () => {
    for (const rating of ['0', '6', '3.5', 'abc']) {
      const parsed = reviewSchema.safeParse({ ...valid, rating });
      expect(parsed.success).toBe(false);
      expect(firstError(parsed)).toBe('errors.ratingRange');
    }
  });

  it('requires a book and review body and limits their length', () => {
    expect(firstError(reviewSchema.safeParse({ ...valid, bookId: '' }))).toBe(
      'errors.bookRequired',
    );
    expect(firstError(reviewSchema.safeParse({ ...valid, body: '   ' }))).toBe(
      'errors.bodyRequired',
    );
    expect(firstError(reviewSchema.safeParse({ ...valid, body: 'x'.repeat(2001) }))).toBe(
      'errors.bodyLength',
    );
    expect(firstError(reviewSchema.safeParse({ ...valid, title: 'x'.repeat(141) }))).toBe(
      'errors.titleLength',
    );
  });
});

describe('reading list schemas', () => {
  it('trims the list name and turns empty descriptions into missing', () => {
    const parsed = createListSchema.safeParse({ name: '  قراءات الصيف  ', description: '' });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.name).toBe('قراءات الصيف');
      expect(parsed.data.description).toBeUndefined();
    }
  });

  it('rejects blank and oversized names', () => {
    expect(firstError(createListSchema.safeParse({ name: '   ' }))).toBe('errors.nameRequired');
    expect(firstError(createListSchema.safeParse({ name: 'x'.repeat(81) }))).toBe(
      'errors.nameLength',
    );
  });

  it('requires identifiers when updating, adding, and moving', () => {
    expect(firstError(updateListSchema.safeParse({ name: 'قائمة' }))).toBe('errors.listRequired');
    expect(firstError(addListItemSchema.safeParse({ listId: 'l1', bookId: '' }))).toBe(
      'errors.bookRequired',
    );
    expect(firstError(moveListItemSchema.safeParse({ itemId: 'i1', direction: 'left' }))).toBe(
      'errors.invalidDirection',
    );
  });

  it('limits descriptions and notes', () => {
    expect(
      firstError(createListSchema.safeParse({ name: 'قائمة', description: 'x'.repeat(501) })),
    ).toBe('errors.descriptionLength');
    expect(
      firstError(
        addListItemSchema.safeParse({ listId: 'l1', bookId: 'b1', note: 'x'.repeat(301) }),
      ),
    ).toBe('errors.noteLength');
  });
});

describe('profile schemas', () => {
  it('trims the name and clears an empty bio', () => {
    const parsed = updateProfileSchema.safeParse({ name: '  قارئ  ', bio: '  ' });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.name).toBe('قارئ');
      expect(parsed.data.bio).toBeUndefined();
    }
  });

  it('rejects names outside 2–80 characters and long bios', () => {
    expect(firstError(updateProfileSchema.safeParse({ name: 'ق' }))).toBe('validation.nameLength');
    expect(firstError(updateProfileSchema.safeParse({ name: 'x'.repeat(81) }))).toBe(
      'validation.nameLength',
    );
    expect(firstError(updateProfileSchema.safeParse({ name: 'قارئ', bio: 'x'.repeat(501) }))).toBe(
      'validation.bioLength',
    );
  });

  it('accepts a strong password change', () => {
    const parsed = changePasswordSchema.safeParse({
      currentPassword: 'OldPass123',
      newPassword: 'NewPass456',
      confirmPassword: 'NewPass456',
    });

    expect(parsed.success).toBe(true);
  });

  it('rejects mismatched and reused passwords', () => {
    expect(
      firstError(
        changePasswordSchema.safeParse({
          currentPassword: 'OldPass123',
          newPassword: 'NewPass456',
          confirmPassword: 'Different456',
        }),
      ),
    ).toBe('validation.passwordMismatch');

    expect(
      firstError(
        changePasswordSchema.safeParse({
          currentPassword: 'SamePass123',
          newPassword: 'SamePass123',
          confirmPassword: 'SamePass123',
        }),
      ),
    ).toBe('validation.passwordUnchanged');
  });

  it('rejects short, weak, and over-long passwords', () => {
    const base = { currentPassword: 'OldPass123' };

    expect(
      firstError(
        changePasswordSchema.safeParse({
          ...base,
          newPassword: 'short1',
          confirmPassword: 'short1',
        }),
      ),
    ).toBe('validation.passwordLength');

    expect(
      firstError(
        changePasswordSchema.safeParse({
          ...base,
          newPassword: 'abcdefgh',
          confirmPassword: 'abcdefgh',
        }),
      ),
    ).toBe('validation.passwordWeak');

    const long = 'a1'.repeat(40);
    expect(
      firstError(
        changePasswordSchema.safeParse({
          ...base,
          newPassword: long,
          confirmPassword: long,
        }),
      ),
    ).toBe('validation.passwordLength');
  });
});

describe('backup paths', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('resolves a file: URL relative to the Prisma directory', () => {
    vi.stubEnv('DATABASE_URL', 'file:./custom.db');

    expect(databaseFilePath()).toBe(join(process.cwd(), 'prisma', 'custom.db'));
  });

  it('rejects non-SQLite database URLs', () => {
    vi.stubEnv('DATABASE_URL', 'postgresql://localhost/booknest');

    expect(() => databaseFilePath()).toThrow(/SQLite/);
  });

  it('stamps backup names in local time', () => {
    const date = new Date(2026, 0, 2, 3, 4, 5);

    expect(backupFileName(date)).toBe('booknest-backup-20260102-030405.db');
    expect(safetyBackupFileName(date)).toBe('pre-restore-20260102-030405.db');
  });
});

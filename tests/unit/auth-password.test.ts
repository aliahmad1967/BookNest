import { describe, expect, it } from 'vitest';

import { hashPassword, verifyDummyPassword, verifyPassword } from '@/lib/auth/password';

describe('password hashing', () => {
  it(
    'stores a salted bcrypt hash that verifies the original password',
    async () => {
      const password = 'BookNest!2026';
      const passwordHash = await hashPassword(password);

      expect(passwordHash).not.toContain(password);
      expect(passwordHash).toMatch(/^\$2[aby]\$12\$/);
      await expect(verifyPassword(password, passwordHash)).resolves.toBe(true);
      await expect(verifyPassword(`${password}x`, passwordHash)).resolves.toBe(false);
    },
    // Cost-12 bcrypt is intentionally slow; three operations can exceed the
    // default 5s on a busy machine or shared CI runner.
    20_000,
  );

  it('never verifies against the fixed timing decoy', async () => {
    await expect(verifyDummyPassword('BookNest!2026')).resolves.toBe(false);
  });
});

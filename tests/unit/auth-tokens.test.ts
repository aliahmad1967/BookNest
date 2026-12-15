import { createHash } from 'node:crypto';

import { describe, expect, it } from 'vitest';

import { isAuthPath, SESSION_MAX_TOKEN_LENGTH } from '@/lib/auth/constants';
import { generateSessionToken, hashSessionToken } from '@/lib/auth/tokens';

describe('session tokens', () => {
  it('generates URL-safe tokens within the resolved length limit', () => {
    const tokens = Array.from({ length: 50 }, generateSessionToken);

    for (const token of tokens) {
      expect(token).toMatch(/^[A-Za-z0-9_-]+$/);
      expect(token.length).toBeLessThanOrEqual(SESSION_MAX_TOKEN_LENGTH);
    }

    expect(new Set(tokens).size).toBe(tokens.length);
  });

  it('hashes tokens deterministically with SHA-256', () => {
    const token = generateSessionToken();
    const expected = createHash('sha256').update(token).digest('hex');

    expect(hashSessionToken(token)).toBe(expected);
    expect(hashSessionToken(token)).toHaveLength(64);
    expect(hashSessionToken(`${token}x`)).not.toBe(expected);
  });
});

describe('auth paths', () => {
  it('recognises the public auth routes only', () => {
    expect(isAuthPath('/sign-in')).toBe(true);
    expect(isAuthPath('/sign-up')).toBe(true);
    expect(isAuthPath('/sign-in/help')).toBe(true);
    expect(isAuthPath('/sign-up-extra')).toBe(false);
    expect(isAuthPath('/library')).toBe(false);
    expect(isAuthPath('/')).toBe(false);
  });
});

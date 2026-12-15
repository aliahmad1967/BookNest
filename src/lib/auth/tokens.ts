import { createHash, randomBytes } from 'node:crypto';

/** Opaque, high-entropy session token; only its hash is stored. */
export function generateSessionToken(): string {
  return randomBytes(32).toString('base64url');
}

/**
 * Session tokens are random, so a fast hash is correct here — unlike passwords,
 * they do not need salting or stretching.
 */
export function hashSessionToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

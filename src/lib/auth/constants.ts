/**
 * Shared auth constants. Kept free of server-only imports because the proxy
 * reads the session cookie name on every request.
 */

export const SESSION_COOKIE = 'booknest_session';

/** Sessions last 30 days on this local machine. */
export const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30;
export const SESSION_TTL_SECONDS = SESSION_TTL_MS / 1000;

/** A 32-byte base64url token is 43 characters; anything longer is not ours. */
export const SESSION_MAX_TOKEN_LENGTH = 128;

export const SIGN_IN_ATTEMPT_LIMIT = 5;
export const SIGN_IN_WINDOW_MS = 1000 * 60 * 15;

export const AUTH_PATHS = ['/sign-in', '/sign-up'] as const;

export function isAuthPath(pathname: string): boolean {
  return AUTH_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

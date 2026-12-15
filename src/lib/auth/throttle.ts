import { SIGN_IN_ATTEMPT_LIMIT, SIGN_IN_WINDOW_MS } from './constants';

type ThrottleOptions = {
  limit: number;
  windowMs: number;
  now?: () => number;
};

type Attempt = {
  count: number;
  resetAt: number;
};

export type Throttle = {
  check: (key: string) => { allowed: boolean; retryAfterMs: number };
  fail: (key: string) => void;
  reset: (key: string) => void;
};

/**
 * Small in-memory limiter for sign-in attempts. BookNest is a single local
 * process, so a Map is a proportionate defence against password guessing;
 * nothing is shared over a network.
 */
export function createThrottle({ limit, windowMs, now = Date.now }: ThrottleOptions): Throttle {
  const attempts = new Map<string, Attempt>();

  function prune(time: number) {
    if (attempts.size < 500) return;
    for (const [key, attempt] of attempts) {
      if (attempt.resetAt <= time) attempts.delete(key);
    }
  }

  return {
    check(key) {
      const attempt = attempts.get(key);
      if (!attempt) return { allowed: true, retryAfterMs: 0 };

      const time = now();
      if (attempt.resetAt <= time) {
        attempts.delete(key);
        return { allowed: true, retryAfterMs: 0 };
      }

      if (attempt.count >= limit) {
        return { allowed: false, retryAfterMs: attempt.resetAt - time };
      }

      return { allowed: true, retryAfterMs: 0 };
    },

    fail(key) {
      const time = now();
      const attempt = attempts.get(key);

      if (!attempt || attempt.resetAt <= time) {
        attempts.set(key, { count: 1, resetAt: time + windowMs });
      } else {
        attempt.count += 1;
      }

      prune(time);
    },

    reset(key) {
      attempts.delete(key);
    },
  };
}

export const signInThrottle = createThrottle({
  limit: SIGN_IN_ATTEMPT_LIMIT,
  windowMs: SIGN_IN_WINDOW_MS,
});

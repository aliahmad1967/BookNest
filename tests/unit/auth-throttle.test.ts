import { describe, expect, it } from 'vitest';

import { createThrottle } from '@/lib/auth/throttle';

function setup(limit = 2, windowMs = 1_000) {
  let now = 0;
  const throttle = createThrottle({ limit, windowMs, now: () => now });
  return {
    throttle,
    advance(ms: number) {
      now += ms;
    },
  };
}

describe('sign-in throttle', () => {
  it('blocks after the attempt limit and reports the retry window', () => {
    const { throttle } = setup();

    throttle.fail('reader@booknest.test');
    throttle.fail('reader@booknest.test');

    const decision = throttle.check('reader@booknest.test');
    expect(decision.allowed).toBe(false);
    expect(decision.retryAfterMs).toBe(1_000);
  });

  it('allows attempts again once the window expires', () => {
    const { throttle, advance } = setup();

    throttle.fail('reader@booknest.test');
    throttle.fail('reader@booknest.test');
    expect(throttle.check('reader@booknest.test').allowed).toBe(false);

    advance(1_001);

    expect(throttle.check('reader@booknest.test').allowed).toBe(true);
  });

  it('keeps counters per account and resets after a successful sign-in', () => {
    const { throttle } = setup();

    throttle.fail('first@booknest.test');
    throttle.fail('first@booknest.test');

    expect(throttle.check('first@booknest.test').allowed).toBe(false);
    expect(throttle.check('second@booknest.test').allowed).toBe(true);

    throttle.reset('first@booknest.test');
    expect(throttle.check('first@booknest.test').allowed).toBe(true);
  });
});

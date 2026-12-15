import { describe, expect, it } from 'vitest';

import { completionDate, goalProgress, yearRange } from '@/lib/goals/progress';

describe('goalProgress', () => {
  it('reports remaining books and a rounded percentage', () => {
    const progress = goalProgress(24, 3);

    expect(progress.completed).toBe(3);
    expect(progress.remaining).toBe(21);
    expect(progress.percent).toBe(13);
    expect(progress.ratio).toBeCloseTo(0.125);
    expect(progress.isComplete).toBe(false);
  });

  it('clamps an exceeded goal to 100%', () => {
    const progress = goalProgress(10, 14);

    expect(progress.ratio).toBe(1);
    expect(progress.percent).toBe(100);
    expect(progress.remaining).toBe(0);
    expect(progress.isComplete).toBe(true);
  });

  it('never divides by zero', () => {
    const progress = goalProgress(0, 5);

    expect(progress.target).toBe(1);
    expect(progress.percent).toBe(100);
  });

  it('normalises negative completion counts', () => {
    expect(goalProgress(12, -3).completed).toBe(0);
  });
});

describe('yearRange', () => {
  it('returns a half-open calendar year range', () => {
    const { start, end } = yearRange(2026);

    expect(start.getFullYear()).toBe(2026);
    expect(start.getMonth()).toBe(0);
    expect(end.getFullYear()).toBe(2027);
    expect(end.getMonth()).toBe(0);
  });
});

describe('completionDate', () => {
  it('prefers the finish date', () => {
    const finishedAt = new Date('2026-03-01T12:00:00.000Z');
    expect(completionDate({ finishedAt, updatedAt: new Date() })).toBe(finishedAt);
  });

  it('falls back to the update date for legacy rows', () => {
    const updatedAt = new Date('2026-02-01T12:00:00.000Z');
    expect(completionDate({ finishedAt: null, updatedAt })).toBe(updatedAt);
  });
});

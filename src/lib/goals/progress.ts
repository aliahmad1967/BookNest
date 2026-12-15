/** Pure goal arithmetic so progress is identical in every surface. */

export type GoalProgress = {
  target: number;
  completed: number;
  remaining: number;
  /** Fraction 0–1, clamped so an exceeded goal still reports 100%. */
  ratio: number;
  percent: number;
  isComplete: boolean;
};

export function goalProgress(target: number, completed: number): GoalProgress {
  const safeTarget = Math.max(1, Math.trunc(target));
  const safeCompleted = Math.max(0, Math.trunc(completed));
  const ratio = Math.min(1, safeCompleted / safeTarget);

  return {
    target: safeTarget,
    completed: safeCompleted,
    remaining: Math.max(0, safeTarget - safeCompleted),
    ratio,
    percent: Math.round(ratio * 100),
    isComplete: safeCompleted >= safeTarget,
  };
}

/** Calendar year bounds in the server's local time, as a half-open range. */
export function yearRange(year: number): { start: Date; end: Date } {
  return {
    start: new Date(year, 0, 1, 0, 0, 0, 0),
    end: new Date(year + 1, 0, 1, 0, 0, 0, 0),
  };
}

/** The date a finished book counts toward its goal year. */
export function completionDate(entry: { finishedAt: Date | null; updatedAt: Date }): Date {
  return entry.finishedAt ?? entry.updatedAt;
}

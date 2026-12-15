/**
 * Pure reading-metric maths. Keeping these functions free of Prisma makes the
 * streak and best-month rules easy to unit test and identical on every screen.
 */

export type SessionPoint = {
  date: Date;
  pagesRead: number;
  minutes: number | null;
};

/** Local calendar day as a daylight-saving-safe integer. */
export function localDayNumber(date: Date): number {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);
}

/**
 * Current streak counts back from today, or from yesterday when today has no
 * session yet, so a reader is not punished for opening the app before reading.
 */
export function computeStreak(
  dates: Date[],
  now: Date = new Date(),
): { current: number; longest: number } {
  const days = [...new Set(dates.map(localDayNumber))].sort((a, b) => a - b);

  if (days.length === 0) return { current: 0, longest: 0 };

  let longest = 1;
  let run = 1;

  for (let index = 1; index < days.length; index += 1) {
    run = days[index] === days[index - 1] + 1 ? run + 1 : 1;
    if (run > longest) longest = run;
  }

  const present = new Set(days);
  let cursor = localDayNumber(now);
  if (!present.has(cursor)) cursor -= 1;

  let current = 0;
  while (present.has(cursor)) {
    current += 1;
    cursor -= 1;
  }

  return { current, longest };
}

/** Month with the most pages read, breaking ties in favour of the latest month. */
export function findBestMonth(sessions: SessionPoint[]): { month: Date; pages: number } | null {
  const buckets = new Map<string, { month: Date; pages: number }>();

  for (const session of sessions) {
    if (session.pagesRead <= 0) continue;

    const month = new Date(session.date.getFullYear(), session.date.getMonth(), 1);
    const key = `${month.getFullYear()}-${month.getMonth()}`;
    const bucket = buckets.get(key) ?? { month, pages: 0 };
    bucket.pages += session.pagesRead;
    buckets.set(key, bucket);
  }

  let best: { month: Date; pages: number } | null = null;

  for (const bucket of buckets.values()) {
    if (
      !best ||
      bucket.pages > best.pages ||
      (bucket.pages === best.pages && bucket.month.getTime() > best.month.getTime())
    ) {
      best = bucket;
    }
  }

  return best;
}

export function countUniqueDays(dates: Date[]): number {
  return new Set(dates.map(localDayNumber)).size;
}

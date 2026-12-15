import 'server-only';

import { prisma } from '@/lib/db/prisma';

import { completionDate, goalProgress, type GoalProgress, yearRange } from './progress';

export type GoalRecord = {
  year: number;
  target: number;
  progress: GoalProgress;
};

export type GoalsOverview = {
  currentYear: number;
  current: GoalRecord | null;
  past: GoalRecord[];
  completedThisYear: number;
};

type CompletionRow = { finishedAt: Date | null; updatedAt: Date };

function countCompletions(completions: CompletionRow[], year: number): number {
  const { start, end } = yearRange(year);
  const from = start.getTime();
  const to = end.getTime();

  return completions.filter((entry) => {
    const time = completionDate(entry).getTime();
    return time >= from && time < to;
  }).length;
}

async function loadCompletions(userId: string): Promise<CompletionRow[]> {
  return prisma.libraryEntry.findMany({
    where: { userId, status: 'completed' },
    select: { finishedAt: true, updatedAt: true },
  });
}

export async function getGoalsOverview(
  userId: string,
  now: Date = new Date(),
): Promise<GoalsOverview> {
  const currentYear = now.getFullYear();

  const [goals, completions] = await Promise.all([
    prisma.readingGoal.findMany({
      where: { userId },
      select: { year: true, target: true },
      orderBy: { year: 'desc' },
    }),
    loadCompletions(userId),
  ]);

  const completedThisYear = countCompletions(completions, currentYear);
  const toRecord = (goal: { year: number; target: number }): GoalRecord => ({
    year: goal.year,
    target: goal.target,
    progress: goalProgress(goal.target, countCompletions(completions, goal.year)),
  });

  const currentGoal = goals.find((goal) => goal.year === currentYear);

  return {
    currentYear,
    current: currentGoal ? toRecord(currentGoal) : null,
    past: goals.filter((goal) => goal.year < currentYear).map(toRecord),
    completedThisYear,
  };
}

export async function getGoalForYear(userId: string, year: number): Promise<GoalRecord | null> {
  const goal = await prisma.readingGoal.findUnique({
    where: { userId_year: { userId, year } },
    select: { year: true, target: true },
  });

  if (!goal) return null;

  const completions = await loadCompletions(userId);

  return {
    year: goal.year,
    target: goal.target,
    progress: goalProgress(goal.target, countCompletions(completions, goal.year)),
  };
}

import { CheckIn, Habit } from "../types";
import {
  addDays,
  getWeekKey,
  parseDateKey,
  startOfDay,
  startOfWeek,
  toDateKey,
} from "./date";

const uniqueSortedDates = (dates: string[]): string[] =>
  Array.from(new Set(dates)).sort();

const getCheckInDates = (habit: Habit, checkIns: CheckIn[]): string[] =>
  checkIns
    .filter((checkIn) => checkIn.habitId === habit.id)
    .map((checkIn) => checkIn.date);

export const getDailyStreaks = (
  habit: Habit,
  checkIns: CheckIn[],
  today = new Date()
): { current: number; longest: number } => {
  const dates = uniqueSortedDates(getCheckInDates(habit, checkIns));
  if (dates.length === 0) {
    return { current: 0, longest: 0 };
  }

  const dateSet = new Set(dates);
  let current = 0;
  let cursor = startOfDay(today);
  while (dateSet.has(toDateKey(cursor))) {
    current += 1;
    cursor = addDays(cursor, -1);
  }

  let longest = 0;
  let streak = 0;
  let previous: string | null = null;
  for (const date of dates) {
    if (previous) {
      const previousDate = addDays(startOfDay(parseDateKey(previous)), 1);
      if (toDateKey(previousDate) === date) {
        streak += 1;
      } else {
        streak = 1;
      }
    } else {
      streak = 1;
    }
    longest = Math.max(longest, streak);
    previous = date;
  }

  return { current, longest };
};

export const getWeeklyStreaks = (
  habit: Habit,
  checkIns: CheckIn[],
  today = new Date()
): { current: number; longest: number } => {
  const goal = habit.weeklyGoal ?? 1;
  const counts = new Map<string, number>();
  for (const checkIn of checkIns) {
    if (checkIn.habitId !== habit.id) continue;
    const week = getWeekKey(parseDateKey(checkIn.date));
    counts.set(week, (counts.get(week) ?? 0) + 1);
  }

  const weeks = Array.from(counts.keys()).sort();
  if (weeks.length === 0) {
    return { current: 0, longest: 0 };
  }

  const successfulWeeks = new Set(
    weeks.filter((week) => (counts.get(week) ?? 0) >= goal)
  );

  let current = 0;
  let cursor = startOfWeek(today);
  while (successfulWeeks.has(getWeekKey(cursor))) {
    current += 1;
    cursor = addDays(cursor, -7);
  }

  let longest = 0;
  let streak = 0;
  let previous: string | null = null;
  for (const week of weeks) {
    if (!successfulWeeks.has(week)) {
      streak = 0;
      previous = week;
      continue;
    }
    if (previous) {
      const previousDate = addDays(parseDateKey(previous), 7);
      if (getWeekKey(previousDate) === week) {
        streak += 1;
      } else {
        streak = 1;
      }
    } else {
      streak = 1;
    }
    longest = Math.max(longest, streak);
    previous = week;
  }

  return { current, longest };
};

import { CheckIn, Habit } from "../types";
import { getLastNDays, getWeekRange, parseDateKey, toDateKey } from "./date";
import { getDailyStreaks, getWeeklyStreaks } from "./streaks";

export type HabitStats = {
  currentStreak: number;
  longestStreak: number;
  adherence7: number;
  adherence30: number;
};

const clampPercentage = (value: number): number =>
  Math.max(0, Math.min(100, Math.round(value)));

export const getHabitStats = (
  habit: Habit,
  checkIns: CheckIn[],
  today = new Date()
): HabitStats => {
  const habitCheckIns = checkIns.filter(
    (checkIn) => checkIn.habitId === habit.id
  );
  const streaks =
    habit.type === "daily"
      ? getDailyStreaks(habit, checkIns, today)
      : getWeeklyStreaks(habit, checkIns, today);

  const adherence = (days: number): number => {
    const range = getLastNDays(days, today).map(toDateKey);
    const count = habitCheckIns.filter((checkIn) =>
      range.includes(checkIn.date)
    ).length;
    if (habit.type === "daily") {
      return clampPercentage((count / days) * 100);
    }
    const weeks = getWeekRange(
      parseDateKey(range[0] ?? toDateKey(today)),
      today
    );
    const target = (habit.weeklyGoal ?? 1) * weeks.length;
    return clampPercentage((count / target) * 100);
  };

  return {
    currentStreak: streaks.current,
    longestStreak: streaks.longest,
    adherence7: adherence(7),
    adherence30: adherence(30),
  };
};

export const getOverviewStats = (
  habits: Habit[],
  checkIns: CheckIn[],
  today = new Date()
): {
  totalHabits: number;
  activeHabits: number;
  archivedHabits: number;
  todayCheckIns: number;
  weekCheckIns: number;
} => {
  const todayKey = toDateKey(today);
  const weekKeys = getWeekRange(today, today);
  const weekStart = weekKeys[0] ?? todayKey;
  const weekCheckIns = checkIns.filter((checkIn) => checkIn.date >= weekStart)
    .length;
  return {
    totalHabits: habits.length,
    activeHabits: habits.filter((habit) => !habit.archived).length,
    archivedHabits: habits.filter((habit) => habit.archived).length,
    todayCheckIns: checkIns.filter((checkIn) => checkIn.date === todayKey)
      .length,
    weekCheckIns,
  };
};

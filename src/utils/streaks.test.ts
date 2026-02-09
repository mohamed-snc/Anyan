import { describe, expect, it } from "vitest";
import { Habit, CheckIn } from "../types";
import { getDailyStreaks, getWeeklyStreaks } from "./streaks";

const baseHabit: Habit = {
  id: "habit-1",
  name: "Test",
  type: "daily",
  startDate: "2024-01-01",
  archived: false,
  createdAt: "2024-01-01",
};

const checkIn = (date: string): CheckIn => ({
  id: date,
  habitId: "habit-1",
  date,
  createdAt: date,
});

describe("getDailyStreaks", () => {
  it("calculates current and longest streak", () => {
    const habit = { ...baseHabit, type: "daily" };
    const checkIns = [
      checkIn("2024-02-01"),
      checkIn("2024-02-02"),
      checkIn("2024-02-03"),
      checkIn("2024-02-05"),
    ];
    const streaks = getDailyStreaks(habit, checkIns, new Date("2024-02-05"));
    expect(streaks.current).toBe(1);
    expect(streaks.longest).toBe(3);
  });
});

describe("getWeeklyStreaks", () => {
  it("counts weekly streaks when goal is met", () => {
    const habit: Habit = { ...baseHabit, type: "weekly", weeklyGoal: 2 };
    const checkIns = [
      checkIn("2024-03-04"),
      checkIn("2024-03-05"),
      checkIn("2024-03-11"),
      checkIn("2024-03-12"),
    ];
    const streaks = getWeeklyStreaks(habit, checkIns, new Date("2024-03-12"));
    expect(streaks.current).toBe(2);
    expect(streaks.longest).toBe(2);
  });
});

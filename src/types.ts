export type HabitType = "daily" | "weekly";

export type Habit = {
  id: string;
  name: string;
  type: HabitType;
  weeklyGoal?: number;
  color?: string;
  icon?: string;
  startDate: string;
  archived: boolean;
  createdAt: string;
};

export type CheckIn = {
  id: string;
  habitId: string;
  date: string;
  createdAt: string;
};

export type StoragePayload = {
  habits: Habit[];
  checkIns: CheckIn[];
  updatedAt: string;
};

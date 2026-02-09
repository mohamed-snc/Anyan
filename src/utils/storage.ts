import { CheckIn, Habit, StoragePayload } from "../types";

const STORAGE_KEY = "anyan-habit-tracker";

export const getEmptyPayload = (): StoragePayload => ({
  habits: [],
  checkIns: [],
  updatedAt: new Date().toISOString(),
});

export const loadStorage = (): StoragePayload => {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return getEmptyPayload();
  const parsed = JSON.parse(raw) as StoragePayload;
  if (!parsed.habits || !parsed.checkIns) {
    throw new Error("Invalid storage payload");
  }
  return parsed;
};

export const saveStorage = (payload: StoragePayload): void => {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ ...payload, updatedAt: new Date().toISOString() })
  );
};

export const resetStorage = (): void => {
  localStorage.removeItem(STORAGE_KEY);
};

export const exportStorage = (payload: StoragePayload): string =>
  JSON.stringify(payload, null, 2);

export const importStorage = (json: string): StoragePayload => {
  const parsed = JSON.parse(json) as StoragePayload;
  if (!Array.isArray(parsed.habits) || !Array.isArray(parsed.checkIns)) {
    throw new Error("Invalid import payload");
  }
  const habits = parsed.habits.map((habit) => ({
    ...habit,
    archived: Boolean(habit.archived),
  })) as Habit[];
  const checkIns = parsed.checkIns as CheckIn[];
  return {
    habits,
    checkIns,
    updatedAt: new Date().toISOString(),
  };
};

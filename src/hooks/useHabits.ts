import { useEffect, useMemo, useState } from "react";
import { CheckIn, Habit, HabitType, StoragePayload } from "../types";
import { toDateKey } from "../utils/date";
import {
  exportStorage,
  getEmptyPayload,
  importStorage,
  loadStorage,
  resetStorage,
  saveStorage,
} from "../utils/storage";

const createId = (): string =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

export type HabitFilters = {
  query: string;
  type: HabitType | "all";
  status: "active" | "archived" | "all";
};

export const useHabits = () => {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const payload = loadStorage();
      setHabits(payload.habits);
      setCheckIns(payload.checkIns);
    } catch (error) {
      setStorageError(
        error instanceof Error ? error.message : "Failed to load storage"
      );
      setHabits([]);
      setCheckIns([]);
    }
  }, []);

  useEffect(() => {
    if (storageError) return;
    const payload: StoragePayload = {
      habits,
      checkIns,
      updatedAt: new Date().toISOString(),
    };
    saveStorage(payload);
  }, [habits, checkIns, storageError]);

  const addHabit = (habit: Omit<Habit, "id" | "createdAt" | "archived">) => {
    const newHabit: Habit = {
      ...habit,
      id: createId(),
      createdAt: new Date().toISOString(),
      archived: false,
    };
    setHabits((prev) => [newHabit, ...prev]);
  };

  const updateHabit = (id: string, updates: Partial<Habit>) => {
    setHabits((prev) =>
      prev.map((habit) => (habit.id === id ? { ...habit, ...updates } : habit))
    );
  };

  const archiveHabit = (id: string) => {
    updateHabit(id, { archived: true });
  };

  const restoreHabit = (id: string) => {
    updateHabit(id, { archived: false });
  };

  const deleteHabit = (id: string) => {
    setHabits((prev) => prev.filter((habit) => habit.id !== id));
    setCheckIns((prev) => prev.filter((checkIn) => checkIn.habitId !== id));
  };

  const toggleCheckIn = (habitId: string, date: string) => {
    setCheckIns((prev) => {
      const existing = prev.find(
        (checkIn) => checkIn.habitId === habitId && checkIn.date === date
      );
      if (existing) {
        return prev.filter((checkIn) => checkIn.id !== existing.id);
      }
      return [
        {
          id: createId(),
          habitId,
          date,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ];
    });
  };

  const resetAll = () => {
    resetStorage();
    setHabits([]);
    setCheckIns([]);
    setStorageError(null);
  };

  const exportData = () => exportStorage({ habits, checkIns, updatedAt: "" });

  const importData = (json: string) => {
    const payload = importStorage(json);
    setHabits(payload.habits);
    setCheckIns(payload.checkIns);
    setStorageError(null);
  };

  const todayKey = useMemo(() => toDateKey(new Date()), []);

  return {
    habits,
    checkIns,
    storageError,
    todayKey,
    addHabit,
    updateHabit,
    archiveHabit,
    restoreHabit,
    deleteHabit,
    toggleCheckIn,
    resetAll,
    exportData,
    importData,
  };
};

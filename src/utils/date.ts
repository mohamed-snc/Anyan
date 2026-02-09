export const DATE_FORMAT = "YYYY-MM-DD";

export const toDateKey = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const parseDateKey = (key: string): Date => {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
};

export const startOfDay = (date: Date): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

export const addDays = (date: Date, amount: number): Date => {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
};

export const isSameDay = (a: Date, b: Date): boolean =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

export const startOfWeek = (date: Date): Date => {
  const day = date.getDay();
  const diff = day === 0 ? -6 : 1 - day; // Monday as start
  return startOfDay(addDays(date, diff));
};

export const getWeekKey = (date: Date): string => {
  const weekStart = startOfWeek(date);
  return toDateKey(weekStart);
};

export const getMonthDays = (date: Date): Date[] => {
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const days: Date[] = [];
  for (let d = firstDay; d <= lastDay; d = addDays(d, 1)) {
    days.push(new Date(d));
  }
  return days;
};

export const getLastNDays = (count: number, fromDate = new Date()): Date[] => {
  const end = startOfDay(fromDate);
  const days: Date[] = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    days.push(addDays(end, -i));
  }
  return days;
};

export const getWeekRange = (from: Date, to: Date): string[] => {
  const weeks = new Set<string>();
  let current = startOfWeek(from);
  const end = startOfWeek(to);
  while (current <= end) {
    weeks.add(getWeekKey(current));
    current = addDays(current, 7);
  }
  return Array.from(weeks);
};

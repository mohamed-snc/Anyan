import { CheckIn, Habit } from "../types";
import { getMonthDays, startOfWeek, toDateKey } from "../utils/date";
import { getHabitStats } from "../utils/stats";

const weekdayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

type Props = {
  habit: Habit;
  checkIns: CheckIn[];
  onToggleCheckIn: (date: string) => void;
  onEdit: () => void;
  onArchive: () => void;
  onRestore: () => void;
  onDelete: () => void;
  todayKey: string;
};

export const HabitCard = ({
  habit,
  checkIns,
  onToggleCheckIn,
  onEdit,
  onArchive,
  onRestore,
  onDelete,
  todayKey,
}: Props) => {
  const habitCheckIns = checkIns.filter(
    (checkIn) => checkIn.habitId === habit.id
  );
  const checkInSet = new Set(habitCheckIns.map((checkIn) => checkIn.date));
  const stats = getHabitStats(habit, checkIns);
  const monthDays = getMonthDays(new Date());
  const firstOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const offset = (firstOfMonth.getDay() + 6) % 7;

  return (
    <article className={`habit-card ${habit.archived ? "archived" : ""}`}>
      <header>
        <div className="habit-title">
          <span className="habit-icon" style={{ background: habit.color }}>
            {habit.icon || "✨"}
          </span>
          <div>
            <h3>{habit.name}</h3>
            <p className="habit-meta">
              {habit.type === "daily"
                ? "تتبع يومي"
                : `تتبع أسبوعي • هدف ${habit.weeklyGoal ?? 1}`}
            </p>
          </div>
        </div>
        <div className="habit-actions">
          <button className="ghost" onClick={onEdit}>
            تعديل
          </button>
          {habit.archived ? (
            <button className="ghost" onClick={onRestore}>
              استعادة
            </button>
          ) : (
            <button className="ghost" onClick={onArchive}>
              أرشفة
            </button>
          )}
          <button className="danger" onClick={onDelete}>
            حذف
          </button>
        </div>
      </header>

      {habit.type === "daily" ? (
        <div className="calendar">
          <div className="calendar-grid header">
            {weekdayLabels.map((label) => (
              <span key={label}>{label}</span>
            ))}
          </div>
          <div className="calendar-grid">
            {Array.from({ length: offset }).map((_, index) => (
              <span key={`empty-${index}`} className="empty" />
            ))}
            {monthDays.map((day) => {
              const key = toDateKey(day);
              const checked = checkInSet.has(key);
              const isToday = key === todayKey;
              return (
                <button
                  key={key}
                  type="button"
                  className={`day ${checked ? "checked" : ""} ${
                    isToday ? "today" : ""
                  }`}
                  onClick={() => onToggleCheckIn(key)}
                >
                  {day.getDate()}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="weekly-progress">
          <div>
            <p>إنجازات هذا الأسبوع</p>
            <h4>
              {habitCheckIns.filter(
                (checkIn) => checkIn.date >= toDateKey(startOfWeek(new Date()))
              ).length}
              /{habit.weeklyGoal ?? 1}
            </h4>
          </div>
          <button
            type="button"
            className="primary"
            onClick={() => onToggleCheckIn(todayKey)}
          >
            {checkInSet.has(todayKey) ? "تراجع" : "تم اليوم"}
          </button>
        </div>
      )}

      <div className="habit-stats">
        <div>
          <span>Streak الحالي</span>
          <strong>{stats.currentStreak}</strong>
        </div>
        <div>
          <span>أطول streak</span>
          <strong>{stats.longestStreak}</strong>
        </div>
        <div>
          <span>التزام 7 أيام</span>
          <strong>{stats.adherence7}%</strong>
        </div>
        <div>
          <span>التزام 30 يوم</span>
          <strong>{stats.adherence30}%</strong>
        </div>
      </div>
    </article>
  );
};

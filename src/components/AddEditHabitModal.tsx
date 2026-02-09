import { FormEvent, useEffect, useState } from "react";
import { Habit, HabitType } from "../types";
import { toDateKey } from "../utils/date";

export type HabitDraft = Omit<Habit, "id" | "createdAt" | "archived">;

type Props = {
  open: boolean;
  onClose: () => void;
  onSave: (habit: HabitDraft) => void;
  initial?: Habit;
};

const defaultDraft = (): HabitDraft => ({
  name: "",
  type: "daily",
  weeklyGoal: 3,
  color: "#5B8DEF",
  icon: "✨",
  startDate: toDateKey(new Date()),
});

export const AddEditHabitModal = ({ open, onClose, onSave, initial }: Props) => {
  const [draft, setDraft] = useState<HabitDraft>(defaultDraft());

  useEffect(() => {
    if (initial) {
      setDraft({
        name: initial.name,
        type: initial.type,
        weeklyGoal: initial.weeklyGoal ?? 3,
        color: initial.color ?? "#5B8DEF",
        icon: initial.icon ?? "✨",
        startDate: initial.startDate,
      });
    } else if (open) {
      setDraft(defaultDraft());
    }
  }, [initial, open]);

  if (!open) return null;

  const update = <K extends keyof HabitDraft>(key: K, value: HabitDraft[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!draft.name.trim()) return;
    onSave({
      ...draft,
      name: draft.name.trim(),
      weeklyGoal: draft.type === "weekly" ? draft.weeklyGoal : undefined,
    });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal">
        <div className="modal-header">
          <h2>{initial ? "تعديل العادة" : "عادة جديدة"}</h2>
          <button className="ghost" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        <form onSubmit={handleSubmit} className="modal-body">
          <label>
            اسم العادة *
            <input
              type="text"
              value={draft.name}
              onChange={(event) => update("name", event.target.value)}
              required
            />
          </label>
          <label>
            نوع التتبع
            <select
              value={draft.type}
              onChange={(event) =>
                update("type", event.target.value as HabitType)
              }
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
            </select>
          </label>
          {draft.type === "weekly" && (
            <label>
              هدف الأسبوع (1-7)
              <input
                type="number"
                min={1}
                max={7}
                value={draft.weeklyGoal ?? 3}
                onChange={(event) =>
                  update("weeklyGoal", Number(event.target.value))
                }
              />
            </label>
          )}
          <label>
            اللون
            <input
              type="color"
              value={draft.color ?? "#5B8DEF"}
              onChange={(event) => update("color", event.target.value)}
            />
          </label>
          <label>
            أيقونة (emoji)
            <input
              type="text"
              value={draft.icon ?? "✨"}
              onChange={(event) => update("icon", event.target.value)}
            />
          </label>
          <label>
            تاريخ البدء
            <input
              type="date"
              value={draft.startDate}
              onChange={(event) => update("startDate", event.target.value)}
            />
          </label>
          <div className="modal-actions">
            <button type="button" className="ghost" onClick={onClose}>
              إلغاء
            </button>
            <button type="submit" className="primary">
              {initial ? "حفظ التعديلات" : "إضافة"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

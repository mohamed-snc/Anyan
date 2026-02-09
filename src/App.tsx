import { useMemo, useState } from "react";
import { AddEditHabitModal, HabitDraft } from "./components/AddEditHabitModal";
import { HabitCard } from "./components/HabitCard";
import { StatsDashboard } from "./components/StatsDashboard";
import { useHabits } from "./hooks/useHabits";
import { Habit, HabitType } from "./types";
import "./styles.css";

const filters = [
  { label: "الكل", value: "all" },
  { label: "Daily", value: "daily" },
  { label: "Weekly", value: "weekly" },
] as const;

const statusFilters = [
  { label: "الكل", value: "all" },
  { label: "نشطة", value: "active" },
  { label: "مؤرشفة", value: "archived" },
] as const;

export const App = () => {
  const {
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
  } = useHabits();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Habit | null>(null);
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<
    HabitType | "all"
  >("all");
  const [statusFilter, setStatusFilter] = useState<
    "active" | "archived" | "all"
  >("active");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [importValue, setImportValue] = useState("");

  const filteredHabits = useMemo(() => {
    return habits.filter((habit) => {
      const matchesQuery = habit.name
        .toLowerCase()
        .includes(query.toLowerCase());
      const matchesType =
        typeFilter === "all" ? true : habit.type === typeFilter;
      const matchesStatus =
        statusFilter === "all"
          ? true
          : statusFilter === "active"
            ? !habit.archived
            : habit.archived;
      return matchesQuery && matchesType && matchesStatus;
    });
  }, [habits, query, statusFilter, typeFilter]);

  const handleSave = (draft: HabitDraft) => {
    if (editing) {
      updateHabit(editing.id, draft);
      setEditing(null);
    } else {
      addHabit(draft);
    }
    setModalOpen(false);
  };

  const handleExport = () => {
    const blob = new Blob([exportData()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "habit-tracker-export.json";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    if (!importValue.trim()) return;
    importData(importValue);
    setImportValue("");
  };

  return (
    <div className={`app ${theme}`}>
      <header className="top-bar">
        <div>
          <h1>Anyan Habit Tracker</h1>
          <p>نظام بسيط لتتبع عاداتك اليومية والأسبوعية.</p>
        </div>
        <div className="top-actions">
          <button
            className="ghost"
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
          >
            {theme === "light" ? "Dark" : "Light"} mode
          </button>
          <button className="primary" onClick={() => setModalOpen(true)}>
            + إضافة عادة
          </button>
        </div>
      </header>

      {storageError && (
        <div className="alert">
          <div>
            <strong>تعذر قراءة البيانات المحلية.</strong>
            <p>{storageError}. يمكنك إعادة ضبط التخزين.</p>
          </div>
          <button className="danger" onClick={resetAll}>
            Reset storage
          </button>
        </div>
      )}

      <StatsDashboard habits={habits} checkIns={checkIns} />

      <section className="filters">
        <input
          type="search"
          placeholder="ابحث عن عادة..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <div className="segmented">
          {filters.map((filter) => (
            <button
              key={filter.value}
              className={filter.value === typeFilter ? "active" : ""}
              onClick={() => setTypeFilter(filter.value)}
            >
              {filter.label}
            </button>
          ))}
        </div>
        <div className="segmented">
          {statusFilters.map((filter) => (
            <button
              key={filter.value}
              className={filter.value === statusFilter ? "active" : ""}
              onClick={() => setStatusFilter(filter.value)}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </section>

      <section className="habits">
        {filteredHabits.length === 0 ? (
          <div className="empty-state">
            <h3>لا توجد عادات بعد</h3>
            <p>ابدأ بإضافة عادة جديدة، وستظهر إحصائياتك هنا.</p>
            <button className="primary" onClick={() => setModalOpen(true)}>
              إنشاء أول عادة
            </button>
          </div>
        ) : (
          filteredHabits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              checkIns={checkIns}
              todayKey={todayKey}
              onToggleCheckIn={(date) => toggleCheckIn(habit.id, date)}
              onEdit={() => {
                setEditing(habit);
                setModalOpen(true);
              }}
              onArchive={() => archiveHabit(habit.id)}
              onRestore={() => restoreHabit(habit.id)}
              onDelete={() => {
                if (
                  window.confirm(
                    "هل أنت متأكد من حذف العادة؟ سيتم حذف جميع الإنجازات المرتبطة بها."
                  )
                ) {
                  deleteHabit(habit.id);
                }
              }}
            />
          ))
        )}
      </section>

      <section className="data-tools">
        <div>
          <h3>تصدير البيانات</h3>
          <button className="ghost" onClick={handleExport}>
            Export JSON
          </button>
        </div>
        <div>
          <h3>استيراد البيانات</h3>
          <textarea
            placeholder="ألصق JSON هنا"
            value={importValue}
            onChange={(event) => setImportValue(event.target.value)}
          />
          <button className="ghost" onClick={handleImport}>
            Import JSON
          </button>
        </div>
      </section>

      <AddEditHabitModal
        open={modalOpen}
        initial={editing ?? undefined}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        onSave={handleSave}
      />
    </div>
  );
};

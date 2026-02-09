import { CheckIn, Habit } from "../types";
import { getOverviewStats } from "../utils/stats";

export const StatsDashboard = ({
  habits,
  checkIns,
}: {
  habits: Habit[];
  checkIns: CheckIn[];
}) => {
  const overview = getOverviewStats(habits, checkIns);

  return (
    <section className="stats-dashboard">
      <h2>لوحة الإحصائيات</h2>
      <div className="stats-grid">
        <div className="stat-card">
          <span>إجمالي العادات</span>
          <strong>{overview.totalHabits}</strong>
        </div>
        <div className="stat-card">
          <span>نشطة</span>
          <strong>{overview.activeHabits}</strong>
        </div>
        <div className="stat-card">
          <span>مؤرشفة</span>
          <strong>{overview.archivedHabits}</strong>
        </div>
        <div className="stat-card">
          <span>إنجازات اليوم</span>
          <strong>{overview.todayCheckIns}</strong>
        </div>
        <div className="stat-card">
          <span>إنجازات هذا الأسبوع</span>
          <strong>{overview.weekCheckIns}</strong>
        </div>
      </div>
    </section>
  );
};

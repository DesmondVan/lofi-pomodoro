import React from "react";
import { Flame, Clock, CheckCircle2, CalendarDays } from "lucide-react";
import { DailyRecord } from "../types";
import { calculateStreak, getLast7DaysKeys, getTodayKey } from "../utils/storage";

interface StatsViewProps {
  history: Record<string, DailyRecord>;
  dailyGoal: number;
}

export const StatsView: React.FC<StatsViewProps> = ({ history, dailyGoal }) => {
  const todayKey = getTodayKey();
  const todayRec = history[todayKey] ?? { date: todayKey, completedSessions: 0, focusMinutes: 0 };
  const streak = calculateStreak(history);
  const last7 = getLast7DaysKeys();

  const weekData = last7.map((d) => ({
    ...d,
    sessions: history[d.key]?.completedSessions ?? 0,
    minutes: history[d.key]?.focusMinutes ?? 0,
  }));

  const weekTotalSessions = weekData.reduce((acc, d) => acc + d.sessions, 0);
  const maxSessions = Math.max(dailyGoal, ...weekData.map((d) => d.sessions), 4);

  const formatMinutes = (mins: number) => {
    if (mins < 60) return `${mins}p`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m > 0 ? `${h}g ${m}p` : `${h}g`;
  };

  return (
    <>
      <div className="stats-grid">
        <div className="stat-box">
          <div style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--accent-focus)" }}>
            <CheckCircle2 size={14} />
            <span className="card-label">Hôm nay</span>
          </div>
          <div className="stat-value">
            {todayRec.completedSessions}
            <span style={{ fontSize: 13, color: "var(--text-muted)", fontWeight: 500 }}>/{dailyGoal}</span>
          </div>
          <div className="stat-sub">Phiên hoàn thành</div>
        </div>

        <div className="stat-box">
          <div style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--accent-long)" }}>
            <Flame size={14} />
            <span className="card-label">Chuỗi ngày</span>
          </div>
          <div className="stat-value">
            {streak} <span style={{ fontSize: 13, color: "var(--text-muted)", fontWeight: 500 }}>ngày</span>
          </div>
          <div className="stat-sub">{streak > 0 ? "Giữ vững phong độ!" : "Bắt đầu hôm nay nhé"}</div>
        </div>

        <div className="stat-box">
          <div style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--accent-short)" }}>
            <Clock size={14} />
            <span className="card-label">Thời gian hôm nay</span>
          </div>
          <div className="stat-value">{formatMinutes(todayRec.focusMinutes)}</div>
          <div className="stat-sub">Tổng tập trung</div>
        </div>

        <div className="stat-box">
          <div style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--text-latte)" }}>
            <CalendarDays size={14} />
            <span className="card-label">7 ngày qua</span>
          </div>
          <div className="stat-value">{weekTotalSessions}</div>
          <div className="stat-sub">Tổng số phiên</div>
        </div>
      </div>

      <div className="lofi-card">
        <div className="card-label-row">
          <span className="card-label">Biểu đồ 7 ngày gần nhất</span>
          <span style={{ fontSize: 11, color: "var(--text-muted)" }}>Đơn vị: phiên</span>
        </div>

        <div className="chart-bars">
          {weekData.map((d) => {
            const pct = d.sessions > 0 ? Math.max(10, Math.round((d.sessions / maxSessions) * 100)) : 0;
            return (
              <div key={d.key} className="chart-col" title={`${d.key}: ${d.sessions} phiên (${d.minutes} phút)`}>
                <span className="chart-val">{d.sessions > 0 ? d.sessions : ""}</span>
                <div className="chart-bar-bg">
                  <div
                    className={`chart-bar-fill ${d.sessions === 0 ? "empty" : ""}`}
                    style={{
                      height: `${pct}%`,
                      background: d.isToday ? "var(--accent-focus)" : "rgba(217, 119, 87, 0.55)",
                    }}
                  />
                </div>
                <span className={`chart-day ${d.isToday ? "today" : ""}`}>{d.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
};

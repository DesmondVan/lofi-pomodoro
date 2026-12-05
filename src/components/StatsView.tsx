import React from "react";
import { Flame, Clock, CheckCircle2, CalendarDays } from "lucide-react";
import { DailyRecord } from "../types";
import { Translations } from "../utils/i18n";
import { calculateStreak, getLast7DaysKeys, getTodayKey } from "../utils/storage";

interface StatsViewProps {
  t: Translations;
  history: Record<string, DailyRecord>;
  dailyGoal: number;
}

export const StatsView: React.FC<StatsViewProps> = ({ t, history, dailyGoal }) => {
  const todayKey = getTodayKey();
  const todayRec = history[todayKey] ?? { date: todayKey, completedSessions: 0, focusMinutes: 0 };
  const streak = calculateStreak(history);
  const last7 = getLast7DaysKeys(t.weekdays);

  const weekData = last7.map((d) => ({
    ...d,
    sessions: history[d.key]?.completedSessions ?? 0,
    minutes: history[d.key]?.focusMinutes ?? 0,
  }));

  const weekTotalSessions = weekData.reduce((acc, d) => acc + d.sessions, 0);
  const maxSessions = Math.max(dailyGoal, ...weekData.map((d) => d.sessions), 4);

  const formatMinutes = (mins: number) => {
    if (mins < 60) return `${mins}${t.stats.minShort}`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m > 0 ? `${h}${t.stats.hourShort} ${m}${t.stats.minShort}` : `${h}${t.stats.hourShort}`;
  };

  return (
    <>
      <div className="stats-grid">
        <div className="stat-box">
          <div style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--accent-focus)" }}>
            <CheckCircle2 size={14} />
            <span className="card-label">{t.stats.today}</span>
          </div>
          <div className="stat-value">
            {todayRec.completedSessions}
            <span style={{ fontSize: 13, color: "var(--text-muted)", fontWeight: 500 }}>/{dailyGoal}</span>
          </div>
          <div className="stat-sub">{t.stats.sessionsDone}</div>
        </div>

        <div className="stat-box">
          <div style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--accent-long)" }}>
            <Flame size={14} />
            <span className="card-label">{t.stats.streak}</span>
          </div>
          <div className="stat-value">
            {streak}{" "}
            <span style={{ fontSize: 13, color: "var(--text-muted)", fontWeight: 500 }}>
              {t.stats.daysUnit}
            </span>
          </div>
          <div className="stat-sub">{streak > 0 ? t.stats.keepItUp : t.stats.startToday}</div>
        </div>

        <div className="stat-box">
          <div style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--accent-short)" }}>
            <Clock size={14} />
            <span className="card-label">{t.stats.todayTime}</span>
          </div>
          <div className="stat-value">{formatMinutes(todayRec.focusMinutes)}</div>
          <div className="stat-sub">{t.stats.totalFocus}</div>
        </div>

        <div className="stat-box">
          <div style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--text-latte)" }}>
            <CalendarDays size={14} />
            <span className="card-label">{t.stats.last7Days}</span>
          </div>
          <div className="stat-value">{weekTotalSessions}</div>
          <div className="stat-sub">{t.stats.totalSessions}</div>
        </div>
      </div>

      <div className="lofi-card">
        <div className="card-label-row">
          <span className="card-label">{t.stats.chartTitle}</span>
          <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{t.stats.chartUnit}</span>
        </div>

        <div className="chart-bars">
          {weekData.map((d) => {
            const pct = d.sessions > 0 ? Math.max(10, Math.round((d.sessions / maxSessions) * 100)) : 0;
            return (
              <div key={d.key} className="chart-col" title={t.stats.dayTooltip(d.key, d.sessions, d.minutes)}>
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

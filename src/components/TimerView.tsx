import React from "react";
import { Pause, Play, RotateCcw, SkipForward } from "lucide-react";
import { Phase, TaskItem, TimerPreset } from "../types";
import { Translations } from "../utils/i18n";

interface TimerViewProps {
  t: Translations;
  phase: Phase;
  timeDisplay: string;
  progress: number;
  isRunning: boolean;
  cycleCount: number;
  activePreset: TimerPreset;
  presets: TimerPreset[];
  pinnedTask: TaskItem | null;
  todaySessions: number;
  dailyGoal: number;
  onSelectPhase: (phase: Phase) => void;
  onToggleRun: () => void;
  onReset: () => void;
  onSkip: () => void;
  onSelectPreset: (presetId: string) => void;
  onGoToGoals: () => void;
}

export const TimerView: React.FC<TimerViewProps> = ({
  t,
  phase,
  timeDisplay,
  progress,
  isRunning,
  cycleCount,
  activePreset,
  presets,
  pinnedTask,
  todaySessions,
  dailyGoal,
  onSelectPhase,
  onToggleRun,
  onReset,
  onSkip,
  onSelectPreset,
  onGoToGoals,
}) => {
  const radius = 78;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - Math.max(0, Math.min(1, progress)));
  const dailyPct = Math.min(100, dailyGoal > 0 ? (todaySessions / dailyGoal) * 100 : 0);

  return (
    <>
      <div className="phase-switcher">
        <button
          className={`phase-btn ${phase === "focus" ? "active" : ""}`}
          onClick={() => onSelectPhase("focus")}
        >
          {t.phases.focus}
        </button>
        <button
          className={`phase-btn ${phase === "shortBreak" ? "active" : ""}`}
          onClick={() => onSelectPhase("shortBreak")}
        >
          {t.phases.shortBreak}
        </button>
        <button
          className={`phase-btn ${phase === "longBreak" ? "active" : ""}`}
          onClick={() => onSelectPhase("longBreak")}
        >
          {t.phases.longBreak}
        </button>
      </div>

      <div className="timer-ring-wrap">
        <svg className="timer-svg" viewBox="0 0 176 176">
          <circle className="timer-ring-bg" cx="88" cy="88" r={radius} />
          <circle
            className="timer-ring-progress"
            cx="88"
            cy="88"
            r={radius}
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
          />
        </svg>

        <div className="timer-center">
          <span className="timer-digits">{timeDisplay}</span>
          <div className="timer-cycle-dots" title={t.timer.cycleTooltip}>
            {Array.from({ length: activePreset.longBreakInterval }).map((_, idx) => (
              <span
                key={idx}
                className={`cycle-dot ${idx < (cycleCount % activePreset.longBreakInterval) ? "done" : ""}`}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="timer-controls">
        <button className="btn-secondary-circle" onClick={onReset} title={t.timer.resetTitle}>
          <RotateCcw size={16} />
        </button>

        <button className="btn-primary-round" onClick={onToggleRun}>
          {isRunning ? (
            <>
              <Pause size={16} fill="currentColor" /> {t.timer.pause}
            </>
          ) : (
            <>
              <Play size={16} fill="currentColor" /> {t.timer.start}
            </>
          )}
        </button>

        <button className="btn-secondary-circle" onClick={onSkip} title={t.timer.skipTitle}>
          <SkipForward size={16} />
        </button>
      </div>

      <div className="lofi-card">
        <div className="card-label-row">
          <span className="card-label">{t.timer.activeGoal}</span>
          <button className="card-link-btn" onClick={onGoToGoals}>
            {t.timer.changeTask}
          </button>
        </div>
        {pinnedTask ? (
          <div className="pinned-task-row">
            <span className="pinned-task-name">{pinnedTask.title}</span>
            <span className="pill-task-badge">
              {pinnedTask.completedPomodoros}/{pinnedTask.estimatedPomodoros} {t.timer.sessionsUnit}
            </span>
          </div>
        ) : (
          <div className="pinned-task-row">
            <span className="pinned-task-name" style={{ color: "var(--text-muted)" }}>
              {t.timer.noTaskSelected}
            </span>
          </div>
        )}

        <div className="card-label-row" style={{ marginTop: 10, marginBottom: 0 }}>
          <span className="card-label">{t.timer.todayProgress}</span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 11.5, color: "var(--text-latte)" }}>
            {todaySessions} / {dailyGoal} {t.timer.sessionsUnit}
          </span>
        </div>
        <div className="daily-bar-track">
          <div className="daily-bar-fill" style={{ width: `${dailyPct}%` }} />
        </div>
      </div>

      <div className="lofi-card">
        <div className="card-label-row">
          <span className="card-label">{t.timer.timePresets}</span>
        </div>
        <div className="preset-chips">
          {presets.map((p) => (
            <button
              key={p.id}
              className={`preset-chip ${p.id === activePreset.id ? "active" : ""}`}
              onClick={() => onSelectPreset(p.id)}
              title={t.timer.presetTooltip(p.focusMinutes, p.shortBreakMinutes)}
            >
              {p.name} ({p.focusMinutes}/{p.shortBreakMinutes})
            </button>
          ))}
        </div>
      </div>
    </>
  );
};

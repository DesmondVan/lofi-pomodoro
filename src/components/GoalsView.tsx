import React, { useState } from "react";
import { Check, Minus, Pin, Plus, Trash2 } from "lucide-react";
import { TaskItem } from "../types";
import { Translations } from "../utils/i18n";

interface GoalsViewProps {
  t: Translations;
  tasks: TaskItem[];
  pinnedTaskId: string | null;
  todaySessions: number;
  dailyGoal: number;
  onChangeDailyGoal: (nextGoal: number) => void;
  onAddTask: (title: string, estimatedPomodoros: number) => void;
  onToggleComplete: (taskId: string) => void;
  onPinTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
}

export const GoalsView: React.FC<GoalsViewProps> = ({
  t,
  tasks,
  pinnedTaskId,
  todaySessions,
  dailyGoal,
  onChangeDailyGoal,
  onAddTask,
  onToggleComplete,
  onPinTask,
  onDeleteTask,
}) => {
  const [title, setTitle] = useState("");
  const [estimate, setEstimate] = useState(2);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onAddTask(trimmed, estimate);
    setTitle("");
    setEstimate(2);
  };

  const dailyPct = Math.min(100, dailyGoal > 0 ? (todaySessions / dailyGoal) * 100 : 0);

  return (
    <>
      <div className="lofi-card">
        <div className="goal-counter-row">
          <div>
            <div className="card-label" style={{ marginBottom: 2 }}>
              {t.goals.todayGoal}
            </div>
            <div style={{ fontSize: 12.5, color: "var(--text-latte)" }}>
              {t.goals.completedPrefix}{" "}
              <strong style={{ color: "var(--text-cream)" }}>{todaySessions}</strong> / {dailyGoal}{" "}
              {t.goals.sessionsLabel}
            </div>
          </div>

          <div className="stepper">
            <button
              className="stepper-btn"
              onClick={() => onChangeDailyGoal(Math.max(1, dailyGoal - 1))}
              title={t.goals.decreaseGoal}
            >
              <Minus size={13} />
            </button>
            <span className="stepper-val">{dailyGoal}</span>
            <button
              className="stepper-btn"
              onClick={() => onChangeDailyGoal(Math.min(30, dailyGoal + 1))}
              title={t.goals.increaseGoal}
            >
              <Plus size={13} />
            </button>
          </div>
        </div>

        <div className="daily-bar-track" style={{ marginTop: 9 }}>
          <div className="daily-bar-fill" style={{ width: `${dailyPct}%` }} />
        </div>
      </div>

      <div className="lofi-card">
        <div className="card-label-row">
          <span className="card-label">{t.goals.addNewTask}</span>
        </div>
        <form className="add-task-form" onSubmit={handleSubmit}>
          <input
            className="lofi-input"
            type="text"
            placeholder={t.goals.taskPlaceholder}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={80}
          />
          <div className="add-task-bottom">
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 11.5, color: "var(--text-latte)" }}>{t.goals.estSessions}</span>
              <div className="stepper">
                <button
                  type="button"
                  className="stepper-btn"
                  onClick={() => setEstimate((n) => Math.max(1, n - 1))}
                >
                  <Minus size={12} />
                </button>
                <span className="stepper-val">{estimate}</span>
                <button
                  type="button"
                  className="stepper-btn"
                  onClick={() => setEstimate((n) => Math.min(20, n + 1))}
                >
                  <Plus size={12} />
                </button>
              </div>
            </div>

            <button className="btn-accent-sm" type="submit" disabled={!title.trim()}>
              <Plus size={14} /> {t.goals.addTaskBtn}
            </button>
          </div>
        </form>
      </div>

      <div className="task-list">
        {tasks.length === 0 ? (
          <div className="empty-state">
            {t.goals.emptyLine1}
            <br />
            {t.goals.emptyLine2}
          </div>
        ) : (
          tasks.map((task) => {
            const isPinned = task.id === pinnedTaskId;
            return (
              <div
                key={task.id}
                className={`task-item ${isPinned ? "pinned" : ""} ${task.completed ? "completed" : ""}`}
              >
                <button
                  className={`task-check ${task.completed ? "checked" : ""}`}
                  onClick={() => onToggleComplete(task.id)}
                  title={task.completed ? t.goals.markUndone : t.goals.markDone}
                >
                  {task.completed && <Check size={12} strokeWidth={3} />}
                </button>

                <div className="task-content" onClick={() => onPinTask(task.id)} title={t.goals.clickToPin}>
                  <div className="task-title">{task.title}</div>
                  <div className="task-meta">
                    {task.completedPomodoros} / {task.estimatedPomodoros} {t.goals.sessionsLabel}
                    {isPinned ? t.goals.pinnedTag : ""}
                  </div>
                </div>

                <div className="task-actions">
                  <button
                    className={`mini-icon-btn ${isPinned ? "active" : ""}`}
                    onClick={() => onPinTask(task.id)}
                    title={isPinned ? t.goals.pinnedTooltip : t.goals.pinTooltip}
                  >
                    <Pin size={14} />
                  </button>
                  <button
                    className="mini-icon-btn danger"
                    onClick={() => onDeleteTask(task.id)}
                    title={t.goals.deleteTask}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </>
  );
};

import React from "react";
import { ChevronDown, Pause, Play } from "lucide-react";
import { Phase, TaskItem } from "../types";
import { startWindowDrag } from "../utils/tauriWindow";

interface CollapsedPillProps {
  timeDisplay: string;
  progress: number; // 0 to 1
  isRunning: boolean;
  phase: Phase;
  pinnedTask: TaskItem | null;
  alertFlash: boolean;
  onToggleRun: () => void;
  onExpand: () => void;
  onDismissAlert: () => void;
}

export const CollapsedPill: React.FC<CollapsedPillProps> = ({
  timeDisplay,
  progress,
  isRunning,
  phase,
  pinnedTask,
  alertFlash,
  onToggleRun,
  onExpand,
  onDismissAlert,
}) => {
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    // Only initiate drag when clicking directly on non-button areas
    const target = e.target as HTMLElement;
    if (target.closest("button")) return;
    onDismissAlert();
    startWindowDrag();
  };

  const fallbackLabel =
    phase === "focus"
      ? "Chưa ghim mục tiêu"
      : phase === "shortBreak"
      ? "Nghỉ ngắn thư giãn"
      : "Nghỉ dài nạp năng lượng";

  return (
    <div
      className={`collapsed-pill ${alertFlash ? "alert-flash" : ""}`}
      onMouseDown={handleMouseDown}
      title="Kéo để di chuyển vị trí widget"
    >
      <div className={`pill-status-dot ${isRunning ? "running" : ""}`} />
      <span className="pill-time">{timeDisplay}</span>
      <div className="pill-divider" />

      <div className="pill-task">
        <span className="pill-task-title">
          {pinnedTask ? pinnedTask.title : fallbackLabel}
        </span>
        {pinnedTask && (
          <span className="pill-task-badge">
            {pinnedTask.completedPomodoros}/{pinnedTask.estimatedPomodoros}
          </span>
        )}
      </div>

      <div className="pill-actions">
        <button
          className="pill-play-btn"
          onClick={() => {
            onDismissAlert();
            onToggleRun();
          }}
          title={isRunning ? "Tạm dừng" : "Bắt đầu"}
        >
          {isRunning ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" style={{ marginLeft: 1.5 }} />}
        </button>

        <button
          className="icon-btn"
          onClick={() => {
            onDismissAlert();
            onExpand();
          }}
          title="Mở rộng bảng điều khiển"
        >
          <ChevronDown size={17} />
        </button>
      </div>

      <div className="pill-progress-track">
        <div
          className="pill-progress-fill"
          style={{ width: `${Math.max(0, Math.min(100, progress * 100))}%` }}
        />
      </div>
    </div>
  );
};

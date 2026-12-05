import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BarChart3,
  ChevronUp,
  Clock,
  Coffee,
  ListTodo,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { AppSettings, CustomTheme, PersistedState, Phase, TimerPreset } from "./types";
import { TRANSLATIONS } from "./utils/i18n";
import { getTodayKey, loadState, saveState } from "./utils/storage";
import { buildCustomThemeVars } from "./utils/themeUtils";
import { playChime } from "./utils/sound";
import {
  closeAppWindow,
  getEffectiveScale,
  resizeWidgetWindow,
  restoreWindowPosition,
  sendDesktopNotification,
  startWindowDrag,
  subscribeWindowMove,
} from "./utils/tauriWindow";
import { CollapsedPill } from "./components/CollapsedPill";
import { TimerView } from "./components/TimerView";
import { GoalsView } from "./components/GoalsView";
import { StatsView } from "./components/StatsView";
import { SettingsView } from "./components/SettingsView";

type TabId = "timer" | "goals" | "stats" | "settings";

function getPhaseDurationSeconds(phase: Phase, preset: TimerPreset): number {
  if (phase === "focus") return preset.focusMinutes * 60;
  if (phase === "shortBreak") return preset.shortBreakMinutes * 60;
  return preset.longBreakMinutes * 60;
}

function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function App() {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [expanded, setExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>("timer");
  const [selectingForTimer, setSelectingForTimer] = useState(false);
  const [previewCustomTheme, setPreviewCustomTheme] = useState<CustomTheme | null>(null);

  const activePreset = useMemo(() => {
    return state.presets.find((p) => p.id === state.settings.activePresetId) ?? state.presets[0];
  }, [state.presets, state.settings.activePresetId]);

  const [phase, setPhase] = useState<Phase>("focus");
  const [secondsLeft, setSecondsLeft] = useState<number>(() =>
    getPhaseDurationSeconds("focus", activePreset)
  );
  const [isRunning, setIsRunning] = useState(false);
  const [cycleCount, setCycleCount] = useState(0);
  const [alertFlash, setAlertFlash] = useState(false);

  // Refs for accurate timer callback without stale closures
  const stateRef = useRef(state);
  stateRef.current = state;
  const activePresetRef = useRef(activePreset);
  activePresetRef.current = activePreset;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const cycleCountRef = useRef(cycleCount);
  cycleCountRef.current = cycleCount;

  // Persist state on change
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Restore saved window position & subscribe to moves
  useEffect(() => {
    restoreWindowPosition(stateRef.current.windowPos);

    let cleanup = () => {};
    subscribeWindowMove((pos) => {
      setState((prev) => ({ ...prev, windowPos: pos }));
    }).then((unlisten) => {
      cleanup = unlisten;
    });

    return () => cleanup();
  }, []);

  // Resize window whenever expanded mode or widgetScale changes
  useEffect(() => {
    resizeWidgetWindow(expanded, state.settings.widgetScale);
  }, [expanded, state.settings.widgetScale]);

  const handleSetExpanded = useCallback((next: boolean) => {
    setExpanded(next);
  }, []);

  const handlePhaseComplete = useCallback((skipped = false) => {
    const curPhase = phaseRef.current;
    const preset = activePresetRef.current;
    const curState = stateRef.current;

    if (!skipped) {
      if (curState.settings.soundEnabled) {
        playChime(curState.settings.chimeSound);
      }
      setAlertFlash(true);
    }

    if (curPhase === "focus") {
      const nextCycle = cycleCountRef.current + 1;
      setCycleCount(nextCycle);

      if (!skipped) {
        const today = getTodayKey();
        setState((prev) => {
          const prevDay = prev.history[today] ?? {
            date: today,
            completedSessions: 0,
            focusMinutes: 0,
          };
          const updatedTasks = prev.tasks.map((t) =>
            t.id === prev.pinnedTaskId
              ? { ...t, completedPomodoros: t.completedPomodoros + 1 }
              : t
          );
          return {
            ...prev,
            tasks: updatedTasks,
            history: {
              ...prev.history,
              [today]: {
                date: today,
                completedSessions: prevDay.completedSessions + 1,
                focusMinutes: prevDay.focusMinutes + preset.focusMinutes,
              },
            },
          };
        });
      }

      const isLong = nextCycle % preset.longBreakInterval === 0;
      const nextPhase: Phase = isLong ? "longBreak" : "shortBreak";
      setPhase(nextPhase);
      setSecondsLeft(getPhaseDurationSeconds(nextPhase, preset));

      if (!skipped) {
        const tr = TRANSLATIONS[curState.settings.language ?? "vi"];
        sendDesktopNotification(
          tr.notifications.focusDoneTitle,
          isLong
            ? tr.notifications.focusDoneLong(preset.longBreakMinutes)
            : tr.notifications.focusDoneShort(preset.shortBreakMinutes)
        );
      }

      setIsRunning(!skipped && curState.settings.autoStartNext);
    } else {
      const nextPhase: Phase = "focus";
      setPhase(nextPhase);
      setSecondsLeft(getPhaseDurationSeconds(nextPhase, preset));

      if (!skipped) {
        const tr = TRANSLATIONS[curState.settings.language ?? "vi"];
        sendDesktopNotification(
          tr.notifications.breakDoneTitle,
          tr.notifications.breakDoneBody(preset.focusMinutes)
        );
      }

      setIsRunning(!skipped && curState.settings.autoStartNext);
    }
  }, []);

  // Countdown tick
  useEffect(() => {
    if (!isRunning) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning]);

  // Trigger phase completion cleanly without killing the active interval
  useEffect(() => {
    if (isRunning && secondsLeft === 0) {
      handlePhaseComplete(false);
    }
  }, [isRunning, secondsLeft, handlePhaseComplete]);

  const totalPhaseSeconds = getPhaseDurationSeconds(phase, activePreset);
  const progress = totalPhaseSeconds > 0 ? 1 - secondsLeft / totalPhaseSeconds : 0;
  const timeDisplay = formatTime(secondsLeft);

  const pinnedTask = useMemo(
    () => state.tasks.find((t) => t.id === state.pinnedTaskId) ?? null,
    [state.tasks, state.pinnedTaskId]
  );

  const todaySessions = state.history[getTodayKey()]?.completedSessions ?? 0;

  const handleSelectPhase = (nextPhase: Phase) => {
    setAlertFlash(false);
    setIsRunning(false);
    setPhase(nextPhase);
    setSecondsLeft(getPhaseDurationSeconds(nextPhase, activePreset));
  };

  const handleReset = () => {
    setAlertFlash(false);
    setIsRunning(false);
    setSecondsLeft(getPhaseDurationSeconds(phase, activePreset));
  };

  const handleSelectPreset = (presetId: string) => {
    const found = state.presets.find((p) => p.id === presetId);
    if (!found) return;
    setAlertFlash(false);
    setIsRunning(false);
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, activePresetId: presetId },
    }));
    setSecondsLeft(getPhaseDurationSeconds(phase, found));
  };

  const handleUpdatePreset = (updated: TimerPreset) => {
    setState((prev) => ({
      ...prev,
      presets: prev.presets.map((p) => (p.id === updated.id ? updated : p)),
    }));
    if (updated.id === activePreset.id && !isRunning) {
      setSecondsLeft(getPhaseDurationSeconds(phase, updated));
    }
  };

  const handleAddPreset = (presetData: Omit<TimerPreset, "id">) => {
    const newPreset: TimerPreset = {
      ...presetData,
      id: `custom-${Date.now()}`,
      isDefault: false,
    };
    setState((prev) => ({
      ...prev,
      presets: [...prev.presets, newPreset],
      settings: { ...prev.settings, activePresetId: newPreset.id },
    }));
    setIsRunning(false);
    setSecondsLeft(getPhaseDurationSeconds(phase, newPreset));
  };

  const handleDeletePreset = (presetId: string) => {
    setState((prev) => {
      const remaining = prev.presets.filter((p) => p.id !== presetId);
      const nextActiveId =
        prev.settings.activePresetId === presetId ? remaining[0].id : prev.settings.activePresetId;
      return {
        ...prev,
        presets: remaining,
        settings: { ...prev.settings, activePresetId: nextActiveId },
      };
    });
  };

  const handleUpdateSettings = (partial: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...partial },
    }));
  };

  const handleAddCustomTheme = (themeData: Omit<CustomTheme, "id">) => {
    const newTheme: CustomTheme = {
      ...themeData,
      id: `custom-theme-${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      customThemes: [...(prev.customThemes ?? []), newTheme],
      settings: { ...prev.settings, theme: newTheme.id },
    }));
  };

  const handleDeleteCustomTheme = (themeId: string) => {
    setState((prev) => {
      const remaining = (prev.customThemes ?? []).filter((ct) => ct.id !== themeId);
      const nextTheme = prev.settings.theme === themeId ? "espresso" : prev.settings.theme;
      return {
        ...prev,
        customThemes: remaining,
        settings: { ...prev.settings, theme: nextTheme },
      };
    });
  };

  const handleAddTask = (title: string, estimatedPomodoros: number) => {
    const newTask = {
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title,
      estimatedPomodoros,
      completedPomodoros: 0,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => {
      const pinnedStillExists = prev.tasks.some(
        (t) => t.id === prev.pinnedTaskId && !t.completed
      );
      return {
        ...prev,
        tasks: [newTask, ...prev.tasks],
        pinnedTaskId: pinnedStillExists ? prev.pinnedTaskId : newTask.id,
      };
    });
  };

  const handleToggleComplete = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t)),
    }));
  };

  const handlePinTask = (taskId: string) => {
    setState((prev) => {
      if (!prev.tasks.some((t) => t.id === taskId)) return prev;
      return {
        ...prev,
        pinnedTaskId: taskId,
      };
    });
    if (selectingForTimer) {
      setSelectingForTimer(false);
      setActiveTab("timer");
    }
  };

  const handleDeleteTask = (taskId: string) => {
    const wasPinned = stateRef.current.pinnedTaskId === taskId;
    setState((prev) => {
      const remaining = prev.tasks.filter((t) => t.id !== taskId);
      const pinnedExists = remaining.some((t) => t.id === prev.pinnedTaskId);
      const nextPinned =
        prev.pinnedTaskId === taskId || !pinnedExists
          ? remaining.find((t) => !t.completed)?.id ?? remaining[0]?.id ?? null
          : prev.pinnedTaskId;
      return {
        ...prev,
        tasks: remaining,
        pinnedTaskId: nextPinned,
      };
    });

    // If the currently running/pinned task was deleted, reset the timer cleanly
    if (wasPinned) {
      setAlertFlash(false);
      setIsRunning(false);
      setPhase("focus");
      setCycleCount(0);
      setSecondsLeft(getPhaseDurationSeconds("focus", activePresetRef.current));
    }
  };

  const t = TRANSLATIONS[state.settings.language ?? "vi"];
  const phaseLabel = t.phases[phase];

  const handleHeaderDrag = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest("button")) return;
    setAlertFlash(false);
    startWindowDrag();
  };

  const effectiveScale = getEffectiveScale(expanded, state.settings.widgetScale);
  const acrylicAlpha = Math.max(0.25, Math.min(0.96, state.settings.acrylicOpacity ?? 0.74));

  const activeCustomTheme = useMemo(() => {
    if (previewCustomTheme) return previewCustomTheme;
    return (state.customThemes ?? []).find((ct) => ct.id === state.settings.theme) ?? null;
  }, [previewCustomTheme, state.customThemes, state.settings.theme]);

  const customThemeStyle = useMemo(
    () => (activeCustomTheme ? buildCustomThemeVars(activeCustomTheme) : {}),
    [activeCustomTheme]
  );

  return (
    <div
      className={`app-shell ${activeCustomTheme ? "" : `theme-${state.settings.theme}`} phase-${phase}`}
      style={{
        ...customThemeStyle,
        zoom: effectiveScale,
        ["--acrylic-alpha" as string]: acrylicAlpha,
      }}
    >
      {!expanded ? (
        <CollapsedPill
          t={t}
          timeDisplay={timeDisplay}
          progress={progress}
          isRunning={isRunning}
          phase={phase}
          pinnedTask={pinnedTask}
          alertFlash={alertFlash}
          onToggleRun={() => setIsRunning((r) => !r)}
          onExpand={() => handleSetExpanded(true)}
          onDismissAlert={() => setAlertFlash(false)}
        />
      ) : (
        <div
          className={`expanded-panel ${alertFlash ? "alert-flash" : ""}`}
          onClick={() => alertFlash && setAlertFlash(false)}
        >
          <div className="panel-header" onMouseDown={handleHeaderDrag} title={t.header.dragTitle}>
            <div className="brand-row">
              <div className="brand-icon">
                <Coffee size={14} />
              </div>
              <span className="brand-title">Lofi Pomodoro</span>
              <span className="phase-chip">{phaseLabel}</span>
            </div>

            <div className="header-actions">
              <button
                className="icon-btn"
                onClick={() => handleUpdateSettings({ soundEnabled: !state.settings.soundEnabled })}
                title={state.settings.soundEnabled ? t.header.mute : t.header.unmute}
              >
                {state.settings.soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
              </button>
              <button
                className="icon-btn"
                onClick={() => handleSetExpanded(false)}
                title={t.header.collapse}
              >
                <ChevronUp size={17} />
              </button>
              <button
                className="icon-btn danger"
                onClick={closeAppWindow}
                title={t.header.close}
              >
                <X size={15} />
              </button>
            </div>
          </div>

          <div className="nav-tabs">
            <button
              className={`nav-tab ${activeTab === "timer" ? "active" : ""}`}
              onClick={() => {
                setSelectingForTimer(false);
                setActiveTab("timer");
              }}
            >
              <Clock size={13} /> {t.tabs.timer}
            </button>
            <button
              className={`nav-tab ${activeTab === "goals" ? "active" : ""}`}
              onClick={() => {
                setSelectingForTimer(false);
                setActiveTab("goals");
              }}
            >
              <ListTodo size={13} /> {t.tabs.goals}
            </button>
            <button
              className={`nav-tab ${activeTab === "stats" ? "active" : ""}`}
              onClick={() => {
                setSelectingForTimer(false);
                setActiveTab("stats");
              }}
            >
              <BarChart3 size={13} /> {t.tabs.stats}
            </button>
            <button
              className={`nav-tab ${activeTab === "settings" ? "active" : ""}`}
              onClick={() => {
                setSelectingForTimer(false);
                setActiveTab("settings");
              }}
            >
              <SlidersHorizontal size={13} /> {t.tabs.settings}
            </button>
          </div>

          <div className="panel-body">
            {activeTab === "timer" && (
              <TimerView
                t={t}
                phase={phase}
                timeDisplay={timeDisplay}
                progress={progress}
                isRunning={isRunning}
                cycleCount={cycleCount}
                activePreset={activePreset}
                presets={state.presets}
                pinnedTask={pinnedTask}
                todaySessions={todaySessions}
                dailyGoal={state.settings.dailyGoal}
                onSelectPhase={handleSelectPhase}
                onToggleRun={() => setIsRunning((r) => !r)}
                onReset={handleReset}
                onSkip={() => handlePhaseComplete(true)}
                onSelectPreset={handleSelectPreset}
                onGoToGoals={() => {
                  setSelectingForTimer(true);
                  setActiveTab("goals");
                }}
              />
            )}

            {activeTab === "goals" && (
              <GoalsView
                t={t}
                tasks={state.tasks}
                pinnedTaskId={state.pinnedTaskId}
                todaySessions={todaySessions}
                dailyGoal={state.settings.dailyGoal}
                onChangeDailyGoal={(dailyGoal) => handleUpdateSettings({ dailyGoal })}
                onAddTask={handleAddTask}
                onToggleComplete={handleToggleComplete}
                onPinTask={handlePinTask}
                onDeleteTask={handleDeleteTask}
              />
            )}

            {activeTab === "stats" && (
              <StatsView t={t} history={state.history} dailyGoal={state.settings.dailyGoal} />
            )}

            {activeTab === "settings" && (
              <SettingsView
                t={t}
                settings={state.settings}
                presets={state.presets}
                activePreset={activePreset}
                customThemes={state.customThemes ?? []}
                onUpdateSettings={handleUpdateSettings}
                onUpdatePreset={handleUpdatePreset}
                onAddPreset={handleAddPreset}
                onDeletePreset={handleDeletePreset}
                onSelectPreset={handleSelectPreset}
                onAddCustomTheme={handleAddCustomTheme}
                onDeleteCustomTheme={handleDeleteCustomTheme}
                onPreviewCustomTheme={setPreviewCustomTheme}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

import { DailyRecord, PersistedState, TimerPreset } from "../types";

const STORAGE_KEY = "lofi_pomodoro_state_v1";

export const DEFAULT_PRESETS: TimerPreset[] = [
  {
    id: "classic-25-5",
    name: "Cổ điển",
    focusMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15,
    longBreakInterval: 4,
    isDefault: true,
  },
  {
    id: "deep-50-10",
    name: "Chuyên sâu",
    focusMinutes: 50,
    shortBreakMinutes: 10,
    longBreakMinutes: 25,
    longBreakInterval: 3,
    isDefault: true,
  },
  {
    id: "ultra-90-20",
    name: "Deep Work",
    focusMinutes: 90,
    shortBreakMinutes: 20,
    longBreakMinutes: 30,
    longBreakInterval: 2,
    isDefault: true,
  },
];

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getLast7DaysKeys(dayNames: string[]): { key: string; label: string; isToday: boolean }[] {
  const result: { key: string; label: string; isToday: boolean }[] = [];
  const today = new Date();

  for (let i = 6; i >= 0; i--) {
    const dt = new Date(today);
    dt.setDate(today.getDate() - i);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, "0");
    const d = String(dt.getDate()).padStart(2, "0");
    result.push({
      key: `${y}-${m}-${d}`,
      label: dayNames[dt.getDay()],
      isToday: i === 0,
    });
  }
  return result;
}

export function calculateStreak(history: Record<string, DailyRecord>): number {
  let streak = 0;
  const cursor = new Date();
  const todayKey = getTodayKey();

  // If today has 0 sessions so far, check starting from yesterday so streak doesn't reset mid-day
  if (!history[todayKey] || history[todayKey].completedSessions === 0) {
    cursor.setDate(cursor.getDate() - 1);
  }

  for (let i = 0; i < 365; i++) {
    const y = cursor.getFullYear();
    const m = String(cursor.getMonth() + 1).padStart(2, "0");
    const d = String(cursor.getDate()).padStart(2, "0");
    const key = `${y}-${m}-${d}`;

    if (history[key] && history[key].completedSessions > 0) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export function getDefaultState(): PersistedState {
  return {
    presets: DEFAULT_PRESETS,
    customThemes: [],
    tasks: [
      {
        id: "sample-task-1",
        title: "Hoàn thành công việc quan trọng nhất",
        estimatedPomodoros: 3,
        completedPomodoros: 0,
        completed: false,
        createdAt: new Date().toISOString(),
      },
    ],
    pinnedTaskId: "sample-task-1",
    history: {},
    settings: {
      activePresetId: DEFAULT_PRESETS[0].id,
      autoStartNext: false,
      soundEnabled: true,
      chimeSound: "wooden",
      dailyGoal: 8,
      theme: "espresso",
      widgetScale: 1,
      language: "vi",
    },
    windowPos: null,
  };
}

export function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const def = getDefaultState();
    const defaultIds = new Set(DEFAULT_PRESETS.map((p) => p.id));
    const customPresets = Array.isArray(parsed.presets)
      ? parsed.presets.filter((p) => !p.isDefault && !defaultIds.has(p.id))
      : [];
    const mergedPresets = [...DEFAULT_PRESETS, ...customPresets];
    const activeId =
      parsed.settings?.activePresetId && mergedPresets.some((p) => p.id === parsed.settings?.activePresetId)
        ? parsed.settings.activePresetId
        : DEFAULT_PRESETS[0].id;

    return {
      presets: mergedPresets,
      customThemes: Array.isArray(parsed.customThemes) ? parsed.customThemes : [],
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : def.tasks,
      pinnedTaskId: parsed.pinnedTaskId ?? null,
      history: parsed.history ?? {},
      settings: {
        ...def.settings,
        ...(parsed.settings ?? {}),
        activePresetId: activeId,
      },
      windowPos: parsed.windowPos ?? null,
    };
  } catch {
    return getDefaultState();
  }
}

export function saveState(state: PersistedState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

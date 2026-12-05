export type Phase = "focus" | "shortBreak" | "longBreak";

export type ChimeSound = "wooden" | "bowl" | "rhodes";

export type BuiltinThemeId = "espresso" | "cream" | "matcha" | "midnight" | "sunset";

export type ThemeId = BuiltinThemeId | (string & {});

export interface CustomTheme {
  id: string;
  name: string;
  bg: string;
  text: string;
  focusAccent: string;
  breakAccent: string;
}

export type Language = "vi" | "en";

export interface TimerPreset {
  id: string;
  name: string;
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  longBreakInterval: number;
  isDefault?: boolean;
}

export interface TaskItem {
  id: string;
  title: string;
  estimatedPomodoros: number;
  completedPomodoros: number;
  completed: boolean;
  createdAt: string;
}

export interface DailyRecord {
  date: string; // YYYY-MM-DD
  completedSessions: number;
  focusMinutes: number;
}

export interface AppSettings {
  activePresetId: string;
  autoStartNext: boolean;
  soundEnabled: boolean;
  chimeSound: ChimeSound;
  dailyGoal: number;
  theme: ThemeId;
  widgetScale: number;
  language: Language;
  acrylicOpacity: number;
}

export interface WindowPos {
  x: number;
  y: number;
}

export interface PersistedState {
  presets: TimerPreset[];
  customThemes: CustomTheme[];
  tasks: TaskItem[];
  pinnedTaskId: string | null;
  history: Record<string, DailyRecord>;
  settings: AppSettings;
  windowPos: WindowPos | null;
}

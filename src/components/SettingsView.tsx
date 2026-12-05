import React, { useState } from "react";
import { Plus, Trash2, Volume2 } from "lucide-react";
import { AppSettings, ChimeSound, Language, ThemeId, TimerPreset } from "../types";
import { Translations } from "../utils/i18n";
import { playChime } from "../utils/sound";

interface SettingsViewProps {
  t: Translations;
  settings: AppSettings;
  presets: TimerPreset[];
  activePreset: TimerPreset;
  onUpdateSettings: (partial: Partial<AppSettings>) => void;
  onUpdatePreset: (preset: TimerPreset) => void;
  onAddPreset: (preset: Omit<TimerPreset, "id">) => void;
  onDeletePreset: (presetId: string) => void;
  onSelectPreset: (presetId: string) => void;
}

const CHIME_IDS: ChimeSound[] = ["wooden", "bowl", "rhodes"];

const THEME_SWATCHES: { id: ThemeId; bg: string; accent: string }[] = [
  { id: "espresso", bg: "#241d1a", accent: "#d97757" },
  { id: "cream", bg: "#f5ede2", accent: "#c85f3e" },
  { id: "matcha", bg: "#1a231d", accent: "#8eb67d" },
  { id: "midnight", bg: "#1a1d2a", accent: "#e08a7a" },
  { id: "sunset", bg: "#271b20", accent: "#ea8e5c" },
];

const SCALE_OPTIONS = [0.8, 0.9, 1, 1.25, 1.5, 2];

const LANGUAGES: { id: Language; label: string }[] = [
  { id: "vi", label: "Tiếng Việt" },
  { id: "en", label: "English" },
];

export const SettingsView: React.FC<SettingsViewProps> = ({
  t,
  settings,
  presets,
  activePreset,
  onUpdateSettings,
  onUpdatePreset,
  onAddPreset,
  onDeletePreset,
  onSelectPreset,
}) => {
  const [newName, setNewName] = useState("");
  const [focusVal, setFocusVal] = useState(activePreset.focusMinutes);
  const [shortVal, setShortVal] = useState(activePreset.shortBreakMinutes);
  const [longVal, setLongVal] = useState(activePreset.longBreakMinutes);
  const [intervalVal, setIntervalVal] = useState(activePreset.longBreakInterval);

  React.useEffect(() => {
    setFocusVal(activePreset.focusMinutes);
    setShortVal(activePreset.shortBreakMinutes);
    setLongVal(activePreset.longBreakMinutes);
    setIntervalVal(activePreset.longBreakInterval);
  }, [activePreset]);

  const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(max, Math.round(val) || min));

  const handleApplyCurrent = () => {
    onUpdatePreset({
      ...activePreset,
      focusMinutes: clamp(focusVal, 1, 180),
      shortBreakMinutes: clamp(shortVal, 1, 60),
      longBreakMinutes: clamp(longVal, 1, 90),
      longBreakInterval: clamp(intervalVal, 1, 10),
    });
  };

  const handleSaveAsNew = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    onAddPreset({
      name: trimmed,
      focusMinutes: clamp(focusVal, 1, 180),
      shortBreakMinutes: clamp(shortVal, 1, 60),
      longBreakMinutes: clamp(longVal, 1, 90),
      longBreakInterval: clamp(intervalVal, 1, 10),
    });
    setNewName("");
  };

  const acrylicPct = Math.round((settings.acrylicOpacity ?? 0.74) * 100);

  return (
    <>
      <div className="lofi-card">
        <div className="card-label-row" style={{ marginBottom: 2 }}>
          <span className="card-label">{t.settings.language}</span>
        </div>
        <div className="setting-desc">{t.settings.languageDesc}</div>
        <div className="lang-grid">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.id}
              className={`lang-btn ${settings.language === lang.id ? "selected" : ""}`}
              onClick={() => onUpdateSettings({ language: lang.id })}
            >
              {lang.label}
            </button>
          ))}
        </div>
      </div>

      <div className="lofi-card">
        <div className="card-label-row">
          <span className="card-label">{t.settings.theme}</span>
        </div>
        <div className="theme-grid">
          {THEME_SWATCHES.map((sw) => (
            <button
              key={sw.id}
              className={`theme-option ${settings.theme === sw.id ? "selected" : ""}`}
              onClick={() => onUpdateSettings({ theme: sw.id })}
            >
              <span className="theme-swatch" style={{ background: sw.bg }}>
                <span className="theme-swatch-dot" style={{ background: sw.accent }} />
              </span>
              <span className="theme-name">{t.themes[sw.id]}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="lofi-card">
        <div className="card-label-row" style={{ marginBottom: 2 }}>
          <span className="card-label">{t.settings.acrylic}</span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 11.5, color: "var(--phase-accent)" }}>
            {acrylicPct}%
          </span>
        </div>
        <div className="setting-desc">{t.settings.acrylicDesc}</div>
        <div className="slider-wrap">
          <input
            className="lofi-slider"
            type="range"
            min={25}
            max={96}
            step={1}
            value={acrylicPct}
            onChange={(e) => onUpdateSettings({ acrylicOpacity: Number(e.target.value) / 100 })}
          />
          <div className="slider-labels">
            <span>{t.settings.acrylicClear}</span>
            <span>{t.settings.acrylicSolid}</span>
          </div>
        </div>
      </div>

      <div className="lofi-card">
        <div className="card-label-row" style={{ marginBottom: 2 }}>
          <span className="card-label">{t.settings.widgetScale}</span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 11.5, color: "var(--phase-accent)" }}>
            {settings.widgetScale}x
          </span>
        </div>
        <div className="setting-desc">{t.settings.widgetScaleDesc}</div>
        <div className="scale-grid">
          {SCALE_OPTIONS.map((val) => (
            <button
              key={val}
              className={`scale-btn ${settings.widgetScale === val ? "selected" : ""}`}
              onClick={() => onUpdateSettings({ widgetScale: val })}
            >
              {val}x
            </button>
          ))}
        </div>
      </div>

      <div className="lofi-card">
        <div className="card-label-row">
          <span className="card-label">{t.settings.customizeTime(activePreset.name)}</span>
        </div>

        <div className="num-grid">
          <div className="num-field">
            <label>{t.settings.focusMin}</label>
            <input
              className="lofi-input"
              type="number"
              min={1}
              max={180}
              value={focusVal}
              onChange={(e) => setFocusVal(Number(e.target.value))}
              onBlur={handleApplyCurrent}
            />
          </div>
          <div className="num-field">
            <label>{t.settings.shortBreakMin}</label>
            <input
              className="lofi-input"
              type="number"
              min={1}
              max={60}
              value={shortVal}
              onChange={(e) => setShortVal(Number(e.target.value))}
              onBlur={handleApplyCurrent}
            />
          </div>
          <div className="num-field">
            <label>{t.settings.longBreakMin}</label>
            <input
              className="lofi-input"
              type="number"
              min={1}
              max={90}
              value={longVal}
              onChange={(e) => setLongVal(Number(e.target.value))}
              onBlur={handleApplyCurrent}
            />
          </div>
          <div className="num-field">
            <label>{t.settings.longBreakInterval}</label>
            <input
              className="lofi-input"
              type="number"
              min={1}
              max={10}
              value={intervalVal}
              onChange={(e) => setIntervalVal(Number(e.target.value))}
              onBlur={handleApplyCurrent}
            />
          </div>
        </div>

        <form onSubmit={handleSaveAsNew} style={{ display: "flex", gap: 6, marginTop: 10 }}>
          <input
            className="lofi-input"
            type="text"
            placeholder={t.settings.newPresetPlaceholder}
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            maxLength={24}
          />
          <button className="btn-accent-sm" type="submit" disabled={!newName.trim()} style={{ flexShrink: 0 }}>
            <Plus size={14} /> {t.settings.saveNew}
          </button>
        </form>

        <div className="preset-manage-list">
          {presets.map((p) => (
            <div key={p.id} className={`preset-manage-row ${p.id === activePreset.id ? "active" : ""}`}>
              <button
                style={{ flex: 1, textAlign: "left", fontWeight: 600 }}
                onClick={() => onSelectPreset(p.id)}
              >
                {p.name}{" "}
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-latte)" }}>
                  {p.focusMinutes}/{p.shortBreakMinutes}/{p.longBreakMinutes}
                  {t.stats.minShort}
                </span>
              </button>
              {!p.isDefault && (
                <button
                  className="mini-icon-btn danger"
                  onClick={() => onDeletePreset(p.id)}
                  title={t.settings.deletePreset}
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="lofi-card">
        <div className="setting-row">
          <div>
            <div className="setting-title">{t.settings.autoStart}</div>
            <div className="setting-desc">{t.settings.autoStartDesc}</div>
          </div>
          <button
            className={`toggle-switch ${settings.autoStartNext ? "on" : ""}`}
            onClick={() => onUpdateSettings({ autoStartNext: !settings.autoStartNext })}
            role="switch"
            aria-checked={settings.autoStartNext}
          >
            <span className="toggle-knob" />
          </button>
        </div>
      </div>

      <div className="lofi-card">
        <div className="setting-row">
          <div>
            <div className="setting-title">{t.settings.chimeSound}</div>
            <div className="setting-desc">{t.settings.chimeSoundDesc}</div>
          </div>
          <button
            className={`toggle-switch ${settings.soundEnabled ? "on" : ""}`}
            onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
            role="switch"
            aria-checked={settings.soundEnabled}
          >
            <span className="toggle-knob" />
          </button>
        </div>

        <div className="chime-options">
          {CHIME_IDS.map((id) => {
            const c = t.chimes[id];
            return (
              <div key={id} className={`chime-row ${settings.chimeSound === id ? "selected" : ""}`}>
                <button
                  className="chime-select-btn"
                  onClick={() => {
                    onUpdateSettings({ chimeSound: id });
                    playChime(id);
                  }}
                >
                  <div>{c.label}</div>
                  <div style={{ fontSize: 10.5, color: "var(--text-muted)", fontWeight: 400 }}>{c.desc}</div>
                </button>
                <button className="mini-icon-btn" onClick={() => playChime(id)} title={t.settings.previewSound}>
                  <Volume2 size={14} />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
};

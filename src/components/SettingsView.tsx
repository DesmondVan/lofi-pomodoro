import React, { useState } from "react";
import { Plus, Trash2, Volume2 } from "lucide-react";
import { AppSettings, ChimeSound, ThemeId, TimerPreset } from "../types";
import { playChime } from "../utils/sound";

interface SettingsViewProps {
  settings: AppSettings;
  presets: TimerPreset[];
  activePreset: TimerPreset;
  onUpdateSettings: (partial: Partial<AppSettings>) => void;
  onUpdatePreset: (preset: TimerPreset) => void;
  onAddPreset: (preset: Omit<TimerPreset, "id">) => void;
  onDeletePreset: (presetId: string) => void;
  onSelectPreset: (presetId: string) => void;
}

const CHIME_LIST: { id: ChimeSound; label: string; desc: string }[] = [
  { id: "wooden", label: "Chuông gỗ ấm", desc: "2 nốt marimba nhẹ nhàng" },
  { id: "bowl", label: "Bát xoay (Singing Bowl)", desc: "Ngân vang êm dịu" },
  { id: "rhodes", label: "Phím Rhodes Lo-fi", desc: "Hợp âm ấm áp thư giãn" },
];

const THEME_LIST: { id: ThemeId; name: string; bg: string; accent: string }[] = [
  { id: "espresso", name: "Cà phê tối", bg: "#241d1a", accent: "#d97757" },
  { id: "cream", name: "Giấy kem sáng", bg: "#f5ede2", accent: "#c85f3e" },
  { id: "matcha", name: "Trà xanh Matcha", bg: "#1a231d", accent: "#8eb67d" },
  { id: "midnight", name: "Đêm mưa Lo-fi", bg: "#1a1d2a", accent: "#e08a7a" },
  { id: "sunset", name: "Hoàng hôn ấm", bg: "#271b20", accent: "#ea8e5c" },
];

const SCALE_OPTIONS = [0.8, 0.9, 1, 1.25, 1.5, 2];

export const SettingsView: React.FC<SettingsViewProps> = ({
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

  // Sync local inputs when switching preset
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

  return (
    <>
      <div className="lofi-card">
        <div className="card-label-row">
          <span className="card-label">Chủ đề giao diện (Theme)</span>
        </div>
        <div className="theme-grid">
          {THEME_LIST.map((t) => (
            <button
              key={t.id}
              className={`theme-option ${settings.theme === t.id ? "selected" : ""}`}
              onClick={() => onUpdateSettings({ theme: t.id })}
            >
              <span className="theme-swatch" style={{ background: t.bg }}>
                <span className="theme-swatch-dot" style={{ background: t.accent }} />
              </span>
              <span className="theme-name">{t.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="lofi-card">
        <div className="card-label-row" style={{ marginBottom: 2 }}>
          <span className="card-label">Kích thước widget</span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 11.5, color: "var(--phase-accent)" }}>
            {settings.widgetScale}x
          </span>
        </div>
        <div className="setting-desc">Phóng to / thu nhỏ toàn bộ thanh widget nổi</div>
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
          <span className="card-label">Tuỳ chỉnh thời gian ({activePreset.name})</span>
        </div>

        <div className="num-grid">
          <div className="num-field">
            <label>Tập trung (phút)</label>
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
            <label>Nghỉ ngắn (phút)</label>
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
            <label>Nghỉ dài (phút)</label>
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
            <label>Số phiên trước nghỉ dài</label>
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
            placeholder="Đặt tên để lưu thành preset mới..."
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            maxLength={24}
          />
          <button className="btn-accent-sm" type="submit" disabled={!newName.trim()} style={{ flexShrink: 0 }}>
            <Plus size={14} /> Lưu mới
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
                  {p.focusMinutes}/{p.shortBreakMinutes}/{p.longBreakMinutes}p
                </span>
              </button>
              {!p.isDefault && (
                <button
                  className="mini-icon-btn danger"
                  onClick={() => onDeletePreset(p.id)}
                  title="Xoá preset này"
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
            <div className="setting-title">Tự động chuyển phiên</div>
            <div className="setting-desc">Tự đếm tiếp giờ nghỉ / giờ làm khi hết giờ</div>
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
            <div className="setting-title">Âm thanh chuông báo</div>
            <div className="setting-desc">Phát chuông êm dịu khi hoàn thành phiên</div>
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
          {CHIME_LIST.map((c) => (
            <div
              key={c.id}
              className={`chime-row ${settings.chimeSound === c.id ? "selected" : ""}`}
            >
              <button
                className="chime-select-btn"
                onClick={() => {
                  onUpdateSettings({ chimeSound: c.id });
                  playChime(c.id);
                }}
              >
                <div>{c.label}</div>
                <div style={{ fontSize: 10.5, color: "var(--text-muted)", fontWeight: 400 }}>{c.desc}</div>
              </button>
              <button
                className="mini-icon-btn"
                onClick={() => playChime(c.id)}
                title="Nghe thử"
              >
                <Volume2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

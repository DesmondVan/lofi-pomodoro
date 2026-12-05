import React from "react";
import { CustomTheme } from "../types";

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [36, 29, 26];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function shiftRgb(rgb: [number, number, number], delta: number): [number, number, number] {
  return [clampByte(rgb[0] + delta), clampByte(rgb[1] + delta), clampByte(rgb[2] + delta)];
}

function mixRgb(a: [number, number, number], b: [number, number, number], weightB: number): [number, number, number] {
  const wA = 1 - weightB;
  return [
    clampByte(a[0] * wA + b[0] * weightB),
    clampByte(a[1] * wA + b[1] * weightB),
    clampByte(a[2] * wA + b[2] * weightB),
  ];
}

function luminance([r, g, b]: [number, number, number]): number {
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

function rgbStr([r, g, b]: [number, number, number]): string {
  return `${r}, ${g}, ${b}`;
}

export function buildCustomThemeVars(theme: CustomTheme): React.CSSProperties {
  const bg = hexToRgb(theme.bg);
  const text = hexToRgb(theme.text);
  const focus = hexToRgb(theme.focusAccent);
  const brk = hexToRgb(theme.breakAccent);
  const longBrk = mixRgb(focus, brk, 0.5);

  const isLight = luminance(bg) > 0.55;
  const panelTop = shiftRgb(bg, isLight ? 6 : 6);
  const panelBottom = shiftRgb(bg, isLight ? -6 : -4);
  const cocoa = shiftRgb(bg, isLight ? -14 : 16);
  const cocoaHover = shiftRgb(bg, isLight ? -24 : 28);
  const walnut = shiftRgb(bg, isLight ? 10 : -12);

  const latte = mixRgb(text, bg, 0.28);
  const muted = mixRgb(text, bg, 0.5);
  const onAccent = luminance(focus) > 0.56 ? "#1b1411" : "#fffaf4";

  const panelAlpha = isLight ? 0.82 : 0.74;
  const panelBottomAlpha = isLight ? 0.86 : 0.78;
  const cocoaAlpha = isLight ? 0.64 : 0.58;
  const cocoaHoverAlpha = isLight ? 0.78 : 0.72;
  const walnutAlpha = isLight ? 0.64 : 0.52;

  return {
    ["--bg-espresso" as string]: `rgba(${rgbStr(bg)}, ${panelAlpha})`,
    ["--bg-panel-top" as string]: `rgba(${rgbStr(panelTop)}, ${panelAlpha})`,
    ["--bg-panel-bottom" as string]: `rgba(${rgbStr(panelBottom)}, ${panelBottomAlpha})`,
    ["--bg-cocoa" as string]: `rgba(${rgbStr(cocoa)}, ${cocoaAlpha})`,
    ["--bg-cocoa-hover" as string]: `rgba(${rgbStr(cocoaHover)}, ${cocoaHoverAlpha})`,
    ["--bg-walnut" as string]: `rgba(${rgbStr(walnut)}, ${walnutAlpha})`,
    ["--bg-tabs-bar" as string]: isLight ? "rgba(0, 0, 0, 0.06)" : "rgba(0, 0, 0, 0.25)",
    ["--border-warm" as string]: isLight ? "rgba(0, 0, 0, 0.14)" : "rgba(255, 255, 255, 0.14)",
    ["--border-strong" as string]: isLight ? "rgba(0, 0, 0, 0.25)" : "rgba(255, 255, 255, 0.26)",
    ["--inset-highlight" as string]: isLight ? "rgba(255, 255, 255, 0.65)" : "rgba(255, 255, 255, 0.08)",
    ["--ring-track" as string]: isLight ? "rgba(0, 0, 0, 0.11)" : "rgba(255, 255, 255, 0.1)",
    ["--text-cream" as string]: `rgb(${rgbStr(text)})`,
    ["--text-latte" as string]: `rgb(${rgbStr(latte)})`,
    ["--text-muted" as string]: `rgb(${rgbStr(muted)})`,
    ["--text-on-accent" as string]: onAccent,
    ["--accent-focus" as string]: theme.focusAccent,
    ["--accent-focus-soft" as string]: `rgba(${rgbStr(focus)}, 0.22)`,
    ["--accent-focus-glow" as string]: `rgba(${rgbStr(focus)}, 0.42)`,
    ["--accent-short" as string]: theme.breakAccent,
    ["--accent-short-soft" as string]: `rgba(${rgbStr(brk)}, 0.22)`,
    ["--accent-short-glow" as string]: `rgba(${rgbStr(brk)}, 0.4)`,
    ["--accent-long" as string]: `rgb(${rgbStr(longBrk)})`,
    ["--accent-long-soft" as string]: `rgba(${rgbStr(longBrk)}, 0.22)`,
    ["--accent-long-glow" as string]: `rgba(${rgbStr(longBrk)}, 0.4)`,
  };
}

const HEX_RE = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

export function parseThemeJson(raw: string): Omit<CustomTheme, "id"> | null {
  try {
    const obj = JSON.parse(raw) as Partial<CustomTheme>;
    if (
      typeof obj.name === "string" &&
      obj.name.trim().length > 0 &&
      typeof obj.bg === "string" &&
      HEX_RE.test(obj.bg) &&
      typeof obj.text === "string" &&
      HEX_RE.test(obj.text) &&
      typeof obj.focusAccent === "string" &&
      HEX_RE.test(obj.focusAccent) &&
      typeof obj.breakAccent === "string" &&
      HEX_RE.test(obj.breakAccent)
    ) {
      return {
        name: obj.name.trim().slice(0, 24),
        bg: obj.bg,
        text: obj.text,
        focusAccent: obj.focusAccent,
        breakAccent: obj.breakAccent,
      };
    }
    return null;
  } catch {
    return null;
  }
}

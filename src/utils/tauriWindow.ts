import { WindowPos } from "../types";

export const COLLAPSED_SIZE = { width: 360, height: 52 };
export const EXPANDED_SIZE = { width: 360, height: 532 };

export function isTauriEnv(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

export function getEffectiveScale(expanded: boolean, scale: number): number {
  const safeScale = Math.max(0.7, Math.min(2.0, scale || 1));
  if (!expanded) return safeScale;
  if (typeof window !== "undefined" && window.screen?.availHeight) {
    const maxFit = (window.screen.availHeight - 48) / EXPANDED_SIZE.height;
    return Math.min(safeScale, Math.max(0.8, maxFit));
  }
  return safeScale;
}

export async function resizeWidgetWindow(expanded: boolean, scale = 1): Promise<void> {
  if (!isTauriEnv()) return;
  try {
    const { getCurrentWindow, LogicalSize } = await import("@tauri-apps/api/window");
    const win = getCurrentWindow();
    const base = expanded ? EXPANDED_SIZE : COLLAPSED_SIZE;
    const eff = getEffectiveScale(expanded, scale);
    await win.setSize(
      new LogicalSize(Math.round(base.width * eff), Math.round(base.height * eff))
    );
  } catch (e) {
    console.warn("Resize failed:", e);
  }
}

export async function startWindowDrag(): Promise<void> {
  if (!isTauriEnv()) return;
  try {
    const { getCurrentWindow } = await import("@tauri-apps/api/window");
    await getCurrentWindow().startDragging();
  } catch {
    // Ignore
  }
}

export async function closeAppWindow(): Promise<void> {
  if (!isTauriEnv()) return;
  try {
    const { getCurrentWindow } = await import("@tauri-apps/api/window");
    await getCurrentWindow().close();
  } catch {
    // Ignore
  }
}

export async function restoreWindowPosition(savedPos: WindowPos | null): Promise<void> {
  if (!isTauriEnv() || !savedPos) return;
  try {
    const { getCurrentWindow, PhysicalPosition, availableMonitors } = await import("@tauri-apps/api/window");
    const monitors = await availableMonitors();
    let isVisible = false;

    for (const m of monitors) {
      const mx = m.position.x;
      const my = m.position.y;
      const mw = m.size.width;
      const mh = m.size.height;
      if (savedPos.x >= mx - 40 && savedPos.x <= mx + mw - 80 && savedPos.y >= my - 20 && savedPos.y <= my + mh - 60) {
        isVisible = true;
        break;
      }
    }

    if (isVisible) {
      const win = getCurrentWindow();
      await win.setPosition(new PhysicalPosition(savedPos.x, savedPos.y));
    }
  } catch (e) {
    console.warn("Restore position failed:", e);
  }
}

export async function subscribeWindowMove(onSavePos: (pos: WindowPos) => void): Promise<() => void> {
  if (!isTauriEnv()) return () => {};
  try {
    const { getCurrentWindow } = await import("@tauri-apps/api/window");
    const win = getCurrentWindow();
    let timer: ReturnType<typeof setTimeout> | null = null;

    const unlisten = await win.onMoved(({ payload }) => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        onSavePos({ x: payload.x, y: payload.y });
      }, 250);
    });

    return () => {
      if (timer) clearTimeout(timer);
      unlisten();
    };
  } catch {
    return () => {};
  }
}

export async function sendDesktopNotification(title: string, body: string): Promise<void> {
  if (isTauriEnv()) {
    try {
      const { isPermissionGranted, requestPermission, sendNotification } = await import(
        "@tauri-apps/plugin-notification"
      );
      let granted = await isPermissionGranted();
      if (!granted) {
        const perm = await requestPermission();
        granted = perm === "granted";
      }
      if (granted) {
        sendNotification({ title, body });
      }
      return;
    } catch {
      // Fallback below
    }
  }

  if (typeof Notification !== "undefined") {
    if (Notification.permission === "granted") {
      new Notification(title, { body });
    } else if (Notification.permission !== "denied") {
      const perm = await Notification.requestPermission();
      if (perm === "granted") {
        new Notification(title, { body });
      }
    }
  }
}

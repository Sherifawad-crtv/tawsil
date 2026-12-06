import { useSyncExternalStore } from "react";

/**
 * Haptic feedback, from the team's haptics guide. Five kinds, one per kind of event:
 *   selection  moving between choices (tab, segment, switch, picking an option)
 *   light      a small action landed (send, a sheet confirmed, a long press)
 *   success    something finished
 *   warning    a confirmed removal (log out, delete)
 *   error      something failed (wrong code, rejected form)
 * Android uses navigator.vibrate. iPhone (iOS 17.4+) has no vibrate API, so a hidden
 * <input type="checkbox" switch> is toggled and Safari answers with a tap - an unofficial
 * trick, so it must run synchronously from the person's own touch. Best effort and silent
 * anywhere it is not supported. Off when the Haptics setting is off or Reduce Motion is on.
 */
export type Haptic = "selection" | "light" | "success" | "warning" | "error";

const PATTERNS: Record<Haptic, number[]> = {
  selection: [6],
  light: [10],
  success: [12, 50, 12],
  warning: [18, 60, 18],
  error: [26, 40, 26, 40, 26],
};

// Tests and tools can watch or replace what a haptic does.
type Driver = (kind: Haptic) => void;
let driver: Driver | null = null;
export const setHapticDriver = (d: Driver | null) => {
  driver = d;
};

const KEY = "tawsil-contractor-haptics";
const listeners = new Set<() => void>();

/** The Haptics setting: on unless the person turned it off. */
export function hapticsEnabled(): boolean {
  try {
    return localStorage.getItem(KEY) !== "0";
  } catch {
    return true;
  }
}

export function setHapticsEnabled(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? "1" : "0");
  } catch {
    // Storage unavailable: the choice lasts until the page closes.
  }
  listeners.forEach((l) => l());
}

export function useHapticsEnabled(): boolean {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    hapticsEnabled,
    () => true,
  );
}

const isIos = () => typeof navigator !== "undefined" && /iPhone|iPad|iPod/.test(navigator.userAgent);

let tapper: HTMLLabelElement | null = null;
function tapOnIos() {
  if (typeof document === "undefined") return;
  if (!tapper) {
    const label = document.createElement("label");
    label.setAttribute("aria-hidden", "true");
    label.style.cssText = "position:fixed;left:-100px;top:-100px;width:1px;height:1px;opacity:0;pointer-events:none";
    const input = document.createElement("input");
    input.type = "checkbox";
    input.setAttribute("switch", "");
    input.tabIndex = -1;
    label.appendChild(input);
    document.body.appendChild(label);
    tapper = label;
  }
  tapper.click();
}

function allowed(): boolean {
  if (!hapticsEnabled()) return false;
  try {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  } catch {
    // no matchMedia: carry on
  }
  return true;
}

export function haptic(kind: Haptic): void {
  if (!allowed()) return;
  if (driver) return driver(kind);
  try {
    if (isIos()) {
      tapOnIos();
      // Two taps for the heavier events, so they feel different from a selection.
      if (kind === "success" || kind === "warning" || kind === "error") window.setTimeout(tapOnIos, 90);
    } else if ("vibrate" in navigator) {
      navigator.vibrate(PATTERNS[kind]);
    }
  } catch {
    // haptics are a bonus, never an error
  }
}

/**
 * Motion tokens, from Apple's Human Interface Guidelines: motion is purposeful, brief and
 * precise, never added to things people do over and over (tab switches stay instant), and
 * is cut back when Reduce Motion is on. The same numbers live in motion.css as CSS variables.
 */
export const MOTION = {
  /** A screen pushed on or popped off. */
  push: 380,
  /** A sheet coming up; going away is quicker. */
  sheetIn: 420,
  sheetOut: 240,
  /** What every transition becomes under Reduce Motion. */
  fade: 160,
} as const;

export const EASE = {
  /** Fast start, long soft landing: the curve behind iOS push and sheet motion. */
  out: "cubic-bezier(0.32, 0.72, 0, 1)",
  spring: "var(--spring)",
} as const;

export function reducedMotion(): boolean {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

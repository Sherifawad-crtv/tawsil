import { useCallback, useEffect, useRef, useState } from "react";
import { MOTION, reducedMotion } from "./motion";

/**
 * Lets a sheet play its drop-away before the parent removes it. `closing` switches the
 * sheet and its backdrop to their exit animation; `close(after)` runs `after` once it
 * is over. Going away is quicker than coming up, and just a fade under Reduce Motion.
 */
export function useSheetExit() {
  const [closing, setClosing] = useState(false);
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const close = useCallback((after: () => void) => {
    if (timer.current) return;
    setClosing(true);
    timer.current = window.setTimeout(after, reducedMotion() ? MOTION.fade : MOTION.sheetOut);
  }, []);
  return { closing, close };
}

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { MOTION, reducedMotion } from "../lib/motion";

/**
 * iOS-style screen transitions, from Apple's HIG: motion that follows the gesture (a screen pushed in
 * from the right goes back out to the right; one that came up from the bottom goes back down), brief,
 * and out of the way - the new screen is usable straight away, the old one only lingers as a backdrop.
 *
 *   push     the new screen slides over the old one, which shifts back and dims
 *   pop      the top screen slides away to the right, revealing the screen below
 *   modal    the new screen rises from the bottom
 *   dismiss  the top screen drops away to the bottom
 *   none     an instant swap (switching tabs: people do it all the time, so no motion)
 *
 * Reduce Motion turns all of them into a short crossfade (see motion.css).
 * `viewKey` names the screen; the host only animates when it changes.
 */
export type TransitionKind = "none" | "push" | "pop" | "modal" | "dismiss";

const BG = "#F5F5F3";
const SHADE = "rgba(4,0,51,0.10)";

interface Snapshot {
  key: string;
  node: ReactNode;
}
interface Leaving extends Snapshot {
  scrollY: number;
  kind: TransitionKind;
}

export default function TransitionHost({ viewKey, kind, children }: { viewKey: string; kind: TransitionKind; children: ReactNode }) {
  const committed = useRef<Snapshot | null>(null);
  const scrollY = useRef(0);
  const savedScroll = useRef(new Map<string, number>());
  const timer = useRef(0);
  const [leaving, setLeaving] = useState<Leaving | null>(null);

  useEffect(() => {
    const onScroll = () => {
      scrollY.current = window.scrollY;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      clearTimeout(timer.current);
    };
  }, []);

  useLayoutEffect(() => {
    const prev = committed.current;
    if (prev && prev.key !== viewKey) {
      savedScroll.current.set(prev.key, scrollY.current);
      if (kind !== "none") {
        clearTimeout(timer.current);
        setLeaving({ ...prev, scrollY: scrollY.current, kind });
        const ms = reducedMotion() ? MOTION.fade : kind === "modal" ? MOTION.sheetIn : kind === "dismiss" ? MOTION.sheetOut : MOTION.push;
        timer.current = window.setTimeout(() => setLeaving(null), ms + 60);
      }
      // Going forward starts at the top; going back returns to where the person was.
      const back = kind === "pop" || kind === "dismiss";
      window.scrollTo(0, back ? (savedScroll.current.get(viewKey) ?? 0) : 0);
      scrollY.current = window.scrollY;
    }
    committed.current = { key: viewKey, node: children };
  });

  const k = leaving?.kind;
  const incoming = k === "push" ? "mo-push-in mo-edge" : k === "modal" ? "mo-sheet-in mo-edge" : "";
  const outgoing = k === "push" ? "mo-push-under" : k === "pop" ? "mo-pop-out mo-edge" : k === "dismiss" ? "mo-sheet-out mo-edge" : "";
  const outgoingOnTop = k === "pop" || k === "dismiss";

  return (
    <>
      {leaving && (
        <div
          aria-hidden
          className={outgoing}
          style={{ position: "fixed", inset: 0, overflow: "hidden", background: BG, zIndex: outgoingOnTop ? 3 : 0, pointerEvents: "none" }}
        >
          <div style={{ transform: `translateY(${-leaving.scrollY}px)` }}>{leaving.node}</div>
          {k === "push" && <div className="mo-shade-in" style={{ position: "absolute", inset: 0, background: SHADE }} />}
        </div>
      )}
      {leaving && outgoingOnTop && <div aria-hidden className="mo-shade-out" style={{ position: "fixed", inset: 0, background: SHADE, zIndex: 2, pointerEvents: "none" }} />}
      <div
        key={viewKey}
        className={incoming}
        style={leaving ? { position: "relative", zIndex: k === "push" || k === "modal" ? 2 : 1, background: BG, minHeight: "100dvh" } : undefined}
      >
        {children}
      </div>
    </>
  );
}

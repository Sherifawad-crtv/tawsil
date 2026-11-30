import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import HomeMap from "./HomeMap";
import { reducedMotion } from "../lib/motion";

/** How much of the screen the sheet shows when it rests low, with the map above it. */
const RESTING_SHARE = 0.64;
const SETTLE_MS = 380;
const SETTLE_EASE = "cubic-bezier(0.32, 0.72, 0, 1)";

/**
 * Home as a bottom sheet over a map. It rests low so the map shows above it; drag it
 * (or tap the handle) to pull it up to full height, where its content scrolls, and
 * drag down from the top of the content to bring it back. The content is passed in
 * untouched.
 */
export default function HomeSheet({ children }: { children: ReactNode }) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const rest = useRef(0); // translateY of the resting (low) position; 0 is fully open
  const y = useRef(0);
  const [open, setOpen] = useState(false);
  const openRef = useRef(false);

  function place(next: number, animate: boolean) {
    const el = sheetRef.current;
    if (!el) return;
    y.current = next;
    el.style.transition = animate ? `transform ${reducedMotion() ? 1 : SETTLE_MS}ms ${SETTLE_EASE}` : "none";
    el.style.transform = `translate3d(0, ${next}px, 0)`;
  }

  function settle(toOpen: boolean) {
    openRef.current = toOpen;
    setOpen(toOpen);
    place(toOpen ? 0 : rest.current, true);
    if (!toOpen && scrollRef.current) scrollRef.current.scrollTop = 0;
  }

  // Measure the resting position before first paint and again whenever the screen resizes.
  useLayoutEffect(() => {
    function measure() {
      const el = sheetRef.current;
      if (!el) return;
      rest.current = Math.max(0, el.offsetHeight - window.innerHeight * RESTING_SHARE);
      place(openRef.current ? 0 : rest.current, false);
    }
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // Dragging. Native listeners, because stopping the page from scrolling under a drag needs a
  // non-passive touchmove.
  useEffect(() => {
    const el = sheetRef.current;
    if (!el) return;
    let startY = 0;
    let startPos = 0;
    let dragging = false;
    let scrolledAtStart = false;
    let lastY = 0;
    let lastT = 0;
    let velocity = 0;

    const onStart = (e: TouchEvent) => {
      startY = lastY = e.touches[0].clientY;
      lastT = e.timeStamp;
      startPos = y.current;
      dragging = false;
      velocity = 0;
      // Judged once, when the finger lands: a swipe that starts on scrolled content scrolls it, all the way.
      scrolledAtStart = openRef.current && (scrollRef.current?.scrollTop ?? 0) > 0;
    };
    const onMove = (e: TouchEvent) => {
      const cy = e.touches[0].clientY;
      const dy = cy - startY;
      if (!dragging) {
        // Open and scrolled down: the content scrolls. Otherwise the sheet moves.
        if (scrolledAtStart || Math.abs(dy) < 6) return;
        if (openRef.current && dy < 0) return; // pushing up while fully open: let the content scroll
        dragging = true;
        startY = cy; // the drag starts from here, so the sheet doesn't jump
        startPos = y.current;
      }
      e.preventDefault();
      const next = Math.min(rest.current, Math.max(0, startPos + (cy - startY)));
      const dt = e.timeStamp - lastT;
      if (dt > 0) velocity = (cy - lastY) / dt;
      lastY = cy;
      lastT = e.timeStamp;
      place(next, false);
    };
    const onEnd = () => {
      if (!dragging) return;
      dragging = false;
      if (Math.abs(velocity) > 0.35) settle(velocity < 0);
      else settle(y.current < rest.current / 2);
    };

    el.addEventListener("touchstart", onStart, { passive: true });
    el.addEventListener("touchmove", onMove, { passive: false });
    el.addEventListener("touchend", onEnd);
    el.addEventListener("touchcancel", onEnd);
    return () => {
      el.removeEventListener("touchstart", onStart);
      el.removeEventListener("touchmove", onMove);
      el.removeEventListener("touchend", onEnd);
      el.removeEventListener("touchcancel", onEnd);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden" style={{ backgroundColor: "#ECECE8" }}>
      <HomeMap />
      <div
        ref={sheetRef}
        className="absolute left-0 right-0 bottom-0 flex flex-col mx-auto w-full max-w-lg"
        style={{
          top: "calc(env(safe-area-inset-top, 0px) + 10px)",
          backgroundColor: "#F5F5F3",
          borderRadius: "28px 28px 0 0",
          boxShadow: "0 -8px 32px rgba(4,0,51,0.14)",
          willChange: "transform",
        }}
      >
        <button
          type="button"
          aria-label={open ? "Lower the sheet" : "Raise the sheet"}
          onClick={() => settle(!openRef.current)}
          className="flex-shrink-0 flex justify-center cursor-pointer"
          style={{ border: "none", background: "none", padding: "10px 0 6px" }}
        >
          <span className="rounded-full" style={{ width: 40, height: 5, backgroundColor: "#D8D9D4" }} />
        </button>
        <div ref={scrollRef} className="flex-1 min-h-0" style={{ overflowY: open ? "auto" : "hidden", overscrollBehavior: "contain" }}>
          {children}
        </div>
      </div>
    </div>
  );
}

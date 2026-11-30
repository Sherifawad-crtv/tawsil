import Toggle from "./Toggle";
import VibrationRounded from "./icons/VibrationRounded";
import { haptic, setHapticsEnabled, useHapticsEnabled } from "../lib/haptics";

/** The Haptics setting: a row for the settings card, on by default. */
export default function HapticsRow() {
  const on = useHapticsEnabled();
  return (
    <div className="w-full flex items-center gap-3.5 px-5 py-4">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: "#F5F5F3" }}>
        <VibrationRounded sx={{ fontSize: 19, color: "#1253FA" }} />
      </div>
      <div className="flex-1 min-w-0">
        <p style={{ fontFamily: "'Archivo', sans-serif", fontWeight: 600, fontSize: "14px", color: "#040033" }}>Haptics</p>
        <p style={{ fontFamily: "'Courier Prime', monospace", fontSize: "11px", color: "#626A76", marginTop: "1px" }}>A small tap you can feel for tabs, switches and results</p>
      </div>
      <Toggle
        checked={on}
        label="Haptics"
        onChange={(next) => {
          setHapticsEnabled(next);
          if (next) haptic("selection");
        }}
      />
    </div>
  );
}

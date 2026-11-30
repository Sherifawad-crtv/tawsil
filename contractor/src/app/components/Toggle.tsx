/** An iOS-style switch: a knob that springs across the track. */
export default function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (next: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="relative flex-shrink-0 cursor-pointer"
      style={{ width: "51px", height: "31px", borderRadius: "999px", border: "none", padding: 0, backgroundColor: checked ? "#1253FA" : "#D8D9D4", transition: "background-color 250ms ease" }}
    >
      <span
        aria-hidden
        className="absolute"
        style={{
          top: "2px",
          left: "2px",
          width: "27px",
          height: "27px",
          borderRadius: "999px",
          backgroundColor: "white",
          boxShadow: "0 1px 3px rgba(4,0,51,0.25)",
          transform: `translateX(${checked ? 20 : 0}px)`,
          transition: "transform 420ms var(--spring)",
        }}
      />
    </button>
  );
}

import CheckRounded from "./icons/CheckRounded";
import { haptic } from "../lib/haptics";
import BookingTypeSelector from "./BookingTypeSelector";
import type { BookingTypeState, BookingCategory } from "./BookingTypeSelector";
import { INITIAL_BOOKING_STATE } from "./BookingTypeSelector";
import VehicleCarouselSelectable from "./VehicleCarouselSelectable";
import TruckConfigGrid from "./TruckConfigGrid";
import WeightInput from "./WeightInput";
import ProofOfDeliveryToggle from "./ProofOfDeliveryToggle";
import { ScheduleModal } from "./SchedulePicker";
import DropoffStops from "./DropoffStops";
import type { DropoffStop } from "./DropoffStops";
import PickupStepInline from "./PickupStepInline";
import type { AddedLocation } from "./PickupStepInline";
import ReviewStepInline from "./ReviewStepInline";
import BiddingScreen from "./BiddingScreen";
import type { Offer } from "./BiddingScreen";
import IndividualSignup from "./onboarding/IndividualSignup";
import { useState, useEffect, useRef } from "react";
import GoogleMap, { toLatLng } from "./GoogleMap";
import ArrowBackIosNewRounded from "./icons/ArrowBackIosNewRounded";
import NavigationRounded from "./icons/NavigationRounded";
import CheckCircleRounded from "./icons/CheckCircleRounded";
import { useAuth } from "../lib/AuthContext";

const PICKUP: [number, number] = [25.204849, 55.270783];
const DROPOFF: [number, number] = [25.117664, 55.200371];
function BookingMap() {
  return <GoogleMap start={toLatLng(PICKUP)} end={toLatLng(DROPOFF)} padding={{ top: 110, right: 50, bottom: 300, left: 50 }} />;
}

/* ───────────────────────────────────────────────
   DRAGGABLE BOTTOM SHEET
   ───────────────────────────────────────────── */
const SNAP_COLLAPSED = 0.36;
const SNAP_MID = 0.55;
const SNAP_FULL = 0.92;
const SNAPS = [SNAP_COLLAPSED, SNAP_MID, SNAP_FULL];

function useBottomSheet() {
  const [snapFraction, setSnapFraction] = useState(SNAP_COLLAPSED);
  const dragging = useRef(false);
  const startY = useRef(0);
  const startH = useRef(0);
  const currentH = useRef(0);
  const sheetEl = useRef<HTMLDivElement | null>(null);

  const expandTo = (snap: number) => {
    setSnapFraction(snap);
    if (sheetEl.current) {
      sheetEl.current.style.transition = "height 0.5s cubic-bezier(0.16,1,0.3,1)";
      sheetEl.current.style.height = `${snap * 100}dvh`;
    }
  };

  const onPointerDown = (e: React.PointerEvent) => {
    dragging.current = true;
    startY.current = e.clientY;
    startH.current = snapFraction * window.innerHeight;
    currentH.current = startH.current;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragging.current || !sheetEl.current) return;
    const delta = startY.current - e.clientY;
    const newH = Math.max(SNAP_COLLAPSED * window.innerHeight, Math.min(SNAP_FULL * window.innerHeight, startH.current + delta));
    currentH.current = newH;
    sheetEl.current.style.height = `${newH}px`;
    sheetEl.current.style.transition = "none";
  };

  const onPointerUp = () => {
    if (!dragging.current) return;
    dragging.current = false;
    const fraction = currentH.current / window.innerHeight;
    let closest = SNAPS[0];
    let minDist = Math.abs(fraction - SNAPS[0]);
    for (const s of SNAPS) {
      const d = Math.abs(fraction - s);
      if (d < minDist) { minDist = d; closest = s; }
    }
    expandTo(closest);
  };

  return { snapFraction, sheetEl, onPointerDown, onPointerMove, onPointerUp, expandTo };
}

/* ── Shared step config ──
   Business gets the full freight flow (vehicle config, cargo weight);
   Individual skips both and goes straight from picking a vehicle to
   pickup/drop-off - Uber-style, one step shorter. */
const STEP_TITLES_BUSINESS: { title: string; subtitle: string }[] = [
  { title: "Pickup & Drop-off", subtitle: "Set your pickup and delivery locations." },
  { title: "Vehicle & Config", subtitle: "Select your truck type and cargo configuration." },
  { title: "Cargo Weight", subtitle: "Enter your cargo weight and delivery proof." },
  { title: "Review Booking", subtitle: "Verify all details before confirming." },
];

const STEP_TITLES_INDIVIDUAL: { title: string; subtitle: string }[] = [
  { title: "Pickup & Drop-off", subtitle: "Set your pickup and delivery locations." },
  { title: "Choose a Ride", subtitle: "Pick the vehicle that fits your delivery." },
  { title: "Review Booking", subtitle: "Verify all details before confirming." },
];

/* ── Step Indicator ── */
function StepIndicator({ step, total }: { step: number; total: number }) {
  return (
    <div className="flex items-center justify-between mb-4 flex-shrink-0">
      <div className="flex items-center gap-1.5">
        {Array.from({ length: total }, (_, i) => (
          <div
            key={i}
            className="rounded-full"
            style={{
              width: i + 1 <= step ? "18px" : "6px",
              height: "6px",
              backgroundColor: i + 1 <= step ? "#1253FA" : "#D8D9D4",
              transition: "width 0.45s cubic-bezier(0.16,1,0.3,1), background-color 0.4s ease",
            }}
          />
        ))}
      </div>
      <span style={{ fontFamily: "'Archivo', sans-serif", fontWeight: 600, color: "#1253FA", fontSize: "11px", letterSpacing: "0.08em" }}>
        {step} / {total}
      </span>
    </div>
  );
}

/* ── Back Button ── */
function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1.5 mb-3 cursor-pointer active:opacity-70 transition-opacity flex-shrink-0"
    >
      <ArrowBackIosNewRounded sx={{ fontSize: 14, color: "#040033" }} />
      <span style={{ fontFamily: "'Archivo', sans-serif", fontWeight: 600, fontSize: "13px", color: "#040033" }}>Back</span>
    </button>
  );
}

/* ── CTA Button ── */
function CTAButton({ label, onClick, disabled }: { label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="w-full rounded-2xl flex items-center justify-center gap-2 active:scale-[0.97] cursor-pointer disabled:cursor-not-allowed"
      style={{
        backgroundColor: disabled ? "#D8D9D4" : "#1253FA",
        padding: "16px",
        transition: "background-color 0.4s ease, box-shadow 0.4s ease, transform 0.2s ease",
      }}
    >
      <span style={{ fontFamily: "'Archivo Black', sans-serif", fontSize: "15px", color: "white", letterSpacing: "0.02em" }}>
        {label}
      </span>
    </button>
  );
}

/* ── Top Bar ── */
function TopBar({ onBack }: { onBack?: () => void }) {
  if (!onBack) return null;
  return (
    <button
      onClick={onBack}
      className="fixed z-40 flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
      style={{
        top: "max(env(safe-area-inset-top, 16px), 16px)",
        left: "16px",
        width: "44px",
        height: "44px",
        borderRadius: "16px",
        backgroundColor: "white",
        boxShadow: "0 2px 16px rgba(0,0,0,0.08)",
        border: "none",
      }}
    >
      <ArrowBackIosNewRounded sx={{ fontSize: 18, color: "#040033" }} />
    </button>
  );
}

/* ── Location FAB ─ */
function LocationFAB({ bottomOffset }: { bottomOffset: string }) {
  return (
    <div className="absolute z-10" style={{ right: "16px", bottom: bottomOffset, transition: "bottom 0.35s cubic-bezier(0.4,0,0.2,1)" }}>
      <button className="w-11 h-11 rounded-full flex items-center justify-center" style={{ backgroundColor: "white", boxShadow: "0 2px 14px rgba(0,0,0,0.1)" }}>
        <NavigationRounded sx={{ fontSize: 20, color: "#1253FA" }} />
      </button>
    </div>
  );
}

/* ── Animated Step Wrapper ── */
function StepTransition({ stepKey, children }: { stepKey: number; children: React.ReactNode }) {
  const [visible, setVisible] = useState(false);
  const [shouldRender, setShouldRender] = useState(true);

  useEffect(() => {
    setShouldRender(false);
    setVisible(false);
    // Brief unmount for content swap, then gentle fade-up
    const t1 = setTimeout(() => {
      setShouldRender(true);
    }, 60);
    const t2 = setTimeout(() => {
      setVisible(true);
    }, 100);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [stepKey]);

  return (
    <div
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(18px)",
        filter: visible ? "blur(0px)" : "blur(2px)",
        transition: "opacity 0.5s cubic-bezier(0.16,1,0.3,1), transform 0.5s cubic-bezier(0.16,1,0.3,1), filter 0.4s ease-out",
        willChange: "opacity, transform, filter",
      }}
    >
      {shouldRender && children}
    </div>
  );
}

/* ── Confirmation Overlay ── */
function ConfirmationOverlay({ onDone, offer }: { onDone: () => void; offer?: Offer | null }) {
  const [entered, setEntered] = useState(false);
  // The booking is first sent to the chosen driver and only confirmed once they accept.
  const [stage, setStage] = useState<"confirming" | "confirmed">("confirming");
  const [orderId] = useState(() => `FLT-${Math.floor(Math.random() * 9000 + 1000)}`);
  const confirmed = stage === "confirmed";

  useEffect(() => {
    const t0 = requestAnimationFrame(() => {
      requestAnimationFrame(() => setEntered(true));
    });
    const t = setTimeout(() => setStage("confirmed"), 2800);
    return () => { cancelAnimationFrame(t0); clearTimeout(t); };
  }, []);

  const fade = (delay: number) => ({
    opacity: entered ? 1 : 0,
    transform: entered ? "translateY(0)" : "translateY(10px)",
    transition: `opacity 0.5s ease ${delay}s, transform 0.5s cubic-bezier(0.16,1,0.3,1) ${delay}s`,
  });
  const steps = [
    { label: "Booking sent", done: true },
    { label: "Driver confirming", done: confirmed },
    { label: "Dispatch", done: confirmed },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-5 px-6"
      style={{
        backgroundColor: entered ? "rgba(255,255,255,0.97)" : "rgba(255,255,255,0)",
        backdropFilter: entered ? "blur(20px)" : "blur(0px)",
        transition: "background-color 0.6s cubic-bezier(0.16,1,0.3,1), backdrop-filter 0.6s ease-out",
      }}
    >
      <div className="relative w-24 h-24 flex items-center justify-center" style={fade(0.1)}>
        {!confirmed && (
          <span
            className="absolute inset-0 rounded-full"
            style={{ border: "3px solid rgba(18,83,250,0.15)", borderTopColor: "#1253FA", animation: "confirmSpin 0.9s linear infinite" }}
          />
        )}
        <div
          className="w-20 h-20 rounded-full flex items-center justify-center"
          style={{ backgroundColor: confirmed ? "rgba(18,83,250,0.1)" : "#040033", transition: "background-color 0.4s ease" }}
        >
          {confirmed ? (
            <CheckRounded sx={{ fontSize: 36, color: "#1253FA" }} />
          ) : (
            <span style={{ fontFamily: "'Archivo Black', sans-serif", fontSize: "24px", color: "white", letterSpacing: "0.04em" }}>
              {offer?.initials ?? "…"}
            </span>
          )}
        </div>
      </div>

      <h1 style={{ fontFamily: "'Archivo Black', sans-serif", fontSize: "26px", color: "#040033", textAlign: "center", ...fade(0.2) }}>
        {confirmed ? "Booking Confirmed" : offer ? `Confirming with ${offer.driverName}` : "Confirming your booking"}
      </h1>
      <p style={{ fontFamily: "'Courier Prime', monospace", fontSize: "14px", color: "#6B7280", textAlign: "center", ...fade(0.3) }}>
        {confirmed
          ? offer ? `${offer.driverName} is on the way · ${offer.etaMin} min` : "Your truck is being dispatched."
          : "Waiting for the driver to accept your booking."}
      </p>

      {confirmed ? (
        <>
          {offer && (
            <div className="w-full max-w-sm rounded-[22px] p-4 flex items-center gap-3" style={{ backgroundColor: "white", border: "1px solid #E8E8E5", animation: "confirmIn 0.5s cubic-bezier(0.16,1,0.3,1)" }}>
              <div className="flex items-center justify-center flex-shrink-0" style={{ width: "48px", height: "48px", borderRadius: "16px", backgroundColor: "#040033" }}>
                <span style={{ fontFamily: "'Archivo Black', sans-serif", fontSize: "15px", color: "white", letterSpacing: "0.04em" }}>{offer.initials}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p style={{ fontFamily: "'Archivo', sans-serif", fontWeight: 600, fontSize: "15px", color: "#040033" }}>{offer.driverName}</p>
                <p className="truncate" style={{ fontFamily: "'Courier Prime', monospace", fontSize: "11px", color: "#626A76", marginTop: "2px" }}>
                  {offer.rating} ★ · {offer.vehicle}
                </p>
              </div>
              <div className="text-right flex-shrink-0">
                <p style={{ fontFamily: "'Archivo Black', sans-serif", fontSize: "18px", color: "#040033", lineHeight: 1 }}>EGP {offer.price}</p>
                <p style={{ fontFamily: "'Courier Prime', monospace", fontSize: "10px", color: "#626A76", marginTop: "3px" }}>{offer.etaMin} min away</p>
              </div>
            </div>
          )}
          <div className="px-5 py-2.5 rounded-2xl" style={{ backgroundColor: "rgba(18,83,250,0.08)", animation: "confirmIn 0.5s cubic-bezier(0.16,1,0.3,1) 0.1s both" }}>
            <span style={{ fontFamily: "'Archivo Black', sans-serif", fontSize: "16px", color: "#1253FA" }}>Order #{orderId}</span>
          </div>
          <button
            onClick={onDone}
            className="w-full max-w-sm rounded-2xl flex items-center justify-center active:scale-[0.97] cursor-pointer"
            style={{ backgroundColor: "#1253FA", padding: "16px", border: "none", marginTop: "8px", animation: "confirmIn 0.5s cubic-bezier(0.16,1,0.3,1) 0.2s both", transition: "transform 0.2s ease" }}
          >
            <span style={{ fontFamily: "'Archivo Black', sans-serif", fontSize: "15px", color: "white", letterSpacing: "0.02em" }}>Done</span>
          </button>
        </>
      ) : (
        <div className="w-full max-w-sm flex flex-col gap-3 mt-2" style={fade(0.4)}>
          {steps.map((st, i) => {
            const current = !st.done && steps.slice(0, i).every((x) => x.done);
            return (
              <div key={st.label} className="flex items-center gap-3">
                <div
                  className="flex items-center justify-center flex-shrink-0 rounded-full"
                  style={{ width: "22px", height: "22px", backgroundColor: st.done ? "#1253FA" : "transparent", border: st.done ? "none" : `2px solid ${current ? "#1253FA" : "#D8D9D4"}` }}
                >
                  {st.done ? <CheckRounded sx={{ fontSize: 14, color: "white" }} /> : current ? <span className="w-2 h-2 rounded-full" style={{ backgroundColor: "#1253FA", animation: "confirmPulse 1.2s ease-in-out infinite" }} /> : null}
                </div>
                <span style={{ fontFamily: "'Archivo', sans-serif", fontWeight: st.done || current ? 600 : 500, fontSize: "14px", color: st.done || current ? "#040033" : "#8A919C" }}>{st.label}</span>
              </div>
            );
          })}
        </div>
      )}

      <style>{`
        @keyframes confirmSpin { to { transform: rotate(360deg); } }
        @keyframes confirmPulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.4; transform: scale(1.4); } }
        @keyframes confirmIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}

/* ═════════════════════════════════════════��══════
   MAIN COMPONENT
   ════════════════════════════════════════════════ */
export interface BookingPreset {
  /** On-demand or rental, picked on Home. */
  category: BookingCategory;
  /** The "Later" pill was tapped: open the date and time picker straight away. */
  openSchedule?: boolean;
  /** A vehicle tapped on Home. */
  vehicle?: string;
}

export function TruckSelectorMap({ onBack, preset }: { onBack?: () => void; preset?: BookingPreset }) {
  const { user, isGuest } = useAuth();
  // A guest (no user yet) is the non-B2B path by definition, so it gets the
  // same shorter individual flow - not just for the right copy, but because
  // registering mid-flow turns them into an individual user without
  // resetting `step`: if that switched TOTAL_STEPS/STEP_TITLES out from
  // under the step they were already on, STEP_TITLES[step - 1] could read
  // past the end of the (now-shorter-or-differently-shaped) array.
  const isIndividual = user?.type !== "business";
  const TOTAL_STEPS = isIndividual ? 3 : 4;
  const STEP_TITLES = isIndividual ? STEP_TITLES_INDIVIDUAL : STEP_TITLES_BUSINESS;

  // Rental opens straight on the step that holds its scheduling (day / month pickers).
  const firstStep = preset?.category === "rental" ? 2 : 1;
  const [step, setStep] = useState(firstStep);
  const [prevStep, setPrevStep] = useState(firstStep);
  const [selected, setSelected] = useState<string>(preset?.vehicle ?? "pickup");
  const [config, setConfig] = useState<string>("closed");
  const [weightKg, setWeightKg] = useState(0);
  const [schedule, setSchedule] = useState<{ mode: "now" | "schedule"; date?: Date; time?: string }>({ mode: "now" });
  const [proofOfDelivery, setProofOfDelivery] = useState(true);
  const [pickupLocations, setPickupLocations] = useState<AddedLocation[]>([]);
  const [dropoffStops, setDropoffStops] = useState<DropoffStop[]>([]);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [showBidding, setShowBidding] = useState(false);
  const [showRegisterGate, setShowRegisterGate] = useState(false);
  const [acceptedOffer, setAcceptedOffer] = useState<Offer | null>(null);
  const [clientOffer, setClientOffer] = useState<number | null>(null);
  const startsLater = !!preset?.openSchedule && preset.category === "on-demand";
  const [showScheduleModal, setShowScheduleModal] = useState(startsLater);
  const [bookingType, setBookingType] = useState<BookingTypeState>({
    ...INITIAL_BOOKING_STATE,
    category: preset?.category ?? INITIAL_BOOKING_STATE.category,
    onDemandMode: startsLater ? "schedule" : "now",
  });
  const { snapFraction, sheetEl, onPointerDown, onPointerMove, onPointerUp, expandTo } = useBottomSheet();

  // Booking starts at "where to", which needs room: open the sheet part-way.
  useEffect(() => {
    expandTo(preset?.category === "rental" ? SNAP_FULL : SNAP_MID);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentStep = STEP_TITLES[step - 1];

  const goTo = (s: number) => {
    setPrevStep(step);
    setStep(s);
    // auto-expand sheet when going to steps with more content
    if (s >= 2 && snapFraction < SNAP_MID) {
      expandTo(SNAP_MID);
    }
  };

  const onCTA = () => {
    if (step < TOTAL_STEPS) {
      goTo(step + 1);
    } else if (isGuest) {
      haptic("light");
      // Order's complete, but a guest hasn't registered yet - gate it here,
      // before live bidding opens and starts showing driver prices.
      setShowRegisterGate(true);
    } else {
      // Final step - open live bidding
      haptic("light");
      setShowBidding(true);
    }
  };

  const onBackClick = () => {
    if (step > 1) goTo(step - 1);
    else if (onBack) onBack();
  };

  const ctaLabel = step === TOTAL_STEPS ? "Confirm Booking" : "Continue";

  /* ── Step content renderer ──
     Individual reuses every piece business does except vehicle
     config and cargo weight - it just skips straight from picking a
     vehicle to pickup/drop-off, one step shorter overall. */
  const vehicleStepContent = (
    <>
      {/* ── Booking Type Selector ── */}
      <BookingTypeSelector
        simple={!!preset}
        state={bookingType}
        onChange={(newState) => {
          setBookingType(newState);
          // Sync schedule state for on-demand mode
          if (newState.category === "on-demand") {
            if (newState.onDemandMode === "now") {
              setSchedule({ mode: "now" });
            }
          }
        }}
        onOpenScheduleModal={() => {
          setBookingType({ ...bookingType, onDemandMode: "schedule" });
          setShowScheduleModal(true);
        }}
        scheduleSummary={
          schedule.mode === "schedule" && schedule.date
            ? `${schedule.date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })} at ${schedule.time}`
            : null
        }
      />

      {/* ── Section divider ── */}
      <div className="flex items-center gap-3 my-4 flex-shrink-0">
        <div className="flex-1" style={{ height: "1px", backgroundColor: "#E8E8E5" }} />
        <span style={{ fontFamily: "'Courier Prime', monospace", fontSize: "10px", color: "#626A76", letterSpacing: "0.1em", textTransform: "uppercase" }}>Vehicle</span>
        <div className="flex-1" style={{ height: "1px", backgroundColor: "#E8E8E5" }} />
      </div>

      {/* ── Truck Selection ── */}
      <div className="flex-shrink-0">
        <div
          className="flex gap-[9px] py-3 overflow-x-auto"
          style={{ scrollSnapType: "x mandatory", paddingBottom: "8px", WebkitOverflowScrolling: "touch" }}
        >
          <VehicleCarouselSelectable selected={selected} onSelect={setSelected} />
        </div>
      </div>

      {isIndividual ? (
        <>
          {/* ── Section divider ── */}
          <div className="flex items-center gap-3 my-4 flex-shrink-0">
            <div className="flex-1" style={{ height: "1px", backgroundColor: "#E8E8E5" }} />
            <span style={{ fontFamily: "'Courier Prime', monospace", fontSize: "10px", color: "#626A76", letterSpacing: "0.1em", textTransform: "uppercase" }}>Delivery</span>
            <div className="flex-1" style={{ height: "1px", backgroundColor: "#E8E8E5" }} />
          </div>
          <ProofOfDeliveryToggle value={proofOfDelivery} onChange={setProofOfDelivery} />
        </>
      ) : (
        <>
          {/* ── Section divider ── */}
          <div className="flex items-center gap-3 my-4 flex-shrink-0">
            <div className="flex-1" style={{ height: "1px", backgroundColor: "#E8E8E5" }} />
            <span style={{ fontFamily: "'Courier Prime', monospace", fontSize: "10px", color: "#626A76", letterSpacing: "0.1em", textTransform: "uppercase" }}>Configuration</span>
            <div className="flex-1" style={{ height: "1px", backgroundColor: "#E8E8E5" }} />
          </div>
          <TruckConfigGrid selected={config} onSelect={setConfig} />
        </>
      )}
    </>
  );

  const weightStepContent = (
    <>
      {/* ── Weight ── */}
      <WeightInput value={weightKg} onChange={setWeightKg} vehicleType={selected} />

      {/* ── POD Toggle ── */}
      <div className="flex items-center gap-3 my-5 flex-shrink-0">
        <div className="flex-1" style={{ height: "1px", backgroundColor: "#E8E8E5" }} />
        <span style={{ fontFamily: "'Courier Prime', monospace", fontSize: "10px", color: "#626A76", letterSpacing: "0.1em", textTransform: "uppercase" }}>Delivery</span>
        <div className="flex-1" style={{ height: "1px", backgroundColor: "#E8E8E5" }} />
      </div>
      <ProofOfDeliveryToggle value={proofOfDelivery} onChange={setProofOfDelivery} />
    </>
  );

  const pickupDropoffContent = (
    <>
      {/* ── Pickup ── */}
      <div className="flex items-center gap-2 mb-3 flex-shrink-0">
        <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: "#040033", border: "2px solid white", boxShadow: "0 0 0 1.5px #040033" }} />
        <span style={{ fontFamily: "'Courier Prime', monospace", fontSize: "10px", color: "#626A76", letterSpacing: "0.1em", textTransform: "uppercase" }}>Pickup Locations</span>
      </div>
      <PickupStepInline value={pickupLocations} onChange={setPickupLocations} />

      {/* ── Section divider ── */}
      <div className="flex items-center gap-3 my-5 flex-shrink-0">
        <div className="flex-1" style={{ height: "1px", backgroundColor: "#E8E8E5" }} />
        <span style={{ fontFamily: "'Courier Prime', monospace", fontSize: "10px", color: "#626A76", letterSpacing: "0.1em", textTransform: "uppercase" }}>Drop-off Stops</span>
        <div className="flex-1" style={{ height: "1px", backgroundColor: "#E8E8E5" }} />
      </div>

      {/* ── Drop-off ── */}
      <DropoffStops value={dropoffStops} onChange={setDropoffStops} />
    </>
  );

  const reviewContent = (
    <ReviewStepInline
      truckId={selected}
      configId={config}
      weightKg={weightKg}
      schedule={schedule}
      deliverySettings={proofOfDelivery}
      dropoffStops={dropoffStops}
      pickupLocations={pickupLocations}
      clientOffer={clientOffer}
      onClientOfferChange={setClientOffer}
      showCargoDetails={!isIndividual}
    />
  );

  const renderStepContent = () => {
    switch (step) {
      case 1:
        return pickupDropoffContent;
      case 2:
        return vehicleStepContent;
      case 3:
        return isIndividual ? reviewContent : weightStepContent;
      case 4:
        return reviewContent;
      default:
        return null;
    }
  };

  /* ── Header (steps 2+) with title/subtitle ── */
  const renderStepHeader = () => {
    if (step === 1) return null;
    return (
      <>
        <StepIndicator step={step} total={TOTAL_STEPS} />
        <h2
          className="flex-shrink-0"
          style={{
            fontFamily: "'Archivo Black', sans-serif",
            fontSize: "20px",
            color: "#040033",
            lineHeight: "1.15",
            marginBottom: "4px",
          }}
        >
          {currentStep.title}
        </h2>
        <p
          className="flex-shrink-0"
          style={{
            fontFamily: "'Courier Prime', monospace",
            color: "#626A76",
            fontSize: "12px",
            marginBottom: "16px",
          }}
        >
          {currentStep.subtitle}
        </p>
      </>
    );
  };

  const fabBottom = `calc(${snapFraction * 100}dvh + 16px)`;

  return (
    <div className="fixed inset-0 w-full overflow-hidden" style={{ backgroundColor: "#F5F5F3" }}>
      <div className="absolute inset-0 z-0"><BookingMap /></div>
      <TopBar onBack={onBack} />
      <LocationFAB bottomOffset={fabBottom} />

      {/* Bottom Sheet */}
      <div
        ref={sheetEl}
        className="absolute left-0 right-0 z-20"
        style={{
          bottom: 0,
          height: `${snapFraction * 100}dvh`,
          transition: "height 0.35s cubic-bezier(0.4,0,0.2,1)",
          borderRadius: "24px 24px 0 0",
          backgroundColor: "rgba(245,245,243,0.95)",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
          boxShadow: "0 -4px 30px rgba(0,0,0,0.08)",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        {/* Drag handle */}
        <div
          className="flex justify-center pt-3 pb-2 flex-shrink-0 cursor-grab active:cursor-grabbing touch-none"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <div className="w-9 h-1 rounded-full" style={{ backgroundColor: "#C8C8C5" }} />
        </div>

        {/* Sheet body */}
        <div className="flex-1 flex flex-col px-4" style={{ minHeight: 0, overflow: "hidden" }}>
          {step > 1 && <BackButton onClick={onBackClick} />}

          <div className="flex-1 overflow-y-auto" style={{ minHeight: 0 }}>
            <StepTransition stepKey={step}>
              {renderStepHeader()}
              {renderStepContent()}
            </StepTransition>
            <div style={{ height: "8px" }} />
          </div>
        </div>

        {/* Sticky CTA */}
        <div
          className="flex-shrink-0 px-4 pt-2.5"
          style={{
            paddingBottom: "max(env(safe-area-inset-bottom, 0px), 12px)",
            borderTop: "1px solid rgba(232,232,229,0.6)",
            backgroundColor: "#F5F5F3",
          }}
        >
          <CTAButton label={ctaLabel} onClick={onCTA} />
        </div>
      </div>

      {showScheduleModal && (
        <ScheduleModal
          value={{ date: schedule.date, time: schedule.time }}
          onConfirm={({ date, time }) => {
            setSchedule({ mode: "schedule", date, time });
            setShowScheduleModal(false);
          }}
          onClose={() => setShowScheduleModal(false)}
        />
      )}

      {showBidding && (
        <BiddingScreen
          vehicleId={selected}
          start={toLatLng(PICKUP)}
          end={toLatLng(DROPOFF)}
          initialOffer={clientOffer ?? undefined}
          onCancel={() => setShowBidding(false)}
          onAccept={(offer) => {
            setAcceptedOffer(offer);
            setShowBidding(false);
            setShowConfirmation(true);
          }}
        />
      )}

      {showConfirmation && (
        <ConfirmationOverlay
          offer={acceptedOffer}
          onDone={() => { setShowConfirmation(false); setAcceptedOffer(null); goTo(1); onBack?.(); }}
        />
      )}

      {showRegisterGate && (
        <div className="fixed inset-0 z-50">
          <IndividualSignup
            introTitle="One last step"
            introSubtitle="Create your account to confirm this booking and see your matched drivers' prices."
            onBack={() => setShowRegisterGate(false)}
            onComplete={() => { setShowRegisterGate(false); setShowBidding(true); }}
          />
        </div>
      )}
    </div>
  );
}
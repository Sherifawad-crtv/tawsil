import { useSheetExit } from "../lib/useSheetExit";
import { Button } from "./Button";
import CalendarTodayRounded from "./icons/CalendarTodayRounded";
import AccessTimeRounded from "./icons/AccessTimeRounded";
import ChevronRightRounded from "./icons/ChevronRightRounded";
import { formatDate, formatTime } from "../lib/format";
import { truckTypeLabel } from "../lib/constants";
import type { Order } from "../lib/types";

const MONO = "'Courier Prime', monospace";

function waitedLabel(order: Order) {
  const entry = order.statusHistory.find((h) => h.toStatus === "Assigned");
  if (!entry) return "just now";
  const hours = Math.max(0, Math.round((Date.now() - new Date(entry.timestamp).getTime()) / 3_600_000));
  return hours < 1 ? "just now" : `${hours}h ago`;
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <p style={{ fontFamily: MONO, fontSize: "10px", letterSpacing: "0.06em", textTransform: "uppercase", color: "#626A76" }}>{label}</p>
      <div style={{ fontFamily: "'Archivo', sans-serif", fontWeight: 600, fontSize: "13.5px", color: "#040033", marginTop: "2px" }}>{children}</div>
    </div>
  );
}

/**
 * The popup for an order that has just been assigned: what it is, where it goes and when,
 * then Accept or Decline. "Later" (or tapping outside) leaves it waiting in Pending.
 */
export default function OrderOfferSheet({
  order,
  contractorName,
  position,
  total,
  onAccept,
  onDecline,
  onLater,
  onViewDetails,
}: {
  order: Order;
  contractorName: string;
  position: number;
  total: number;
  onAccept: () => void;
  onDecline: () => void;
  onLater: () => void;
  onViewDetails: () => void;
}) {
  const { closing, close } = useSheetExit();
  const later = () => close(onLater);

  const pickup = order.waypoints[0];
  const dropoff = order.waypoints[order.waypoints.length - 1];
  const extra = order.waypoints.length - 2;
  const load = [order.weightKg ? `${order.weightKg.toLocaleString("en-US")} kg` : null, order.hours ? `${order.hours} h` : null, order.km ? `${order.km} km` : null].filter(Boolean).join(" · ");

  return (
    <div
      className={`fixed inset-0 z-[60] flex items-end justify-center ${closing ? "mo-backdrop-out" : "mo-backdrop-in"}`}
      style={{ backgroundColor: "rgba(4,0,51,0.5)", backdropFilter: "blur(6px)" }}
      onClick={later}
    >
      <div
        className={`relative w-full max-w-lg rounded-t-[28px] flex flex-col ${closing ? "mo-sheet-out" : "mo-sheet-in"}`}
        style={{ backgroundColor: "white", maxHeight: "92dvh", paddingBottom: "max(calc(env(safe-area-inset-bottom, 16px) + 16px), 28px)" }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label={`New order ${order.id}`}
      >
        <div className="flex justify-center pt-2.5 pb-1 flex-shrink-0">
          <div className="w-10 h-1.5 rounded-full" style={{ backgroundColor: "#D8D9D4" }} />
        </div>

        <div className="overflow-y-auto px-5 pt-2 flex flex-col gap-4" style={{ overscrollBehavior: "contain" }}>
          <div className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: "#1253FA", animation: "offerPulse 1.8s ease-in-out infinite" }} />
              <span style={{ fontFamily: MONO, fontSize: "11px", letterSpacing: "0.08em", textTransform: "uppercase", color: "#1253FA" }}>
                New order{total > 1 ? ` · ${position} of ${total}` : ""}
              </span>
            </span>
            <button
              onClick={later}
              className="cursor-pointer active:opacity-60"
              style={{ border: "none", background: "none", fontFamily: "'Archivo', sans-serif", fontWeight: 700, fontSize: "13px", color: "#6B7280", padding: "4px 2px" }}
            >
              Later
            </button>
          </div>

          <div>
            <p style={{ fontFamily: "'Archivo Black', sans-serif", fontSize: "22px", color: "#040033", lineHeight: 1.15 }}>#{order.id}</p>
            <p style={{ fontFamily: MONO, fontSize: "12px", color: "#626A76", marginTop: "4px" }}>
              Assigned {waitedLabel(order)} by {contractorName}
            </p>
          </div>

          {pickup && dropoff && (
            <div className="rounded-[18px] p-4 flex gap-3" style={{ backgroundColor: "#F5F5F3" }}>
              <div className="flex flex-col items-center pt-1">
                <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: "#040033", border: "2px solid #F5F5F3", boxShadow: "0 0 0 1.5px #040033" }} />
                <div className="flex-1 w-px my-1.5" style={{ backgroundColor: "#D8D9D4" }} />
                <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: "#1253FA", border: "2px solid #F5F5F3", boxShadow: "0 0 0 1.5px #1253FA" }} />
              </div>
              <div className="flex-1 min-w-0 flex flex-col gap-3">
                <div>
                  <p style={{ fontFamily: MONO, fontSize: "10px", letterSpacing: "0.06em", textTransform: "uppercase", color: "#626A76" }}>Pickup</p>
                  <p style={{ fontFamily: "'Archivo', sans-serif", fontWeight: 600, fontSize: "14px", color: "#040033" }}>{pickup.address}</p>
                </div>
                <div>
                  <p style={{ fontFamily: MONO, fontSize: "10px", letterSpacing: "0.06em", textTransform: "uppercase", color: "#626A76" }}>
                    Drop-off{extra > 0 ? ` · +${extra} more stop${extra > 1 ? "s" : ""}` : ""}
                  </p>
                  <p style={{ fontFamily: "'Archivo', sans-serif", fontWeight: 600, fontSize: "14px", color: "#040033" }}>{dropoff.address}</p>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-x-4 gap-y-3.5">
            <Fact label="Pickup time">
              <span className="flex items-center gap-1.5 flex-wrap">
                <span className="flex items-center gap-1"><CalendarTodayRounded sx={{ fontSize: 13, color: "#626A76" }} />{formatDate(order.pickupAt)}</span>
                <span className="flex items-center gap-1"><AccessTimeRounded sx={{ fontSize: 13, color: "#626A76" }} />{formatTime(order.pickupAt)}</span>
              </span>
            </Fact>
            <Fact label="Truck">{truckTypeLabel(order)} · {order.truckPlate}</Fact>
            <Fact label="Trip">{order.tripType}{load ? ` · ${load}` : ""}</Fact>
            <Fact label="Client">{order.clientName}</Fact>
          </div>

          {order.podRequired && (
            <p className="rounded-xl px-3 py-2" style={{ backgroundColor: "rgba(18,83,250,0.08)", fontFamily: MONO, fontSize: "11.5px", color: "#1253FA" }}>
              Proof of delivery is required for this order.
            </p>
          )}

          <button
            onClick={onViewDetails}
            className="self-start flex items-center gap-0.5 cursor-pointer active:opacity-60"
            style={{ border: "none", background: "none", padding: 0, fontFamily: "'Archivo', sans-serif", fontWeight: 700, fontSize: "13px", color: "#1253FA" }}
          >
            View full details <ChevronRightRounded sx={{ fontSize: 15 }} />
          </button>
        </div>

        <div className="flex flex-col gap-2.5 px-5 pt-4 flex-shrink-0">
          <Button onClick={onAccept}>Accept Order</Button>
          <Button variant="secondary" onClick={onDecline}>Decline</Button>
        </div>
      </div>
      <style>{`@keyframes offerPulse { 0%,100% { opacity: 1; } 50% { opacity: 0.35; } }`}</style>
    </div>
  );
}

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { useDataStore } from "./store";
import { getAwaitingResponse } from "./selectors";
import OrderOfferSheet from "../components/OrderOfferSheet";
import ConfirmSheet from "../components/ConfirmSheet";
import { haptic } from "./haptics";

const KEY = "tawsil-driver-offers-later";

/** Orders the driver chose to decide on later: they stay in Pending, but don't pop up again this session. */
function loadLater(): Set<string> {
  try {
    return new Set(JSON.parse(sessionStorage.getItem(KEY) ?? "[]") as string[]);
  } catch {
    return new Set();
  }
}

interface OffersValue {
  /** Opens the accept/decline popup for one order (the card's "View & Respond"). */
  openOffer: (orderId: string) => void;
}

const OffersContext = createContext<OffersValue | null>(null);

export function useOffers() {
  const ctx = useContext(OffersContext);
  if (!ctx) throw new Error("useOffers must be used within OfferProvider");
  return ctx;
}

/**
 * The new-order popup. An order that has been assigned and not yet answered pops up
 * by itself (oldest first, one at a time), and can be opened again from its card.
 */
export function OfferProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const { orders, profile, respondToOrder } = useDataStore();
  const [openId, setOpenId] = useState<string | null>(null);
  const [declining, setDeclining] = useState(false);
  const [later, setLater] = useState(loadLater);

  const awaiting = useMemo(() => getAwaitingResponse(orders), [orders]);
  const order = openId ? awaiting.find((o) => o.id === openId) : undefined;

  // Closed because it was answered somewhere else.
  useEffect(() => {
    if (openId && !order) setOpenId(null);
  }, [openId, order]);

  // The next unanswered order pops up on its own, a moment after the last one is dealt with.
  useEffect(() => {
    if (openId || declining) return;
    const next = awaiting.find((o) => !later.has(o.id));
    if (!next) return;
    const t = window.setTimeout(() => setOpenId(next.id), 700);
    return () => window.clearTimeout(t);
  }, [awaiting, later, openId, declining]);

  const decideLater = useCallback((id: string) => {
    setLater((cur) => {
      const next = new Set(cur).add(id);
      try {
        sessionStorage.setItem(KEY, JSON.stringify([...next]));
      } catch {
        /* session storage unavailable: the popup may return, which is harmless */
      }
      return next;
    });
    setOpenId(null);
  }, []);

  const value = useMemo<OffersValue>(
    () => ({
      openOffer: (orderId) => {
        setLater((cur) => {
          const next = new Set(cur);
          next.delete(orderId);
          return next;
        });
        setOpenId(orderId);
      },
    }),
    []
  );

  return (
    <OffersContext.Provider value={value}>
      {children}
      {order && (
        <OrderOfferSheet
          order={order}
          contractorName={profile.contractorName}
          position={awaiting.findIndex((o) => o.id === order.id) + 1}
          total={awaiting.length}
          onAccept={() => {
            haptic("success");
            respondToOrder(order.id, "accept");
            setOpenId(null);
          }}
          onDecline={() => setDeclining(true)}
          onLater={() => decideLater(order.id)}
          onViewDetails={() => {
            decideLater(order.id);
            navigate(`/orders/${order.id}`);
          }}
        />
      )}
      {order && declining && (
        <ConfirmSheet
          title="Decline this order?"
          body={`It goes back to ${profile.contractorName} to be given to someone else. You won't be able to get it back.`}
          confirmLabel="Decline Order"
          onConfirm={() => {
            respondToOrder(order.id, "decline");
            setDeclining(false);
            setOpenId(null);
          }}
          onCancel={() => setDeclining(false)}
        />
      )}
    </OffersContext.Provider>
  );
}

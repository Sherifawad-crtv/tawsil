import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { ALL_ORDERS, DRIVER_PROFILE } from "./mockData";
import { loadAccount } from "./account";
import type { Order, DriverProfile, Language } from "./types";

interface DataStoreValue {
  orders: Order[];
  profile: DriverProfile;
  language: Language;
  setLanguage: (l: Language) => void;
  /** Marks a trip file slot as captured - the Driver app owns submitting these (Contractor's Order Details is read-only for exactly this reason). */
  /** Accepting keeps the order assigned to this driver; declining sends it back to the contractor, so it leaves the driver's list. */
  respondToOrder: (orderId: string, response: "accept" | "decline") => void;
  captureFile: (orderId: string, slot: "odometerBeforeUrl" | "odometerAfterUrl" | "additionalImage") => void;
}

const DataStoreContext = createContext<DataStoreValue | null>(null);

export function DataStoreProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[]>(ALL_ORDERS);
  const [language, setLanguage] = useState<Language>("en");
  const [profile] = useState(() => loadAccount() ?? DRIVER_PROFILE);

  const value = useMemo<DataStoreValue>(
    () => ({
      orders,
      profile,
      language,
      setLanguage,
      respondToOrder: (orderId, response) =>
        setOrders((cur) =>
          response === "decline" ? cur.filter((o) => o.id !== orderId) : cur.map((o) => (o.id === orderId ? { ...o, accepted: true } : o))
        ),
      captureFile: (orderId, slot) =>
        setOrders((cur) =>
          cur.map((o) => {
            if (o.id !== orderId) return o;
            if (slot === "additionalImage") {
              return { ...o, files: { ...o.files, additionalImages: [...o.files.additionalImages, `capture-${Date.now()}.jpg`] } };
            }
            return { ...o, files: { ...o.files, [slot]: `capture-${Date.now()}.jpg` } };
          })
        ),
    }),
    [orders, language, profile]
  );

  return <DataStoreContext.Provider value={value}>{children}</DataStoreContext.Provider>;
}

export function useDataStore() {
  const ctx = useContext(DataStoreContext);
  if (!ctx) throw new Error("useDataStore must be used within DataStoreProvider");
  return ctx;
}

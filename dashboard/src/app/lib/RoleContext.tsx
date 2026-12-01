import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { Role } from "./types";
import { useDataStore } from "./store";

const ROLES: Role[] = ["Sales", "Supply", "Operations", "Admin", "Executive"];

const STORAGE_KEY = "tawsil-dashboard-preview-role";

/**
 * Demo/QA aid only: opening the app with ?role=Supply previews another persona
 * (and remembers it for the tab). There is no on-screen control for it. Real
 * sign-in replaces this - the role then comes only from the account.
 */
function previewRole(): Role | null {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get("role");
    const wanted = ROLES.find((r) => r.toLowerCase() === (fromUrl ?? "").toLowerCase());
    if (wanted) {
      sessionStorage.setItem(STORAGE_KEY, wanted);
      return wanted;
    }
    const saved = sessionStorage.getItem(STORAGE_KEY);
    return ROLES.find((r) => r === saved) ?? null;
  } catch {
    return null;
  }
}

interface RoleContextValue {
  role: Role;
}

const RoleContext = createContext<RoleContextValue | null>(null);

/** The signed-in account decides the role: it is what scopes every list, number and button. */
export function RoleProvider({ children }: { children: ReactNode }) {
  const { currentUser } = useDataStore();
  const preview = useMemo(previewRole, []);
  return <RoleContext.Provider value={{ role: preview ?? currentUser.role }}>{children}</RoleContext.Provider>;
}

export function useRole() {
  const ctx = useContext(RoleContext);
  if (!ctx) throw new Error("useRole must be used within RoleProvider");
  return ctx;
}

export { ROLES };

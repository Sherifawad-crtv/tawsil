/**
 * Which app this is, and whether the person has been through the welcome screen.
 * Contractor and driver are separate apps, so picking the other role sends the person to
 * the other app, whose address is VITE_CONTRACTOR_APP_URL / VITE_DRIVER_APP_URL (see .env.example).
 */
export type Role = "contractor" | "driver";

export const THIS_ROLE: Role = "contractor";

const KEY = `tawsil-${THIS_ROLE}-role-chosen`;

export function hasChosenRole(): boolean {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export function markRoleChosen() {
  try {
    localStorage.setItem(KEY, "1");
  } catch {
    // Storage can be unavailable (private mode) - the welcome screen just shows again next launch.
  }
}

export function resetRole() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Best effort.
  }
}

/** An app's address, or undefined when it has not been set. */
export function appUrlFor(role: Role): string | undefined {
  const url = role === "contractor" ? import.meta.env.VITE_CONTRACTOR_APP_URL : import.meta.env.VITE_DRIVER_APP_URL;
  return typeof url === "string" && url.trim() ? url.trim() : undefined;
}

export const ROLE_LABEL: Record<Role, string> = { contractor: "Contractor", driver: "Driver" };

import type { ContractorProfile } from "./types";

/** The profile created at signup, kept on the device. Removing it (log out) sends the person back to the welcome screen. */
const KEY = "tawsil-contractor-account";

export function loadAccount(): ContractorProfile | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? ({ ...JSON.parse(raw) } as ContractorProfile) : null;
  } catch {
    return null;
  }
}

export function saveAccount(profile: ContractorProfile) {
  try {
    localStorage.setItem(KEY, JSON.stringify(profile));
  } catch {
    // Storage can be unavailable (private mode): the session works, it just won't survive a reload.
  }
}

export function clearAccount() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Best effort.
  }
}

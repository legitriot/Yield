import { BrewLogEntry, BrewMethodId, CoffeeBean, Language, ThemeMode, UnitSystem } from '../types/brew';

const GUEST_STORAGE_KEY = 'yield_guest_workspace_v1';

export interface GuestWorkspaceState {
  lang?: Language;
  theme?: ThemeMode;
  unitSystem?: UnitSystem;
  pinnedMethods?: BrewMethodId[];
  beans?: CoffeeBean[];
  logs?: BrewLogEntry[];
  activeMethodId?: BrewMethodId;
  activeRecipeId?: string;
  activeBeanId?: string;
}

export function loadGuestWorkspace(): GuestWorkspaceState | null {
  try {
    const raw = window.localStorage.getItem(GUEST_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed as GuestWorkspaceState;
  } catch {
    return null;
  }
}

export function saveGuestWorkspace(state: GuestWorkspaceState): void {
  try {
    window.localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode security errors
  }
}

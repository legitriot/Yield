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
  cleanedSeedDefaultsV2?: boolean;
}

function isGujiWamenaBean(bean: CoffeeBean): boolean {
  return bean.id === 'bean-guji-wamena' || bean.name.toLowerCase().includes('guji wamena');
}

export function loadGuestWorkspace(): GuestWorkspaceState | null {
  try {
    const raw = window.localStorage.getItem(GUEST_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return null;

    const state = parsed as GuestWorkspaceState;
    if (!state.cleanedSeedDefaultsV2) {
      const cleanedBeans = Array.isArray(state.beans)
        ? state.beans.filter((bean) => !isGujiWamenaBean(bean))
        : state.beans;
      const cleanedLogs = Array.isArray(state.logs)
        ? state.logs.filter((entry) => typeof entry.id === 'string' && entry.id.startsWith('brew-'))
        : state.logs;
      const firstActiveBean = Array.isArray(cleanedBeans)
        ? cleanedBeans.find((b) => !b.archived)
        : undefined;
      const nextActiveBeanId =
        state.activeBeanId === 'bean-guji-wamena'
          ? firstActiveBean?.id ?? ''
          : state.activeBeanId;

      const migrated: GuestWorkspaceState = {
        ...state,
        beans: cleanedBeans,
        logs: cleanedLogs,
        activeBeanId: nextActiveBeanId,
        cleanedSeedDefaultsV2: true,
      };
      saveGuestWorkspace(migrated);
      return migrated;
    }

    return state;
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

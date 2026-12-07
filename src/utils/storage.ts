import {
  BrewConfig,
  BrewLogEntry,
  BrewMethodId,
  CoffeeBean,
  DialInSnapshot,
  GrinderModel,
  Language,
  ThemeMode,
  UnitSystem,
} from '../types/brew';

const GUEST_STORAGE_KEY = 'yield_guest_workspace_v1';
const LOCAL_DIAL_IN_KEY = 'yield_dialin_memory_v1';
const ACTIVE_TIMER_SESSION_KEY = 'yield_active_timer_v1';

export interface GuestWorkspaceState {
  lang?: Language;
  theme?: ThemeMode;
  unitSystem?: UnitSystem;
  grinderModel?: GrinderModel;
  pinnedMethods?: BrewMethodId[];
  beans?: CoffeeBean[];
  logs?: BrewLogEntry[];
  activeMethodId?: BrewMethodId;
  activeRecipeId?: string;
  activeBeanId?: string;
  lastConfig?: BrewConfig;
  cleanedSeedDefaultsV2?: boolean;
}

export interface LocalDialInMemory {
  lastConfig?: BrewConfig;
  byKey: Record<string, DialInSnapshot>;
}

export interface PersistedTimerState {
  configKey: string;
  elapsedMsByStep: Record<string, number>;
  runningStepId: string | null;
  focusedStepId: string | null;
  overtimeMs: number;
  finalChimePlayed: boolean;
  savedAtEpochMs: number;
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

export function loadDialInMemory(): LocalDialInMemory {
  try {
    const raw = window.localStorage.getItem(LOCAL_DIAL_IN_KEY);
    if (!raw) return { byKey: {} };
    const parsed = JSON.parse(raw) as Partial<LocalDialInMemory>;
    return {
      lastConfig: parsed.lastConfig,
      byKey: parsed.byKey && typeof parsed.byKey === 'object' ? parsed.byKey : {},
    };
  } catch {
    return { byKey: {} };
  }
}

export function saveDialInMemory(memory: LocalDialInMemory): void {
  try {
    window.localStorage.setItem(LOCAL_DIAL_IN_KEY, JSON.stringify(memory));
  } catch {
    // Ignore storage errors
  }
}

export function loadPersistedTimer(): PersistedTimerState | null {
  try {
    const raw = window.sessionStorage.getItem(ACTIVE_TIMER_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedTimerState>;
    if (!parsed || typeof parsed.configKey !== 'string') return null;
    return {
      configKey: parsed.configKey,
      elapsedMsByStep:
        parsed.elapsedMsByStep && typeof parsed.elapsedMsByStep === 'object'
          ? parsed.elapsedMsByStep
          : {},
      runningStepId: typeof parsed.runningStepId === 'string' ? parsed.runningStepId : null,
      focusedStepId: typeof parsed.focusedStepId === 'string' ? parsed.focusedStepId : null,
      overtimeMs: typeof parsed.overtimeMs === 'number' && Number.isFinite(parsed.overtimeMs) ? parsed.overtimeMs : 0,
      finalChimePlayed: Boolean(parsed.finalChimePlayed),
      savedAtEpochMs:
        typeof parsed.savedAtEpochMs === 'number' ? parsed.savedAtEpochMs : Date.now(),
    };
  } catch {
    return null;
  }
}

export function savePersistedTimer(state: PersistedTimerState | null): void {
  try {
    if (!state) {
      window.sessionStorage.removeItem(ACTIVE_TIMER_SESSION_KEY);
    } else {
      window.sessionStorage.setItem(ACTIVE_TIMER_SESSION_KEY, JSON.stringify(state));
    }
  } catch {
    // Ignore storage errors
  }
}

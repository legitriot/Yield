import {
  BrewConfig,
  BrewLogEntry,
  BrewMethodId,
  CoffeeBean,
  DialInSnapshot,
  GrinderModel,
  GrindLevelId,
  Language,
  ThemeMode,
  UnitSystem,
} from '../types/brew';
import {
  MAX_BACKUP_BEANS,
  MAX_BACKUP_DIAL_IN_ENTRIES,
  MAX_BACKUP_LOGS,
  isSafeRecordKey,
  sanitizeBean,
  sanitizeBrewLog,
  sanitizeDialInMap,
  sanitizePreferences,
} from './backup';

const GUEST_STORAGE_KEY = 'yield_guest_workspace_v1';
const LOCAL_DIAL_IN_KEY = 'yield_dialin_memory_v1';
const ACTIVE_TIMER_SESSION_KEY = 'yield_active_timer_v1';

const VALID_METHODS = new Set<BrewMethodId>([
  'v60',
  'origami',
  'chemex',
  'pulsar',
  'espresso',
  'aeropress',
  'clever',
  'kalita',
  'french-press',
]);
const VALID_GRINDS = new Set<GrindLevelId>([
  'extra-fine',
  'fine',
  'medium-fine',
  'medium',
  'medium-coarse',
  'coarse',
]);
const ID_PATTERN = /^[a-zA-Z0-9_\-]+$/;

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

function sanitizeBrewConfig(raw: unknown): BrewConfig | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const c = raw as Record<string, unknown>;
  if (!VALID_METHODS.has(c.methodId as BrewMethodId)) return undefined;
  if (typeof c.recipeId !== 'string') return undefined;
  const recipeId = c.recipeId.trim().replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, 64);
  if (!recipeId || !ID_PATTERN.test(recipeId)) return undefined;
  if (!VALID_GRINDS.has(c.grindLevel as GrindLevelId)) return undefined;

  const beanId =
    typeof c.beanId === 'string' && c.beanId.length <= 128 && (c.beanId === '' || ID_PATTERN.test(c.beanId))
      ? c.beanId
      : '';
  const clamp = (val: unknown, min: number, max: number, fallback: number) => {
    const n = typeof val === 'number' ? val : Number(val);
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
  };

  return {
    methodId: c.methodId as BrewMethodId,
    recipeId,
    beanId,
    grindLevel: c.grindLevel as GrindLevelId,
    grinderClicks: clamp(c.grinderClicks, 0, 200, 20),
    doseGrams: clamp(c.doseGrams, 1, 250, 15),
    ratio: clamp(c.ratio, 0.5, 30, 16),
    waterTempC: clamp(c.waterTempC, 0, 100, 93),
    targetTimeSec: clamp(c.targetTimeSec, 1, 3600, 180),
  };
}

function sanitizeElapsedMsMap(raw: unknown): Record<string, number> {
  const result: Record<string, number> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return result;
  let count = 0;
  for (const key of Object.keys(raw as Record<string, unknown>)) {
    if (!isSafeRecordKey(key) || key.length > 64 || !ID_PATTERN.test(key)) continue;
    const val = (raw as Record<string, unknown>)[key];
    if (typeof val === 'number' && Number.isFinite(val) && val >= 0 && val <= 86_400_000) {
      result[key] = val;
      count += 1;
      if (count >= 50) break;
    }
  }
  return result;
}

export function loadGuestWorkspace(): GuestWorkspaceState | null {
  try {
    const raw = window.localStorage.getItem(GUEST_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;

    const rawState = parsed as Record<string, unknown>;
    const prefs = sanitizePreferences(rawState);
    const beans = Array.isArray(rawState.beans)
      ? rawState.beans
          .slice(0, MAX_BACKUP_BEANS)
          .map((item, idx) => sanitizeBean(item, idx))
          .filter((b): b is CoffeeBean => b !== null)
      : undefined;
    const logs = Array.isArray(rawState.logs)
      ? rawState.logs
          .slice(0, MAX_BACKUP_LOGS)
          .map((item, idx) => sanitizeBrewLog(item, idx))
          .filter((l): l is BrewLogEntry => l !== null)
      : undefined;

    const state: GuestWorkspaceState = {
      ...prefs,
      beans,
      logs,
      lastConfig: sanitizeBrewConfig(rawState.lastConfig),
      cleanedSeedDefaultsV2: rawState.cleanedSeedDefaultsV2 === true,
    };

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
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { byKey: {} };
    }
    const obj = parsed as Record<string, unknown>;
    return {
      lastConfig: sanitizeBrewConfig(obj.lastConfig),
      byKey: sanitizeDialInMap(obj.byKey, MAX_BACKUP_DIAL_IN_ENTRIES) ?? {},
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
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    const obj = parsed as Record<string, unknown>;
    if (typeof obj.configKey !== 'string' || obj.configKey.length > 128) return null;
    return {
      configKey: obj.configKey,
      elapsedMsByStep: sanitizeElapsedMsMap(obj.elapsedMsByStep),
      runningStepId: typeof obj.runningStepId === 'string' ? obj.runningStepId.slice(0, 64) : null,
      focusedStepId: typeof obj.focusedStepId === 'string' ? obj.focusedStepId.slice(0, 64) : null,
      overtimeMs:
        typeof obj.overtimeMs === 'number' && Number.isFinite(obj.overtimeMs) && obj.overtimeMs >= 0
          ? obj.overtimeMs
          : 0,
      finalChimePlayed: Boolean(obj.finalChimePlayed),
      savedAtEpochMs:
        typeof obj.savedAtEpochMs === 'number' && Number.isFinite(obj.savedAtEpochMs)
          ? obj.savedAtEpochMs
          : Date.now(),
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

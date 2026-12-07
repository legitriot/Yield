import {
  BeanProcess,
  BeanRoast,
  BrewLogEntry,
  BrewMethodId,
  CoffeeBean,
  DialInSnapshot,
  ExtractionBalance,
  GrinderModel,
  GrindLevelId,
  Language,
  ThemeMode,
  UnitSystem,
} from '../types/brew';

export interface YieldBackupPreferences {
  lang?: Language;
  theme?: ThemeMode;
  unitSystem?: UnitSystem;
  grinderModel?: GrinderModel;
  pinnedMethods?: BrewMethodId[];
  activeMethodId?: BrewMethodId;
  activeRecipeId?: string;
  activeBeanId?: string;
}

export interface YieldBackupData {
  format: 'yield-backup';
  version: 1;
  exportedAt: string;
  preferences?: YieldBackupPreferences;
  beans: CoffeeBean[];
  logs: BrewLogEntry[];
  dialInByKey?: Record<string, DialInSnapshot>;
}

export type BackupImportMode = 'merge' | 'replace';

export const MAX_BACKUP_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

const ID_PATTERN = /^[a-zA-Z0-9_\-]+$/;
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
const VALID_THEMES = new Set<ThemeMode>(['light', 'dark', 'pastel', 'system']);
const VALID_UNITS = new Set<UnitSystem>(['metric', 'imperial']);
const VALID_GRINDER_MODELS = new Set<GrinderModel>(['c40', 'c40-redclix']);
const VALID_GRINDS = new Set<GrindLevelId>([
  'extra-fine',
  'fine',
  'medium-fine',
  'medium',
  'medium-coarse',
  'coarse',
]);
const VALID_PROCESSES = new Set<BeanProcess>(['washed', 'natural', 'honey', 'anaerobic']);
const VALID_ROASTS = new Set<BeanRoast>(['light', 'medium', 'dark']);
const VALID_BALANCES = new Set<ExtractionBalance>(['under', 'balanced', 'over']);

function sanitizeId(raw: unknown, fallbackPrefix: string, index: number): string {
  if (typeof raw === 'string') {
    const cleaned = raw.trim().replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, 128);
    if (cleaned.length >= 1 && ID_PATTERN.test(cleaned)) {
      return cleaned;
    }
  }
  return `${fallbackPrefix}-${Date.now()}-${index}`;
}

function clampString(raw: unknown, maxLength: number, fallback = ''): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim().slice(0, maxLength);
  return trimmed.length > 0 ? trimmed : fallback;
}

function clampNumber(raw: unknown, min: number, max: number, fallback: number): number {
  const num = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function sanitizeIsoDate(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim().slice(0, 20);
  return /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? trimmed : undefined;
}

function sanitizeIsoTimestamp(raw: unknown): string {
  if (typeof raw === 'string') {
    const trimmed = raw.trim().slice(0, 40);
    if (trimmed.length >= 10 && !Number.isNaN(Date.parse(trimmed))) {
      return trimmed;
    }
  }
  return new Date().toISOString();
}

function sanitizeBean(raw: unknown, index: number): CoffeeBean | null {
  if (!raw || typeof raw !== 'object') return null;
  const record = raw as Record<string, unknown>;
  const name = clampString(record.name, 120);
  if (!name) return null;

  return {
    id: sanitizeId(record.id, 'bean', index),
    name,
    roaster: clampString(record.roaster, 100),
    origin: clampString(record.origin, 120),
    process: VALID_PROCESSES.has(record.process as BeanProcess)
      ? (record.process as BeanProcess)
      : 'washed',
    roast: VALID_ROASTS.has(record.roast as BeanRoast) ? (record.roast as BeanRoast) : 'medium',
    roastDate: sanitizeIsoDate(record.roastDate),
    tastingNotes: clampString(record.tastingNotes, 240),
    archived: record.archived === true,
  };
}

function sanitizeBrewLog(raw: unknown, index: number): BrewLogEntry | null {
  if (!raw || typeof raw !== 'object') return null;
  const record = raw as Record<string, unknown>;
  const methodId = VALID_METHODS.has(record.methodId as BrewMethodId)
    ? (record.methodId as BrewMethodId)
    : null;
  if (!methodId) return null;

  const doseGrams = clampNumber(record.doseGrams, 1, 250, 15);
  const yieldGrams = clampNumber(record.yieldGrams, 5, 3000, 240);
  const computedRatio = Math.round((yieldGrams / doseGrams) * 100) / 100;
  const rawBeanId =
    typeof record.beanId === 'string' && record.beanId.trim().length > 0
      ? record.beanId.trim().replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, 128)
      : undefined;

  return {
    id: sanitizeId(record.id, 'brew', index),
    createdAt: sanitizeIsoTimestamp(record.createdAt ?? record.loggedAt),
    methodId,
    methodName: clampString(record.methodName, 60, methodId),
    recipeId: sanitizeId(record.recipeId, 'recipe', index).slice(0, 64),
    recipeName: clampString(record.recipeName, 100, 'Brew Recipe'),
    beanId: rawBeanId && ID_PATTERN.test(rawBeanId) ? rawBeanId : undefined,
    coffeeName: clampString(record.coffeeName, 140, 'Single Origin'),
    doseGrams,
    yieldGrams,
    ratio: clampNumber(record.ratio, 0.5, 30, Math.min(30, Math.max(0.5, computedRatio))),
    waterTempC: clampNumber(record.waterTempC, 0, 100, 93),
    grindLevel: VALID_GRINDS.has(record.grindLevel as GrindLevelId)
      ? (record.grindLevel as GrindLevelId)
      : 'medium-fine',
    grinderClicks: clampNumber(record.grinderClicks, 0, 200, 20),
    grinderModel: VALID_GRINDER_MODELS.has(record.grinderModel as GrinderModel)
      ? (record.grinderModel as GrinderModel)
      : undefined,
    actualTimeSec: clampNumber(record.actualTimeSec, 1, 3600, 180),
    targetTimeSec: clampNumber(record.targetTimeSec, 1, 3600, 180),
    balance: VALID_BALANCES.has(record.balance as ExtractionBalance)
      ? (record.balance as ExtractionBalance)
      : 'balanced',
    rating: Math.round(clampNumber(record.rating, 1, 5, 4)),
    notes: clampString(record.notes, 2000),
  };
}

function sanitizePreferences(raw: unknown): YieldBackupPreferences | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const p = raw as Record<string, unknown>;
  const prefs: YieldBackupPreferences = {};

  if (p.lang === 'en' || p.lang === 'fa') prefs.lang = p.lang;
  if (VALID_THEMES.has(p.theme as ThemeMode)) prefs.theme = p.theme as ThemeMode;
  if (VALID_UNITS.has(p.unitSystem as UnitSystem)) prefs.unitSystem = p.unitSystem as UnitSystem;
  if (VALID_GRINDER_MODELS.has(p.grinderModel as GrinderModel)) {
    prefs.grinderModel = p.grinderModel as GrinderModel;
  }

  if (Array.isArray(p.pinnedMethods)) {
    const unique: BrewMethodId[] = [];
    for (const item of p.pinnedMethods) {
      if (typeof item === 'string' && VALID_METHODS.has(item as BrewMethodId)) {
        const method = item as BrewMethodId;
        if (!unique.includes(method)) unique.push(method);
        if (unique.length === 3) break;
      }
    }
    if (unique.length > 0) prefs.pinnedMethods = unique;
  }

  if (VALID_METHODS.has(p.activeMethodId as BrewMethodId)) {
    prefs.activeMethodId = p.activeMethodId as BrewMethodId;
  }
  if (typeof p.activeRecipeId === 'string') {
    const cleanRecipe = p.activeRecipeId.trim().replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, 64);
    if (cleanRecipe.length > 0 && ID_PATTERN.test(cleanRecipe)) {
      prefs.activeRecipeId = cleanRecipe;
    }
  }
  if (typeof p.activeBeanId === 'string') {
    const cleanBean = p.activeBeanId.trim().replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, 128);
    if (cleanBean.length === 0 || ID_PATTERN.test(cleanBean)) {
      prefs.activeBeanId = cleanBean;
    }
  }

  return Object.keys(prefs).length > 0 ? prefs : undefined;
}

function sanitizeDialInMap(raw: unknown): Record<string, DialInSnapshot> | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const result: Record<string, DialInSnapshot> = {};

  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    if (!key || key.length > 160 || !val || typeof val !== 'object') continue;
    const s = val as Record<string, unknown>;
    if (typeof s.recipeId !== 'string' || s.recipeId.trim().length === 0) continue;
    result[key] = {
      recipeId: s.recipeId.trim().slice(0, 64),
      grindLevel: VALID_GRINDS.has(s.grindLevel as GrindLevelId)
        ? (s.grindLevel as GrindLevelId)
        : 'medium-fine',
      grinderClicks: clampNumber(s.grinderClicks, 0, 200, 20),
      grinderModel: VALID_GRINDER_MODELS.has(s.grinderModel as GrinderModel)
        ? (s.grinderModel as GrinderModel)
        : undefined,
      doseGrams: clampNumber(s.doseGrams, 1, 250, 15),
      ratio: clampNumber(s.ratio, 0.5, 30, 16),
      waterTempC: clampNumber(s.waterTempC, 0, 100, 93),
      targetTimeSec: clampNumber(s.targetTimeSec, 1, 3600, 180),
    };
  }

  return Object.keys(result).length > 0 ? result : undefined;
}

export function buildYieldBackupPayload(input: {
  preferences: YieldBackupPreferences;
  beans: CoffeeBean[];
  logs: BrewLogEntry[];
  dialInByKey: Record<string, DialInSnapshot>;
}): YieldBackupData {
  return {
    format: 'yield-backup',
    version: 1,
    exportedAt: new Date().toISOString(),
    preferences: input.preferences,
    beans: input.beans,
    logs: input.logs,
    dialInByKey: input.dialInByKey,
  };
}

export function downloadYieldBackupJson(payload: YieldBackupData): void {
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const datePart = new Date().toISOString().slice(0, 10);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `yield-backup-${datePart}.json`;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function parseYieldBackupJson(rawText: string): YieldBackupData | null {
  try {
    const parsed = JSON.parse(rawText) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return null;
    }

    const obj = parsed as Record<string, unknown>;
    const hasBeansArray = Array.isArray(obj.beans);
    const hasLogsArray = Array.isArray(obj.logs);
    const isMarkedBackup = obj.format === 'yield-backup';

    if (!isMarkedBackup && !hasBeansArray && !hasLogsArray) {
      return null;
    }

    const beansMap = new Map<string, CoffeeBean>();
    if (hasBeansArray) {
      (obj.beans as unknown[]).forEach((rawBean, idx) => {
        const clean = sanitizeBean(rawBean, idx);
        if (clean) beansMap.set(clean.id, clean);
      });
    }

    const logsMap = new Map<string, BrewLogEntry>();
    if (hasLogsArray) {
      (obj.logs as unknown[]).forEach((rawLog, idx) => {
        const clean = sanitizeBrewLog(rawLog, idx);
        if (clean) logsMap.set(clean.id, clean);
      });
    }

    const beans = Array.from(beansMap.values());
    const logs = Array.from(logsMap.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    const preferences = sanitizePreferences(obj.preferences);
    const dialInByKey = sanitizeDialInMap(obj.dialInByKey);

    if (
      !isMarkedBackup &&
      beans.length === 0 &&
      logs.length === 0 &&
      !preferences &&
      !dialInByKey
    ) {
      return null;
    }

    return {
      format: 'yield-backup',
      version: 1,
      exportedAt: sanitizeIsoTimestamp(obj.exportedAt),
      preferences,
      beans,
      logs,
      dialInByKey,
    };
  } catch {
    return null;
  }
}

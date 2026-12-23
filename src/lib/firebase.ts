import { getApp, getApps, initializeApp } from 'firebase/app';
import { GoogleAuthProvider, getAuth } from 'firebase/auth';
import {
  Firestore,
  Unsubscribe,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  initializeFirestore,
  limit,
  onSnapshot,
  persistentLocalCache,
  persistentMultipleTabManager,
  persistentSingleTabManager,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { BackupImportMode, YieldBackupData } from '../utils/backup';
import {
  BeanProcess,
  BeanRoast,
  BrewLogEntry,
  BrewMethodId,
  CoffeeBean,
  ExtractionBalance,
  GrinderModel,
  GrindLevelId,
  Language,
  ThemeMode,
  UnitSystem,
} from '../types/brew';

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

function isEmbeddedInIframe(): boolean {
  try {
    return typeof window !== 'undefined' && window.self !== window.top;
  } catch {
    return true;
  }
}

function createFirestoreDb(): Firestore {
  const firestoreSettings = {
    experimentalAutoDetectLongPolling: true,
    ignoreUndefinedProperties: true,
  };

  try {
    const tabManager = isEmbeddedInIframe()
      ? persistentSingleTabManager({ forceOwnership: true })
      : persistentMultipleTabManager();

    return initializeFirestore(
      app,
      {
        localCache: persistentLocalCache({ tabManager }),
        ...firestoreSettings,
      },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    try {
      return initializeFirestore(app, firestoreSettings, firebaseConfig.firestoreDatabaseId);
    } catch {
      return getFirestore(app, firebaseConfig.firestoreDatabaseId);
    }
  }
}

export const db = createFirestoreDb();
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  code?: string;
  operationType: OperationType;
  path: string | null;
}

function redactUserPath(path: string | null): string | null {
  if (!path) return null;
  return path.replace(/^users\/[^/]+/, 'users/[redacted]');
}

export function isTransientNetworkError(error: unknown): boolean {
  const msg = (error instanceof Error ? error.message : String(error)).toLowerCase();
  return (
    msg.includes('unavailable') ||
    msg.includes('client is offline') ||
    msg.includes('could not reach cloud firestore') ||
    msg.includes('the operation could not be completed') ||
    msg.includes('deadline-exceeded') ||
    msg.includes('network-request-failed')
  );
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const rawCode =
    error && typeof error === 'object' && 'code' in error && typeof error.code === 'string'
      ? error.code
      : undefined;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    ...(rawCode ? { code: rawCode } : {}),
    operationType,
    path: redactUserPath(path),
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    window.addEventListener(
      'online',
      () => {
        void testConnection();
      },
      { once: true }
    );
    return;
  }
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firestore connection check: backend currently unreachable (offline mode).');
    }
  }
}
void testConnection();

// --- Blueprint-Synchronized Sanitization Constants (verbatim from firebase-blueprint.json) ---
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

export const DEFAULT_PINNED_METHODS: BrewMethodId[] = ['v60', 'espresso', 'clever'];

function sanitizePinnedMethods(raw: unknown): BrewMethodId[] {
  if (!Array.isArray(raw)) return DEFAULT_PINNED_METHODS;
  const unique: BrewMethodId[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && VALID_METHODS.has(item as BrewMethodId)) {
      const m = item as BrewMethodId;
      if (!unique.includes(m)) unique.push(m);
      if (unique.length === 3) break;
    }
  }
  return unique.length > 0 ? unique : DEFAULT_PINNED_METHODS;
}

function sanitizeId(raw: string, fallbackPrefix: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, 128);
  if (cleaned.length >= 1 && ID_PATTERN.test(cleaned)) {
    return cleaned;
  }
  return `${fallbackPrefix}-${Date.now()}`;
}

function clampString(value: string, maxLength: number, fallback = ''): string {
  const trimmed = value.trim().slice(0, maxLength);
  return trimmed.length > 0 ? trimmed : fallback;
}

function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function sanitizeRoastDate(raw?: string): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim().slice(0, 20);
  return /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? trimmed : '';
}

export interface UserCloudPreferences {
  lang: Language;
  theme: ThemeMode;
  unitSystem: UnitSystem;
  grinderModel: GrinderModel;
  pinnedMethods: BrewMethodId[];
  activeMethodId?: BrewMethodId;
  activeRecipeId?: string;
  activeBeanId?: string;
  seededDefaults: boolean;
}

export async function ensureUserWorkspaceAndSeed(
  uid: string,
  initialPrefs: {
    lang: Language;
    theme: ThemeMode;
    unitSystem: UnitSystem;
    grinderModel: GrinderModel;
    pinnedMethods: BrewMethodId[];
    activeMethodId: BrewMethodId;
    activeRecipeId: string;
    activeBeanId: string;
  },
  seedBeans: CoffeeBean[],
  seedLogs: BrewLogEntry[]
): Promise<void> {
  const userPath = `users/${uid}`;
  const userRef = doc(db, 'users', uid);

  let needsSeed = false;

  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      const safeTheme: ThemeMode = VALID_THEMES.has(initialPrefs.theme)
        ? initialPrefs.theme
        : 'light';
      await setDoc(userRef, {
        ownerId: uid,
        lang: initialPrefs.lang === 'fa' ? 'fa' : 'en',
        darkMode: safeTheme === 'dark',
        theme: safeTheme,
        unitSystem: VALID_UNITS.has(initialPrefs.unitSystem) ? initialPrefs.unitSystem : 'metric',
        grinderModel: VALID_GRINDER_MODELS.has(initialPrefs.grinderModel)
          ? initialPrefs.grinderModel
          : 'c40',
        pinnedMethods: sanitizePinnedMethods(initialPrefs.pinnedMethods),
        activeMethodId: VALID_METHODS.has(initialPrefs.activeMethodId)
          ? initialPrefs.activeMethodId
          : 'v60',
        activeRecipeId: sanitizeId(initialPrefs.activeRecipeId, 'v60-hoffmann-1cup').slice(0, 64),
        activeBeanId: initialPrefs.activeBeanId
          ? sanitizeId(initialPrefs.activeBeanId, 'bean')
          : '',
        seededDefaults: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      needsSeed = true;
    } else {
      const data = snap.data();
      needsSeed = data?.seededDefaults !== true;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }

  if (needsSeed) {
    // Parent document /users/{uid} now exists (Master Gate satisfied)
    for (const bean of seedBeans) {
      await saveBeanToCloud(uid, bean);
    }
    for (const entry of seedLogs) {
      await saveBrewLogToCloud(uid, entry);
    }
    try {
      await updateDoc(userRef, {
        seededDefaults: true,
        updatedAt: serverTimestamp(),
      });
      try {
        window.localStorage.setItem(`yield_cloud_seed_cleaned_v2_${uid}`, '1');
      } catch {
        // Ignore storage errors
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, userPath);
    }
  }
}

/**
 * Migrates any guest-created beans and logs stored in localStorage into the
 * authenticated user's cloud workspace once per UID so local brews are never lost on sign-in.
 */
export async function migrateGuestRecordsToCloud(
  uid: string,
  guestBeans: CoffeeBean[],
  guestLogs: BrewLogEntry[]
): Promise<{ migratedBeans: number; migratedLogs: number }> {
  const migrationMarker = `yield_guest_migrated_v1_${uid}`;
  try {
    if (window.localStorage.getItem(migrationMarker) === '1') {
      return { migratedBeans: 0, migratedLogs: 0 };
    }
  } catch {
    // Continue if storage check fails
  }

  const userCreatedBeans = guestBeans.filter(
    (b) => b.id !== 'bean-el-naranjo' && b.id !== 'bean-guji-wamena'
  );
  const userCreatedLogs = guestLogs.filter(
    (entry) => typeof entry.id === 'string' && entry.id.startsWith('brew-')
  );

  let migratedBeans = 0;
  let migratedLogs = 0;

  for (const bean of userCreatedBeans) {
    const safeId = sanitizeId(bean.id, 'bean');
    const snap = await getDoc(doc(db, 'users', uid, 'beans', safeId));
    if (!snap.exists()) {
      await saveBeanToCloud(uid, bean);
      migratedBeans += 1;
    }
  }

  for (const entry of userCreatedLogs) {
    const safeId = sanitizeId(entry.id, 'brew');
    const snap = await getDoc(doc(db, 'users', uid, 'logs', safeId));
    if (!snap.exists()) {
      await saveBrewLogToCloud(uid, entry);
      migratedLogs += 1;
    }
  }

  try {
    window.localStorage.setItem(migrationMarker, '1');
  } catch {
    // Ignore storage errors
  }

  return { migratedBeans, migratedLogs };
}

export async function cleanupSeededCloudDefaults(uid: string): Promise<void> {
  const markerKey = `yield_cloud_seed_cleaned_v2_${uid}`;
  try {
    if (window.localStorage.getItem(markerKey) === '1') {
      return;
    }
  } catch {
    // Proceed if localStorage is unavailable
  }

  const beansPath = `users/${uid}/beans`;
  let remainingActiveBeanId = '';
  let removedActiveGuji = false;

  try {
    const beansSnap = await getDocs(
      query(collection(db, 'users', uid, 'beans'), where('ownerId', '==', uid), limit(100))
    );
    const gujiIds: string[] = [];
    beansSnap.forEach((docSnap) => {
      const data = docSnap.data();
      const name = typeof data.name === 'string' ? data.name : '';
      const isGuji =
        docSnap.id === 'bean-guji-wamena' || name.toLowerCase().includes('guji wamena');
      if (isGuji) {
        gujiIds.push(docSnap.id);
        removedActiveGuji = true;
      } else if (!remainingActiveBeanId && data.archived !== true) {
        remainingActiveBeanId = docSnap.id;
      }
    });

    for (const beanId of gujiIds) {
      await deleteBeanFromCloud(uid, beanId);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, beansPath);
  }

  const logsPath = `users/${uid}/logs`;
  try {
    const logsSnap = await getDocs(
      query(collection(db, 'users', uid, 'logs'), where('ownerId', '==', uid), limit(100))
    );
    const seededLogIds: string[] = [];
    logsSnap.forEach((docSnap) => {
      if (!docSnap.id.startsWith('brew-')) {
        seededLogIds.push(docSnap.id);
      }
    });

    for (const logId of seededLogIds) {
      await deleteBrewLogFromCloud(uid, logId);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, logsPath);
  }

  if (removedActiveGuji) {
    try {
      const userSnap = await getDoc(doc(db, 'users', uid));
      if (userSnap.exists() && userSnap.data()?.activeBeanId === 'bean-guji-wamena') {
        await updateUserPreferencesInCloud(uid, { activeBeanId: remainingActiveBeanId });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `users/${uid}`);
    }
  }

  try {
    window.localStorage.setItem(markerKey, '1');
  } catch {
    // Ignore storage errors
  }
}

export function subscribeUserPreferences(
  uid: string,
  onData: (prefs: UserCloudPreferences | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = `users/${uid}`;
  return onSnapshot(
    doc(db, 'users', uid),
    (snapshot) => {
      if (!snapshot.exists()) {
        onData(null);
        return;
      }
      const data = snapshot.data();
      const resolvedTheme: ThemeMode = VALID_THEMES.has(data.theme)
        ? data.theme
        : data.darkMode === true
          ? 'dark'
          : 'light';
      onData({
        lang: data.lang === 'fa' ? 'fa' : 'en',
        theme: resolvedTheme,
        unitSystem: VALID_UNITS.has(data.unitSystem) ? data.unitSystem : 'metric',
        grinderModel: VALID_GRINDER_MODELS.has(data.grinderModel) ? data.grinderModel : 'c40',
        pinnedMethods: sanitizePinnedMethods(data.pinnedMethods),
        activeMethodId: VALID_METHODS.has(data.activeMethodId) ? data.activeMethodId : undefined,
        activeRecipeId: typeof data.activeRecipeId === 'string' ? data.activeRecipeId : undefined,
        activeBeanId: typeof data.activeBeanId === 'string' ? data.activeBeanId : undefined,
        seededDefaults: Boolean(data.seededDefaults),
      });
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export function subscribeUserBeans(
  uid: string,
  onData: (beans: CoffeeBean[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = `users/${uid}/beans`;
  const q = query(collection(db, 'users', uid, 'beans'), where('ownerId', '==', uid), limit(150));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: Array<{ bean: CoffeeBean; sortMs: number }> = [];
      snapshot.forEach((docSnap) => {
        const d = docSnap.data();
        const tsMs =
          typeof d.createdAt?.toMillis === 'function' ? d.createdAt.toMillis() : Date.now();
        const roastDate = sanitizeRoastDate(typeof d.roastDate === 'string' ? d.roastDate : '');
        items.push({
          sortMs: tsMs,
          bean: {
            id: typeof d.id === 'string' ? d.id : docSnap.id,
            name: typeof d.name === 'string' ? d.name : 'Unnamed Coffee',
            roaster: typeof d.roaster === 'string' ? d.roaster : '',
            origin: typeof d.origin === 'string' ? d.origin : '',
            process: VALID_PROCESSES.has(d.process) ? d.process : 'washed',
            roast: VALID_ROASTS.has(d.roast) ? d.roast : 'medium',
            roastDate: roastDate || undefined,
            tastingNotes: typeof d.tastingNotes === 'string' ? d.tastingNotes : '',
            archived: d.archived === true,
          },
        });
      });
      items.sort((a, b) => b.sortMs - a.sortMs);
      onData(items.map((item) => item.bean));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export function subscribeUserLogs(
  uid: string,
  onData: (logs: BrewLogEntry[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = `users/${uid}/logs`;
  const q = query(collection(db, 'users', uid, 'logs'), where('ownerId', '==', uid), limit(250));
  return onSnapshot(
    q,
    (snapshot) => {
      const entries: BrewLogEntry[] = [];
      snapshot.forEach((docSnap) => {
        const d = docSnap.data();
        if (!VALID_METHODS.has(d.methodId)) return;
        entries.push({
          id: typeof d.id === 'string' ? d.id : docSnap.id,
          createdAt: typeof d.loggedAt === 'string' ? d.loggedAt : new Date().toISOString(),
          methodId: d.methodId,
          methodName: typeof d.methodName === 'string' ? d.methodName : d.methodId,
          recipeId: typeof d.recipeId === 'string' ? d.recipeId : 'v60-hoffmann-1cup',
          recipeName: typeof d.recipeName === 'string' ? d.recipeName : 'Brew Recipe',
          beanId: typeof d.beanId === 'string' && d.beanId.length > 0 ? d.beanId : undefined,
          coffeeName: typeof d.coffeeName === 'string' ? d.coffeeName : 'Single Origin',
          doseGrams: typeof d.doseGrams === 'number' ? d.doseGrams : 15,
          yieldGrams: typeof d.yieldGrams === 'number' ? d.yieldGrams : 240,
          ratio: typeof d.ratio === 'number' ? d.ratio : 16,
          waterTempC: typeof d.waterTempC === 'number' ? d.waterTempC : 93,
          grindLevel: VALID_GRINDS.has(d.grindLevel) ? d.grindLevel : 'medium-fine',
          grinderClicks: typeof d.grinderClicks === 'number' ? d.grinderClicks : 20,
          grinderModel: VALID_GRINDER_MODELS.has(d.grinderModel) ? d.grinderModel : undefined,
          actualTimeSec: typeof d.actualTimeSec === 'number' ? d.actualTimeSec : 180,
          targetTimeSec: typeof d.targetTimeSec === 'number' ? d.targetTimeSec : 180,
          balance: VALID_BALANCES.has(d.balance) ? d.balance : 'balanced',
          rating: typeof d.rating === 'number' ? d.rating : 4,
          notes: typeof d.notes === 'string' ? d.notes : '',
        });
      });
      entries.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      onData(entries);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function updateUserPreferencesInCloud(
  uid: string,
  partial: Partial<Omit<UserCloudPreferences, 'seededDefaults'>>
): Promise<void> {
  const path = `users/${uid}`;
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (partial.lang === 'en' || partial.lang === 'fa') {
    payload.lang = partial.lang;
  }
  if (partial.theme && VALID_THEMES.has(partial.theme)) {
    payload.theme = partial.theme;
    payload.darkMode = partial.theme === 'dark';
  }
  if (partial.unitSystem === 'metric' || partial.unitSystem === 'imperial') {
    payload.unitSystem = partial.unitSystem;
  }
  if (partial.grinderModel && VALID_GRINDER_MODELS.has(partial.grinderModel)) {
    payload.grinderModel = partial.grinderModel;
  }
  if (Array.isArray(partial.pinnedMethods)) {
    payload.pinnedMethods = sanitizePinnedMethods(partial.pinnedMethods);
  }
  if (partial.activeMethodId && VALID_METHODS.has(partial.activeMethodId)) {
    payload.activeMethodId = partial.activeMethodId;
  }
  if (typeof partial.activeRecipeId === 'string' && partial.activeRecipeId.length > 0) {
    payload.activeRecipeId = sanitizeId(partial.activeRecipeId, 'recipe').slice(0, 64);
  }
  if (typeof partial.activeBeanId === 'string') {
    payload.activeBeanId =
      partial.activeBeanId.length > 0 ? sanitizeId(partial.activeBeanId, 'bean') : '';
  }

  try {
    await updateDoc(doc(db, 'users', uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveBeanToCloud(uid: string, bean: CoffeeBean): Promise<void> {
  const safeId = sanitizeId(bean.id, 'bean');
  const path = `users/${uid}/beans/${safeId}`;
  const payload: Record<string, unknown> = {
    id: safeId,
    ownerId: uid,
    name: clampString(bean.name, 120, 'Single Origin'),
    roaster: clampString(bean.roaster, 100),
    origin: clampString(bean.origin, 120),
    process: VALID_PROCESSES.has(bean.process) ? bean.process : 'washed',
    roast: VALID_ROASTS.has(bean.roast) ? bean.roast : 'medium',
    roastDate: sanitizeRoastDate(bean.roastDate),
    tastingNotes: clampString(bean.tastingNotes, 240),
    archived: Boolean(bean.archived),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'users', uid, 'beans', safeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateBeanInCloud(uid: string, bean: CoffeeBean): Promise<void> {
  const safeId = sanitizeId(bean.id, 'bean');
  const path = `users/${uid}/beans/${safeId}`;
  const payload = {
    name: clampString(bean.name, 120, 'Single Origin'),
    roaster: clampString(bean.roaster, 100),
    origin: clampString(bean.origin, 120),
    process: VALID_PROCESSES.has(bean.process) ? bean.process : 'washed',
    roast: VALID_ROASTS.has(bean.roast) ? bean.roast : 'medium',
    roastDate: sanitizeRoastDate(bean.roastDate),
    tastingNotes: clampString(bean.tastingNotes, 240),
    updatedAt: serverTimestamp(),
  };

  try {
    await updateDoc(doc(db, 'users', uid, 'beans', safeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function setBeanArchivedInCloud(
  uid: string,
  beanId: string,
  archived: boolean
): Promise<void> {
  const safeId = sanitizeId(beanId, 'bean');
  const path = `users/${uid}/beans/${safeId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'beans', safeId), {
      archived: Boolean(archived),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteBeanFromCloud(uid: string, beanId: string): Promise<void> {
  const safeId = sanitizeId(beanId, 'bean');
  const path = `users/${uid}/beans/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'beans', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveBrewLogToCloud(uid: string, entry: BrewLogEntry): Promise<void> {
  const safeId = sanitizeId(entry.id, 'brew');
  const path = `users/${uid}/logs/${safeId}`;
  const payload: Record<string, unknown> = {
    id: safeId,
    ownerId: uid,
    loggedAt: clampString(entry.createdAt, 40, new Date().toISOString()),
    methodId: VALID_METHODS.has(entry.methodId) ? entry.methodId : 'v60',
    methodName: clampString(entry.methodName, 60, 'V60'),
    recipeId: sanitizeId(entry.recipeId, 'recipe').slice(0, 64),
    recipeName: clampString(entry.recipeName, 100, 'Brew Recipe'),
    coffeeName: clampString(entry.coffeeName, 140, 'Single Origin'),
    doseGrams: clampNumber(entry.doseGrams, 1, 250),
    yieldGrams: clampNumber(entry.yieldGrams, 5, 3000),
    ratio: clampNumber(entry.ratio, 0.5, 30),
    waterTempC: clampNumber(entry.waterTempC, 0, 100),
    grindLevel: VALID_GRINDS.has(entry.grindLevel) ? entry.grindLevel : 'medium-fine',
    grinderClicks: clampNumber(entry.grinderClicks, 0, 200),
    actualTimeSec: clampNumber(entry.actualTimeSec, 1, 3600),
    targetTimeSec: clampNumber(entry.targetTimeSec, 1, 3600),
    balance: VALID_BALANCES.has(entry.balance) ? entry.balance : 'balanced',
    rating: clampNumber(Math.round(entry.rating), 1, 5),
    notes: clampString(entry.notes, 2000),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (entry.beanId && entry.beanId.trim().length > 0) {
    payload.beanId = sanitizeId(entry.beanId, 'bean');
  }
  if (entry.grinderModel && VALID_GRINDER_MODELS.has(entry.grinderModel)) {
    payload.grinderModel = entry.grinderModel;
  }

  try {
    await setDoc(doc(db, 'users', uid, 'logs', safeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateBrewLogNotesInCloud(
  uid: string,
  logId: string,
  notes: string
): Promise<void> {
  const safeId = sanitizeId(logId, 'brew');
  const path = `users/${uid}/logs/${safeId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'logs', safeId), {
      notes: clampString(notes, 2000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteBrewLogFromCloud(uid: string, logId: string): Promise<void> {
  const safeId = sanitizeId(logId, 'brew');
  const path = `users/${uid}/logs/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'logs', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

function buildBeanCreatePayload(uid: string, bean: CoffeeBean, safeId: string): Record<string, unknown> {
  return {
    id: safeId,
    ownerId: uid,
    name: clampString(bean.name, 120, 'Single Origin'),
    roaster: clampString(bean.roaster, 100),
    origin: clampString(bean.origin, 120),
    process: VALID_PROCESSES.has(bean.process) ? bean.process : 'washed',
    roast: VALID_ROASTS.has(bean.roast) ? bean.roast : 'medium',
    roastDate: sanitizeRoastDate(bean.roastDate),
    tastingNotes: clampString(bean.tastingNotes, 240),
    archived: Boolean(bean.archived),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
}

function buildBrewLogCreatePayload(
  uid: string,
  entry: BrewLogEntry,
  safeId: string
): Record<string, unknown> {
  const rawLoggedAt = clampString(entry.createdAt, 40, new Date().toISOString());
  const loggedAt = rawLoggedAt.length >= 10 ? rawLoggedAt : new Date().toISOString();
  const payload: Record<string, unknown> = {
    id: safeId,
    ownerId: uid,
    loggedAt,
    methodId: VALID_METHODS.has(entry.methodId) ? entry.methodId : 'v60',
    methodName: clampString(entry.methodName, 60, 'V60'),
    recipeId: sanitizeId(entry.recipeId, 'recipe').slice(0, 64),
    recipeName: clampString(entry.recipeName, 100, 'Brew Recipe'),
    coffeeName: clampString(entry.coffeeName, 140, 'Single Origin'),
    doseGrams: clampNumber(entry.doseGrams, 1, 250),
    yieldGrams: clampNumber(entry.yieldGrams, 5, 3000),
    ratio: clampNumber(entry.ratio, 0.5, 30),
    waterTempC: clampNumber(entry.waterTempC, 0, 100),
    grindLevel: VALID_GRINDS.has(entry.grindLevel) ? entry.grindLevel : 'medium-fine',
    grinderClicks: clampNumber(entry.grinderClicks, 0, 200),
    actualTimeSec: clampNumber(entry.actualTimeSec, 1, 3600),
    targetTimeSec: clampNumber(entry.targetTimeSec, 1, 3600),
    balance: VALID_BALANCES.has(entry.balance) ? entry.balance : 'balanced',
    rating: clampNumber(Math.round(entry.rating), 1, 5),
    notes: clampString(entry.notes, 2000),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (entry.beanId && entry.beanId.trim().length > 0) {
    payload.beanId = sanitizeId(entry.beanId, 'bean');
  }
  if (entry.grinderModel && VALID_GRINDER_MODELS.has(entry.grinderModel)) {
    payload.grinderModel = entry.grinderModel;
  }

  return payload;
}

export async function importWorkspaceToCloud(
  uid: string,
  backup: YieldBackupData,
  mode: BackupImportMode,
  existingBeans: CoffeeBean[],
  existingLogs: BrewLogEntry[]
): Promise<void> {
  const BATCH_LIMIT = 400;
  const runOps = async (ops: Array<(batch: ReturnType<typeof writeBatch>) => void>, path: string) => {
    for (let i = 0; i < ops.length; i += BATCH_LIMIT) {
      const slice = ops.slice(i, i + BATCH_LIMIT);
      const batch = writeBatch(db);
      slice.forEach((fn) => fn(batch));
      try {
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    }
  };

  const fetchExistingIds = async (
    subcollection: 'beans' | 'logs',
    fallbackPrefix: string,
    fallbackItems: Array<{ id: string }>,
    maxDocs: number
  ): Promise<Set<string>> => {
    const ids = new Set<string>(fallbackItems.map((item) => sanitizeId(item.id, fallbackPrefix)));
    try {
      const snap = await getDocs(
        query(collection(db, 'users', uid, subcollection), where('ownerId', '==', uid), limit(maxDocs))
      );
      snap.forEach((docSnap) => {
        ids.add(sanitizeId(docSnap.id, fallbackPrefix));
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, `users/${uid}/${subcollection}`);
    }
    return ids;
  };

  const existingBeanIds = await fetchExistingIds('beans', 'bean', existingBeans, 500);
  const existingLogIds = await fetchExistingIds('logs', 'brew', existingLogs, 2000);

  // Upsert incoming records FIRST (both Merge and Replace modes) so a failure never wipes existing data
  const upsertOps: Array<(batch: ReturnType<typeof writeBatch>) => void> = [];
  const incomingBeanIds = new Set<string>();
  const incomingLogIds = new Set<string>();

  for (const bean of backup.beans) {
    const safeId = sanitizeId(bean.id, 'bean');
    incomingBeanIds.add(safeId);
    const ref = doc(db, 'users', uid, 'beans', safeId);
    if (existingBeanIds.has(safeId)) {
      upsertOps.push((batch) =>
        batch.update(ref, {
          name: clampString(bean.name, 120, 'Single Origin'),
          roaster: clampString(bean.roaster, 100),
          origin: clampString(bean.origin, 120),
          process: VALID_PROCESSES.has(bean.process) ? bean.process : 'washed',
          roast: VALID_ROASTS.has(bean.roast) ? bean.roast : 'medium',
          roastDate: sanitizeRoastDate(bean.roastDate),
          tastingNotes: clampString(bean.tastingNotes, 240),
          archived: Boolean(bean.archived),
          updatedAt: serverTimestamp(),
        })
      );
    } else {
      upsertOps.push((batch) => batch.set(ref, buildBeanCreatePayload(uid, bean, safeId)));
    }
  }

  for (const entry of backup.logs) {
    const safeId = sanitizeId(entry.id, 'brew');
    incomingLogIds.add(safeId);
    const ref = doc(db, 'users', uid, 'logs', safeId);
    if (existingLogIds.has(safeId)) {
      // Respect Firestore note-only update rule for existing brew logs
      upsertOps.push((batch) =>
        batch.update(ref, {
          notes: clampString(entry.notes, 2000),
          updatedAt: serverTimestamp(),
        })
      );
    } else {
      upsertOps.push((batch) => batch.set(ref, buildBrewLogCreatePayload(uid, entry, safeId)));
    }
  }

  if (upsertOps.length > 0) {
    await runOps(upsertOps, `users/${uid}`);
  }

  // Only AFTER all incoming writes succeed, delete stale docs absent from the backup in Replace mode
  if (mode === 'replace') {
    const deleteOps: Array<(batch: ReturnType<typeof writeBatch>) => void> = [];
    for (const oldBeanId of existingBeanIds) {
      if (!incomingBeanIds.has(oldBeanId)) {
        deleteOps.push((batch) => batch.delete(doc(db, 'users', uid, 'beans', oldBeanId)));
      }
    }
    for (const oldLogId of existingLogIds) {
      if (!incomingLogIds.has(oldLogId)) {
        deleteOps.push((batch) => batch.delete(doc(db, 'users', uid, 'logs', oldLogId)));
      }
    }
    if (deleteOps.length > 0) {
      await runOps(deleteOps, `users/${uid}`);
    }
  }

  if (backup.preferences) {
    await updateUserPreferencesInCloud(uid, backup.preferences);
  }
}

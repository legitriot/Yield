import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Plus,
  Settings,
  Timer,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AddBeanModal } from './components/AddBeanModal';
import { AppFooter } from './components/AppFooter';
import { BrewConfigurator } from './components/BrewConfigurator';
import { BrewJournal } from './components/BrewJournal';
import { LogBrewModal } from './components/LogBrewModal';
import { ClosedNotebookIcon, GooseneckKettleIcon } from './components/NavIcons';
import { OfflineNotice } from './components/PWAInstallControls';
import { SettingsPage } from './components/SettingsPage';
import { StepTimerList, ActiveTimerBannerState } from './components/StepTimerList';
import { SupportModal } from './components/SupportModal';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { usePWAInstall } from './hooks/usePWAInstall';
import {
  INITIAL_COFFEE_BEANS,
  INITIAL_SAMPLE_LOGS,
  calculateBrewSteps,
  convertGrinderClicks,
  getGrindById,
  getGrindClickRangeForGrinder,
  getGrindDefaultClicksForGrinder,
  getRecipeById,
  getRecipeDurationSec,
  getRecipesForMethod,
} from './data/recipes';
import { TRANSLATIONS, getRecipeLocalized } from './i18n/translations';
import {
  DEFAULT_PINNED_METHODS,
  auth,
  cleanupSeededCloudDefaults,
  deleteBeanFromCloud,
  deleteBrewLogFromCloud,
  ensureUserWorkspaceAndSeed,
  googleProvider,
  importWorkspaceToCloud,
  isTransientNetworkError,
  migrateGuestRecordsToCloud,
  saveBeanToCloud,
  saveBrewLogToCloud,
  setBeanArchivedInCloud,
  subscribeUserBeans,
  subscribeUserLogs,
  subscribeUserPreferences,
  updateBeanInCloud,
  updateBrewLogNotesInCloud,
  updateUserPreferencesInCloud,
} from './lib/firebase';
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
} from './types/brew';
import {
  BackupImportMode,
  YieldBackupData,
  buildYieldBackupPayload,
  downloadYieldBackupJson,
} from './utils/backup';
import { formatRatio, formatSeconds, formatWeight } from './utils/format';
import {
  loadDialInMemory,
  loadGuestWorkspace,
  saveDialInMemory,
  saveGuestWorkspace,
} from './utils/storage';

type ActiveTab = 'journal' | 'brew' | 'settings';
type MobileBrewPane = 'setup' | 'timer';

const THEME_META_COLORS: Record<Exclude<ThemeMode, 'system'>, string> = {
  light: '#f4f4f5',
  dark: '#111113',
  pastel: '#f5ecea',
};

function makeDialInKey(beanId: string, methodId: BrewMethodId): string {
  return `${beanId || 'default'}:${methodId}`;
}

export default function App() {
  const defaultRecipe = getRecipeById('v60-hoffmann-1cup');
  const initialGuest = useMemo(() => loadGuestWorkspace(), []);
  const initialDialIn = useMemo(() => loadDialInMemory(), []);

  const initialBeans =
    initialGuest?.beans && Array.isArray(initialGuest.beans)
      ? initialGuest.beans
      : INITIAL_COFFEE_BEANS;
  const initialLogs =
    initialGuest?.logs && Array.isArray(initialGuest.logs)
      ? initialGuest.logs
      : INITIAL_SAMPLE_LOGS;
  const initialActiveBeans = initialBeans.filter((b) => !b.archived);

  const savedLastConfig = initialDialIn.lastConfig ?? initialGuest?.lastConfig;
  const initialRecipe = savedLastConfig?.recipeId
    ? getRecipeById(savedLastConfig.recipeId)
    : initialGuest?.activeRecipeId
      ? getRecipeById(initialGuest.activeRecipeId)
      : defaultRecipe;
  const initialGrind = getGrindById(
    savedLastConfig?.grindLevel ?? initialRecipe.recommendedGrind
  );
  const initialBeanId =
    savedLastConfig?.beanId &&
    initialActiveBeans.some((b) => b.id === savedLastConfig.beanId)
      ? savedLastConfig.beanId
      : initialGuest?.activeBeanId &&
          initialActiveBeans.some((b) => b.id === initialGuest.activeBeanId)
        ? initialGuest.activeBeanId
        : initialActiveBeans[0]?.id ?? '';

  const [activeTab, setActiveTab] = useState<ActiveTab>('brew');
  const [mobileBrewPane, setMobileBrewPane] = useState<MobileBrewPane>('setup');
  const [theme, setTheme] = useState<ThemeMode>(
    initialGuest?.theme && ['light', 'dark', 'pastel', 'system'].includes(initialGuest.theme)
      ? initialGuest.theme
      : 'light'
  );
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() =>
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  );
  const initialGrinderModel: GrinderModel =
    initialGuest?.grinderModel === 'c40-redclix' ? 'c40-redclix' : 'c40';
  const [unitSystem, setUnitSystem] = useState<UnitSystem>(
    initialGuest?.unitSystem === 'imperial' ? 'imperial' : 'metric'
  );
  const [grinderModel, setGrinderModel] = useState<GrinderModel>(initialGrinderModel);
  const [pinnedMethods, setPinnedMethods] = useState<BrewMethodId[]>(
    initialGuest?.pinnedMethods && initialGuest.pinnedMethods.length > 0
      ? initialGuest.pinnedMethods
      : DEFAULT_PINNED_METHODS
  );
  const [lang, setLang] = useState<Language>(initialGuest?.lang === 'fa' ? 'fa' : 'en');
  const [logs, setLogs] = useState<BrewLogEntry[]>(initialLogs);
  const [beans, setBeans] = useState<CoffeeBean[]>(initialBeans);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [cloudError, setCloudError] = useState<Error | null>(null);
  const [workspaceReadyUid, setWorkspaceReadyUid] = useState<string | null>(null);
  const [cloudBeansLoaded, setCloudBeansLoaded] = useState(false);
  const [cloudLogsLoaded, setCloudLogsLoaded] = useState(false);
  const [isImportingData, setIsImportingData] = useState(false);

  const pwa = usePWAInstall();
  const isOnline = useOnlineStatus();

  const [dialInByKey, setDialInByKey] = useState<Record<string, DialInSnapshot>>(
    initialDialIn.byKey
  );

  const [config, setConfig] = useState<BrewConfig>(() => ({
    methodId: savedLastConfig?.methodId ?? initialGuest?.activeMethodId ?? initialRecipe.methodId,
    recipeId: initialRecipe.id,
    beanId: initialBeanId,
    grindLevel: savedLastConfig?.grindLevel ?? initialRecipe.recommendedGrind,
    grinderClicks:
      typeof savedLastConfig?.grinderClicks === 'number'
        ? savedLastConfig.grinderClicks
        : getGrindDefaultClicksForGrinder(initialGrind.id, initialGrinderModel),
    doseGrams:
      typeof savedLastConfig?.doseGrams === 'number' && savedLastConfig.doseGrams > 0
        ? savedLastConfig.doseGrams
        : initialRecipe.defaultDose,
    ratio:
      typeof savedLastConfig?.ratio === 'number' && savedLastConfig.ratio > 0
        ? savedLastConfig.ratio
        : initialRecipe.ratio,
    waterTempC:
      typeof savedLastConfig?.waterTempC === 'number'
        ? savedLastConfig.waterTempC
        : initialRecipe.waterTempC,
    targetTimeSec:
      typeof savedLastConfig?.targetTimeSec === 'number' && savedLastConfig.targetTimeSec > 0
        ? savedLastConfig.targetTimeSec
        : getRecipeDurationSec(initialRecipe),
  }));

  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [isAddBeanModalOpen, setIsAddBeanModalOpen] = useState(false);
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);
  const [editingBean, setEditingBean] = useState<CoffeeBean | null>(null);
  const [beanModalSource, setBeanModalSource] = useState<'brew' | 'journal' | 'log'>('brew');
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [hasScrolledPastRecipe, setHasScrolledPastRecipe] = useState(false);
  const [capturedBrewTimeSec, setCapturedBrewTimeSec] = useState<number>(180);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastShowView, setToastShowView] = useState<boolean>(false);
  const [timerBanner, setTimerBanner] = useState<ActiveTimerBannerState>({
    isRunning: false,
    hasElapsed: false,
    isOvertime: false,
    allComplete: false,
    totalElapsedSec: 0,
    totalDurationSec: getRecipeDurationSec(initialRecipe),
    activeStepTitle: '',
  });

  const setupSectionRef = useRef<HTMLDivElement | null>(null);
  const recipeSectionRef = useRef<HTMLElement | null>(null);
  const stickyProgressWrapRef = useRef<HTMLDivElement | null>(null);
  const stickyProgressFillRef = useRef<HTMLDivElement | null>(null);
  const hydratedPrefsRef = useRef<boolean>(false);
  const grinderModelRef = useRef<GrinderModel>(initialGrinderModel);
  const lastContentTabRef = useRef<'journal' | 'brew'>('brew');
  const liveElapsedSecRef = useRef<number>(0);

  useEffect(() => {
    grinderModelRef.current = grinderModel;
  }, [grinderModel]);

  // Propagate fatal Firestore errors to ErrorBoundary
  if (cloudError) {
    throw cloudError;
  }

  const t = TRANSLATIONS[lang];
  const isCloudLoading =
    Boolean(user) &&
    (workspaceReadyUid !== user?.uid || !cloudBeansLoaded || !cloudLogsLoaded);

  const navigateToTab = (tab: ActiveTab) => {
    if (tab === 'journal' || tab === 'brew') {
      lastContentTabRef.current = tab;
    }
    setActiveTab(tab);
  };

  // Persist dial-in config & per-bean/method memory across reloads (for both guests and signed-in users)
  useEffect(() => {
    saveDialInMemory({
      lastConfig: config,
      byKey: dialInByKey,
    });
  }, [config, dialInByKey]);

  // Persist guest workspace locally whenever signed out
  useEffect(() => {
    if (!authReady || user) return;
    saveGuestWorkspace({
      lang,
      theme,
      unitSystem,
      grinderModel,
      pinnedMethods,
      beans,
      logs,
      activeMethodId: config.methodId,
      activeRecipeId: config.recipeId,
      activeBeanId: config.beanId,
      lastConfig: config,
      cleanedSeedDefaultsV2: true,
    });
  }, [authReady, user, lang, theme, unitSystem, grinderModel, pinnedMethods, beans, logs, config]);

  // Track Firebase Authentication state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) {
        setCloudBeansLoaded(false);
        setCloudLogsLoaded(false);
      } else {
        setWorkspaceReadyUid(null);
        setCloudBeansLoaded(false);
        setCloudLogsLoaded(false);
        hydratedPrefsRef.current = false;
        const guest = loadGuestWorkspace();
        setBeans(
          guest?.beans && Array.isArray(guest.beans) ? guest.beans : INITIAL_COFFEE_BEANS
        );
        setLogs(guest?.logs && Array.isArray(guest.logs) ? guest.logs : INITIAL_SAMPLE_LOGS);
      }
    });
    return () => unsubscribe();
  }, []);

  // Provision parent /users/{uid} doc, seed defaults once, and migrate any guest beans/logs to cloud
  useEffect(() => {
    if (!authReady || !user) return;
    let cancelled = false;
    let retryTimer: number | null = null;

    const initWorkspace = async () => {
      try {
        await ensureUserWorkspaceAndSeed(
          user.uid,
          {
            lang,
            theme,
            unitSystem,
            grinderModel,
            pinnedMethods,
            activeMethodId: config.methodId,
            activeRecipeId: config.recipeId,
            activeBeanId: config.beanId,
          },
          INITIAL_COFFEE_BEANS,
          INITIAL_SAMPLE_LOGS
        );
        await cleanupSeededCloudDefaults(user.uid);

        const guest = loadGuestWorkspace();
        if (guest && (Array.isArray(guest.beans) || Array.isArray(guest.logs))) {
          const { migratedBeans, migratedLogs } = await migrateGuestRecordsToCloud(
            user.uid,
            Array.isArray(guest.beans) ? guest.beans : [],
            Array.isArray(guest.logs) ? guest.logs : []
          );
          const totalMigrated = migratedBeans + migratedLogs;
          if (!cancelled && totalMigrated > 0) {
            setToastMessage(TRANSLATIONS[lang].guestMigratedToast(totalMigrated));
            setToastShowView(false);
          }
        }

        if (!cancelled) {
          setWorkspaceReadyUid(user.uid);
        }
      } catch (err) {
        if (cancelled) return;
        if (isTransientNetworkError(err)) {
          // With IndexedDB persistentLocalCache, allow listeners to attach from cache even while offline
          setWorkspaceReadyUid(user.uid);
          if (retryTimer !== null) {
            window.clearTimeout(retryTimer);
          }
          retryTimer = window.setTimeout(() => {
            if (!cancelled) {
              void initWorkspace();
            }
          }, 5000);
        } else {
          setCloudError(err instanceof Error ? err : new Error(String(err)));
        }
      }
    };

    void initWorkspace();
    const handleOnline = () => {
      if (!cancelled) {
        void initWorkspace();
      }
    };
    window.addEventListener('online', handleOnline);
    return () => {
      cancelled = true;
      if (retryTimer !== null) {
        window.clearTimeout(retryTimer);
      }
      window.removeEventListener('online', handleOnline);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, user?.uid]);

  // Attach real-time Firestore listeners once authenticated
  useEffect(() => {
    if (!authReady || !user || workspaceReadyUid !== user.uid) return;

    const unsubPrefs = subscribeUserPreferences(
      user.uid,
      (prefs) => {
        if (!prefs) return;
        const prevModel = grinderModelRef.current;
        const nextModel = prefs.grinderModel;
        setLang(prefs.lang);
        setTheme(prefs.theme);
        setUnitSystem(prefs.unitSystem);
        setGrinderModel(nextModel);
        setPinnedMethods(prefs.pinnedMethods);

        if (!hydratedPrefsRef.current) {
          hydratedPrefsRef.current = true;
          // Preserve user's locally persisted dial-in parameters if they match the active method/recipe
          const localMem = loadDialInMemory();
          if (prefs.activeMethodId || prefs.activeRecipeId || prefs.activeBeanId) {
            const targetMethod = prefs.activeMethodId ?? config.methodId;
            const targetBean = prefs.activeBeanId ?? config.beanId;
            const savedDial = localMem.byKey[makeDialInKey(targetBean, targetMethod)];
            const targetRecipe = getRecipeById(
              savedDial?.recipeId ?? prefs.activeRecipeId ?? defaultRecipe.id
            );
            const targetGrindLevel = savedDial?.grindLevel ?? targetRecipe.recommendedGrind;
            const resolvedClicks = savedDial
              ? convertGrinderClicks(
                  savedDial.grinderClicks,
                  savedDial.grinderModel ?? 'c40',
                  nextModel
                )
              : getGrindDefaultClicksForGrinder(targetGrindLevel, nextModel);
            setConfig((prev) => ({
              ...prev,
              methodId: targetMethod,
              recipeId: targetRecipe.id,
              beanId: targetBean || prev.beanId,
              grindLevel: targetGrindLevel,
              grinderClicks: resolvedClicks,
              doseGrams: savedDial?.doseGrams ?? targetRecipe.defaultDose,
              ratio: savedDial?.ratio ?? targetRecipe.ratio,
              waterTempC: savedDial?.waterTempC ?? targetRecipe.waterTempC,
              targetTimeSec: savedDial?.targetTimeSec ?? getRecipeDurationSec(targetRecipe),
            }));
          } else if (nextModel !== prevModel) {
            setConfig((prev) => ({
              ...prev,
              grinderClicks: convertGrinderClicks(prev.grinderClicks, prevModel, nextModel),
            }));
          }
        } else if (nextModel !== prevModel) {
          setConfig((prev) => ({
            ...prev,
            grinderClicks: convertGrinderClicks(prev.grinderClicks, prevModel, nextModel),
          }));
        }
      },
      (err) => {
        if (!isTransientNetworkError(err)) setCloudError(err);
      }
    );

    const unsubBeans = subscribeUserBeans(
      user.uid,
      (cloudBeans) => {
        setBeans(cloudBeans);
        setCloudBeansLoaded(true);
        const cloudActiveBeans = cloudBeans.filter((b) => !b.archived);
        setConfig((prev) => {
          if (cloudActiveBeans.length === 0) return { ...prev, beanId: '' };
          if (cloudActiveBeans.some((b) => b.id === prev.beanId)) return prev;
          return { ...prev, beanId: cloudActiveBeans[0].id };
        });
      },
      (err) => {
        if (!isTransientNetworkError(err)) setCloudError(err);
      }
    );

    const unsubLogs = subscribeUserLogs(
      user.uid,
      (cloudLogs) => {
        setLogs(cloudLogs);
        setCloudLogsLoaded(true);
      },
      (err) => {
        if (!isTransientNetworkError(err)) setCloudError(err);
      }
    );

    return () => {
      unsubPrefs();
      unsubBeans();
      unsubLogs();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, user?.uid, workspaceReadyUid]);

  // Sync language and RTL direction on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('lang', lang);
    root.setAttribute('dir', lang === 'fa' ? 'rtl' : 'ltr');
  }, [lang]);

  // Track OS/device color scheme for 'system' theme adaptation
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const update = (e?: MediaQueryListEvent) => {
      setSystemPrefersDark(e ? e.matches : mql.matches);
    };
    update();
    mql.addEventListener('change', update);
    return () => mql.removeEventListener('change', update);
  }, []);

  // Sync Light / Dark / Pastel / System theme classes and theme-color meta tag
  useEffect(() => {
    const resolvedTheme: Exclude<ThemeMode, 'system'> =
      theme === 'system' ? (systemPrefersDark ? 'dark' : 'light') : theme;
    const root = document.documentElement;
    root.classList.remove('dark', 'pastel');
    if (resolvedTheme === 'dark') {
      root.classList.add('dark');
    } else if (resolvedTheme === 'pastel') {
      root.classList.add('pastel');
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', THEME_META_COLORS[resolvedTheme]);
    }
  }, [theme, systemPrefersDark]);

  // Auto-dismiss feedback toast
  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => {
      setToastMessage(null);
      setToastShowView(false);
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  // Reveal sticky summary bar only after scrolling past Section 03 (Brew Recipe) or in Focus Mode
  useEffect(() => {
    if (activeTab !== 'brew' || isFocusMode) {
      setHasScrolledPastRecipe(false);
      return;
    }

    const updateScrollState = () => {
      if (window.scrollY <= 8) {
        setHasScrolledPastRecipe(false);
        return;
      }
      if (window.innerWidth < 1024) {
        setHasScrolledPastRecipe(mobileBrewPane === 'timer' || window.scrollY > 360);
        return;
      }
      const el = recipeSectionRef.current;
      if (!el) {
        setHasScrolledPastRecipe(false);
        return;
      }
      const rect = el.getBoundingClientRect();
      setHasScrolledPastRecipe(rect.bottom <= 16);
    };

    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, [activeTab, isFocusMode, mobileBrewPane]);

  const activeRecipe = useMemo(() => getRecipeById(config.recipeId), [config.recipeId]);
  const activeBeans = useMemo(() => beans.filter((b) => !b.archived), [beans]);
  const activeBean = useMemo(
    () => activeBeans.find((b) => b.id === config.beanId) ?? activeBeans[0],
    [activeBeans, config.beanId]
  );

  // Find the most recent logged brew for the currently selected bean (for 1-tap inline repeat)
  const lastBeanLog = useMemo(() => {
    if (!activeBean) return undefined;
    const normalizedName = activeBean.name.toLowerCase();
    return logs.find(
      (entry) =>
        entry.beanId === activeBean.id || entry.coffeeName.toLowerCase() === normalizedName
    );
  }, [logs, activeBean]);

  const localizedActiveRecipe = useMemo(
    () =>
      getRecipeLocalized(activeRecipe.id, lang, {
        name: activeRecipe.name,
        summary: activeRecipe.summary,
      }),
    [activeRecipe, lang]
  );

  const { totalWaterGrams, totalDurationSec, steps } = useMemo(
    () => calculateBrewSteps(activeRecipe, config.doseGrams, config.ratio, config.targetTimeSec),
    [activeRecipe, config.doseGrams, config.ratio, config.targetTimeSec]
  );

  // Direct DOM progress update — eliminates 10Hz root <App /> re-renders while timer ticks
  const handleProgressTick = useCallback((progress: number) => {
    const clamped = Math.max(0, Math.min(1, progress));
    if (stickyProgressWrapRef.current) {
      stickyProgressWrapRef.current.style.opacity = clamped > 0 ? '1' : '0';
      stickyProgressWrapRef.current.setAttribute('aria-valuenow', String(Math.round(clamped * 100)));
    }
    if (stickyProgressFillRef.current) {
      stickyProgressFillRef.current.style.transform = `scaleX(${clamped})`;
    }
  }, []);

  const showToast = (msg: string, withView = false) => {
    setToastMessage(msg);
    setToastShowView(withView);
  };

  const reportCloudError = (err: unknown) => {
    if (!isTransientNetworkError(err)) {
      setCloudError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const syncPrefsIfSignedIn = (
    partial: Parameters<typeof updateUserPreferencesInCloud>[1]
  ) => {
    if (user) {
      void updateUserPreferencesInCloud(user.uid, partial).catch(reportCloudError);
    }
  };

  const saveDialInSnapshot = (
    beanId: string,
    methodId: BrewMethodId,
    next: BrewConfig,
    modelOverride?: GrinderModel
  ) => {
    const key = makeDialInKey(beanId, methodId);
    setDialInByKey((prev) => ({
      ...prev,
      [key]: {
        recipeId: next.recipeId,
        grindLevel: next.grindLevel,
        grinderClicks: next.grinderClicks,
        grinderModel: modelOverride ?? grinderModel,
        doseGrams: next.doseGrams,
        ratio: next.ratio,
        waterTempC: next.waterTempC,
        targetTimeSec: next.targetTimeSec,
      },
    }));
  };

  const handleSignIn = async () => {
    if (isSigningIn) return;
    setIsSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
      showToast(t.cloudSynced);
    } catch (error) {
      const code = (error as { code?: string })?.code;
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        console.error('Google sign-in failed:', error);
        showToast(t.signInFailed);
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Sign out failed:', error);
    }
  };

  const handleChangeLang = (nextLang: Language) => {
    if (nextLang === lang) return;
    setLang(nextLang);
    syncPrefsIfSignedIn({ lang: nextLang });
  };

  const handleChangeTheme = (nextTheme: ThemeMode) => {
    if (nextTheme === theme) return;
    setTheme(nextTheme);
    syncPrefsIfSignedIn({ theme: nextTheme });
  };

  const handleChangeUnitSystem = (nextUnitSystem: UnitSystem) => {
    if (nextUnitSystem === unitSystem) return;
    setUnitSystem(nextUnitSystem);
    syncPrefsIfSignedIn({ unitSystem: nextUnitSystem });
  };

  const handleChangeGrinderModel = (nextModel: GrinderModel) => {
    if (nextModel === grinderModel) return;
    const prevModel = grinderModel;
    grinderModelRef.current = nextModel;
    setGrinderModel(nextModel);
    setConfig((prev) => {
      const convertedClicks = convertGrinderClicks(prev.grinderClicks, prevModel, nextModel);
      const next: BrewConfig = {
        ...prev,
        grinderClicks: convertedClicks,
      };
      saveDialInSnapshot(next.beanId, next.methodId, next, nextModel);
      return next;
    });
    syncPrefsIfSignedIn({ grinderModel: nextModel });
  };

  const handleSelectMethod = (methodId: BrewMethodId) => {
    if (methodId === config.methodId) return;
    const savedDial = dialInByKey[makeDialInKey(config.beanId, methodId)];
    const recipes = getRecipesForMethod(methodId);
    const nextRecipe =
      savedDial && recipes.some((r) => r.id === savedDial.recipeId)
        ? getRecipeById(savedDial.recipeId)
        : recipes[0];
    const nextGrindLevel = savedDial?.grindLevel ?? nextRecipe.recommendedGrind;
    const resolvedClicks = savedDial
      ? convertGrinderClicks(
          savedDial.grinderClicks,
          savedDial.grinderModel ?? 'c40',
          grinderModel
        )
      : getGrindDefaultClicksForGrinder(nextGrindLevel, grinderModel);

    setConfig((prev) => ({
      ...prev,
      methodId,
      recipeId: nextRecipe.id,
      grindLevel: nextGrindLevel,
      grinderClicks: resolvedClicks,
      doseGrams: savedDial?.doseGrams ?? nextRecipe.defaultDose,
      ratio: savedDial?.ratio ?? nextRecipe.ratio,
      waterTempC: savedDial?.waterTempC ?? nextRecipe.waterTempC,
      targetTimeSec: savedDial?.targetTimeSec ?? getRecipeDurationSec(nextRecipe),
    }));
    syncPrefsIfSignedIn({ activeMethodId: methodId, activeRecipeId: nextRecipe.id });
  };

  const handleTogglePinMethod = (methodId: BrewMethodId) => {
    const isPinned = pinnedMethods.includes(methodId);
    let nextPinned: BrewMethodId[];

    if (isPinned) {
      if (pinnedMethods.length <= 1) return;
      nextPinned = pinnedMethods.filter((id) => id !== methodId);
    } else if (pinnedMethods.length >= 3) {
      nextPinned = [...pinnedMethods.slice(1), methodId];
    } else {
      nextPinned = [...pinnedMethods, methodId];
    }

    setPinnedMethods(nextPinned);
    syncPrefsIfSignedIn({ pinnedMethods: nextPinned });

    if (isPinned && config.methodId === methodId && nextPinned[0]) {
      handleSelectMethod(nextPinned[0]);
    }
  };

  const handleSelectBean = (beanId: string) => {
    const savedDial = dialInByKey[makeDialInKey(beanId, config.methodId)];
    if (savedDial) {
      const targetRecipe = getRecipeById(savedDial.recipeId);
      const resolvedClicks = convertGrinderClicks(
        savedDial.grinderClicks,
        savedDial.grinderModel ?? 'c40',
        grinderModel
      );
      setConfig((prev) => ({
        ...prev,
        beanId,
        recipeId: targetRecipe.id,
        grindLevel: savedDial.grindLevel,
        grinderClicks: resolvedClicks,
        doseGrams: savedDial.doseGrams,
        ratio: savedDial.ratio,
        waterTempC: savedDial.waterTempC,
        targetTimeSec: savedDial.targetTimeSec,
      }));
    } else {
      setConfig((prev) => ({ ...prev, beanId }));
    }
    syncPrefsIfSignedIn({ activeBeanId: beanId });
  };

  const handleSelectBeanFromJournal = (beanId: string) => {
    handleSelectBean(beanId);
    setIsFocusMode(false);
    setMobileBrewPane('setup');
    navigateToTab('brew');
  };

  const openAddBeanModal = (source: 'brew' | 'journal' | 'log') => {
    setEditingBean(null);
    setBeanModalSource(source);
    setIsAddBeanModalOpen(true);
  };

  const openEditBeanModal = (bean: CoffeeBean) => {
    setEditingBean(bean);
    setBeanModalSource('journal');
    setIsAddBeanModalOpen(true);
  };

  const handleSaveBean = (bean: CoffeeBean, isEdit: boolean) => {
    setIsAddBeanModalOpen(false);
    setEditingBean(null);

    if (isEdit) {
      showToast(t.toastBeanUpdated(bean.name));
      if (user) {
        void updateBeanInCloud(user.uid, bean).catch(reportCloudError);
      } else {
        setBeans((prev) => prev.map((item) => (item.id === bean.id ? bean : item)));
      }
      return;
    }

    const shouldAutoSelect = beanModalSource !== 'journal' || !config.beanId;
    if (shouldAutoSelect) {
      setConfig((prev) => ({ ...prev, beanId: bean.id }));
    }
    showToast(t.toastBeanAdded(bean.name));

    if (user) {
      void saveBeanToCloud(user.uid, bean)
        .then(() => {
          if (shouldAutoSelect) {
            syncPrefsIfSignedIn({ activeBeanId: bean.id });
          }
        })
        .catch(reportCloudError);
    } else {
      setBeans((prev) => [bean, ...prev]);
    }
  };

  const handleArchiveBean = (beanId: string) => {
    const targetBean = beans.find((b) => b.id === beanId);
    const remainingActive = beans.filter((b) => !b.archived && b.id !== beanId);
    const nextBeanId = config.beanId === beanId ? remainingActive[0]?.id ?? '' : config.beanId;
    if (config.beanId === beanId) {
      setConfig((curr) => ({ ...curr, beanId: nextBeanId }));
    }
    showToast(t.toastBeanArchived(targetBean?.name ?? t.untitledCoffee));

    if (user) {
      void setBeanArchivedInCloud(user.uid, beanId, true)
        .then(() => {
          if (config.beanId === beanId) {
            syncPrefsIfSignedIn({ activeBeanId: nextBeanId });
          }
        })
        .catch(reportCloudError);
    } else {
      setBeans((prev) =>
        prev.map((item) => (item.id === beanId ? { ...item, archived: true } : item))
      );
    }
  };

  const handleRestoreBean = (beanId: string) => {
    const targetBean = beans.find((b) => b.id === beanId);
    const shouldSelectRestored = !config.beanId;
    if (shouldSelectRestored) {
      setConfig((curr) => ({ ...curr, beanId }));
    }
    showToast(t.toastBeanRestored(targetBean?.name ?? t.untitledCoffee));

    if (user) {
      void setBeanArchivedInCloud(user.uid, beanId, false)
        .then(() => {
          if (shouldSelectRestored) {
            syncPrefsIfSignedIn({ activeBeanId: beanId });
          }
        })
        .catch(reportCloudError);
    } else {
      setBeans((prev) =>
        prev.map((item) => (item.id === beanId ? { ...item, archived: false } : item))
      );
    }
  };

  const handleDeleteBean = (beanId: string) => {
    const remaining = beans.filter((b) => b.id !== beanId);
    const remainingActive = remaining.filter((b) => !b.archived);
    const nextBeanId = config.beanId === beanId ? remainingActive[0]?.id ?? '' : config.beanId;
    if (config.beanId === beanId) {
      setConfig((curr) => ({ ...curr, beanId: nextBeanId }));
    }
    showToast(t.toastBeanDeleted);

    if (user) {
      void deleteBeanFromCloud(user.uid, beanId)
        .then(() => {
          if (config.beanId === beanId) {
            syncPrefsIfSignedIn({ activeBeanId: nextBeanId });
          }
        })
        .catch(reportCloudError);
    } else {
      setBeans(remaining);
    }
  };

  const handleSelectRecipe = (recipeId: string) => {
    const nextRecipe = getRecipeById(recipeId);
    const nextConfig: BrewConfig = {
      ...config,
      methodId: nextRecipe.methodId,
      recipeId: nextRecipe.id,
      grindLevel: nextRecipe.recommendedGrind,
      grinderClicks: getGrindDefaultClicksForGrinder(nextRecipe.recommendedGrind, grinderModel),
      doseGrams: nextRecipe.defaultDose,
      ratio: nextRecipe.ratio,
      waterTempC: nextRecipe.waterTempC,
      targetTimeSec: getRecipeDurationSec(nextRecipe),
    };
    setConfig(nextConfig);
    saveDialInSnapshot(nextConfig.beanId, nextConfig.methodId, nextConfig);
    syncPrefsIfSignedIn({ activeMethodId: nextRecipe.methodId, activeRecipeId: nextRecipe.id });
  };

  // Preserve custom grinderClicks if still within the selected grind tier's clickRange for the active grinder
  const handleSelectGrind = (grindLevel: GrindLevelId) => {
    const [minClick, maxClick] = getGrindClickRangeForGrinder(grindLevel, grinderModel);
    const defaultClicks = getGrindDefaultClicksForGrinder(grindLevel, grinderModel);
    setConfig((prev) => {
      const keepExistingClicks = prev.grinderClicks >= minClick && prev.grinderClicks <= maxClick;
      const next: BrewConfig = {
        ...prev,
        grindLevel,
        grinderClicks: keepExistingClicks ? prev.grinderClicks : defaultClicks,
      };
      saveDialInSnapshot(next.beanId, next.methodId, next);
      return next;
    });
  };

  const updateConfigAndDialIn = (updater: (prev: BrewConfig) => BrewConfig) => {
    setConfig((prev) => {
      const next = updater(prev);
      saveDialInSnapshot(next.beanId, next.methodId, next);
      return next;
    });
  };

  const handleChangeClicks = (grinderClicks: number) => {
    updateConfigAndDialIn((prev) => ({ ...prev, grinderClicks }));
  };

  const handleChangeDose = (doseGrams: number) => {
    updateConfigAndDialIn((prev) => ({ ...prev, doseGrams }));
  };

  const handleChangeRatio = (ratio: number) => {
    updateConfigAndDialIn((prev) => ({ ...prev, ratio }));
  };

  const handleChangeTemp = (waterTempC: number) => {
    updateConfigAndDialIn((prev) => ({ ...prev, waterTempC }));
  };

  const handleChangeTargetTime = (targetTimeSec: number) => {
    updateConfigAndDialIn((prev) => ({ ...prev, targetTimeSec }));
  };

  const handleElapsedChange = useCallback((elapsedSec: number) => {
    liveElapsedSecRef.current = elapsedSec;
  }, []);

  const handleOpenLogModal = (elapsedSec?: number) => {
    const resolvedTime =
      typeof elapsedSec === 'number' && elapsedSec > 0
        ? elapsedSec
        : liveElapsedSecRef.current > 0
          ? liveElapsedSecRef.current
          : totalDurationSec;
    setCapturedBrewTimeSec(resolvedTime);
    setIsLogModalOpen(true);
  };

  const handleSaveLog = (entry: BrewLogEntry) => {
    setIsLogModalOpen(false);
    showToast(t.toastLogged(entry.coffeeName), true);

    // Record this dialed-in brew into per-(bean, method) memory for instant future recall
    const dialKey = makeDialInKey(entry.beanId ?? config.beanId, entry.methodId);
    setDialInByKey((prev) => ({
      ...prev,
      [dialKey]: {
        recipeId: entry.recipeId,
        grindLevel: entry.grindLevel,
        grinderClicks: entry.grinderClicks,
        grinderModel: entry.grinderModel ?? grinderModel,
        doseGrams: entry.doseGrams,
        ratio: entry.ratio,
        waterTempC: entry.waterTempC,
        targetTimeSec: entry.targetTimeSec,
      },
    }));

    if (user) {
      void saveBrewLogToCloud(user.uid, entry).catch(reportCloudError);
    } else {
      setLogs((prev) => [entry, ...prev]);
    }
  };

  const handleLoadSetup = (entry: BrewLogEntry) => {
    const matchedBean =
      activeBeans.find((b) => b.id === entry.beanId) ??
      activeBeans.find((b) => b.name.toLowerCase() === entry.coffeeName.toLowerCase());

    const nextBeanId = matchedBean?.id ?? config.beanId;
    const loadedRecipe = getRecipeById(entry.recipeId);
    const convertedClicks = convertGrinderClicks(
      entry.grinderClicks,
      entry.grinderModel ?? 'c40',
      grinderModel
    );
    const nextConfig: BrewConfig = {
      methodId: entry.methodId,
      recipeId: entry.recipeId,
      beanId: nextBeanId || config.beanId,
      grindLevel: entry.grindLevel,
      grinderClicks: convertedClicks,
      doseGrams: entry.doseGrams,
      ratio: entry.ratio,
      waterTempC: entry.waterTempC ?? loadedRecipe.waterTempC,
      targetTimeSec: entry.targetTimeSec || getRecipeDurationSec(loadedRecipe),
    };
    setConfig(nextConfig);
    saveDialInSnapshot(nextConfig.beanId, nextConfig.methodId, nextConfig);
    syncPrefsIfSignedIn({
      activeMethodId: entry.methodId,
      activeRecipeId: entry.recipeId,
      activeBeanId: nextBeanId,
    });
    setIsFocusMode(false);
    setMobileBrewPane('timer');
    navigateToTab('brew');
    const methodLabel = t.methodNames[entry.methodId]?.name ?? entry.methodName;
    showToast(t.toastLoaded(methodLabel, formatWeight(entry.doseGrams, unitSystem)));
  };

  const handleEnterFocusMode = () => {
    setMobileBrewPane('timer');
    if (!isFocusMode) {
      setIsFocusMode(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleToggleSetupFromSticky = () => {
    setIsFocusMode(false);
    if (window.innerWidth < 1024) {
      setMobileBrewPane('setup');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (setupSectionRef.current) {
      setupSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleUpdateNotes = (id: string, notes: string) => {
    showToast(t.toastNotesUpdated);

    if (user) {
      void updateBrewLogNotesInCloud(user.uid, id, notes).catch(reportCloudError);
    } else {
      setLogs((prev) => prev.map((item) => (item.id === id ? { ...item, notes } : item)));
    }
  };

  const handleDeleteLog = (id: string) => {
    showToast(t.toastDeleted);

    if (user) {
      void deleteBrewLogFromCloud(user.uid, id).catch(reportCloudError);
    } else {
      setLogs((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const handleInstallPWA = async () => {
    const accepted = await pwa.install();
    if (accepted) {
      showToast(t.pwaInstalledToast);
    }
  };

  const handleExportJson = () => {
    const payload = buildYieldBackupPayload({
      preferences: {
        lang,
        theme,
        unitSystem,
        grinderModel,
        pinnedMethods,
        activeMethodId: config.methodId,
        activeRecipeId: config.recipeId,
        activeBeanId: config.beanId,
      },
      beans,
      logs,
      dialInByKey,
    });
    downloadYieldBackupJson(payload);
    showToast(t.exportDoneToast);
  };

  const handleImportJson = async (
    backup: YieldBackupData,
    mode: BackupImportMode
  ): Promise<boolean> => {
    if (isImportingData) return false;
    setIsImportingData(true);
    try {
      const nextBeans =
        mode === 'replace'
          ? backup.beans
          : (() => {
              const map = new Map<string, CoffeeBean>(beans.map((b) => [b.id, b]));
              backup.beans.forEach((b) => map.set(b.id, b));
              return Array.from(map.values());
            })();

      const nextLogs =
        mode === 'replace'
          ? backup.logs
          : (() => {
              const map = new Map<string, BrewLogEntry>(logs.map((l) => [l.id, l]));
              backup.logs.forEach((l) => map.set(l.id, l));
              return Array.from(map.values()).sort(
                (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
              );
            })();

      // Persist to cloud FIRST so UI state never diverges if a write fails
      if (user) {
        await importWorkspaceToCloud(user.uid, backup, mode, beans, logs);
      } else {
        setBeans(nextBeans);
        setLogs(nextLogs);
      }

      if (backup.dialInByKey) {
        setDialInByKey((prev) =>
          mode === 'replace' ? backup.dialInByKey ?? {} : { ...prev, ...backup.dialInByKey }
        );
      } else if (mode === 'replace') {
        setDialInByKey({});
      }

      const prefs = backup.preferences;
      if (prefs?.lang) setLang(prefs.lang);
      if (prefs?.theme) setTheme(prefs.theme);
      if (prefs?.unitSystem) setUnitSystem(prefs.unitSystem);
      if (prefs?.grinderModel && prefs.grinderModel !== grinderModel) {
        const prevModel = grinderModel;
        const nextModel = prefs.grinderModel;
        grinderModelRef.current = nextModel;
        setGrinderModel(nextModel);
        setConfig((prev) => ({
          ...prev,
          grinderClicks: convertGrinderClicks(prev.grinderClicks, prevModel, nextModel),
        }));
      }
      if (prefs?.pinnedMethods && prefs.pinnedMethods.length > 0) {
        setPinnedMethods(prefs.pinnedMethods);
      }

      const nextActiveBeans = nextBeans.filter((b) => !b.archived);
      const preferredBeanId =
        prefs?.activeBeanId && nextActiveBeans.some((b) => b.id === prefs.activeBeanId)
          ? prefs.activeBeanId
          : nextActiveBeans.some((b) => b.id === config.beanId)
            ? config.beanId
            : nextActiveBeans[0]?.id ?? '';

      if (prefs?.activeMethodId || prefs?.activeRecipeId || preferredBeanId !== config.beanId) {
        const targetMethod = prefs?.activeMethodId ?? config.methodId;
        const targetRecipe = getRecipeById(prefs?.activeRecipeId ?? config.recipeId);
        setConfig((prev) => ({
          ...prev,
          methodId: targetMethod,
          recipeId: targetRecipe.id,
          beanId: preferredBeanId,
        }));
      }

      const feedbackLang = prefs?.lang ?? lang;
      showToast(TRANSLATIONS[feedbackLang].importDoneToast(backup.beans.length, backup.logs.length));
      return true;
    } catch {
      showToast(t.importFailedToast);
      return false;
    } finally {
      setIsImportingData(false);
    }
  };

  const showStickySummary = activeTab === 'brew' && (isFocusMode || hasScrolledPastRecipe);
  const showFloatingActiveTimer = activeTab !== 'brew' && (timerBanner.isRunning || timerBanner.hasElapsed);

  return (
    <div className="min-h-screen bg-bg text-ink transition-colors duration-150 flex flex-col">
      {/* Top Bar — Clean 3-Zone Contract: Wordmark, Unified Nav Tabs, Top-Right Log CTA + Settings */}
      <header className="border-b border-line bg-surface">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3 sm:gap-6">
          {/* Zone 1: Brand Wordmark ("Yield.") */}
          <button
            type="button"
            onClick={() => navigateToTab('brew')}
            dir="ltr"
            className="inline-flex items-center text-lg font-bold tracking-tight text-ink whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>
              Yield<span className="text-accent">.</span>
            </span>
          </button>

          {/* Zone 2: Desktop Primary Nav Tabs — Journal & Brew */}
          <nav
            aria-label={t.aria.primaryNav}
            className="hidden md:flex items-center gap-8 text-sm font-medium"
          >
            <button
              type="button"
              onClick={() => navigateToTab('journal')}
              aria-current={activeTab === 'journal' ? 'page' : undefined}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                activeTab === 'journal'
                  ? 'text-ink border-accent'
                  : 'text-ink-muted border-transparent hover:text-ink'
              }`}
            >
              {t.navJournal}
            </button>
            <button
              type="button"
              onClick={() => navigateToTab('brew')}
              aria-current={activeTab === 'brew' ? 'page' : undefined}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                activeTab === 'brew'
                  ? 'text-ink border-accent'
                  : 'text-ink-muted border-transparent hover:text-ink'
              }`}
            >
              {t.navBrew}
            </button>
          </nav>

          {/* Zone 3: Compact Pill Log CTA + Circular Settings Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleOpenLogModal()}
              aria-haspopup="dialog"
              aria-expanded={isLogModalOpen}
              className={`h-9 px-3.5 rounded-full bg-accent text-accent-ink text-xs font-semibold shadow-sm hover:opacity-95 active:scale-[0.98] transition-all duration-150 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                isLogModalOpen ? 'ring-2 ring-accent/40 ring-offset-2 ring-offset-surface' : ''
              }`}
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
              <span>{t.logBrew}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                activeTab === 'settings'
                  ? navigateToTab(lastContentTabRef.current)
                  : navigateToTab('settings')
              }
              aria-label={t.settingsTitle}
              aria-current={activeTab === 'settings' ? 'page' : undefined}
              title={t.settingsTitle}
              className={`h-9 w-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                activeTab === 'settings'
                  ? 'bg-accent-soft text-accent border-accent/40'
                  : 'border-line bg-surface text-ink-muted hover:text-ink hover:border-line-strong hover:bg-surface-muted'
              }`}
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Conditional Sticky Summary Bar — Direct Ref Progress Bar (Zero Root Re-renders) */}
      {activeTab === 'brew' && (
        <div
          aria-hidden={!showStickySummary}
          className={`sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur-md transition-all duration-200 ease-out overflow-hidden ${
            showStickySummary
              ? 'max-h-20 opacity-100 translate-y-0'
              : 'max-h-0 opacity-0 -translate-y-2 border-b-0 pointer-events-none'
          }`}
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2 flex items-center justify-between gap-3">
            <div className="min-w-0 text-xs text-ink-muted tabular-nums truncate">
              {activeBean && (
                <>
                  <span className="font-semibold text-ink">{activeBean.name}</span>
                  <span aria-hidden="true"> · </span>
                </>
              )}
              <span className="font-medium text-ink">{t.methodNames[config.methodId].name}</span>
              <span aria-hidden="true"> · </span>
              <span>{localizedActiveRecipe.name}</span>
              <span aria-hidden="true"> · </span>
              <span dir="ltr" className="font-mono inline-block">
                {formatWeight(config.doseGrams, unitSystem)} /{' '}
                {formatWeight(totalWaterGrams, unitSystem)} ({formatRatio(config.ratio)})
              </span>
            </div>

            <button
              type="button"
              onClick={handleToggleSetupFromSticky}
              tabIndex={showStickySummary ? 0 : -1}
              className="h-9 px-3.5 rounded-full border border-line bg-surface text-xs font-semibold text-ink hover:bg-accent-soft hover:border-accent hover:text-accent active:scale-[0.98] transition-all duration-200 ease-out inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{t.editSetup}</span>
              {isFocusMode ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronUp className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          {/* Subtle Brew Timer Progress Bar updated imperatively via refs */}
          <div
            ref={stickyProgressWrapRef}
            role="progressbar"
            aria-label="Brew progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={0}
            style={{ opacity: 0 }}
            className="absolute bottom-0 inset-x-0 h-[2px] bg-line/35 pointer-events-none transition-opacity duration-200"
          >
            <div
              ref={stickyProgressFillRef}
              className="h-full bg-accent origin-left rtl:origin-right transition-transform duration-150 ease-linear"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>
        </div>
      )}

      {/* Main Content Workspace */}
      <main
        className={`flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-5 md:py-8 ${
          activeTab === 'brew' && isFocusMode ? 'pb-28' : 'pb-8'
        }`}
      >
        {/* Settings View */}
        {activeTab === 'settings' && (
          <SettingsPage
            lang={lang}
            theme={theme}
            unitSystem={unitSystem}
            grinderModel={grinderModel}
            pinnedMethods={pinnedMethods}
            authReady={authReady}
            user={user}
            isSigningIn={isSigningIn}
            pwaInstallable={pwa.isInstallable}
            pwaInstalled={pwa.isInstalled}
            pwaPrompting={pwa.isPrompting}
            onInstallPWA={() => {
              void handleInstallPWA();
            }}
            beansCount={beans.length}
            logsCount={logs.length}
            isImportingData={isImportingData}
            onExportJson={handleExportJson}
            onImportJson={handleImportJson}
            onBack={() => navigateToTab(lastContentTabRef.current)}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onChangeTheme={handleChangeTheme}
            onChangeUnitSystem={handleChangeUnitSystem}
            onChangeGrinderModel={handleChangeGrinderModel}
            onChangeLang={handleChangeLang}
            onTogglePinMethod={handleTogglePinMethod}
            onOpenSupport={() => setIsSupportModalOpen(true)}
          />
        )}

        {/* Journal View */}
        {activeTab === 'journal' && (
          <BrewJournal
            lang={lang}
            unitSystem={unitSystem}
            grinderModel={grinderModel}
            logs={logs}
            beans={beans}
            activeBeanId={config.beanId}
            isCloudLoading={isCloudLoading}
            onOpenAddBean={() => openAddBeanModal('journal')}
            onEditBean={openEditBeanModal}
            onSelectBeanForBrew={handleSelectBeanFromJournal}
            onArchiveBean={handleArchiveBean}
            onRestoreBean={handleRestoreBean}
            onDeleteBean={handleDeleteBean}
            onLoadSetup={handleLoadSetup}
            onUpdateNotes={handleUpdateNotes}
            onDeleteLog={handleDeleteLog}
            onStartBrewing={() => navigateToTab('brew')}
          />
        )}

        {/* Brew Workspace — Kept Mounted Across Tab Switches So Active Timers Never Reset */}
        <div className={activeTab === 'brew' ? 'block' : 'hidden'} aria-hidden={activeTab !== 'brew'}>
          <h1 className="sr-only">
            {t.appName} — {t.navBrew}
          </h1>

          {/* Mobile-Only Setup / Timer Segmented Switch (Solves Inverted Scroll & Thumb Reach) */}
          <div className="lg:hidden mb-5">
            <div
              role="tablist"
              aria-label={t.navBrew}
              className="grid grid-cols-2 p-1 rounded-xl border border-line bg-surface-muted"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mobileBrewPane === 'setup'}
                onClick={() => {
                  setIsFocusMode(false);
                  setMobileBrewPane('setup');
                }}
                className={`min-h-[44px] px-3 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  mobileBrewPane === 'setup'
                    ? 'bg-tab-active text-ink shadow-sm border border-line'
                    : 'text-ink-muted hover:text-ink border border-transparent'
                }`}
              >
                {t.mobileTabSetup}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mobileBrewPane === 'timer'}
                onClick={() => setMobileBrewPane('timer')}
                className={`min-h-[44px] px-3 rounded-lg text-xs font-semibold transition-all whitespace-nowrap inline-flex items-center justify-center gap-2 cursor-pointer ${
                  mobileBrewPane === 'timer'
                    ? 'bg-tab-active text-ink shadow-sm border border-line'
                    : 'text-ink-muted hover:text-ink border border-transparent'
                }`}
              >
                <span>{t.mobileTabTimer}</span>
                {timerBanner.hasElapsed && (
                  <span dir="ltr" className="font-mono text-[11px] tabular-nums text-accent">
                    {formatSeconds(timerBanner.totalElapsedSec)}
                  </span>
                )}
              </button>
            </div>
          </div>

          <div
            className={`transition-all duration-300 ease-out ${
              isFocusMode
                ? 'max-w-3xl mx-auto'
                : 'grid grid-cols-1 lg:grid-cols-12 gap-10 items-start'
            }`}
          >
            {/* Setup Column (Left on Desktop, Setup Pane on Mobile) */}
            {!isFocusMode && (
              <div
                ref={setupSectionRef}
                className={`lg:col-span-5 ${
                  mobileBrewPane === 'setup' ? 'block' : 'hidden lg:block'
                }`}
              >
                <BrewConfigurator
                  lang={lang}
                  unitSystem={unitSystem}
                  grinderModel={grinderModel}
                  pinnedMethods={pinnedMethods}
                  config={config}
                  beans={activeBeans}
                  activeRecipe={activeRecipe}
                  lastBeanLog={lastBeanLog}
                  totalWaterGrams={totalWaterGrams}
                  totalDurationSec={totalDurationSec}
                  recipeSectionRef={recipeSectionRef}
                  onSelectMethod={handleSelectMethod}
                  onTogglePinMethod={handleTogglePinMethod}
                  onSelectBean={handleSelectBean}
                  onLoadLastBeanLog={handleLoadSetup}
                  onOpenAddBean={() => openAddBeanModal('brew')}
                  onArchiveBean={handleArchiveBean}
                  onSelectRecipe={handleSelectRecipe}
                  onSelectGrind={handleSelectGrind}
                  onChangeGrinderModel={handleChangeGrinderModel}
                  onChangeClicks={handleChangeClicks}
                  onChangeDose={handleChangeDose}
                  onChangeRatio={handleChangeRatio}
                  onChangeTemp={handleChangeTemp}
                  onChangeTargetTime={handleChangeTargetTime}
                />

                {/* Mobile Bottom Setup-to-Timer CTA */}
                <div className="lg:hidden mt-6 pt-4 border-t border-line">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileBrewPane('timer');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-accent text-accent-ink text-sm font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer"
                  >
                    <Timer className="w-4 h-4" />
                    <span>{t.mobileTabTimer}</span>
                    <ArrowRight className="w-4 h-4 rtl:-scale-x-100" />
                  </button>
                </div>
              </div>
            )}

            {/* Timer Column (Right on Desktop, Timer Pane on Mobile, Center in Focus Mode) */}
            <div
              className={
                isFocusMode
                  ? 'w-full'
                  : `lg:col-span-7 lg:sticky lg:top-16 ${
                      mobileBrewPane === 'timer' ? 'block' : 'hidden lg:block'
                    }`
              }
            >
              <StepTimerList
                lang={lang}
                unitSystem={unitSystem}
                recipe={activeRecipe}
                activeBean={activeBean}
                steps={steps}
                totalWaterGrams={totalWaterGrams}
                totalDurationSec={totalDurationSec}
                waterTempC={config.waterTempC}
                configKey={`${config.methodId}:${config.recipeId}`}
                isFocusMode={isFocusMode}
                onBrewStart={handleEnterFocusMode}
                onProgressTick={handleProgressTick}
                onTimerBannerChange={setTimerBanner}
                onElapsedChange={handleElapsedChange}
                onLogBrew={(elapsed) => handleOpenLogModal(elapsed)}
              />
            </div>
          </div>
        </div>
      </main>

      {!(activeTab === 'brew' && isFocusMode) && (
        <AppFooter
          lang={lang}
          isSignedIn={Boolean(user)}
          onOpenSupport={() => setIsSupportModalOpen(true)}
        />
      )}

      {/* Floating Active Brew Bar When Viewing Journal or Settings Mid-Brew */}
      {showFloatingActiveTimer && (
        <div className="fixed bottom-20 md:bottom-6 inset-x-4 md:inset-x-auto md:start-6 z-40">
          <button
            type="button"
            onClick={() => {
              setMobileBrewPane('timer');
              navigateToTab('brew');
            }}
            className="w-full md:w-auto min-h-[48px] px-4 py-2.5 rounded-2xl bg-deck text-deck-ink border border-deck-line shadow-lg flex items-center justify-between gap-4 hover:opacity-95 active:scale-[0.99] transition-all cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {timerBanner.isRunning && (
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full bg-deck-cta animate-pulse shrink-0"
                />
              )}
              <span dir="ltr" className="font-mono text-sm font-bold tabular-nums shrink-0">
                {formatSeconds(timerBanner.totalElapsedSec)}
              </span>
              <span className="text-xs text-deck-muted truncate max-w-[180px]">
                {timerBanner.activeStepTitle}
              </span>
            </div>
            <span className="text-xs font-semibold text-deck-ink whitespace-nowrap shrink-0 inline-flex items-center gap-1">
              <span>{t.returnToBrew}</span>
              <ArrowRight className="w-3.5 h-3.5 rtl:-scale-x-100" />
            </span>
          </button>
        </div>
      )}

      {/* Mobile Fixed Bottom Navigation Bar — Clean 2-Tab Navigation (Journal · Brew) */}
      <nav
        aria-label={t.aria.mobileNav}
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface/95 backdrop-blur-md border-t border-line pb-safe"
      >
        <div className="grid grid-cols-2 h-16 items-center">
          <button
            type="button"
            onClick={() => navigateToTab('journal')}
            aria-current={activeTab === 'journal' ? 'page' : undefined}
            className={`h-full flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
              activeTab === 'journal' ? 'text-accent font-semibold' : 'text-ink-muted'
            }`}
          >
            <ClosedNotebookIcon
              className="w-6 h-6"
              strokeWidth={activeTab === 'journal' ? 2.1 : 1.75}
            />
            <span className="text-[11px] leading-none">{t.navJournal}</span>
          </button>

          <button
            type="button"
            onClick={() => navigateToTab('brew')}
            aria-current={activeTab === 'brew' ? 'page' : undefined}
            className={`h-full flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
              activeTab === 'brew' ? 'text-accent font-semibold' : 'text-ink-muted'
            }`}
          >
            <GooseneckKettleIcon
              className="w-6 h-6"
              strokeWidth={activeTab === 'brew' ? 2.1 : 1.75}
            />
            <span className="text-[11px] leading-none">{t.navBrew}</span>
          </button>
        </div>
      </nav>

      {/* Log Brew Bottom Sheet / Modal */}
      <LogBrewModal
        isOpen={isLogModalOpen}
        lang={lang}
        unitSystem={unitSystem}
        grinderModel={grinderModel}
        config={config}
        beans={activeBeans}
        recipe={activeRecipe}
        totalWaterGrams={totalWaterGrams}
        targetTimeSec={totalDurationSec}
        capturedTimeSec={capturedBrewTimeSec}
        onClose={() => setIsLogModalOpen(false)}
        onOpenAddBean={() => openAddBeanModal('log')}
        onSave={handleSaveLog}
      />

      {/* Add / Edit Coffee Bean Bottom Sheet / Modal */}
      <AddBeanModal
        isOpen={isAddBeanModalOpen}
        lang={lang}
        editingBean={editingBean}
        onClose={() => {
          setIsAddBeanModalOpen(false);
          setEditingBean(null);
        }}
        onSave={handleSaveBean}
      />

      {/* Support Yield Modal */}
      <SupportModal
        isOpen={isSupportModalOpen}
        lang={lang}
        onClose={() => setIsSupportModalOpen(false)}
      />

      {/* Subtle Floating Notice Only When Offline */}
      <OfflineNotice
        lang={lang}
        isOnline={isOnline}
        hasFloatingTimer={showFloatingActiveTimer}
      />

      {/* Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed ${
            showFloatingActiveTimer ? 'bottom-36 md:bottom-6' : 'bottom-20 md:bottom-6'
          } end-4 sm:end-6 z-50 px-4 py-3 rounded-xl bg-deck text-deck-ink border border-deck-line text-xs font-medium shadow-lg flex items-center gap-3`}
        >
          <span>{toastMessage}</span>
          {activeTab === 'brew' && toastShowView && (
            <button
              type="button"
              onClick={() => {
                navigateToTab('journal');
                setToastMessage(null);
                setToastShowView(false);
              }}
              className="underline font-semibold text-deck-ink cursor-pointer"
            >
              {t.viewAction}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

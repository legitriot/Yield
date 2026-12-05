import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Coffee,
  Plus,
  Settings,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AddBeanModal } from './components/AddBeanModal';
import { BrewConfigurator } from './components/BrewConfigurator';
import { BrewJournal } from './components/BrewJournal';
import { LogBrewModal } from './components/LogBrewModal';
import { SettingsPage } from './components/SettingsPage';
import { StepTimerList } from './components/StepTimerList';
import {
  INITIAL_COFFEE_BEANS,
  INITIAL_SAMPLE_LOGS,
  calculateBrewSteps,
  getGrindById,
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
  isTransientNetworkError,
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
  GrindLevelId,
  Language,
  ThemeMode,
  UnitSystem,
} from './types/brew';
import { formatRatio, formatWeight } from './utils/format';
import { loadGuestWorkspace, saveGuestWorkspace } from './utils/storage';

type ActiveTab = 'journal' | 'brew' | 'settings';

const THEME_META_COLORS: Record<Exclude<ThemeMode, 'system'>, string> = {
  light: '#ffffff',
  dark: '#000000',
  pastel: '#fff5f5',
};

export default function App() {
  const defaultRecipe = getRecipeById('v60-hoffmann-1cup');
  const initialGuest = useMemo(() => loadGuestWorkspace(), []);

  const initialBeans =
    initialGuest?.beans && Array.isArray(initialGuest.beans)
      ? initialGuest.beans
      : INITIAL_COFFEE_BEANS;
  const initialLogs =
    initialGuest?.logs && Array.isArray(initialGuest.logs)
      ? initialGuest.logs
      : INITIAL_SAMPLE_LOGS;
  const initialRecipe = initialGuest?.activeRecipeId
    ? getRecipeById(initialGuest.activeRecipeId)
    : defaultRecipe;
  const initialGrind = getGrindById(initialRecipe.recommendedGrind);
  const initialActiveBeans = initialBeans.filter((b) => !b.archived);
  const initialBeanId =
    initialGuest?.activeBeanId &&
    initialActiveBeans.some((b) => b.id === initialGuest.activeBeanId)
      ? initialGuest.activeBeanId
      : initialActiveBeans[0]?.id ?? '';

  const [activeTab, setActiveTab] = useState<ActiveTab>('brew');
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
  const [unitSystem, setUnitSystem] = useState<UnitSystem>(
    initialGuest?.unitSystem === 'imperial' ? 'imperial' : 'metric'
  );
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

  const [config, setConfig] = useState<BrewConfig>(() => ({
    methodId: initialGuest?.activeMethodId ?? initialRecipe.methodId,
    recipeId: initialRecipe.id,
    beanId: initialBeanId,
    grindLevel: initialRecipe.recommendedGrind,
    grinderClicks: initialGrind.defaultClicks,
    doseGrams: initialRecipe.defaultDose,
    ratio: initialRecipe.ratio,
    waterTempC: initialRecipe.waterTempC,
    targetTimeSec: getRecipeDurationSec(initialRecipe),
  }));

  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [isAddBeanModalOpen, setIsAddBeanModalOpen] = useState(false);
  const [editingBean, setEditingBean] = useState<CoffeeBean | null>(null);
  const [beanModalSource, setBeanModalSource] = useState<'brew' | 'journal' | 'log'>('brew');
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [hasScrolledPastRecipe, setHasScrolledPastRecipe] = useState(false);
  const [brewProgress, setBrewProgress] = useState<number>(0);
  const [capturedBrewTimeSec, setCapturedBrewTimeSec] = useState<number>(180);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastShowView, setToastShowView] = useState<boolean>(false);

  const recipeSectionRef = useRef<HTMLElement | null>(null);
  const hydratedPrefsRef = useRef<boolean>(false);
  const lastContentTabRef = useRef<'journal' | 'brew'>('brew');
  const liveElapsedSecRef = useRef<number>(0);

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
    setIsFocusMode(false);
    setActiveTab(tab);
  };

  // Persist guest workspace locally whenever signed out
  useEffect(() => {
    if (!authReady || user) return;
    saveGuestWorkspace({
      lang,
      theme,
      unitSystem,
      pinnedMethods,
      beans,
      logs,
      activeMethodId: config.methodId,
      activeRecipeId: config.recipeId,
      activeBeanId: config.beanId,
      cleanedSeedDefaultsV2: true,
    });
  }, [
    authReady,
    user,
    lang,
    theme,
    unitSystem,
    pinnedMethods,
    beans,
    logs,
    config.methodId,
    config.recipeId,
    config.beanId,
  ]);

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

  // Provision parent /users/{uid} doc & seed Xav Coffee Works defaults once per new cloud account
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
            pinnedMethods,
            activeMethodId: config.methodId,
            activeRecipeId: config.recipeId,
            activeBeanId: config.beanId,
          },
          INITIAL_COFFEE_BEANS,
          INITIAL_SAMPLE_LOGS
        );
        await cleanupSeededCloudDefaults(user.uid);
        if (!cancelled) {
          setWorkspaceReadyUid(user.uid);
        }
      } catch (err) {
        if (cancelled) return;
        if (isTransientNetworkError(err)) {
          if (retryTimer !== null) {
            window.clearTimeout(retryTimer);
          }
          retryTimer = window.setTimeout(() => {
            if (!cancelled) {
              void initWorkspace();
            }
          }, 4000);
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

  // Attach real-time Firestore listeners only once authenticated & parent document is ready
  useEffect(() => {
    if (!authReady || !user || workspaceReadyUid !== user.uid) return;

    const unsubPrefs = subscribeUserPreferences(
      user.uid,
      (prefs) => {
        if (!prefs) return;
        setLang(prefs.lang);
        setTheme(prefs.theme);
        setUnitSystem(prefs.unitSystem);
        setPinnedMethods(prefs.pinnedMethods);

        if (!hydratedPrefsRef.current) {
          hydratedPrefsRef.current = true;
          if (prefs.activeMethodId || prefs.activeRecipeId || prefs.activeBeanId) {
            const targetRecipe = prefs.activeRecipeId
              ? getRecipeById(prefs.activeRecipeId)
              : defaultRecipe;
            const targetGrind = getGrindById(targetRecipe.recommendedGrind);
            setConfig((prev) => ({
              ...prev,
              methodId: prefs.activeMethodId ?? targetRecipe.methodId,
              recipeId: targetRecipe.id,
              beanId: prefs.activeBeanId ?? prev.beanId,
              grindLevel: targetRecipe.recommendedGrind,
              grinderClicks: targetGrind.defaultClicks,
              doseGrams: targetRecipe.defaultDose,
              ratio: targetRecipe.ratio,
              waterTempC: targetRecipe.waterTempC,
              targetTimeSec: getRecipeDurationSec(targetRecipe),
            }));
          }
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

  // Reveal sticky summary bar only after scrolling past Section 03 (Brew Recipe)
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
        setHasScrolledPastRecipe(window.scrollY > 360);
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
  }, [activeTab, isFocusMode]);

  const activeRecipe = useMemo(() => getRecipeById(config.recipeId), [config.recipeId]);
  const activeBeans = useMemo(() => beans.filter((b) => !b.archived), [beans]);
  const activeBean = useMemo(
    () => activeBeans.find((b) => b.id === config.beanId) ?? activeBeans[0],
    [activeBeans, config.beanId]
  );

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
    if (user && workspaceReadyUid === user.uid) {
      void updateUserPreferencesInCloud(user.uid, partial).catch(reportCloudError);
    }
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

  const handleSelectMethod = (methodId: BrewMethodId) => {
    if (methodId === config.methodId) return;
    const recipes = getRecipesForMethod(methodId);
    const nextRecipe = recipes[0];
    const nextGrind = getGrindById(nextRecipe.recommendedGrind);
    setConfig((prev) => ({
      ...prev,
      methodId,
      recipeId: nextRecipe.id,
      grindLevel: nextRecipe.recommendedGrind,
      grinderClicks: nextGrind.defaultClicks,
      doseGrams: nextRecipe.defaultDose,
      ratio: nextRecipe.ratio,
      waterTempC: nextRecipe.waterTempC,
      targetTimeSec: getRecipeDurationSec(nextRecipe),
    }));
    syncPrefsIfSignedIn({ activeMethodId: methodId, activeRecipeId: nextRecipe.id });
  };

  const handleTogglePinMethod = (methodId: BrewMethodId) => {
    const isPinned = pinnedMethods.includes(methodId);
    let nextPinned: BrewMethodId[];

    if (isPinned) {
      if (pinnedMethods.length <= 1) return;
      nextPinned = pinnedMethods.filter((id) => id !== methodId);
    } else {
      if (pinnedMethods.length >= 3) return;
      nextPinned = [...pinnedMethods, methodId];
    }

    setPinnedMethods(nextPinned);
    syncPrefsIfSignedIn({ pinnedMethods: nextPinned });

    // If the currently active method was unpinned, switch cleanly to the first pinned method
    if (isPinned && config.methodId === methodId && nextPinned[0]) {
      handleSelectMethod(nextPinned[0]);
    }
  };

  const handleSelectBean = (beanId: string) => {
    setConfig((prev) => ({ ...prev, beanId }));
    syncPrefsIfSignedIn({ activeBeanId: beanId });
  };

  const handleSelectBeanFromJournal = (beanId: string) => {
    handleSelectBean(beanId);
    setIsFocusMode(false);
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
      if (user && workspaceReadyUid === user.uid) {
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

    if (user && workspaceReadyUid === user.uid) {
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

    if (user && workspaceReadyUid === user.uid) {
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

    if (user && workspaceReadyUid === user.uid) {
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

    if (user && workspaceReadyUid === user.uid) {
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
    const nextGrind = getGrindById(nextRecipe.recommendedGrind);
    setConfig((prev) => ({
      ...prev,
      methodId: nextRecipe.methodId,
      recipeId: nextRecipe.id,
      grindLevel: nextRecipe.recommendedGrind,
      grinderClicks: nextGrind.defaultClicks,
      doseGrams: nextRecipe.defaultDose,
      ratio: nextRecipe.ratio,
      waterTempC: nextRecipe.waterTempC,
      targetTimeSec: getRecipeDurationSec(nextRecipe),
    }));
    syncPrefsIfSignedIn({ activeMethodId: nextRecipe.methodId, activeRecipeId: nextRecipe.id });
  };

  const handleSelectGrind = (grindLevel: GrindLevelId) => {
    const spec = getGrindById(grindLevel);
    setConfig((prev) => ({
      ...prev,
      grindLevel,
      grinderClicks: spec.defaultClicks,
    }));
  };

  const handleChangeClicks = (grinderClicks: number) => {
    setConfig((prev) => ({ ...prev, grinderClicks }));
  };

  const handleChangeDose = (doseGrams: number) => {
    setConfig((prev) => ({ ...prev, doseGrams }));
  };

  const handleChangeRatio = (ratio: number) => {
    setConfig((prev) => ({ ...prev, ratio }));
  };

  const handleChangeTemp = (waterTempC: number) => {
    setConfig((prev) => ({ ...prev, waterTempC }));
  };

  const handleChangeTargetTime = (targetTimeSec: number) => {
    setConfig((prev) => ({ ...prev, targetTimeSec }));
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

    if (user && workspaceReadyUid === user.uid) {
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
    setConfig((prev) => ({
      methodId: entry.methodId,
      recipeId: entry.recipeId,
      beanId: nextBeanId || prev.beanId,
      grindLevel: entry.grindLevel,
      grinderClicks: entry.grinderClicks,
      doseGrams: entry.doseGrams,
      ratio: entry.ratio,
      waterTempC: entry.waterTempC ?? loadedRecipe.waterTempC,
      targetTimeSec: entry.targetTimeSec || getRecipeDurationSec(loadedRecipe),
    }));
    syncPrefsIfSignedIn({
      activeMethodId: entry.methodId,
      activeRecipeId: entry.recipeId,
      activeBeanId: nextBeanId,
    });
    setIsFocusMode(false);
    navigateToTab('brew');
    const methodLabel = t.methodNames[entry.methodId]?.name ?? entry.methodName;
    showToast(t.toastLoaded(methodLabel, formatWeight(entry.doseGrams, unitSystem)));
  };

  const handleEnterFocusMode = () => {
    if (!isFocusMode) {
      setIsFocusMode(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleToggleSetupFromSticky = () => {
    if (isFocusMode) {
      setIsFocusMode(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleUpdateNotes = (id: string, notes: string) => {
    showToast(t.toastNotesUpdated);

    if (user && workspaceReadyUid === user.uid) {
      void updateBrewLogNotesInCloud(user.uid, id, notes).catch(reportCloudError);
    } else {
      setLogs((prev) => prev.map((item) => (item.id === id ? { ...item, notes } : item)));
    }
  };

  const handleDeleteLog = (id: string) => {
    showToast(t.toastDeleted);

    if (user && workspaceReadyUid === user.uid) {
      void deleteBrewLogFromCloud(user.uid, id).catch(reportCloudError);
    } else {
      setLogs((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const showStickySummary = activeTab === 'brew' && (isFocusMode || hasScrolledPastRecipe);

  return (
    <div className="min-h-screen bg-bg text-ink transition-colors duration-150 flex flex-col">
      {/* Top Bar — Clean 3-Zone Contract: Wordmark, Unified Nav Tabs (Journal · Brew · + Log), Top-Right Settings Icon */}
      <header className="border-b border-line bg-surface">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3 sm:gap-6">
          {/* Zone 1: Brand Wordmark ("Yield.") with app favicon on the left */}
          <button
            type="button"
            onClick={() => navigateToTab('brew')}
            dir="ltr"
            className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-ink whitespace-nowrap shrink-0 cursor-pointer"
          >
            <img
              src={`${import.meta.env.BASE_URL}favicon.ico`}
              alt=""
              aria-hidden="true"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-md object-contain shrink-0"
            />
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

          {/* Zone 3: Top-Right Raised Accent Log CTA + Settings Gear Icon (Desktop & Mobile) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleOpenLogModal()}
              aria-haspopup="dialog"
              aria-expanded={isLogModalOpen}
              className={`min-h-[44px] px-4 rounded-xl bg-accent text-accent-ink text-xs font-semibold shadow-sm hover:shadow-md hover:opacity-95 active:scale-[0.98] transition-all duration-150 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                isLogModalOpen ? 'ring-2 ring-accent/40 ring-offset-2 ring-offset-surface' : ''
              }`}
            >
              <Plus className="w-4 h-4" strokeWidth={2.4} />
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
              className={`min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                activeTab === 'settings'
                  ? 'bg-accent-soft text-accent border border-accent/40'
                  : 'text-ink-muted hover:text-ink hover:bg-surface-muted'
              }`}
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Conditional Sticky Summary Bar — Hidden at scrollY === 0, Revealed After Section 03 or in Focus Mode */}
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
              className="min-h-[44px] px-3.5 rounded-xl border border-line-strong bg-surface text-xs font-semibold text-ink hover:bg-accent-soft hover:border-accent hover:text-accent active:scale-[0.98] transition-all duration-200 ease-out inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{t.editSetup}</span>
              {isFocusMode ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronUp className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          {/* Subtle Brew Timer Progress Bar */}
          <div
            role="progressbar"
            aria-label="Brew progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(brewProgress * 100)}
            className={`absolute bottom-0 inset-x-0 h-[2px] bg-line/35 pointer-events-none transition-opacity duration-200 ${
              brewProgress > 0 ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <div
              className="h-full bg-accent origin-left rtl:origin-right transition-transform duration-150 ease-linear"
              style={{ transform: `scaleX(${brewProgress})` }}
            />
          </div>
        </div>
      )}

      {/* Main Content Workspace */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-6 pb-24 md:py-8">
        {activeTab === 'settings' ? (
          <SettingsPage
            lang={lang}
            theme={theme}
            unitSystem={unitSystem}
            pinnedMethods={pinnedMethods}
            authReady={authReady}
            user={user}
            isSigningIn={isSigningIn}
            onBack={() => navigateToTab(lastContentTabRef.current)}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onChangeTheme={handleChangeTheme}
            onChangeUnitSystem={handleChangeUnitSystem}
            onChangeLang={handleChangeLang}
            onTogglePinMethod={handleTogglePinMethod}
          />
        ) : activeTab === 'brew' ? (
          <>
            <h1 className="sr-only">
              {t.appName} — {t.navBrew}
            </h1>
            <div
              className={`transition-all duration-300 ease-out ${
                isFocusMode
                  ? 'max-w-3xl mx-auto'
                  : 'grid grid-cols-1 lg:grid-cols-12 gap-10 items-start'
              }`}
            >
              {/* Left (Desktop) / Below Timer (Mobile): Coffee Bean (01), Pinned Methods (02), Recipe (03), Grind (04), Dose & Parameters (05) */}
              {!isFocusMode && (
                <div className="order-2 lg:order-1 lg:col-span-5">
                  <BrewConfigurator
                    lang={lang}
                    unitSystem={unitSystem}
                    pinnedMethods={pinnedMethods}
                    config={config}
                    beans={activeBeans}
                    activeRecipe={activeRecipe}
                    totalWaterGrams={totalWaterGrams}
                    totalDurationSec={totalDurationSec}
                    recipeSectionRef={recipeSectionRef}
                    onSelectMethod={handleSelectMethod}
                    onTogglePinMethod={handleTogglePinMethod}
                    onSelectBean={handleSelectBean}
                    onOpenAddBean={() => openAddBeanModal('brew')}
                    onArchiveBean={handleArchiveBean}
                    onSelectRecipe={handleSelectRecipe}
                    onSelectGrind={handleSelectGrind}
                    onChangeClicks={handleChangeClicks}
                    onChangeDose={handleChangeDose}
                    onChangeRatio={handleChangeRatio}
                    onChangeTemp={handleChangeTemp}
                    onChangeTargetTime={handleChangeTargetTime}
                  />
                </div>
              )}

              {/* Top (Mobile) / Right (Desktop) / Focused Center: Active Brew Timer + Step-by-Step Recipe */}
              <div
                className={
                  isFocusMode
                    ? 'w-full'
                    : 'order-1 lg:order-2 lg:col-span-7 lg:sticky lg:top-16'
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
                  onProgressChange={setBrewProgress}
                  onElapsedChange={handleElapsedChange}
                  onLogBrew={(elapsed) => handleOpenLogModal(elapsed)}
                />
              </div>
            </div>
          </>
        ) : (
          <BrewJournal
            lang={lang}
            unitSystem={unitSystem}
            logs={logs}
            beans={beans}
            activeBeanId={config.beanId}
            activeMethodId={config.methodId}
            isSignedIn={Boolean(user)}
            isSigningIn={isSigningIn}
            isCloudLoading={isCloudLoading}
            onSignIn={handleSignIn}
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
      </main>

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
            <BookOpen className="w-5 h-5" strokeWidth={activeTab === 'journal' ? 2.2 : 1.75} />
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
            <Coffee className="w-5 h-5" strokeWidth={activeTab === 'brew' ? 2.2 : 1.75} />
            <span className="text-[11px] leading-none">{t.navBrew}</span>
          </button>
        </div>
      </nav>

      {/* Log Brew Bottom Sheet / Modal */}
      <LogBrewModal
        isOpen={isLogModalOpen}
        lang={lang}
        unitSystem={unitSystem}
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

      {/* Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 end-4 sm:end-6 z-50 px-4 py-3 rounded-xl bg-deck text-deck-ink border border-deck-line text-xs font-medium shadow-lg flex items-center gap-3"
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

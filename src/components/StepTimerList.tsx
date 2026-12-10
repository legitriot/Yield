import {
  BookmarkPlus,
  Check,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Square,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { TRANSLATIONS, getRecipeLocalized, getStepLocalized } from '../i18n/translations';
import {
  BrewRecipe,
  CalculatedBrewStep,
  CoffeeBean,
  Language,
  UnitSystem,
} from '../types/brew';
import { formatSeconds, formatTemp, formatWeight } from '../utils/format';
import { playStepChime, unlockAudioContext } from '../utils/sound';
import { loadPersistedTimer, savePersistedTimer } from '../utils/storage';

export interface ActiveTimerBannerState {
  isRunning: boolean;
  hasElapsed: boolean;
  isOvertime: boolean;
  allComplete: boolean;
  totalElapsedSec: number;
  totalDurationSec: number;
  activeStepTitle: string;
}

interface StepTimerListProps {
  lang: Language;
  unitSystem: UnitSystem;
  recipe: BrewRecipe;
  activeBean?: CoffeeBean;
  steps: CalculatedBrewStep[];
  totalWaterGrams: number;
  totalDurationSec: number;
  waterTempC: number;
  configKey: string;
  isFocusMode?: boolean;
  onBrewStart?: () => void;
  /** Called directly on ticks to update sticky progress DOM without triggering App re-renders */
  onProgressTick?: (progress: number) => void;
  /** Called at ~1Hz when whole-second elapsed or timer state changes */
  onTimerBannerChange?: (summary: ActiveTimerBannerState) => void;
  onElapsedChange?: (elapsedSec: number) => void;
  onLogBrew: (actualTimeSec: number) => void;
}

function hydrateInitialTimer(configKey: string, steps: CalculatedBrewStep[]) {
  const saved = loadPersistedTimer();
  if (!saved || saved.configKey !== configKey) {
    return {
      elapsedMsByStep: {} as Record<string, number>,
      runningStepId: null as string | null,
      focusedStepId: null as string | null,
      overtimeMs: 0,
      finalChimePlayed: false,
    };
  }

  const nextMap = { ...saved.elapsedMsByStep };
  let runningStepId = saved.runningStepId;
  let focusedStepId = saved.focusedStepId;
  let overtimeMs = saved.overtimeMs;
  let finalChimePlayed = saved.finalChimePlayed;

  // Catch up elapsed wall-clock time if the browser reloaded mid-brew while running
  if (runningStepId) {
    let catchupMs = Math.max(0, Date.now() - saved.savedAtEpochMs);
    // Cap stale abandoned sessions at 30 minutes
    if (catchupMs > 30 * 60 * 1000) {
      runningStepId = null;
    } else {
      let stepIdx = steps.findIndex((s) => s.id === runningStepId);
      while (catchupMs > 0 && stepIdx !== -1) {
        const step = steps[stepIdx];
        const targetMs = step.durationSec * 1000;
        const currentMs = nextMap[step.id] ?? 0;
        const remaining = Math.max(0, targetMs - currentMs);
        const isLast = stepIdx === steps.length - 1;

        if (catchupMs < remaining) {
          nextMap[step.id] = currentMs + catchupMs;
          catchupMs = 0;
        } else {
          nextMap[step.id] = targetMs;
          catchupMs -= remaining;
          if (isLast) {
            overtimeMs += catchupMs;
            finalChimePlayed = true;
            catchupMs = 0;
          } else {
            stepIdx += 1;
            runningStepId = steps[stepIdx].id;
            focusedStepId = steps[stepIdx].id;
          }
        }
      }
    }
  }

  return {
    elapsedMsByStep: nextMap,
    runningStepId,
    focusedStepId,
    overtimeMs,
    finalChimePlayed,
  };
}

export function StepTimerList({
  lang,
  unitSystem,
  recipe,
  activeBean,
  steps,
  totalWaterGrams,
  totalDurationSec,
  waterTempC,
  configKey,
  isFocusMode = false,
  onBrewStart,
  onProgressTick,
  onTimerBannerChange,
  onElapsedChange,
  onLogBrew,
}: StepTimerListProps) {
  const t = TRANSLATIONS[lang];
  const localizedRecipe = getRecipeLocalized(recipe.id, lang, {
    name: recipe.name,
    summary: recipe.summary,
  });

  const initialHydrated = useRef(hydrateInitialTimer(configKey, steps));
  const [elapsedMsByStep, setElapsedMsByStep] = useState<Record<string, number>>(
    initialHydrated.current.elapsedMsByStep
  );
  const [runningStepId, setRunningStepId] = useState<string | null>(
    initialHydrated.current.runningStepId
  );
  const [focusedStepId, setFocusedStepId] = useState<string | null>(
    initialHydrated.current.focusedStepId
  );
  const [overtimeMs, setOvertimeMs] = useState<number>(initialHydrated.current.overtimeMs);
  const [confirmingReset, setConfirmingReset] = useState<boolean>(false);
  const [autoAdvance, setAutoAdvance] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const elapsedMsRef = useRef<Record<string, number>>(initialHydrated.current.elapsedMsByStep);
  const overtimeMsRef = useRef<number>(initialHydrated.current.overtimeMs);
  const finalChimePlayedRef = useRef<boolean>(initialHydrated.current.finalChimePlayed);
  const lastTickRef = useRef<number | null>(null);
  const prevConfigKeyRef = useRef<string>(configKey);
  const stepsRef = useRef<CalculatedBrewStep[]>(steps);
  stepsRef.current = steps;

  const autoAdvanceRef = useRef(autoAdvance);
  autoAdvanceRef.current = autoAdvance;

  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  const onProgressTickRef = useRef(onProgressTick);
  onProgressTickRef.current = onProgressTick;

  const persistSnapshot = (
    nextElapsed: Record<string, number>,
    nextRunning: string | null,
    nextFocused: string | null,
    nextOvertime: number
  ) => {
    const hasData =
      nextRunning !== null ||
      nextOvertime > 0 ||
      Object.values(nextElapsed).some((v) => v > 0);
    if (!hasData) {
      savePersistedTimer(null);
      return;
    }
    savePersistedTimer({
      configKey,
      elapsedMsByStep: nextElapsed,
      runningStepId: nextRunning,
      focusedStepId: nextFocused,
      overtimeMs: nextOvertime,
      finalChimePlayed: finalChimePlayedRef.current,
      savedAtEpochMs: Date.now(),
    });
  };

  const updateElapsed = (next: Record<string, number>) => {
    elapsedMsRef.current = next;
    setElapsedMsByStep(next);
  };

  const updateOvertime = (next: number) => {
    overtimeMsRef.current = next;
    setOvertimeMs(next);
  };

  // Reset timers ONLY when method or recipe actually changes after mount
  useEffect(() => {
    if (prevConfigKeyRef.current === configKey) return;
    prevConfigKeyRef.current = configKey;
    setRunningStepId(null);
    setFocusedStepId(null);
    setConfirmingReset(false);
    finalChimePlayedRef.current = false;
    updateElapsed({});
    updateOvertime(0);
    lastTickRef.current = null;
    savePersistedTimer(null);
    onProgressTickRef.current?.(0);
  }, [configKey]);

  // Persist snapshot on state transitions and page hide/unload
  useEffect(() => {
    persistSnapshot(elapsedMsRef.current, runningStepId, focusedStepId, overtimeMsRef.current);
    const flush = () => {
      persistSnapshot(elapsedMsRef.current, runningStepId, focusedStepId, overtimeMsRef.current);
    };
    window.addEventListener('beforeunload', flush);
    document.addEventListener('visibilitychange', flush);
    return () => {
      window.removeEventListener('beforeunload', flush);
      document.removeEventListener('visibilitychange', flush);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runningStepId, focusedStepId, configKey]);

  // Clear reset confirmation if timer starts running
  useEffect(() => {
    if (runningStepId) {
      setConfirmingReset(false);
    }
  }, [runningStepId]);

  // Drift-free timer loop using wall-clock deltas with real Overtime Drawdown support
  useEffect(() => {
    if (!runningStepId) {
      lastTickRef.current = null;
      return;
    }

    lastTickRef.current = performance.now();

    const interval = window.setInterval(() => {
      const now = performance.now();
      const delta = lastTickRef.current !== null ? now - lastTickRef.current : 200;
      lastTickRef.current = now;

      const currentSteps = stepsRef.current;
      const stepIdx = currentSteps.findIndex((s) => s.id === runningStepId);
      if (stepIdx === -1) return;

      const step = currentSteps[stepIdx];
      const targetMs = step.durationSec * 1000;
      const prevMap = elapsedMsRef.current;
      const prevMs = prevMap[runningStepId] ?? 0;
      const isLastStep = stepIdx === currentSteps.length - 1;

      if (isLastStep && prevMs >= targetMs) {
        // Already in overtime on the final drawdown step — keep tracking real drawdown time
        const nextOvertime = overtimeMsRef.current + delta;
        updateOvertime(nextOvertime);
        onProgressTickRef.current?.(1);
        return;
      }

      const rawNextMs = prevMs + delta;
      const nextMs = Math.min(targetMs, rawNextMs);
      const nextMap = {
        ...prevMap,
        [runningStepId]: nextMs,
      };
      updateElapsed(nextMap);

      // Update sticky progress bar via direct DOM callback (zero App re-renders)
      const totalTargetMs = currentSteps.reduce((acc, s) => acc + s.durationSec * 1000, 0);
      const totalBoundedMs = currentSteps.reduce(
        (acc, s) => acc + Math.min(nextMap[s.id] ?? 0, s.durationSec * 1000),
        0
      );
      if (totalTargetMs > 0) {
        onProgressTickRef.current?.(Math.min(1, totalBoundedMs / totalTargetMs));
      }

      if (nextMs >= targetMs) {
        const nextIncomplete = currentSteps.find(
          (s, idx) => idx > stepIdx && (nextMap[s.id] ?? 0) < s.durationSec * 1000
        );

        if (nextIncomplete) {
          if (soundEnabledRef.current) {
            playStepChime(false);
          }
          if (autoAdvanceRef.current) {
            setRunningStepId(nextIncomplete.id);
            setFocusedStepId(nextIncomplete.id);
          } else {
            setRunningStepId(null);
            setFocusedStepId(nextIncomplete.id);
          }
        } else {
          // Final step reached target time: fire chime once and roll seamlessly into Overtime
          // so the barista captures actual drawdown duration instead of freezing at target!
          if (!finalChimePlayedRef.current) {
            finalChimePlayedRef.current = true;
            if (soundEnabledRef.current) {
              playStepChime(true);
            }
          }
          const overflow = Math.max(0, rawNextMs - targetMs);
          if (overflow > 0) {
            updateOvertime(overtimeMsRef.current + overflow);
          }
          // Keep running in overtime if autoAdvance is on; stop if manual
          if (!autoAdvanceRef.current) {
            setRunningStepId(null);
          }
        }
      }
    }, 200);

    return () => window.clearInterval(interval);
  }, [runningStepId]);

  const totalBoundedElapsedMs = steps.reduce((acc, s) => {
    const ms = Math.min(elapsedMsByStep[s.id] ?? 0, s.durationSec * 1000);
    return acc + ms;
  }, 0);

  const totalElapsedMs = totalBoundedElapsedMs + overtimeMs;
  const totalElapsedSec = Math.floor(totalElapsedMs / 1000);
  const overtimeSec = Math.floor(overtimeMs / 1000);
  const overallProgress =
    totalDurationSec > 0 ? Math.min(1, totalBoundedElapsedMs / (totalDurationSec * 1000)) : 0;

  useEffect(() => {
    onProgressTickRef.current?.(overallProgress);
  }, [overallProgress]);

  const completedCount = steps.filter(
    (s) => (elapsedMsByStep[s.id] ?? 0) >= s.durationSec * 1000
  ).length;
  const allComplete = steps.length > 0 && completedCount === steps.length;
  const isOvertime = allComplete && (overtimeMs > 0 || runningStepId !== null);
  const isRunning = runningStepId !== null;
  const isPaused = !isRunning && totalElapsedMs > 0 && !allComplete;

  const activeStep =
    steps.find((s) => s.id === runningStepId) ??
    (focusedStepId ? steps.find((s) => s.id === focusedStepId) : undefined) ??
    steps.find((s) => (elapsedMsByStep[s.id] ?? 0) < s.durationSec * 1000) ??
    steps[steps.length - 1];

  const activeStepIndex = activeStep ? steps.findIndex((s) => s.id === activeStep.id) : -1;
  const nextStep = activeStepIndex >= 0 ? steps[activeStepIndex + 1] : undefined;

  const activeStepCopy = activeStep
    ? getStepLocalized(recipe.id, activeStep.id, lang, {
        title: activeStep.title,
        instruction: activeStep.instruction,
        cue: activeStep.cue,
      })
    : null;

  const nextStepCopy = nextStep
    ? getStepLocalized(recipe.id, nextStep.id, lang, {
        title: nextStep.title,
        instruction: nextStep.instruction,
        cue: nextStep.cue,
      })
    : null;

  const activeStepTitle = allComplete
    ? isOvertime && isRunning
      ? t.timerStateOvertime
      : t.brewCompleteStatus
    : activeStep && activeStepCopy
      ? `${String(activeStep.stepNumber).padStart(2, '0')}. ${activeStepCopy.title}`
      : t.readyToBrew;

  // Report live elapsed seconds & compact banner summary upward at ~1Hz
  useEffect(() => {
    onElapsedChange?.(totalElapsedSec);
    onTimerBannerChange?.({
      isRunning,
      hasElapsed: totalElapsedMs > 0,
      isOvertime,
      allComplete,
      totalElapsedSec,
      totalDurationSec,
      activeStepTitle,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalElapsedSec, totalDurationSec, isRunning, isOvertime, allComplete, activeStepTitle]);

  const handleToggleMaster = () => {
    if (runningStepId) {
      setRunningStepId(null);
      return;
    }

    // Unlock Web Audio synchronously inside user gesture for iOS Safari
    if (soundEnabled) {
      unlockAudioContext();
    }

    setConfirmingReset(false);

    if (allComplete) {
      finalChimePlayedRef.current = false;
      updateElapsed({});
      updateOvertime(0);
      if (steps[0]) {
        setFocusedStepId(steps[0].id);
        setRunningStepId(steps[0].id);
        onBrewStart?.();
      }
      return;
    }

    const targetStep =
      (focusedStepId
        ? steps.find(
            (s) => s.id === focusedStepId && (elapsedMsRef.current[s.id] ?? 0) < s.durationSec * 1000
          )
        : undefined) ??
      steps.find((s) => (elapsedMsRef.current[s.id] ?? 0) < s.durationSec * 1000);

    if (targetStep) {
      setFocusedStepId(targetStep.id);
      setRunningStepId(targetStep.id);
      onBrewStart?.();
    }
  };

  const handleStopAndLog = () => {
    setRunningStepId(null);
    const captured = totalElapsedSec > 0 ? totalElapsedSec : totalDurationSec;
    onLogBrew(captured);
  };

  // Keep mobile screen awake while timer is actively running
  useEffect(() => {
    if (!runningStepId) return;
    const wakeLockApi = (
      navigator as Navigator & {
        wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
      }
    ).wakeLock;
    if (!wakeLockApi) return;

    let sentinel: { release: () => Promise<void> } | null = null;
    let disposed = false;

    const acquire = async () => {
      try {
        sentinel = await wakeLockApi.request('screen');
        if (disposed && sentinel) {
          void sentinel.release();
          sentinel = null;
        }
      } catch {
        // Ignore wake lock rejection
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && !disposed) {
        void acquire();
      }
    };

    void acquire();
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      disposed = true;
      document.removeEventListener('visibilitychange', handleVisibility);
      if (sentinel) {
        void sentinel.release().catch(() => undefined);
      }
    };
  }, [runningStepId]);

  // Spacebar shortcut to start/pause when not typing or focusing a button/dialog
  const toggleMasterRef = useRef(handleToggleMaster);
  toggleMasterRef.current = handleToggleMaster;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      if (document.querySelector('[role="dialog"]')) return;
      const activeEl = document.activeElement;
      const tag = activeEl?.tagName.toLowerCase();
      if (
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        tag === 'button' ||
        tag === 'a'
      ) {
        return;
      }
      e.preventDefault();
      toggleMasterRef.current();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleResetAll = () => {
    setRunningStepId(null);
    setFocusedStepId(null);
    setConfirmingReset(false);
    finalChimePlayedRef.current = false;
    updateElapsed({});
    updateOvertime(0);
    lastTickRef.current = null;
    savePersistedTimer(null);
    onProgressTickRef.current?.(0);
  };

  const handleSkipStep = () => {
    if (!activeStep) return;
    const currentIdx = steps.findIndex((s) => s.id === activeStep.id);
    const wasRunning = runningStepId !== null;

    const nextMap = {
      ...elapsedMsRef.current,
      [activeStep.id]: activeStep.durationSec * 1000,
    };
    updateElapsed(nextMap);

    const upcoming = steps[currentIdx + 1];
    if (upcoming) {
      setFocusedStepId(upcoming.id);
      setRunningStepId(wasRunning ? upcoming.id : null);
    } else {
      finalChimePlayedRef.current = true;
      setRunningStepId(null);
      setFocusedStepId(null);
    }
  };

  const handleJumpToStep = (targetIdx: number) => {
    // Protect against accidental thumb-scroll taps while timer is actively running
    if (runningStepId !== null) return;

    const targetStep = steps[targetIdx];
    if (!targetStep) return;

    const nextMap: Record<string, number> = {};
    steps.forEach((s, idx) => {
      if (idx < targetIdx) {
        nextMap[s.id] = s.durationSec * 1000;
      } else {
        nextMap[s.id] = 0;
      }
    });

    finalChimePlayedRef.current = false;
    updateOvertime(0);
    updateElapsed(nextMap);
    setFocusedStepId(targetStep.id);
    setConfirmingReset(false);
  };

  const canShowProtectedReset = !isRunning && totalElapsedMs > 0;

  const timerStateLabel = isRunning
    ? isOvertime
      ? t.timerStateOvertime
      : t.timerStateRunning
    : allComplete
      ? t.timerStateComplete
      : isPaused
        ? t.timerStatePaused
        : t.timerStateReady;

  const liveAnnouncement = allComplete
    ? isOvertime
      ? t.timerStateOvertime
      : t.brewCompleteStatus
    : runningStepId && activeStep && activeStepCopy
      ? `${String(activeStep.stepNumber).padStart(2, '0')}. ${activeStepCopy.title}`
      : '';

  return (
    <div className="space-y-6">
      {/* Screen-reader live step transition announcements */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      {/* Master Brew Timer Deck — Focal Anchor with Clear Idle / Running / Paused / Overtime Visual States */}
      <section
        aria-label={t.aria.activeBrewTimer}
        className={`rounded-2xl border bg-deck text-deck-ink p-5 sm:p-6 overflow-hidden relative transition-all duration-200 ease-out ${
          isFocusMode ? 'md:sticky md:top-[68px] md:z-20' : ''
        } ${
          isRunning
            ? 'border-deck-cta ring-2 ring-accent/40'
            : isPaused
              ? 'border-deck-line border-dashed'
              : 'border-deck-line'
        }`}
      >
        {/* Top State Indicator + Metadata + Protected Reset Corner */}
        <div className="flex items-center justify-between gap-3 min-h-[44px]">
          <div className="min-w-0 text-xs text-deck-muted flex items-center gap-2 flex-wrap">
            {/* Functional live timer state label (never hue-only) */}
            <span
              className={`inline-flex items-center gap-1.5 font-semibold whitespace-nowrap ${
                isRunning || allComplete ? 'text-deck-ink' : 'text-deck-muted'
              }`}
            >
              {isRunning && (
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full bg-deck-cta animate-pulse shrink-0"
                />
              )}
              <span>{timerStateLabel}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{localizedRecipe.name}</span>
            {activeBean && (
              <>
                <span aria-hidden="true">·</span>
                <span className="truncate max-w-[160px]">{activeBean.name}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums whitespace-nowrap">
              {t.stepsCount(completedCount, steps.length)}
            </span>
          </div>

          {canShowProtectedReset && (
            <div className="shrink-0 flex items-center gap-1.5">
              {confirmingReset ? (
                <>
                  <button
                    type="button"
                    onClick={handleResetAll}
                    className="min-h-[44px] px-3 rounded-xl bg-deck-cta text-deck-cta-ink text-xs font-semibold flex items-center gap-1.5 hover:opacity-90 active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{t.confirmResetLabel}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingReset(false)}
                    aria-label={t.cancel}
                    className="min-h-[44px] min-w-[44px] rounded-xl border border-deck-line flex items-center justify-center text-deck-muted hover:text-deck-ink hover:border-deck-ink/50 active:scale-95 transition-all cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmingReset(true)}
                  aria-label={t.aria.resetBrewTimer}
                  className="min-h-[44px] px-3 rounded-xl border border-deck-line text-deck-muted hover:text-deck-ink hover:border-deck-ink/40 text-xs font-medium inline-flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.resetLabel}</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Primary Timer Clock & Scale Target Row */}
        <div className="mt-2 flex items-end justify-between gap-4">
          <div className="flex flex-col">
            <div dir="ltr" className="inline-flex items-baseline gap-3">
              <span
                className={`font-mono text-4xl sm:text-5xl font-bold tracking-tight tabular-nums leading-none transition-opacity duration-150 ${
                  isPaused ? 'opacity-65' : 'opacity-100'
                }`}
              >
                {formatSeconds(totalElapsedSec)}
              </span>
              <span className="font-mono text-sm text-deck-muted tabular-nums">
                / {formatSeconds(totalDurationSec)}
              </span>
            </div>
            {overtimeSec > 0 && (
              <div
                dir="ltr"
                className="mt-1.5 font-mono text-xs font-semibold text-deck-ink tabular-nums"
              >
                +{formatSeconds(overtimeSec)} {t.overtimeDrawdownSuffix}
              </div>
            )}
          </div>

          {activeStep && (
            <div className="text-end shrink-0">
              <div className="text-xs text-deck-muted">
                {allComplete
                  ? t.finalTarget
                  : t.stepTarget(String(activeStep.stepNumber).padStart(2, '0'))}
              </div>
              <div
                dir="ltr"
                className="mt-1 font-mono text-2xl sm:text-3xl font-semibold tabular-nums leading-none text-deck-ink"
              >
                {formatWeight(
                  allComplete ? totalWaterGrams : activeStep.cumulativeGrams,
                  unitSystem
                )}
              </div>
            </div>
          )}
        </div>

        {/* Active Step Status Line + Up Next Preview */}
        <div className="mt-4 pt-4 border-t border-deck-line space-y-1.5">
          <div className="text-sm font-semibold truncate">{activeStepTitle}</div>

          {!allComplete && activeStep && activeStepCopy && (
            <div className="text-xs text-deck-ink/85 truncate tabular-nums">
              {activeStep.pourGrams > 0 ? (
                <>
                  <span>{activeStep.isIceStep ? t.addIce : t.pourWord} </span>
                  <span dir="ltr" className="font-mono inline-block">
                    +{formatWeight(activeStep.pourGrams, unitSystem)}
                  </span>
                  <span> {t.toWord} </span>
                  <span dir="ltr" className="font-mono inline-block">
                    {formatWeight(activeStep.cumulativeGrams, unitSystem)}
                  </span>
                </>
              ) : (
                activeStepCopy.cue ?? t.holdWaitTimer
              )}
            </div>
          )}

          {allComplete && isRunning && (
            <div className="text-xs text-deck-ink/85 truncate">
              {t.overtimeHint}
            </div>
          )}

          {!allComplete && nextStep && nextStepCopy && (
            <div className="text-xs text-deck-muted truncate pt-0.5 tabular-nums">
              <span>{t.upNextLabel}: </span>
              <span>
                {String(nextStep.stepNumber).padStart(2, '0')}. {nextStepCopy.title}{' '}
              </span>
              <span>
                (
                {nextStep.pourGrams > 0 && (
                  <>
                    <span dir="ltr" className="font-mono inline-block">
                      +{formatWeight(nextStep.pourGrams, unitSystem)}
                    </span>{' '}
                  </>
                )}
                {t.atWord}{' '}
                <span dir="ltr" className="font-mono inline-block">
                  {formatSeconds(nextStep.startSec)}
                </span>
                )
              </span>
            </div>
          )}
        </div>

        {/* Controls Row — Promotes Stop & Log / Log This Brew once brew completes */}
        <div className="mt-5 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            {allComplete && isRunning ? (
              <>
                <button
                  type="button"
                  onClick={handleStopAndLog}
                  className="min-h-[48px] px-5 py-2.5 rounded-xl bg-deck-cta text-deck-cta-ink text-sm font-semibold flex items-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>{t.stopAndLog}</span>
                </button>
                <button
                  type="button"
                  onClick={handleToggleMaster}
                  aria-label={t.pause}
                  className="min-h-[48px] min-w-[48px] rounded-xl border border-deck-line flex items-center justify-center text-deck-ink hover:border-deck-ink/50 active:scale-95 transition-all cursor-pointer"
                >
                  <Pause className="w-4 h-4 fill-current" />
                </button>
              </>
            ) : allComplete ? (
              <>
                <button
                  type="button"
                  onClick={handleStopAndLog}
                  className="min-h-[48px] px-5 py-2.5 rounded-xl bg-deck-cta text-deck-cta-ink text-sm font-semibold flex items-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer"
                >
                  <BookmarkPlus className="w-4 h-4" />
                  <span>{t.logThisBrew}</span>
                </button>
                <button
                  type="button"
                  onClick={handleToggleMaster}
                  className="min-h-[48px] px-4 py-2.5 rounded-xl border border-deck-line text-deck-ink hover:border-deck-ink/50 text-xs font-semibold flex items-center gap-1.5 active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.brewAgain}</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleToggleMaster}
                  className="min-h-[48px] px-5 py-2.5 rounded-xl bg-deck-cta text-deck-cta-ink text-sm font-semibold flex items-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer"
                >
                  {isRunning ? (
                    <>
                      <Pause className="w-4 h-4 fill-current" />
                      <span>{t.pause}</span>
                    </>
                  ) : totalElapsedMs > 0 ? (
                    <>
                      <Play className="w-4 h-4 fill-current" />
                      <span>{t.resume}</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-current" />
                      <span>{t.startBrew}</span>
                    </>
                  )}
                </button>

                {totalElapsedMs > 0 && (
                  <button
                    type="button"
                    onClick={handleSkipStep}
                    aria-label={t.aria.skipStep}
                    title={t.aria.skipStep}
                    className="min-h-[48px] px-3.5 rounded-xl border border-deck-line flex items-center gap-1.5 text-xs font-medium text-deck-ink hover:border-deck-ink/50 active:scale-95 transition-all whitespace-nowrap cursor-pointer"
                  >
                    <SkipForward className="w-4 h-4" />
                    <span className="hidden sm:inline">{t.nextStepShort}</span>
                  </button>
                )}
              </>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setAutoAdvance((v) => !v)}
              aria-pressed={autoAdvance}
              className={`min-h-[44px] px-3 rounded-xl border text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                autoAdvance
                  ? 'border-deck-ink/40 text-deck-ink'
                  : 'border-deck-line text-deck-muted'
              }`}
            >
              {autoAdvance ? t.autoNextOn : t.autoNextOff}
            </button>

            <button
              type="button"
              onClick={() => setSoundEnabled((v) => !v)}
              aria-label={soundEnabled ? t.aria.muteChime : t.aria.enableChime}
              aria-pressed={soundEnabled}
              className={`min-h-[44px] min-w-[44px] rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                soundEnabled
                  ? 'border-deck-ink/40 text-deck-ink'
                  : 'border-deck-line text-deck-muted'
              }`}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Hairline Progress Bar */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-deck-line">
          <div
            className="h-full bg-deck-cta origin-left rtl:origin-right transition-transform duration-200 ease-out"
            style={{ transform: `scaleX(${overallProgress})` }}
          />
        </div>
      </section>

      {/* Streamlined Step-by-Step Recipe List — Locked Against Accidental Taps While Running */}
      <section aria-labelledby="section-steps">
        <div className="flex items-baseline justify-between gap-2 mb-3">
          <div>
            <h2 id="section-steps" className="text-sm font-semibold tracking-tight text-ink">
              {t.stepByStepTitle}
            </h2>
            <p className="text-xs text-ink-muted mt-0.5">
              {isRunning ? t.pauseToJumpHint : t.tapStepHint}
            </p>
          </div>
          <span dir="ltr" className="text-xs text-ink-muted font-mono tabular-nums shrink-0">
            {formatWeight(totalWaterGrams, unitSystem)} · {formatTemp(waterTempC, unitSystem)} ·{' '}
            {formatSeconds(totalDurationSec)}
          </span>
        </div>

        <ol className="space-y-1 rounded-2xl border border-line bg-surface p-2">
          {steps.map((step, idx) => {
            const targetMs = step.durationSec * 1000;
            const elapsedMs = Math.min(elapsedMsByStep[step.id] ?? 0, targetMs);
            const remainingSec = Math.ceil((targetMs - elapsedMs) / 1000);
            const progress = targetMs > 0 ? elapsedMs / targetMs : 0;
            const isDone = elapsedMs >= targetMs && targetMs > 0;
            const isStarted = elapsedMs > 0 && !isDone;
            const isActiveStep = !allComplete && activeStep?.id === step.id;
            const isStepRunning = runningStepId === step.id;
            const stepCopy = getStepLocalized(recipe.id, step.id, lang, {
              title: step.title,
              instruction: step.instruction,
              cue: step.cue,
            });

            return (
              <li key={step.id}>
                <button
                  type="button"
                  onClick={() => handleJumpToStep(idx)}
                  disabled={isRunning}
                  aria-current={isActiveStep ? 'step' : undefined}
                  className={`w-full min-h-[56px] text-start rounded-xl px-4 py-3.5 transition-all duration-200 ease-out ${
                    isRunning ? 'cursor-default' : 'cursor-pointer'
                  } ${
                    isActiveStep
                      ? 'bg-accent-soft border border-accent/50'
                      : isDone
                        ? 'opacity-55 border border-transparent hover:bg-surface-muted/70 disabled:hover:bg-transparent'
                        : 'border border-transparent hover:bg-surface-muted/70 disabled:hover:bg-transparent'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    {/* Step Index + Details */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-2.5 flex-wrap">
                        <span
                          className={`font-mono text-xs font-semibold tabular-nums ${
                            isDone
                              ? 'text-ink-muted'
                              : isActiveStep
                                ? 'text-accent'
                                : 'text-ink-muted'
                          }`}
                        >
                          {String(step.stepNumber).padStart(2, '0')}
                        </span>
                        <h3
                          className={`text-sm font-semibold tracking-tight ${
                            isDone ? 'text-ink-muted line-through' : 'text-ink'
                          }`}
                        >
                          {stepCopy.title}
                        </h3>
                        <span
                          dir="ltr"
                          className="font-mono text-xs text-ink-muted tabular-nums"
                        >
                          {formatSeconds(step.startSec)}–{formatSeconds(step.endSec)}
                        </span>
                      </div>

                      {/* Scaled Weight Target */}
                      <div className="mt-1.5 flex items-center gap-2 text-xs tabular-nums text-ink">
                        {step.pourGrams > 0 ? (
                          <>
                            <span className="font-semibold">
                              {step.isIceStep ? t.iceWord : t.pourWord}{' '}
                              <span dir="ltr" className="font-mono inline-block">
                                +{formatWeight(step.pourGrams, unitSystem)}
                              </span>
                            </span>
                            <span aria-hidden="true" className="text-ink-muted">
                              ·
                            </span>
                            <span className="text-ink-muted">
                              {t.scaleWord}{' '}
                              <span dir="ltr" className="font-mono inline-block">
                                {formatWeight(step.cumulativeGrams, unitSystem)}
                              </span>
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="font-semibold">{t.noPour}</span>
                            <span aria-hidden="true" className="text-ink-muted">
                              ·
                            </span>
                            <span className="text-ink-muted">
                              {t.holdAt}{' '}
                              <span dir="ltr" className="font-mono inline-block">
                                {formatWeight(step.cumulativeGrams, unitSystem)}
                              </span>
                            </span>
                          </>
                        )}
                      </div>

                      <p className="mt-1.5 text-sm text-ink-muted leading-relaxed max-w-xl">
                        {stepCopy.instruction}
                      </p>
                    </div>

                    {/* Clean Right-Aligned Countdown / Done Readout */}
                    <div className="flex flex-col items-end justify-start gap-1 shrink-0 pt-0.5">
                      <div
                        dir="ltr"
                        className={`font-mono text-base sm:text-lg font-bold tabular-nums leading-none flex items-center gap-1.5 ${
                          isDone
                            ? 'text-ink-muted'
                            : isActiveStep
                              ? 'text-accent'
                              : 'text-ink'
                        }`}
                      >
                        {isDone && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                        <span>{isDone ? '00:00' : formatSeconds(remainingSec)}</span>
                      </div>
                      {isDone && <span className="text-[11px] text-ink-muted">{t.doneLabel}</span>}
                    </div>
                  </div>

                  {/* Per-Step Accent Progress Bar */}
                  {(isStepRunning || isStarted || isDone || isActiveStep) && (
                    <div className="mt-3 h-[2px] w-full bg-line overflow-hidden rounded-full">
                      <div
                        className="h-full bg-accent origin-left rtl:origin-right transition-transform duration-200 ease-out"
                        style={{ transform: `scaleX(${progress})` }}
                      />
                    </div>
                  )}
                </button>
              </li>
            );
          })}
        </ol>

        {/* Bottom Log Brew CTA (Only shown when not already primary on completed deck) */}
        {!allComplete && (
          <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
            <p className="text-xs text-ink-muted">{t.savePromptHint}</p>
            <button
              type="button"
              onClick={handleStopAndLog}
              className="min-h-[48px] px-5 py-3 rounded-xl bg-accent text-accent-ink text-sm font-semibold flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookmarkPlus className="w-4 h-4" />
              <span>{t.logThisBrew}</span>
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

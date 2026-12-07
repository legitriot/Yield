import { Archive, ArrowUpRight, Check, History, Minus, Pin, Plus } from 'lucide-react';
import { useEffect, useState, type RefObject } from 'react';
import {
  BREW_METHODS,
  GRIND_LEVELS,
  GRIND_ORDER,
  clicksToMicrons,
  getGrindById,
  getGrinderSpec,
  getRecipeDurationSec,
  getRecipesForMethod,
} from '../data/recipes';
import { TRANSLATIONS, getRecipeLocalized } from '../i18n/translations';
import {
  BrewConfig,
  BrewLogEntry,
  BrewMethodId,
  BrewRecipe,
  CoffeeBean,
  GrinderModel,
  GrindLevelId,
  Language,
  UnitSystem,
} from '../types/brew';
import {
  celsiusToDisplayTemp,
  displayTempToCelsius,
  formatRatio,
  formatSeconds,
  formatTemp,
  formatWeight,
  getDaysOffRoast,
  gramsToUnitValue,
  normalizeNumericText,
  parseTimeInput,
  stepTempByUnit,
  unitValueToGrams,
} from '../utils/format';
import { MethodIcon } from './MethodIcon';

interface BrewConfiguratorProps {
  lang: Language;
  unitSystem: UnitSystem;
  grinderModel: GrinderModel;
  pinnedMethods: BrewMethodId[];
  config: BrewConfig;
  beans: CoffeeBean[];
  activeRecipe: BrewRecipe;
  lastBeanLog?: BrewLogEntry;
  totalWaterGrams: number;
  totalDurationSec: number;
  recipeSectionRef?: RefObject<HTMLElement | null>;
  onSelectMethod: (methodId: BrewMethodId) => void;
  onTogglePinMethod: (methodId: BrewMethodId) => void;
  onSelectBean: (beanId: string) => void;
  onLoadLastBeanLog?: (entry: BrewLogEntry) => void;
  onOpenAddBean: () => void;
  onArchiveBean: (beanId: string) => void;
  onSelectRecipe: (recipeId: string) => void;
  onSelectGrind: (grindLevel: GrindLevelId) => void;
  onChangeGrinderModel: (grinderModel: GrinderModel) => void;
  onChangeClicks: (clicks: number) => void;
  onChangeDose: (dose: number) => void;
  onChangeRatio: (ratio: number) => void;
  onChangeTemp: (waterTempC: number) => void;
  onChangeTargetTime: (targetTimeSec: number) => void;
}

const SELECTED_CONFIG_SURFACE =
  'bg-accent-soft text-ink border border-accent shadow-[inset_0_0_0_1px_var(--yield-accent)]';

const UNSELECTED_CONFIG_SURFACE =
  'bg-surface text-ink border border-line hover:border-line-strong';

export function BrewConfigurator({
  lang,
  unitSystem,
  grinderModel,
  pinnedMethods,
  config,
  beans,
  activeRecipe,
  lastBeanLog,
  totalWaterGrams,
  totalDurationSec,
  recipeSectionRef,
  onSelectMethod,
  onTogglePinMethod,
  onSelectBean,
  onLoadLastBeanLog,
  onOpenAddBean,
  onArchiveBean,
  onSelectRecipe,
  onSelectGrind,
  onChangeGrinderModel,
  onChangeClicks,
  onChangeDose,
  onChangeRatio,
  onChangeTemp,
  onChangeTargetTime,
}: BrewConfiguratorProps) {
  const t = TRANSLATIONS[lang];
  const [isShowingAllMethods, setIsShowingAllMethods] = useState(false);

  const doseDisplayValue = gramsToUnitValue(config.doseGrams, unitSystem);
  const doseUnitSuffix = unitSystem === 'imperial' ? 'oz' : 'g';
  const doseButtonStepGrams = 0.5;

  const [doseText, setDoseText] = useState<string>(String(doseDisplayValue));
  const [isDoseFocused, setIsDoseFocused] = useState(false);

  const formatRatioInputValue = (ratio: number) =>
    Number.isInteger(ratio) ? String(ratio) : String(Number(ratio.toFixed(2)));
  const [ratioText, setRatioText] = useState<string>(formatRatioInputValue(config.ratio));
  const [isRatioFocused, setIsRatioFocused] = useState(false);

  const displayTempValue = celsiusToDisplayTemp(config.waterTempC, unitSystem);
  const tempUnitSuffix = unitSystem === 'imperial' ? '°F' : '°C';
  const [tempText, setTempText] = useState<string>(String(displayTempValue));
  const [isTempFocused, setIsTempFocused] = useState(false);

  const [timeText, setTimeText] = useState<string>(formatSeconds(config.targetTimeSec));
  const [isTimeFocused, setIsTimeFocused] = useState(false);

  useEffect(() => {
    if (!isDoseFocused) {
      setDoseText(String(doseDisplayValue));
    }
  }, [doseDisplayValue, isDoseFocused]);

  useEffect(() => {
    if (!isRatioFocused) {
      setRatioText(formatRatioInputValue(config.ratio));
    }
  }, [config.ratio, isRatioFocused]);

  useEffect(() => {
    if (!isTempFocused) {
      setTempText(String(displayTempValue));
    }
  }, [displayTempValue, isTempFocused]);

  useEffect(() => {
    if (!isTimeFocused) {
      setTimeText(formatSeconds(config.targetTimeSec));
    }
  }, [config.targetTimeSec, isTimeFocused]);

  const methodRecipes = getRecipesForMethod(config.methodId);
  const selectedGrind = getGrindById(config.grindLevel);
  const grinderSpec = getGrinderSpec(grinderModel);
  const liveMicrons = clicksToMicrons(config.grinderClicks, grinderModel);
  const recommendedGrindLabel = t.grindNames[activeRecipe.recommendedGrind].shortLabel;

  const visiblePinnedMethods = BREW_METHODS.filter((m) => pinnedMethods.includes(m.id));
  const isActiveMethodPinned = pinnedMethods.includes(config.methodId);
  const isAtPinLimit = pinnedMethods.length >= 3;

  const grindDelta =
    GRIND_ORDER.indexOf(config.grindLevel) - GRIND_ORDER.indexOf(activeRecipe.recommendedGrind);

  const grindNote =
    grindDelta === 0
      ? t.matchesTarget
      : grindDelta < 0
        ? t.finerThanTarget(recommendedGrindLabel)
        : t.coarserThanTarget(recommendedGrindLabel);

  const ratioStep = config.methodId === 'espresso' ? 0.1 : 0.5;
  const minRatio =
    config.methodId === 'espresso' ? 1.0 : config.methodId === 'aeropress' ? 3.0 : 8.0;
  const maxRatio = config.methodId === 'espresso' ? 4.5 : 20.0;

  const defaultRecipeDurationSec = getRecipeDurationSec(activeRecipe);
  const minTargetTimeSec = Math.max(activeRecipe.steps.length, 5);
  const maxTargetTimeSec = 3600;
  const timeStepSec = config.methodId === 'espresso' ? 1 : 5;

  const isTempCustomized =
    celsiusToDisplayTemp(config.waterTempC, unitSystem) !==
    celsiusToDisplayTemp(activeRecipe.waterTempC, unitSystem);
  const isTimeCustomized = Math.round(config.targetTimeSec) !== Math.round(defaultRecipeDurationSec);

  const stepDoseGrams = (direction: -1 | 1) => {
    const next = Math.min(
      250,
      Math.max(1, Number((config.doseGrams + direction * doseButtonStepGrams).toFixed(2)))
    );
    onChangeDose(next);
  };

  const commitDoseDraft = (raw: string) => {
    const normalized = normalizeNumericText(raw).trim();
    const parsed = parseFloat(normalized);
    if (!Number.isNaN(parsed) && parsed > 0) {
      const grams = Math.min(250, Math.max(1, unitValueToGrams(parsed, unitSystem)));
      onChangeDose(grams);
      setDoseText(String(gramsToUnitValue(grams, unitSystem)));
    } else {
      setDoseText(String(doseDisplayValue));
    }
  };

  const stepRatio = (direction: -1 | 1) => {
    let rawNext: number;
    if (ratioStep === 0.5) {
      rawNext =
        direction > 0
          ? Math.floor(config.ratio * 2 + 1e-6) / 2 + 0.5
          : Math.ceil(config.ratio * 2 - 1e-6) / 2 - 0.5;
    } else {
      rawNext = Number((config.ratio + direction * ratioStep).toFixed(1));
    }
    const clamped = Math.min(maxRatio, Math.max(minRatio, Number(rawNext.toFixed(2))));
    onChangeRatio(clamped);
  };

  const commitRatioDraft = (raw: string) => {
    const normalized = normalizeNumericText(raw).trim();
    const parsed = parseFloat(normalized);
    if (!Number.isNaN(parsed) && parsed > 0) {
      const clamped = Math.min(maxRatio, Math.max(minRatio, Number(parsed.toFixed(2))));
      onChangeRatio(clamped);
      setRatioText(formatRatioInputValue(clamped));
    } else {
      setRatioText(formatRatioInputValue(config.ratio));
    }
  };

  const stepTemp = (deltaUnit: number) => {
    const nextCelsius = stepTempByUnit(config.waterTempC, deltaUnit, unitSystem);
    onChangeTemp(nextCelsius);
  };

  const commitTempDraft = (raw: string) => {
    const normalized = normalizeNumericText(raw).trim();
    const parsed = parseFloat(normalized);
    if (!Number.isNaN(parsed)) {
      const nextCelsius = Math.min(100, Math.max(0, displayTempToCelsius(parsed, unitSystem)));
      onChangeTemp(nextCelsius);
      setTempText(String(celsiusToDisplayTemp(nextCelsius, unitSystem)));
    } else {
      setTempText(String(displayTempValue));
    }
  };

  const commitTimeDraft = (raw: string) => {
    const normalized = normalizeNumericText(raw).trim();
    const parsed = parseTimeInput(normalized);
    if (parsed !== null && parsed > 0) {
      const clamped = Math.min(maxTargetTimeSec, Math.max(minTargetTimeSec, Math.round(parsed)));
      onChangeTargetTime(clamped);
      setTimeText(formatSeconds(clamped));
    } else {
      setTimeText(formatSeconds(config.targetTimeSec));
    }
  };

  return (
    <div className="space-y-8">
      {/* 01. Coffee Bean Selection & Add New */}
      <section aria-labelledby="section-bean">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 id="section-bean" className="text-sm font-semibold tracking-tight text-ink">
            {t.sectionBean}
          </h2>

          <button
            type="button"
            onClick={onOpenAddBean}
            className="min-h-[44px] px-3.5 py-2 rounded-xl border border-line-strong bg-surface text-xs font-semibold text-ink hover:bg-accent-soft hover:border-accent hover:text-accent active:scale-[0.98] transition-all duration-200 ease-out inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.addBean}</span>
          </button>
        </div>

        {beans.length === 0 ? (
          <div className="p-4 rounded-xl border border-dashed border-line-strong text-center">
            <p className="text-xs text-ink-muted">{t.noBeansYet}</p>
          </div>
        ) : (
          <div
            role="radiogroup"
            aria-labelledby="section-bean"
            className="space-y-2 max-h-[244px] overflow-y-auto pe-0.5"
          >
            {beans.map((bean) => {
              const isSelected = bean.id === config.beanId;
              const daysOffRoast = getDaysOffRoast(bean.roastDate);
              const metaParts = [
                bean.roaster || bean.origin,
                t.processNames[bean.process],
                t.roastNames[bean.roast],
                daysOffRoast !== null ? t.daysOffRoastShort(daysOffRoast) : null,
              ].filter(Boolean);

              return (
                <div
                  key={bean.id}
                  className={`flex items-center gap-1 rounded-xl transition-all duration-200 ease-out ${
                    isSelected ? SELECTED_CONFIG_SURFACE : UNSELECTED_CONFIG_SURFACE
                  }`}
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => onSelectBean(bean.id)}
                    className="flex-1 min-w-0 min-h-[56px] text-start px-3.5 py-3 cursor-pointer"
                  >
                    <div className="text-sm font-semibold tracking-tight truncate">{bean.name}</div>
                    <div className="mt-0.5 text-xs truncate text-ink-muted">
                      {metaParts.join(' · ')}
                      {bean.tastingNotes ? ` — ${bean.tastingNotes}` : ''}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onArchiveBean(bean.id)}
                    aria-label={t.aria.archiveBeanFor(bean.name)}
                    title={t.archiveBean}
                    className="w-11 h-11 me-1 rounded-lg flex items-center justify-center shrink-0 text-ink-muted hover:text-ink transition-colors cursor-pointer"
                  >
                    <Archive className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Inline "Last brew with this bean" 1-tap dial-in recall */}
        {lastBeanLog && onLoadLastBeanLog && (
          <div className="mt-2.5 flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl bg-surface-muted border border-line">
            <div className="flex items-start gap-2 min-w-0">
              <History className="w-3.5 h-3.5 text-ink-muted shrink-0 mt-0.5" aria-hidden="true" />
              <div className="min-w-0 text-xs">
                <div className="font-medium text-ink truncate">
                  {t.lastBrewLabel} · {t.methodNames[lastBeanLog.methodId].shortName} ·{' '}
                  {t.balanceShort[lastBeanLog.balance]}
                </div>
                <div dir="ltr" className="font-mono text-[11px] text-ink-muted tabular-nums truncate mt-0.5">
                  {formatWeight(lastBeanLog.doseGrams, unitSystem)} · {formatRatio(lastBeanLog.ratio)} ·{' '}
                  {lastBeanLog.grinderClicks} {t.clicksShort}
                  {lastBeanLog.grinderModel === 'c40-redclix' ? ` (${t.grinderRedClixShort})` : ''} ·{' '}
                  {formatSeconds(lastBeanLog.actualTimeSec)}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onLoadLastBeanLog(lastBeanLog)}
              className="min-h-[36px] px-3 rounded-lg border border-line-strong bg-surface text-xs font-semibold text-ink hover:bg-accent hover:text-accent-ink hover:border-accent transition-all inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{t.repeatShort}</span>
              <ArrowUpRight className="w-3 h-3 rtl:-scale-x-100" />
            </button>
          </div>
        )}
      </section>

      {/* 02. Method Selection (Pinned 3 Favorites + Non-Destructive Quick Selector for All 9 Brewers) */}
      <section aria-labelledby="section-method" className="pt-6 border-t border-line">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="min-w-0">
            <h2 id="section-method" className="text-sm font-semibold tracking-tight text-ink">
              {t.sectionMethod}
            </h2>
            <p className="text-xs text-ink-muted truncate mt-0.5">
              {isShowingAllMethods ? t.quickSelectMethodHint : t.methodNames[config.methodId].category}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsShowingAllMethods((prev) => !prev)}
            className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
              isShowingAllMethods
                ? 'bg-accent text-accent-ink border-accent hover:opacity-90'
                : 'bg-surface text-ink-muted border-line hover:border-line-strong hover:text-ink'
            }`}
          >
            {isShowingAllMethods ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>{t.donePinning}</span>
              </>
            ) : (
              <>
                <Pin className="w-3.5 h-3.5 text-accent" />
                <span>{t.pinMethods}</span>
              </>
            )}
          </button>
        </div>

        {isShowingAllMethods ? (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-ink-muted">
                {isAtPinLimit ? t.pinLimitHint : t.pinHelper}
              </span>
              <span className="font-mono font-semibold text-accent tabular-nums shrink-0">
                {t.pinnedCount(pinnedMethods.length)}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {BREW_METHODS.map((method) => {
                const isSelected = method.id === config.methodId;
                const isPinned = pinnedMethods.includes(method.id);
                const isPinDisabled =
                  (!isPinned && isAtPinLimit) || (isPinned && pinnedMethods.length <= 1);
                return (
                  <div
                    key={method.id}
                    className={`relative rounded-xl transition-all duration-200 ease-out ${
                      isSelected ? SELECTED_CONFIG_SURFACE : UNSELECTED_CONFIG_SURFACE
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelectMethod(method.id);
                        setIsShowingAllMethods(false);
                      }}
                      aria-pressed={isSelected}
                      className="w-full h-full flex flex-col items-start justify-between gap-2.5 min-h-[76px] p-3.5 text-start cursor-pointer"
                    >
                      <MethodIcon
                        methodId={method.id}
                        className={`w-5 h-5 ${isSelected ? 'text-accent' : 'text-ink-muted'}`}
                      />
                      <span className="text-xs font-semibold leading-none whitespace-nowrap truncate w-full">
                        {t.methodNames[method.id].shortName}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onTogglePinMethod(method.id);
                      }}
                      disabled={isPinDisabled}
                      aria-pressed={isPinned}
                      aria-label={`${isPinned ? 'Unpin' : 'Pin'} ${t.methodNames[method.id].name}`}
                      title={isPinned ? t.pinnedCount(pinnedMethods.length) : t.pinMethods}
                      className={`absolute top-1 end-1 w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
                        isPinned
                          ? 'text-accent'
                          : 'text-ink-muted hover:text-ink hover:bg-surface-muted'
                      }`}
                    >
                      <Pin className={`w-3.5 h-3.5 ${isPinned ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            {!isActiveMethodPinned && (
              <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-accent-soft border border-accent text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <MethodIcon methodId={config.methodId} className="w-4 h-4 text-accent shrink-0" />
                  <span className="font-semibold text-ink truncate">
                    {t.methodNames[config.methodId].name}
                  </span>
                  <span className="text-ink-muted truncate">· {t.unpinnedActiveNote}</span>
                </div>
              </div>
            )}

            <div className="grid grid-cols-3 gap-2">
              {visiblePinnedMethods.map((method) => {
                const isSelected = method.id === config.methodId;
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => onSelectMethod(method.id)}
                    aria-pressed={isSelected}
                    className={`group flex flex-col items-start justify-between gap-2.5 min-h-[76px] p-3.5 rounded-xl text-start transition-all duration-200 ease-out active:scale-[0.98] cursor-pointer ${
                      isSelected ? SELECTED_CONFIG_SURFACE : UNSELECTED_CONFIG_SURFACE
                    }`}
                  >
                    <MethodIcon
                      methodId={method.id}
                      className={`w-5 h-5 transition-colors duration-150 ${
                        isSelected
                          ? 'text-accent'
                          : 'text-ink-muted group-hover:text-ink'
                      }`}
                    />
                    <span className="text-xs font-semibold leading-none whitespace-nowrap truncate w-full">
                      {t.methodNames[method.id].shortName}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* 03. Brew Recipe Selection */}
      <section
        ref={recipeSectionRef}
        aria-labelledby="section-recipe"
        className="pt-6 border-t border-line"
      >
        <div className="flex items-baseline justify-between mb-3">
          <h2 id="section-recipe" className="text-sm font-semibold tracking-tight text-ink">
            {t.sectionRecipe}
          </h2>
          <span className="text-xs text-ink-muted tabular-nums">
            {t.profiles(methodRecipes.length)}
          </span>
        </div>

        <div className="space-y-2">
          {methodRecipes.map((recipe) => {
            const isSelected = recipe.id === activeRecipe.id;
            const recipeDuration = recipe.steps.reduce((acc, s) => acc + s.durationSec, 0);
            const localized = getRecipeLocalized(recipe.id, lang, {
              name: recipe.name,
              summary: recipe.summary,
            });
            return (
              <button
                key={recipe.id}
                type="button"
                onClick={() => onSelectRecipe(recipe.id)}
                aria-pressed={isSelected}
                className={`w-full text-start p-4 rounded-xl transition-all duration-200 ease-out active:scale-[0.99] cursor-pointer ${
                  isSelected ? SELECTED_CONFIG_SURFACE : UNSELECTED_CONFIG_SURFACE
                }`}
              >
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-sm font-semibold tracking-tight">{localized.name}</span>
                  <span
                    dir="ltr"
                    className={`font-mono text-xs tabular-nums shrink-0 ${
                      isSelected ? 'text-accent font-medium' : 'text-ink-muted'
                    }`}
                  >
                    {formatRatio(recipe.ratio)} · {formatTemp(recipe.waterTempC, unitSystem)} ·{' '}
                    {formatSeconds(recipeDuration)}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                  {localized.summary}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 04. Grind Size & Clicks */}
      <section aria-labelledby="section-grind" className="pt-6 border-t border-line">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="min-w-0">
            <h2 id="section-grind" className="text-sm font-semibold tracking-tight text-ink">
              {t.sectionGrind}
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted">
              {grinderModel === 'c40-redclix' ? t.grindSubtitleRedClix : t.grindSubtitleC40}
            </p>
          </div>

          <div
            role="radiogroup"
            aria-label={t.aria.selectGrinder}
            className="inline-flex items-center p-0.5 rounded-lg border border-line bg-surface-muted shrink-0"
          >
            {(
              [
                { id: 'c40' as GrinderModel, label: t.grinderC40Short },
                { id: 'c40-redclix' as GrinderModel, label: t.grinderRedClixShort },
              ] as const
            ).map((option) => {
              const active = grinderModel === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onChangeGrinderModel(option.id)}
                  className={`min-h-[36px] px-2.5 rounded-md text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-surface text-ink shadow-sm border border-line'
                      : 'text-ink-muted hover:text-ink border border-transparent'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <div
          role="radiogroup"
          aria-labelledby="section-grind"
          className="grid grid-cols-3 gap-1.5"
        >
          {GRIND_LEVELS.map((grind) => {
            const isSelected = grind.id === config.grindLevel;
            const isRecommended = grind.id === activeRecipe.recommendedGrind;
            return (
              <button
                key={grind.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onSelectGrind(grind.id)}
                className={`min-h-[44px] px-2 sm:px-2.5 py-2 rounded-lg text-xs font-semibold transition-all duration-200 ease-out active:scale-[0.98] whitespace-nowrap cursor-pointer ${
                  isSelected ? SELECTED_CONFIG_SURFACE : UNSELECTED_CONFIG_SURFACE
                }`}
              >
                <span>{t.grindNames[grind.id].shortLabel}</span>
                {isRecommended && (
                  <>
                    <span className="ms-1 text-accent" aria-hidden="true">
                      *
                    </span>
                    <span className="sr-only"> ({t.recommendedWord})</span>
                  </>
                )}
              </button>
            );
          })}
        </div>
        <div className="mt-1.5 flex items-baseline justify-between gap-2">
          <p className="text-[11px] text-ink-muted">{t.recommendedGrindLegend}</p>
          <span dir="ltr" className="text-[11px] text-ink-muted font-mono tabular-nums shrink-0">
            {selectedGrind.microns}
          </span>
        </div>

        {/* Fine Grinder Setting Stepper */}
        <div className="mt-2.5 flex items-center justify-between gap-3 py-2.5 px-3.5 rounded-xl bg-surface-muted border border-line">
          <div className="min-w-0">
            <div className="flex items-baseline gap-1.5 min-w-0">
              <span className="text-xs font-medium text-ink truncate">{t.grinderSetting}</span>
              <span dir="ltr" className="font-mono text-xs text-ink-muted tabular-nums shrink-0">
                ~{liveMicrons} μm
              </span>
            </div>
            <div className="text-xs text-ink-muted truncate">{grindNote}</div>
          </div>

          <div className="flex items-center gap-1 shrink-0" dir="ltr">
            <button
              type="button"
              onClick={() => onChangeClicks(Math.max(0, config.grinderClicks - 1))}
              disabled={config.grinderClicks <= 0}
              aria-label={t.aria.decreaseClicks}
              className="w-11 h-11 rounded-lg flex items-center justify-center border border-line bg-surface text-ink hover:border-accent hover:text-accent disabled:opacity-30 disabled:pointer-events-none active:scale-95 transition-all cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <div
              dir={lang === 'fa' ? 'rtl' : 'ltr'}
              className="min-w-[86px] px-1 text-center font-mono text-sm font-semibold tabular-nums text-ink whitespace-nowrap"
            >
              {config.grinderClicks}{' '}
              <span className="text-xs font-normal text-ink-muted font-sans">
                {t.clicksShort}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onChangeClicks(Math.min(grinderSpec.maxClicks, config.grinderClicks + 1))}
              disabled={config.grinderClicks >= grinderSpec.maxClicks}
              aria-label={t.aria.increaseClicks}
              className="w-11 h-11 rounded-lg flex items-center justify-center border border-line bg-surface text-ink hover:border-accent hover:text-accent disabled:opacity-30 disabled:pointer-events-none active:scale-95 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 05. Dose & Ratio */}
      <section aria-labelledby="section-dose" className="pt-6 border-t border-line">
        <div className="flex items-baseline justify-between mb-3">
          <h2 id="section-dose" className="text-sm font-semibold tracking-tight text-ink">
            {t.sectionDose}
          </h2>
          <span className="text-xs text-ink-muted">{t.autoScalesNote}</span>
        </div>

        {/* Main Dose Control (Decimal-Friendly Keyboard Input + ±0.5g Stepper) */}
        <div
          dir="ltr"
          className="flex items-center justify-between gap-3 p-3 rounded-xl border border-line bg-surface"
        >
          <button
            type="button"
            onClick={() => stepDoseGrams(-1)}
            disabled={config.doseGrams <= 1}
            aria-label={t.aria.decreaseDose}
            className="w-12 h-12 rounded-lg flex items-center justify-center border border-line text-ink hover:bg-accent-soft hover:border-accent hover:text-accent disabled:opacity-30 disabled:pointer-events-none active:scale-95 transition-all cursor-pointer"
          >
            <Minus className="w-4 h-4" />
          </button>

          <div className="flex flex-col items-center">
            <div className="flex items-baseline gap-1">
              <input
                type="text"
                inputMode="decimal"
                aria-label={`Coffee dose in ${doseUnitSuffix}`}
                value={doseText}
                onFocus={() => setIsDoseFocused(true)}
                onBlur={() => {
                  setIsDoseFocused(false);
                  commitDoseDraft(doseText);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.currentTarget.blur();
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    stepDoseGrams(1);
                    setIsDoseFocused(false);
                  } else if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    stepDoseGrams(-1);
                    setIsDoseFocused(false);
                  }
                }}
                onChange={(e) => {
                  const normalized = normalizeNumericText(e.target.value);
                  if (!/^\d*\.?\d*$/.test(normalized)) return;
                  setDoseText(normalized);
                  if (normalized === '' || normalized === '.' || normalized.endsWith('.')) return;
                  const parsed = parseFloat(normalized);
                  if (!Number.isNaN(parsed) && parsed > 0) {
                    const grams = unitValueToGrams(parsed, unitSystem);
                    if (grams >= 1 && grams <= 250) {
                      onChangeDose(grams);
                    }
                  }
                }}
                className="w-24 text-center font-mono text-3xl font-bold tracking-tight tabular-nums bg-transparent text-ink focus:outline-none"
              />
              <span className="font-mono text-base font-medium text-ink-muted">
                {doseUnitSuffix}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => stepDoseGrams(1)}
            disabled={config.doseGrams >= 250}
            aria-label={t.aria.increaseDose}
            className="w-12 h-12 rounded-lg flex items-center justify-center border border-line text-ink hover:bg-accent-soft hover:border-accent hover:text-accent disabled:opacity-30 disabled:pointer-events-none active:scale-95 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Dose Presets */}
        <div dir="ltr" className="mt-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {activeRecipe.dosePresets.map((preset) => {
            const active = Math.abs(config.doseGrams - preset) < 0.01;
            return (
              <button
                key={preset}
                type="button"
                onClick={() => onChangeDose(preset)}
                aria-pressed={active}
                className={`min-h-[44px] flex-1 px-3 py-2 rounded-lg font-mono text-xs font-semibold tabular-nums transition-all duration-200 ease-out whitespace-nowrap cursor-pointer ${
                  active ? SELECTED_CONFIG_SURFACE : UNSELECTED_CONFIG_SURFACE
                }`}
              >
                {formatWeight(preset, unitSystem)}
              </button>
            );
          })}
        </div>

        {/* Editable Touch-Friendly Ratio Stepper (±0.5 Filter/Immersion, ±0.1 Espresso) */}
        <div className="mt-3 flex items-center justify-between gap-2 py-2.5 px-3.5 rounded-xl bg-surface-muted border border-line">
          <div className="text-xs font-medium text-ink min-w-0 truncate">{t.ratioLabel}</div>

          <div className="flex items-center gap-1 shrink-0" dir="ltr">
            <button
              type="button"
              onClick={() => stepRatio(-1)}
              disabled={config.ratio <= minRatio}
              aria-label={t.aria.decreaseRatio}
              className="w-11 h-11 rounded-lg flex items-center justify-center border border-line bg-surface text-ink hover:border-accent hover:text-accent disabled:opacity-30 disabled:pointer-events-none active:scale-95 transition-all cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <div className="min-w-[82px] px-1 flex items-baseline justify-center gap-0.5">
              <span className="font-mono text-sm font-semibold text-ink-muted">1:</span>
              <input
                type="text"
                inputMode="decimal"
                aria-label={t.aria.ratioInput}
                value={ratioText}
                onFocus={() => setIsRatioFocused(true)}
                onBlur={() => {
                  setIsRatioFocused(false);
                  commitRatioDraft(ratioText);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.currentTarget.blur();
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    stepRatio(1);
                    setIsRatioFocused(false);
                  } else if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    stepRatio(-1);
                    setIsRatioFocused(false);
                  }
                }}
                onChange={(e) => {
                  const normalized = normalizeNumericText(e.target.value);
                  if (!/^\d*\.?\d*$/.test(normalized)) return;
                  setRatioText(normalized);
                  if (normalized === '' || normalized === '.' || normalized.endsWith('.')) return;
                  const parsed = parseFloat(normalized);
                  if (!Number.isNaN(parsed) && parsed >= minRatio && parsed <= maxRatio) {
                    onChangeRatio(Number(parsed.toFixed(2)));
                  }
                }}
                className="w-12 text-center font-mono text-sm font-semibold tabular-nums bg-transparent text-ink focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => stepRatio(1)}
              disabled={config.ratio >= maxRatio}
              aria-label={t.aria.increaseRatio}
              className="w-11 h-11 rounded-lg flex items-center justify-center border border-line bg-surface text-ink hover:border-accent hover:text-accent disabled:opacity-30 disabled:pointer-events-none active:scale-95 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Editable Water Temperature Stepper — Clean ±1°F / ±1°C Stepping */}
        <div className="mt-2.5 flex items-center justify-between gap-2 py-2.5 px-3.5 rounded-xl bg-surface-muted border border-line">
          <div className="min-w-0">
            <div className="text-xs font-medium text-ink truncate">{t.waterTempLabel}</div>
            {isTempCustomized && (
              <button
                type="button"
                onClick={() => onChangeTemp(activeRecipe.waterTempC)}
                className="mt-0.5 text-[11px] text-ink-muted underline hover:text-ink transition-colors cursor-pointer"
              >
                {t.defaultValueHint(formatTemp(activeRecipe.waterTempC, unitSystem))}
              </button>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0" dir="ltr">
            <button
              type="button"
              onClick={() => stepTemp(-1)}
              disabled={config.waterTempC <= 0}
              aria-label={t.aria.decreaseTemp}
              className="w-11 h-11 rounded-lg flex items-center justify-center border border-line bg-surface text-ink hover:border-accent hover:text-accent disabled:opacity-30 disabled:pointer-events-none active:scale-95 transition-all cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <div className="min-w-[82px] px-1 flex items-baseline justify-center gap-0.5">
              <input
                type="text"
                inputMode="numeric"
                aria-label={`${t.waterTempLabel} (${tempUnitSuffix})`}
                value={tempText}
                onFocus={() => setIsTempFocused(true)}
                onBlur={() => {
                  setIsTempFocused(false);
                  commitTempDraft(tempText);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.currentTarget.blur();
                  }
                }}
                onChange={(e) => {
                  const normalized = normalizeNumericText(e.target.value);
                  if (!/^\d*$/.test(normalized)) return;
                  setTempText(normalized);
                  if (normalized === '') return;
                  const parsed = parseInt(normalized, 10);
                  if (!Number.isNaN(parsed)) {
                    const nextC = displayTempToCelsius(parsed, unitSystem);
                    if (nextC >= 0 && nextC <= 100) {
                      onChangeTemp(nextC);
                    }
                  }
                }}
                className="w-11 text-center font-mono text-sm font-semibold tabular-nums bg-transparent text-ink focus:outline-none"
              />
              <span className="font-mono text-xs text-ink-muted">{tempUnitSuffix}</span>
            </div>
            <button
              type="button"
              onClick={() => stepTemp(1)}
              disabled={config.waterTempC >= 100}
              aria-label={t.aria.increaseTemp}
              className="w-11 h-11 rounded-lg flex items-center justify-center border border-line bg-surface text-ink hover:border-accent hover:text-accent disabled:opacity-30 disabled:pointer-events-none active:scale-95 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Editable Target Brew Time Stepper (Colon-Friendly Text Input + ±Step) */}
        <div className="mt-2.5 flex items-center justify-between gap-2 py-2.5 px-3.5 rounded-xl bg-surface-muted border border-line">
          <div className="min-w-0">
            <div className="text-xs font-medium text-ink truncate">{t.targetTimeLabel}</div>
            {isTimeCustomized && (
              <button
                type="button"
                onClick={() => onChangeTargetTime(defaultRecipeDurationSec)}
                className="mt-0.5 text-[11px] text-ink-muted underline hover:text-ink transition-colors cursor-pointer"
              >
                {t.defaultValueHint(formatSeconds(defaultRecipeDurationSec))}
              </button>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0" dir="ltr">
            <button
              type="button"
              onClick={() =>
                onChangeTargetTime(Math.max(minTargetTimeSec, config.targetTimeSec - timeStepSec))
              }
              disabled={config.targetTimeSec <= minTargetTimeSec}
              aria-label={t.aria.decreaseTime}
              className="w-11 h-11 rounded-lg flex items-center justify-center border border-line bg-surface text-ink hover:border-accent hover:text-accent disabled:opacity-30 disabled:pointer-events-none active:scale-95 transition-all cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <input
              type="text"
              inputMode="text"
              aria-label={t.targetTimeLabel}
              value={timeText}
              onFocus={() => setIsTimeFocused(true)}
              onBlur={() => {
                setIsTimeFocused(false);
                commitTimeDraft(timeText);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.currentTarget.blur();
                }
              }}
              onChange={(e) => {
                const normalized = normalizeNumericText(e.target.value);
                if (!/^[\d:]*$/.test(normalized)) return;
                setTimeText(normalized);
                const parsed = parseTimeInput(normalized);
                if (parsed !== null && parsed >= minTargetTimeSec && parsed <= maxTargetTimeSec) {
                  onChangeTargetTime(parsed);
                }
              }}
              className="w-[82px] px-1 text-center font-mono text-sm font-semibold tabular-nums bg-transparent text-ink focus:outline-none"
            />
            <button
              type="button"
              onClick={() =>
                onChangeTargetTime(Math.min(maxTargetTimeSec, config.targetTimeSec + timeStepSec))
              }
              disabled={config.targetTimeSec >= maxTargetTimeSec}
              aria-label={t.aria.increaseTime}
              className="w-11 h-11 rounded-lg flex items-center justify-center border border-line bg-surface text-ink hover:border-accent hover:text-accent disabled:opacity-30 disabled:pointer-events-none active:scale-95 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Streamlined Computed Output Strip */}
        <div className="mt-4 pt-4 border-t border-line flex items-baseline justify-between gap-3">
          <span className="text-xs font-medium text-ink-muted">
            {activeRecipe.yieldLabel === 'Yield'
              ? t.targetYieldOutputLabel
              : t.totalWaterOutputLabel}
          </span>
          <div dir="ltr" className="inline-flex items-baseline gap-2 tabular-nums">
            <span className="font-mono text-lg font-bold text-ink">
              {formatWeight(totalWaterGrams, unitSystem)}
            </span>
            <span className="font-mono text-xs text-ink-muted">
              ({formatRatio(config.ratio)} · {formatSeconds(totalDurationSec)})
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}

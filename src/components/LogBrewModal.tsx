import { AlertCircle, Minus, Plus, X } from 'lucide-react';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { getMethodById } from '../data/recipes';
import { TRANSLATIONS, getRecipeLocalized } from '../i18n/translations';
import {
  BrewConfig,
  BrewLogEntry,
  BrewRecipe,
  CoffeeBean,
  ExtractionBalance,
  GrinderModel,
  Language,
  UnitSystem,
} from '../types/brew';
import {
  formatRatio,
  formatSeconds,
  formatTemp,
  formatWeight,
  gramsToUnitValue,
  normalizeNumericText,
  parseTimeInput,
  unitValueToGrams,
} from '../utils/format';
import { generateRecordId } from '../utils/id';
import { useModalFocusTrap } from '../utils/useModalFocusTrap';

interface LogBrewModalProps {
  isOpen: boolean;
  lang: Language;
  unitSystem: UnitSystem;
  grinderModel: GrinderModel;
  config: BrewConfig;
  beans: CoffeeBean[];
  recipe: BrewRecipe;
  totalWaterGrams: number;
  targetTimeSec: number;
  capturedTimeSec: number;
  onClose: () => void;
  onOpenAddBean: () => void;
  onSave: (entry: BrewLogEntry) => void;
}

const BALANCE_VALUES: ExtractionBalance[] = ['under', 'balanced', 'over'];

export function LogBrewModal({
  isOpen,
  lang,
  unitSystem,
  grinderModel,
  config,
  beans,
  recipe,
  totalWaterGrams,
  targetTimeSec,
  capturedTimeSec,
  onClose,
  onOpenAddBean,
  onSave,
}: LogBrewModalProps) {
  const t = TRANSLATIONS[lang];
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const [selectedBeanId, setSelectedBeanId] = useState<string>(config.beanId || '__custom__');
  const [customCoffeeName, setCustomCoffeeName] = useState('');
  const [actualYield, setActualYield] = useState(
    String(gramsToUnitValue(totalWaterGrams, unitSystem))
  );
  const [actualTimeText, setActualTimeText] = useState(formatSeconds(capturedTimeSec));
  const [balance, setBalance] = useState<ExtractionBalance>('balanced');
  const [rating, setRating] = useState<number>(4);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  useModalFocusTrap(isOpen, dialogRef, onClose);

  useEffect(() => {
    if (isOpen) {
      const hasConfigBean = beans.some((b) => b.id === config.beanId);
      setSelectedBeanId(hasConfigBean ? config.beanId : beans[0]?.id ?? '__custom__');
      setCustomCoffeeName('');
      setActualYield(String(gramsToUnitValue(totalWaterGrams, unitSystem)));
      setActualTimeText(formatSeconds(capturedTimeSec));
      setBalance('balanced');
      setRating(4);
      setError(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, totalWaterGrams, capturedTimeSec, unitSystem]);

  useEffect(() => {
    if (isOpen && config.beanId && beans.some((b) => b.id === config.beanId)) {
      setSelectedBeanId(config.beanId);
    }
  }, [isOpen, config.beanId, beans]);

  if (!isOpen) return null;

  const method = getMethodById(config.methodId);
  const localizedRecipe = getRecipeLocalized(recipe.id, lang, {
    name: recipe.name,
    summary: recipe.summary,
  });

  const yieldFieldLabel =
    unitSystem === 'imperial'
      ? recipe.yieldLabel === 'Yield'
        ? t.actualYieldLabelImperial
        : t.actualWaterLabelImperial
      : recipe.yieldLabel === 'Yield'
        ? t.actualYieldLabel
        : t.actualWaterLabel;

  // Live recalculated ratio based on edited Actual Yield
  const parsedDraftYield = parseFloat(normalizeNumericText(actualYield));
  const liveRatio =
    !Number.isNaN(parsedDraftYield) && parsedDraftYield > 0 && config.doseGrams > 0
      ? Number((unitValueToGrams(parsedDraftYield, unitSystem) / config.doseGrams).toFixed(2))
      : config.ratio;

  const timeNudgeStep = config.methodId === 'espresso' ? 1 : 5;
  const nudgeActualTime = (deltaSec: number) => {
    const parsed = parseTimeInput(normalizeNumericText(actualTimeText));
    const base = parsed !== null && parsed > 0 ? parsed : capturedTimeSec;
    const next = Math.min(3600, Math.max(1, base + deltaSec));
    setActualTimeText(formatSeconds(next));
    if (error) setError(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsedTime = parseTimeInput(normalizeNumericText(actualTimeText));
    if (parsedTime === null || parsedTime <= 0) {
      setError(t.timeFormatError);
      return;
    }

    const parsedInput = parseFloat(normalizeNumericText(actualYield));
    if (Number.isNaN(parsedInput) || parsedInput <= 0) {
      setError(unitSystem === 'imperial' ? t.yieldErrorImperial : t.yieldError);
      return;
    }

    const yieldInGrams = unitValueToGrams(parsedInput, unitSystem);
    const chosenBean = beans.find((b) => b.id === selectedBeanId);
    const resolvedCoffeeName =
      selectedBeanId === '__custom__'
        ? customCoffeeName.trim() || t.untitledCoffee
        : chosenBean?.name ?? (customCoffeeName.trim() || t.untitledCoffee);

    const entry: BrewLogEntry = {
      id: generateRecordId('brew'),
      createdAt: new Date().toISOString(),
      methodId: config.methodId,
      methodName: method.name,
      recipeId: recipe.id,
      recipeName: recipe.name,
      beanId: chosenBean?.id,
      coffeeName: resolvedCoffeeName,
      doseGrams: config.doseGrams,
      yieldGrams: Math.round(yieldInGrams * 10) / 10,
      ratio: Number((yieldInGrams / config.doseGrams).toFixed(2)),
      waterTempC: config.waterTempC,
      grindLevel: config.grindLevel,
      grinderClicks: config.grinderClicks,
      grinderModel,
      actualTimeSec: parsedTime,
      targetTimeSec,
      balance,
      rating,
      notes: notes.trim(),
    };

    onSave(entry);
    setCustomCoffeeName('');
    setNotes('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="log-brew-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="w-full sm:max-w-lg bg-surface text-ink rounded-t-3xl sm:rounded-2xl border-t sm:border border-line max-h-[92vh] flex flex-col overflow-hidden"
      >
        {/* Mobile Bottom Sheet Drag Handle */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1 rounded-full bg-line-strong" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-line">
          <div className="min-w-0">
            <h2 id="log-brew-title" className="text-base font-semibold tracking-tight">
              {t.logModalTitle}
            </h2>
            <p className="text-xs text-ink-muted tabular-nums mt-0.5 truncate">
              {t.methodNames[config.methodId].name} · {localizedRecipe.name} ·{' '}
              <span dir="ltr" className="font-mono inline-block">
                {formatWeight(config.doseGrams, unitSystem)}
              </span>{' '}
              · {t.grindNames[config.grindLevel].shortLabel} ({config.grinderClicks} {t.clicksShort}{' '}
              · {grinderModel === 'c40-redclix' ? t.grinderRedClixShort : t.grinderC40Short})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.cancel}
            className="w-11 h-11 rounded-xl flex items-center justify-center text-ink-muted hover:text-ink hover:bg-surface-muted transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form */}
        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5 space-y-5">
          {/* Coffee Bean Picker */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label htmlFor="log-bean-select" className="text-xs font-medium text-ink">
                {t.coffeeBeanField}
              </label>
              <button
                type="button"
                onClick={onOpenAddBean}
                className="min-h-[44px] px-2 -my-2 text-xs font-semibold text-accent hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t.addBean}</span>
              </button>
            </div>

            <select
              id="log-bean-select"
              value={selectedBeanId}
              onChange={(e) => setSelectedBeanId(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-line-strong bg-surface text-sm text-ink focus:border-accent focus:outline-none"
            >
              {beans.map((bean) => (
                <option key={bean.id} value={bean.id}>
                  {bean.name}
                  {bean.roaster ? ` · ${bean.roaster}` : ''}
                </option>
              ))}
              <option value="__custom__">{t.customCoffeeOption}</option>
            </select>

            {selectedBeanId === '__custom__' && (
              <input
                type="text"
                value={customCoffeeName}
                onChange={(e) => setCustomCoffeeName(e.target.value)}
                placeholder={t.customCoffeePlaceholder}
                autoFocus
                className="mt-2 w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-line-strong bg-surface text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
              />
            )}
          </div>

          {/* Actual Yield + Actual Time with Thumb-Friendly Time Steppers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="actual-yield" className="block text-xs font-medium text-ink mb-1.5">
                {yieldFieldLabel}
              </label>
              <input
                id="actual-yield"
                type="text"
                inputMode="decimal"
                dir="ltr"
                value={actualYield}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? 'log-form-error' : undefined}
                onChange={(e) => {
                  const normalized = normalizeNumericText(e.target.value);
                  if (!/^\d*\.?\d*$/.test(normalized)) return;
                  setActualYield(normalized);
                  if (error) setError(null);
                }}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-line-strong bg-surface font-mono text-sm tabular-nums text-ink focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="actual-time" className="block text-xs font-medium text-ink mb-1.5">
                {t.brewTimeField}
              </label>
              <div className="flex items-center gap-1" dir="ltr">
                <button
                  type="button"
                  onClick={() => nudgeActualTime(-timeNudgeStep)}
                  aria-label={t.aria.decreaseTime}
                  className="w-11 h-11 rounded-xl border border-line-strong bg-surface flex items-center justify-center text-ink hover:border-accent hover:text-accent active:scale-95 transition-all shrink-0 cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <input
                  id="actual-time"
                  type="text"
                  inputMode="text"
                  value={actualTimeText}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? 'log-form-error' : undefined}
                  onChange={(e) => {
                    const normalized = normalizeNumericText(e.target.value);
                    if (!/^[\d:]*$/.test(normalized)) return;
                    setActualTimeText(normalized);
                    if (error) setError(null);
                  }}
                  placeholder="02:55"
                  className="w-full min-w-0 min-h-[44px] px-2 py-2.5 rounded-xl border border-line-strong bg-surface font-mono text-sm text-center tabular-nums text-ink focus:border-accent focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => nudgeActualTime(timeNudgeStep)}
                  aria-label={t.aria.increaseTime}
                  className="w-11 h-11 rounded-xl border border-line-strong bg-surface flex items-center justify-center text-ink hover:border-accent hover:text-accent active:scale-95 transition-all shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Extraction Balance */}
          <div>
            <span id="log-balance-label" className="block text-xs font-medium text-ink mb-1.5">
              {t.extractionBalanceField}
            </span>
            <div
              role="radiogroup"
              aria-labelledby="log-balance-label"
              className="grid grid-cols-3 gap-2"
            >
              {BALANCE_VALUES.map((val) => {
                const active = balance === val;
                return (
                  <button
                    key={val}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setBalance(val)}
                    className={`min-h-[44px] rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? 'bg-accent text-accent-ink border-accent'
                        : 'bg-surface text-ink-muted border-line hover:border-line-strong hover:text-ink'
                    }`}
                  >
                    {t.balanceShort[val]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Rating (1-5) */}
          <div>
            <div className="flex items-baseline justify-between mb-1.5">
              <span id="log-rating-label" className="text-xs font-medium text-ink">
                {t.cupRatingField}
              </span>
              <span dir="ltr" className="font-mono text-xs text-ink-muted tabular-nums">
                {rating} / 5
              </span>
            </div>
            <div
              dir="ltr"
              role="radiogroup"
              aria-labelledby="log-rating-label"
              className="grid grid-cols-5 gap-2"
            >
              {[1, 2, 3, 4, 5].map((score) => {
                const active = rating === score;
                return (
                  <button
                    key={score}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setRating(score)}
                    className={`min-h-[44px] rounded-xl border font-mono text-sm font-semibold tabular-nums transition-all cursor-pointer ${
                      active
                        ? 'bg-accent text-accent-ink border-accent'
                        : 'bg-surface text-ink-muted border-line hover:border-line-strong hover:text-ink'
                    }`}
                  >
                    {score}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tasting & Dial-In Notes */}
          <div>
            <label htmlFor="brew-notes" className="block text-xs font-medium text-ink mb-1.5">
              {t.notesField}
            </label>
            <textarea
              id="brew-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.notesPlaceholder}
              className="w-full px-3.5 py-2.5 rounded-xl border border-line-strong bg-surface text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none resize-none"
            />
          </div>

          {/* Live Summary Confirmation Line */}
          <div className="text-xs text-ink-muted tabular-nums pt-1">
            {t.recordedRatio}:{' '}
            <span dir="ltr" className="font-mono font-semibold text-ink inline-block">
              {formatRatio(liveRatio)}
            </span>{' '}
            ·{' '}
            <span dir="ltr" className="font-mono inline-block">
              {formatTemp(config.waterTempC, unitSystem)}
            </span>
          </div>

          {error && (
            <p
              id="log-form-error"
              role="alert"
              className="text-xs font-semibold text-ink inline-flex items-center gap-1.5"
            >
              <AlertCircle className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </p>
          )}

          {/* Action Footer */}
          <div className="flex items-center gap-2.5 pt-2 pb-safe">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[48px] flex-1 rounded-xl border border-line-strong text-sm font-medium text-ink hover:border-accent transition-colors cursor-pointer"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="min-h-[48px] flex-[2] rounded-xl bg-accent text-accent-ink text-sm font-semibold hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer"
            >
              {t.saveBrewLog}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

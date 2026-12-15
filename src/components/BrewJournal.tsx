import {
  Archive,
  ArchiveRestore,
  ArrowUpRight,
  Check,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { BREW_METHODS, convertGrinderClicks } from '../data/recipes';
import { TRANSLATIONS, getRecipeLocalized } from '../i18n/translations';
import {
  BrewLogEntry,
  BrewMethodId,
  CoffeeBean,
  GrinderModel,
  Language,
  UnitSystem,
} from '../types/brew';
import {
  formatLogDate,
  formatRatio,
  formatSeconds,
  formatTemp,
  formatWeight,
  getDaysOffRoast,
} from '../utils/format';
import { MethodIcon } from './MethodIcon';

interface BrewJournalProps {
  lang: Language;
  unitSystem: UnitSystem;
  grinderModel: GrinderModel;
  logs: BrewLogEntry[];
  beans: CoffeeBean[];
  activeBeanId: string;
  isCloudLoading?: boolean;
  onOpenAddBean: () => void;
  onEditBean: (bean: CoffeeBean) => void;
  onSelectBeanForBrew: (beanId: string) => void;
  onArchiveBean: (beanId: string) => void;
  onRestoreBean: (beanId: string) => void;
  onDeleteBean: (beanId: string) => void;
  onLoadSetup: (entry: BrewLogEntry) => void;
  onUpdateNotes: (id: string, notes: string) => void;
  onDeleteLog: (id: string) => void;
  onStartBrewing: () => void;
}

export function BrewJournal({
  lang,
  unitSystem,
  grinderModel,
  logs,
  beans,
  activeBeanId,
  isCloudLoading = false,
  onOpenAddBean,
  onEditBean,
  onSelectBeanForBrew,
  onArchiveBean,
  onRestoreBean,
  onDeleteBean,
  onLoadSetup,
  onUpdateNotes,
  onDeleteLog,
  onStartBrewing,
}: BrewJournalProps) {
  const t = TRANSLATIONS[lang];
  const [journalSection, setJournalSection] = useState<'logs' | 'beans'>('logs');
  const [methodFilter, setMethodFilter] = useState<BrewMethodId | 'all'>('all');
  const [beanFilter, setBeanFilter] = useState<string>('all');
  const [beanShelfView, setBeanShelfView] = useState<'active' | 'archived'>('active');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftNotes, setDraftNotes] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmDeleteBeanId, setConfirmDeleteBeanId] = useState<string | null>(null);

  const activeBeans = useMemo(() => beans.filter((b) => !b.archived), [beans]);
  const archivedBeans = useMemo(() => beans.filter((b) => Boolean(b.archived)), [beans]);
  const visibleBeans = beanShelfView === 'active' ? activeBeans : archivedBeans;

  const beanNameById = useMemo(() => {
    const map = new Map<string, string>();
    beans.forEach((b) => map.set(b.id, b.name));
    return map;
  }, [beans]);

  const beanIdByLowerName = useMemo(() => {
    const map = new Map<string, string>();
    beans.forEach((b) => {
      const normalized = b.name.trim().toLowerCase();
      if (normalized && !map.has(normalized)) {
        map.set(normalized, b.id);
      }
    });
    return map;
  }, [beans]);

  const resolveLogBeanIdentity = (entry: BrewLogEntry): { key: string; label: string } => {
    const normalizedName = entry.coffeeName.trim().toLowerCase();
    const matchedBeanId =
      entry.beanId && beanNameById.has(entry.beanId)
        ? entry.beanId
        : beanIdByLowerName.get(normalizedName);

    if (matchedBeanId) {
      return {
        key: `bean:${matchedBeanId}`,
        label: beanNameById.get(matchedBeanId) ?? entry.coffeeName,
      };
    }

    const fallbackName = entry.coffeeName.trim() || t.untitledCoffee;
    return {
      key: `name:${fallbackName.toLowerCase()}`,
      label: fallbackName,
    };
  };

  const resolveCoffeeName = (entry: BrewLogEntry) => resolveLogBeanIdentity(entry).label;

  // Dynamic brew methods present in at least one saved log
  const availableMethods = useMemo(() => {
    const loggedMethodIds = new Set(logs.map((entry) => entry.methodId));
    return BREW_METHODS.filter((method) => loggedMethodIds.has(method.id));
  }, [logs]);

  // Dynamic coffee beans present in at least one saved log, ordered most recently brewed first
  const availableLoggedBeans = useMemo(() => {
    const sortedByRecency = [...logs].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    const seen = new Set<string>();
    const result: Array<{ key: string; label: string }> = [];
    for (const entry of sortedByRecency) {
      const identity = resolveLogBeanIdentity(entry);
      if (!seen.has(identity.key)) {
        seen.add(identity.key);
        result.push(identity);
      }
    }
    return result;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [logs, beanNameById, beanIdByLowerName, t.untitledCoffee]);

  // Auto-reset filters if the last log for a selected method or bean is removed
  useEffect(() => {
    if (methodFilter !== 'all' && !availableMethods.some((m) => m.id === methodFilter)) {
      setMethodFilter('all');
    }
  }, [availableMethods, methodFilter]);

  useEffect(() => {
    if (beanFilter !== 'all' && !availableLoggedBeans.some((b) => b.key === beanFilter)) {
      setBeanFilter('all');
    }
  }, [availableLoggedBeans, beanFilter]);

  // Map each log to its immediately preceding brew for the same bean + method to compute dial-in deltas
  const prevSameDialInMap = useMemo(() => {
    const map = new Map<string, BrewLogEntry>();
    // logs are sorted newest-first; scan oldest-to-newest to pair consecutive shots
    const lastSeen = new Map<string, BrewLogEntry>();
    for (let i = logs.length - 1; i >= 0; i -= 1) {
      const entry = logs[i];
      const beanKey = entry.beanId || entry.coffeeName.toLowerCase();
      const key = `${beanKey}::${entry.methodId}`;
      const previous = lastSeen.get(key);
      if (previous) {
        map.set(entry.id, previous);
      }
      lastSeen.set(key, entry);
    }
    return map;
  }, [logs]);

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return logs.filter((entry) => {
      if (methodFilter !== 'all' && entry.methodId !== methodFilter) {
        return false;
      }
      if (beanFilter !== 'all' && resolveLogBeanIdentity(entry).key !== beanFilter) {
        return false;
      }
      if (!q) return true;
      const coffeeName = resolveCoffeeName(entry);
      const methodLabel = t.methodNames[entry.methodId]?.name ?? entry.methodName;
      const localizedRecipe = getRecipeLocalized(entry.recipeId, lang, {
        name: entry.recipeName,
        summary: '',
      });
      return (
        coffeeName.toLowerCase().includes(q) ||
        entry.recipeName.toLowerCase().includes(q) ||
        localizedRecipe.name.toLowerCase().includes(q) ||
        entry.methodName.toLowerCase().includes(q) ||
        methodLabel.toLowerCase().includes(q) ||
        entry.notes.toLowerCase().includes(q)
      );
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [logs, methodFilter, beanFilter, searchQuery, lang, t, beanNameById, beanIdByLowerName]);

  const startEditing = (entry: BrewLogEntry) => {
    setEditingId(entry.id);
    setDraftNotes(entry.notes);
    setConfirmDeleteId(null);
  };

  const saveEdit = (id: string) => {
    onUpdateNotes(id, draftNotes.trim());
    setEditingId(null);
    setDraftNotes('');
  };

  const getDialInDeltas = (entry: BrewLogEntry): string[] => {
    const prev = prevSameDialInMap.get(entry.id);
    if (!prev) return [];
    const deltas: string[] = [];

    const entryModel: GrinderModel = entry.grinderModel ?? 'c40';
    const prevModel: GrinderModel = prev.grinderModel ?? 'c40';
    const entryClicksNorm = convertGrinderClicks(entry.grinderClicks, entryModel, grinderModel);
    const prevClicksNorm = convertGrinderClicks(prev.grinderClicks, prevModel, grinderModel);
    const clickDiff = entryClicksNorm - prevClicksNorm;
    if (clickDiff !== 0) {
      deltas.push(`${clickDiff > 0 ? '+' : ''}${clickDiff} ${t.clicksShort}`);
    }

    const timeDiff = Math.round(entry.actualTimeSec - prev.actualTimeSec);
    if (Math.abs(timeDiff) >= 2) {
      deltas.push(`${timeDiff > 0 ? '+' : ''}${timeDiff}s`);
    }

    const tempDiff = Math.round(entry.waterTempC - prev.waterTempC);
    if (tempDiff !== 0) {
      deltas.push(`${tempDiff > 0 ? '+' : ''}${tempDiff}°C`);
    }

    const doseDiff = Number((entry.doseGrams - prev.doseGrams).toFixed(1));
    if (Math.abs(doseDiff) >= 0.2) {
      deltas.push(`${doseDiff > 0 ? '+' : ''}${doseDiff}g`);
    }

    return deltas;
  };

  return (
    <div className="space-y-6">
      {/* Page Title + Section Switcher (Brew Logs first, Coffee Shelf 1 tap away) */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">{t.journalTitle}</h1>
          <p className="mt-1 text-sm text-ink-muted">
            {isCloudLoading ? t.syncingCloud : t.loggedBrewsSummary(logs.length)}
          </p>
        </div>

        <div
          role="tablist"
          aria-label={t.journalTitle}
          className="inline-flex items-center p-1 rounded-xl border border-line bg-surface-muted self-start sm:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={journalSection === 'logs'}
            onClick={() => setJournalSection('logs')}
            className={`min-h-[40px] px-4 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
              journalSection === 'logs'
                ? 'bg-tab-active text-ink shadow-sm border border-line'
                : 'text-ink-muted hover:text-ink border border-transparent'
            }`}
          >
            {t.brewLogsTab(logs.length)}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={journalSection === 'beans'}
            onClick={() => setJournalSection('beans')}
            className={`min-h-[40px] px-4 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
              journalSection === 'beans'
                ? 'bg-tab-active text-ink shadow-sm border border-line'
                : 'text-ink-muted hover:text-ink border border-transparent'
            }`}
          >
            {t.beansShelfTab(activeBeans.length)}
          </button>
        </div>
      </div>

      {/* Initial Cloud Hydration Skeleton */}
      {isCloudLoading ? (
        <div className="space-y-4" aria-busy="true" aria-label={t.syncingCloud}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-36 rounded-2xl border border-line bg-surface-muted/60 animate-pulse"
              />
            ))}
          </div>
          <div className="h-56 rounded-2xl border border-line bg-surface-muted/60 animate-pulse" />
        </div>
      ) : journalSection === 'beans' ? (
        /* Coffee Beans Shelf View */
        <section aria-labelledby="beans-shelf-heading" className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <h2
                id="beans-shelf-heading"
                className="text-base font-bold tracking-tight text-ink"
              >
                {t.beansShelfTitle}
              </h2>
              <p className="text-xs text-ink-muted mt-0.5">
                {t.beansShelfCount(activeBeans.length)}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2">
              <div
                role="tablist"
                aria-label={t.aria.beanShelfFilter}
                className="inline-flex items-center p-1 rounded-xl border border-line bg-surface-muted"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={beanShelfView === 'active'}
                  onClick={() => {
                    setBeanShelfView('active');
                    setConfirmDeleteBeanId(null);
                  }}
                  className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    beanShelfView === 'active'
                      ? 'bg-tab-active text-ink shadow-sm border border-line'
                      : 'text-ink-muted hover:text-ink border border-transparent'
                  }`}
                >
                  {t.activeBeansTab(activeBeans.length)}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={beanShelfView === 'archived'}
                  onClick={() => {
                    setBeanShelfView('archived');
                    setConfirmDeleteBeanId(null);
                  }}
                  className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    beanShelfView === 'archived'
                      ? 'bg-tab-active text-ink shadow-sm border border-line'
                      : 'text-ink-muted hover:text-ink border border-transparent'
                  }`}
                >
                  {t.archivedBeansTab(archivedBeans.length)}
                </button>
              </div>

              <button
                type="button"
                onClick={onOpenAddBean}
                className="h-9 px-3.5 rounded-full bg-accent text-accent-ink text-xs font-semibold hover:opacity-90 active:scale-[0.98] transition-all inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t.addBean}</span>
              </button>
            </div>
          </div>

          {visibleBeans.length === 0 ? (
            <div className="p-6 rounded-2xl border border-dashed border-line-strong text-center">
              <p className="text-xs text-ink-muted">
                {beanShelfView === 'archived'
                  ? t.noArchivedBeansYet
                  : archivedBeans.length > 0
                    ? t.noActiveBeansHint
                    : t.noBeansYet}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {visibleBeans.map((bean) => {
                const isArchived = Boolean(bean.archived);
                const isSelected = !isArchived && bean.id === activeBeanId;
                const isConfirmingDelete = confirmDeleteBeanId === bean.id;
                const daysOffRoast = getDaysOffRoast(bean.roastDate);
                const metaParts = [
                  bean.roaster,
                  t.processNames[bean.process],
                  t.roastNames[bean.roast],
                  daysOffRoast !== null ? t.daysOffRoastShort(daysOffRoast) : null,
                ].filter(Boolean);

                return (
                  <div
                    key={bean.id}
                    className={`rounded-2xl p-4 flex flex-col justify-between gap-3 transition-all duration-200 ease-out ${
                      isSelected
                        ? 'bg-accent-soft text-ink border border-accent shadow-[inset_0_0_0_1px_var(--yield-accent)]'
                        : isArchived
                          ? 'bg-surface-muted/60 text-ink border border-line'
                          : 'bg-surface text-ink border border-line hover:border-line-strong'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold tracking-tight text-ink truncate">
                          {bean.name}
                        </h3>
                        {isSelected && (
                          <span className="text-[11px] font-semibold text-accent shrink-0">
                            {t.activeBeanBadge}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-ink-muted truncate">
                        {metaParts.join(' · ')}
                      </p>
                      {bean.origin && (
                        <p className="mt-0.5 text-xs text-ink-muted truncate">{bean.origin}</p>
                      )}
                      {bean.tastingNotes && (
                        <p className="mt-2 text-xs text-ink/85 leading-relaxed line-clamp-2">
                          {bean.tastingNotes}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-line">
                      {isArchived ? (
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmDeleteBeanId(null);
                            onRestoreBean(bean.id);
                          }}
                          aria-label={t.aria.restoreBeanFor(bean.name)}
                          className="h-9 px-3.5 rounded-full border border-line bg-surface text-xs font-semibold text-ink hover:bg-accent hover:text-accent-ink hover:border-accent transition-all inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                        >
                          <ArchiveRestore className="w-3.5 h-3.5" />
                          <span>{t.restoreBean}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onSelectBeanForBrew(bean.id)}
                          className="h-9 px-3.5 rounded-full border border-line bg-surface text-xs font-semibold text-ink hover:bg-accent hover:text-accent-ink hover:border-accent transition-all inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                        >
                          <span>{t.useForBrew}</span>
                          <ArrowUpRight className="w-3.5 h-3.5 rtl:-scale-x-100" />
                        </button>
                      )}

                      <div className="flex items-center gap-1 shrink-0">
                        {isArchived ? (
                          isConfirmingDelete ? (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteBean(bean.id);
                                  setConfirmDeleteBeanId(null);
                                }}
                                className="h-9 px-3 rounded-full bg-accent text-accent-ink text-xs font-semibold whitespace-nowrap cursor-pointer"
                              >
                                {t.deleteBean}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteBeanId(null)}
                                aria-label={t.cancel}
                                className="h-9 w-9 rounded-full border border-line bg-surface flex items-center justify-center text-ink-muted hover:text-ink cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteBeanId(bean.id)}
                              aria-label={`${t.deleteBean} ${bean.name}`}
                              title={t.deleteBean}
                              className="h-9 w-9 rounded-full flex items-center justify-center text-ink-muted hover:text-ink hover:bg-surface/60 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => onEditBean(bean)}
                              aria-label={t.aria.editBeanFor(bean.name)}
                              title={t.editBean}
                              className="h-9 w-9 rounded-full flex items-center justify-center text-ink-muted hover:text-ink hover:bg-surface/60 transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onArchiveBean(bean.id)}
                              aria-label={t.aria.archiveBeanFor(bean.name)}
                              title={t.archiveBean}
                              className="h-9 w-9 rounded-full flex items-center justify-center text-ink-muted hover:text-ink hover:bg-surface/60 transition-colors cursor-pointer"
                            >
                              <Archive className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      ) : (
        /* Brew Logs View — Directly Accessible at Top with Bean Filter, Method Filter & Dial-In Deltas */
        <div className="space-y-5">
          <div className="flex flex-col gap-2.5">
            {/* Search Box */}
            <div className="relative w-full sm:max-w-sm">
              <Search
                className="w-4 h-4 text-ink-muted absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                aria-label={t.searchPlaceholder}
                className="w-full min-h-[44px] ps-10 pe-3.5 py-2 rounded-xl border border-line bg-surface text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
              />
            </div>

            {/* Dynamic Brew Method Filter Pills (Only Methods With Saved Logs) */}
            <div
              className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
              role="group"
              aria-label={t.aria.filterByMethod}
            >
              <button
                type="button"
                onClick={() => setMethodFilter('all')}
                aria-pressed={methodFilter === 'all'}
                className={`h-9 px-3.5 rounded-full text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  methodFilter === 'all'
                    ? 'bg-accent text-accent-ink border-accent'
                    : 'bg-surface text-ink-muted border-line hover:border-line-strong hover:text-ink'
                }`}
              >
                {t.allMethods}
              </button>

              {availableMethods.map((method) => {
                const active = methodFilter === method.id;
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => setMethodFilter(method.id)}
                    aria-pressed={active}
                    className={`h-9 px-3.5 rounded-full text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-accent text-accent-ink border-accent'
                        : 'bg-surface text-ink-muted border-line hover:border-line-strong hover:text-ink'
                    }`}
                  >
                    {t.methodNames[method.id].shortName}
                  </button>
                );
              })}
            </div>

            {/* Dynamic Bean Filter Pills (Only Beans With Saved Logs, Most Recent First) */}
            <div
              className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
              role="group"
              aria-label={t.filterByBeanLabel}
            >
              <button
                type="button"
                onClick={() => setBeanFilter('all')}
                aria-pressed={beanFilter === 'all'}
                className={`h-9 px-3.5 rounded-full text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  beanFilter === 'all'
                    ? 'bg-accent text-accent-ink border-accent'
                    : 'bg-surface text-ink-muted border-line hover:border-line-strong hover:text-ink'
                }`}
              >
                {t.allBeans}
              </button>

              {availableLoggedBeans.map((beanItem) => {
                const active = beanFilter === beanItem.key;
                return (
                  <button
                    key={beanItem.key}
                    type="button"
                    onClick={() => setBeanFilter(beanItem.key)}
                    aria-pressed={active}
                    className={`h-9 px-3.5 rounded-full text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-accent text-accent-ink border-accent'
                        : 'bg-surface text-ink-muted border-line hover:border-line-strong hover:text-ink'
                    }`}
                  >
                    {beanItem.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Empty State */}
          {filteredLogs.length === 0 ? (
            <div className="py-16 px-6 text-center rounded-2xl border border-line bg-surface">
              <p className="text-base font-semibold text-ink">
                {logs.length === 0 ? t.noBrewsLogged : t.noMatchingLogs}
              </p>
              <p className="mt-1.5 text-sm text-ink-muted max-w-sm mx-auto">
                {logs.length === 0 ? t.noBrewsHint : t.noMatchingHint}
              </p>
              <div className="mt-5 flex justify-center gap-2">
                {logs.length === 0 ? (
                  <button
                    type="button"
                    onClick={onStartBrewing}
                    className="h-9 px-4 rounded-full bg-accent text-accent-ink text-xs font-semibold cursor-pointer"
                  >
                    {t.goToBrewer}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMethodFilter('all');
                      setBeanFilter('all');
                      setSearchQuery('');
                    }}
                    className="h-9 px-4 rounded-full border border-line bg-surface text-xs font-semibold text-ink hover:border-line-strong cursor-pointer"
                  >
                    {t.resetFilters}
                  </button>
                )}
              </div>
            </div>
          ) : (
            /* Elevated Brew Log Cards with Shot-to-Shot Dial-In Deltas */
            <ul className="space-y-3">
              {filteredLogs.map((entry) => {
                const isEditing = editingId === entry.id;
                const isConfirmingDelete = confirmDeleteId === entry.id;
                const coffeeName = resolveCoffeeName(entry);
                const methodLabel = t.methodNames[entry.methodId]?.name ?? entry.methodName;
                const localizedRecipe = getRecipeLocalized(entry.recipeId, lang, {
                  name: entry.recipeName,
                  summary: '',
                });
                const deltas = getDialInDeltas(entry);

                return (
                  <li
                    key={entry.id}
                    className="rounded-2xl border border-line bg-surface p-4 sm:p-5"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                      {/* Coffee Title, Unboxed Metadata, Dial-In Deltas & Notes */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2.5">
                          <MethodIcon
                            methodId={entry.methodId}
                            className="w-4 h-4 text-accent shrink-0"
                          />
                          <h3 className="text-base font-semibold tracking-tight text-ink truncate">
                            {coffeeName}
                          </h3>
                          <span className="text-xs text-ink-muted whitespace-nowrap shrink-0 ms-auto lg:ms-0">
                            {formatLogDate(entry.createdAt, lang)}
                          </span>
                        </div>

                        {/* Clean Unboxed Parameters Row */}
                        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs tabular-nums text-ink-muted">
                          <span className="font-medium text-ink">{methodLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span>{localizedRecipe.name}</span>
                          <span aria-hidden="true">·</span>
                          <span dir="ltr" className="font-mono inline-block">
                            {formatWeight(entry.doseGrams, unitSystem)} →{' '}
                            {formatWeight(entry.yieldGrams, unitSystem)} ({formatRatio(entry.ratio)})
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {t.grindNames[entry.grindLevel].shortLabel} ({entry.grinderClicks}{' '}
                            {t.clicksShort} ·{' '}
                            {entry.grinderModel === 'c40-redclix'
                              ? t.grinderRedClixShort
                              : t.grinderC40Short}
                            )
                          </span>
                          <span aria-hidden="true">·</span>
                          <span dir="ltr" className="font-mono inline-block">
                            {formatSeconds(entry.actualTimeSec)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span dir="ltr" className="font-mono inline-block">
                            {formatTemp(entry.waterTempC, unitSystem)}
                          </span>
                        </div>

                        {/* Taste Evaluation + Dial-In Delta Line (Unboxed Typography) */}
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-muted">
                          <span className="font-medium text-ink">
                            {t.balanceLong[entry.balance]}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {t.ratingLabel}{' '}
                            <span dir="ltr" className="font-mono inline-block">
                              {entry.rating}/5
                            </span>
                          </span>
                          {deltas.length > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-ink font-medium">
                                {t.vsPrevBrew}:{' '}
                                <span dir="ltr" className="font-mono inline-block tabular-nums">
                                  {deltas.join(' · ')}
                                </span>
                              </span>
                            </>
                          )}
                        </div>

                        {/* Notes or Inline Note Editor */}
                        {isEditing ? (
                          <div className="mt-3 space-y-2 max-w-2xl">
                            <textarea
                              rows={3}
                              value={draftNotes}
                              onChange={(e) => setDraftNotes(e.target.value)}
                              placeholder={t.notesEditPlaceholder}
                              className="w-full px-3.5 py-2.5 rounded-xl border border-line-strong bg-surface text-sm text-ink focus:border-accent focus:outline-none resize-none"
                            />
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => saveEdit(entry.id)}
                                className="h-9 px-3.5 rounded-full bg-accent text-accent-ink text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>{t.saveNotes}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
                                className="h-9 px-3 rounded-full border border-line text-xs font-medium text-ink-muted hover:text-ink flex items-center gap-1 cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                                <span>{t.cancel}</span>
                              </button>
                            </div>
                          </div>
                        ) : entry.notes ? (
                          <p className="mt-2.5 text-sm text-ink/85 leading-relaxed max-w-2xl">
                            {entry.notes}
                          </p>
                        ) : (
                          <p className="mt-2.5 text-xs italic text-ink-muted">
                            {t.noNotesRecorded}
                          </p>
                        )}
                      </div>

                      {/* Entry Actions */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onLoadSetup(entry)}
                          className="h-9 px-3.5 rounded-full border border-line bg-surface text-xs font-semibold text-ink hover:bg-accent hover:text-accent-ink hover:border-accent transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                        >
                          <span>{t.loadSetup}</span>
                          <ArrowUpRight className="w-3.5 h-3.5 rtl:-scale-x-100" />
                        </button>

                        <button
                          type="button"
                          onClick={() => startEditing(entry)}
                          aria-label={t.aria.editNotesFor(coffeeName)}
                          className="h-9 w-9 rounded-full border border-line bg-surface flex items-center justify-center text-ink-muted hover:text-ink hover:border-line-strong transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>

                        {isConfirmingDelete ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteLog(entry.id);
                                setConfirmDeleteId(null);
                              }}
                              className="h-9 px-3 rounded-full bg-accent text-accent-ink text-xs font-semibold whitespace-nowrap cursor-pointer"
                            >
                              {t.deleteWord}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              aria-label={t.cancel}
                              className="h-9 w-9 rounded-full border border-line bg-surface flex items-center justify-center text-ink-muted cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(entry.id)}
                            aria-label={t.aria.deleteLogFor(coffeeName)}
                            className="h-9 w-9 rounded-full border border-line bg-surface flex items-center justify-center text-ink-muted hover:text-ink hover:border-line-strong transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

import { AlertCircle, X } from 'lucide-react';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { TRANSLATIONS } from '../i18n/translations';
import { BeanProcess, BeanRoast, CoffeeBean, Language } from '../types/brew';
import { generateRecordId } from '../utils/id';
import { useModalFocusTrap } from '../utils/useModalFocusTrap';

interface AddBeanModalProps {
  isOpen: boolean;
  lang: Language;
  editingBean?: CoffeeBean | null;
  onClose: () => void;
  onSave: (bean: CoffeeBean, isEdit: boolean) => void;
}

const PROCESSES: BeanProcess[] = ['washed', 'natural', 'honey', 'anaerobic'];
const ROASTS: BeanRoast[] = ['light', 'medium', 'dark'];

export function AddBeanModal({
  isOpen,
  lang,
  editingBean = null,
  onClose,
  onSave,
}: AddBeanModalProps) {
  const t = TRANSLATIONS[lang];
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const [name, setName] = useState('');
  const [roaster, setRoaster] = useState('');
  const [origin, setOrigin] = useState('');
  const [roastDate, setRoastDate] = useState('');
  const [process, setProcess] = useState<BeanProcess>('washed');
  const [roast, setRoast] = useState<BeanRoast>('light');
  const [tastingNotes, setTastingNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  useModalFocusTrap(isOpen, dialogRef, onClose);

  useEffect(() => {
    if (isOpen) {
      if (editingBean) {
        setName(editingBean.name);
        setRoaster(editingBean.roaster);
        setOrigin(editingBean.origin);
        setRoastDate(editingBean.roastDate ?? '');
        setProcess(editingBean.process);
        setRoast(editingBean.roast);
        setTastingNotes(editingBean.tastingNotes);
      } else {
        setName('');
        setRoaster('');
        setOrigin('');
        setRoastDate('');
        setProcess('washed');
        setRoast('light');
        setTastingNotes('');
      }
      setError(null);
    }
  }, [isOpen, editingBean]);

  if (!isOpen) return null;

  const isEdit = Boolean(editingBean);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError(t.beanNameRequired);
      return;
    }

    const savedBean: CoffeeBean = {
      id: editingBean
        ? editingBean.id
        : generateRecordId('bean'),
      name: trimmedName,
      roaster: roaster.trim(),
      origin: origin.trim(),
      roastDate: /^\d{4}-\d{2}-\d{2}$/.test(roastDate) ? roastDate : undefined,
      process,
      roast,
      tastingNotes: tastingNotes.trim(),
    };

    onSave(savedBean, isEdit);
    setError(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-bean-title"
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

        <div className="flex items-center justify-between px-6 py-4 border-b border-line">
          <h2 id="add-bean-title" className="text-base font-semibold tracking-tight">
            {isEdit ? t.editBeanTitle : t.newBeanTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.cancel}
            className="w-11 h-11 rounded-xl flex items-center justify-center text-ink-muted hover:text-ink hover:bg-surface-muted transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5 space-y-4">
          <div>
            <label htmlFor="new-bean-name" className="block text-xs font-medium text-ink mb-1.5">
              {t.beanNameLabel} *
            </label>
            <input
              id="new-bean-name"
              type="text"
              value={name}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'bean-form-error' : undefined}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              placeholder={t.beanNamePlaceholder}
              autoFocus
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-line-strong bg-surface text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="new-bean-roaster"
                className="block text-xs font-medium text-ink mb-1.5"
              >
                {t.roasterLabel}
              </label>
              <input
                id="new-bean-roaster"
                type="text"
                value={roaster}
                onChange={(e) => setRoaster(e.target.value)}
                placeholder={t.roasterPlaceholder}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-line-strong bg-surface text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="new-bean-origin"
                className="block text-xs font-medium text-ink mb-1.5"
              >
                {t.originLabel}
              </label>
              <input
                id="new-bean-origin"
                type="text"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                placeholder={t.originPlaceholder}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-line-strong bg-surface text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          {/* Roast Date (Days Off Roast Tracking) */}
          <div>
            <label
              htmlFor="new-bean-roast-date"
              className="block text-xs font-medium text-ink mb-1.5"
            >
              {t.roastDateLabel}
            </label>
            <input
              id="new-bean-roast-date"
              type="date"
              dir="ltr"
              value={roastDate}
              onChange={(e) => setRoastDate(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-line-strong bg-surface font-mono text-sm text-ink focus:border-accent focus:outline-none"
            />
          </div>

          {/* Process selector — 2x2 on narrow mobile, 4-col on sm+ */}
          <div>
            <span id="bean-process-label" className="block text-xs font-medium text-ink mb-1.5">
              {t.processLabel}
            </span>
            <div
              role="radiogroup"
              aria-labelledby="bean-process-label"
              className="grid grid-cols-2 sm:grid-cols-4 gap-1.5"
            >
              {PROCESSES.map((item) => {
                const active = process === item;
                return (
                  <button
                    key={item}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setProcess(item)}
                    className={`min-h-[44px] px-2.5 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-accent text-accent-ink border-accent'
                        : 'bg-surface text-ink-muted border-line hover:border-line-strong hover:text-ink'
                    }`}
                  >
                    {t.processNames[item]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Roast selector */}
          <div>
            <span id="bean-roast-label" className="block text-xs font-medium text-ink mb-1.5">
              {t.roastLabel}
            </span>
            <div
              role="radiogroup"
              aria-labelledby="bean-roast-label"
              className="grid grid-cols-3 gap-2"
            >
              {ROASTS.map((item) => {
                const active = roast === item;
                return (
                  <button
                    key={item}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setRoast(item)}
                    className={`min-h-[44px] px-3 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-accent text-accent-ink border-accent'
                        : 'bg-surface text-ink-muted border-line hover:border-line-strong hover:text-ink'
                    }`}
                  >
                    {t.roastNames[item]}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="new-bean-notes" className="block text-xs font-medium text-ink mb-1.5">
              {t.tastingNotesLabel}
            </label>
            <input
              id="new-bean-notes"
              type="text"
              value={tastingNotes}
              onChange={(e) => setTastingNotes(e.target.value)}
              placeholder={t.tastingNotesPlaceholder}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-line-strong bg-surface text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
            />
          </div>

          {error && (
            <p
              id="bean-form-error"
              role="alert"
              className="text-xs font-semibold text-ink inline-flex items-center gap-1.5"
            >
              <AlertCircle className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </p>
          )}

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
              {isEdit ? t.saveChanges : t.saveBean}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

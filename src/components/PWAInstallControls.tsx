import { Download, PlusSquare, Share, WifiOff, X } from 'lucide-react';
import { useEffect } from 'react';
import { TRANSLATIONS } from '../i18n/translations';
import { Language } from '../types/brew';

interface PWAInstallHeaderButtonProps {
  lang: Language;
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  isPrompting: boolean;
  onInstall: () => void;
  onOpenIOSGuide: () => void;
}

export function PWAInstallHeaderButton({
  lang,
  isInstallable,
  isInstalled,
  isIOS,
  isPrompting,
  onInstall,
  onOpenIOSGuide,
}: PWAInstallHeaderButtonProps) {
  const t = TRANSLATIONS[lang];

  if (isInstalled || (!isInstallable && !isIOS)) {
    return null;
  }

  const handleClick = () => {
    if (isInstallable) {
      onInstall();
    } else if (isIOS) {
      onOpenIOSGuide();
    }
  };

  return (
    <button
      type="button"
      disabled={isPrompting}
      onClick={handleClick}
      aria-label={t.pwaInstallBtn}
      title={t.pwaInstallBtn}
      className="min-h-[44px] min-w-[44px] sm:px-3.5 rounded-xl border border-line-strong bg-surface text-xs font-semibold text-ink hover:bg-accent-soft hover:border-accent hover:text-accent active:scale-[0.98] disabled:opacity-60 transition-all duration-150 inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
    >
      <Download className="w-4 h-4 shrink-0" strokeWidth={2.1} />
      <span className="hidden sm:inline">{t.pwaInstallShort}</span>
    </button>
  );
}

interface IOSInstallGuideModalProps {
  isOpen: boolean;
  lang: Language;
  onClose: () => void;
}

export function IOSInstallGuideModal({ isOpen, lang, onClose }: IOSInstallGuideModalProps) {
  const t = TRANSLATIONS[lang];

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ios-install-guide-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl border border-line bg-surface text-ink shadow-xl overflow-hidden pb-safe">
        <div className="flex items-center justify-between gap-3 px-5 pt-5 pb-4 border-b border-line">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={`${import.meta.env.BASE_URL}pwa-192x192.png`}
              alt="Yield."
              className="w-10 h-10 rounded-xl border border-line object-cover shrink-0"
            />
            <div className="min-w-0">
              <h2
                id="ios-install-guide-title"
                className="text-base font-bold tracking-tight text-ink truncate"
              >
                {t.pwaIosGuideTitle}
              </h2>
              <p className="text-xs text-ink-muted truncate">{t.pwaIosGuideSubtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeWord}
            className="min-h-[44px] min-w-[44px] -me-2 rounded-xl flex items-center justify-center text-ink-muted hover:text-ink hover:bg-surface-muted transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <ol className="space-y-3.5">
            <li className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-surface-muted border border-line flex items-center justify-center text-ink shrink-0">
                <Share className="w-4 h-4" />
              </div>
              <div className="pt-0.5 text-sm text-ink leading-relaxed">
                <span className="font-mono text-xs font-semibold text-ink-muted me-2 tabular-nums">
                  01
                </span>
                <span>{t.pwaIosStep1}</span>
              </div>
            </li>

            <li className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-surface-muted border border-line flex items-center justify-center text-ink shrink-0">
                <PlusSquare className="w-4 h-4" />
              </div>
              <div className="pt-0.5 text-sm text-ink leading-relaxed">
                <span className="font-mono text-xs font-semibold text-ink-muted me-2 tabular-nums">
                  02
                </span>
                <span>{t.pwaIosStep2}</span>
              </div>
            </li>
          </ol>

          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-accent text-accent-ink text-sm font-semibold hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer"
          >
            {t.pwaGotIt}
          </button>
        </div>
      </div>
    </div>
  );
}

interface OfflineNoticeProps {
  lang: Language;
  isOnline: boolean;
  hasFloatingTimer: boolean;
}

export function OfflineNotice({ lang, isOnline, hasFloatingTimer }: OfflineNoticeProps) {
  const t = TRANSLATIONS[lang];

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed ${
        hasFloatingTimer ? 'bottom-36 md:bottom-20' : 'bottom-20 md:bottom-6'
      } start-4 sm:start-6 z-40 max-w-[calc(100vw-2rem)] sm:max-w-sm px-3.5 py-2.5 rounded-xl bg-deck text-deck-ink border border-deck-line shadow-lg flex items-center gap-2.5 text-xs`}
    >
      <WifiOff className="w-3.5 h-3.5 text-deck-muted shrink-0" aria-hidden="true" />
      <span className="leading-snug">{t.pwaOfflineNotice}</span>
    </div>
  );
}

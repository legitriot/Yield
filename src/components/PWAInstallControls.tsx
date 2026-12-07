import { WifiOff } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import { Language } from '../types/brew';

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

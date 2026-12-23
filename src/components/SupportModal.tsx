import { AlertTriangle, Check, Coffee, Copy, ExternalLink, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useEffect, useRef, useState } from 'react';
import { TRANSLATIONS } from '../i18n/translations';
import { Language } from '../types/brew';
import { useModalFocusTrap } from '../utils/useModalFocusTrap';

interface SupportModalProps {
  isOpen: boolean;
  lang: Language;
  onClose: () => void;
}

type SupportTab = 'iran' | 'crypto';

const REYMIT_URL = 'https://reymit.ir/yield';
const BSC_NETWORK_LABEL = 'BNB Smart Chain (BEP-20)';
const BSC_WALLET_ADDRESS = '0x098DFc2c8D71054229546360A5f7af06Bea71325';

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback for restricted iframe contexts
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function SupportModal({ isOpen, lang, onClose }: SupportModalProps) {
  const t = TRANSLATIONS[lang];
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const [activeTab, setActiveTab] = useState<SupportTab>('iran');
  const [copied, setCopied] = useState(false);

  useModalFocusTrap(isOpen, dialogRef, onClose);

  useEffect(() => {
    if (!isOpen) {
      setCopied(false);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  if (!isOpen) return null;

  const handleCopyAddress = async () => {
    const ok = await copyTextToClipboard(BSC_WALLET_ADDRESS);
    if (!ok) return;
    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
      copyTimerRef.current = null;
    }, 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="support-yield-title"
      aria-describedby="support-yield-subtitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="w-full sm:max-w-md bg-surface text-ink rounded-t-3xl sm:rounded-2xl border-t sm:border border-line max-h-[92vh] flex flex-col overflow-hidden"
      >
        {/* Mobile Bottom Sheet Drag Handle */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1 rounded-full bg-line-strong" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-line">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Coffee className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
              <h2
                id="support-yield-title"
                className="text-base font-semibold tracking-tight text-ink"
              >
                {t.supportYield}
              </h2>
            </div>
            <p
              id="support-yield-subtitle"
              className="mt-1.5 text-xs text-ink-muted leading-relaxed"
            >
              {t.supportSubtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeWord}
            className="w-9 h-9 rounded-full border border-line bg-surface flex items-center justify-center text-ink-muted hover:text-ink hover:border-line-strong transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="overflow-y-auto px-6 py-5 space-y-5 pb-safe">
          {/* Primary Region Tabs */}
          <div
            role="tablist"
            aria-label={t.aria.supportTabs}
            className="grid grid-cols-2 p-1 rounded-full border border-line bg-surface-muted"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'iran'}
              onClick={() => setActiveTab('iran')}
              className={`h-9 px-3 rounded-full text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'iran'
                  ? 'bg-tab-active text-ink shadow-sm border border-line'
                  : 'text-ink-muted hover:text-ink border border-transparent'
              }`}
            >
              {t.supportTabIran}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'crypto'}
              onClick={() => setActiveTab('crypto')}
              className={`h-9 px-3 rounded-full text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'crypto'
                  ? 'bg-tab-active text-ink shadow-sm border border-line'
                  : 'text-ink-muted hover:text-ink border border-transparent'
              }`}
            >
              {t.supportTabCrypto}
            </button>
          </div>

          {/* Section A — Inside Iran (IRT) */}
          {activeTab === 'iran' ? (
            <div className="py-3 space-y-3 text-center">
              <a
                href={REYMIT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[48px] px-5 py-3 rounded-full bg-accent text-accent-ink text-sm font-semibold hover:opacity-90 active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <span>{t.supportReymitBtn}</span>
                <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>

              <p className="text-xs text-ink-muted leading-relaxed">{t.supportReymitHelper}</p>
            </div>
          ) : (
            /* Section B — International (Crypto) */
            <div className="space-y-4">
              {/* Network Header */}
              <div className="text-center space-y-1">
                <div dir="ltr" className="text-sm font-semibold text-ink tracking-tight">
                  {BSC_NETWORK_LABEL}
                </div>
                <p className="text-xs text-ink-muted leading-relaxed">{t.supportBscHelper}</p>
              </div>

              {/* Scannable QR Code (High-Contrast White Quiet Zone Across All Themes) */}
              <div className="flex justify-center py-1">
                <div className="bg-white p-3.5 rounded-2xl border border-line inline-flex items-center justify-center">
                  <QRCodeSVG
                    value={BSC_WALLET_ADDRESS}
                    size={160}
                    level="M"
                    bgColor="#ffffff"
                    fgColor="#18181b"
                    title={BSC_NETWORK_LABEL}
                  />
                </div>
              </div>

              {/* Wallet Address Monospace Box + One-Tap Copy Button */}
              <div className="space-y-2.5">
                <div className="rounded-xl border border-line bg-bg px-3.5 py-2.5">
                  <div className="text-[11px] text-ink-muted mb-1">{t.supportWalletLabel}</div>
                  <div
                    dir="ltr"
                    className="font-mono tabular-nums text-xs text-ink break-all select-all leading-relaxed"
                  >
                    {BSC_WALLET_ADDRESS}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    void handleCopyAddress();
                  }}
                  className={`w-full min-h-[44px] px-4 py-2.5 rounded-full text-xs font-semibold transition-all active:scale-[0.98] inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                    copied
                      ? 'bg-accent-soft text-ink border border-accent'
                      : 'bg-accent text-accent-ink hover:opacity-90'
                  }`}
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-accent" />
                      <span>{t.supportCopied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{t.supportCopyAddress}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Network Warning Callout */}
              <div
                role="note"
                className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-200 leading-relaxed"
              >
                <AlertTriangle
                  className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{t.supportWarnBep20}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

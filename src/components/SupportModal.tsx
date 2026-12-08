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
type CryptoOptionId = 'usdt-bep20' | 'usdt-trc20' | 'doge';

interface CryptoOption {
  id: CryptoOptionId;
  shortLabel: string;
  fullLabel: string;
  address: string;
  hasLowestFeeBadge?: boolean;
}

const REYMIT_URL = 'https://reymit.ir/yield';

const CRYPTO_OPTIONS: readonly CryptoOption[] = [
  {
    id: 'usdt-bep20',
    shortLabel: 'USDT (BEP-20)',
    fullLabel: 'USDT • BNB Smart Chain (BEP-20)',
    address: '0x098DFc2c8D71054229546360A5f7af06Bea71325',
    hasLowestFeeBadge: true,
  },
  {
    id: 'usdt-trc20',
    shortLabel: 'USDT (TRC-20)',
    fullLabel: 'USDT • TRON (TRC-20)',
    address: 'TRz9B7PLUTCHmawwq5qXYhvyyBkvp944GQ',
  },
  {
    id: 'doge',
    shortLabel: 'Dogecoin',
    fullLabel: 'Dogecoin (DOGE)',
    address: 'DEcBxx8JK3chpA9JwkF3q74s9vr1dnVi3W',
  },
] as const;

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
  const [selectedCryptoId, setSelectedCryptoId] = useState<CryptoOptionId>('usdt-bep20');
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

  const selectedCrypto =
    CRYPTO_OPTIONS.find((item) => item.id === selectedCryptoId) ?? CRYPTO_OPTIONS[0];

  const warningByCrypto: Record<CryptoOptionId, string> = {
    'usdt-bep20': t.supportWarnBep20,
    'usdt-trc20': t.supportWarnTrc20,
    doge: t.supportWarnDoge,
  };

  const handleSelectCrypto = (id: CryptoOptionId) => {
    setSelectedCryptoId(id);
    setCopied(false);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
  };

  const handleCopyAddress = async () => {
    const ok = await copyTextToClipboard(selectedCrypto.address);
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
                  ? 'bg-surface text-ink shadow-sm border border-line'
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
                  ? 'bg-surface text-ink shadow-sm border border-line'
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
              {/* Single-Network Pill Selector */}
              <div
                role="radiogroup"
                aria-label={t.aria.selectCryptoNetwork}
                className="flex flex-wrap items-center gap-1.5"
              >
                {CRYPTO_OPTIONS.map((option) => {
                  const isSelected = option.id === selectedCrypto.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => handleSelectCrypto(option.id)}
                      className={`h-8 px-3 rounded-full border text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                        isSelected
                          ? 'bg-accent text-accent-ink border-accent'
                          : 'bg-surface text-ink-muted border-line hover:border-line-strong hover:text-ink'
                      }`}
                    >
                      {option.shortLabel}
                    </button>
                  );
                })}
              </div>

              {/* Selected Network Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span dir="ltr" className="text-sm font-semibold text-ink tracking-tight">
                  {selectedCrypto.fullLabel}
                </span>
                {selectedCrypto.hasLowestFeeBadge && (
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-accent-soft text-accent border border-accent/25 whitespace-nowrap">
                    {t.supportLowestFee}
                  </span>
                )}
              </div>

              {/* Scannable QR Code (High-Contrast White Quiet Zone Across All Themes) */}
              <div className="flex justify-center py-1">
                <div className="bg-white p-3.5 rounded-2xl border border-line inline-flex items-center justify-center">
                  <QRCodeSVG
                    value={selectedCrypto.address}
                    size={160}
                    level="M"
                    bgColor="#ffffff"
                    fgColor="#111111"
                    title={selectedCrypto.fullLabel}
                  />
                </div>
              </div>

              {/* Wallet Address Monospace Box + One-Tap Copy Button */}
              <div className="space-y-2.5">
                <div className="rounded-xl border border-line bg-surface-muted px-3.5 py-2.5">
                  <div className="text-[11px] text-ink-muted mb-1">{t.supportWalletLabel}</div>
                  <div
                    dir="ltr"
                    className="font-mono tabular-nums text-xs text-ink break-all select-all leading-relaxed"
                  >
                    {selectedCrypto.address}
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
                <span>{warningByCrypto[selectedCrypto.id]}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

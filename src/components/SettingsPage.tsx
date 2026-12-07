import { User } from 'firebase/auth';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Cloud,
  Download,
  Languages,
  LogOut,
  Monitor,
  Pin,
  Ruler,
  Smartphone,
  SunMoon,
} from 'lucide-react';
import { BREW_METHODS } from '../data/recipes';
import { TRANSLATIONS } from '../i18n/translations';
import { BrewMethodId, Language, ThemeMode, UnitSystem } from '../types/brew';
import { MethodIcon } from './MethodIcon';

interface SettingsPageProps {
  lang: Language;
  theme: ThemeMode;
  unitSystem: UnitSystem;
  pinnedMethods: BrewMethodId[];
  authReady: boolean;
  isSigningIn?: boolean;
  user: User | null;
  pwaInstallable: boolean;
  pwaInstalled: boolean;
  pwaIsIOS: boolean;
  pwaPrompting: boolean;
  onInstallPWA: () => void;
  onOpenIOSInstallGuide: () => void;
  onBack: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onChangeTheme: (theme: ThemeMode) => void;
  onChangeUnitSystem: (unitSystem: UnitSystem) => void;
  onChangeLang: (lang: Language) => void;
  onTogglePinMethod: (methodId: BrewMethodId) => void;
}

const THEME_OPTIONS: Array<{
  id: ThemeMode;
  swatches: [string, string, string, string];
}> = [
  { id: 'system', swatches: ['#FFFFFF', '#C6C6C6', '#222222', '#000000'] },
  { id: 'light', swatches: ['#FFFFFF', '#C6C6C6', '#222222', '#000000'] },
  { id: 'dark', swatches: ['#000000', '#222222', '#C6C6C6', '#FFFFFF'] },
  { id: 'pastel', swatches: ['#FFF5F5', '#F7D6D0', '#E2B4BD', '#4A4A4A'] },
];

export function SettingsPage({
  lang,
  theme,
  unitSystem,
  pinnedMethods,
  authReady,
  isSigningIn = false,
  user,
  pwaInstallable,
  pwaInstalled,
  pwaIsIOS,
  pwaPrompting,
  onInstallPWA,
  onOpenIOSInstallGuide,
  onBack,
  onSignIn,
  onSignOut,
  onChangeTheme,
  onChangeUnitSystem,
  onChangeLang,
  onTogglePinMethod,
}: SettingsPageProps) {
  const t = TRANSLATIONS[lang];
  const BackArrow = lang === 'fa' ? ArrowRight : ArrowLeft;
  const isAtPinLimit = pinnedMethods.length >= 3;

  const themeLabels: Record<ThemeMode, { title: string; desc: string }> = {
    system: { title: t.themeSystem, desc: t.themeSystemDesc },
    light: { title: t.themeLight, desc: t.themeLightDesc },
    dark: { title: t.themeDark, desc: t.themeDarkDesc },
    pastel: { title: t.themePastel, desc: t.themePastelDesc },
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* Page Header */}
      <div className="flex items-start justify-between gap-4 pb-5 border-b border-line">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="mb-2 -ms-1 px-1 min-h-[44px] inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink transition-colors cursor-pointer"
          >
            <BackArrow className="w-3.5 h-3.5" />
            <span>{t.backWord}</span>
          </button>
          <h1 className="text-2xl font-bold tracking-tight text-ink">{t.settingsTitle}</h1>
          <p className="mt-1 text-sm text-ink-muted">{t.settingsSubtitle}</p>
        </div>
      </div>

      {/* 1. Google Account & Cloud Sync */}
      <section aria-labelledby="settings-account" className="space-y-3">
        <div className="flex items-center gap-2">
          <Cloud className="w-4 h-4 text-accent" />
          <h2 id="settings-account" className="text-sm font-semibold tracking-tight text-ink">
            {t.accountSection}
          </h2>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {user ? (
            <>
              <div className="flex items-center gap-3.5 min-w-0">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName ?? 'Account avatar'}
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 rounded-full border border-line object-cover shrink-0"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-accent-soft text-accent border border-accent/30 flex items-center justify-center text-sm font-bold shrink-0">
                    {(user.displayName || user.email || 'Y').slice(0, 1).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-ink truncate">
                    {user.displayName || t.cloudSynced}
                  </div>
                  <div className="text-xs text-ink-muted truncate">{user.email}</div>
                  <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-accent">
                    <Check className="w-3 h-3" />
                    <span>{t.signedInAs}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onSignOut}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-line-strong bg-surface text-xs font-semibold text-ink hover:border-accent hover:text-accent active:scale-[0.98] transition-all inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t.signOut}</span>
              </button>
            </>
          ) : (
            <>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-ink">{t.guestAccountTitle}</div>
                <p className="mt-1 text-xs text-ink-muted leading-relaxed">{t.guestSyncHint}</p>
              </div>
              {authReady && (
                <button
                  type="button"
                  disabled={isSigningIn}
                  onClick={onSignIn}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-accent text-accent-ink text-xs font-semibold hover:opacity-90 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isSigningIn ? t.signingIn : t.signInGoogle}
                </button>
              )}
            </>
          )}
        </div>
      </section>

      {/* 2. Install Yield App (PWA) */}
      <section aria-labelledby="settings-pwa" className="pt-6 border-t border-line space-y-3">
        <div className="flex items-center gap-2">
          <Smartphone className="w-4 h-4 text-accent" />
          <h2 id="settings-pwa" className="text-sm font-semibold tracking-tight text-ink">
            {t.pwaSection}
          </h2>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <img
              src={`${import.meta.env.BASE_URL}pwa-192x192.png`}
              alt="Yield."
              className="w-11 h-11 rounded-xl border border-line object-cover shrink-0"
            />
            <div className="min-w-0">
              <div className="text-sm font-semibold text-ink">
                {pwaInstalled ? t.pwaInstalledTitle : t.pwaCardTitle}
              </div>
              <p className="mt-1 text-xs text-ink-muted leading-relaxed">
                {pwaInstalled ? t.pwaInstalledDesc : t.pwaCardDesc}
              </p>
              {!pwaInstalled && !pwaInstallable && !pwaIsIOS && (
                <p className="mt-2 text-xs font-medium text-ink">{t.pwaBrowserFallbackHint}</p>
              )}
            </div>
          </div>

          {pwaInstalled ? (
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent whitespace-nowrap shrink-0">
              <Check className="w-4 h-4" />
              <span>{t.pwaInstalledTitle}</span>
            </div>
          ) : pwaInstallable ? (
            <button
              type="button"
              disabled={pwaPrompting}
              onClick={onInstallPWA}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-accent text-accent-ink text-xs font-semibold hover:opacity-90 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed transition-all inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{pwaPrompting ? t.pwaInstalling : t.pwaInstallBtn}</span>
            </button>
          ) : pwaIsIOS ? (
            <button
              type="button"
              onClick={onOpenIOSInstallGuide}
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-line-strong bg-surface text-xs font-semibold text-ink hover:bg-accent-soft hover:border-accent hover:text-accent active:scale-[0.98] transition-all inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{t.pwaIosInstallBtn}</span>
            </button>
          ) : null}
        </div>
      </section>

      {/* 3. Theme Selection (System, Light, Dark, Pastel) */}
      <section aria-labelledby="settings-theme" className="pt-6 border-t border-line space-y-3">
        <div className="flex items-center gap-2">
          <SunMoon className="w-4 h-4 text-accent" />
          <h2 id="settings-theme" className="text-sm font-semibold tracking-tight text-ink">
            {t.appearanceSection}
          </h2>
        </div>

        <div
          role="radiogroup"
          aria-labelledby="settings-theme"
          className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
        >
          {THEME_OPTIONS.map((opt) => {
            const isSelected = theme === opt.id;
            const copy = themeLabels[opt.id];
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onChangeTheme(opt.id)}
                className={`p-4 rounded-2xl text-start transition-all duration-200 ease-out active:scale-[0.99] cursor-pointer flex flex-col justify-between gap-3 ${
                  isSelected
                    ? 'bg-accent-soft border border-accent shadow-[inset_0_0_0_1px_var(--yield-accent)]'
                    : 'bg-surface border border-line hover:border-line-strong'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  {opt.id === 'system' ? (
                    <div className="flex items-center gap-2" dir="ltr" aria-hidden="true">
                      <span
                        className="w-5 h-5 rounded-full border border-black/15"
                        style={{
                          background: 'linear-gradient(90deg, #FFFFFF 50%, #000000 50%)',
                        }}
                      />
                      <Monitor className="w-4 h-4 text-ink-muted" />
                    </div>
                  ) : (
                    /* Tactile 4-dot palette swatch */
                    <div className="flex items-center -space-x-1.5" dir="ltr" aria-hidden="true">
                      {opt.swatches.map((hex) => (
                        <span
                          key={hex}
                          className="w-5 h-5 rounded-full border border-black/15"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  )}
                  {isSelected && <Check className="w-4 h-4 text-accent shrink-0" />}
                </div>

                <div>
                  <div className="text-sm font-semibold text-ink">{copy.title}</div>
                  <div className="mt-0.5 text-xs text-ink-muted leading-snug">{copy.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Units Selection (Metric vs Imperial) */}
      <section aria-labelledby="settings-units" className="pt-6 border-t border-line space-y-3">
        <div className="flex items-center gap-2">
          <Ruler className="w-4 h-4 text-accent" />
          <h2 id="settings-units" className="text-sm font-semibold tracking-tight text-ink">
            {t.unitsSection}
          </h2>
        </div>

        <div
          role="radiogroup"
          aria-labelledby="settings-units"
          className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
        >
          {(
            [
              { id: 'metric' as UnitSystem, title: t.unitsMetric, desc: t.unitsMetricDesc },
              { id: 'imperial' as UnitSystem, title: t.unitsImperial, desc: t.unitsImperialDesc },
            ] as const
          ).map((item) => {
            const isSelected = unitSystem === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onChangeUnitSystem(item.id)}
                className={`p-4 rounded-2xl text-start transition-all duration-200 ease-out active:scale-[0.99] cursor-pointer flex items-center justify-between gap-3 ${
                  isSelected
                    ? 'bg-accent-soft border border-accent shadow-[inset_0_0_0_1px_var(--yield-accent)]'
                    : 'bg-surface border border-line hover:border-line-strong'
                }`}
              >
                <div>
                  <div className="text-sm font-semibold text-ink">{item.title}</div>
                  <div className="mt-0.5 text-xs text-ink-muted">{item.desc}</div>
                </div>
                {isSelected && <Check className="w-4 h-4 text-accent shrink-0" />}
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. Language Selection (English / Persian) */}
      <section aria-labelledby="settings-language" className="pt-6 border-t border-line space-y-3">
        <div className="flex items-center gap-2">
          <Languages className="w-4 h-4 text-accent" />
          <h2 id="settings-language" className="text-sm font-semibold tracking-tight text-ink">
            {t.languageSection}
          </h2>
        </div>

        <div
          role="radiogroup"
          aria-labelledby="settings-language"
          className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
        >
          {(
            [
              { id: 'en' as Language, title: 'English', subtitle: 'Left-to-right · DM Sans' },
              { id: 'fa' as Language, title: 'فارسی', subtitle: 'راست‌به‌چپ · فونت Noto Naskh Arabic' },
            ] as const
          ).map((item) => {
            const isSelected = lang === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onChangeLang(item.id)}
                className={`p-4 rounded-2xl text-start transition-all duration-200 ease-out active:scale-[0.99] cursor-pointer flex items-center justify-between gap-3 ${
                  isSelected
                    ? 'bg-accent-soft border border-accent shadow-[inset_0_0_0_1px_var(--yield-accent)]'
                    : 'bg-surface border border-line hover:border-line-strong'
                }`}
              >
                <div>
                  <div className="text-sm font-semibold text-ink">{item.title}</div>
                  <div className="mt-0.5 text-xs text-ink-muted">{item.subtitle}</div>
                </div>
                {isSelected && <Check className="w-4 h-4 text-accent shrink-0" />}
              </button>
            );
          })}
        </div>
      </section>

      {/* 5. Pinned Brewing Methods (3 Favorites) */}
      <section aria-labelledby="settings-pinned" className="pt-6 border-t border-line space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <Pin className="w-4 h-4 text-accent" />
              <h2 id="settings-pinned" className="text-sm font-semibold tracking-tight text-ink">
                {t.pinnedMethodsSection}
              </h2>
            </div>
            <p className="mt-1 text-xs text-ink-muted">{t.pinnedMethodsDesc}</p>
          </div>
          <span className="font-mono text-xs font-semibold text-accent tabular-nums shrink-0">
            {t.pinnedCount(pinnedMethods.length)}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {BREW_METHODS.map((method) => {
            const isPinned = pinnedMethods.includes(method.id);
            const isDisabled = !isPinned && isAtPinLimit;
            return (
              <button
                key={method.id}
                type="button"
                onClick={() => onTogglePinMethod(method.id)}
                disabled={isDisabled || (isPinned && pinnedMethods.length <= 1)}
                aria-pressed={isPinned}
                className={`group flex flex-col items-start justify-between gap-2.5 min-h-[76px] p-3.5 rounded-xl text-start transition-all duration-200 ease-out cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                  isPinned
                    ? 'bg-accent-soft text-ink border border-accent shadow-[inset_0_0_0_1px_var(--yield-accent)]'
                    : 'bg-surface text-ink border border-line hover:border-line-strong'
                }`}
              >
                <div className="w-full flex items-center justify-between gap-1">
                  <MethodIcon
                    methodId={method.id}
                    className={`w-5 h-5 ${isPinned ? 'text-accent' : 'text-ink-muted'}`}
                  />
                  {isPinned && <Pin className="w-3.5 h-3.5 text-accent fill-current shrink-0" />}
                </div>
                <span className="text-xs font-semibold leading-none whitespace-nowrap truncate w-full">
                  {t.methodNames[method.id].shortName}
                </span>
              </button>
            );
          })}
        </div>

        {isAtPinLimit && (
          <p className="text-xs text-ink-muted">{t.pinLimitHint}</p>
        )}
      </section>
    </div>
  );
}

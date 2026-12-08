import { Coffee } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import { Language } from '../types/brew';

interface AppFooterProps {
  lang: Language;
  isSignedIn: boolean;
  onOpenSupport: () => void;
}

const FOOTER_LINKS = [
  {
    key: 'license',
    href: 'https://github.com/legitriot/Yield/blob/main/LICENSE',
  },
  {
    key: 'github',
    href: 'https://github.com/legitriot/Yield',
  },
  {
    key: 'issues',
    href: 'https://github.com/legitriot/Yield/issues',
  },
] as const;

export function AppFooter({ lang, isSignedIn, onOpenSupport }: AppFooterProps) {
  const t = TRANSLATIONS[lang];

  const linkLabels: Record<(typeof FOOTER_LINKS)[number]['key'], string> = {
    license: t.footerLinkMitLicense,
    github: t.footerLinkGitHub,
    issues: t.footerLinkReportIssue,
  };

  return (
    <footer className="border-t border-line bg-bg">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-24 md:py-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1 text-xs text-ink-muted">
          <p className="leading-relaxed">
            <span dir="ltr" className="font-semibold text-ink tracking-tight inline-block">
              Yield<span className="text-accent">.</span>
            </span>
            <span aria-hidden="true"> — </span>
            <span>{t.footerTagline}</span>
          </p>

          <p className="text-[11px] leading-relaxed">{t.footerCopyrightLicense}</p>

          {!isSignedIn && (
            <p className="text-[11px] text-ink-muted/85 leading-relaxed">
              {t.footerLocalFirstNote}
            </p>
          )}
        </div>

        <nav
          aria-label={t.aria.footerLinks}
          className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-muted"
        >
          <button
            type="button"
            onClick={onOpenSupport}
            className="h-8 px-3 rounded-full border border-line bg-surface text-xs font-medium text-ink hover:bg-accent-soft hover:border-accent hover:text-accent active:scale-[0.98] transition-all inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Coffee className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
            <span>{t.supportYield}</span>
          </button>

          {FOOTER_LINKS.map((item) => (
            <a
              key={item.key}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="py-1 hover:text-ink underline-offset-4 hover:underline transition-colors whitespace-nowrap"
            >
              {linkLabels[item.key]}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}

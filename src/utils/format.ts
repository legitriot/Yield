import { TRANSLATIONS } from '../i18n/translations';
import { Language, UnitSystem } from '../types/brew';

const GRAMS_PER_OUNCE = 28.349523125;

export function formatSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatRatio(ratio: number): string {
  const formatted = Number.isInteger(ratio) ? ratio.toString() : ratio.toFixed(1);
  return `1:${formatted}`;
}

export function formatGrams(grams: number): string {
  const formatted = Number(grams.toFixed(2)).toString();
  return `${formatted}g`;
}

export function formatWeight(grams: number, unitSystem: UnitSystem = 'metric'): string {
  if (unitSystem === 'imperial') {
    const oz = grams / GRAMS_PER_OUNCE;
    const formatted = Math.abs(grams) < 50 ? oz.toFixed(2) : oz.toFixed(1);
    return `${formatted} oz`;
  }
  return formatGrams(grams);
}

export function gramsToUnitValue(grams: number, unitSystem: UnitSystem): number {
  if (unitSystem === 'imperial') {
    const oz = grams / GRAMS_PER_OUNCE;
    return Number(oz.toFixed(Math.abs(grams) < 50 ? 2 : 1));
  }
  return Number(grams.toFixed(2));
}

export function unitValueToGrams(value: number, unitSystem: UnitSystem): number {
  if (unitSystem === 'imperial') {
    return Number((value * GRAMS_PER_OUNCE).toFixed(2));
  }
  return Number(value.toFixed(2));
}

export function celsiusToDisplayTemp(tempC: number, unitSystem: UnitSystem = 'metric'): number {
  if (unitSystem === 'imperial') {
    return Math.round((tempC * 9) / 5 + 32);
  }
  return Math.round(tempC);
}

export function displayTempToCelsius(value: number, unitSystem: UnitSystem = 'metric'): number {
  if (unitSystem === 'imperial') {
    return Number((((value - 32) * 5) / 9).toFixed(2));
  }
  return Math.round(value);
}

export function stepTempByUnit(
  currentTempC: number,
  deltaUnit: number,
  unitSystem: UnitSystem = 'metric'
): number {
  if (unitSystem === 'imperial') {
    const currentF = celsiusToDisplayTemp(currentTempC, 'imperial');
    const nextF = Math.min(212, Math.max(32, currentF + deltaUnit));
    return displayTempToCelsius(nextF, 'imperial');
  }
  return Math.min(100, Math.max(0, Math.round(currentTempC) + deltaUnit));
}

export function getDaysOffRoast(roastDate?: string): number | null {
  if (!roastDate || !/^\d{4}-\d{2}-\d{2}$/.test(roastDate)) return null;
  const [y, m, d] = roastDate.split('-').map(Number);
  const roasted = new Date(y, m - 1, d);
  if (Number.isNaN(roasted.getTime())) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.floor((today.getTime() - roasted.getTime()) / 86400000);
  return diffDays >= 0 ? diffDays : null;
}

export function normalizeNumericText(raw: string): string {
  return raw
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[٫,]/g, '.');
}

export function formatTemp(tempC: number, unitSystem: UnitSystem = 'metric'): string {
  if (unitSystem === 'imperial') {
    const tempF = Math.round((tempC * 9) / 5 + 32);
    return `${tempF}°F`;
  }
  return `${Math.round(tempC)}°C`;
}

export function formatLogDate(isoString: string, lang: Language = 'en'): string {
  const t = TRANSLATIONS[lang];
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return t.justNow;
  if (diffMins < 60) return t.minsAgo(diffMins);
  if (diffHours < 24) return t.hoursAgo(diffHours);
  if (diffDays === 1) return t.yesterday;

  return date.toLocaleDateString(lang === 'fa' ? 'fa-IR' : 'en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function parseTimeInput(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;

  if (trimmed.includes(':')) {
    const parts = trimmed.split(':');
    if (parts.length !== 2) return null;
    const mins = Number(parts[0]);
    const secs = Number(parts[1]);
    if (Number.isNaN(mins) || Number.isNaN(secs) || mins < 0 || secs < 0 || secs >= 60) {
      return null;
    }
    return mins * 60 + secs;
  }

  const seconds = Number(trimmed);
  if (Number.isNaN(seconds) || seconds < 0) return null;
  return Math.round(seconds);
}

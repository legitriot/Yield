import { BrewMethodId } from '../types/brew';

interface MethodIconProps {
  methodId: BrewMethodId;
  className?: string;
}

export function MethodIcon({ methodId, className = 'w-6 h-6' }: MethodIconProps) {
  switch (methodId) {
    case 'v60':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M4 5h16l-6.5 11.5h-3L4 5z" />
          <path d="M18.5 7.5c1.8 0 2.5 1 2.5 2.2s-.9 2.3-2.5 2.3h-1.8" />
          <path d="M7 19.5h10" />
          <path d="M10.5 16.5v3" />
          <path d="M13.5 16.5v3" />
        </svg>
      );
    case 'origami':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          {/* Flared fluted Origami cone */}
          <path d="M3.5 5.5h17L15 16.5H9L3.5 5.5z" />
          {/* Vertical origami pleats */}
          <path d="M8 5.5l2.2 11" />
          <path d="M12 5.5v11" />
          <path d="M16 5.5l-2.2 11" />
          {/* Wooden holder ring */}
          <path d="M6.5 16.5h11" />
          <path d="M7.5 19.5h9" />
        </svg>
      );
    case 'chemex':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          {/* Hourglass Chemex carafe */}
          <path d="M6.5 4h11l-3.2 6.5 4.2 8.2a1.6 1.6 0 0 1-1.4 2.3H6.9a1.6 1.6 0 0 1-1.4-2.3l4.2-8.2L6.5 4z" />
          {/* Iconic wooden collar & rawhide tie */}
          <path d="M8.8 10.5h6.4" />
          <path d="M9.5 12.5h5" />
          <circle cx="12" cy="11.5" r="0.8" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'pulsar':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          {/* Dispersion cap */}
          <path d="M6.5 4.5h11" />
          <path d="M8 7h8" />
          {/* Tall straight no-bypass cylinder */}
          <rect x="7" y="7" width="10" height="10.5" rx="1" />
          {/* Base ring & side valve switch */}
          <path d="M5.5 17.5h13" />
          <path d="M17 19.5h3.5" />
          <path d="M8.5 20.5h7" />
        </svg>
      );
    case 'espresso':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M4 7h10v4a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V7z" />
          <path d="M14 9h6.5" />
          <path d="M18 9h2.5" strokeWidth="2.4" />
          <path d="M9 15v3.5" />
          <path d="M7 18.5h4" />
        </svg>
      );
    case 'aeropress':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M8 3.5h8" />
          <path d="M10 3.5V9" />
          <path d="M14 3.5V9" />
          <rect x="7.5" y="9" width="9" height="10" rx="1" />
          <path d="M5.5 19h13" />
          <path d="M8.5 21.5h7" />
        </svg>
      );
    case 'clever':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          {/* Lid */}
          <path d="M5.5 5h11" />
          <path d="M9.5 3.5h3" />
          {/* Trapezoid steep chamber */}
          <path d="M5 7h12l-2 9.5H7L5 7z" />
          {/* Side handle */}
          <path d="M16.5 9h2a2 2 0 0 1 2 2v1.5a2 2 0 0 1-2 2h-2.4" />
          {/* Release valve base ring */}
          <path d="M6.5 19.5h9" />
          <path d="M9.5 16.5v3" />
          <path d="M12.5 16.5v3" />
          <circle cx="11" cy="18" r="0.8" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'kalita':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M5 6h14l-2.2 10.5H7.2L5 6z" />
          <path d="M18.2 8.5c1.7 0 2.3.9 2.3 2s-.8 2-2.3 2h-.8" />
          <path d="M5.5 19.5h13" />
          <path d="M9 16.5v3" />
          <path d="M15 16.5v3" />
        </svg>
      );
    case 'french-press':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M12 3v11" />
          <path d="M10 3h4" />
          <path d="M6.5 6.5h10v13a1.5 1.5 0 0 1-1.5 1.5H8a1.5 1.5 0 0 1-1.5-1.5v-13z" />
          <path d="M16.5 9h2.2a1.8 1.8 0 0 1 1.8 1.8v4.4a1.8 1.8 0 0 1-1.8 1.8h-2.2" />
          <path d="M6.5 14h10" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M4 5h16l-6.5 11.5h-3L4 5z" />
          <path d="M7 19.5h10" />
        </svg>
      );
  }
}

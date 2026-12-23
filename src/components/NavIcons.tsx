interface NavIconProps {
  className?: string;
  strokeWidth?: number;
}

export function ClosedNotebookIcon({
  className = 'w-6 h-6',
  strokeWidth = 1.75,
}: NavIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="4" y="3.5" width="16" height="17" rx="2.2" />
      <path d="M8.5 3.5v17" />
      <path d="M12 8.5h4.5" />
      <path d="M12 12h3" />
    </svg>
  );
}

export function GooseneckKettleIcon({
  className = 'w-6 h-6',
  strokeWidth = 1.75,
}: NavIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {/* Kettle vessel body */}
      <path d="M8.2 6.8h8.6l1.15 11.9a1.8 1.8 0 0 1-1.8 1.9H8.85a1.8 1.8 0 0 1-1.8-1.9L8.2 6.8z" />
      {/* Lid rim & rounded knob */}
      <path d="M7.2 6.8h10.6" />
      <path d="M11 6.8V5a1.5 1.5 0 0 1 3 0v1.8" />
      {/* S-curve pour-over gooseneck spout */}
      <path d="M7.15 18.2C4.7 18.2 4.3 14.2 3.9 10.6c-.25-1.9-.8-3-1.7-3.5" />
      {/* Rear handle */}
      <path d="M17.05 9.2h2.45a2 2 0 0 1 2 2v3.6a2 2 0 0 1-2 2h-1.75" />
    </svg>
  );
}

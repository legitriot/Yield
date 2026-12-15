interface NavIconProps {
  className?: string;
  strokeWidth?: number;
}

export function ClosedNotebookIcon({
  className = 'w-5 h-5',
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
      <rect x="5" y="3.5" width="14" height="17" rx="2" />
      <path d="M9 3.5v17" />
      <path d="M12.5 8.5h3.5" />
      <path d="M12.5 11.5h2.5" />
    </svg>
  );
}

export function GooseneckKettleIcon({
  className = 'w-5 h-5',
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
      <path d="M9 9h7.5l1 8.4a1.5 1.5 0 0 1-1.5 1.6H9.5A1.5 1.5 0 0 1 8 17.4L9 9z" />
      {/* Lid rim & knob */}
      <path d="M8.2 9h9.1" />
      <path d="M12.75 6.5V9" />
      <path d="M11.25 6.5h3" />
      {/* S-curve pour-over gooseneck spout */}
      <path d="M8.3 16.8C5.4 16.8 5 14.2 4.6 11.4c-.3-2-1-2.9-2.1-3.2" />
      {/* Rear handle */}
      <path d="M16.8 10.8h2.2a1.8 1.8 0 0 1 1.8 1.8v2.2a1.8 1.8 0 0 1-1.8 1.8h-1.6" />
    </svg>
  );
}

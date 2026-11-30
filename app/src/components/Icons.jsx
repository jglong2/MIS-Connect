// Small inline icons (decorative; text always carries the meaning).
const base = { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: 'false' };

export function ClockIcon() {
  return (
    <svg {...base}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

export function MailIcon() {
  return (
    <svg {...base}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}

export function UserIcon() {
  return (
    <svg {...base}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
    </svg>
  );
}

export function MenuIcon() {
  return (
    <svg {...base} width={22} height={22}>
      <path d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  );
}

export function ExternalIcon() {
  return (
    <svg {...base} width={14} height={14}>
      <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </svg>
  );
}

export function PencilIcon() {
  return (
    <svg {...base} width={18} height={18}>
      <path d="M4 20h4L19 9l-4-4L4 16v4z" />
      <path d="m13.5 6.5 4 4" />
    </svg>
  );
}

// Marks AI actions and AI-read content (DESIGN: AI action button, status pills).
export function SparkleIcon() {
  return (
    <svg {...base} width={14} height={14}>
      <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" />
    </svg>
  );
}

export function CalendarIcon() {
  return (
    <svg {...base}>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </svg>
  );
}

// Larger icons for the Hub home "Your Resources" cards.
const big = { ...base, width: 32, height: 32, strokeWidth: 1.8 };

export function AttendanceIcon() {
  return (
    <svg {...big}>
      <circle cx="9" cy="9" r="6" />
      <path d="M9 6v3l2 1.5" />
      <circle cx="17" cy="14" r="2.5" />
      <path d="M12.5 21a4.5 4.5 0 0 1 9 0" />
    </svg>
  );
}

export function DonationIcon() {
  return (
    <svg {...big}>
      <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
    </svg>
  );
}

export function LinkOutIcon() {
  return (
    <svg {...big}>
      <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </svg>
  );
}

export function GroupsIcon() {
  return (
    <svg {...big}>
      <circle cx="9" cy="8" r="3" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M3 20a6 6 0 0 1 12 0M14.5 20a5 5 0 0 1 6.5-4.8" />
    </svg>
  );
}

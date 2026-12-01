type P = { size?: number; color?: string; strokeWidth?: number }

const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none' as const,
  xmlns: 'http://www.w3.org/2000/svg',
})

export const HomeIcon = ({ size = 24, color = 'currentColor', strokeWidth = 2 }: P) => (
  <svg {...base(size)}>
    <path d="M3.5 10.5 12 3.5l8.5 7" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M5.5 9.5V19a1.5 1.5 0 0 0 1.5 1.5h3.2V15a1.8 1.8 0 0 1 3.6 0v5.5H17a1.5 1.5 0 0 0 1.5-1.5V9.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const GridIcon = ({ size = 24, color = 'currentColor', strokeWidth = 2 }: P) => (
  <svg {...base(size)}>
    <rect x="3.5" y="3.5" width="7" height="7" rx="2.2" stroke={color} strokeWidth={strokeWidth} />
    <rect x="13.5" y="3.5" width="7" height="7" rx="2.2" stroke={color} strokeWidth={strokeWidth} />
    <rect x="3.5" y="13.5" width="7" height="7" rx="2.2" stroke={color} strokeWidth={strokeWidth} />
    <rect x="13.5" y="13.5" width="7" height="7" rx="2.2" stroke={color} strokeWidth={strokeWidth} />
  </svg>
)

export const BookmarkIcon = ({ size = 24, color = 'currentColor', strokeWidth = 2 }: P) => (
  <svg {...base(size)}>
    <path d="M6.5 4.5h11a1 1 0 0 1 1 1V20l-6.5-4-6.5 4V5.5a1 1 0 0 1 1-1Z" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" />
  </svg>
)

export const PlayIcon = ({ size = 24, color = 'currentColor' }: P) => (
  <svg {...base(size)}>
    <path d="M8.2 5.4a1 1 0 0 1 1.53-.85l8.1 5.6a1.2 1.2 0 0 1 0 1.98l-8.1 5.6a1 1 0 0 1-1.53-.85V5.4Z" fill={color} />
  </svg>
)

export const PauseIcon = ({ size = 24, color = 'currentColor' }: P) => (
  <svg {...base(size)}>
    <rect x="7" y="5" width="3.6" height="14" rx="1.8" fill={color} />
    <rect x="13.4" y="5" width="3.6" height="14" rx="1.8" fill={color} />
  </svg>
)

export const BackIcon = ({ size = 24, color = 'currentColor', strokeWidth = 2 }: P) => (
  <svg {...base(size)}>
    <path d="M14.5 5 7.5 12l7 7" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const PrevIcon = ({ size = 24, color = 'currentColor' }: P) => (
  <svg {...base(size)}>
    <path d="M18 6.2v11.6a.8.8 0 0 1-1.24.67L9 13.3v4.5a1 1 0 0 1-2 0V6.2a1 1 0 0 1 2 0v4.5l7.76-5.17A.8.8 0 0 1 18 6.2Z" fill={color} />
  </svg>
)

export const NextIcon = ({ size = 24, color = 'currentColor' }: P) => (
  <svg {...base(size)}>
    <path d="M6 6.2v11.6a.8.8 0 0 0 1.24.67L15 13.3v4.5a1 1 0 0 0 2 0V6.2a1 1 0 0 0-2 0v4.5L7.24 5.53A.8.8 0 0 0 6 6.2Z" fill={color} />
  </svg>
)

export const SearchIcon = ({ size = 22, color = 'currentColor', strokeWidth = 2 }: P) => (
  <svg {...base(size)}>
    <circle cx="11" cy="11" r="6.5" stroke={color} strokeWidth={strokeWidth} />
    <path d="m16 16 4 4" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
)

export const ClockIcon = ({ size = 16, color = 'currentColor', strokeWidth = 2 }: P) => (
  <svg {...base(size)}>
    <circle cx="12" cy="12" r="8.5" stroke={color} strokeWidth={strokeWidth} />
    <path d="M12 7.5V12l3 2" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const ChevronRight = ({ size = 20, color = 'currentColor', strokeWidth = 2.2 }: P) => (
  <svg {...base(size)}>
    <path d="m9.5 5.5 6.5 6.5-6.5 6.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const BookIcon = ({ size = 22, color = 'currentColor', strokeWidth = 1.9 }: P) => (
  <svg {...base(size)}>
    <path d="M4 5.2c2.6-.9 5.2-.9 8 .6v13c-2.8-1.5-5.4-1.5-8-.6V5.2Z" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" />
    <path d="M20 5.2c-2.6-.9-5.2-.9-8 .6v13c2.8-1.5 5.4-1.5 8-.6V5.2Z" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" />
  </svg>
)

export const SparkleIcon = ({ size = 20, color = 'currentColor' }: P) => (
  <svg {...base(size)}>
    <path d="M12 3.2c.5 3.6 1.9 5.1 5.6 5.6-3.7.5-5.1 2-5.6 5.6-.5-3.6-1.9-5.1-5.6-5.6 3.7-.5 5.1-2 5.6-5.6Z" fill={color} />
    <path d="M18 15.4c.26 1.85.98 2.6 2.9 2.86-1.92.26-2.64 1.01-2.9 2.86-.26-1.85-.98-2.6-2.9-2.86 1.92-.26 2.64-1.01 2.9-2.86Z" fill={color} opacity=".7" />
  </svg>
)

export const CloseIcon = ({ size = 20, color = 'currentColor', strokeWidth = 1.9 }: P) => (
  <svg {...base(size)}>
    <path d="M6 6l12 12M18 6L6 18" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
)

export const SettingsIcon = ({ size = 20, color = 'currentColor', strokeWidth = 1.7 }: P) => (
  <svg {...base(size)}>
    <circle cx="12" cy="12" r="3.1" stroke={color} strokeWidth={strokeWidth} />
    <path
      d="M12 2.8v2.4M12 18.8v2.4M21.2 12h-2.4M5.2 12H2.8M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7M18.5 18.5l-1.7-1.7M7.2 7.2 5.5 5.5"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
  </svg>
)

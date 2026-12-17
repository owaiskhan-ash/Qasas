type P = { size?: number; color?: string; strokeWidth?: number }

const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none' as const,
  xmlns: 'http://www.w3.org/2000/svg',
})

export const HomeIcon = ({ size = 24, color = 'currentColor', strokeWidth = 1.7 }: P) => (
  <svg {...base(size)} stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round">
    <path fillRule="evenodd" d="M3 11q0-1.8 1.5-3L10 3.6q2-1.6 4 0L19.5 8q1.5 1.2 1.5 3v7q0 3-3 3h-3v-5a3 3 0 0 0-6 0v5H6q-3 0-3-3Z" />
  </svg>
)

export const GridIcon = ({ size = 24, color = 'currentColor', strokeWidth = 1.7 }: P) => (
  <svg {...base(size)} stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7" rx="2" />
    <path d="M17.5 2.5q.7 3.3 4 4-3.3.7-4 4-.7-3.3-4-4 3.3-.7 4-4Z"/>
    <rect x="3" y="14" width="7" height="7" rx="2" />
    <rect x="14" y="14" width="7" height="7" rx="2" />
  </svg>
)

export const BookmarkIcon = ({ size = 24, color = 'currentColor', strokeWidth = 1.7 }: P) => (
  <svg {...base(size)} stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round">
    <path d="M4.8 6q0-3 3-3h8.4q3 0 3 3v14q0 1.5-1.3.7L12 17l-5.9 3.7q-1.3.8-1.3-.7Z"/>
    <path d="M9.5 7.4h5" strokeLinecap="round" />
  </svg>
)

export function SkipIcon({seconds, size = 36}: {seconds: 15 | 30; size?: number}) {
  return <svg {...base(size)} aria-hidden="true">
    <path d="M9 4.2a8.5 8.5 0 1 1-4.8 4.7 M9 1 5.5 4.5 9 7"
      transform={seconds === 30 ? 'translate(24 0) scale(-1 1)' : undefined}
      stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round"/>
    <text x="12" y="15.5" fontSize="7.5" textAnchor="middle" fill="currentColor" fontWeight="750">{seconds}</text>
  </svg>
}

export const PlayIcon = ({ size = 24, color = 'currentColor' }: P) => (
  <svg {...base(size)}>
    <path d="M6.8 5.55a1.4 1.4 0 0 1 2.16-1.18l10.05 6.45a1.4 1.4 0 0 1 0 2.36L8.96 19.63a1.4 1.4 0 0 1-2.16-1.18Z" fill={color} />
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

export const NextIcon = ({ size = 24, color = 'currentColor', strokeWidth = 2 }: P) => (
  <svg {...base(size)}>
    <path d="M8 5.5 14.5 12 8 18.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M17.5 5.5v13" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
)

export const SearchIcon = ({ size = 22, color = 'currentColor', strokeWidth = 2 }: P) => (
  <svg {...base(size)}>
    <circle cx="10.5" cy="10.5" r="7.5" stroke={color} strokeWidth={strokeWidth} />
    <path d="m16 16 5 5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
)

export const ClockIcon = ({ size = 16, color = 'currentColor', strokeWidth = 2 }: P) => (
  <svg {...base(size)}>
    <circle cx="12" cy="12" r="8.5" stroke={color} strokeWidth={strokeWidth} />
    <path d="M12 7.5V12l3 2" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const ShuffleIcon = ({ size = 16, color = 'currentColor', strokeWidth = 1.7 }: P) => (
  <svg {...base(size)}>
    <path d="M17 4.5h3.5V8M20.5 4.5 14 11M17 19.5h3.5V16M20.5 19.5 14 13M4 5.5l5 5M4 18.5l5-5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const ChevronRight = ({ size = 20, color = 'currentColor', strokeWidth = 2.2 }: P) => (
  <svg {...base(size)}>
    <path d="m9.5 5.5 6.5 6.5-6.5 6.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const CloseIcon = ({ size = 20, color = 'currentColor', strokeWidth = 1.9 }: P) => (
  <svg {...base(size)}>
    <path d="M6 6l12 12M18 6L6 18" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
)

/**
 * A real cog. Eight teeth cut into a ring with a hub, drawn on a 24 grid.
 * The previous version was spokes with no teeth, which read as a sun rather
 * than a setting.
 */
export const SettingsIcon = ({ size = 20, color = 'currentColor', strokeWidth = 1.7 }: P) => {
  const teeth = 8
  const outer = 10.1
  const root = 8.0
  const half = Math.PI / teeth
  const pts: string[] = []
  for (let i = 0; i < teeth; i++) {
    const a = (i * 2 * Math.PI) / teeth - Math.PI / 2
    // A tooth is a trapezoid: narrow at the tip, wide at the root.
    const wide = half * 0.62
    const narrow = half * 0.3
    pts.push(
      `${(12 + root * Math.cos(a - wide)).toFixed(2)},${(12 + root * Math.sin(a - wide)).toFixed(2)}`,
      `${(12 + outer * Math.cos(a - narrow)).toFixed(2)},${(12 + outer * Math.sin(a - narrow)).toFixed(2)}`,
      `${(12 + outer * Math.cos(a + narrow)).toFixed(2)},${(12 + outer * Math.sin(a + narrow)).toFixed(2)}`,
      `${(12 + root * Math.cos(a + wide)).toFixed(2)},${(12 + root * Math.sin(a + wide)).toFixed(2)}`,
    )
  }
  return (
    <svg {...base(size)}>
      <polygon points={pts.join(' ')} stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" />
      <circle cx="12" cy="12" r="3.2" stroke={color} strokeWidth={strokeWidth} />
    </svg>
  )
}

/** A closed padlock. Drawn as body plus shackle so it reads at 12px. */
export const LockIcon = ({ size = 16, color = 'currentColor', strokeWidth = 1.7 }: P) => (
  <svg {...base(size)}>
    <rect x="5" y="10.4" width="14" height="10.2" rx="1.6" stroke={color} strokeWidth={strokeWidth} />
    <path
      d="M8.4 10.4V7.9a3.6 3.6 0 0 1 7.2 0v2.5"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
    <circle cx="12" cy="15.4" r="1.15" fill={color} />
  </svg>
)

/** An arrow into a tray: save this night to the device. */
export const DownloadIcon = ({ size = 16, color = 'currentColor', strokeWidth = 1.7 }: P) => (
  <svg {...base(size)}>
    <path d="M12 4v10.5M7.8 10.6 12 14.8l4.2-4.2" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M5 16.5v2a1.5 1.5 0 0 0 1.5 1.5h11a1.5 1.5 0 0 0 1.5-1.5v-2" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

/** A tick, for a night that is already on the device. */
export const CheckIcon = ({ size = 16, color = 'currentColor', strokeWidth = 1.9 }: P) => (
  <svg {...base(size)}>
    <path d="m5.5 12.5 4.2 4.2 8.8-9.4" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const BookIcon = ({ size = 16, color = 'currentColor', strokeWidth = 1.8 }: P) => (
  <svg {...base(size)} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" />
    <path d="M4 20.5V5.5" />
    <path d="M8 7h8M8 10.5h5" />
  </svg>
)

export const WaveIcon = ({ size = 14, color = 'currentColor' }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" aria-hidden="true">
    <path d="M3 12v0M7 9v6M11 6v12M15 8v8M19 10v4" />
  </svg>
)

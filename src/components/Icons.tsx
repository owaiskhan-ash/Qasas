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

export const NextIcon = ({ size = 24, color = 'currentColor', strokeWidth = 2 }: P) => (
  <svg {...base(size)}>
    <path d="M8 5.5 14.5 12 8 18.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M17.5 5.5v13" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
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

/* ── Paper icons ────────────────────────────────────────────────
   The paper day uses cut-out shapes rather than strokes: each glyph is a
   filled sheet with a hairline highlight, so it reads as the same paper as
   the rest of the screen. */

const solid = (size: number) => ({ width: size, height: size, viewBox: '0 0 24 24', xmlns: 'http://www.w3.org/2000/svg', 'aria-hidden': 'true' as const })

export const HomeSolidIcon = ({ size = 22, color = 'currentColor' }: P) => (
  <svg {...solid(size)}>
    <path d="M12 3.2 2.6 11.4a1 1 0 0 0 .66 1.75h2.24v6.1c0 .8.65 1.45 1.45 1.45h3.2v-4.6c0-.9.73-1.6 1.6-1.6h.5c.9 0 1.6.7 1.6 1.6v4.6h3.2c.8 0 1.45-.65 1.45-1.45v-6.1h2.24a1 1 0 0 0 .66-1.75z" fill={color} />
    <path d="M12 4.6 4.4 11.2" stroke="#fff" strokeOpacity=".35" strokeWidth={1} strokeLinecap="round" fill="none" />
  </svg>
)

export const GridSolidIcon = ({ size = 22, color = 'currentColor' }: P) => (
  <svg {...solid(size)}>
    {[[3.2, 3.2], [12.8, 3.2], [3.2, 12.8], [12.8, 12.8]].map(([x, y], i) => (
      <rect key={i} x={x} y={y} width={8} height={8} rx={2.1} fill={color} />
    ))}
  </svg>
)

export const BookmarkSolidIcon = ({ size = 22, color = 'currentColor' }: P) => (
  <svg {...solid(size)}>
    <path d="M6.4 3.4h11.2c.8 0 1.4.6 1.4 1.4v15.2a.7.7 0 0 1-1.13.55L12 16.4l-5.87 4.15A.7.7 0 0 1 5 20V4.8c0-.8.6-1.4 1.4-1.4z" fill={color} />
    <path d="M8.2 5.6v6.2" stroke="#fff" strokeOpacity=".3" strokeWidth={1.1} strokeLinecap="round" fill="none" />
  </svg>
)

export const SearchSolidIcon = ({ size = 22, color = 'currentColor' }: P) => (
  <svg {...solid(size)}>
    <circle cx={10.4} cy={10.4} r={6.1} fill="none" stroke={color} strokeWidth={3.1} />
    <path d="m15 15 4.6 4.6" stroke={color} strokeWidth={3.1} strokeLinecap="round" />
  </svg>
)

export const GearSolidIcon = ({ size = 20, color = 'currentColor' }: P) => (
  <svg {...solid(size)}>
    <path d="M10.3 2.6h3.4l.5 2.4c.5.2 1 .5 1.5.9l2.3-.8 1.7 2.9-1.8 1.7c.1.5.1 1 0 1.6l1.8 1.7-1.7 2.9-2.3-.8c-.5.4-1 .7-1.5.9l-.5 2.4h-3.4l-.5-2.4c-.5-.2-1-.5-1.5-.9l-2.3.8-1.7-2.9 1.8-1.7a6.6 6.6 0 0 1 0-1.6L4.3 8 6 5.1l2.3.8c.5-.4 1-.7 1.5-.9z" fill={color} />
    <circle cx={12} cy={12} r={3.1} fill="#fff" fillOpacity=".55" />
    <circle cx={12} cy={12} r={1.6} fill={color} />
  </svg>
)

export const SunIcon = ({ size = 18, color = 'currentColor' }: P) => (
  <svg {...solid(size)}>
    <circle cx={12} cy={12} r={4.2} fill={color} />
    {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
      <rect key={deg} x={11.35} y={1.6} width={1.3} height={3.4} rx={0.65} fill={color} transform={`rotate(${deg} 12 12)`} />
    ))}
  </svg>
)

export const MoonIcon = ({ size = 18, color = 'currentColor' }: P) => (
  <svg {...solid(size)}>
    <path d="M20.2 14.6A8.6 8.6 0 0 1 9.4 3.8 8.7 8.7 0 1 0 20.2 14.6z" fill={color} />
  </svg>
)

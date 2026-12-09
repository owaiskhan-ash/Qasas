// Qasas: cinematic, heavy, restrained.
// Five values. No bright fills. One light source: a low ember.

export const t = {
  ink: '#07080A', // the ground; nearly all of the surface
  coal: '#0E1013', // raised panel
  smoke: '#171A1E', // hairline / divider
  ash: '#8C8A85', // secondary text
  // Fourth text level. The five ad-hoc greys this replaces (#5C5A56, #4A4844,
  // #3F3D38, #57554F, #4E4B46) all landed between 1.85:1 and 2.91:1 on ink,
  // under the 4.5:1 needed for body text. This is 4.74:1: same weight, legible.
  muted: '#7E7B74',
  bone: '#E8E2D6', // primary text
  ember: '#C9A227', // the single accent, a light source, never decoration
  emberDim: '#8A6F1C',
  blood: '#6B2A24', // reserved for the heaviest beats
  white: '#FFFFFF',
} as const

export const font = {
  display: "'Amiri', Georgia, serif",
  script: "'Source Serif 4 Variable', 'Amiri', Georgia, serif",
  body: "'Nunito Sans Variable', 'Amiri', system-ui, sans-serif",
  mono: "'JetBrains Mono', ui-monospace, monospace",
  arabic: "'Amiri Quran', 'Amiri', serif",
} as const

export const space = (n: number) => n * 4

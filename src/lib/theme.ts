// Shared colours for inline controls, Settings and the reader.
export const t = {
  ink: '#070709',
  coal: '#111319',
  smoke: '#303137',
  ash: '#C6C3BD',
  muted: '#A8A6A2',
  bone: '#F2EDE3',
  ember: '#E8C881',
  emberDim: '#C9A96E',
  blood: '#6B2A24',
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

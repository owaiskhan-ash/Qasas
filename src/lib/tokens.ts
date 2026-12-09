import { t } from './theme'
import { useAppearance } from './appearance'

/** The ink of the paper day: the same roles, read on cream instead of night. */
const paper = {
  ...t,
  ink: '#2B2B33',
  coal: '#F5ECD9',
  smoke: 'rgba(120, 90, 40, 0.3)',
  ash: '#55492F',
  muted: '#7A6A4E',
  bone: '#2E3158',
  ember: '#A5761F',
  emberDim: '#8A6A1E',
  blood: '#8C3A2E',
}

/** Theme tokens for whichever appearance is showing. */
export function useTokens() {
  const appearance = useAppearance()
  return appearance === 'light' ? paper : t
}

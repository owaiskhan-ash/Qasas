import { prefsStore } from './prefs'

/**
 * Haptics using the standard Web Vibration API when available.
 * In browsers or devices without a vibrator, every call resolves quietly.
 */

const vibrate = (ms: number) => {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(ms)
    }
  } catch {
    /* no haptics available; silently continue */
  }
}

/** Short, light tick. Used for scene changes. */
export const tick = () => {
  if (!prefsStore.get().haptics) return
  vibrate(8)
}

/** Slightly firmer. Used for meaningful moments like keeping a verse. */
export const press = () => {
  if (!prefsStore.get().haptics) return
  vibrate(18)
}

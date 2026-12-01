import { Haptics, ImpactStyle } from '@capacitor/haptics'

/**
 * Haptics, but never a hard dependency.
 *
 * On Android this gives the app the physical weight it needs: a tick at a scene
 * change, a firmer one when a verse is revealed. In the browser, or on any
 * device without a vibrator, every call resolves quietly to nothing.
 */

const safe = async (fn: () => Promise<void>) => {
  try {
    await fn()
  } catch {
    /* no haptics available; silently continue */
  }
}

/** Short, light tick. Used for scene changes. */
export const tick = () => safe(() => Haptics.impact({ style: ImpactStyle.Light }))

/** Slightly firmer. Used for meaningful moments like keeping a verse. */
export const press = () => safe(() => Haptics.impact({ style: ImpactStyle.Medium }))

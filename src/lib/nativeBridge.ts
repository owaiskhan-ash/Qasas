/**
 * The app's own Android plugin.
 *
 * Two jobs, both of which the web layer cannot do for itself:
 *
 *   1. Ask for POST_NOTIFICATIONS. Android 13 stopped showing media
 *      notifications to apps that have not asked, and the lock-screen controls
 *      live inside that notification, so without this the whole feature is
 *      invisible no matter how correctly the player is wired.
 *
 *   2. Publish what is playing to the home-screen widget. The widget is a
 *      native view with no access to the WebView, so it reads the scene title
 *      and artwork from SharedPreferences. We write that here on every scene
 *      change.
 *
 * On the web both calls are no-ops, so the same code runs everywhere.
 */

import { Capacitor, registerPlugin } from '@capacitor/core'

type QasasNativePlugin = {
  requestNotificationPermission: () => Promise<{ granted: boolean }>
  getLaunchChapter: () => Promise<{ chapterId?: string }>
  setNowPlaying: (o: {
    title: string
    scene: string
    image: string
    chapterId: string
    playing: boolean
  }) => Promise<void>
  clearNowPlaying: () => Promise<void>
}

const plugin = registerPlugin<QasasNativePlugin>('QasasNative')

const isNative = () => Capacitor.isNativePlatform()

/**
 * Ask once, and never let a refusal break playback. The media notification is
 * a nicety; the audio must keep working either way.
 */
let askedPermission = false
export const requestNotificationPermission = async (): Promise<boolean> => {
  if (!isNative()) return false
  if (askedPermission) return true
  askedPermission = true
  try {
    const out = await plugin.requestNotificationPermission()
    return !!out?.granted
  } catch {
    return false
  }
}

/**
 * Publish the current scene for the widget.
 *
 * Called on scene change and on play/pause. Images are named, not pathed, so
 * the native side can resolve them against the APK's bundled assets.
 */
let lastSignature = ''
export const publishNowPlaying = async (o: {
  title: string
  scene: string
  image: string
  chapterId: string
  playing: boolean
}): Promise<void> => {
  if (!isNative()) return
  // Scene changes and play/pause flips are the only things the widget shows,
  // so skip identical writes. This runs on every timeupdate otherwise.
  const signature = `${o.chapterId}|${o.scene}|${o.image}|${o.playing}|${o.title}`
  if (signature === lastSignature) return
  lastSignature = signature
  try {
    await plugin.setNowPlaying(o)
  } catch {
    /* the widget simply shows the previous scene */
  }
}

export const clearNowPlaying = async (): Promise<void> => {
  if (!isNative()) return
  lastSignature = ''
  try {
    await plugin.clearNowPlaying()
  } catch {
    /* no-op */
  }
}

export const consumeLaunchChapter = async (): Promise<string | null> => {
  if (typeof window !== 'undefined') {
    const param = new URLSearchParams(window.location.search).get('chapter')
    if (param) return param
  }
  if (!isNative()) return null
  try {
    const out = await plugin.getLaunchChapter()
    return out?.chapterId || null
  } catch {
    return null
  }
}

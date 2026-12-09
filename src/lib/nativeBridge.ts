/**
 * The app's own Android plugin.
 *
 * Three jobs the web layer cannot provide on its own:
 *
 *   1. Ask for POST_NOTIFICATIONS on Android 13+.
 *   2. Drive QasasMediaService (MediaSession + foreground media notification)
 *      so lock-screen and notification controls stay alive across scenes.
 *   3. Publish what is playing to SharedPreferences for the home-screen widget.
 *
 * On the web all calls are safe no-ops.
 */

import { Capacitor, registerPlugin } from '@capacitor/core'

type QasasNativePlugin = {
  requestNotificationPermission: () => Promise<{ granted: boolean }>
  getLaunchChapter: () => Promise<{ chapterId?: string }>
  updateMediaSession: (o: {
    title: string
    artist: string
    album: string
    cover: string
    duration: number
    elapsed: number
    playing: boolean
  }) => Promise<void>
  clearMediaSession: () => Promise<void>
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
 * Ask once per launch, and never let a refusal break playback.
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

export const updateNativeMediaSession = async (o: {
  title: string
  artist: string
  album: string
  cover: string
  duration: number
  elapsed: number
  playing: boolean
}): Promise<void> => {
  if (!isNative()) return
  try {
    await plugin.updateMediaSession(o)
  } catch {
    /* playback continues without native notification */
  }
}

export const clearNativeMediaSession = async (): Promise<void> => {
  if (!isNative()) return
  try {
    await plugin.clearMediaSession()
  } catch {
    /* no-op */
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

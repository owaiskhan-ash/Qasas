/**
 * Lock-screen / notification bridge.
 *
 * Android suspends the WebView when the screen locks, which would stop
 * playback mid-story. QasasNative / QasasMediaService owns a long-lived
 * Android MediaSession + foreground mediaPlayback notification so playback and
 * transport buttons keep working on the lock screen and in the shade. On the
 * web this module is a no-op.
 */

import { Capacitor } from '@capacitor/core'
import {
  clearNativeMediaSession,
  requestNotificationPermission,
  updateNativeMediaSession,
} from './nativeBridge'

let initialised = false
let lastMeta: MediaMeta | null = null

export const isNative = () => Capacitor.isNativePlatform()

export type MediaMeta = {
  title: string
  album: string
  artist: string
  /** Local asset path (compiled into the APK) for artwork. */
  cover?: string
  duration: number
}

type MediaHandlers = {
  onPlay: () => void
  onPause: () => void
  onNext: () => void
  onPrev: () => void
  onSeek: (seconds: number) => void
}

/** Turns a native control message into an engine call. */
function handleControl(msg: string, position: number) {
  switch (msg) {
    case 'music-controls-pause':
      handlers?.onPause()
      break
    case 'music-controls-play':
    case 'music-controls-media-button':
      handlers?.onPlay()
      break
    case 'music-controls-next':
      handlers?.onNext()
      break
    case 'music-controls-previous':
      handlers?.onPrev()
      break
    case 'music-controls-headset-unplugged':
    case 'music-controls-destroy':
      handlers?.onPause()
      break
    default:
      if (msg.startsWith('music-controls-seek-to')) handlers?.onSeek(position)
  }
}

let handlers: MediaHandlers | null = null

/** Register the media session once, and bind its buttons to the engine. */
export async function attachMediaSession(meta: MediaMeta, h: MediaHandlers) {
  handlers = h
  lastMeta = meta
  if (!isNative()) return

  // Android 13+ suppresses notifications until POST_NOTIFICATIONS is granted.
  void requestNotificationPermission()

  if (!initialised) {
    initialised = true
    document.addEventListener('controlsNotification', (event: Event) => {
      const detail = event as Event & { message?: string; position?: number }
      handleControl(detail.message ?? '', typeof detail.position === 'number' ? detail.position : 0)
    })
  }

  await updateNativeMediaSession({
    title: meta.title,
    artist: meta.artist,
    album: meta.album,
    cover: meta.cover ?? '',
    duration: Math.max(0, meta.duration),
    elapsed: 0,
    playing: false,
  })
}

/**
 * Push the current state, scene metadata, artwork, and playback position to
 * the native MediaSession and foreground notification.
 */
export async function setPlaying(playing: boolean, elapsed: number, meta?: MediaMeta) {
  if (!isNative()) return
  const m = meta ?? lastMeta
  if (meta) lastMeta = meta
  if (!m) return

  await updateNativeMediaSession({
    title: m.title,
    artist: m.artist,
    album: m.album,
    cover: m.cover ?? '',
    duration: Math.max(0, m.duration),
    elapsed: Math.max(0, elapsed),
    playing,
  })
}

export async function detachMediaSession() {
  lastMeta = null
  if (!isNative()) return
  await clearNativeMediaSession()
}

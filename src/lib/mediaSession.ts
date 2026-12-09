/**
 * Lock-screen / notification bridge.
 *
 * Android suspends the WebView when the screen locks, which would stop
 * playback mid-story. QasasNative / QasasMediaService owns a long-lived
 * Android MediaSession + foreground mediaPlayback notification so playback and
 * transport buttons keep working on the lock screen and in the shade. On the
 * web the standard MediaSession API drives the browser's own transport
 * controls instead, so both platforms keep working from one module.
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

let handlers: MediaHandlers | null = null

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

/** Browser MediaSession metadata, for the web build and desktop browsers. */
function updateWebMetadata(meta: MediaMeta) {
  try {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator) || typeof MediaMetadata === 'undefined') {
      return
    }
    navigator.mediaSession.metadata = new MediaMetadata({
      title: meta.title,
      artist: meta.artist,
      album: meta.album,
      artwork: meta.cover ? [{ src: `/${meta.cover.replace(/^\//, '')}`, sizes: '512x512', type: 'image/png' }] : [],
    })
  } catch {
    /* ignore unsupported browser environments */
  }
}

/** Register the media session once, and bind its buttons to the engine. */
export async function attachMediaSession(meta: MediaMeta, h: MediaHandlers) {
  handlers = h
  lastMeta = meta
  if (!isNative()) {
    updateWebMetadata(meta)
    try {
      if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
        navigator.mediaSession.setActionHandler('play', () => handlers?.onPlay())
        navigator.mediaSession.setActionHandler('pause', () => handlers?.onPause())
        navigator.mediaSession.setActionHandler('nexttrack', () => handlers?.onNext())
        navigator.mediaSession.setActionHandler('previoustrack', () => handlers?.onPrev())
        navigator.mediaSession.setActionHandler('seekto', (details) => {
          if (typeof details.seekTime === 'number') handlers?.onSeek(details.seekTime)
        })
      }
    } catch {
      /* ignore unsupported action handlers */
    }
    return
  }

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
 * the platform media session (native notification or browser transport).
 */
export async function setPlaying(playing: boolean, elapsed: number, meta?: MediaMeta) {
  const m = meta ?? lastMeta
  if (meta) {
    lastMeta = meta
    if (!isNative()) updateWebMetadata(meta)
  }
  if (!m) return

  if (!isNative()) {
    try {
      if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
        navigator.mediaSession.playbackState = playing ? 'playing' : 'paused'
        if (typeof navigator.mediaSession.setPositionState === 'function' && m.duration > 0) {
          navigator.mediaSession.setPositionState({
            duration: Math.max(0, m.duration),
            playbackRate: 1,
            position: Math.min(Math.max(0, elapsed), Math.max(0, m.duration)),
          })
        }
      }
    } catch {
      /* ignore position state errors */
    }
    return
  }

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
  if (!isNative()) {
    try {
      if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
        navigator.mediaSession.metadata = null
        navigator.mediaSession.playbackState = 'none'
      }
    } catch {
      /* no-op */
    }
    return
  }
  await clearNativeMediaSession()
}

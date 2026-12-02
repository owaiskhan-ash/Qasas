/**
 * Lock-screen / notification bridge.
 *
 * Android suspends the WebView when the screen locks, which would stop
 * playback mid-story. The fix is the platform's own MediaSession: we hand
 * control to a foreground media notification and get play/pause/next/prev
 * callbacks back. On the web this module is a no-op.
 */

import { Capacitor } from '@capacitor/core'
import { requestNotificationPermission } from './nativeBridge'

type Bridge = {
  create: (o: Record<string, unknown>) => Promise<unknown>
  destroy: () => Promise<unknown>
  updateIsPlaying: (a: { isPlaying: boolean }) => void
  updateElapsed: (a: { elapsed: number; isPlaying: boolean }) => void
  addListener: (e: string, cb: (info: any) => void) => Promise<unknown>
}

let bridge: Bridge | null = null
let initialised = false

export const isNative = () => Capacitor.isNativePlatform()

async function getBridge(): Promise<Bridge | null> {
  if (!isNative()) return null
  if (bridge) return bridge
  try {
    const mod = await import('capacitor-music-controls-plugin')
    bridge = mod.CapacitorMusicControls as unknown as Bridge
    return bridge
  } catch {
    return null
  }
}

export type MediaMeta = {
  title: string
  album: string
  artist: string
  /** Local file (compiled into the APK) or remote URL for artwork. */
  cover?: string
  duration: number
}

export type MediaHandlers = {
  onPlay: () => void
  onPause: () => void
  onNext: () => void
  onPrev: () => void
  onSeek: (seconds: number) => void
}

let handlers: MediaHandlers | null = null

/** Register the media notification once, and bind its buttons to the engine. */
export async function attachMediaSession(meta: MediaMeta, h: MediaHandlers) {
  handlers = h
  const b = await getBridge()
  if (!b) return

  // Android 13 and later will not show the media notification at all without
  // this permission, and the lock-screen controls come FROM that notification.
  // Its absence was why play/pause never appeared on a locked screen.
  void requestNotificationPermission()

  if (!initialised) {
    initialised = true
    try {
      await b.addListener('controlsNotification', (info: any) => {
        const msg = info?.message ?? info?.action
        const pos = typeof info?.position === 'number' ? info.position : 0
        switch (msg) {
          case 'music-controls-pause':
            handlers?.onPause()
            break
          case 'music-controls-play':
            handlers?.onPlay()
            break
          case 'music-controls-next':
            handlers?.onNext()
            break
          case 'music-controls-previous':
            handlers?.onPrev()
            break
          case 'music-controls-media-button':
            handlers?.onPlay()
            break
          case 'music-controls-headset-unplugged':
            handlers?.onPause()
            break
          case 'music-controls-destroy':
            handlers?.onPause()
            break
          default:
            if (msg?.startsWith('music-controls-seek-to')) handlers?.onSeek(pos)
        }
      })
    } catch {
      /* older Android: playback still works, just no notification buttons */
    }
  }

  try {
    await b.create({
      track: meta.title,
      artist: meta.artist,
      album: meta.album,
      cover: meta.cover,
      duration: Math.round(meta.duration),
      elapsed: 0,
      isPlaying: false,
      dismissable: true,
      hasPrev: true,
      hasNext: true,
      hasClose: true,
      ticker: `${meta.title} · ${meta.album}`,
    })
  } catch {
    /* no-op */
  }
}

/**
 * Push the current state to the notification.
 *
 * updateElapsed only flips the play/pause icon and the scrubber. The title,
 * the artwork and the lock-screen metadata all come from create(), so a scene
 * change has to go through create() or the notification keeps announcing the
 * scene you started the night with.
 */
export async function setPlaying(playing: boolean, elapsed: number, meta?: MediaMeta) {
  const b = await getBridge()
  if (!b) return
  try {
    if (meta) {
      await b.create({
        track: meta.title,
        artist: meta.artist,
        album: meta.album,
        cover: meta.cover,
        duration: Math.round(meta.duration),
        elapsed: Math.round(elapsed),
        isPlaying: playing,
        dismissable: true,
        hasPrev: true,
        hasNext: true,
        hasClose: true,
        ticker: meta.title,
      })
    } else {
      b.updateElapsed({ elapsed: Math.round(elapsed), isPlaying: playing })
    }
  } catch {
    /* no-op */
  }
}

export async function detachMediaSession() {
  const b = await getBridge()
  if (!b) return
  try {
    await b.destroy()
  } catch {
    /* no-op */
  }
}

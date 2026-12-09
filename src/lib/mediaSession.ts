/**
 * Web MediaSession integration for lock-screen and OS media transport controls.
 */

let lastMeta: MediaMeta | null = null

export const isNative = () => false

export type MediaMeta = {
  title: string
  album: string
  artist: string
  /** Local asset path for artwork. */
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

/** Register the media session and bind its buttons to the engine. */
export async function attachMediaSession(meta: MediaMeta, h: MediaHandlers) {
  handlers = h
  lastMeta = meta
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
}

/**
 * Push the current state, scene metadata, artwork, and playback position to
 * the browser MediaSession.
 */
export async function setPlaying(playing: boolean, elapsed: number, meta?: MediaMeta) {
  const m = meta ?? lastMeta
  if (meta) {
    lastMeta = meta
    updateWebMetadata(meta)
  }
  if (!m) return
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
}

export async function detachMediaSession() {
  lastMeta = null
  try {
    if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
      navigator.mediaSession.metadata = null
      navigator.mediaSession.playbackState = 'none'
    }
  } catch {
    /* no-op */
  }
}

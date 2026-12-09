/**
 * Web-compatible bridge for Qasas media & launch chapter hooks.
 * On the web all native Android plugin calls are safe no-ops, while URL
 * query parameters (`?chapter=...`) still work for deep-linking chapters.
 */

export const requestNotificationPermission = async (): Promise<boolean> => {
  return false
}

export const updateNativeMediaSession = async (_o: {
  title: string
  artist: string
  album: string
  cover: string
  duration: number
  elapsed: number
  playing: boolean
}): Promise<void> => {
  /* handled via Web MediaSession in mediaSession.ts */
}

export const clearNativeMediaSession = async (): Promise<void> => {
  /* no-op on web */
}

export const publishNowPlaying = async (_o: {
  title: string
  scene: string
  image: string
  chapterId: string
  playing: boolean
}): Promise<void> => {
  /* no-op on web */
}

export const clearNowPlaying = async (): Promise<void> => {
  /* no-op on web */
}

export const consumeLaunchChapter = async (): Promise<string | null> => {
  if (typeof window !== 'undefined') {
    const param = new URLSearchParams(window.location.search).get('chapter')
    if (param) return param
  }
  return null
}

import { useSyncExternalStore } from 'react'
import { deleteStateTarget, pushStatePatch } from './dbSync'

type Snapshot = { chapterId: string | null; playing: boolean }
let snap: Snapshot = { chapterId: null, playing: false }
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((listener) => listener())

export const playback = {
  get: () => snap,
  set(patch: Partial<Snapshot>) {
    const next = { ...snap, ...patch }
    if (next.chapterId === snap.chapterId && next.playing === snap.playing) return
    snap = next
    emit()
  },
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => { listeners.delete(listener) }
  },
}

export function usePlayback() {
  return useSyncExternalStore(playback.subscribe, playback.get, playback.get)
}

const KEY = 'qasas.progress.v1'
export type Progress = Record<string, { scene: number; at: number; done?: boolean; elapsed?: number }>
const emptyProgress: Progress = {}
const progressListeners = new Set<() => void>()
let progressSnapshot: Progress = emptyProgress
let lastRaw: string | null | undefined

/** Cache snapshots so cards can subscribe without parsing on every render. */
export function loadProgress(): Progress {
  if (typeof window === 'undefined') return emptyProgress
  try {
    const raw = localStorage.getItem(KEY)
    if (raw !== lastRaw) {
      lastRaw = raw
      const parsed = raw ? JSON.parse(raw) : {}
      progressSnapshot = parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
    }
  } catch {
    // Keep the in-memory copy when storage is unavailable.
  }
  return progressSnapshot
}

function notifyProgress() {
  progressListeners.forEach((listener) => listener())
}

function persistProgress(next: Progress) {
  progressSnapshot = next
  try {
    const raw = JSON.stringify(next)
    localStorage.setItem(KEY, raw)
    lastRaw = raw
  } catch {
    // Playback and progress cards still work for this session.
  }
  notifyProgress()
}

function subscribeProgress(listener: () => void) {
  progressListeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY || event.key === null) {
      loadProgress()
      notifyProgress()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    progressListeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

export function useProgress() {
  return useSyncExternalStore(subscribeProgress, loadProgress, () => emptyProgress)
}

export function saveProgress(chapterId: string, scene: number, done = false, elapsed?: number) {
  const entry = {
    scene,
    at: Date.now(),
    done,
    ...(typeof elapsed === 'number' && Number.isFinite(elapsed) ? { elapsed } : {}),
  }
  persistProgress({ ...loadProgress(), [chapterId]: entry })
  pushStatePatch({ progressItem: { chapterId, ...entry } })
}

export function hydrateProgressFromServer(serverProgress: Progress) {
  if (!serverProgress || typeof serverProgress !== 'object') return
  const local = { ...loadProgress() }
  let changed = false
  for (const [id, saved] of Object.entries(serverProgress)) {
    if (!saved || typeof saved.at !== 'number' || !Number.isInteger(saved.scene)) continue
    if (!local[id] || saved.at > local[id].at) {
      local[id] = saved
      changed = true
    }
  }
  if (changed) persistProgress(local)
}

export function clearProgress() {
  progressSnapshot = {}
  try {
    localStorage.removeItem(KEY)
    lastRaw = null
  } catch {
    // Keep the cleared in-memory state.
  }
  notifyProgress()
  deleteStateTarget('progress')
  emit()
}

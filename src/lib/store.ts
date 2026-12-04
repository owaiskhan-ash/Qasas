import { useSyncExternalStore } from 'react'

/** Tiny global store so playback survives navigation (mini-player needs this). */

type Snapshot = { chapterId: string | null; playing: boolean }

let snap: Snapshot = { chapterId: null, playing: false }
const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((l) => l())
}

export const playback = {
  get: () => snap,
  set(patch: Partial<Snapshot>) {
    // Avoid needless re-renders when nothing actually changed.
    const next = { ...snap, ...patch }
    if (next.chapterId === snap.chapterId && next.playing === snap.playing) return
    snap = next
    emit()
  },
  subscribe(l: () => void) {
    listeners.add(l)
    return () => listeners.delete(l)
  },
}

export function usePlayback() {
  return useSyncExternalStore(playback.subscribe, playback.get, playback.get)
}

const KEY = 'qasas.progress.v1'

export type Progress = Record<string, { scene: number; at: number; done?: boolean; elapsed?: number }>

export function loadProgress(): Progress {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Progress
  } catch {
    return {}
  }
}

export function saveProgress(chapterId: string, scene: number, done = false, elapsed?: number) {
  const all = loadProgress()
  all[chapterId] = {
    scene,
    at: Date.now(),
    done,
    // A long-form chapter is one scene, so the scene number alone would send
    // a reader back to the beginning of a five-minute recording. Keeping the
    // chapter-level playhead lets it resume like a normal multi-scene night.
    ...(typeof elapsed === 'number' && Number.isFinite(elapsed) ? { elapsed } : {}),
  }
  try {
    localStorage.setItem(KEY, JSON.stringify(all))
  } catch {
    /* storage may be unavailable; playback still works */
  }
}

/** Forget every night's place. Kept verses live elsewhere and are untouched. */
export function clearProgress() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* ignore */
  }
}

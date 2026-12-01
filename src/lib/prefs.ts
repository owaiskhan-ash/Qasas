import { useSyncExternalStore } from 'react'

/** Reading preferences: playback speed and script size. Both persist. */

export const SPEEDS = [0.75, 0.9, 1, 1.15] as const
export type Speed = (typeof SPEEDS)[number]

export const SIZES = [0, 1, 2] as const
export type Size = (typeof SIZES)[number]

type Prefs = { speed: Speed; size: Size }

const KEY = 'qasas.prefs.v1'

function load(): Prefs {
  const fallback: Prefs = { speed: 1, size: 1 }
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as Partial<Prefs>
    const speed = SPEEDS.includes(parsed.speed as Speed) ? (parsed.speed as Speed) : 1
    const size = SIZES.includes(parsed.size as Size) ? (parsed.size as Size) : 1
    return { speed, size }
  } catch {
    return fallback
  }
}

let prefs: Prefs = load()
const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((l) => l())
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(prefs))
  } catch {
    /* ignore */
  }
}

export const prefsStore = {
  get: () => prefs,
  subscribe(l: () => void) {
    listeners.add(l)
    return () => listeners.delete(l)
  },
  setSpeed(speed: Speed) {
    if (prefs.speed === speed) return
    prefs = { ...prefs, speed }
    save()
    emit()
  },
  setSize(size: Size) {
    if (prefs.size === size) return
    prefs = { ...prefs, size }
    save()
    emit()
  },
}

export function usePrefs() {
  return useSyncExternalStore(prefsStore.subscribe, prefsStore.get, prefsStore.get)
}

/** Multipliers for the script text, one per size step. */
export const scaleFor = (size: Size) => [0.9, 1, 1.16][size]

import { useSyncExternalStore } from 'react'

/**
 * Sleep timer.
 *
 * Counts down against the wall clock rather than the audio element, so pausing
 * does not silently buy you another thirty minutes. When it reaches zero the
 * player fades out over the last stretch instead of cutting, which matters in a
 * dark room at 2am.
 */

export type SleepMode = { kind: 'off' } | { kind: 'minutes'; total: number; endsAt: number } | { kind: 'night' }

/** How long the fade takes. The timer fires this early so the audio is silent on the mark. */
export const FADE_SECONDS = 20

const KEY = 'qasas.sleep.v1'

type Snapshot = { mode: SleepMode; remaining: number }

let snap: Snapshot = { mode: { kind: 'off' }, remaining: 0 }
const listeners = new Set<() => void>()
let ticker: number | null = null

function emit() {
  listeners.forEach((l) => l())
}

function read() {
  const remaining = snap.mode.kind === 'minutes' ? Math.max(0, (snap.mode.endsAt - Date.now()) / 1000) : 0
  if (remaining === snap.remaining && snap.mode.kind !== 'minutes') return
  snap = { ...snap, remaining }
  emit()
}

function ensureTicker() {
  if (ticker !== null) return
  ticker = window.setInterval(read, 1000)
}

function stopTicker() {
  if (ticker === null) return
  clearInterval(ticker)
  ticker = null
}

export const sleepStore = {
  get: () => snap,
  subscribe(l: () => void) {
    listeners.add(l)
    return () => listeners.delete(l)
  },

  /** Minutes of listening, or 'night' to stop when the current night ends. */
  set(minutes: number | 'night' | 'off') {
    if (minutes === 'off') {
      snap = { mode: { kind: 'off' }, remaining: 0 }
      stopTicker()
      persist()
      emit()
      return
    }
    if (minutes === 'night') {
      snap = { mode: { kind: 'night' }, remaining: 0 }
      stopTicker()
      persist()
      emit()
      return
    }
    // A running timer is extended from now, not stacked onto what is left.
    snap = { mode: { kind: 'minutes', total: minutes, endsAt: Date.now() + minutes * 60_000 }, remaining: minutes * 60 }
    persist()
    ensureTicker()
    emit()
  },

  /** True once the timer is inside its fade window. */
  fading() {
    return snap.mode.kind === 'minutes' && snap.remaining <= FADE_SECONDS && snap.remaining > 0
  },

  /** Volume the player should use right now, 0 to 1. */
  gain() {
    if (snap.mode.kind !== 'minutes') return 1
    if (snap.remaining <= 0) return 0
    if (snap.remaining >= FADE_SECONDS) return 1
    return snap.remaining / FADE_SECONDS
  },

  /** Called by the player once the timer has actually stopped playback. */
  clear() {
    snap = { mode: { kind: 'off' }, remaining: 0 }
    stopTicker()
    persist()
    emit()
  },

  /** Restore a timer that was running when the app was last closed. */
  hydrate() {
    try {
      const raw = localStorage.getItem(KEY)
      if (!raw) return
      const saved = JSON.parse(raw) as SleepMode
      if (saved.kind === 'minutes' && saved.endsAt > Date.now()) {
        snap = { mode: saved, remaining: (saved.endsAt - Date.now()) / 1000 }
        ensureTicker()
        emit()
      } else if (saved.kind === 'night') {
        snap = { mode: saved, remaining: 0 }
        emit()
      }
    } catch {
      /* storage unavailable; the timer simply starts off */
    }
  },
}

function persist() {
  try {
    if (snap.mode.kind === 'off') localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, JSON.stringify(snap.mode))
  } catch {
    /* ignore */
  }
}

export function useSleep() {
  return useSyncExternalStore(sleepStore.subscribe, sleepStore.get, sleepStore.get)
}

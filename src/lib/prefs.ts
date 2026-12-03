import { useSyncExternalStore } from 'react'

/**
 * Preferences: reading speed, script size, and the switches on the settings page.
 *
 * Every value here is read by something that behaves differently because of it.
 * Nothing on the settings screen is decoration.
 */

export const SPEEDS = [0.75, 0.8, 0.9, 1, 1.15] as const
export type Speed = (typeof SPEEDS)[number]

const SIZES = [0, 1, 2] as const
type Size = (typeof SIZES)[number]

/** How much room the quoted lines are given. 0 = off, 1 = subtle, 2 = full. */
export const REVERENCE = [0, 1, 2] as const
export type Reverence = (typeof REVERENCE)[number]

type Prefs = {
  speed: Speed
  size: Size
  /** Automatic subtitles: light the sentence being spoken. */
  highlight: boolean
  /** Slow, unhurried scene changes. Off means an instant cut. */
  crossfade: boolean
  /** Physical tick when a scene changes. */
  haptics: boolean
  /** Roll into the next night when this one ends. */
  autoplay: boolean
  /** Fade rather than cut when the sleep timer runs out. */
  fade: boolean
  /** Subtle warm sanctuary reverb around the narration voice. */
  echo: boolean
  /** Decorrelated stereo room width tuned for earphones. */
  stereo: boolean
  /** Hall reverb, and a little low-end weight, under quoted lines only. */
  reverence: Reverence
  /** Keep the night being read, and the ones after it, on the device. */
  autoDownload: boolean
  /** Hold those downloads until the phone is on Wi-Fi. */
  wifiOnly: boolean
}

const KEY = 'qasas.prefs.v3'
const PREV = 'qasas.prefs.v2'
const LEGACY_SPEED = 'qasas.prefs.v1'
const LEGACY_AUTOPLAY = 'qasas.autoplay'

const fallback: Prefs = {
  speed: 0.8,
  size: 1,
  highlight: true,
  crossfade: true,
  haptics: true,
  autoplay: true,
  fade: true,
  echo: true,
  stereo: true,
  reverence: 1,
  autoDownload: true,
  wifiOnly: false,
}

/**
 * The speed an earlier build saved, as a speed of this one.
 *
 * 0.8 replaced 1 as the speed a reader starts at. A saved 1 is the old default
 * rather than a choice, so it moves to the new one; any other saved speed was
 * picked by hand and is kept. Null when nothing usable was saved.
 */
export function liftSpeed(saved: unknown): Speed | null {
  if (!SPEEDS.includes(saved as Speed)) return null
  return saved === 1 ? fallback.speed : (saved as Speed)
}

/** Everything a saved object carries, except the speed, which is lifted on its own. */
function liftRest(parsed: Partial<Prefs>, out: Prefs) {
  if (SIZES.includes(parsed.size as Size)) out.size = parsed.size as Size
  for (const k of ['highlight', 'crossfade', 'haptics', 'autoplay', 'fade', 'echo', 'stereo', 'autoDownload', 'wifiOnly'] as const) {
    if (typeof parsed[k] === 'boolean') out[k] = parsed[k] as boolean
  }
  if (REVERENCE.includes(parsed.reverence as Reverence)) out.reverence = parsed.reverence as Reverence
}

function load(): Prefs {
  const out: Prefs = { ...fallback }
  try {
    // Lift the speed and size the earlier build stored under another key.
    const legacy = localStorage.getItem(LEGACY_SPEED)
    if (legacy) {
      const parsed = JSON.parse(legacy) as Partial<Prefs>
      const speed = liftSpeed(parsed.speed)
      if (speed !== null) out.speed = speed
      if (SIZES.includes(parsed.size as Size)) out.size = parsed.size as Size
    }
    // The autoplay switch used to live on its own, upside down ('0' meant off).
    const auto = localStorage.getItem(LEGACY_AUTOPLAY)
    if (auto !== null) out.autoplay = auto !== '0'

    const raw = localStorage.getItem(KEY)
    if (raw) {
      // This build's own save: a speed of 1 here was chosen, and stands.
      const parsed = JSON.parse(raw) as Partial<Prefs>
      if (SPEEDS.includes(parsed.speed as Speed)) out.speed = parsed.speed as Speed
      liftRest(parsed, out)
    } else {
      // The build before this one. Its speed of 1 was the default, not a pick.
      const prev = localStorage.getItem(PREV)
      if (prev) {
        const parsed = JSON.parse(prev) as Partial<Prefs>
        const speed = liftSpeed(parsed.speed)
        if (speed !== null) out.speed = speed
        liftRest(parsed, out)
      }
    }
  } catch {
    /* storage unavailable: defaults apply */
  }
  return out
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
  set<K extends keyof Prefs>(key: K, value: Prefs[K]) {
    if (prefs[key] === value) return
    prefs = { ...prefs, [key]: value }
    save()
    emit()
  },
  setSpeed(speed: Speed) {
    this.set('speed', speed)
  },
  setSize(size: Size) {
    this.set('size', size)
  },
  /** Put everything back where it started, but keep the language. */
  reset() {
    prefs = { ...fallback }
    save()
    emit()
  },
}

export function usePrefs() {
  return useSyncExternalStore(prefsStore.subscribe, prefsStore.get, prefsStore.get)
}

/** Multipliers for the script text, one per size step. */
export const scaleFor = (size: Size) => [0.9, 1, 1.16][size]

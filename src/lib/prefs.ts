import { useSyncExternalStore } from 'react'
import { pushStatePatch } from './dbSync'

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

export const SCRIPT_FONTS = ['serif', 'sans'] as const
export type ScriptFont = (typeof SCRIPT_FONTS)[number]

/** How much room the quoted lines are given. 0 = off, 1 = subtle, 2 = full. */
export const REVERENCE = [0, 1, 2] as const
export type Reverence = (typeof REVERENCE)[number]

export const environments = ['rain','waves','desert','fire','forest','thunder','night'] as const
export type Sound = typeof environments[number]
export type Environment = 'off' | Sound
export type ResumeMode = 'exact' | 'sentence' | 'rewind'
export type ChapterGap = 0 | 2 | 5
type Prefs = {
  environment: Environment
  environmentLevel: number
  secondSound: Environment
  secondLevel: number
  adaptive: boolean
  clarity: boolean
  warmth: boolean
  nightVoice: boolean
  ducking: boolean
  chapterGap: ChapterGap
  announce: boolean
  resumeMode: ResumeMode
  dim: boolean
  reflection: boolean
  speed: Speed
  size: Size
  /** Reading typeface for the narration script in the player. */
  scriptFont: ScriptFont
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

const KEY = 'qasas.prefs.v4'
const PREV = 'qasas.prefs.v3'
const OLDER = 'qasas.prefs.v2'
const LEGACY_SPEED = 'qasas.prefs.v1'
const LEGACY_AUTOPLAY = 'qasas.autoplay'

const fallback: Prefs = {
  environment: 'off',
  environmentLevel: 30,
  secondSound: 'off',
  secondLevel: 20,
  adaptive: false,
  clarity: false,
  warmth: false,
  nightVoice: false,
  ducking: true,
  chapterGap: 0,
  announce: false,
  resumeMode: 'sentence',
  dim: false,
  reflection: false,
  speed: 1,
  size: 1,
  scriptFont: 'serif',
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

export function liftSpeed(saved: unknown): Speed | null {
  if (!SPEEDS.includes(saved as Speed)) return null
  return saved === 0.8 ? fallback.speed : (saved as Speed)
}

function liftRest(parsed: Partial<Prefs>, out: Prefs) {
  for (const key of ['environment','secondSound'] as const) {
    const sound = parsed[key]
    if (sound && (sound === 'off' || environments.includes(sound))) out[key] = sound
  }
  if (out.secondSound === out.environment) out.secondSound = 'off'
  for (const key of ['environmentLevel','secondLevel'] as const) {
    const value = parsed[key]
    if (typeof value === 'number' && Number.isFinite(value)) out[key] = Math.min(100, Math.max(0,value))
  }
  const {chapterGap, resumeMode} = parsed
  if (chapterGap === 0 || chapterGap === 2 || chapterGap === 5) out.chapterGap = chapterGap
  if (resumeMode === 'sentence' || resumeMode === 'rewind' || resumeMode === 'exact') out.resumeMode = resumeMode
  if (SIZES.includes(parsed.size as Size)) out.size = parsed.size as Size
  if (SCRIPT_FONTS.includes(parsed.scriptFont as ScriptFont)) out.scriptFont = parsed.scriptFont as ScriptFont
  for (const k of ['clarity','warmth','nightVoice','ducking','adaptive','announce','dim','reflection','highlight', 'crossfade', 'haptics', 'autoplay', 'fade', 'echo', 'stereo', 'autoDownload', 'wifiOnly'] as const) {
    if (typeof parsed[k] === 'boolean') out[k] = parsed[k] as boolean
  }
  if (REVERENCE.includes(parsed.reverence as Reverence)) out.reverence = parsed.reverence as Reverence
}

function load(): Prefs {
  const out: Prefs = { ...fallback }
  try {
    const legacy = localStorage.getItem(LEGACY_SPEED)
    if (legacy) {
      const parsed = JSON.parse(legacy) as Partial<Prefs>
      const speed = liftSpeed(parsed.speed)
      if (speed !== null) out.speed = speed
      if (SIZES.includes(parsed.size as Size)) out.size = parsed.size as Size
    }
    const auto = localStorage.getItem(LEGACY_AUTOPLAY)
    if (auto !== null) out.autoplay = auto !== '0'

    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<Prefs>
      if (SPEEDS.includes(parsed.speed as Speed)) out.speed = parsed.speed as Speed
      liftRest(parsed, out)
    } else {
      const prev = localStorage.getItem(PREV)
      if (prev) {
        const parsed = JSON.parse(prev) as Partial<Prefs>
        const speed = liftSpeed(parsed.speed)
        if (speed !== null) out.speed = speed
        liftRest(parsed, out)
      } else {
        const older = localStorage.getItem(OLDER)
        if (older) {
          const parsed = JSON.parse(older) as Partial<Prefs>
          if (SPEEDS.includes(parsed.speed as Speed)) out.speed = parsed.speed as Speed
          liftRest(parsed, out)
        }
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

const clean = {
  speed: 1, environment: 'off', secondSound: 'off', adaptive: false,
  echo: false, stereo: false, reverence: 0, clarity: false, warmth: false,
  nightVoice: false, ducking: false, dim: false, reflection: false,
} as const
export const presets = {
  Cinema: {...clean, adaptive:true, environmentLevel:28, echo:true, stereo:true, reverence:1, ducking:true},
  Bedtime: {...clean, speed:.9, environment:'rain', environmentLevel:22, warmth:true, nightVoice:true, ducking:true, dim:true},
  'Pure Voice': clean,
  Reflection: {...clean, speed:.9, warmth:true, reflection:true, reverence:1},
  Headphones: {...clean, stereo:true, clarity:true, environment:'night', environmentLevel:17, ducking:true},
} as const
export type Preset = keyof typeof presets

export const prefsStore = {
  patch(values: Partial<Prefs>) {
    prefs = { ...prefs, ...values }
    save()
    pushStatePatch({ prefs })
    emit()
  },
  get: () => prefs,
  subscribe(l: () => void) {
    listeners.add(l)
    return () => listeners.delete(l)
  },
  set<K extends keyof Prefs>(key: K, value: Prefs[K]) {
    if (prefs[key] === value) return
    this.patch({[key]: value})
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
    pushStatePatch({ prefs })
    emit()
  },
  hydrateFromServer(serverPrefs: Partial<Prefs> | null) {
    if (!serverPrefs || typeof serverPrefs !== 'object') return
    try {
      if (localStorage.getItem(KEY)) return
    } catch {
      /* ignore */
    }
    const next: Prefs = { ...prefs }
    if (SPEEDS.includes(serverPrefs.speed as Speed)) next.speed = serverPrefs.speed as Speed
    liftRest(serverPrefs, next)
    prefs = next
    save()
    emit()
  },
}

export function usePrefs() {
  return useSyncExternalStore(prefsStore.subscribe, prefsStore.get, prefsStore.get)
}

/** Multipliers for the script text, one per size step. */
export const scaleFor = (size: Size) => [0.9, 1, 1.16][size]

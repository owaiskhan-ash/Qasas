/**
 * One audio engine for the whole app.
 *
 * Both the mini-player and the full player drive THIS, so they can never
 * play at the same time. It owns a single <audio> element and advances
 * scene-by-scene: each scene is one clip, and the image changes at the
 * exact moment the previous clip ends.
 *
 * A night used to stop at the seam between two scenes, because that seam was
 * a fresh network request. Three things now keep it moving:
 *
 *   - clips are played through the download store, so the next scene is
 *     already in memory rather than fetched at the moment it is needed
 *   - a play() that fails is retried, and a clip that will not load is
 *     stepped over instead of hanging the night
 *   - a watchdog notices audio that has stopped advancing while the player
 *     still says it is playing, and re-points the element
 */

import { attachMediaSession, detachMediaSession, setPlaying } from './mediaSession'
import { downloads } from './downloads'
import { langStore, type Lang } from './lang'
import { publishNowPlaying, clearNowPlaying } from './nativeBridge'
import { prefsStore } from './prefs'
import { sentenceStart } from './resume'
import { mixEnvironment, sceneSound } from './ambience'
import { sanctuary } from './sanctuaryReverb'
import { estimateSpan, speechSpans } from './quotes'
import { findSilences, lineUp } from './silences'
import { sceneTiming } from '../data/seasonTimings'
import { chapterById, chapterNarrationLanguage } from '../data/stories'

type Clip = { file: string; scene: string | number; duration: number; lang?: Lang }
/** A scene as the engine is handed it: enough to find the spoken lines. */
type SceneInput = { id: string; text: string; textHi?: string; image?: string; recited?: { loc: string; text: string }[] }
/**
 * Where a spoken line sits in a clip, in seconds.
 *
 * `exact` means the start was lined up with a real silence in the audio, so
 * the beat before it can be held without cutting into a word. `tail` means
 * the same of the end, for the beat after it.
 */
type Mark = {
  start: number
  end: number
  /** The start is lined up with a real silence, so a beat may be held before it. */
  exact: boolean
  /** A clear pause follows the line, so a beat may be held after it too. */
  tail: boolean
  /** True when the span comes from full-track clause alignment against the audio. */
  aligned?: boolean
  /** The beat before the line has been held, or passed over. */
  held: boolean
  /** The beat after the line has been held, or passed over. */
  rested: boolean
  lead: number
}
export type Snapshot = {
  bridging?: boolean
  resume?: { at: number; from: number; to: number }
  chapterId: string | null
  sceneIndex: number
  playing: boolean
  elapsed: number
  duration: number
  ready: boolean
  /**
   * Has this night been touched at all? Distinguishes "opened for the first
   * time" from "you went back to the shelf and came back in", which matters
   * because only the first should move the playhead.
   */
  started: boolean
  progress: number
  /** Start time of every scene in the current chapter, in seconds. */
  offsets: number[]
}

type Listener = () => void

const initial: Snapshot = {
  chapterId: null,
  sceneIndex: 0,
  playing: false,
  elapsed: 0,
  duration: 0,
  ready: false,
  started: false,
  progress: 0,
  offsets: [],
}

/** How long a cue waits on the download store before streaming the clip itself. */
const RESOLVE_TIMEOUT_MS = 4000
/** Seconds without the playhead moving before the watchdog acts. */
const STALL_TICKS = 4
/** Seconds the element may sit paused while the engine thinks it is playing. */
const PAUSED_TICKS = 3
/** Times one clip may be recovered before the night steps over it. */
const MAX_RECOVERIES = 3
/** A play() that has not settled by now is waiting on data that is not coming. */
const START_TIMEOUT_MS = 8000
/** Progress, in seconds, that proves a clip has recovered. */
const HEALTHY_SECONDS = 5
/** The beat held before a spoken line, in milliseconds. */
const HOLD_MS = 300
/** How often the playhead is watched for the next hold, in milliseconds. */
const HOLD_POLL_MS = 20

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms))

/** Resolve a promise, or fall back if it is taking too long. Never rejects. */
function settleWithin<T>(p: Promise<T>, ms: number, fallback: T): Promise<T> {
  return new Promise((resolve) => {
    let settled = false
    const done = (v: T) => {
      if (settled) return
      settled = true
      window.clearTimeout(timer)
      resolve(v)
    }
    const timer = window.setTimeout(() => done(fallback), ms)
    p.then(done, () => done(fallback))
  })
}

function offline() {
  try {
    return typeof navigator !== 'undefined' && navigator.onLine === false
  } catch {
    return false
  }
}

class AudioEngine {
  private el: HTMLAudioElement | null = null
  private clips: Clip[] = []
  private offsets: number[] = []
  private clipsByChapter: Record<string, Clip[]> = {}
  private manifestLoaded: Promise<void> | null = null
  private chapterMeta: { id: string; title: string; album: string } | null = null
  private loadedLang: Lang = 'en'
  /** Increments on every load(); a stale load compares and bails. */
  private loadTicket = 0
  /**
   * Set by a language switch so load() can hold the reader's place.
   *
   * `offset` is seconds into the scene, not just the scene number. Keeping only
   * the scene meant a switch (or anything else that reloaded the track) put the
   * reader back at the start of the section they were in, losing however far
   * into it they had got.
   */
  private resumeAfterLoad: { scene: number; offset: number; ratio?: number; playing: boolean } | null = null
  private scenesCache: SceneInput[] = []
  /** The scene texts, for the notification and the widget. Indexed by scene. */
  private sceneTexts: string[] = []
  /** The spoken lines in each scene, in clip seconds. Indexed by scene. */
  private marks: Mark[][] = []
  /** Which clips have been lined up with their real silences. Indexed by scene. */
  private lined: boolean[] = []
  /** A hold is in progress: the element is paused for a beat around a line. */
  private holding = false
  /** Watches the playhead for the next hold. Runs only while one is pending. */
  private holdTicker: number | null = null
  private sessionBound = false
  private gapTimer: number | null = null
  private snap: Snapshot = initial
  private listeners = new Set<Listener>()
  private rate = 1
  private gain = 1
  private audioFxWired = false

  /** Increments on every cue(); a cue that resolves late compares and bails. */
  private cueTicket = 0
  /** The clip the element is pointed at, and the URL it was given. */
  private loadedPath: string | null = null
  private loadedUrl: string | null = null
  /** True while a cue is still resolving its URL, so nothing else touches the element. */
  private loading = false
  /** True while play() is being attempted and retried. */
  private starting = false
  private startingAt = 0
  /** Set by play() while a cue is in flight: start playing the moment it lands. */
  private wantPlaying = false
  /** The element could not load what it was pointed at. The next cue re-points it. */
  private errored = false
  /** Has metadata arrived for the current src? A seek before that has to wait. */
  private metaReady = false
  /** The offset cue() could not apply yet, held until the clip is ready. */
  private pendingOffset = 0
  /** Consecutive failures to start the current clip. */
  private retries = 0
  /** Watchdog: the playhead position at the last check, and how long it has been still. */
  private watchdog: number | null = null
  private lastTime = -1
  private lastPath: string | null = null
  private stallTicks = 0
  private recoveries = 0
  /** Where the night was when a clip last had to be recovered. */
  private recoveryAt = -1
  /** Playback was stopped by the network, not by the reader: resume when it returns. */
  private resumeWhenOnline = false

  private pausedAt = 0
  private transition?: AbortController
  private bridgeTimer?: ReturnType<typeof setTimeout>

  beginBridge() {
    this.cancelBridge()
    const controller = new AbortController()
    this.transition = controller
    this.bridgeTimer = setTimeout(() => this.cancelBridge(), 18000)
    this.set({ bridging: true })
    return controller.signal
  }

  cancelBridge() {
    clearTimeout(this.bridgeTimer)
    this.transition?.abort()
    this.transition = undefined
    if (this.snap.bridging) this.set({bridging:false})
  }

  markResume(at: number) { this.pausedAt = at }

  private restorePosition() {
    const at = this.pausedAt
    this.pausedAt = 0
    const { chapterId, elapsed: from, sceneIndex: i, duration } = this.snap
    if (!at || Date.now() - at < 60000 || !chapterId || from <= 0 || from >= duration) return
    const mode = prefsStore.get().resumeMode
    let to = from
    if (mode === 'rewind') to = Math.max(0, from - 5)
    if (mode === 'sentence') {
      const base = this.offsets[i] ?? 0
      const timings = sceneTiming(chapterId, this.clips[i]?.lang ?? this.loadedLang)?.scenes?.[i]?.sentences
      to = base + sentenceStart(this.sceneTexts[i] ?? '', from - base, this.clips[i].duration, timings)
    }
    if (to < from) this.seekTo(to)
    this.set({resume:{from, to, at:Date.now()}})
  }

  private syncEnvironment() {
    const p = prefsStore.get()
    const scene = this.scenesCache[this.snap.sceneIndex]
    const first = p.adaptive ? sceneSound(scene?.text ?? '') : p.environment
    mixEnvironment(sanctuary.context, [
      [first, this.gain * p.environmentLevel / 100],
      [p.secondSound, this.gain * p.secondLevel / 100],
    ], this.snap.playing || !!this.snap.bridging, p.ducking ? sanctuary.analyser : undefined)
  }

  private syncFx() {
    this.syncEnvironment()
    const p = prefsStore.get()
    if (!p.autoplay) this.cancelBridge()
    sanctuary.voice(p.clarity, p.warmth, p.nightVoice)
    sanctuary.apply(p.echo, p.stereo, p.reverence)
  }

  /**
   * Open the hall while the playhead is inside a spoken line, and close it
   * otherwise. Safe to call as often as the element reports its time.
   */
  private syncQuote() {
    const el = this.el
    if (!el || this.loading || !this.metaReady) return
    const marks = this.marks[this.snap.sceneIndex]
    const t = el.currentTime || 0
    // hallGain is a pre-convolver send, so aligned/exact quote edges only need
    // a tiny cushion inside the surrounding pause (preventing narration before
    // or after the quote from entering the hall). Unaligned short-clip fallback
    // estimates keep a wider cushion.
    sanctuary.setQuote(
      !!marks?.some((m) => {
        const pre = m.exact ? 0.08 : m.aligned ? 0.14 : 0.55
        const post = m.tail ? 0.06 : m.aligned ? 0.14 : 0.45
        return t >= m.start - pre && t <= m.end + post
      }),
    )
  }

  /**
   * Line the spoken lines of a clip up with its real silences.
   *
   * The text says where a line is; the audio says where the voice actually
   * stops. Decoding the clip once, off the main thread, turns the estimate
   * into a position that can be trusted with a pause. A failure is harmless:
   * the estimate stands and no beat is held.
   */
  private async analyse(index: number) {
    const clip = this.clips[index]
    const marks = this.marks[index]
    if (!clip?.file || !marks?.length || this.lined[index]) return
    const ticket = this.loadTicket
    const path = this.fileFor(clip)
    try {
      const url = downloads.readyUrl(path) ?? (this.loadedPath === path && this.loadedUrl ? this.loadedUrl : path)
      const res = await fetch(url)
      if (!res.ok) return
      const bytes = await res.arrayBuffer()
      const decoded = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(bytes)
      const silences = findSilences(decoded.getChannelData(0), decoded.sampleRate)
      if (ticket !== this.loadTicket) return
      for (const m of marks) {
        const real = lineUp(silences, m.start, m.end)
        m.end = real.end
        m.tail = real.tail
        // Only a start backed by a real pause may be cut at.
        if (real.start !== null) {
          m.start = real.start
          m.lead = real.lead
          m.exact = true
        }
      }
      this.lined[index] = true
    } catch {
      /* the estimate stands */
    }
    if (ticket === this.loadTicket) this.armHolds()
  }

  private hasActiveMarks() {
    return (this.marks[this.snap.sceneIndex]?.length ?? 0) > 0
  }

  private armHolds() {
    if (this.holdTicker !== null || !this.snap.playing || !this.hasActiveMarks()) return
    if (typeof window === 'undefined' || typeof window.setInterval !== 'function') return
    this.holdTicker = window.setInterval(() => this.pulse(), HOLD_POLL_MS)
  }

  private disarmHolds() {
    if (this.holdTicker === null) return
    clearInterval(this.holdTicker)
    this.holdTicker = null
  }

  /** Watch the playhead for quote hall transitions and the next beat to hold. */
  private pulse() {
    const el = this.el
    if (!el || this.holding || !this.snap.playing || this.loading || this.gapTimer !== null || !this.metaReady) return
    const marks = this.marks[this.snap.sceneIndex]
    if (!marks?.length) {
      this.disarmHolds()
      return
    }
    const t = el.currentTime || 0
    // The element reports its time only ~4 times a second; polling at 20 ms
    // keeps the hall send locked accurately to every quote start and end.
    this.syncQuote()
    for (const m of marks) {
      if (m.exact && !m.held) {
        if (t > m.start - 0.015) {
          // Already at or inside the first syllable; skip the hold so we never
          // pause mid-word after a seek or timer hiccup.
          m.held = true
        } else if (t >= m.start - m.lead) {
          m.held = true
          void this.hold()
          return
        } else {
          continue
        }
      }
      if (!m.tail || m.rested) continue
      if (t > m.end + 0.06) {
        // Past the safe trailing-silence window; do not cut into narration.
        m.rested = true
        continue
      }
      if (t >= m.end) {
        m.rested = true
        void this.hold()
        return
      }
    }
    // Stop polling once the playhead is well past the final quote in this scene.
    const last = marks[marks.length - 1]
    if (t > last.end + 0.6) this.disarmHolds()
  }

  /** Hold the voice for a beat: just before a spoken line begins, or just after it ends. */
  private async hold() {
    const el = this.el
    if (!el) return
    const ticket = this.cueTicket
    this.holding = true
    sanctuary.hush(true)
    await wait(14)
    if (!this.holding || ticket !== this.cueTicket) {
      sanctuary.hush(false)
      return
    }
    el.pause()
    await wait(prefsStore.get().reflection ? 900 : HOLD_MS)
    if (!this.holding || ticket !== this.cueTicket) {
      sanctuary.hush(false)
      return
    }
    this.holding = false
    sanctuary.hush(false)
    try {
      await el.play()
    } catch {
      /* the reader paused, or the element refused: the watchdog takes over */
    }
    this.syncQuote()
  }

  /** Drop a hold in progress, because the reader or the engine moved on. */
  private cancelHold() {
    if (!this.holding) return
    this.holding = false
    sanctuary.hush(false)
  }

  private ensureFx() {
    if (this.audioFxWired) return
    this.audioFxWired = true
    this.syncFx()
    prefsStore.subscribe(() => this.syncFx())
  }

  /* ── store plumbing ── */

  subscribe = (l: Listener) => {
    this.listeners.add(l)
    return () => this.listeners.delete(l)
  }

  getSnapshot = () => this.snap

  private set(patch: Partial<Snapshot>) {
    const next = { ...this.snap, ...patch }
    const keys = Object.keys(patch) as (keyof Snapshot)[]
    if (keys.every((k) => next[k] === this.snap[k])) return
    // progress is derived; recompute so consumers always see a consistent value
    next.progress = next.duration > 0 ? Math.min(1, next.elapsed / next.duration) : 0
    const changed = next.playing !== this.snap.playing || next.bridging !== this.snap.bridging ||
      (next.sceneIndex !== this.snap.sceneIndex && prefsStore.get().adaptive)
    this.snap = next
    if (changed) this.syncEnvironment()
    this.listeners.forEach((l) => l())
  }

  /* ── setup ── */

  private ensureElement() {
    if (this.el) return this.el
    const el = new Audio()
    el.preload = 'auto'

    el.addEventListener('timeupdate', () => {
      if (!this.metaReady && this.pendingOffset > 0) return
      const i = this.snap.sceneIndex
      const base = this.offsets[i] ?? 0
      this.set({ elapsed: base + (el.currentTime || 0) })
      if (this.snap.playing) this.syncQuote()
      // Five seconds of real progress means the clip is healthy again. The
      // counters are not cleared merely because the element reported that it
      // started: a clip that plays for a moment and jams again must still be
      // stepped over after a few tries, not retried for ever.
      if (this.snap.elapsed - this.recoveryAt > HEALTHY_SECONDS) {
        this.retries = 0
        this.recoveries = 0
      }
    })
    el.addEventListener('loadedmetadata', () => {
      this.metaReady = true
      this.errored = false
      // Apply a seek that arrived before the element could accept it.
      if (this.pendingOffset > 0) {
        const offset = Math.min(this.pendingOffset, Math.max(0, (el.duration || this.pendingOffset) - 0.25))
        this.pendingOffset = 0
        try {
          el.currentTime = offset
        } catch {
          /* the element refused; it will simply start at the top */
        }
      }
      const i = this.snap.sceneIndex
      const base = this.offsets[i] ?? 0
      this.set({ elapsed: base + (el.currentTime || 0) })
      if (this.snap.playing) this.syncQuote()
    })
    el.addEventListener('seeked', () => {
      if (!this.metaReady) return
      const i = this.snap.sceneIndex
      const base = this.offsets[i] ?? 0
      this.set({ elapsed: base + (el.currentTime || 0) })
      if (this.snap.playing) this.syncQuote()
    })
    el.addEventListener('ended', () => {
      // A clip we have already moved off can still have an ended queued. Only
      // the element actually sitting at the end of its clip may advance.
      if (el.ended === false) return
      this.advance()
    })
    // Nothing listened for this before, so a clip that failed to load left the
    // player saying it was playing over silence, for good.
    el.addEventListener('error', () => this.onError())
    el.addEventListener('playing', () => {
      this.stallTicks = 0
      this.lastTime = -1
    })

    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('online', () => {
        if (!this.resumeWhenOnline) return
        this.resumeWhenOnline = false
        void this.play()
      })
      if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
        // Coming back from the background, check at once rather than waiting
        // for the next tick: a suspended audio context stalls the element.
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState !== 'visible' || !this.snap.playing) return
          void sanctuary.resume(true)
          this.tick()
        })
      }
    }

    el.playbackRate = this.rate
    this.el = el
    return el
  }

  private async ensureManifest() {
    if (this.manifestLoaded) return this.manifestLoaded
    this.manifestLoaded = (async () => {
      try {
        const res = await fetch('audio/manifest.json')
        const json = res.ok ? await res.json() : {}
        const out: Record<string, Clip[]> = {}
        for (const [chapter, clips] of Object.entries(json as Record<string, Clip[]>)) {
          out[chapter] = clips
        }
        this.clipsByChapter = out
      } catch {
        this.clipsByChapter = {}
      }
    })()
    return this.manifestLoaded
  }

  /* ── public API ── */

  /**
   * Read the clip list without opening a night.
   *
   * The download store plans from it, so a page that offers to save nights can
   * do so before anything has been played.
   */
  async prepare() {
    await this.ensureManifest()
    await downloads.useManifest(this.clipsByChapter)
  }

  /** Load a chapter and prepare its clips. Safe to call repeatedly. */
  async load(
    chapterId: string,
    scenes: SceneInput[],
    meta?: { title: string; album: string; cover?: string },
  ) {
    const lang = chapterNarrationLanguage(chapterById(chapterId), langStore.get())
    if (this.snap.chapterId === chapterId && this.snap.ready && lang === this.loadedLang) return
    this.stopGap()
    this.cancelCue()
    this.cancelHold()
    this.disarmHolds()
    this.stopWatchdog()
    this.resumeWhenOnline = false
    sanctuary.setQuote(false)
    this.el?.pause()
    this.ensureElement()
    // Two loads can overlap: the player and the mini player both mount, and a
    // language switch starts another. The one that started last must win, so
    // an earlier load that finishes late can tell it has been superseded and
    // not overwrite the state with the wrong chapter.
    const ticket = ++this.loadTicket
    this.pausedAt = 0
    this.set({ chapterId, resume: undefined, ready: false, playing: false, started: false, sceneIndex: 0, elapsed: 0, duration: 0 })

    await this.ensureManifest()
    if (ticket !== this.loadTicket) return

    this.scenesCache = scenes
    this.loadedLang = chapterNarrationLanguage(chapterById(chapterId), langStore.get())
    const rawFound = (this.clipsByChapter[`${this.loadedLang}/${chapterId}`] ??
      this.clipsByChapter[chapterId] ??
      []) as Clip[]
    const hasLangAudio = rawFound.some((c) => !!c.file && (c.duration ?? 0) > 0)
    // Chapters without a Hinglish track yet fall back cleanly to English audio + text
    // instead of playing silence or mismatching text and narration.
    const trackLang: Lang = !hasLangAudio && this.loadedLang === 'hi' ? 'en' : this.loadedLang
    const found = trackLang === this.loadedLang ? rawFound : ((this.clipsByChapter[`en/${chapterId}`] ?? []) as Clip[])
    this.sceneTexts = scenes.map((s) =>
      trackLang === 'hi' && s.textHi ? s.textHi : s.text,
    )
    // Index by the manifest's own scene number, not array position, so a
    // missing clip can never make a picture play against the wrong narration.
    const byScene = new Map<number, Clip>(found.map((c) => [Number(c.scene), c]))
    this.clips = scenes.map((s, i) => {
      const meta = byScene.get(i)
      const hasAudio = !!meta?.file && (meta.duration ?? 0) > 0
      return {
        file: hasAudio ? meta!.file : '',
        scene: s.id,
        lang: trackLang,
        // Real durations come from music-metadata; a scene with no audio is
        // held for a reading-time estimate instead.
        duration: hasAudio ? meta!.duration : Math.max(3, s.text.split(/\s+/).length / 2.5),
      }
    })
    // Each scene may have timings precomputed from the audio. Chapters
    // without them fall back to speech-weighted estimates and silence analysis.
    const aligned = sceneTiming(chapterId, trackLang)
    const linesPerScene = this.sceneTexts.map((t, i) =>
      speechSpans(t, (scenes[i].recited ?? []).map((r) => r.text)),
    )
    this.marks = this.sceneTexts.map((t, i) => {
      const pre = aligned?.scenes?.[i]
      const lines = linesPerScene[i]
      // Only trust precomputed timings that still match this scene's text.
      if (pre && pre.quotes.length === lines.length) {
        return pre.quotes.map((q) => ({
          start: q.start,
          end: q.end,
          exact: q.exact,
          tail: q.tail,
          aligned: true,
          held: false,
          rested: false,
          lead: q.lead,
        }))
      }
      const dur = this.clips[i]?.duration ?? 0
      return lines.map((span) => {
        const [start, end] = estimateSpan(t, span, dur)
        return { start, end, exact: false, tail: false, held: false, rested: false, lead: 0.05 }
      })
    })
    this.lined = linesPerScene.map((lines, i) => {
      const pre = aligned?.scenes?.[i]
      return !!pre && pre.quotes.length === lines.length
    })

    this.offsets = []
    let acc = 0
    for (const c of this.clips) {
      this.offsets.push(acc)
      acc += c.duration
    }

    // A language switch must not jump the reader back to scene one. usePlayer
    // fires two effects on a language change: one calls load() with `lang` in
    // its deps, the other calls reloadForLanguage() which remembers the scene.
    // Without this, the first of those reset the index to 0 before the second
    // could restore it, so switching language mid-night restarted the night.
    const resume = this.resumeAfterLoad
    this.resumeAfterLoad = null
    const startScene = resume ? Math.max(0, Math.min(resume.scene, this.clips.length - 1)) : 0
    // Resume proportionally inside the scene: the other language's reading of
    // a single-scene narration can differ by 30+ seconds.
    const sceneLen = this.clips[startScene]?.duration ?? 0
    const rawOffset = resume
      ? typeof resume.ratio === 'number' && sceneLen > 0
        ? resume.ratio * sceneLen
        : resume.offset
      : 0
    const offset = resume ? Math.max(0, Math.min(rawOffset, Math.max(0, sceneLen - 0.5))) : 0
    this.set({
      duration: acc,
      ready: true,
      sceneIndex: startScene,
      elapsed: (this.offsets[startScene] ?? 0) + offset,
      offsets: [...this.offsets],
    })

    // Hand control to the platform media session so audio survives a locked
    // screen (Android suspends the WebView otherwise).
    if (meta) {
      this.chapterMeta = { id: chapterId, title: meta.title, album: meta.album }
      if (!this.sessionBound) {
        this.sessionBound = true
        this.bindSession(meta.cover)
      }
    }
    // The notification and the widget both start on the scene we just opened.
    this.publish(false)

    // Keep this night, and the ones after it, on the device so the next scene
    // and the next night start from memory instead of from the network. The
    // store first reads what is already here, so a cold start does not fetch
    // files the device already holds.
    await downloads.useManifest(this.clipsByChapter)
    if (ticket !== this.loadTicket) return
    downloads.focus(chapterId, trackLang, startScene, this.loadedPath)
  }

  /** Reading speed. Applies to the current clip and every clip after it. */
  setRate(rate: number) {
    this.rate = rate
    if (this.el) this.el.playbackRate = rate
  }

  /** 0 to 1. Used by the sleep timer's fade, not by a volume slider. */
  setGain(gain: number) {
    if (this.gain === gain) return
    this.gain = Math.max(0, Math.min(1, gain))
    if (this.el) this.el.volume = this.gain
    this.syncEnvironment()
  }

  async play() {
    if (!this.clips.length || !this.snap.ready) return
    this.restorePosition()
    this.stopGap()
    this.resumeWhenOnline = false
    this.set({ playing: true })
    this.publish(true)
    const el = this.ensureElement()
    this.ensureFx()
    sanctuary.ensure(el)
    this.cancelBridge()
    this.syncFx()
    void sanctuary.resume(true)
    this.startWatchdog()
    const i = this.snap.sceneIndex
    const clip = this.clips[i]
    if (!clip?.file) {
      // No audio yet for this scene; hold it for its estimated length.
      this.startGap(i, clip?.duration ?? 4)
      return
    }
    // Where inside this clip the playhead should be. Without this the element
    // kept whatever it was last pointed at: pausing, tapping a later scene,
    // then pressing play resumed the OLD clip, so the picture and the section
    // header disagreed with what was being narrated.
    const offset = Math.max(0, this.snap.elapsed - (this.offsets[i] ?? 0))
    if (this.loading) {
      // A cue is already on its way for this clip; let it start the audio.
      this.wantPlaying = true
      return
    }
    await this.start(i, offset, true)
  }

  pause() {
    this.cancelBridge()
    if (this.snap.playing) this.pausedAt = Date.now()
    this.stopGap()
    // A cue still resolving must not start audio after the reader has paused.
    this.cancelCue()
    this.cancelHold()
    this.disarmHolds()
    this.stopWatchdog()
    this.el?.pause()
    // Let the hall ring out instead of holding its send open on a paused voice.
    sanctuary.setQuote(false)
    void sanctuary.resume(false)
    this.set({ playing: false })
    this.publish(false)
  }

  toggle() {
    if (this.snap.playing || this.snap.bridging) this.pause()
    else void this.play()
  }

  /** Called when the app is torn down. */
  release() {
    this.pause()
    void detachMediaSession()
    // Nothing is playing any more, so the widget should not claim otherwise.
    void clearNowPlaying()
  }

  seek(fraction: number) {
    if (!this.clips.length) return
    // A zero-width scrub target divides by zero and would put NaN into the
    // playhead, which then propagates into elapsed and progress.
    if (!Number.isFinite(fraction)) return
    this.pausedAt = 0
    if (this.snap.progress >= .999) this.cancelBridge()
    const target = Math.max(0, Math.min(1, fraction)) * this.snap.duration
    let i = this.offsets.length - 1
    while (i > 0 && this.offsets[i] > target) i--

    const wasPlaying = this.snap.playing
    this.stopGap()
    this.cancelHold()
    // The new position is not known until the element reports it again.
    sanctuary.setQuote(false)
    this.set({ sceneIndex: i, elapsed: target, started: true, resume: undefined })
    this.publish(wasPlaying)

    void this.start(i, target - (this.offsets[i] ?? 0), wasPlaying)
  }

  /** Move by seconds, crossing scene boundaries if needed. */
  skip(seconds: number) {
    if (!this.snap.duration) return
    const target = Math.max(0, Math.min(this.snap.duration - 0.25, this.snap.elapsed + seconds))
    this.seek(target / this.snap.duration)
  }

  /** Jump to an absolute position. Used to resume a night where it was left. */
  seekTo(seconds: number) {
    if (!this.snap.duration) return
    this.seek(Math.max(0, Math.min(this.snap.duration, seconds)) / this.snap.duration)
  }

  /**
   * Put the playhead on a scene without starting it.
   *
   * Only for a night that is being opened cold. A remount used to call this
   * while the night was already playing, which rewound the audio to the last
   * saved scene: the reader pressed back, and the night restarted from where
   * they had been ten minutes earlier.
   */
  cueScene(index: number) {
    if (!this.clips.length || this.snap.playing || this.snap.started) return
    const i = Math.max(0, Math.min(this.clips.length - 1, index))
    this.seek((this.offsets[i] ?? 0) / (this.snap.duration || 1))
  }

  jumpToScene(index: number) {
    if (!this.clips.length) return
    const i = Math.max(0, Math.min(this.clips.length - 1, index))
    this.seek((this.offsets[i] ?? 0) / (this.snap.duration || 1))
  }

  private bindSession(cover?: string) {
    void attachMediaSession(
      {
        title: this.chapterMeta?.title ?? 'Qasas',
        album: this.chapterMeta?.album ?? '',
        artist: 'Qasas',
        cover,
        duration: this.snap.duration,
      },
      {
        onPlay: () => void this.play(),
        // Pausing the media element is a consequence of pause(), not a request
        // for it. Calling pause() from here stopped gaps and re-entered the
        // event, so a single pause or a track swap restarted the audio.
        onPause: () => {
          this.cancelBridge()
          if (this.snap.playing) this.pausedAt = Date.now()
          this.stopGap()
          this.cancelCue()
          this.stopWatchdog()
          this.el?.pause()
          this.set({ playing: false })
          this.publish(false)
        },
        onNext: () => this.jumpToScene(this.snap.sceneIndex + 1),
        onPrev: () => this.jumpToScene(this.snap.sceneIndex - 1),
        onSeek: (sec) => this.seek(this.snap.duration ? sec / this.snap.duration : 0),
      },
    )
  }

  /**
   * Tell the notification and the home-screen widget what is playing now.
   *
   * Both read from the engine's own state, so they cannot drift: the title is
   * the story, the second line is the scene being read, and the artwork is
   * that scene's image. Called on load, on every scene change and whenever
   * play/pause flips.
   */
  private publish(playing = this.snap.playing) {
    const scenes = this.scenesCache
    const i = this.snap.sceneIndex
    const scene = scenes[i]
    if (!scene) return
    const story = this.chapterMeta?.title ?? 'Qasas'
    const line = (this.sceneTexts[i] ?? '').replace(/\s+/g, ' ').trim()
    // The widget has two short lines, so the scene text is clipped here rather
    // than left to ellipsize unpredictably across launchers.
    const short = line.length > 120 ? `${line.slice(0, 117).trimEnd()}\u2026` : line
    void publishNowPlaying({
      title: story,
      scene: short,
      image: scene.image ?? '',
      chapterId: this.snap.chapterId ?? '',
      playing,
    })
    // The notification's own second line, and its artwork, come from create().
    void setPlaying(playing, this.snap.elapsed, {
      title: story,
      album: this.chapterMeta?.album ?? '',
      artist: short || 'Qasas',
      cover: scene.image ? `assets/scenes/${scene.image}` : undefined,
      duration: this.snap.duration,
    })
  }

  private fileFor(clip: Clip) {
    return `audio/${clip.lang ?? this.loadedLang}/${clip.file}`
  }

  /** Is the element streaming from the network, rather than reading the store? */
  private streaming() {
    return this.loadedPath !== null && this.loadedUrl === this.loadedPath
  }

  /** Abandon whatever cue is resolving. The element is left as it is. */
  private cancelCue() {
    this.cueTicket++
    this.loading = false
    this.wantPlaying = false
  }

  /**
   * Point the element at a clip and, if asked, start it.
   *
   * The URL comes from the download store, so a clip already on the device is
   * read from memory and a clip still arriving is waited for briefly rather
   * than fetched twice. Every caller takes a ticket: cues overlap (a scene tap
   * during a scene change, play pressed while a seek resolves) and the one
   * that started last must win.
   */
  private async start(index: number, offset: number, wantPlaying: boolean, force = false) {
    const clip = this.clips[index]
    if (!clip?.file) {
      if (wantPlaying) this.startGap(index, clip?.duration ?? 4)
      return
    }
    const path = this.fileFor(clip)
    const el = this.ensureElement()
    const ticket = ++this.cueTicket
    this.loading = true
    this.wantPlaying = wantPlaying
    this.stallTicks = 0

    // The common case by far: the clip is already in memory, so the element is
    // pointed at it in this same tick and play() stays inside the tap.
    let url = downloads.readyUrl(path)
    if (!url) {
      try {
        url = await settleWithin(downloads.urlFor(path), RESOLVE_TIMEOUT_MS, path)
      } catch {
        url = path
      }
    }
    if (ticket !== this.cueTicket) return

    if (!force && !this.errored && this.loadedPath === path) {
      // Same clip. Leave the element alone and only move the playhead, so
      // resuming or scrubbing inside a scene does not reload it.
      const drift = Math.abs((el.currentTime || 0) - offset)
      if (drift > 0.75 || !this.metaReady) {
        this.pendingOffset = offset
        if (this.metaReady) {
          try {
            el.currentTime = offset
            this.pendingOffset = 0
          } catch {
            /* applied on loadedmetadata instead */
          }
        }
      } else {
        this.pendingOffset = 0
      }
    } else {
      if (this.loadedPath && this.loadedPath !== path) downloads.unpin(this.loadedPath)
      downloads.pin(path)
      this.loadedPath = path
      this.loadedUrl = url
      this.metaReady = false
      this.errored = false
      // Seek after the metadata arrives, not before.
      //
      // Assigning src resets currentTime and the element will not accept a new
      // one until it knows the duration, so setting it straight away was
      // silently dropped and every mid-scene seek played from the top of the
      // clip. Scrubbing to 0:25 of a scene played 0:00 of it, and so did
      // resuming, because both go through here.
      // Overwrite any offset a previous cue was still holding. A seek that has
      // not been applied yet belongs to the clip it was meant for; carrying it
      // into the next clip put the playhead at the wrong place in the new one.
      this.pendingOffset = Math.max(0, offset)
      el.src = url
      if (this.pendingOffset === 0) el.currentTime = 0
    }
    el.playbackRate = this.rate
    el.volume = this.gain
    this.loading = false

    // A fresh pass over this clip's spoken lines: every beat that is still
    // ahead of the playhead may be held again, and the lines are lined up
    // with the clip's real silences.
    for (const m of this.marks[index] ?? []) {
      m.held = offset >= m.start - m.lead
      m.rested = offset >= m.end
    }
    this.armHolds()
    void this.analyse(index)

    // Have the next clip's bytes ready as a blob URL, so the scene change is a
    // memory read. This is what removes the gap between two scenes.
    const after = this.clips[index + 1]
    if (after?.file) downloads.warm(this.fileFor(after))

    if (this.wantPlaying) await this.attemptPlay(ticket)
  }

  /**
   * Start the element, and keep trying if it refuses.
   *
   * A rejected play() used to end the night: the scene changed, the next clip
   * did not start, and the reader was left with a paused player. A refusal
   * that is really a newer cue, or the reader pausing, is not a failure and is
   * left to whoever superseded this call.
   */
  private async attemptPlay(ticket: number) {
    const el = this.el
    if (!el) return
    this.starting = true
    this.startingAt = Date.now()
    try {
      for (let attempt = 0; attempt < 4; attempt++) {
        if (ticket !== this.cueTicket || !this.wantPlaying) return
        try {
          el.playbackRate = this.rate
          el.volume = this.gain
          void sanctuary.resume(true)
          await el.play()
          if (ticket !== this.cueTicket) return
          if (!this.snap.started) this.set({ started: true })
          this.startWatchdog()
          this.armHolds()
          return
        } catch {
          if (ticket !== this.cueTicket || !this.wantPlaying) return
          if (offline()) {
            this.stopForNetwork()
            return
          }
          await wait(250 * (attempt + 1))
          if (ticket !== this.cueTicket || !this.wantPlaying) return
          // An element that refused once can be left wedged. Point it at the
          // clip again, from where the playhead should be, and try once more.
          if (attempt >= 1) {
            const i = this.snap.sceneIndex
            const clip = this.clips[i]
            if (clip?.file) {
              this.errored = true
              this.starting = false
              await this.start(i, Math.max(0, this.snap.elapsed - (this.offsets[i] ?? 0)), true)
              return
            }
          }
        }
      }
      // Nothing would start it. Do not leave the reader looking at a play
      // button that claims to be playing.
      this.giveUp()
    } finally {
      // A superseded attempt must not clear the flag the newer one owns.
      if (ticket === this.cueTicket) this.starting = false
    }
  }

  /** The element could not load the clip it was pointed at. */
  private onError() {
    this.errored = true
    this.metaReady = false
    if (this.loading || !this.snap.playing) return
    this.cancelHold()
    this.disarmHolds()
    const i = this.snap.sceneIndex
    const clip = this.clips[i]
    if (!clip?.file) return
    const path = this.fileFor(clip)
    // A stored copy that will not decode is worse than none: drop it, so the
    // retry streams the original.
    if (this.loadedPath === path && !this.streaming()) downloads.forget(path)
    if (offline() && this.streaming()) {
      this.stopForNetwork()
      return
    }
    this.retries++
    if (this.retries > MAX_RECOVERIES) {
      // Do not hold the night on a clip that will not play.
      this.retries = 0
      if (i + 1 < this.clips.length) this.advance()
      else this.giveUp()
      return
    }
    void this.start(i, Math.max(0, this.snap.elapsed - (this.offsets[i] ?? 0)), true)
  }

  /**
   * Stop without pretending the night is over.
   *
   * Used when a clip cannot be played at all: the reader gets a paused player
   * they can try again later, and the night is not marked finished by a clip
   * that never actually played.
   */
  private giveUp() {
    this.wantPlaying = false
    this.cancelHold()
    this.disarmHolds()
    this.stopWatchdog()
    sanctuary.setQuote(false)
    this.set({ playing: false })
    this.publish(false)
  }

  /** Out of signal: stop honestly, and pick up again when the network returns. */
  private stopForNetwork() {
    this.resumeWhenOnline = true
    this.cancelCue()
    this.cancelHold()
    this.disarmHolds()
    this.stopWatchdog()
    this.el?.pause()
    sanctuary.setQuote(false)
    this.set({ playing: false })
    this.publish(false)
  }

  /* ── the watchdog ── */

  private startWatchdog() {
    if (this.watchdog !== null) return
    if (typeof window === 'undefined' || typeof window.setInterval !== 'function') return
    this.lastTime = -1
    this.lastPath = null
    this.stallTicks = 0
    this.watchdog = window.setInterval(() => this.tick(), 1000)
  }

  private stopWatchdog() {
    if (this.watchdog === null) return
    clearInterval(this.watchdog)
    this.watchdog = null
  }

  /**
   * Once a second, check that "playing" is true: the element is running and
   * the playhead is moving. Anything else is the state the reader was left in
   * when a clip failed to start, and it is recoverable.
   */
  private tick() {
    if (!this.snap.playing) {
      this.stopWatchdog()
      return
    }
    // A silent scene is on a timer, and a cue is still resolving. Neither is a
    // stall. A play() still being attempted is not one either, until it has
    // been pending so long that the element is plainly waiting on data that is
    // never going to arrive.
    if (this.gapTimer !== null || this.loading) {
      this.stallTicks = 0
      return
    }
    // A beat is being held before a spoken line. The element is paused on
    // purpose and will be playing again in a moment.
    if (this.holding) {
      this.stallTicks = 0
      return
    }
    if (this.starting) {
      if (Date.now() - this.startingAt < START_TIMEOUT_MS) {
        this.stallTicks = 0
        return
      }
      this.stallTicks = 0
      this.recover(true)
      return
    }
    const el = this.el
    if (!el) return
    if (el.paused) {
      if (++this.stallTicks >= PAUSED_TICKS) {
        this.stallTicks = 0
        this.recover(false)
      }
      return
    }
    const now = el.currentTime || 0
    if (this.lastPath !== this.loadedPath || now > this.lastTime + 0.05) {
      this.lastPath = this.loadedPath
      this.lastTime = now
      this.stallTicks = 0
      return
    }
    if (++this.stallTicks >= STALL_TICKS) {
      this.stallTicks = 0
      this.recover(true)
    }
  }

  private recover(stalled: boolean) {
    if (!this.snap.playing) return
    const i = this.snap.sceneIndex
    const clip = this.clips[i]
    if (!clip?.file) return
    this.recoveries++
    this.recoveryAt = this.snap.elapsed
    if (this.recoveries > MAX_RECOVERIES) {
      // This clip will not play. Move on rather than leave the night silent.
      this.recoveries = 0
      if (i + 1 < this.clips.length) this.advance()
      else this.giveUp()
      return
    }
    if (offline() && this.streaming()) {
      this.stopForNetwork()
      return
    }
    // A suspended audio context holds the element still even though it is
    // unpaused, which is what a locked screen leaves behind.
    void sanctuary.resume(true)
    if (stalled) {
      const offset = Math.max(0, this.snap.elapsed - (this.offsets[i] ?? 0))
      void this.start(i, offset, true, true)
    } else {
      this.wantPlaying = true
      void this.attemptPlay(this.cueTicket)
    }
  }

  /** Re-load the current chapter in a new narration language. */
  reloadForLanguage() {
    if (!this.snap.chapterId || !this.scenesCache.length) return
    if (chapterNarrationLanguage(chapterById(this.snap.chapterId), langStore.get()) === this.loadedLang) return
    const wasPlaying = this.snap.playing
    const scene = this.snap.sceneIndex
    // Seconds into the current scene, so the switch resumes mid-sentence
    // rather than at the top of the section.
    const offset = Math.max(0, this.snap.elapsed - (this.offsets[scene] ?? 0))
    const oldLen = this.clips[scene]?.duration ?? 0
    const ratio = oldLen > 0 ? Math.max(0, Math.min(1, offset / oldLen)) : undefined
    this.resumeAfterLoad = { scene, offset, ratio, playing: wasPlaying }
    void this.load(this.snap.chapterId, this.scenesCache, this.chapterMeta ?? undefined).then(() => {
      // load() already restored the scene and the offset within it; seeking to
      // the scene here again would throw that offset away.
      if (!this.snap.ready) return
      const clip = this.clips[this.snap.sceneIndex]
      if (clip?.file) {
        void this.start(this.snap.sceneIndex, Math.max(0, this.snap.elapsed - (this.offsets[this.snap.sceneIndex] ?? 0)), false)
      }
      if (wasPlaying) void this.play()
    })
  }

  /* ── internals ── */

  private advance() {
    this.pendingOffset = 0
    this.retries = 0
    this.recoveries = 0
    this.cancelHold()
    this.disarmHolds()
    const next = this.snap.sceneIndex + 1
    if (this.snap.playing && next < this.clips.length && prefsStore.get().reflection) {
      this.startGap(this.snap.sceneIndex, .8)
      return
    }
    if (next < this.clips.length) {
      this.set({ sceneIndex: next, elapsed: this.offsets[next] ?? this.snap.elapsed })
      this.publish()
      if (this.snap.playing) {
        const clip = this.clips[next]
        if (clip?.file) void this.start(next, 0, true)
        else this.startGap(next, clip?.duration ?? 4)
      }
    } else {
      this.endOfNight()
    }
  }

  // Capture sleep and queue intent before progress subscribers clear the timer.
  onChapterEnd?: (id: string) => void

  private endOfNight() {
    if (this.snap.playing && this.snap.chapterId) this.onChapterEnd?.(this.snap.chapterId)
    this.set({ playing: false, elapsed: this.snap.duration })
    this.publish(false)
    this.cancelHold()
    this.disarmHolds()
    this.stopWatchdog()
    sanctuary.setQuote(false)
  }

  private startGap(index: number, seconds: number) {
    this.stopGap()
    this.gapTimer = window.setTimeout(() => {
      this.gapTimer = null
      if (!this.snap.playing) return
      const next = index + 1
      if (next < this.clips.length) {
        this.set({ sceneIndex: next, elapsed: this.offsets[next] ?? this.snap.elapsed })
        this.publish()
        const clip = this.clips[next]
        if (clip?.file) void this.start(next, 0, true)
        else this.startGap(next, clip?.duration ?? 4)
      } else {
        this.endOfNight()
      }
    }, (seconds * 1000) / this.rate)
  }

  private stopGap() {
    if (this.gapTimer !== null) {
      clearTimeout(this.gapTimer)
      this.gapTimer = null
    }
  }
}

export const audio = new AudioEngine()

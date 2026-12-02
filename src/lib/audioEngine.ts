/**
 * One audio engine for the whole app.
 *
 * Both the mini-player and the full player drive THIS, so they can never
 * play at the same time. It owns a single <audio> element and advances
 * scene-by-scene: each scene is one clip, and the image changes at the
 * exact moment the previous clip ends.
 */

import { attachMediaSession, detachMediaSession, setPlaying } from './mediaSession'
import { langStore, type Lang } from './lang'
import { publishNowPlaying, clearNowPlaying } from './nativeBridge'
import { prefsStore } from './prefs'
import { sanctuary } from './sanctuaryReverb'

type Clip = { file: string; scene: string | number; duration: number; lang?: Lang }
export type Snapshot = {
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
  private resumeAfterLoad: { scene: number; offset: number; playing: boolean } | null = null
  private scenesCache: { id: string; text: string; textUr?: string; textHi?: string; image?: string }[] = []
  /** The scene texts, for the notification and the widget. Indexed by scene. */
  private sceneTexts: string[] = []
  private sessionBound = false
  private gapTimer: number | null = null
  private snap: Snapshot = initial
  private listeners = new Set<Listener>()
  private rate = 1
  private gain = 1
  private audioFxWired = false

  private syncFx() {
    const p = prefsStore.get()
    sanctuary.apply(p.echo, p.stereo)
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
    this.snap = next
    this.listeners.forEach((l) => l())
  }

  /* ── setup ── */

  private ensureElement() {
    if (this.el) return this.el
    const el = new Audio()
    el.preload = 'auto'

    el.addEventListener('timeupdate', () => {
      const i = this.snap.sceneIndex
      const base = this.offsets[i] ?? 0
      this.set({ elapsed: base + (el.currentTime || 0) })
    })
    el.addEventListener('loadedmetadata', () => {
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
    })
    el.addEventListener('ended', () => this.advance())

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

  /** Load a chapter and prepare its clips. Safe to call repeatedly. */
  async load(
    chapterId: string,
    scenes: { id: string; text: string; textUr?: string; textHi?: string; image?: string }[],
    meta?: { title: string; album: string; cover?: string },
  ) {
    const lang = langStore.get()
    if (this.snap.chapterId === chapterId && this.snap.ready && lang === this.loadedLang) return
    this.stopGap()
    this.el?.pause()
    this.ensureElement()
    // Two loads can overlap: the player and the mini player both mount, and a
    // language switch starts another. The one that started last must win, so
    // an earlier load that finishes late can tell it has been superseded and
    // not overwrite the state with the wrong chapter.
    const ticket = ++this.loadTicket
    this.set({ chapterId, ready: false, playing: false, started: false, sceneIndex: 0, elapsed: 0, duration: 0 })

    await this.ensureManifest()
    if (ticket !== this.loadTicket) return

    this.scenesCache = scenes
    this.loadedLang = langStore.get()
    const rawFound = (this.clipsByChapter[`${this.loadedLang}/${chapterId}`] ??
      this.clipsByChapter[chapterId] ??
      []) as Clip[]
    const hasLangAudio = rawFound.some((c) => !!c.file && (c.duration ?? 0) > 0)
    // Chapters without a Hinglish track yet fall back cleanly to English audio + text
    // instead of playing silence or mismatching text and narration.
    const trackLang: Lang = !hasLangAudio && this.loadedLang === 'hi' ? 'en' : this.loadedLang
    const found = trackLang === this.loadedLang ? rawFound : ((this.clipsByChapter[`en/${chapterId}`] ?? []) as Clip[])
    this.sceneTexts = scenes.map((s) =>
      trackLang === 'hi' && s.textHi ? s.textHi : trackLang === 'ur' && s.textUr ? s.textUr : s.text,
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
    // Resume inside the scene, clamped to the new track: the other language's
    // reading of the same scene can be a different length.
    const sceneLen = this.clips[startScene]?.duration ?? 0
    const offset = resume ? Math.max(0, Math.min(resume.offset, Math.max(0, sceneLen - 0.5))) : 0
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
  }

  /** Reading speed. Applies to the current clip and every clip after it. */
  setRate(rate: number) {
    this.rate = rate
    if (this.el) this.el.playbackRate = rate
  }

  /** 0 to 1. Used by the sleep timer's fade, not by a volume slider. */
  setGain(gain: number) {
    this.gain = Math.max(0, Math.min(1, gain))
    if (this.el) this.el.volume = this.gain
  }

  async play() {
    if (!this.clips.length || !this.snap.ready) return
    this.stopGap()
    this.set({ playing: true })
    this.publish(true)
    const el = this.ensureElement()
    this.ensureFx()
    sanctuary.ensure(el)
    void sanctuary.resume(true)
    if (!el.src || el.paused) {
      const clip = this.clips[this.snap.sceneIndex]
      if (clip?.file) {
        // Where inside this clip the playhead should be. Without this the
        // element kept whatever it was last pointed at: pausing, tapping a
        // later scene, then pressing play resumed the OLD clip, so the picture
        // and the section header disagreed with what was being narrated.
        const offset = Math.max(0, this.snap.elapsed - (this.offsets[this.snap.sceneIndex] ?? 0))
        if (!el.src.endsWith(this.fileFor(clip))) this.cue(clip, offset)
        else if (offset > 0.25 || this.pendingOffset > 0) {
          // Same clip, but the playhead may have moved since it was cued.
          const drift = Math.abs((el.currentTime || 0) - offset)
          if (drift > 0.75) {
            this.pendingOffset = offset
            try {
              el.currentTime = offset
            } catch {
              /* applied on loadedmetadata instead */
            }
          }
          el.playbackRate = this.rate
          el.volume = this.gain
        } else {
          el.playbackRate = this.rate
          el.volume = this.gain
        }
        try {
          await el.play()
          if (!this.snap.started) this.set({ started: true })
        } catch {
          this.set({ playing: false })
        }
      } else {
        // No audio yet for this scene; hold it for its estimated length.
        this.startGap(this.snap.sceneIndex, clip?.duration ?? 4)
      }
    }
  }

  pause() {
    this.stopGap()
    this.el?.pause()
    void sanctuary.resume(false)
    this.set({ playing: false })
    this.publish(false)
  }

  toggle() {
    if (this.snap.playing) this.pause()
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
    const target = Math.max(0, Math.min(1, fraction)) * this.snap.duration
    let i = this.offsets.length - 1
    while (i > 0 && this.offsets[i] > target) i--

    const wasPlaying = this.snap.playing
    this.stopGap()
    this.set({ sceneIndex: i, elapsed: target, started: true })
    this.publish(wasPlaying)

    const clip = this.clips[i]
    if (clip?.file) {
      const el = this.cue(clip, target - this.offsets[i])
      if (wasPlaying) void el.play().catch(() => {})
    } else if (wasPlaying) {
      this.startGap(i, clip?.duration ?? 4)
    }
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

  /** Start at a scene without starting playback. */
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
          this.stopGap()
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

  /** Point the element at a clip and carry the listener's speed and gain over. */
  private cue(clip: Clip, offset: number) {
    const el = this.ensureElement()
    el.src = this.fileFor(clip)
    // Seek after the metadata arrives, not before.
    //
    // Assigning src resets currentTime and the element will not accept a new
    // one until it knows the duration, so setting it straight away was
    // silently dropped and every mid-scene seek played from the top of the
    // clip. Scrubbing to 0:25 of a scene played from 0:00 of it, and so did
    // resuming, because both go through here.
    // Overwrite any offset a previous cue was still holding. A seek that has
    // not been applied yet belongs to the clip it was meant for; carrying it
    // into the next clip put the playhead at the wrong place in the new one.
    this.pendingOffset = Math.max(0, offset)
    if (this.pendingOffset === 0) el.currentTime = 0
    el.playbackRate = this.rate
    el.volume = this.gain
    return el
  }

  /** The offset cue() could not apply yet, held until the clip is ready. */
  private pendingOffset = 0

  /** Re-load the current chapter in a new narration language. */
  reloadForLanguage() {
    if (!this.snap.chapterId || !this.scenesCache.length) return
    const wasPlaying = this.snap.playing
    const scene = this.snap.sceneIndex
    // Seconds into the current scene, so the switch resumes mid-sentence
    // rather than at the top of the section.
    const offset = this.snap.elapsed - (this.offsets[scene] ?? 0)
    this.resumeAfterLoad = { scene, offset, playing: wasPlaying }
    void this.load(this.snap.chapterId, this.scenesCache, this.chapterMeta ?? undefined).then(() => {
      // load() already restored the scene and the offset within it; seeking to
      // the scene here again would throw that offset away.
      if (!this.snap.ready) return
      const el = this.el
      const clip = this.clips[this.snap.sceneIndex]
      if (el && clip?.file) {
        this.cue(clip, Math.max(0, this.snap.elapsed - (this.offsets[this.snap.sceneIndex] ?? 0)))
      }
      if (wasPlaying) void this.play()
    })
  }

  /* ── internals ── */

  private advance() {
    this.pendingOffset = 0
    const next = this.snap.sceneIndex + 1
    if (next < this.clips.length) {
      this.set({ sceneIndex: next, elapsed: this.offsets[next] ?? this.snap.elapsed })
      this.publish()
      if (this.snap.playing) {
        const clip = this.clips[next]
        if (clip?.file) {
          const el = this.cue(clip, 0)
          void el.play().catch(() => this.set({ playing: false }))
        } else {
          this.startGap(next, clip?.duration ?? 4)
        }
      }
    } else {
      this.set({ playing: false, elapsed: this.snap.duration })
      this.publish(false)
    }
  }

  private startGap(index: number, seconds: number) {
    this.stopGap()
    this.gapTimer = window.setTimeout(() => {
      if (!this.snap.playing) return
      const next = index + 1
      if (next < this.clips.length) {
        this.set({ sceneIndex: next, elapsed: this.offsets[next] ?? this.snap.elapsed })
        this.publish()
        const clip = this.clips[next]
        if (clip?.file) {
          const el = this.cue(clip, 0)
          void el.play().catch(() => this.set({ playing: false }))
        } else {
          this.startGap(next, clip?.duration ?? 4)
        }
      } else {
        this.set({ playing: false, elapsed: this.snap.duration })
        this.publish(false)
      }
    }, seconds * 1000)
  }

  private stopGap() {
    if (this.gapTimer !== null) {
      clearTimeout(this.gapTimer)
      this.gapTimer = null
    }
  }
}

export const audio = new AudioEngine()

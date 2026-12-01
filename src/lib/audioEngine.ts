/**
 * One audio engine for the whole app.
 *
 * Both the mini-player and the full player drive THIS, so they can never
 * play at the same time. It owns a single <audio> element and advances
 * scene-by-scene: each scene is one clip, and the image changes at the
 * exact moment the previous clip ends.
 */

export type Clip = { file: string; scene: string; duration: number }
export type Snapshot = {
  chapterId: string | null
  sceneIndex: number
  playing: boolean
  elapsed: number
  duration: number
  ready: boolean
  progress: number
}

type Listener = () => void

const initial: Snapshot = {
  chapterId: null,
  sceneIndex: 0,
  playing: false,
  elapsed: 0,
  duration: 0,
  ready: false,
  progress: 0,
}

class AudioEngine {
  private el: HTMLAudioElement | null = null
  private clips: Clip[] = []
  private offsets: number[] = []
  private clipsByChapter: Record<string, Clip[]> = {}
  private manifestLoaded: Promise<void> | null = null
  private gapTimer: number | null = null
  private snap: Snapshot = initial
  private listeners = new Set<Listener>()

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
      const i = this.snap.sceneIndex
      const base = this.offsets[i] ?? 0
      this.set({ elapsed: base + (el.currentTime || 0) })
    })
    el.addEventListener('ended', () => this.advance())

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
  async load(chapterId: string, scenes: { id: string; text: string }[]) {
    if (this.snap.chapterId === chapterId && this.snap.ready) return
    this.stopGap()
    this.ensureElement()
    this.set({ chapterId, ready: false, playing: false, sceneIndex: 0, elapsed: 0, duration: 0 })

    await this.ensureManifest()

    const found = this.clipsByChapter[chapterId] ?? []
    this.clips = scenes.map((s, i) => ({
      file: found[i]?.file ?? '',
      scene: s.id,
      // Fallback only — real durations come from music-metadata.
      duration: found[i]?.duration ?? Math.max(3, s.text.split(/\s+/).length / 2.5),
    }))

    this.offsets = []
    let acc = 0
    for (const c of this.clips) {
      this.offsets.push(acc)
      acc += c.duration
    }

    this.set({ duration: acc, ready: true, sceneIndex: 0, elapsed: 0 })
  }

  async play() {
    if (!this.clips.length || !this.snap.ready) return
    this.stopGap()
    this.set({ playing: true })
    const el = this.ensureElement()
    if (!el.src || el.paused) {
      const clip = this.clips[this.snap.sceneIndex]
      if (clip?.file) {
        if (!el.src.endsWith(clip.file)) {
          el.src = `audio/${clip.file}`
          el.currentTime = 0
        }
        try {
          await el.play()
        } catch {
          this.set({ playing: false })
        }
      } else {
        // No audio yet for this scene — hold it for its estimated length.
        this.startGap(this.snap.sceneIndex, clip?.duration ?? 4)
      }
    }
  }

  pause() {
    this.stopGap()
    this.el?.pause()
    this.set({ playing: false })
  }

  toggle() {
    if (this.snap.playing) this.pause()
    else void this.play()
  }

  seek(fraction: number) {
    if (!this.clips.length) return
    const target = Math.max(0, Math.min(1, fraction)) * this.snap.duration
    let i = this.offsets.length - 1
    while (i > 0 && this.offsets[i] > target) i--

    const wasPlaying = this.snap.playing
    this.stopGap()
    this.set({ sceneIndex: i, elapsed: target })

    const el = this.ensureElement()
    const clip = this.clips[i]
    if (clip?.file) {
      el.src = `audio/${clip.file}`
      el.currentTime = Math.max(0, target - this.offsets[i])
      if (wasPlaying) void el.play().catch(() => {})
    } else if (wasPlaying) {
      this.startGap(i, clip?.duration ?? 4)
    }
  }

  jumpToScene(index: number) {
    if (!this.clips.length) return
    const i = Math.max(0, Math.min(this.clips.length - 1, index))
    this.seek((this.offsets[i] ?? 0) / (this.snap.duration || 1))
  }

  /* ── internals ── */

  private advance() {
    const next = this.snap.sceneIndex + 1
    if (next < this.clips.length) {
      this.set({ sceneIndex: next, elapsed: this.offsets[next] ?? this.snap.elapsed })
      if (this.snap.playing) {
        const clip = this.clips[next]
        const el = this.ensureElement()
        if (clip?.file) {
          el.src = `audio/${clip.file}`
          el.currentTime = 0
          void el.play().catch(() => this.set({ playing: false }))
        } else {
          this.startGap(next, clip?.duration ?? 4)
        }
      }
    } else {
      this.set({ playing: false, elapsed: this.snap.duration })
    }
  }

  private startGap(index: number, seconds: number) {
    this.stopGap()
    this.gapTimer = window.setTimeout(() => {
      if (!this.snap.playing) return
      const next = index + 1
      if (next < this.clips.length) {
        this.set({ sceneIndex: next, elapsed: this.offsets[next] ?? this.snap.elapsed })
        const clip = this.clips[next]
        if (clip?.file) {
          const el = this.ensureElement()
          el.src = `audio/${clip.file}`
          el.currentTime = 0
          void el.play().catch(() => this.set({ playing: false }))
        } else {
          this.startGap(next, clip?.duration ?? 4)
        }
      } else {
        this.set({ playing: false, elapsed: this.snap.duration })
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

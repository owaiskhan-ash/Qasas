import { useCallback, useEffect, useRef, useState } from 'react'
import type { Chapter } from '../data/stories'

export type ClipMeta = { file: string; scene: string; duration: number }
export type Manifest = Record<string, ClipMeta[]>

export type PlayerState = {
  chapterId: string | null
  sceneIndex: number
  playing: boolean
  /** 0..1 across the whole chapter */
  progress: number
  elapsed: number
  duration: number
  ready: boolean
}

let manifestCache: Manifest | null = null

export async function loadManifest(): Promise<Manifest> {
  if (manifestCache) return manifestCache
  try {
    const res = await fetch('audio/manifest.json')
    manifestCache = res.ok ? ((await res.json()) as Manifest) : {}
  } catch {
    manifestCache = {}
  }
  return manifestCache
}

/** Fallback duration when audio is missing: ~150 wpm reading pace. */
const estimate = (text: string) => Math.max(3, text.split(/\s+/).length / 2.5)

const initial: PlayerState = {
  chapterId: null,
  sceneIndex: 0,
  playing: false,
  progress: 0,
  elapsed: 0,
  duration: 0,
  ready: false,
}

/**
 * Scene-synced audio player.
 *
 * Each scene of a chapter is one clip. Clips play in order, so the scene
 * index advances at the exact instant the previous clip ends. A single
 * hidden <audio> element is reused — no gaps, no overlapping voices.
 */
export function usePlayer(chapter: Chapter | null) {
  const [state, setState] = useState<PlayerState>(initial)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const clipsRef = useRef<ClipMeta[]>([])
  const sceneRef = useRef(0)
  const playingRef = useRef(false)
  const offsetsRef = useRef<number[]>([])

  // Build (or rebuild) the clip list whenever the chapter changes.
  useEffect(() => {
    if (!chapter) {
      setState(initial)
      return
    }

    let cancelled = false
    setState({ ...initial, chapterId: chapter.id })

    ;(async () => {
      const manifest = await loadManifest()
      if (cancelled) return

      const found = manifest[chapter.id] ?? []
      const clips: ClipMeta[] = chapter.scenes.map((s, i) => {
        const meta = found[i]
        return {
          file: meta?.file ?? '',
          scene: s.id,
          duration: meta?.duration ?? estimate(s.text),
        }
      })

      // Running start offsets, used to map clip time → chapter time.
      const offsets: number[] = []
      clips.reduce((acc, c, i) => {
        offsets[i] = acc
        return acc + c.duration
      }, 0)

      clipsRef.current = clips
      offsetsRef.current = offsets
      sceneRef.current = 0

      const total = clips.reduce((a, c) => a + c.duration, 0)
      setState((p) => ({ ...p, duration: total, ready: true, sceneIndex: 0 }))
    })()

    return () => {
      cancelled = true
    }
  }, [chapter])

  // Create the audio element once.
  useEffect(() => {
    const el = new Audio()
    el.preload = 'auto'
    audioRef.current = el

    const onTime = () => {
      const i = sceneRef.current
      const clip = clipsRef.current[i]
      if (!clip) return
      const base = offsetsRef.current[i] ?? 0
      const elapsed = base + (el.currentTime || 0)
      const total = clipsRef.current.reduce((a, c) => a + c.duration, 0) || 1
      setState((p) => ({ ...p, elapsed, progress: Math.min(1, elapsed / total) }))
    }

    const onEnded = () => {
      const next = sceneRef.current + 1
      if (next < clipsRef.current.length) {
        sceneRef.current = next
        setState((p) => ({ ...p, sceneIndex: next }))
        playClip(next)
      } else {
        playingRef.current = false
        setState((p) => ({ ...p, playing: false, progress: 1, elapsed: p.duration }))
      }
    }

    el.addEventListener('timeupdate', onTime)
    el.addEventListener('ended', onEnded)
    el.addEventListener('loadedmetadata', onTime)

    return () => {
      el.pause()
      el.removeEventListener('timeupdate', onTime)
      el.removeEventListener('ended', onEnded)
      el.removeEventListener('loadedmetadata', onTime)
      audioRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const playClip = useCallback((index: number) => {
    const el = audioRef.current
    const clip = clipsRef.current[index]
    if (!el || !clip) return
    if (!clip.file) {
      // No audio for this scene yet — hold the image for the estimate.
      setTimeout(() => {
        if (!playingRef.current) return
        const next = index + 1
        if (next < clipsRef.current.length) {
          sceneRef.current = next
          setState((p) => ({ ...p, sceneIndex: next }))
          playClip(next)
        } else {
          playingRef.current = false
          setState((p) => ({ ...p, playing: false }))
        }
      }, clip.duration * 1000)
      return
    }
    el.src = `audio/${clip.file}`
    el.currentTime = 0
    void el.play().catch(() => {
      playingRef.current = false
      setState((p) => ({ ...p, playing: false }))
    })
  }, [])

  const play = useCallback(() => {
    if (!clipsRef.current.length) return
    playingRef.current = true
    setState((p) => ({ ...p, playing: true }))
    if (audioRef.current?.paused) playClip(sceneRef.current)
  }, [playClip])

  const pause = useCallback(() => {
    playingRef.current = false
    audioRef.current?.pause()
    setState((p) => ({ ...p, playing: false }))
  }, [])

  const toggle = useCallback(() => {
    if (playingRef.current) pause()
    else play()
  }, [pause, play])

  const seek = useCallback(
    (fraction: number) => {
      const offsets = offsetsRef.current
      const total = clipsRef.current.reduce((a, c) => a + c.duration, 0)
      const target = Math.max(0, Math.min(1, fraction)) * total
      let i = offsets.length - 1
      while (i > 0 && offsets[i] > target) i--
      sceneRef.current = i
      setState((p) => ({ ...p, sceneIndex: i, progress: fraction, elapsed: target }))
      const base = offsets[i] ?? 0
      const el = audioRef.current
      if (el && clipsRef.current[i]?.file) {
        el.src = `audio/${clipsRef.current[i].file}`
        el.currentTime = Math.max(0, target - base)
        if (playingRef.current) void el.play().catch(() => {})
      }
    },
    [],
  )

  const jumpToScene = useCallback(
    (index: number) => seek((offsetsRef.current[index] ?? 0) / (state.duration || 1)),
    [seek, state.duration],
  )

  useEffect(() => () => audioRef.current?.pause(), [])

  return { ...state, play, pause, toggle, seek, jumpToScene }
}

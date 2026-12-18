import { useEffect, useRef, useSyncExternalStore } from 'react'
import { audio } from './audioEngine'
import { useLang } from './lang'
import { saveProgress, loadProgress } from './store'
import { prefsStore, usePrefs } from './prefs'
import { sleepStore, FADE_SECONDS } from './sleep'
import type { Chapter, ChapterRef } from '../data/stories'

/** Binds a chapter to the single shared audio engine. */
export function usePlayer(chapter: Chapter | ChapterRef | null, initialScene?: number, playOnOpen = false) {
  const snap = useSyncExternalStore(audio.subscribe, audio.getSnapshot, audio.getSnapshot)
  const { lang } = useLang()
  const { speed } = usePrefs()
  // Where the reader left this night, read once per chapter so the resume
  // position is not re-applied every time progress is written back.
  const resumed = useRef<string | null>(null)
  // The narration language this hook last saw. An effect keyed on [lang] also
  // runs on mount, and this hook is mounted by both the player and the mini
  // player, so maximising or minimising the player fired reloadForLanguage()
  // on every mount. That re-pointed the engine at the same chapter and jumped
  // it to the start of the current scene, which is heard as the section
  // replaying from the beginning. Comparing against the previous value means
  // only a real switch triggers a reload.
  const langSeen = useRef(lang)
  const live = useRef(snap)

  useEffect(() => {
    live.current = snap
  }, [snap])

  useEffect(() => {
    if (!chapter) return
    void audio.load(
      chapter.id,
      chapter.scenes.map((s) => ({ id: s.id, text: s.text, textHi: s.textHi, image: s.image, recited: s.recited })),
      {
        title: `${chapter.kicker}: ${chapter.title}`,
        album: `${(chapter as ChapterRef).storyTitle ?? 'Qasas'} · Qasas`,
        // assets live at public/assets/scenes; audio lives at public/audio
        cover: chapter.scenes[0]?.image ? `assets/scenes/${chapter.scenes[0].image}` : undefined,
      },
    )
  }, [chapter])

  // Switching language re-points the same chapter at the other narration track.
  useEffect(() => {
    if (langSeen.current === lang) return
    langSeen.current = lang
    audio.reloadForLanguage()
  }, [lang])

  // Reading speed follows the preference, including across clip changes.
  useEffect(() => {
    audio.setRate(speed)
  }, [speed])

  // Pick up where the reader stopped. Runs once per chapter, a beat after the
  // chapter is ready so the engine has its clip durations.
  //
  // Opening a night you have never touched should begin, not sit silent. A
  // night left half heard should resume silently, at the scene, so you get
  // your bearings before the voice starts.
  useEffect(() => {
    if (!chapter || !snap.ready || snap.chapterId !== chapter.id) return
    if (typeof initialScene === 'number') {
      const targetKey = `${chapter.id}#${initialScene}`
      if (resumed.current === targetKey) return
      resumed.current = targetKey
      // Already inside this night, on the scene that was asked for: the reader
      // chose it from the list, not from a cold start, so the playhead stays
      // where it is rather than being thrown back to the top of the scene.
      const inside = snap.chapterId === chapter.id && snap.started && snap.sceneIndex === initialScene
      if (!inside) audio.jumpToScene(initialScene)
      if (!live.current.playing) void audio.play()
      return
    }
    // A night that is already under way needs nothing from this effect. The
    // engine knows where it is, and this hook can be mounted twice at once
    // (player and mini player) and remounted on every back press, so anything
    // that moves the playhead here rewinds a night the reader is inside.
    if (snap.started) {
      // A chapter card is an explicit Play/Resume action. Merely expanding the
      // mini-player is not, and must leave a deliberately paused chapter alone.
      if (playOnOpen && resumed.current !== chapter.id) {
        resumed.current = chapter.id
        if (snap.progress >= 0.999) audio.seekTo(0)
        if (!live.current.playing) void audio.play()
      }
      return
    }
    if (resumed.current === chapter.id) return
    resumed.current = chapter.id
    const saved = loadProgress()[chapter.id]
    const savedElapsed = typeof saved?.elapsed === 'number' ? saved.elapsed : 0
    const midway = !!saved && !saved.done && (saved.scene > 0 || savedElapsed > 0.5)
    if (midway) {
      if (savedElapsed > 0) audio.seekTo(savedElapsed)
      else audio.cueScene(saved.scene)
      audio.markResume(saved.at)
      if (playOnOpen) void audio.play()
    } else if (!live.current.playing) {
      // Never restart on a re-mount. The player and the mini player each hold
      // their own instance of this hook, and reopening a night remounts both,
      // so an unconditional play() here restarted narration the reader had
      // deliberately paused, and fought itself when both mounted together.
      void audio.play()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapter, snap.ready, snap.chapterId, initialScene, playOnOpen])

  // Persist only this chapter's snapshot; the old chapter may still be loaded
  // for one render while the next recording is being prepared.
  useEffect(() => {
    if (!chapter || !snap.ready || snap.chapterId !== chapter.id) return
    // Opening a night and walking away is not progress. Only write once the
    // reader has actually started: playing, moved off scene one, or a beat in.
    const started = snap.playing || snap.sceneIndex > 0 || snap.elapsed > 0.5
    if (!started) return
    const last = chapter.scenes.length - 1
    // Only the end of the LAST clip counts as finished. The old test was
    // "on the last scene and not playing", which is also true the moment you
    // pause on that scene, so half a clip marked the night done.
    const ended = snap.sceneIndex >= last && snap.progress >= 0.999
    saveProgress(chapter.id, snap.sceneIndex, ended, snap.elapsed)
  }, [chapter, snap.chapterId, snap.sceneIndex, snap.ready, snap.playing, snap.elapsed, snap.progress])

  // Sleep timer: fade the last stretch out, then stop. A 'night' timer stops
  // when the last scene of the current night has finished.
  useEffect(() => {
    const apply = () => {
      const s = sleepStore.get()
      if (s.mode.kind === 'off') { audio.setGain(1); return }
      // A hard stop at the mark is available for anyone who finds the fade odd.
      audio.setGain(prefsStore.get().fade ? sleepStore.gain() : 1)
      if (s.mode.kind === 'minutes' && s.remaining <= 0) {
        audio.pause()
        audio.setGain(1)
        sleepStore.clear()
        return
      }
      if (s.mode.kind === 'night') {
        const now = audio.getSnapshot()
        const last = (chapter?.scenes.length ?? 1) - 1
        if (now.chapterId === chapter?.id && !now.playing && now.sceneIndex >= last && now.progress >= 0.999) {
          sleepStore.clear()
        }
      }
    }
    apply()
    const offSleep = sleepStore.subscribe(apply)
    const offAudio = audio.subscribe(apply)
    return () => {
      offSleep()
      offAudio()
    }
  }, [chapter])

  const mine = snap.chapterId === chapter?.id

  return {
    chapterId: snap.chapterId,
    sceneIndex: mine ? snap.sceneIndex : 0,
    playing: mine && (snap.playing || !!snap.bridging),
    bridging: mine && !!snap.bridging,
    resume: mine ? snap.resume : undefined,
    progress: mine ? snap.progress : 0,
    elapsed: mine ? snap.elapsed : 0,
    duration: mine ? snap.duration : 0,
    ready: mine && snap.ready,
    play: () => void audio.play(),
    pause: () => audio.pause(),
    toggle: () => audio.toggle(),
    seek: (f: number) => audio.seek(f),
    jumpToScene: (i: number) => audio.jumpToScene(i),
    skip: (s: number) => audio.skip(s),
    /** When each scene starts, and how long the current one runs. */
    sceneOffsets: mine ? snap.offsets : [],
    sceneShare: mine ? (snap.offsets[snap.sceneIndex + 1] ?? snap.duration) - (snap.offsets[snap.sceneIndex] ?? 0) : 0,
    fadeSeconds: FADE_SECONDS,
  }
}

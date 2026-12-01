import { useEffect, useSyncExternalStore } from 'react'
import { audio } from './audioEngine'
import { langStore, useLang } from './lang'
import { saveProgress } from './store'
import type { Chapter, ChapterRef } from '../data/stories'

/** Binds a chapter to the single shared audio engine. */
export function usePlayer(chapter: Chapter | ChapterRef | null) {
  const snap = useSyncExternalStore(audio.subscribe, audio.getSnapshot, audio.getSnapshot)
  const { lang } = useLang()

  useEffect(() => {
    if (!chapter) return
    void audio.load(
      chapter.id,
      chapter.scenes.map((s) => ({ id: s.id, text: s.text, image: s.image })),
      {
        title: `${chapter.kicker}: ${chapter.title}`,
        album: `${(chapter as ChapterRef).storyTitle ?? 'Qasas'} · Qasas`,
        cover: chapter.scenes[0]?.image ? `assets/scenes/${chapter.scenes[0].image}` : undefined,
      },
    )
  }, [chapter, lang])

  // Switching language re-points the same chapter at the other narration track.
  useEffect(() => {
    audio.reloadForLanguage()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang])

  // Persist the reader's place whenever the scene advances.
  useEffect(() => {
    if (!chapter || !snap.ready) return
    const last = chapter.scenes.length - 1
    saveProgress(chapter.id, snap.sceneIndex, snap.sceneIndex >= last && !snap.playing)
  }, [chapter, snap.sceneIndex, snap.ready, snap.playing])

  const mine = snap.chapterId === chapter?.id

  return {
    chapterId: snap.chapterId,
    sceneIndex: mine ? snap.sceneIndex : 0,
    playing: mine && snap.playing,
    progress: mine ? snap.progress : 0,
    elapsed: mine ? snap.elapsed : 0,
    duration: mine ? snap.duration : 0,
    ready: mine && snap.ready,
    play: () => void audio.play(),
    pause: () => audio.pause(),
    toggle: () => audio.toggle(),
    seek: (f: number) => audio.seek(f),
    jumpToScene: (i: number) => audio.jumpToScene(i),
  }
}

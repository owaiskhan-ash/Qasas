import manifestData from '../../public/audio/manifest.json'
import type { ChapterRef } from '../data/stories'
import type { Lang } from './lang'
import type { Progress } from './store'

const manifest = manifestData as Record<string, { duration: number }[]>

/** Use the same measured clip lengths as the player, not reading estimates. */
export function chapterSeconds(id: string, lang: Lang = 'en') {
  const track = manifest[`${lang}/${id}`] ?? manifest[`en/${id}`] ?? []
  return track.reduce((total, clip) => total + clip.duration, 0)
}

export function clock(seconds: number) {
  const whole = Math.max(0, Math.round(seconds))
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`
}

export function chapterPercent(chapter: ChapterRef, saved: Progress[string] | undefined, seconds: number) {
  if (!saved) return 0
  if (saved.done) return 100
  const fraction = typeof saved.elapsed === 'number' && seconds > 0
    ? saved.elapsed / seconds
    : saved.scene / Math.max(1, chapter.scenes.length)
  return Math.min(99, Math.max(0, fraction * 100))
}

export function normaliseQuery(text: string) {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’‘ʿʾ']/g, '')
}

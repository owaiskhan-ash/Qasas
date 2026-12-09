import longScriptData from './yusufInDepthScripts.json'
import {
  allChapters,
  longerVersions,
  nextChapter as nextSeasonChapter,
  roman,
  type ChapterRef,
  type Ref,
  type Scene,
} from './stories'

const longScripts = longScriptData as Record<string, { en: string; hi: string }>

/**
 * Every long chapter carries its own painting: a black and white oil scene in
 * which one object of the chapter glows in colour. Older drafts fell back to
 * art borrowed from the season, which made two chapters look like one story.
 */
const longerArt: Record<string, { image: string; alt: string }> = Object.fromEntries(
  longerVersions.flatMap((version) =>
    version.chapters
      .filter((chapter) => chapter.art)
      .map((chapter) => [chapter.id, chapter.art!] as const),
  ),
)

/** Expand a citation such as 12:1–7 into the verses the player can reveal. */
function quranRefs(reference: string): Ref[] {
  const match = reference.match(/(\d+):(\d+)(?:[–-](\d+))?/)
  if (!match) return []
  const surah = Number(match[1])
  const from = Number(match[2])
  const to = match[3] ? Number(match[3]) : from
  if (!surah || to < from || to - from > 40) return []
  return Array.from({ length: to - from + 1 }, (_, i) => ({
    work: 'Qur’an',
    loc: `${surah}:${from + i}`,
    degree: 'quran',
  }))
}

/**
 * Ready long-form chapters as ordinary player chapters, one scene holding the
 * whole script. They are not in `allChapters`: the season shelf, themes,
 * settings counts and shuffle stay exactly as they are. Playback, progress,
 * queue, search and offline storage use the unified lookup below.
 */
export const allLongerChapters: ChapterRef[] = longerVersions.flatMap((version) =>
  version.chapters.flatMap((chapter, index) => {
    const script = longScripts[chapter.id]
    if (chapter.status !== 'ready' || !script?.en) return []
    const art = longerArt[chapter.id]
    const audioLanguages = (['en', 'hi'] as const).filter((lang) => !!chapter.audio?.[lang])
    const scene: Scene = {
      id: `${chapter.id}-script`,
      image: art?.image ?? version.cover,
      alt: art?.alt ?? `${chapter.title}, ${version.title}`,
      caption: chapter.reference,
      text: script.en,
      ...(script.hi ? { textHi: script.hi } : {}),
      refs: quranRefs(chapter.reference),
    }
    return [{
      id: chapter.id,
      title: chapter.title,
      kicker: `Chapter ${roman[index] ?? index + 1}`,
      scenes: [scene],
      tint: ['#0B0D10', '#1A1410'],
      audioLanguages,
      storyId: version.id,
      storyTitle: version.title,
      index,
    }]
  }),
)

/** Everything the player and download store may need to open. */
export const playbackChapters: ChapterRef[] = [...allChapters, ...allLongerChapters]

export const chapterById = (id: string): ChapterRef | undefined =>
  allChapters.find((chapter) => chapter.id === id)
  ?? allLongerChapters.find((chapter) => chapter.id === id)

export const nextChapter = (id: string): ChapterRef | undefined => {
  const seasonNext = nextSeasonChapter(id)
  if (seasonNext) return seasonNext
  const index = allLongerChapters.findIndex((chapter) => chapter.id === id)
  return index >= 0 && index < allLongerChapters.length - 1
    ? allLongerChapters[index + 1]
    : undefined
}
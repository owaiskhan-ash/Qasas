import drafts from './iblis-narration.json' with { type: 'json' }
import type { ChapterRef, Ref, Story } from './stories.ts'

/**
 * The English Iblīs edition uses the shared chapter cards and player;
 * it is not part of the Prophets shelf or that shelf’s autoplay queue.
 */
const narrationCredit = 'Narration by elevenlabs.io'
const roman = ['I', 'II', 'III', 'IV', 'V', 'VI']
const art = [
  { image: 'adam-c1-clay.png', alt: 'A bank of clay in low light.', tint: ['#0C0C11', '#201716'] },
  { image: 'adam-c4-road.png', alt: 'A straight road crossing a dark plain.', tint: ['#090C12', '#181923'] },
  { image: 'adam-c5-garden.png', alt: 'A garden path between trees in low light.', tint: ['#080B10', '#151921'] },
  { image: 'adam-c6-leaves.png', alt: 'Layers of leaves on dark ground.', tint: ['#090B10', '#191310'] },
  { image: 'adam-c1-cloud.png', alt: 'A dark cloud above a narrow horizon.', tint: ['#080B0F', '#171923'] },
  { image: 'adam-c7-dawn.png', alt: 'The horizon at first light.', tint: ['#0C0B11', '#201716'] },
] as const

function sourceRefs(sources: string): Ref[] {
  return sources.split(';').map((raw) => {
    const source = raw.trim().replace(/–/g, '-')
    const quran = source.match(/^(?:Qur[’']an\s+)?(\d+:\d+(?:-\d+)?)$/)
    const muslim = source.match(/^Sahih Muslim (\d+[a-z]?)$/)
    const tafsir = source.match(/^Ibn Kathīr, tafsir on (\d+:\d+(?:-\d+)?)$/)
    if (quran) return { work: 'Qur’an', loc: quran[1], degree: 'quran' }
    if (muslim) return { work: 'Ṣaḥīḥ Muslim', loc: muslim[1], degree: 'sahih', url: `https://sunnah.com/muslim:${muslim[1]}` }
    if (tafsir) return { work: 'Tafsīr Ibn Kathīr', loc: `on ${tafsir[1]}`, degree: 'tafsir', url: `https://quran.com/${tafsir[1].replace(':', '/')}/tafsirs/en-tafisr-ibn-kathir` }
    throw new Error(`Unrecognized Iblīs script source: ${raw}`)
  })
}

export const iblisStory: Story = {
  id: 'iblis',
  title: 'The First Refusal',
  prophet: 'Iblīs',
  arabic: 'إبليس',
  categories: ['iblis'],
  blurb: 'The refusal, the whisper, and the way back to Allah. The English script draws on the Qur’an and ṣaḥīḥ hadith. Ibn Kathīr is credited separately as tafsīr.',
  cover: 'iblis-shelf.webp',
  accent: '#958397',
  section: 'unseen',
  narrationCredit,
  status: 'ready',
  chapters: drafts.map((draft, i) => ({
    id: `iblis-${i + 1}`,
    title: draft.title,
    kicker: `Chapter ${roman[i]}`,
    tint: [...art[i].tint],
    audioLanguages: ['en'],
    narrationCredit,
    scenes: draft.scenes.map((scene, j) => ({
      id: `iblis-${i + 1}-${j + 1}`,
      image: art[i].image,
      alt: art[i].alt,
      caption: scene.caption,
      text: scene.narration,
      refs: sourceRefs(scene.source),
    })),
    leftOut: [draft.leftOut],
  })),
}

export const iblisScriptChapters: ChapterRef[] = iblisStory.chapters.map((chapter, index) => ({
  ...chapter,
  index,
  storyId: iblisStory.id,
  storyTitle: iblisStory.prophet,
}))

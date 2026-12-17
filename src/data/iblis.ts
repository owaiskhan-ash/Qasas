import drafts from './iblis-narration.json' with { type: 'json' }
import type { ChapterRef, Ref, Story } from './stories.ts'

/**
 * The English Iblīs edition uses the shared chapter cards and player;
 * it is not part of the Prophets shelf or that shelf’s autoplay queue.
 */
const narrationCredit = 'AI-generated English narration'
const roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']
const art = [
  { image: 'iblis-noir-c01s00.webp', alt: 'Golden light falling on clay beneath a dark sky.', tint: ['#090B10', '#191310'] },
  { image: 'iblis-noir-c02s00.webp', alt: 'Clay and a fiery reflection in a pool.', tint: ['#090B10', '#191310'] },
  { image: 'iblis-noir-c03s00.webp', alt: 'Sand and an amber glimmer on dark stone.', tint: ['#090B10', '#191310'] },
  { image: 'iblis-noir-c04s00.webp', alt: 'An emerald leaf in a peaceful garden.', tint: ['#090B10', '#191310'] },
  { image: 'iblis-noir-c05s00.webp', alt: 'Crimson light curling toward a garden leaf.', tint: ['#090B10', '#191310'] },
  { image: 'iblis-noir-c06s00.webp', alt: 'Two leaves on rain-washed earth beneath golden light.', tint: ['#090B10', '#191310'] },
  { image: 'adam-new-c6s3.webp', alt: 'Layers of leaves.', tint: ['#090B10', '#191310'] },
  { image: 'adam-new-c5s3.webp', alt: 'A shadow across a garden path.', tint: ['#090B10', '#191310'] },
  { image: 'adam-new-c3s1.webp', alt: 'Starlight reflected in water.', tint: ['#090B10', '#191310'] },
  { image: 'adam-new-c3s2.webp', alt: 'Objects lit in a quiet place.', tint: ['#090B10', '#191310'] },
  { image: 'adam-new-c4s2.webp', alt: 'A gate opening into darkness.', tint: ['#090B10', '#191310'] },
  { image: 'adam-new-c7s4.webp', alt: 'A path toward light.', tint: ['#090B10', '#191310'] },
] as const

// Scene-specific paintings are added as they are produced; remaining scenes
// retain their existing chapter art until their replacement is ready.
const sceneArt: Record<string, { image: string; alt: string }> = {
  '1-0': { image: 'iblis-noir-c01s00.webp', alt: 'Golden light falling on clay beneath a dark sky.' },
  '1-1': { image: 'iblis-noir-c01s01.webp', alt: 'An ember-red flame among dark stone.' },
  '1-2': { image: 'iblis-noir-c01s02.webp', alt: 'An amber-lit threshold in a stone passage.' },
  '2-0': { image: 'iblis-noir-c02s00.webp', alt: 'Clay and a fiery reflection in a pool.' },
  '2-1': { image: 'iblis-noir-c02s01.webp', alt: 'Clay beside a glowing flame.' },
  '2-2': { image: 'iblis-noir-c02s02.webp', alt: 'A glowing ember beyond an open stone gateway.' },
  '3-0': { image: 'iblis-noir-c03s00.webp', alt: 'Sand and an amber glimmer on dark stone.' },
  '3-1': { image: 'iblis-noir-c03s01.webp', alt: 'A path lit in amber with shadows on either side.' },
  '3-2': { image: 'iblis-noir-c03s02.webp', alt: 'A band of golden light across a rocky landscape.' },
  '4-0': { image: 'iblis-noir-c04s00.webp', alt: 'An emerald leaf in a peaceful garden.' },
  '4-1': { image: 'iblis-noir-c04s01.webp', alt: 'A shadow across a garden path and an amber-lit leaf.' },
  '4-2': { image: 'iblis-noir-c04s02.webp', alt: 'Garden trees fading into mist around an emerald leaf.' },
  '5-0': { image: 'iblis-noir-c05s00.webp', alt: 'Crimson light curling toward a garden leaf.' },
  '5-1': { image: 'iblis-noir-c05s01.webp', alt: 'Two leaves encircled by a thread of amber light.' },
  '5-2': { image: 'iblis-noir-c05s02.webp', alt: 'Fallen leaves and a scarlet ripple in a pool.' },
  '6-0': { image: 'iblis-noir-c06s00.webp', alt: 'Two leaves on rain-washed earth beneath golden light.' },
  '6-1': { image: 'iblis-noir-c06s01.webp', alt: 'A green shoot in warm light on rain-washed stone.' },
  '6-2': { image: 'iblis-noir-c06s02.webp', alt: 'A winding mountain path toward a golden horizon.' },
  '7-0': { image: 'iblis-noir-c07s00.webp', alt: 'A crimson reflection on a storm-dark sea.' },
  '7-1': { image: 'iblis-noir-c07s01.webp', alt: 'Two empty chairs separated by a line of amber light.' },
  '7-2': { image: 'iblis-noir-c07s02.webp', alt: 'An amber lamp lighting a quiet street between two doorways.' },
  '8-0': { image: 'iblis-noir-c08s00.webp', alt: 'An oil lamp illuminating sacks of grain in a storeroom.' },
  '8-1': { image: 'iblis-noir-c08s01.webp', alt: 'Moonlight and shadow in a storeroom of grain.' },
  '8-2': { image: 'iblis-noir-c08s02.webp', alt: 'Golden light at the bedside in a quiet room at night.' },
  '9-0': { image: 'iblis-noir-c09s00.webp', alt: 'A knotted rope beside a bed in the first light of dawn.' },
  '9-1': { image: 'iblis-noir-c09s01.webp', alt: 'Golden light entering a quiet stone alcove.' },
  '9-2': { image: 'iblis-noir-c09s02.webp', alt: 'Shadows receding from a golden-lit doorway.' },
  '10-0': { image: 'iblis-noir-c10s00.webp', alt: 'An empty prayer mat in golden dawn light.' },
  '10-1': { image: 'iblis-noir-c10s01.webp', alt: 'A red reflection on a staircase fading into shadow.' },
  '10-2': { image: 'iblis-noir-c10s02.webp', alt: 'A golden path leading out of a stone labyrinth.' },
  '11-0': { image: 'iblis-noir-c11s00.webp', alt: 'A crossroads between a golden horizon and a shadowed path.' },
  '11-1': { image: 'iblis-noir-c11s01.webp', alt: 'A red thread of light fading through stone arches.' },
  '11-2': { image: 'iblis-noir-c11s02.webp', alt: 'A faint ember on the edge of a broken bridge.' },
  '12-0': { image: 'iblis-noir-c12s00.webp', alt: 'A green shoot in the golden dawn on rain-soaked earth.' },
  '12-1': { image: 'iblis-noir-c12s01.webp', alt: 'An oil lamp glowing in a stone shelter from the rain.' },
  '12-2': { image: 'iblis-noir-c12s02.webp', alt: 'A winding path toward a golden horizon.' },
}

function sourceRefs(sources: string): Ref[] {
  return sources.split(';').map((raw) => {
    const source = raw.trim().replace(/–/g, '-')
    const quran = source.match(/^(?:Qur[’']an\s+)?(\d+:\d+(?:-\d+)?)$/)
    const muslim = source.match(/^Sahih Muslim (\d+[a-z]?)$/)
    const bukhari = source.match(/^Sahih al-Bukhari (\d+[a-z]?)$/)
    const tafsir = source.match(/^Ibn Kathīr, tafsir on (\d+:\d+(?:-\d+)?)$/)
    if (quran) return { work: 'Qur’an', loc: quran[1], degree: 'quran' }
    if (bukhari) return { work: 'Ṣaḥīḥ al-Bukhārī', loc: bukhari[1], degree: 'sahih', url: `https://sunnah.com/bukhari:${bukhari[1]}` }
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
  blurb: 'The refusal, the whisper, and the way back to Allah. The English script draws on the Qur’an and ṣaḥīḥ hadith. Quoted dialogue is paraphrased.',
  cover: 'iblis-shelf.webp',
  accent: '#958397',
  section: 'unseen',
  narrationCredit,
  status: 'ready',
  chapters: drafts.map((draft, i) => ({
    id: `iblis-v3-${i + 1}`,
    title: draft.title,
    kicker: `Chapter ${roman[i]}`,
    tint: [...art[i].tint],
    audioLanguages: ['en'],
    narrationCredit,
    scenes: draft.scenes.map((scene, j) => ({
      id: `iblis-v3-${i + 1}-${j + 1}`,
      image: sceneArt[`${i + 1}-${j}`]?.image ?? art[i].image,
      alt: sceneArt[`${i + 1}-${j}`]?.alt ?? art[i].alt,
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

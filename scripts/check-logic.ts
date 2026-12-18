// Exercise the pure logic that has no DOM dependency.
import { verseText, NUH_VERSES } from '../src/data/verses'
import { categories, allChapters, chapterById, chapterNarrationLanguage, nextChapter, nextQueuedChapter, playableChapters, readyStories, stories } from '../src/data/stories'
import { libraryCategories } from '../src/data/libraryCategories'
import { estimateSpan, quoteSpans, speechSpans, splitSentences } from '../src/lib/quotes'
import { findSilences, lineUp, silenceEndingNear, silenceStartingNear } from '../src/lib/silences'
import { sentenceStart } from '../src/lib/resume'
import { autoplayGap } from '../src/lib/autoplay'
import { loadProgress, saveProgress } from '../src/lib/store'

// Every story's script is checked, whether its season is currently unlocked.
const scriptChapters = stories.flatMap((s) => s.chapters)

// sharp is loaded once, before any check that samples a painting.
const sharp = (await import('sharp')).default

// The hero's primary codec. Declared up here because checks that sample the
// hero need it long before the ladder is read.
const HERO_EXT = 'webp'

let fail = 0
const ok = (name: string, cond: boolean, extra = '') => {
  if (!cond) { fail++; console.log('FAIL', name, extra) } else console.log('ok  ', name, extra)
}

// 1. every quran citation in the season resolves to verse text
let cites = 0, missing = 0
for (const c of allChapters) for (const s of c.scenes)
  for (const r of s.refs) if (r.degree === 'quran') {
    cites++
    if (!verseText(r.loc)) { missing++; console.log('   missing verse', r.loc, c.id) }
  }
ok('every Qur an citation resolves', missing === 0, `${cites} citations`)

// 2. sentence split + proportional walk used by the highlight
const readingIndex = (text: string, elapsed: number, duration: number) => {
  if (duration <= 0) return 0
  const parts = text.split(/(?<=[.!?])\s+/).filter(Boolean)
  if (parts.length < 2) return 0
  const total = parts.reduce((n, p) => n + p.length, 0)
  const target = Math.max(0, Math.min(1, elapsed / duration)) * total
  let acc = 0
  for (let i = 0; i < parts.length; i++) {
    acc += parts[i].length
    if (target < acc) return i
  }
  return parts.length - 1
}
// sentences are 4, 8 and 18 characters, so they occupy 0-13%, 13-40% and 40-100%
const probe = 'One. Two two. Three three three.'
ok('start lands on sentence 1', readingIndex(probe, 0, 10) === 0)
ok('one fifth in lands on sentence 2', readingIndex(probe, 2, 10) === 1, `got ${readingIndex(probe, 2, 10)}`)
ok('halfway lands on sentence 3', readingIndex(probe, 5, 10) === 2, `got ${readingIndex(probe, 5, 10)}`)
ok('end lands on last sentence', readingIndex(probe, 10, 10) === 2)
ok('single sentence never splits', readingIndex('Just one line here', 1, 4) === 0)

// 3. search normalisation folds the diacritics the script uses
const normalise = (s: string) => s.toLowerCase()
  .replace(/[’‘]/g, "'").replace(/[ūú]/g, 'u').replace(/[āá]/g, 'a')
  .replace(/[īí]/g, 'i').replace(/[ṣš]/g, 's').replace(/[ḥ]/g, 'h')
  .replace(/[ḍ]/g, 'd').replace(/[ṭ]/g, 't').replace(/[ẓ]/g, 'z')
  .replace(/[ʿʾ']/g, '')
ok('Yusuf folds to yusuf', normalise('Yūsuf') === 'yusuf', normalise('Yūsuf'))
ok('Sahih folds to sahih', normalise('Ṣaḥīḥ') === 'sahih', normalise('Ṣaḥīḥ'))
ok('Qur an apostrophe folds', normalise("Qur’an") === 'quran', normalise("Qur’an"))

// 4. a real search actually finds the shirt and the stars
const norm = normalise
const find = (q: string) => {
  const out: string[] = []
  for (const c of allChapters) for (const s of c.scenes) {
    if (norm(s.text).includes(norm(q))) out.push(`${c.id}/${s.id}`)
  }
  return out
}
for (const q of ['shirt', 'well', 'prison', 'stars', 'dream', 'patience']) {
  const hits = find(q)
  ok(`search "${q}" finds something`, hits.length > 0, `${hits.length} scenes`)
}
ok('search for nonsense finds nothing', find('zzzzqqq').length === 0)

// 5. sleep gain curve: full until the fade window, then linear to zero
const FADE = 20
const gain = (left: number) => left <= 0 ? 0 : left >= FADE ? 1 : left / FADE
ok('gain full before fade', gain(60) === 1)
ok('gain at fade edge', gain(20) === 1)
ok('gain halfway through fade', Math.abs(gain(10) - 0.5) < 1e-9)
ok('gain zero at the mark', gain(0) === 0)

// 6. every nightly chapter resolves to a distinct opening painting, because the
// season map draws its bars from them
const opens = allChapters.map((c) => c.scenes[0].image)
ok('every night has an opening image', opens.every(Boolean), opens.length + ' nights')
ok('no night reuses another night opening', new Set(opens).size === opens.length, opens.join(' '))

// 7. Hinglish is a complete Roman-script narration, parallel to English.
const noHinglish = allChapters.flatMap((c) => c.scenes.filter((s) => !s.textHi).map((s) => `${c.id}/${s.id}`))
ok('every scene has Hinglish script', noHinglish.length === 0, noHinglish.join(', '))

// 8. the reader must never be handed a night that answers to nothing
ok('every chapter id is unique', new Set(allChapters.map((c) => c.id)).size === allChapters.length)

// 9. completion must require reaching the end, not merely standing on the last
// scene. This mirrors the test in usePlayer, which used to mark a night done
// the moment you paused on its final scene.
const isDone = (sceneIndex: number, sceneCount: number, progress: number) =>
  sceneIndex >= sceneCount - 1 && progress >= 0.999
ok('paused mid final scene is not finished', isDone(4, 5, 0.4) === false)
ok('final scene at the end is finished', isDone(4, 5, 1) === true)

// 10. every night opening is a file that actually ships
const fsMod = require('node:fs') as typeof import('node:fs')
const shipped = new Set(fsMod.readdirSync('public/assets/scenes'))
const missingArt = opens.filter((o) => !shipped.has(o))
ok('every night opening image ships', missingArt.length === 0, missingArt.join(', '))

// Hud is staged for Season 2. Its status controls whether this is a locked
// staging build or an unlocked test build, so the same checks can verify both.
const hudStory = stories.find((s) => s.id === 'hud')
const hudChapters = hudStory?.chapters ?? []
const hudScenes = hudChapters.flatMap((c) => c.scenes)
const hudUnlocked = hudStory?.status === 'ready'
const hudOnShelf = readyStories.some((s) => s.id === 'hud')
const hudPlayableNights = allChapters.filter((c) => c.storyId === 'hud').length
const hudMissingRefs = hudScenes.flatMap((s) => s.refs.filter((r) => r.degree === 'quran' && !verseText(r.loc)).map((r) => r.loc))
const hudMissingArt = hudScenes.map((s) => s.image).filter((image) => !shipped.has(image))
ok('Hud draft has five chapters and 25 scenes', hudChapters.length === 5 && hudScenes.length === 25, `${hudChapters.length} chapters, ${hudScenes.length} scenes`)
ok('Hud shelf and playable nights follow its status',
  hudOnShelf === hudUnlocked && hudPlayableNights === (hudUnlocked ? hudChapters.length : 0),
  `${hudStory?.status}, ${hudPlayableNights} playable nights`)
ok('Hud site page and artwork follow its status',
  fsMod.existsSync('site/stories/hud/index.html') === hudUnlocked &&
    fsMod.existsSync('site/assets/scenes/hud-ahqaf.jpg') === hudUnlocked)
const adamStory = stories.find((s) => s.id === 'adam')
ok('Adam is unlocked with seven playable chapters',
  adamStory?.status === 'ready' && readyStories.some((s) => s.id === 'adam') &&
    allChapters.filter((c) => c.storyId === 'adam').length === 7)
const nuhStory = stories.find((s) => s.id === 'nuh')
ok('Nuh remains locked', nuhStory?.status === 'soon' &&
  !readyStories.some((s) => s.id === 'nuh') && !allChapters.some((c) => c.storyId === 'nuh'))
ok('site pages follow Adam and Nuh availability',
  fsMod.existsSync('site/stories/adam/index.html') && !fsMod.existsSync('site/stories/nuh/index.html'))
ok('Hud draft has Roman Hinglish for every English scene', hudScenes.every((s) => !!s.textHi))
const hudClips = hudChapters.flatMap((c) => c.scenes.flatMap((_, i) => [
  `public/audio/en/${c.id}-${i}.mp3`,
  `public/audio/hi/${c.id}-${i}.mp3`,
]))
const missingHudClips = hudClips.filter((file) => !fsMod.existsSync(file))
ok('Hud has all 50 staged narration clips', hudClips.length === 50 && missingHudClips.length === 0,
  missingHudClips.join(', '))
ok('every Hud night names what was left out', hudChapters.every((c) => (c.leftOut?.length ?? 0) > 0),
  hudChapters.map((c) => c.leftOut?.length ?? 0).join(' '))
ok('every Hud Qur’an citation resolves to Uthmani verse text', hudMissingRefs.length === 0, hudMissingRefs.join(', '))
ok('every Hud scene painting ships', hudMissingArt.length === 0, hudMissingArt.join(', '))
ok('Hud chapter opening paintings are distinct', new Set(hudChapters.map((c) => c.scenes[0]?.image)).size === hudChapters.length)

// Iblīs uses the shared Player, but remains outside the Prophets shelf and autoplay chain.
const iblisDraft = stories.find((story) => story.id === 'iblis')
const iblisChapters = iblisDraft?.chapters ?? []
const iblisScenes = iblisChapters.flatMap((chapter) => chapter.scenes)
const iblisBadRefs = iblisScenes.flatMap((scene) => scene.refs
  .filter((ref) => !(ref.degree === 'quran' && ref.work === 'Qur’an' && verseText(ref.loc)) &&
    !(ref.degree === 'sahih' && ((ref.work === 'Ṣaḥīḥ Muslim' && /^(?:776|2996|2813b|81a|134a|132a)$/.test(ref.loc)) || (ref.work === 'Ṣaḥīḥ al-Bukhārī' && /^(?:1142|2311|3276|3281|3282)$/.test(ref.loc)))) &&
    !(ref.degree === 'tafsir' && ref.work === 'Tafsīr Ibn Kathīr' && verseText(ref.loc.replace(/^on /, ''))))
  .map((ref) => `${scene.id}:${ref.work} ${ref.loc}`))
const iblisManifest = JSON.parse(fsMod.readFileSync('public/audio/manifest.json', 'utf8')) as Record<string, { file: string; scene: number; duration: number }[]>
const iblisPublicAudio = ['en', 'hi'].flatMap((lang) => fsMod.readdirSync(`public/audio/${lang}`).filter((file) => file.startsWith('iblis-')))
ok('Iblis has twelve English chapters',
  iblisChapters.length === 12 && iblisChapters.every((chapter) => chapter.scenes.length === 3) &&
  iblisScenes.every((scene) => !!scene.text.trim() && !scene.textHi),
  `${iblisChapters.length} chapters · ${iblisScenes.length} scenes`)
ok('Iblis resolves Qur’an citations and labels sahih hadith separately',
  iblisBadRefs.length === 0 && iblisScenes.every((scene) => scene.refs.length > 0) &&
  ['quran', 'sahih'].every((degree) => iblisScenes.some((scene) => scene.refs.some((ref) => ref.degree === degree))),
  iblisBadRefs.join(' '))
ok('every Iblis chapter names what the source does not establish',
  iblisChapters.every((chapter) => (chapter.leftOut?.length ?? 0) > 0))
ok('all Iblis chapters have distinct existing symbolic art',
  new Set(iblisChapters.map((chapter) => chapter.scenes[0]?.image)).size === iblisChapters.length &&
  iblisScenes.every((scene) => fsMod.existsSync(`public/assets/scenes/${scene.image}`)))
ok('Iblis is addressable by the shared player outside the Prophets shelf',
  iblisDraft?.status === 'ready' && iblisDraft.section === 'unseen' &&
  !readyStories.some((story) => story.id === 'iblis') &&
  !allChapters.some((chapter) => chapter.storyId === 'iblis') &&
  iblisChapters.every((chapter) => chapterById(chapter.id)?.storyId === 'iblis') &&
  playableChapters.filter((chapter) => chapter.storyId === 'iblis').length === 12)
const iblisFirst = chapterById('iblis-v3-1')!
const yusufFirst = chapterById('yusuf-1')!
ok('Iblis intra-season next and queue do not cross into Prophets autoplay',
  nextChapter('iblis-v3-1')?.id === 'iblis-v3-2' && nextChapter('iblis-v3-12') === undefined &&
  nextChapter(allChapters.at(-1)!.id) === undefined &&
  nextQueuedChapter(iblisFirst, ['yusuf-2', 'iblis-v3-3'])?.id === 'iblis-v3-3' &&
  nextQueuedChapter(yusufFirst, ['iblis-v3-3', 'yusuf-2'])?.id === 'yusuf-2')
ok('Iblis plays English without changing the preferred language for other stories',
  chapterNarrationLanguage(iblisFirst, 'hi') === 'en' &&
  chapterNarrationLanguage(iblisFirst, 'en') === 'en' &&
  chapterNarrationLanguage(yusufFirst, 'hi') === 'hi')
ok('Iblis has exactly one measured English clip per matching scene and no Hinglish',
  iblisPublicAudio.length === iblisScenes.length &&
  Object.keys(iblisManifest).filter((key) => key.startsWith('en/iblis-')).length === iblisChapters.length &&
  !Object.keys(iblisManifest).some((key) => key.startsWith('hi/iblis-')) &&
  iblisChapters.every((chapter) => {
    const clips = iblisManifest[`en/${chapter.id}`] ?? []
    return chapter.audioLanguages?.join(',') === 'en' && clips.length === chapter.scenes.length &&
      clips.every((clip, index) => clip.file === `${chapter.id}-${index}.mp3` &&
        clip.scene === index && Number.isFinite(clip.duration) && clip.duration > 0 &&
        fsMod.existsSync(`public/audio/en/${clip.file}`))
  }),
  `${iblisPublicAudio.length} English clips`)
ok('Iblis chapter audio runs three to four minutes', iblisChapters.every((chapter) => {
  const seconds = (iblisManifest[`en/${chapter.id}`] ?? []).reduce((sum, clip) => sum + clip.duration, 0)
  return seconds >= 180 && seconds <= 240
}))
const categorySource = fsMod.readFileSync('src/screens/Categories.tsx', 'utf8')
const sharedPlayerSource = fsMod.readFileSync('src/components/Player.tsx', 'utf8')
const playerAppSource = fsMod.readFileSync('src/QasasApp.tsx', 'utf8')
ok('Iblis routes from the same chapter cards as Yusuf to the shared Player and back',
  libraryCategories.some((category) => category.id === 'iblis' && category.status === 'available') &&
    categorySource.includes("if (categoryId === 'iblis') return <ChapterCollection") &&
    categorySource.includes('onOpen={onOpenChapter}') &&
    playerAppSource.includes('onOpenChapter={openChapter}') &&
    playerAppSource.includes('<Player key={playerChapter.id} chapter={playerChapter}') &&
    playerAppSource.includes("navigate({ name: 'category', id: 'iblis' })") &&
    !playerAppSource.includes('ScriptReader'))
ok('Iblis uses shared playback with script citations and a fixed English indicator',
  sharedPlayerSource.includes('nextQueuedChapter(chapter, queue)') &&
  sharedPlayerSource.includes('Reveal verse') && sharedPlayerSource.includes('What we left out') &&
  sharedPlayerSource.includes('English narration only') &&
  /chapterNarrationLanguage\(chapterById\(chapterId\), langStore.get\(\)\)/.test(fsMod.readFileSync('src/lib/audioEngine.ts', 'utf8')))

ok('Iblis collection credits the new AI narration',
  iblisDraft?.narrationCredit === 'AI-generated English narration' &&
  iblisChapters.every((chapter) => chapter.narrationCredit === iblisDraft.narrationCredit) &&
  categorySource.includes('titleCredit={iblisStory.narrationCredit}') &&
  sharedPlayerSource.includes('{chapter.narrationCredit}'))
ok('Iblis dialogue is marked for hall echo',
  iblisChapters.every((chapter) => chapter.scenes.some((scene) => quoteSpans(scene.text).length > 0)) &&
  iblisScenes.every((scene) => (scene.text.match(/"/g)?.length ?? 0) % 2 === 0))

// 10a. every Hūd painting keeps its one fluorescent thing.
//
// The rule is black-and-white oil with a single colour glowing inside the
// frame. The set shipped once as sepia desert scenes and nothing caught it:
// they were valid files with the right names and sizes, and a warm photograph
// passes every structural check there is. So the check measures the paint.
//
// Two numbers per frame, both taken from the 16:11 crop the player actually
// draws rather than the 16:9 master, because a glow can survive the file and
// die in the card:
//
//   glow  the share of pixels above chroma 70 out of 255. A confident frame
//         runs 1% to 5%; a sepia wash of the same darkness scores under 0.1%.
//   peak  the most saturated pixel. Neon paint reaches 147 to 255; a tinted
//         photograph tops out near 100.
//
// Both have to clear the floor, so neither an overall warm cast nor a single
// stray hot pixel can pass for a lit object.
{
  const hudArt = [...new Set(hudScenes.map((s) => s.image))]
  const sepia = hudArt.filter((image) => fsMod.existsSync(`public/assets/scenes/${image}`))
  const lost: string[] = []
  const report: string[] = []
  for (const image of sepia) {
    const { data, info } = await sharp(`public/assets/scenes/${image}`)
      .resize(640, 440, { fit: 'cover', position: 'centre' })
      .removeAlpha().raw().toBuffer({ resolveWithObject: true })
    const C = info.channels
    const total = info.width * info.height
    let lit = 0
    let peak = 0
    for (let i = 0; i < total; i++) {
      const k = i * C
      const chroma = Math.max(data[k], data[k + 1], data[k + 2]) - Math.min(data[k], data[k + 1], data[k + 2])
      if (chroma > 70) lit++
      if (chroma > peak) peak = chroma
    }
    const share = lit / total
    report.push(`${image} ${(share * 100).toFixed(1)}% / ${peak}`)
    if (share < 0.005 || peak < 120) lost.push(`${image} ${(share * 100).toFixed(2)}% peak ${peak}`)
  }
  ok('every Hud painting keeps one fluorescent thing', lost.length === 0, lost.join(', ') || report.join(', '))
}

// 10b. every Adam painting is monochrome with one lit thing, not a tint.
//
// Adam is guarded by a different measurement from Hūd, and the reason is worth
// recording because it cost a false start. Two Adam scenes are white-light: the
// stone ranks lit in their cracks, and the pale road with its watchers. Pure
// white is chroma 0, so a saturation threshold — the Hūd test — measures those
// frames at 0% colour and fails genuinely luminescent art. A luminance-excess
// metric was tried instead and rejected: it scored the old abstract frames
// higher than the repaint, because it measures brightness, not whether a frame
// is somewhere you could stand.
//
// What does separate the two is the whole-frame mean chroma. A tinted
// photograph is warm from edge to edge; a monochrome painting with one lit
// object is neutral except at that object. Measured on the sets we have:
//
//   the sepia Hūd frames this project shipped by mistake   mean 24.0
//   the Hūd repaint                                        mean 10.6
//   Adam, repainted                                        mean ~10
//
// So the ceiling is 18. It cannot prove a frame has a glow — no cheap metric
// distinguishes a lit white road from a white light effect, and this check does
// not pretend to — but it does catch the failure that actually happened here,
// a whole set drifting warm.
{
  const adamArt = [...new Set(
    stories.find((s) => s.id === 'adam')?.chapters.flatMap((c) => c.scenes.map((s) => s.image)) ?? [],
  )].filter((image) => fsMod.existsSync(`public/assets/scenes/${image}`))
  const tinted: string[] = []
  const report: string[] = []
  for (const image of adamArt) {
    const { data, info } = await sharp(`public/assets/scenes/${image}`)
      .resize(240).removeAlpha().raw().toBuffer({ resolveWithObject: true })
    const C = info.channels
    const total = info.width * info.height
    let sum = 0
    for (let i = 0; i < total; i++) {
      const k = i * C
      sum += Math.max(data[k], data[k + 1], data[k + 2]) - Math.min(data[k], data[k + 1], data[k + 2])
    }
    const chroma = sum / total
    report.push(`${image} ${chroma.toFixed(1)}`)
    if (chroma > 18) tinted.push(`${image} ${chroma.toFixed(1)}`)
  }
  ok('every Adam painting is monochrome, not tinted', tinted.length === 0, tinted.join(', ') || `${adamArt.length} frames, ${report.join(', ')}`)
}

// 10c. every Nūḥ painting is monochrome, not tinted — and Nūḥ's frame is Nūḥ's.
//
// Nūḥ failed in the opposite direction from Hūd. Its frames were not warm, they
// were cold: grey-blue across the whole picture, with peaks of chroma between 25
// and 92, so the oven fire and the seams of the ark were dull embers. Same guard
// as Adam, same ceiling, because it is the whole-frame mean that catches a set
// drifting in either direction.
//
// The second assertion is the one that matters for maintenance. The Nūḥ season
// used to show a painting called adam-light.png. It was never Adam's; it was
// referenced five times inside the Nūḥ chapters, and the name is exactly what
// made it look like Adam's when this work started. It is now nuh-light.png, and
// the check keeps the old name from coming back.
{
  const nuhArt = [...new Set(
    stories.find((s) => s.id === 'nuh')?.chapters.flatMap((c) => c.scenes.map((s) => s.image)) ?? [],
  )].filter((image) => fsMod.existsSync(`public/assets/scenes/${image}`))
  const tinted: string[] = []
  const report: string[] = []
  for (const image of nuhArt) {
    const { data, info } = await sharp(`public/assets/scenes/${image}`)
      .resize(240).removeAlpha().raw().toBuffer({ resolveWithObject: true })
    const C = info.channels
    const total = info.width * info.height
    let sum = 0
    for (let i = 0; i < total; i++) {
      const k = i * C
      sum += Math.max(data[k], data[k + 1], data[k + 2]) - Math.min(data[k], data[k + 1], data[k + 2])
    }
    const chroma = sum / total
    report.push(`${image} ${chroma.toFixed(1)}`)
    if (chroma > 18) tinted.push(`${image} ${chroma.toFixed(1)}`)
  }
  ok('every Nuh painting is monochrome, not tinted', tinted.length === 0, tinted.join(', ') || `${nuhArt.length} frames, ${report.join(', ')}`)

  const nuhSources = `${fsMod.readFileSync('src/data/stories.ts', 'utf8')}`
  ok('the Nuh season no longer borrows a frame named for Adam',
    !nuhSources.includes("'adam-light") && !fsMod.existsSync('public/assets/scenes/adam-light.png') &&
      nuhArt.includes('nuh-light.png'),
    nuhArt.includes('nuh-light.png') ? 'nuh-light.png ships in its place' : 'nuh-light.png is missing')
}

// 10d. The user controls the gap for both queued and sequential chapters.
ok('chapter gap in milliseconds', autoplayGap(0) === 0 && autoplayGap(2) === 2000 && autoplayGap(5) === 5000)
ok('resume follows aligned sentences', sentenceStart('One. Two.', 8, 10, [[0, 6], [7, 10]]) === 7)
ok('resume falls back to weighted sentences', sentenceStart('One. One.', 8, 10) === 5)
ok('the app handles completion for full and mini players',
  playerAppSource.includes('audio.onChapterEnd = id =>') &&
  playerAppSource.includes('autoplayGap(prefsStore.get().chapterGap)'))

// 11. switching language mid night must hold the reader's place.
//
// usePlayer fires two effects when the language changes: one calls load()
// because `lang` is in its deps, and one calls reloadForLanguage(), which
// remembers the scene so it can be restored. Whichever order they run in, a
// language switch used to reset the scene index to 0 because load() reset it
// before the remembered scene could be reapplied. The engine now takes a
// pending resume into account when it finishes loading.
const sceneAfterLangSwitch = (remembered: number | null, sceneCount: number) => {
  if (remembered === null) return 0
  return Math.max(0, Math.min(remembered, sceneCount - 1))
}
ok('a language switch keeps scene 3 of 5', sceneAfterLangSwitch(3, 5) === 3)
ok('a language switch keeps the last scene', sceneAfterLangSwitch(4, 5) === 4)
ok('a fresh night still starts at scene 1', sceneAfterLangSwitch(null, 5) === 0)
ok('a remembered scene past the end is clamped', sceneAfterLangSwitch(9, 5) === 4)

// 12. the source actually uses that guard: a check that cannot drift away from
// the code it is describing.
const engineSrc = fsMod.readFileSync('src/lib/audioEngine.ts', 'utf8')
ok(
  'the engine records a pending resume on language switch',
  // The pending resume now carries the offset into the scene as well, so a
  // switch does not drop the reader back to the top of the section. Checked
  // behaviourally in check 26; this only guards the shape.
  /reloadForLanguage\(\) \{[\s\S]{0,750}?this\.resumeAfterLoad = \{ scene, offset, (?:ratio, )?playing: wasPlaying \}/.test(engineSrc),
)
ok(
  'load() applies the pending resume instead of scene zero',
  /const resume = this\.resumeAfterLoad[\s\S]{0,900}?sceneIndex: startScene/.test(engineSrc),
)


// 13. Nuh is the first season that is not contained in one surah. His flood is
// told in 71, 11, 7, 29, 54, 23, 69 and 66, so a lookup keyed by bare verse
// number would collide. The pair must stay a pair.
const nuhSurahs = new Set(Object.keys(NUH_VERSES).map((k) => k.split(':')[0]))
ok('the Nuh verses span more than one surah', nuhSurahs.size >= 8, [...nuhSurahs].join(' '))
ok('Nuh verse keys are all surah:verse pairs', Object.keys(NUH_VERSES).every((k) => /^\d+:\d+$/.test(k)))
ok('the same verse number in two surahs stays distinct',
  verseText('11:44') !== verseText('54:11') && !!verseText('11:44') && !!verseText('54:11'))

// 14. Arabic in the reader is quoted, never typed. Every quoted span across
// every ready season must be a literal run of its own Uthmani verse in
// verses.ts, so a copy that drifted cannot ship as scripture.
const allVerseDrift: string[] = []
let allQuoted = 0
for (const s of readyStories) {
  for (const c of s.chapters) {
    for (const sc of c.scenes) {
      if (!sc.verse) continue
      allQuoted++
      const loc = sc.verse.ref.replace(/^Qur[’']an\s+/, '')
      const full = verseText(loc)
      if (!full || !full.includes(sc.verse.arabic)) allVerseDrift.push(`${c.id}/${loc}`)
    }
  }
}
ok('every quoted Arabic span across all ready seasons is an exact Uthmani substring', allVerseDrift.length === 0, `${allQuoted} quotes ${allVerseDrift.join(' ')}`)

// Also verify literal Uthmani substrings in Nuh source section specifically.
const nuhSrc = fsMod.readFileSync('src/data/stories.ts', 'utf8')
const nuhBlock = nuhSrc.slice(nuhSrc.indexOf('const nuh1: Chapter'), nuhSrc.indexOf('export const stories: Story[]'))
const drift: string[] = []
let quoted = 0
for (const m of nuhBlock.matchAll(/ref: 'Qur’an (\d+:\d+)',\s*\n\s*arabic: '([^']*)'/g)) {
  quoted++
  const full = verseText(m[1])
  if (!full || !full.includes(m[2])) drift.push(m[1])
}
ok('every Nuh quote is an exact run of its verse', drift.length === 0, `${quoted} quotes ${drift.join(' ')}`)

// 15. the season was asked for all six nights, and a short arc is the failure
// mode to catch, so the count is pinned rather than described.
const nuhChapters = stories.find((s) => s.id === 'nuh')?.chapters ?? []
ok('the Nuh season has six nights', nuhChapters.length === 6, `${nuhChapters.length} nights`)
ok('every Nuh night carries at least five scenes', nuhChapters.every((c) => c.scenes.length >= 5),
  nuhChapters.map((c) => c.scenes.length).join(' '))
ok('every Nuh night left something out', nuhChapters.every((c) => (c.leftOut?.length ?? 0) >= 3),
  nuhChapters.map((c) => c.leftOut?.length ?? 0).join(' '))

// 15b. Maryam follows the same rules across seven nights and seven surahs:
// every quoted Arabic span must be an exact substring of the Uthmani verse
// in verses.ts, every night must carry at least five scenes, and every night
// must name what was left out.
const maryamBlock = nuhSrc.slice(nuhSrc.indexOf('const maryam1: Chapter'), nuhSrc.indexOf('export const stories: Story[]'))
const maryamDrift: string[] = []
let maryamQuoted = 0
for (const m of maryamBlock.matchAll(/ref: 'Qur’an (\d+:\d+)',\s*\n\s*arabic: '([^']*)'/g)) {
  maryamQuoted++
  const full = verseText(m[1])
  if (!full || !full.includes(m[2])) maryamDrift.push(m[1])
}
ok('every Maryam quote is an exact run of its verse', maryamDrift.length === 0, `${maryamQuoted} quotes ${maryamDrift.join(' ')}`)

const maryamChapters = allChapters.filter((c) => c.id.startsWith('maryam-'))
ok('the Maryam season has seven nights', maryamChapters.length === 7, `${maryamChapters.length} nights`)
ok('every Maryam night carries at least five scenes', maryamChapters.every((c) => c.scenes.length >= 5),
  maryamChapters.map((c) => c.scenes.length).join(' '))
ok('every Maryam night left something out', maryamChapters.every((c) => (c.leftOut?.length ?? 0) >= 3),
  maryamChapters.map((c) => c.leftOut?.length ?? 0).join(' '))


// 16. a season that ships with silent scenes is the failure this pass can most
// easily produce, because narration is generated outside the code. Read the
// manifest the player actually loads and require a clip for every scene, in
// both scripts, for every night the shelf marks ready.
const manifest = JSON.parse(fsMod.readFileSync('public/audio/manifest.json', 'utf8')) as
  Record<string, { file: string; scene: number; duration: number }[]>
const silent: string[] = []
for (const c of allChapters) {
  for (const lang of ['en', 'hi']) {
    const list = manifest[`${lang}/${c.id}`]
    for (let i = 0; i < c.scenes.length; i++) {
      const clip = list?.find((x) => x.scene === i)
      if (!clip || !clip.file || clip.duration <= 0) silent.push(`${lang}/${c.id}/${i}`)
    }
  }
}
ok('every shipped scene has narration in both languages', silent.length === 0,
  silent.length ? `${silent.length} silent: ${silent.slice(0, 6).join(' ')}...` : 'all clips present')
ok('the manifest covers every night in both narration languages', allChapters.every((c) => manifest[`en/${c.id}`] && manifest[`hi/${c.id}`]))
const hudManifestKeys = Object.keys(manifest).filter((key) => /^[a-z]+\/hud-/.test(key))
ok('Hud audio manifest entries follow its status',
  hudManifestKeys.length === (hudUnlocked ? hudChapters.length * 2 : 0),
  `${hudManifestKeys.length} entries`)
const lockedManifestKeys = Object.keys(manifest).filter((key) => /^[a-z]+\/nuh-/.test(key))
ok('locked Nuh clips stay out of the playback manifest',
  lockedManifestKeys.length === 0, lockedManifestKeys.join(', '))
const hiIncomplete: string[] = []
for (const c of allChapters) {
  const list = manifest[`hi/${c.id}`]
  for (let i = 0; i < c.scenes.length; i++) {
    const clip = list?.find((x) => x.scene === i)
    if (!clip || !clip.file || clip.duration <= 0) hiIncomplete.push(`hi/${c.id}/${i}`)
    if (!c.scenes[i].textHi) hiIncomplete.push(`textHi:${c.id}/${i}`)
    else if (/[\u0600-\u06FF\u0900-\u097F]/.test(c.scenes[i].textHi!)) hiIncomplete.push(`script:${c.id}/${i}`)
  }
}
ok(`all ${allChapters.length} nights ship Roman Hinglish text and a Hinglish audio clip`, hiIncomplete.length === 0, hiIncomplete.join(', '))
ok('stories.ts contains zero Devanagari characters', !/[\u0900-\u097F]/.test(nuhSrc))
const playerUiSrc = fsMod.readFileSync('src/components/Player.tsx', 'utf8')
const cinemaCss = fsMod.readFileSync('src/components/cinema.css', 'utf8')
ok('Player frame clips scaled Ken Burns painting inside its stage',
  playerUiSrc.includes('className="noir-art"') && /\.noir-art \{[^}]*overflow:hidden/.test(cinemaCss) &&
  /@keyframes noir-drift[^}]*scale\(/.test(cinemaCss))
ok('Cinema respects reduced motion and the crossfade preference',
  cinemaCss.includes('prefers-reduced-motion:reduce') && playerUiSrc.includes("crossfade ? '1.4s' : '0s'"))

// 39a. the player mounts a window of paintings, not the whole night.
//
// Every frame used to be mounted at once. The scene art is about 520 KB of PNG
// each, so the heaviest night pulled 3.3 MB before narration began. The stage now
// mounts the current scene plus one behind and two ahead — the previous one has
// to stay for the 1400ms crossfade, and the ones ahead have to have arrived by
// the time their turn comes.
//
// The guard is structural on purpose: it reads the window expression out of the
// player and fails if the map stops being gated, so the full set cannot quietly
// come back. It also checks the accessor is still held for the whole night by
// downloads.focus(), which is what makes reading a frame back a local read and
// keeps offline playback intact.
{
  const windowed = /const mounted = useMemo\(/.test(playerUiSrc) &&
    /sceneIndex - 1; i <= player\.sceneIndex \+ 2/.test(playerUiSrc) &&
    /mounted\.has\(i\)/.test(playerUiSrc)
  ok('the player mounts only a window of paintings', windowed,
    windowed ? 'current, one behind, two ahead' : 'the whole night is mounted at once again')

  const downloadsSrc = fsMod.readFileSync('src/lib/downloads.ts', 'utf8')
  const holdsWholeNight = /focus\(chapterId: string[\s\S]*?pathsFor\(chapterId, lang\)/.test(downloadsSrc)
  ok('downloads.focus still holds every painting of the open night', holdsWholeNight,
    holdsWholeNight ? 'windowed mounting stays a local read' : 'focus no longer holds the night')
}
const settingsSrc = fsMod.readFileSync('src/screens/Settings.tsx', 'utf8')
ok('Settings exposes voice enhancements', ['Sanctuary echo','Spatial stereo','Clarity','Warmth','Night listening','Auto ducking'].every(label => settingsSrc.includes(label)))
ok('Player removes Cast drawer and exposes direct alternative language switches', !/Season Cast/.test(playerUiSrc) && /LANGS\.filter/.test(playerUiSrc))
ok('sanctuaryReverb uses decorrelated stereo ConvolverNode with normalize disabled', /normalize\s*=\s*false/.test(fsMod.readFileSync('src/lib/sanctuaryReverb.ts', 'utf8')))
ok('Search indexes Hinglish textHi alongside English', /scene\.textHi/.test(fsMod.readFileSync('src/screens/Search.tsx', 'utf8')))


// 17. the home screen must offer every ready season, not just the first.
// It used to read readyStories[0] throughout, with a literal prophet name and
// blurb, so two shipped seasons were invisible from the front door. Guard the
// shape rather than the pixels: the source must iterate the shelf and must not
// hardcode a season into the hero.
const homeSrc = fsMod.readFileSync('src/screens/Home.tsx', 'utf8')
ok('the shelf has more than one ready season to show', readyStories.length >= 3, `${readyStories.length} ready`)
ok('home renders the whole shelf, not index zero', /readyStories\.map\(/.test(homeSrc))
// The real defect was not an index, it was content: the hero used to carry a
// literal prophet name, a literal Arabic name and one season's blurb, so no
// amount of data would ever change it. The card-first redesign replaced the
// hero with FeatureChapter, which is fed a chapter, and the shelf is drawn
// straight from the story data. Guard that shape rather than the pixels.
ok('home no longer pins the hero to the first season', /const featured = resume \?\? allChapters\[0\]/.test(homeSrc))
ok('the hero arabic name comes from data, not a literal', !/[\u0600-\u06FF]{2,}/.test(homeSrc))
ok('every ready story is rendered from data', /readyStories\.map\(\(story\) => <StoryCard/.test(homeSrc) && /title=\{story\.prophet\}/.test(homeSrc))
ok('the story card count is derived from the data', /count=\{story\.chapters\.length\}/.test(homeSrc))

// The ordinary Yusuf season remains part of the Prophets collection.
const regularYusuf = readyStories.find((story) => story.id === 'yusuf')
ok('the regular Yusuf story remains available', !!regularYusuf && regularYusuf.chapters.length > 0 && allChapters.some((chapter) => chapter.storyId === 'yusuf'))
const audioManifest = JSON.parse(fsMod.readFileSync('public/audio/manifest.json', 'utf8')) as Record<string, { file: string; scene: number; duration: number }[]>
ok('regular audio manifest keys resolve to Prophets chapters', Object.keys(audioManifest)
  .filter((key) => !key.startsWith('en/iblis-'))
  .every((key) => {
    const [lang, chapterId] = key.split('/')
    return (lang === 'en' || lang === 'hi') && allChapters.some((chapter) => chapter.id === chapterId)
  }))
ok('audio manifest uses the ordinary scene audio layout', Object.values(audioManifest).flat().every((clip) => !('path' in clip)))

// A saved playhead is kept across a cold open.
const progressChapter = allChapters.find((chapter) => chapter.storyId === 'yusuf') ?? allChapters[0]!
const realLocalStorage = globalThis.localStorage
const realWindow = (globalThis as unknown as { window?: unknown }).window
const realFetch = globalThis.fetch
;(globalThis as unknown as { window?: unknown }).window = {}
globalThis.fetch = (async () => ({ ok: true, json: async () => ({}) })) as typeof fetch
try {
  const values = new Map<string, string>()
  globalThis.localStorage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value) },
    removeItem: (key: string) => { values.delete(key) },
  } as Storage
  saveProgress(progressChapter.id, 0, false, 125)
  const savedProgress = loadProgress()[progressChapter.id]
  ok('chapter progress keeps the playhead', savedProgress?.scene === 0 && savedProgress.elapsed === 125)
} finally {
  globalThis.localStorage = realLocalStorage
  ;(globalThis as unknown as { window?: unknown }).window = realWindow
  globalThis.fetch = realFetch
}
const usePlayerResumeSrc = fsMod.readFileSync('src/lib/usePlayer.ts', 'utf8')
ok('a chapter resumes from its saved playhead',
  /if \(savedElapsed > 0\) audio\.seekTo\(savedElapsed\)/.test(usePlayerResumeSrc) &&
    /saveProgress\(chapter\.id, snap\.sceneIndex, ended, snap\.elapsed\)/.test(usePlayerResumeSrc),
)


// 18. the removed sections must stay removed, and the widgets must exist.
// These were asked for by name, so a later edit that quietly restores a
// season-long nights list on the home screen is a regression, not a choice.
ok('home has no per-season chapters list', !/\{featured\.prophet\} · The Chapters/.test(homeSrc))
ok('home has no themes grid', !/categories\.map\(/.test(homeSrc))
ok('home has no per-season arc map', !/function SeasonMap/.test(homeSrc))
// The card-first redesign replaced the old Arc/Verse/Shuffle widgets with the
// FeatureChapter hero and the story grid. What must stay true is that the home
// screen offers the shelf and a way into a chapter, not that any one widget
// survives.
ok('home renders the feature chapter and the story grid', /<FeatureChapter\b/.test(homeSrc) && /<StoryCard\b/.test(homeSrc))
ok('home hands its chapters to the shared player', /<FeatureChapter[\s\S]{0,200}?onOpen=\{onOpenChapter\}/.test(homeSrc))


// 19. audio must only stop when the reader asks it to.
//
// Two instances of usePlayer run at once (player and mini player), and
// reopening a night remounted both, so an unguarded play() on mount restarted
// narration the reader had paused. The media element's own pause event also
// called pause(), which re-entered the engine. Neither may come back.
const engineNow = fsMod.readFileSync('src/lib/audioEngine.ts', 'utf8')
const usePlayerSrc = fsMod.readFileSync('src/lib/usePlayer.ts', 'utf8')
ok('the media pause event does not re-enter pause()', !/onPause:\s*\(\)\s*=>\s*this\.pause\(\)/.test(engineNow))
ok('mounting the player will not restart a paused night', /else if \(!live\.current\.playing\)/.test(usePlayerSrc) || !/void audio\.play\(\)/.test(usePlayerSrc))
ok('opening a verse does not touch playback', !/openVerse[\s\S]{0,200}?(pause\(|audio\.pause)/.test(fsMod.readFileSync('src/components/Player.tsx', 'utf8')))

// 20. the script scroller must leave room under the last block, or the tail of
// a night is unreachable at the bottom of the panel.
const playerSrc = fsMod.readFileSync('src/components/Player.tsx', 'utf8')
const libraryCssSrc = fsMod.readFileSync('src/app/library.css', 'utf8')
// The shelf card is a full-bleed painting with the title on a graduated
// shadow. If the shadow is dropped the title sits on open brushwork and
// becomes unreadable on light frames, and if the card goes back to a cropped
// photo half the frame is lost. Both are pinned here.
const cardsSrc = fsMod.readFileSync('src/components/LibraryCards.tsx', 'utf8')
ok('the chapter card runs the painting full bleed',
  /className="chapter-card chapter-card--wide/.test(cardsSrc))
ok('the chapter card title sits on a graduated shadow',
  /\.chapter-card--wide \.chapter-card__shade \{ position: absolute; inset: 0; background: linear-gradient\(0deg, #06070af7/.test(libraryCssSrc))
ok('the full-bleed card still sizes itself from its frame',
  /\.chapter-card--wide \.chapter-card__open \{[^}]*aspect-ratio: 4 \/ 3/.test(libraryCssSrc))
ok('the script panel has a tail gutter', /\.script-panel\s*\{[^}]*padding:\s*20px 22px 92px/.test(libraryCssSrc))
ok('the auto scroll is clamped to real scrollable height', /Math\.min\(Math\.max\(0, top\), max\)/.test(playerSrc))


// 21. every text colour in the theme must be legible on the ink ground.
//
// Five ad-hoc greys shipped for months at 1.85:1 to 2.91:1, well under the
// 4.5:1 that body text needs. They were invisible in review because nothing
// measured them, so this measures them.
const srgb = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const luminance = (hex: string) => {
  const h = hex.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => srgb(parseInt(h.slice(i, i + 2), 16) / 255))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m)
  return (x + 0.05) / (y + 0.05)
}
const ink = '#07080A'
for (const [name, hex] of [
  ['bone', '#E8E2D6'],
  ['ash', '#8C8A85'],
  ['muted', '#7E7B74'],
  ['ember', '#C9A227'],
] as [string, string][]) {
  const ratio = contrast(hex, ink)
  ok(`${name} is legible on ink`, ratio >= 4.5, `${ratio.toFixed(2)}:1`)
}
ok('ember passes AA for its size class', contrast('#C9A227', ink) >= 4.5)

// Read-along contrast and explicit resumption after wheel, touch, or key browsing.
const sentenceColor = (state: string) => libraryCssSrc
  .match(new RegExp(`\\.script-sentence\\[data-state='${state}'\\]\\s*\\{[^}]*?color:\\s*(#[0-9a-f]{6})`, 'i'))?.[1]
const activeColor = sentenceColor('active')
const pastColor = sentenceColor('past')
const upcomingColor = sentenceColor('upcoming')
ok('all read-along sentence states remain legible, with the active sentence brightest',
  !!activeColor && !!pastColor && !!upcomingColor &&
  [activeColor, pastColor, upcomingColor].every((color) => contrast(color, '#3a3835') >= 4.5) &&
  luminance(activeColor) > Math.max(luminance(pastColor), luminance(upcomingColor)) &&
  /aria-current=\{state === 'active'/.test(playerSrc))
ok('script artwork is softened separately from the original player painting',
  /<div className="script-stage__art" aria-hidden="true">/.test(playerSrc) &&
  /\.script-stage__art > img \{[^}]*filter: blur/.test(libraryCssSrc))
ok('manual script browsing blocks scene and sentence scrolling until explicitly resumed',
  (playerSrc.match(/!followingNarration\.current\)/g) ?? []).length >= 3 &&
  (playerSrc.match(/followingNarration\.current = true/g) ?? []).length === 1 &&
  /onWheel=.*pauseVoiceFollowing/.test(playerSrc) &&
  /onTouchMove=\{pauseVoiceFollowing\}/.test(playerSrc) &&
  /onKeyDown=.*[\s\S]{0,215}pauseVoiceFollowing/.test(playerSrc) &&
  /className="script-follow-pill" onClick=\{snapToVoice\}/.test(playerSrc) &&
  playerSrc.includes('Back to narration') && !playerSrc.includes('userScrollUntil'))

// 22. the ad-hoc greys must not come back, since the token above replaced them.
const uiFiles = ['src/QasasApp.tsx', ...['Home', 'Library', 'Search', 'Settings'].map((f) => `src/screens/${f}.tsx`),
  ...['Player', 'MiniPlayer', 'RefTag'].map((f) => `src/components/${f}.tsx`)]
const strayGreys = uiFiles.filter((f) => /#5C5A56|#4A4844|#3F3D38|#57554F|#4E4B46/.test(fsMod.readFileSync(f, 'utf8')))
ok('no off-palette greys remain', strayGreys.length === 0, strayGreys.join(' '))

// 23. a theme must not offer a season that has not shipped. Tapping one opens a
// page with nothing on it.
const libSrc = fsMod.readFileSync('src/screens/Library.tsx', 'utf8')
ok('the chapter browser lists only ready seasons', /readyStories\.map\(/.test(libSrc))


// 24. the app must be operable without sight, and readable without perfect eyes.
const cssSrc = fsMod.readFileSync('src/styles.css', 'utf8')
ok('there is a visible focus ring', /:focus-visible\s*\{[^}]*outline:\s*2px/.test(cssSrc))
const htmlSrc = fsMod.readFileSync('index.html', 'utf8')
ok('pinch zoom is not blocked', !/user-scalable=no/.test(htmlSrc))
ok('maximum-scale is not capped', !/maximum-scale/.test(htmlSrc))


// 25. going back must not rewind the night.
//
// The resume effect lives in usePlayer, which is mounted by both the player and
// the mini player and is remounted on every back press. It called cueScene()
// with the last saved scene each time, so leaving the player and returning
// rewound the audio to wherever progress was last written.
const engineSrc2 = fsMod.readFileSync('src/lib/audioEngine.ts', 'utf8')
const hookSrc = fsMod.readFileSync('src/lib/usePlayer.ts', 'utf8')
ok('cueScene refuses to move a night that is under way', /cueScene\(index: number\)[\s\S]{0,120}?this\.snap\.started/.test(engineSrc2))
ok('the engine tracks whether a night has started', /started: boolean/.test(engineSrc2) && /set\(\{ started: true \}\)/.test(engineSrc2))
ok('the resume effect bails once a night is under way', /if \(snap\.started\) \{[\s\S]{0,500}?return/.test(hookSrc))
ok('load() resets started only for a new night', /ready: false, playing: false, started: false/.test(engineSrc2))


// 25b. a night must not stop at the seam between two scenes.
//
// This is the failure that was reported: audio "getting stuck and stopping
// after scenes". Every scene used to be streamed at the moment it was needed,
// so each scene change was a fresh request, and a request that failed, or an
// element that stalled, ended the night with nothing to recover it.
//
// This drives the real engine and the real download store against a fake
// browser: clips come back as blobs, Cache Storage is a Map keyed by absolute
// URL, and the element can be told to run out, to refuse to start, to fail to
// load, or to stop advancing. It runs before anything else imports the engine,
// so the store's "what is already on the device" pass is exercised too.
{
  const g = globalThis as unknown as Record<string, unknown>
  const saved = {
    window: g.window,
    document: g.document,
    fetch: g.fetch,
    Audio: g.Audio,
    caches: g.caches,
    localStorage: g.localStorage,
    OfflineAudioContext: g.OfflineAudioContext,
  }
  const realSetTimeout = setTimeout
  const pause = (ms: number) => new Promise((r) => realSetTimeout(r, ms))
  // The engine's watchdog registers here; the test calls the ticks by hand so
  // "four seconds without the playhead moving" takes no four seconds.
  const ticks: (() => void)[] = []

  g.window = {
    setTimeout: (f: () => void, t: number) => realSetTimeout(f, t),
    clearTimeout,
    setInterval: (f: () => void) => {
      ticks.push(f)
      return ticks.length
    },
    clearInterval: () => {},
    addEventListener: () => {},
  }
  g.document = { baseURI: 'https://app.test/', addEventListener: () => {}, visibilityState: 'visible' }
  g.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} }

  const stores = new Map<string, Map<string, Response>>()
  const absolute = (p: string) => new URL(p, 'https://app.test/').href
  g.caches = {
    open: async (name: string) => {
      const store = stores.get(name) ?? new Map<string, Response>()
      stores.set(name, store)
      return {
        put: async (p: string, res: Response) => {
          store.set(absolute(p), res)
        },
        // A browser hands back a fresh Response every time, so clone here too.
        match: async (p: string) => store.get(absolute(p))?.clone(),
        keys: async () => [...store.keys()].map((url) => ({ url })),
        delete: async (p: string) => store.delete(absolute(p)),
      }
    },
    delete: async (name: string) => stores.delete(name),
  }

  const clips = (chapter: string, n: number) =>
    Array.from({ length: n }, (_, i) => ({ scene: i, file: `${chapter}-${i}.mp3`, duration: 10 }))
  const manifest: Record<string, { scene: number; file: string; duration: number }[]> = {}
  for (const c of allChapters) manifest[`en/${c.id}`] = clips(c.id, c.scenes.length)
  const fetched: string[] = []
  g.fetch = async (path: string) => {
    if (String(path).includes('manifest.json')) return { ok: true, json: async () => manifest }
    fetched.push(String(path))
    return new Response(new Blob([`clip:${path}`], { type: 'audio/mpeg' }), { status: 200 })
  }

  class ClipAudio {
    paused = true
    playbackRate = 1
    volume = 1
    duration = 10
    ended = false
    playCalls = 0
    pauseCalls = 0
    srcAssignments = 0
    /** The next N play() calls are refused, as a browser refuses a clip it cannot start. */
    refuseNext = 0
    /** The next N src assignments fail to load, and raise error. */
    failLoads = 0
    private source = ''
    private clock = 0
    private ready = false
    private pendingMeta = false
    private listeners: Record<string, (() => void)[]> = {}
    addEventListener(k: string, f: () => void) {
      ;(this.listeners[k] ||= []).push(f)
    }
    private fire(k: string) {
      ;(this.listeners[k] || []).forEach((f) => f())
    }
    get src() {
      return this.source
    }
    set src(v: string) {
      this.source = v
      this.srcAssignments++
      this.clock = 0
      this.ready = false
      this.pendingMeta = true
      this.ended = false
      if (this.failLoads > 0) {
        this.failLoads--
        realSetTimeout(() => this.fire('error'), 1)
      }
    }
    get currentTime() {
      return this.clock
    }
    set currentTime(v: number) {
      if (this.ready) this.clock = v
    }
    async play() {
      this.playCalls++
      if (this.refuseNext > 0) {
        this.refuseNext--
        this.paused = true
        throw new Error('NotSupportedError')
      }
      this.paused = false
      if (this.pendingMeta) {
        this.pendingMeta = false
        realSetTimeout(() => {
          this.ready = true
          this.fire('loadedmetadata')
        }, 2)
      }
    }
    pause() {
      this.paused = true
      this.pauseCalls++
    }
    /** What a real element does when its clip runs out. */
    finish() {
      this.ended = true
      this.fire('ended')
    }
  }
  g.Audio = ClipAudio

  const { audio: shared } = await import('../src/lib/audioEngine')
  const { downloads } = await import('../src/lib/downloads')
  const { prefsStore } = await import('../src/lib/prefs')
  const Engine = shared.constructor as new () => typeof shared
  const scenes = [
    { id: 'a', text: 'one' },
    { id: 'b', text: 'two' },
    { id: 'c', text: 'three' },
    { id: 'd', text: 'four' },
  ]
  const elOf = (e: typeof shared) => (e as unknown as { el: ClipAudio }).el
  const tickNow = () => ticks[ticks.length - 1]()
  /** Wait until the download queue has nothing left in it. */
  const idle = async () => {
    for (let i = 0; i < 200; i++) {
      const s = downloads.getSnapshot()
      if (s.active === 0 && s.queued === 0) return
      await pause(20)
    }
  }

  await downloads.clear()
  const engine = new Engine()
  await engine.load('yusuf-1', scenes, { title: 't', album: 'a' })
  await idle()

  const first = downloads.getSnapshot()
  ok('the night being read is saved to the device', first.chapters['yusuf-1'].state === 'ready',
    `${first.chapters['yusuf-1'].done}/${first.chapters['yusuf-1'].total} files`)
  ok('the two nights after it are saved too',
    first.chapters['yusuf-2'].state === 'ready' && first.chapters['yusuf-3'].state === 'ready')
  // A night further ahead may already have its paintings (artwork is shared
  // between nights), so its audio is what must not have been fetched.
  ok('nights further ahead are not fetched',
    first.chapters['yusuf-4'].state !== 'saving' && !fetched.some((p) => p.includes('/yusuf-4-')))

  await engine.play()
  await pause(20)
  const el = elOf(engine)
  ok('the first clip plays from the device, not the network', el.src.startsWith('blob:'), el.src.slice(0, 28))
  ok('the engine is playing', engine.getSnapshot().playing && !el.paused)

  let assigns = el.srcAssignments
  el.finish()
  await pause(30)
  ok('a scene change starts the next clip at once',
    engine.getSnapshot().sceneIndex === 1 && engine.getSnapshot().playing && !el.paused)
  ok('the next clip was already in memory', el.src.startsWith('blob:') && el.srcAssignments === assigns + 1)

  // The seam fails the way it used to: the next clip will not start.
  el.refuseNext = 2
  assigns = el.srcAssignments
  el.finish()
  await pause(1500)
  ok('a clip that refuses to start is retried, not dropped',
    engine.getSnapshot().sceneIndex === 2 && engine.getSnapshot().playing && !el.paused,
    `${el.playCalls} play attempts`)

  // The seam fails the other way: the next clip will not load.
  el.failLoads = 1
  assigns = el.srcAssignments
  el.finish()
  await pause(60)
  ok('a clip that fails to load is fetched again, not left hanging',
    engine.getSnapshot().sceneIndex === 3 && engine.getSnapshot().playing && el.srcAssignments === assigns + 2,
    `${el.srcAssignments - assigns} loads for one scene`)

  // Nothing is wrong with the element, but the playhead has stopped moving:
  // a suspended audio context, or a stall, leaves exactly this.
  assigns = el.srcAssignments
  for (let i = 0; i < 5; i++) tickNow()
  await pause(40)
  ok('audio that stops advancing is re-pointed, not left silent',
    el.srcAssignments > assigns && engine.getSnapshot().playing && !el.paused)

  // The element is paused behind the engine's back, as the system does when
  // something else takes the audio.
  el.pause()
  ok('the engine still believes it is playing', engine.getSnapshot().playing)
  for (let i = 0; i < 3; i++) tickNow()
  await pause(40)
  ok('an element paused behind the engine is started again', !el.paused && engine.getSnapshot().playing)

  // A clip that never plays must not hold the night for ever.
  el.refuseNext = 99
  el.failLoads = 99
  engine.jumpToScene(1)
  await pause(60)
  for (let i = 0; i < 30 && engine.getSnapshot().sceneIndex === 1; i++) {
    tickNow()
    await pause(40)
  }
  ok('a clip that will never play is stepped over', engine.getSnapshot().sceneIndex > 1,
    `now on scene ${engine.getSnapshot().sceneIndex + 1}`)
  el.refuseNext = 0
  el.failLoads = 0
  engine.pause()

  // The look-ahead is a preference, and must actually turn off.
  prefsStore.set('autoDownload', false)
  await downloads.clear()
  const quiet = new Engine()
  await quiet.load('yusuf-2', scenes, { title: 't', album: 'a' })
  await idle()
  const held = downloads.getSnapshot()
  ok('with saving switched off only the open night is fetched',
    held.chapters['yusuf-2'].state === 'ready' && held.chapters['yusuf-3'].state === 'idle')
  prefsStore.set('autoDownload', true)
  await idle()

  // Opening a prophet's page saves every night of that season, so whichever
  // night the reader picks starts at once.
  await downloads.clear()
  downloads.planStory('nuh')
  await idle()
  const planned = downloads.getSnapshot()
  const nuh = allChapters.filter((c) => c.storyId === 'nuh')
  ok('opening a prophet saves every one of their nights',
    nuh.every((c) => planned.chapters[c.id].state === 'ready'),
    nuh.map((c) => `${c.id}:${planned.chapters[c.id].state}`).join(' '))
  // Nuh's paintings include one that is also Ādam's, so it is the narration
  // that must not have been fetched for a season nobody opened.
  ok('a season nobody opened is left alone',
    allChapters.filter((c) => c.storyId === 'adam').every((c) => planned.chapters[c.id].state !== 'saving') &&
      !fetched.some((p) => p.includes('audio/en/adam-')))


  await downloads.clear()
  g.window = saved.window
  g.document = saved.document
  g.fetch = saved.fetch
  g.Audio = saved.Audio
  g.caches = saved.caches
  g.localStorage = saved.localStorage
  g.OfflineAudioContext = saved.OfflineAudioContext
}


// 26. remounting the player must not move the playhead.
//
// Maximising the player mounts a second usePlayer, and minimising remounts the
// mini player's. A mount-time effect called reloadForLanguage(), which reloads
// the same track and jumps to the start of the current scene, so every
// maximise or minimise replayed the section from its beginning.
//
// This drives the real engine with a fake <audio> element and asserts the
// elapsed time is untouched, because the bug was invisible in the source.
{
  const g = globalThis as unknown as Record<string, unknown>
  const saved = {
    window: g.window,
    fetch: g.fetch,
    Audio: g.Audio,
  }
  const track = (lang: string, dur: number) =>
    [0, 1, 2].map((i) => ({ scene: i, file: `${lang}${i}.mp3`, duration: dur }))
  g.window = { setTimeout: (f: () => void, t: number) => setTimeout(f, t), clearTimeout }
  g.fetch = async () => ({ ok: true, json: async () => ({ 'en/y': track('en', 60), 'hi/y': track('hi', 70) }) })
  class FakeAudio {
    src = ''
    currentTime = 0
    paused = true
    playbackRate = 1
    volume = 1
    private listeners: Record<string, (() => void)[]> = {}
    addEventListener(k: string, f: () => void) {
      ;(this.listeners[k] ||= []).push(f)
    }
    play() {
      this.paused = false
      return Promise.resolve()
    }
    pause() {
      this.paused = true
    }
  }
  g.Audio = FakeAudio

  const { audio: engine } = await import('../src/lib/audioEngine')
  const scenes = [
    { id: 'a', text: 'one' },
    { id: 'b', text: 'two' },
    { id: 'c', text: 'three' },
  ]
  await engine.load('y', scenes, { title: 't', album: 'a' })
  // load() is async; in the app the player renders first. Here we have to let
  // it settle, or play() correctly refuses because nothing is ready yet.
  await new Promise((r) => setTimeout(r, 10))
  await engine.play()
  await new Promise((r) => setTimeout(r, 20))
  engine.seek(94 / engine.getSnapshot().duration) // 34s into the second of three 60s scenes
  const before = engine.getSnapshot()

  // What a mount does now: load() early-returns on the same chapter and
  // language, and no reload is requested.
  await engine.load('y', scenes, { title: 't', album: 'a' })
  await new Promise((r) => setTimeout(r, 20))

  const held = engine.getSnapshot()
  ok(
    'remounting the player leaves the playhead alone',
    held.sceneIndex === before.sceneIndex && Math.abs(held.elapsed - before.elapsed) < 0.25,
    `${before.elapsed.toFixed(1)}s to ${held.elapsed.toFixed(1)}s`,
  )

  // A real language switch still has to work, and must keep the offset into
  // the section rather than snapping to its start.
  const { langStore, nextLang } = await import('../src/lib/lang')
  ok('nextLang switches between en and hi', nextLang('en') === 'hi' && nextLang('hi') === 'en')

  langStore.set('hi')
  engine.reloadForLanguage()
  await new Promise((r) => setTimeout(r, 80))
  const switched = engine.getSnapshot()
  const intoScene = switched.elapsed - (switched.offsets[switched.sceneIndex] ?? 0)
  ok('language switch keeps the scene', switched.duration === 210 && switched.sceneIndex === before.sceneIndex, `duration=${switched.duration}, scene=${switched.sceneIndex}`)
  ok('language switch keeps the offset inside the scene', intoScene > 30, `${intoScene.toFixed(1)}s in`)

  // Leave the shared stores as we found them. The engine and the language
  // store are singletons: reload before restoring the language, so the engine
  // is not left holding Hinglish clips under an English label.
  langStore.set('en')
  engine.reloadForLanguage()
  await new Promise((r) => setTimeout(r, 60))
  g.window = saved.window
  g.fetch = saved.fetch
  g.Audio = saved.Audio
}


// 27. a seek that lands mid-scene must land there, not at the top of the clip.
//
// cue() used to assign src and then currentTime in the same tick. An audio
// element refuses a new currentTime until it has metadata, so the assignment
// was silently dropped and every mid-scene seek played from 0:00 of that clip.
// Scrubbing to 0:25 played 0:00, and so did resuming a saved offset.
//
// Its own engine instance and its own fake element, so nothing it does leaks
// into the checks around it.
{
  const g = globalThis as unknown as Record<string, unknown>
  const saved = { window: g.window, fetch: g.fetch, Audio: g.Audio }
  g.window = { setTimeout: (f: () => void, t: number) => setTimeout(f, t), clearTimeout }
  g.fetch = async () => ({
    ok: true,
    json: async () => ({
      'en/seek-test': [0, 1, 2].map((i) => ({ scene: i, file: `c${i}.mp3`, duration: 60 })),
    }),
  })

  // Browser-faithful: assigning src resets the clock and refuses a new
  // currentTime until one loadedmetadata has fired for that src.
  class SeekFake {
    private source = ''
    private clock = 0
    private ready = false
    private pendingMeta = false
    paused = true
    playbackRate = 1
    volume = 1
    duration = 60
    private listeners: Record<string, (() => void)[]> = {}
    addEventListener(k: string, f: () => void) {
      ;(this.listeners[k] ||= []).push(f)
    }
    get src() {
      return this.source
    }
    set src(v: string) {
      this.source = v
      this.clock = 0
      this.ready = false
      this.pendingMeta = true
    }
    get currentTime() {
      return this.clock
    }
    set currentTime(v: number) {
      if (this.ready) this.clock = v
    }
    play() {
      this.paused = false
      if (this.pendingMeta) {
        this.pendingMeta = false
        setTimeout(() => {
          this.ready = true
          ;(this.listeners['loadedmetadata'] || []).forEach((f) => f())
        }, 5)
      }
      return Promise.resolve()
    }
    pause() {
      this.paused = true
    }
  }
  g.Audio = SeekFake

  // A fresh engine: the exported one is a singleton that other checks drive.
  const { audio: shared } = await import('../src/lib/audioEngine')
  const Engine = shared.constructor as new () => typeof shared
  const engine = new Engine()
  const scenes = [
    { id: 'a', text: 'one' },
    { id: 'b', text: 'two' },
    { id: 'c', text: 'three' },
  ]
  await engine.load('seek-test', scenes, { title: 't', album: 'a' })
  await new Promise((r) => setTimeout(r, 10))
  await engine.play()
  await new Promise((r) => setTimeout(r, 20))
  ok('the engine is playing before the seek', engine.getSnapshot().playing)

  // 25s into the third of three 60s scenes, while playing.
  engine.seek(145 / engine.getSnapshot().duration)
  await new Promise((r) => setTimeout(r, 30))
  const el = (engine as unknown as { el: { currentTime: number } }).el
  ok(
    'a mid-scene seek holds its offset',
    Math.abs(el.currentTime - 25) < 1,
    `at ${el.currentTime.toFixed(1)}s of the clip`,
  )

  // Pausing, tapping a later scene, then playing must use that scene's clip.
  engine.pause()
  engine.jumpToScene(2)
  await engine.play()
  await new Promise((r) => setTimeout(r, 20))
  const el2 = (engine as unknown as { el: { src: string } }).el
  ok('playing after a paused scene jump uses the tapped clip', el2.src.endsWith('c2.mp3'), el2.src.split('/').pop() || '(none)')

  // A NaN seek (a zero-width scrub target) must not poison the playhead.
  const before = engine.getSnapshot().elapsed
  engine.seek(Number.NaN)
  ok('a NaN seek is ignored', Number.isFinite(engine.getSnapshot().elapsed) && engine.getSnapshot().elapsed === before)

  g.window = saved.window
  g.fetch = saved.fetch
  g.Audio = saved.Audio
}

// 28. going back must restore the screen you came from.
//
// The popstate handler always routed to the Season tab, so opening a night
// from Search and pressing back quietly moved you to a different tab. Storing
// only the route that was left then skipped a page once two moves had been
// made (prophet -> nights -> player -> back went to home), because the browser
// reports the state of the entry it lands on.
const appSrc = fsMod.readFileSync('src/QasasApp.tsx', 'utf8')
ok('history entries record the route they stand for', /pushState\(\{[^}]*route: next[^}]*page: background/.test(appSrc))
ok('back restores that route', /applyRoute\(entry\?\.route \?\? homeRoute, entry\?\.page/.test(appSrc))
ok(
  'nothing routes every back press to the home tab',
  !/onPop[\s\S]{0,240}?applyRoute\(homeRoute\)/.test(appSrc),
)

// 29. two overlapping loads must not let the slower one win.
ok(
  'load() carries a ticket and bails when superseded',
  /const ticket = \+\+this\.loadTicket/.test(engineSrc2) && /if \(ticket !== this\.loadTicket\) return/.test(engineSrc2),
)

// 30. the lock-screen controls and the widget are wired, not just present.
//
// Both failed silently before. The media session existed, but Android 13 will
// not show it without POST_NOTIFICATIONS, and nothing ever told the
// notification which scene was playing.
const manifestXml = fsMod.readFileSync('android/app/src/main/AndroidManifest.xml', 'utf8')
const mediaSrc = fsMod.readFileSync('src/lib/mediaSession.ts', 'utf8')
const engineSrc3 = fsMod.readFileSync('src/lib/audioEngine.ts', 'utf8')
const bridgeSrc = fsMod.readFileSync('src/lib/nativeBridge.ts', 'utf8')

ok(
  'the app asks for notification permission',
  /POST_NOTIFICATIONS/.test(manifestXml) && /requestNotificationPermission\(\)/.test(mediaSrc),
)
ok(
  'the notification carries the scene, not just the elapsed time',
  /meta\?: MediaMeta/.test(mediaSrc) && /title: m\.title/.test(mediaSrc) && /artist: m\.artist/.test(mediaSrc),
)
ok('the engine publishes on load, play, pause and scene change', (engineSrc3.match(/this\.publish\(/g) || []).length >= 4)
ok('the published cover points at the bundled scene art', /assets\/scenes\/\$\{scene\.image\}/.test(engineSrc3))

// The widget: declared, drawn, and fed from the app.
const widgetInfo = fsMod.readFileSync('android/app/src/main/res/xml/widget_now_playing_info.xml', 'utf8')
const widgetInfoV31 = fsMod.readFileSync('android/app/src/main/res/xml-v31/widget_now_playing_info.xml', 'utf8')
const widgetLayout = fsMod.readFileSync('android/app/src/main/res/layout/widget_now_playing.xml', 'utf8')
const widgetSrc = fsMod.readFileSync('android/app/src/main/java/app/qasas/reader/NowPlayingWidget.java', 'utf8')

ok(
  'the widget is declared as 2x1',
  /android\.appwidget\.provider/.test(manifestXml) && /android:minWidth="110dp"/.test(widgetInfo),
)
ok(
  'the widget layout uses only RemoteViews-safe tags (no bare <View>)',
  !/<View\b/.test(widgetLayout),
)
ok(
  'the widget uses a concrete PNG fallback instead of adaptive-icon mipmap XML',
  !/mipmap\/ic_launcher/.test(widgetInfo) &&
    !/mipmap\/ic_launcher/.test(widgetInfoV31) &&
    !/R\.mipmap\.ic_launcher/.test(widgetSrc) &&
    /widget_idle_art/.test(widgetSrc) &&
    fsMod.existsSync('android/app/src/main/res/drawable/widget_idle_art.png'),
)
ok('the widget draws the scene artwork', /widget_art/.test(widgetLayout) && /loadArt/.test(widgetSrc))
ok('the widget reads the state the app wrote', /QasasNativePlugin\.PREFS/.test(widgetSrc) && /setNowPlaying/.test(bridgeSrc))
ok('tapping the widget opens the app on that chapter', /qasas\.chapter/.test(widgetSrc))
ok('the widget samples artwork instead of decoding it full size', /inSampleSize/.test(widgetSrc))
ok('scene art resolves against the bundled assets', /public\/assets\/scenes\//.test(widgetSrc))

// Registration has to happen before the bridge is built, or the web layer's
// calls land on nothing.
const activitySrc = fsMod.readFileSync('android/app/src/main/java/app/qasas/reader/MainActivity.java', 'utf8')
const registerAt = activitySrc.indexOf('registerPlugin(QasasNativePlugin.class)')
const superAt = activitySrc.indexOf('super.onCreate(saved')
ok('the plugin is registered before the bridge loads', registerAt >= 0 && superAt >= 0 && registerAt < superAt)

// This project has no Kotlin plugin, so a .kt file would silently not compile.
const nativeDir = fsMod.readdirSync('android/app/src/main/java/app/qasas/reader')
ok('native code is Java, matching the project setup', !nativeDir.some((f: string) => f.endsWith('.kt')))

// 31. the native media service and the widget are reachable on Android 13-16.
const media2 = fsMod.readFileSync('src/lib/mediaSession.ts', 'utf8')
const mediaServiceSrc = fsMod.readFileSync('android/app/src/main/java/app/qasas/reader/QasasMediaService.java', 'utf8')

ok('media session routes through QasasNative, not the broken third-party plugin', /updateNativeMediaSession/.test(media2))
ok('control presses are received as a DOM event, as Android sends them', /document\.addEventListener\('controlsNotification'/.test(media2))
ok('one dispatch path handles every control message', (media2.match(/case 'music-controls-pause'/g) || []).length === 1)

const manifest2 = fsMod.readFileSync('android/app/src/main/AndroidManifest.xml', 'utf8')
ok(
  'QasasMediaService is declared as a mediaPlayback foreground service',
  /QasasMediaService/.test(manifest2) &&
    /android:foregroundServiceType="mediaPlayback"/.test(manifest2) &&
    /FOREGROUND_SERVICE_MEDIA_PLAYBACK/.test(manifest2),
)
ok(
  'QasasMediaService owns a long-lived MediaSession and MediaStyle notification',
  /new MediaSession\(/.test(mediaServiceSrc) &&
    /Notification\.MediaStyle/.test(mediaServiceSrc) &&
    /FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK/.test(mediaServiceSrc) &&
    fsMod.existsSync('android/app/src/main/res/drawable/ic_stat_qasas.xml'),
)
ok(
  'granting notification permission refreshes any pending media notification',
  /onRequestPermissionsResult/.test(activitySrc) && /QasasMediaService\.refreshIfActive/.test(activitySrc),
)

const receiver = manifest2.slice(manifest2.indexOf('NowPlayingWidget'))
ok(
  'the widget receiver is exported, or the launcher cannot update it',
  /android:exported="true"/.test(receiver.slice(0, 200)),
)

const pluginSrc = fsMod.readFileSync('android/app/src/main/java/app/qasas/reader/QasasNativePlugin.java', 'utf8')
ok('widget state is committed before the redraw', !/\.apply\(\)/.test(pluginSrc) && /\.commit\(\)/.test(pluginSrc))

// App, Settings and store artwork all come from the same full-bleed master.
const iconSource = 'art/qasas-noir.png'
for (const [file, size] of [['public/assets/qasas-noir.png', 192], ['art/qasas-noir-512.png', 512]] as const) {
  const expected = await sharp(iconSource).resize(size, size).raw().toBuffer()
  const actual = await sharp(file).raw().toBuffer()
  ok(file + ' matches the noir master', actual.equals(expected))
}
ok('The active Qasas brand is shared by the header, Settings and favicon',
  ['src/QasasApp.tsx', 'src/screens/Settings.tsx', 'index.html'].every(file =>
    fsMod.readFileSync(file, 'utf8').includes('assets/qasas-noir.png')))
ok('Android has square, round and adaptive Qasas icons at all launcher densities',
  ['mdpi','hdpi','xhdpi','xxhdpi','xxxhdpi'].every(density =>
    ['qasas','qasas_round','qasas_foreground'].every(name =>
      fsMod.existsSync(`android/app/src/main/res/mipmap-${density}/${name}.png`))))

// 32. the landing page carries no seasons section.
//
// The section was asked to be removed outright, so the checks below are the
// opposite of what they were: the page must NOT show prophets, nights, or a
// shelf, nothing may link to the anchors that used to hold them, and no CSS
// may be left behind for a component that is no longer on the page.
const siteHtml = fsMod.readFileSync('site/index.html', 'utf8')
const sceneTotal = allChapters.reduce((n, c) => n + c.scenes.length, 0)
const seasonIds = new Set(allChapters.map((chapter) => chapter.id))
const audioStats = Object.fromEntries(['en', 'hi'].map((lang) => {
  const entries = Object.entries(audioManifest).filter(([key]) => {
    const [entryLang, chapterId] = key.split('/')
    return entryLang === lang && seasonIds.has(chapterId)
  })
  return [lang, {
    clips: entries.flatMap(([, list]) => list).filter((clip) => clip.file && clip.duration > 0).length,
    seconds: entries.flatMap(([, list]) => list).reduce((n, clip) => n + clip.duration, 0),
  }]
})) as Record<'en' | 'hi', { clips: number; seconds: number }>
const missingAudioScenes = allChapters.flatMap((c) => c.scenes.flatMap((scene, index) =>
  (['en', 'hi'] as const).flatMap((lang) => {
    const clip = audioManifest[`${lang}/${c.id}`]?.[index]
    return clip?.scene === index && clip.duration > 0 && clip.file && fsMod.existsSync(`public/audio/${lang}/${clip.file}`)
      ? [] : [`${lang}/${c.id}/${index}`]
  }),
))
ok('every script scene is mapped to its generated English and Hinglish audio file', missingAudioScenes.length === 0 && audioStats.en.clips === sceneTotal && audioStats.hi.clips === sceneTotal, missingAudioScenes.join(' ') || `${sceneTotal} scenes × 2 languages`)
ok('landing-page audio runtimes match the generated tracks',
  siteHtml.includes(`${sceneTotal} scenes in each language · ${Math.round(audioStats.en.seconds / 60)} min English audio · ${Math.round(audioStats.hi.seconds / 60)} min Hinglish audio`),
)

ok('the seasons section is gone', !/id="season"/.test(siteHtml))
ok('no prophet cards', !/class="prophet/.test(siteHtml))
ok('no night cards', !/class="night"/.test(siteHtml))
ok('no shelf', !/class="shelf"|class="vol/.test(siteHtml))
ok('nothing links to a removed anchor', !/#season/.test(siteHtml))

// The old links went with the section, so the live ones are the rest of the page.
const ids = new Set((siteHtml.match(/id="([^"]+)"/g) || []).map((m) => m.slice(4, -1)))
const hrefs = (siteHtml.match(/href="#([^"]+)"/g) || []).map((m) => m.slice(7, -1))
ok('every in-page link resolves', hrefs.every((h) => ids.has(h)), hrefs.filter((h) => !ids.has(h)).join(' ') || 'all resolve')

// The policies share the same nav, so they must not point at the section either.
for (const page of ['privacy.html', 'terms.html']) {
  ok(`${page} has no dead season link`, !/#season/.test(fsMod.readFileSync(`site/${page}`, 'utf8')))
}

// The outline now runs hero h1 -> one h2 per band, with no chapter level under it.
const outline = (siteHtml.match(/<h([1-6])[^>]*>/g) || []).map((m) => Number(m.slice(2, 3)))
ok('the page has exactly one h1', outline.filter((t) => t === 1).length === 1)

let previous = 0
const skips: string[] = []
for (const level of outline) {
  if (previous && level > previous + 1) skips.push(`h${previous}->h${level}`)
  previous = level
}
ok('no heading level is skipped', skips.length === 0, skips.join(' ') || 'none')

// The page must not still promise a seasons section in its own metadata.
ok('the description does not promise a seasons section', !/Three seasons|Three prophets|Nineteen nights, every line/i.test(siteHtml))

// 31d. the hero is one colour, and the colour is the lamp.
//
// The rule for the whole set is black and white oil with a single coloured
// thing, the object the scene turns on. A repainted hero that came back with a
// blue sky would still pass every other check, so the frame is sampled: every
// region away from the lamp must be near-neutral, and the lamp must not be.
//
// The lamp is found rather than hard-coded. Every hero painting has one warm
// mass, and pinning a rectangle to where it sat in the last one is how this
// check quietly starts sampling the wrong patch of sky after a repaint.
{
  const { data, info } = await sharp('art/landing/hero-lamp.png').removeAlpha()
    .resize(680).raw().toBuffer({ resolveWithObject: true })
  const W = info.width, H = info.height, C = info.channels
  const at = (x: number, y: number) => {
    const i = (y * W + x) * C
    return [data[i], data[i + 1], data[i + 2]]
  }
  const chromaOf = (x: number, y: number) => { const [r, g, b] = at(x, y); return Math.max(r, g, b) - Math.min(r, g, b) }

  // the warm mass: bright and saturated
  let sx = 0, sy = 0, hits = 0
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const [r, g, b] = at(x, y)
    if (Math.max(r, g, b) - Math.min(r, g, b) > 90 && (r + g) / 2 > 150) { sx += x; sy += y; hits++ }
  }
  const lx = sx / hits / W, ly = sy / hits / H
  ok('the hero has one lit object to measure', hits > 200, `${hits} warm px at ${lx.toFixed(2)},${ly.toFixed(2)}`)

  // Regions that are NOT the lamp: the corners and the sky between them.
  const boxes: [number, number, number, number][] = [
    [0, 0, 1, 0.18],       // sky, top band
    [0, 0.55, 0.22, 0.98], // left rock
    [0.78, 0.55, 1, 0.98], // right rock
    [0.30, 0.20, 0.70, 0.40], // sky just above the flame
  ]
  const region = ([x0, y0, x1, y1]: [number, number, number, number]) => {
    let r = 0, g = 0, b = 0, n = 0
    for (let y = Math.floor(y0 * H); y < y1 * H; y += 2)
      for (let x = Math.floor(x0 * W); x < x1 * W; x += 2) {
        const p = at(x, y); r += p[0]; g += p[1]; b += p[2]; n++
      }
    const R = r / n, G = g / n, B = b / n
    return Math.max(R, G, B) - Math.min(R, G, B)
  }
  const worst = Math.max(...boxes.map(region))
  ok('the hero is monochrome away from the lamp', worst < 12, `worst chroma ${worst.toFixed(1)}`)

  // The lamp itself, sampled around where it was found.
  let lit = 0, n = 0
  for (let y = Math.floor((ly - 0.06) * H); y < (ly + 0.06) * H; y++)
    for (let x = Math.floor((lx - 0.05) * W); x < (lx + 0.05) * W; x++) { lit += chromaOf(x, y); n++ }
  const lamp = lit / n
  ok('the hero keeps one warm thing', lamp > worst + 20, `lamp chroma ${lamp.toFixed(1)} at ${lx.toFixed(2)},${ly.toFixed(2)}`)

  // And it has to be reachable: a lamp at the far edge is cropped off on a
  // phone, which leaves the frame with no light in it at all.
  ok('the lamp is not at the edge of the frame', lx > 0.2 && lx < 0.8, `x ${lx.toFixed(2)}`)
}

// 31e. the headline stays readable on the new painting.
//
// The hero is a dark painting under a wash tuned when the painting changed, so
// a repaint can quietly put a lit rock under the headline. This applies the two
// gradients from .hero-art::before the way CSS does, finds the brightest pixel
// in the region the headline occupies, and checks the contrast against the bone
// colour the headline is set in. Large text needs 3:1.
{
  // The WebP is what a modern browser paints, so the contrast is measured on it.
  const { data, info } = await sharp(`site/assets/landing/hero-lamp-1600.${HERO_EXT}`)
    .raw().toBuffer({ resolveWithObject: true })
  const { width: W, height: H, channels: C } = info
  const DARK = 8
  const stops = (a: number[][]) => (t: number) => {
    for (let i = 1; i < a.length; i++) {
      if (t <= a[i][0]) {
        const [t0, v0] = a[i - 1], [t1, v1] = a[i]
        const f = t1 === t0 ? 0 : (t - t0) / (t1 - t0)
        return v0 + (v1 - v0) * f
      }
    }
    return a[a.length - 1][1]
  }
  const right = stops([[0, 0.94], [0.34, 0.8], [0.62, 0.32], [1, 0.1]])
  const top = stops([[0, 0.88], [0.34, 0.22], [1, 0.5]])
  const lin = (v: number) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  const lum = (r: number, g: number, b: number) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
  let worst = 0
  for (let y = Math.floor(0.3 * H); y < 0.62 * H; y += 2) {
    const a2 = top(1 - y / H)
    for (let x = 0; x < 0.56 * W; x += 2) {
      const i = (y * W + x) * C
      const a1 = right(x / W)
      const out = [0, 1, 2].map((k) => DARK * a1 + (DARK * a2 + data[i + k] * (1 - a2)) * (1 - a1))
      worst = Math.max(worst, lum(out[0], out[1], out[2]))
    }
  }
  const bone = lum(232, 226, 214)
  const contrast = (Math.max(bone, worst) + 0.05) / (Math.min(bone, worst) + 0.05)
  ok('the headline clears AA on the hero painting', contrast >= 3, `${contrast.toFixed(2)}:1`)
}

// 31f. the hero's copy is centred, and the lamp stays in shot.
//
// The copy block is a fixed height inside a frame that grows with the window, so
// whatever slack there is has to go somewhere. Anchored to the bottom it all
// piled up above the tag, and on a tall window that was a third of the screen of
// empty black sky over the headline. Centring splits it.
{
  // Read here rather than shared: the whole-file \`sheet\` binding is
  // declared further down and would be a temporal dead zone from here.
  const sheet = fsMod.readFileSync('site/assets/site.css', 'utf8')
  // Slice the first .hero rule, brace to brace. Stopping at the first '}' would
  // cut inside a comment that contains one; the depth counter cannot be fooled
  // that way.
  const heroAt = sheet.search(/\n\.hero \{/)
  let depth = 0, heroEnd = heroAt
  for (let i = sheet.indexOf('{', heroAt); i < sheet.length; i++) {
    if (sheet[i] === '{') depth++
    else if (sheet[i] === '}' && --depth === 0) { heroEnd = i; break }
  }
  const heroBlock = sheet.slice(heroAt, heroEnd)
  ok('the hero copy is vertically centred, not bottom-anchored', /align-items:\s*center/.test(heroBlock), heroBlock.match(/align-items:\s*\w+/)?.[0] ?? 'none')

  // object-position on the image is what keeps the lamp in frame on a phone,
  // where the cover crop is tight enough to throw it off the right edge.
  ok('the hero art is anchored so the lamp survives the crop', /object-position:\s*50% 100%/.test(sheet), 'object-position: 50% 100%')

  // A phone gets the looser box: no 10% overhang, so the whole painting fits.
  const phoneBlock = sheet.slice(sheet.indexOf('@media (max-width: 760px)'), sheet.indexOf('@media (max-width: 760px)') + 600)
  ok('the hero art does not overhang on a phone', /\.hero-art\s*\{[^}]*inset:\s*0/.test(phoneBlock), 'inset: 0')
}

// 32a. the link card must be the size it says it is.
//
// WhatsApp and Slack size the unfurl from these tags, and a card that is a few
// pixels off gets letterboxed or cropped. The image also has to exist at the
// path every page names.
const ogWidth = Number(siteHtml.match(/og:image:width" content="(\d+)"/)?.[1])
const ogHeight = Number(siteHtml.match(/og:image:height" content="(\d+)"/)?.[1])
const ogMeta = await sharp('site/assets/landing/og-image.jpg').metadata()
ok('the link card is the size the page declares',
  ogMeta.width === ogWidth && ogMeta.height === ogHeight,
  `${ogMeta.width}x${ogMeta.height} vs ${ogWidth}x${ogHeight}`)

const ogPaths = Array.from(new Set(
  (siteHtml.match(/og:image" content="[^"]*?\/assets\/([^"]+)"/g) || [])
    .map((m) => m.replace(/.*\/assets\//, '').replace(/"$/, ''))))
const missingOg = ogPaths.filter((f) => !fsMod.existsSync(`site/assets/${f}`))
ok('the link card exists where the page points', ogPaths.length > 0 && missingOg.length === 0, missingOg.join(', '))

// 32b. the page's direct download follows the stable latest APK release.
//
// The latest-release tag is refreshed by the main-branch Android workflow, so
// the landing page should not keep pointing at an older versioned APK.
const pkg = JSON.parse(fsMod.readFileSync('package.json', 'utf8')) as { version: string }
const gradleSrc = fsMod.readFileSync('android/app/build.gradle', 'utf8')
const gradleVersion = gradleSrc.match(/versionName "([^"]+)"/)?.[1]
ok('the app version matches package.json', gradleVersion === pkg.version, `${gradleVersion} vs ${pkg.version}`)
const downloadTag = siteHtml.match(/releases\/download\/([^/]+)\/qasas-debug\.apk/)?.[1]
ok('the direct download points at the stable latest APK', downloadTag === 'apk-latest', downloadTag ?? 'no link')
const stated = Array.from(new Set((siteHtml.match(/Version ([\d.]+)/g) || []).map((m) => m.replace('Version ', ''))))
ok('the page states the current version everywhere', stated.length > 0 && stated.every((v) => v === pkg.version), stated.join(', '))
ok('the structured data states the current version',
  new RegExp(`"softwareVersion": "${pkg.version.replace(/\./g, '\\.')}"`).test(siteHtml))
const generatedPages = [
  'privacy.html', 'terms.html', 'privacy/index.html', 'terms/index.html',
  'night/index.html', 'stories/index.html', 'stories/hud/index.html',
  'stories/maryam/index.html', 'stories/yusuf/index.html', 'llms.txt',
]
const stalePages = generatedPages.filter((f) => {
  const text = fsMod.readFileSync(`site/${f}`, 'utf8')
  return /Version 1\.\d+\.\d+/.test(text) && !text.includes(`Version ${pkg.version}`)
})
ok('every page states the current version', stalePages.length === 0, stalePages.join(', '))
const staleSchema = generatedPages.filter((f) => {
  const text = fsMod.readFileSync(`site/${f}`, 'utf8')
  const m = text.match(/"softwareVersion": "([\d.]+)"/)
  return m ? m[1] !== pkg.version : false
})
ok('every structured data block states the current version', staleSchema.length === 0, staleSchema.join(', '))

// 32b2. the download band is centred, so anything with a bullet must opt out.
//
// A list inside a centred block inherits the centring: the bullets stay on the
// left edge and the wrapped lines drift away from them, which looks like a
// layout fault rather than a style. The rule is that the band centres, and a
// block that holds its own left edge says so.
ok('the release notes declare their own alignment',
  /\.release-notes\s*\{[^}]*text-align:\s*left/.test(fsMod.readFileSync('site/assets/site.css', 'utf8')))
ok('the release notes are centred as a column',
  /\.release-notes\s*\{[^}]*margin:\s*26px auto 0/.test(fsMod.readFileSync('site/assets/site.css', 'utf8')))

// 32c. the wide-screen composition must still be in the stylesheets.
//
// The app is designed on a phone and the desktop rules are the ones that go
// missing without anyone noticing, because on a phone the page still looks
// right. These assert the rules that hold the page on its axis are present,
// not that they are correct: a screenshot still has to be looked at.
const libraryCss = fsMod.readFileSync('src/app/library.css', 'utf8')
const landingCss = fsMod.readFileSync('site/assets/site.css', 'utf8')
const wide = [
  ['the app has a desktop breakpoint', /@media\s*\(min-width:\s*720px\)[\s\S]*?\.app-shell\s*\{/.test(libraryCss)],
  ['the app is centred on a wide screen', /\.app-surround\s*\{[^}]*align-items:\s*center/.test(libraryCss)],
  ['the app column is a readable width', /--q-col:\s*min\(100%,\s*560px\)/.test(libraryCss)],
  ['a tall window gets rounded corners', /border-radius:\s*18px/.test(libraryCss)],
  ['the landing bands share one rail', /\.rail\s*\{[^}]*max-width:\s*var\(--rail\)[^}]*margin:\s*0 auto/.test(landingCss)],
  ['the nav sits on the rail', /\.nav\s*\{[^}]*--nav-inset:[^}]*padding-left:\s*calc\(var\(--gut\)[^}]*--nav-inset/.test(landingCss)],
  ['the player is two even halves', /grid-template-columns:\s*1fr 1fr/.test(landingCss)],
  ['the phone is sized from the column', /@container rail[\s\S]*?\.device\s*\{[^}]*width:\s*min\(100%,\s*320px\)/.test(landingCss)],
]
for (const [name, cond] of wide) ok(name, cond as boolean)

// 33. the landing page must scroll cleanly.
//
// The faults, all of which showed up as "the scrolling has errors": a transform
// and a 1.1s transition on every revealed block, one of which was a night grid
// thousands of pixels tall; a blurred fixed nav whose padding changed as you
// scrolled; an eight second zoom on a full bleed hero image under a parallax
// transform; and grain overlays double the viewport size, animated forever.
const siteCss = fsMod.readFileSync('site/assets/site.css', 'utf8')
const siteJs = fsMod.readFileSync('site/assets/site.js', 'utf8')

// Nothing is hidden until it is scrolled to. Any block the observer could not
// reach stayed at opacity 0 and read as the end of the page.
// An observer may pause an animation off screen. It may not decide whether
// content exists: anything that starts at opacity 0 and waits for it was the
// fault that made a blank stretch of page read as the end of the document.
ok(
  'no element waits for an observer to become visible',
  !/class="[^"]*\breveal\b/.test(siteHtml) &&
    !/\.reveal\b/.test(siteCss) &&
    !/opacity: 0[^}]*IntersectionObserver/s.test(siteJs),
)

// 34. the hero art covers a 4K screen.
//
// The hero used to be a single 1376px painting, so a 4K display stretched it
// across 3840 pixels and a phone downloaded a frame two and a half times wider
// than it could show. It is now a ladder, one frame per screen width, and the
// widest rung must reach 3840 or the top of the range is still being stretched.
const heroLadder = (siteHtml.match(/hero-lamp-(\d+)\.jpg (\d+)w/g) || []).map((m) => Number(m.match(/-(\d+)\./)?.[1]))

// Five rungs, not four: 1920 is where a desktop window actually stops, and
// without it a 1920 screen takes the 2560 frame and shrinks it back down,
// paying 100 KB to look identical. The rungs are pinned so a rename or a
// dropped frame fails rather than silently serving a worse one.
const HERO_RUNGS = [1080, 1600, 1920, 2560, 3840]
ok('the hero offers five frames, one per screen width',
  heroLadder.length === HERO_RUNGS.length && HERO_RUNGS.every((w) => heroLadder.includes(w)),
  heroLadder.join(', '))
ok('the widest hero frame covers a 4K screen', Math.max(...heroLadder) >= 3840, `${Math.max(...heroLadder)}px`)

// Every rung must be a file that actually ships, at the width it claims.
const heroFiles = fsMod.readdirSync('site/assets/landing')
ok('every hero frame ships',
  heroLadder.every((w) => heroFiles.includes(`hero-lamp-${w}.jpg`) && heroFiles.includes(`hero-lamp-${w}.webp`)),
  heroFiles.filter((f) => f.startsWith('hero-lamp')).join(', '))

// WebP is offered first, so a browser that can read it never fetches the JPEG.
// If the order ever flips, every client pays for the larger file.
const pictureStart = siteHtml.indexOf('<picture>')
const pictureEnd = siteHtml.indexOf('</picture>', pictureStart)
const pictureBlock = siteHtml.slice(pictureStart, pictureEnd)
ok('the hero offers WebP before JPEG',
  pictureStart > -1 && pictureBlock.indexOf('type="image/webp"') > -1 &&
  pictureBlock.indexOf('type="image/webp"') < pictureBlock.indexOf('<img'),
  `${pictureEnd - pictureStart} chars of picture markup`)

// The WebP has to actually be the smaller of the two, or there is no point
// shipping it. Measured, not assumed: 4% at 1080 and 18% at 2560 on this
// painting.
{
  const pairs = heroLadder.map((w) => {
    const webp = fsMod.statSync(`site/assets/landing/hero-lamp-${w}.webp`).size
    const jpg = fsMod.statSync(`site/assets/landing/hero-lamp-${w}.jpg`).size
    return { w, webp, jpg, saving: 1 - webp / jpg }
  })
  const mid = pairs.find((p) => p.w === 1920)!
  ok('WebP is smaller than the JPEG it stands in for', mid.webp < mid.jpg,
    `1920: ${(mid.webp / 1024).toFixed(0)} KB vs ${(mid.jpg / 1024).toFixed(0)} KB, ${(mid.saving * 100).toFixed(0)}% lighter`)
}

// The phone rung must be the smallest, or a phone pays for pixels it cannot
// show: this is the whole point of the exercise.
ok('the smallest hero frame is for phones', Math.min(...heroLadder) === 1080, `${Math.min(...heroLadder)}px`)

// A srcset rung with no file, or a file with no s descriptor, is a broken
// candidate the browser silently drops.
for (const name of heroFiles.filter((f) => /^hero-lamp-\d+\.(jpg|webp)$/.test(f))) {
  ok(`${name} is declared in the page`, siteHtml.includes(name))
}

// The library is three paintings, one per story, and each must ship. A card
// that falls back to no art is a broken frame on the front page.
const storyCardArt = (siteHtml.match(/story-(?:yusuf|hud|maryam)-1280\.jpg/g) || [])
ok('the library shows three painted story cards', storyCardArt.length === 3, `${storyCardArt.length} cards`)
for (const story of ['yusuf', 'hud', 'maryam']) {
  ok(`the ${story} card painting ships`,
    heroFiles.includes(`story-${story}-1280.jpg`) && siteHtml.includes(`story-${story}-640.jpg`))
}

// Nothing may take control of the page's own scrolling. `scroll-behavior:
// smooth` on the root turns every wheel notch and thumb drag into an animation
// that outlives the gesture; `overflow-x: hidden` on <html> makes the root a
// scroll container, which is how a page ends up with a scrollbar that cannot
// move. The clip belongs on <body>.
ok('nothing sets smooth scrolling', !/scroll-behavior:\s*smooth/.test(siteCss))
ok('the root is not turned into a scroll container', !/html\s*\{[^}]*overflow-x/.test(siteCss) && !/html,\s*body \{[^}]*overflow-x/.test(siteCss))
ok('the horizontal clip lives on the body', /body \{[^}]*overflow-x: clip/.test(siteCss))

// The two loops that swap images must not run while their section is off
// screen: decoding a full bleed frame for something nobody can see is work
// taken straight out of the scroll.
ok('the hero reel pauses when off screen', /whileVisible\(\s*heroArt/.test(siteJs))
ok('the player mock pauses when off screen', /whileVisible\(\s*screenArt/.test(siteJs))

ok('the fixed nav does not blur the page behind it', !/backdrop-filter/.test(siteCss))
ok('the nav does not change size as you scroll', !/\.nav\.settled \{[^}]*padding/.test(siteCss))
ok('the nav only touches the class when the state flips', /if \(next === settled\) return/.test(siteJs))

ok('the hero art crossfades without an eight second zoom', !/transition: opacity 1800ms ease-in-out, transform/.test(siteCss))
ok('there is no scroll parallax on the hero art', !/heroArt\.style\.transform/.test(siteJs))

ok('the grain covers its own box, not twice the viewport', /\.grain::after \{[^}]*inset: 0;/.test(siteCss))
ok('the grain moves by background position, not by a layer transform', /@keyframes grainShift \{\s*0% \{ background-position/.test(siteCss))
ok('reduced motion stops the grain', /\.grain::after \{\s*animation: none/.test(siteCss))

// Dead CSS is how a page gets slow to reason about: nothing may keep rules for
// a component that is no longer on the page.
ok('no rules for the removed section', !/\.prophet|\.prophets|mono-note/.test(siteCss))
ok('no rules for the removed night cards', !/\.night\b/.test(siteCss))
ok('no rules for the removed shelf', !/\.vol\b/.test(siteCss))
ok('landing page includes subtle splash screen with logo and tagline',
  /id="splash"/.test(siteHtml) &&
    /class="splash-mark"[^>]*mark\.png/.test(siteHtml) &&
    /class="splash-tag"/.test(siteHtml) &&
    /splashAutoHide/.test(siteCss) &&
    /qasas\.splash\.v1/.test(siteJs),
)
ok('hero includes Season one Released tiny tag', /class="hero-tag[^"]*"[\s\S]*?Season one Released/.test(siteHtml))
ok('landing page reflects English and Hinglish narration plus sanctuary audio',
  /English · Hinglish/.test(siteHtml) &&
    /Sanctuary echo/.test(siteHtml) &&
    /Two Languages, One Story/.test(siteHtml),
)


// 35. the search-facing pages.
//
// The new pages are generated from the script, so the thing that can rot is not
// the pages themselves but the link between them and the data: a night renamed
// in stories.ts, a count that no longer matches the audio, a sitemap that lists
// an address the host does not serve. Each of those is silent without a check.
const SITE_PAGES = [
  'index.html',
  'stories/index.html',
  'night/index.html',
  ...readyStories.map((s) => `stories/${s.id}/index.html`),
]
const ORIGIN = 'https://qasas.justsimpleapps.online'
const readPage = (f: string) => fsMod.readFileSync(`site/${f}`, 'utf8')

ok('every generated page exists', SITE_PAGES.every((f) => fsMod.existsSync(`site/${f}`)), SITE_PAGES.join(' '))

// An em or en dash is not used anywhere on the site. It is a house rule, and the
// generator enforces it on write; this catches a hand edit to the homepage.
const dashed = SITE_PAGES.filter((f) => /[\u2013\u2014]/.test(readPage(f)))
ok('no page contains an em or en dash', dashed.length === 0, dashed.join(' '))

// One h1 per page, and no skipped level, on every page rather than only the home.
for (const f of SITE_PAGES) {
  const src = readPage(f)
  const levels = (src.match(/<h([1-6])[\s>]/g) ?? []).map((m) => Number(m[2]))
  let prev = 0
  const skips: string[] = []
  for (const l of levels) {
    if (prev && l > prev + 1) skips.push(`h${prev}->h${l}`)
    prev = l
  }
  ok(`${f} has one h1`, levels.filter((l) => l === 1).length === 1, `${levels.filter((l) => l === 1).length}`)
  ok(`${f} skips no heading level`, skips.length === 0, skips.join(' '))
}

// The title is what a result shows before anything else, so it must fit.
for (const f of SITE_PAGES) {
  const title = readPage(f).match(/<title>([^<]*)<\/title>/)?.[1] ?? ''
  const desc = readPage(f).match(/name="description"\s+content="([^"]*)"/)?.[1] ?? ''
  ok(`${f} title is under 70 characters`, title.length > 0 && title.length <= 70, `${title.length}`)
  ok(`${f} description is under 166 characters`, desc.length > 50 && desc.length <= 166, `${desc.length}`)
}

// Every page that can be reached by a crawler carries a canonical on the real
// host, and it is the address the sitemap lists, not one it does not.
for (const f of SITE_PAGES) {
  const canonical = readPage(f).match(/rel="canonical" href="([^"]+)"/)?.[1] ?? ''
  ok(`${f} has a canonical on the live host`, canonical.startsWith(ORIGIN), canonical)
}

// The counts on the pages must be the counts in the data. These are the numbers
// a reader can check, and the ones an answer engine will quote.
const totalCitations = readyStories.reduce(
  (n, s) => n + s.chapters.reduce((m, c) => m + c.scenes.reduce((k, sc) => k + sc.refs.length, 0), 0),
  0,
)
const totalScenes = readyStories.reduce((n, s) => n + s.chapters.reduce((m, c) => m + c.scenes.length, 0), 0)
const totalNights = readyStories.reduce((n, s) => n + s.chapters.length, 0)
const home = readPage('index.html')
ok('the homepage states the real citation count', home.includes(`<span>${totalCitations} citations</span>`), `${totalCitations}`)
ok('the homepage states the real number of nights', home.includes(`<span>${totalNights} nights</span>`), `${totalNights}`)
ok('the homepage states the real number of scenes', home.includes(`<span>${totalScenes} scenes</span>`), `${totalScenes}`)

// The story pages must name their own story, not another's.
for (const s of readyStories) {
  const src = readPage(`stories/${s.id}/index.html`)
  ok(`${s.id} page names the prophet`, src.includes(s.prophet), s.prophet)
  ok(`${s.id} page lists every night`, s.chapters.every((c) => src.includes(c.title)), s.chapters.map((c) => c.title).join(' '))
}

// The narrow block the product owner approved: named stories, no cards, no art.
ok('the homepage names all finished stories', readyStories.every((s) => home.includes(`/stories/${s.id}/`)))
ok('the story block carries no art', !/story-lines[\s\S]{0,400}<img/.test(home))

// Structured data: it must parse, and a FAQPage must ask only what the page
// itself answers. A FAQ in the markup that is not in the copy is treated as
// misuse by Google, and by an assistant as a contradiction.
for (const f of SITE_PAGES) {
  const src = readPage(f)
  const blocks = [...src.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  ok(`${f} carries structured data`, blocks.length > 0, `${blocks.length} blocks`)
  for (const [, body] of blocks) {
    let parsed: any
    try {
      parsed = JSON.parse(body)
    } catch (e) {
      ok(`${f} structured data parses`, false, String(e).slice(0, 80))
      continue
    }
    ok(`${f} structured data parses`, true)
    const nodes = parsed['@graph'] ?? [parsed]
    const faq = nodes.find((n: any) => n['@type'] === 'FAQPage')
    if (faq) {
      // The visible text only. Stripping tags alone leaves the contents of the
      // script block behind, so every question would be found in its own markup
      // and this check could never fail.
      const text = src
        .replace(/<script[\s\S]*?<\/script>/g, ' ')
        .replace(/<style[\s\S]*?<\/style>/g, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
      const missing = faq.mainEntity.filter((q: any) => !text.includes(q.name.replace(/\s+/g, ' ')))
      ok(`${f} answers every question it marks up`, missing.length === 0, missing.map((q: any) => q.name).join(' | '))
      ok(`${f} gives every marked up question an answer`, faq.mainEntity.every((q: any) => q.acceptedAnswer?.text))
    }
  }
}

// robots: the answer engines are named, and nothing is silently disallowed.
const robots = fsMod.readFileSync('site/robots.txt', 'utf8')
for (const bot of ['OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Claude-SearchBot', 'Applebot', 'Googlebot', 'Bingbot']) {
  ok(`${bot} is named in robots.txt`, new RegExp(`User-agent: ${bot}\\b`).test(robots))
}
ok('robots.txt does not disallow the site', !/^Disallow: \/$/m.test(robots))
ok('robots.txt points at the sitemap', robots.includes(`Sitemap: ${ORIGIN}/sitemap.xml`))

// The sitemap must list exactly the pages that exist, with the address the host
// actually serves. cleanUrls is on, so /privacy.html would be a URL that
// redirects, and the nested /privacy/index.html copy would be a third address
// competing with it.
const sitemapUrls = [...fsMod.readFileSync('site/sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
ok('the sitemap lists no .html address', !sitemapUrls.some((u) => u.endsWith('.html')), sitemapUrls.join(' '))
ok('the sitemap lists every story', readyStories.every((s) => sitemapUrls.includes(`${ORIGIN}/stories/${s.id}/`)))
ok('the sitemap lists the home page', sitemapUrls.includes(`${ORIGIN}/`))
ok(
  'the sitemap has one address per page',
  new Set(sitemapUrls).size === sitemapUrls.length,
  `${sitemapUrls.length} urls`,
)

// llms.txt: a briefing, not a brochure. Short, factual, and pointing at the
// pages that actually exist.
const llms = fsMod.readFileSync('site/llms.txt', 'utf8')
const llmsWords = llms.split(/\s+/).filter(Boolean).length
ok('llms.txt is a briefing, not an essay', llmsWords > 200 && llmsWords < 1200, `${llmsWords} words`)
ok('llms.txt opens with a summary blockquote', llms.trimStart().startsWith('# Qasas') && /\n> /.test(llms))
ok('llms.txt states the real citation count', llms.includes(`${totalCitations} citations`))
ok('llms.txt links every story', readyStories.every((s) => llms.includes(`${ORIGIN}/stories/${s.id}/`)))
// cleanUrls serves /privacy from site/privacy.html and also from the nested
// copy, so a link may resolve either way and must resolve one of them.
for (const line of [...llms.matchAll(/^- \[[^\]]+\]\(([^)]+)\)/gm)].map((m) => m[1])) {
  const path = line.replace(ORIGIN, '').replace(/\/$/, '')
  const resolves =
    fsMod.existsSync(`site${path}/index.html`) || fsMod.existsSync(`site${path}.html`) || fsMod.existsSync(`site${path}`)
  ok(`llms.txt link resolves to a page: ${path}`, resolves)
}


// The skip link must not be parked off-canvas with a negative offset: that
// would extend the scrollable area and make the page horizontally oversized.
ok('the skip link is parked on a transform, not an offset', !/\.skip \{[^}]*left: -9999px/.test(siteCss))
// The doc layout sets block padding only. As a shorthand it reset the rail's
// horizontal gutter, which put the copy against the screen edge on a phone and
// left the wide table overhanging it.
ok('the doc layout does not reset the rail gutter', /\.doc-wrap \{[^}]*padding-block:/.test(siteCss) && !/\.doc-wrap \{[^}]*padding: clamp/.test(siteCss))
ok('the doc body may shrink below a wide table', /\.doc-body \{[^}]*min-width: 0/.test(siteCss))

// Regression checks from full audit: persisted narration language, clean
// playback finish notification/sleep cleanup, and audio pause on media pause.
const langSrc = fsMod.readFileSync('src/lib/lang.ts', 'utf8')
ok('narration language reads persisted localStorage on init', /localStorage\.getItem\(KEY\)/.test(langSrc))
ok('engine publishes paused state when the final scene finishes', /this\.set\(\{ playing: false, elapsed: this\.snap\.duration \}\)\s*\n\s*this\.publish\(false\)/.test(engineSrc))
ok('usePlayer subscribes night sleep timer to audio updates', /audio\.subscribe\(apply\)/.test(hookSrc))

// 36. a prophet on the home screen opens their nights, and a night opens the
// player. Tapping a prophet used to swap the hero in place, so there was no
// way to choose a night from the front door.
const homeSrc2 = fsMod.readFileSync('src/screens/Home.tsx', 'utf8')
const appSrc2 = fsMod.readFileSync('src/QasasApp.tsx', 'utf8')
const settingsSrc2 = fsMod.readFileSync('src/screens/Settings.tsx', 'utf8')
const playerSrc2 = fsMod.readFileSync('src/components/Player.tsx', 'utf8')
const hookSrc2 = fsMod.readFileSync('src/lib/usePlayer.ts', 'utf8')
const engineSrc4 = fsMod.readFileSync('src/lib/audioEngine.ts', 'utf8')
const downloadsSrc = fsMod.readFileSync('src/lib/downloads.ts', 'utf8')

ok('tapping a prophet on the shelf opens their nights',
  /onOpen=\{\(\) => onOpenStory\(story\.id\)\}/.test(homeSrc2) && !/setSelected/.test(homeSrc2))
ok('the home screen hands the prophet to its chapters',
  /onOpenStory=\{\(id\) => navigate\(\{ name: 'story', id, originTab: 'home' \}\)\}/.test(appSrc2))
ok('the hero opens the chapter it shows', /<FeatureChapter[\s\S]{0,200}?onOpen=\{onOpenChapter\}/.test(homeSrc2))
const libraryCardsSrc = fsMod.readFileSync('src/components/LibraryCards.tsx', 'utf8')
ok('the nights page saves the season it shows', /downloads\.planStory\(id\)/.test(libraryCardsSrc))
ok('choosing a night opens the player where it was left',
  /onClick=\{\(\) => onOpen\(chapter\)\}/.test(libraryCardsSrc) &&
    /audio\.seekTo\(savedElapsed\)/.test(hookSrc2))
ok('choosing a night that is already open does not move the playhead',
  /snap\.started && snap\.sceneIndex === initialScene/.test(hookSrc2) && /if \(!inside\) audio\.jumpToScene/.test(hookSrc2))
ok('the player says when the next chapter is being saved', /Saving next chapter/.test(playerSrc2))
ok('Settings can switch the saving off, hold it to Wi-Fi, and clear it',
  /autoDownload/.test(settingsSrc2) && /wifiOnly/.test(settingsSrc2) && /downloads\.clear\(\)/.test(settingsSrc2))

// 37. the engine must be able to recover from a scene that will not play, and
// the store must keep nights on the device. Checked in behaviour by 25b; these
// guard the shape so the behaviour cannot be quietly dropped.
ok('the engine plays clips through the download store',
  /downloads\.urlFor\(path\)/.test(engineSrc4) && /downloads\.warm\(/.test(engineSrc4))
ok('the engine recovers from a clip that fails to load',
  /addEventListener\('error'/.test(engineSrc4) && /private onError\(\)/.test(engineSrc4))
ok('the engine watches for audio that has stopped advancing',
  /private startWatchdog\(\)/.test(engineSrc4) && /private recover\(/.test(engineSrc4))
ok('a play that is refused is retried rather than ending the night',
  /private async attemptPlay\(/.test(engineSrc4) && /private giveUp\(\)/.test(engineSrc4))
ok('the store keeps nights in Cache Storage',
  /caches\.open\(CACHE\)/.test(downloadsSrc) && /cache\.put\(path/.test(downloadsSrc))
ok('the store looks two nights ahead of the one being read',
  /const LOOKAHEAD = 2/.test(downloadsSrc) && /nightsAfter\(focus\.chapterId, LOOKAHEAD\)/.test(downloadsSrc))

// Ghost-asset checks: every shipped image in public/assets/scenes and
// site/assets/scenes must actually be referenced by stories.ts or site/.
const usedAppImages = new Set<string>()
for (const s of stories) {
  usedAppImages.add(s.cover)
  for (const c of s.chapters) for (const sc of c.scenes) usedAppImages.add(sc.image)
}
// Category art and the player's fallback / Yusuf card art are also used.
for (const category of categories) usedAppImages.add(category.image)
usedAppImages.add('stars.png')
const shippedAppImages = fsMod.readdirSync('public/assets/scenes')
const unusedAppImages = shippedAppImages.filter((f) => !usedAppImages.has(f))
ok('no unused scene paintings ship in public/assets/scenes', unusedAppImages.length === 0, unusedAppImages.join(', '))

const siteHtmlAll = fsMod
  .readdirSync('site', { recursive: true })
  .filter((f) => typeof f === 'string' && f.endsWith('.html'))
  .map((f) => fsMod.readFileSync(`site/${f}`, 'utf8'))
  .join('\n')
const shippedSiteScenes = fsMod.readdirSync('site/assets/scenes')
const unusedSiteScenes = shippedSiteScenes.filter((f) => !siteHtmlAll.includes(`assets/scenes/${f}`))
ok('no unused scene thumbnails ship in site/assets/scenes', unusedSiteScenes.length === 0, unusedSiteScenes.join(', '))

// 38. the audio generator may be given a performance-tagged copy of a scene's
// English narration, in the ElevenLabs style ([reverent], [long pause]).
//
// It must be the same words. Strip the tags and the result has to be the text
// the reader sees, or the voice would be saying something the screen does not,
// which is the one thing the one-clip-per-scene design exists to prevent. And
// no tag may ever reach the reader, in any language.
const stripTags = (s: string) => s.replace(/\[[^\]]*\]/g, ' ').replace(/\s+/g, ' ').trim()
const collapse = (s: string) => s.replace(/\s+/g, ' ').trim()
const tagged = scriptChapters.flatMap((c) =>
  c.scenes.filter((s) => s.audioEn).map((s) => ({ id: `${c.id}/${s.id}`, same: stripTags(s.audioEn!) === collapse(s.text) })),
)
ok(
  'every tagged audio script reads back as the text the reader sees',
  tagged.length > 0 && tagged.every((t) => t.same),
  tagged.filter((t) => !t.same).map((t) => t.id).join(' ') || `${tagged.length} tagged`,
)
ok(
  'a tagged audio script carries at least one tag',
  tagged.length > 0 &&
    scriptChapters.every((c) => c.scenes.every((s) => !s.audioEn || /\[[^\]]+\]/.test(s.audioEn))),
)
const leaked = scriptChapters.flatMap((c) =>
  c.scenes
    .filter((s) => [s.text, s.textHi ?? '', s.caption].some((t) => /\[[a-z][^\]]*\]/.test(t)))
    .map((s) => `${c.id}/${s.id}`),
)
ok('no performance tag reaches the reader', leaked.length === 0, leaked.join(' '))

// 39. Reverence: a beat is held, and the hall opens, only for spoken lines.
//
// The audio engine finds those lines in the scene text (quotation marks, plus
// the Qur'anic wording a scene lists in `recited`) and lines them up with the
// real silences in the clip. An unbalanced quote would leave the hall open for
// the rest of the scene, and a listed line that no longer matches the text
// would be silently ignored, so both are checked here rather than by ear.
const oddQuotes = scriptChapters.flatMap((c) =>
  c.scenes.filter((s) => (s.text.match(/"/g)?.length ?? 0) % 2 !== 0).map((s) => `${c.id}/${s.id}`),
)
ok('every English scene opens and closes its quotation marks', oddQuotes.length === 0, oddQuotes.join(' '))
ok('hall treatment starts before the line and eases in at the quote edges',
  /m\.exact \? 0\.08 : m\.aligned \? 0\.14 : 0\.55/.test(engineSrc4) &&
    /hallGain\.gain\.setTargetAtTime\(targetSend, now, open \? 0\.03 : 0\.035\)/.test(fsMod.readFileSync('src/lib/sanctuaryReverb.ts', 'utf8')) &&
    /dryShelf\.gain\.setTargetAtTime\(targetLift, now, open \? 0\.07 : 0\.12\)/.test(fsMod.readFileSync('src/lib/sanctuaryReverb.ts', 'utf8')),
)

// 39b. Season chapters (Maryam, Hud, Yusuf) carry audio-aligned quote and
// sentence timings, computed offline from the clips themselves, so the hall
// opens on the voice instead of on the text estimate. A track that no longer
// matches its scene's text must fall back to the estimate, never be applied.
const seasonTimings = JSON.parse(fsMod.readFileSync('src/data/seasonTimings.json', 'utf8')) as Record<
  string,
  { scenes: { quotes: unknown[]; sentences: unknown[] }[] }
>
const seasonProblems: string[] = []
const storiesWithAudioTimings = stories.filter((story) => story.id !== 'iblis')
for (const lang of ['en', 'hi']) {
  for (const story of storiesWithAudioTimings) {
    for (const chapter of story.chapters) {
      const key = `${lang}/${chapter.id}`
      const track = seasonTimings[key]
      if (!track) { seasonProblems.push(`missing ${key}`); continue }
      if (track.scenes.length !== chapter.scenes.length) seasonProblems.push(`scenes ${key}`)
      chapter.scenes.forEach((scene, i) => {
        const text = lang === 'hi' ? scene.textHi ?? '' : scene.text
        if (track.scenes[i].quotes.length !== quoteSpans(text).length) seasonProblems.push(`quotes ${key}/${i}`)
        if (track.scenes[i].sentences.length !== splitSentences(text).length) seasonProblems.push(`sentences ${key}/${i}`)
      })
    }
  }
}
ok('every season chapter has audio-aligned timings', seasonProblems.length === 0, seasonProblems.slice(0, 6).join(' '))
ok('Maryam ships precomputed hall timings', !!seasonTimings['en/maryam-1'] && !!seasonTimings['hi/maryam-1'])
ok('the locked seasons ship timings too', !!seasonTimings['en/adam-1'] && !!seasonTimings['hi/nuh-1'])
ok('the engine uses the precomputed season timings',
  /sceneTiming\(chapterId, trackLang\)/.test(engineSrc4) && /pre\.quotes\.length === lines\.length/.test(engineSrc4))
ok('the player follows the precomputed season sentences',
  /sceneTiming\(chapter\.id, scriptLang\)/.test(playerSrc2) && /readingIndex\(activeParts, activeSceneElapsed, activeSceneDuration, sceneSentences\)/.test(playerSrc2))
const adamChapters = scriptChapters.filter((c) => c.id.startsWith('adam-'))
const adamQuoteDrift = adamChapters.flatMap((c) => c.scenes.flatMap((s, i) =>
  quoteSpans(s.text).length === quoteSpans(s.textHi ?? '').length ? [] : [`${c.id}/${i}`],
))
ok('all 36 Adam Hinglish scenes preserve the spoken quote breaks', adamChapters.reduce((n, c) => n + c.scenes.length, 0) === 36 && adamQuoteDrift.length === 0, adamQuoteDrift.join(' '))
ok('Adam Hinglish is a fresh script, not an English text duplicate', adamChapters.every((c) => c.scenes.every((s) => s.textHi && s.textHi !== s.text)))

const adam1 = scriptChapters.find((c) => c.id === 'adam-1')
const adam1Quotes = adam1 ? adam1.scenes.map((s) => quoteSpans(s.text).length) : []
ok('the first night has quotes in scenes 2, 3 and 4 only', adam1Quotes.join(',') === '0,1,1,1,0', adam1Quotes.join(','))
ok('an unquoted scene yields no span', quoteSpans('No one speaks here.').length === 0)
ok('a quote yields one span between 0 and 1', (() => {
  const [q] = quoteSpans('Before. "I am placing in the earth a successor." After.')
  return !!q && q.f0 > 0 && q.f0 < q.f1 && q.f1 < 1
})())
ok('curly quotes are found too', quoteSpans('He said, “I know what you do not know.”').length === 1)
ok('a sentence ending in a curly closing quote splits from the next', (() => {
  const parts = splitSentences('He said, “Go in peace.” Then the door opened.')
  return parts.length === 2 && parts[0].endsWith('peace.”') && parts[1] === 'Then the door opened.'
})())
ok('a sentence ending in a straight closing quote splits from the next', (() => {
  const parts = splitSentences('He said, "Go in peace." Then the door opened.')
  return parts.length === 2 && parts[0].endsWith('peace."') && parts[1] === 'Then the door opened.'
})())
ok('a quoted sentence inside a paragraph keeps its own boundary', (() => {
  const parts = splitSentences('The father said, “Indeed, I know.” The sons waited.')
  return parts.length === 2 && parts[0] === 'The father said, “Indeed, I know.”'
})())

// Qur'anic wording read as narration, without quotation marks.
const recited = scriptChapters.flatMap((c) =>
  c.scenes.flatMap((s) => (s.recited ?? []).map((r) => ({ id: `${c.id}/${s.id}`, r, s }))),
)
ok(
  'every recited line is copied exactly from its scene',
  recited.length > 0 && recited.every((x) => x.s.text.includes(x.r.text)),
  recited.filter((x) => !x.s.text.includes(x.r.text)).map((x) => x.id).join(' ') || `${recited.length} recited`,
)
ok(
  'every recited line cites a Qur an verse its scene already cites',
  recited.every((x) => x.s.refs.some((ref) => ref.degree === 'quran' && ref.loc === x.r.loc)),
  recited.filter((x) => !x.s.refs.some((ref) => ref.degree === 'quran' && ref.loc === x.r.loc)).map((x) => `${x.id} ${x.r.loc}`).join(' '),
)
const probeText = 'The Qur’an says it plainly: He created him from dust. Clay, and water.'
ok('a recited line is found in the text', (() => {
  const spans = speechSpans(probeText, ['He created him from dust.'])
  return spans.length === 1 && probeText.slice(spans[0].f0 * probeText.length, spans[0].f1 * probeText.length) === 'He created him from dust.'
})())
ok('a recited line that is not in this language is skipped', speechSpans(probeText, ['not this one']).length === 0)
ok('a recited line already inside quotation marks is not counted twice', (() => {
  const t = 'He said: "I know what you do not know." Then silence.'
  return speechSpans(t, ['I know what you do not know.']).length === 1
})())
ok('a recited line after a quote is ordered after it', (() => {
  const t = 'He said: "Be." And it was. Then the earth.'
  const spans = speechSpans(t, ['And it was.'])
  return spans.length === 2 && spans[0].f0 < spans[1].f0 && spans[1].f0 < spans[1].f1
})())

// The estimate: where a line falls in a clip, from the text alone.
ok('the estimate puts a line inside the clip, in order', (() => {
  const t = 'Before there was anyone to watch, the earth was already here. "I am placing in the earth a successor." A khalifah, one who answers for what he does with it.'
  const [q] = quoteSpans(t)
  const [a, b] = estimateSpan(t, q, 20)
  return a > 0 && a < b && b < 20
})())
ok('a longer line is given more time', (() => {
  const short = 'He said: "Be." Then the earth.'
  const long = 'He said: "Be, and it is, and every thing is as He wills it to be." Then the earth.'
  const qs = quoteSpans(short)
  const ql = quoteSpans(long)
  return estimateSpan(short, qs[0], 10)[1] - estimateSpan(short, qs[0], 10)[0] < estimateSpan(long, ql[0], 10)[1] - estimateSpan(long, ql[0], 10)[0]
})())
ok('an empty clip or text estimates nothing', estimateSpan('', quoteSpans('"x"')[0], 0).join() === '0,0' && estimateSpan('"x"', quoteSpans('"x"')[0], 0).join() === '0,0')

// Silences: what the beat before a line is lined up with.
const tone = (sr: number, seconds: number, amp = 0.5) => {
  const out = new Float32Array(Math.floor(sr * seconds))
  for (let i = 0; i < out.length; i++) out[i] = amp * Math.sin((2 * Math.PI * 220 * i) / sr)
  return out
}
const twoTones = (() => {
  const sr = 8000
  const a = tone(sr, 1)
  const gap = new Float32Array(Math.floor(sr * 0.4))
  const b = tone(sr, 1)
  const out = new Float32Array(a.length + gap.length + b.length)
  out.set(a, 0)
  out.set(b, a.length + gap.length)
  return { sr, out }
})()
const foundSilences = findSilences(twoTones.out, twoTones.sr)
ok('a quiet stretch between two tones is found', foundSilences.length === 1 && Math.abs(foundSilences[0].from - 1) < 0.03 && Math.abs(foundSilences[0].to - 1.4) < 0.03, JSON.stringify(foundSilences))
ok('a soft consonant is not a pause', findSilences(tone(8000, 1, 0.5), 8000).length === 0)
ok('a gap as short as 50 ms is found, so a colon can be a pause', (() => {
  const sr = 8000
  const out = new Float32Array(2 * sr + Math.floor(sr * 0.05))
  out.set(tone(sr, 1), 0)
  out.set(tone(sr, 1), sr + Math.floor(sr * 0.05))
  const found = findSilences(out, sr)
  return found.length === 1 && found[0].from >= 1 && found[0].to <= 1.06
})())
ok('silence shorter than the minimum is not a pause', (() => {
  const sr = 8000
  const out = new Float32Array(2 * sr + Math.floor(sr * 0.03))
  out.set(tone(sr, 1), 0)
  out.set(tone(sr, 1), sr + Math.floor(sr * 0.03))
  return findSilences(out, sr).length === 0
})())
ok('a line starts where the nearest silence ends', silenceEndingNear(foundSilences, 1.3, 0.45)?.to === foundSilences[0].to)
ok('an estimate with no silence near it is not trusted', silenceEndingNear(foundSilences, 2.5, 0.45) === null)
ok('a line ends where the nearest silence starts', silenceStartingNear(foundSilences, 1.1, 1, 0.3) === foundSilences[0].from)
ok('the search for the end reaches back a second but forward only a little', silenceStartingNear(foundSilences, 1.8, 1, 0.3) === foundSilences[0].from && silenceStartingNear(foundSilences, 0.5, 1, 0.3) === null)

// Lining a line up with the audio: the estimate from the text, against the
// silences that are really there.
const sil = (from: number, to: number) => ({ from, to })
ok('a line with a clear pause before it is taken at the estimate', (() => {
  const r = lineUp([sil(2.2, 2.6), sil(8.6, 9.3)], 2.7, 9.4)
  return r.start === 2.6 && r.end === 8.6 && r.lead > 0 && r.lead <= 0.05
})())
ok('a line whose estimate drifted is found by measuring back from its end', (() => {
  // the text put the start a second late, and the nearest pause to its end is
  // the one after the next sentence; the pause that fits the line's own
  // length is the earlier one
  const r = lineUp([sil(0.96, 1.01), sil(3.59, 4.01), sil(4.67, 5.2)], 1.99, 4.4)
  return r.start === 1.01 && r.end === 3.59 && r.lead > 0 && r.lead <= 0.031
})())
ok('a quote boundary over a second early is still found', (() => {
  const r = lineUp([sil(2, 2.15), sil(8.2, 8.8)], 2.7, 9.4)
  return r.start === 2.15 && r.end === 8.2 && r.tail
})())
ok('a drifted start and end can be paired across the wider window', (() => {
  const r = lineUp([sil(1.5, 1.8), sil(6.21, 6.9)], 2.42, 7.42)
  return r.start === 1.8 && r.end === 6.21 && r.tail
})())
ok('a short gap is a pause only inside a short line', (() => {
  // the same gap, in a line of two seconds and in a line of six: a long line
  // has a dozen consonant closures that look just like it
  const short = lineUp([sil(2.2, 2.25), sil(4.2, 4.7)], 2.3, 4.3)
  const long = lineUp([sil(2.2, 2.25), sil(8.2, 8.7)], 2.3, 8.3)
  return short.start === 2.25 && long.start === null
})())
ok('the beat begins inside the silence, however short it is', (() => {
  const short = lineUp([sil(2.2, 2.25), sil(4.6, 5.3)], 2.3, 4.7)
  const long = lineUp([sil(2.2, 2.9), sil(4.6, 5.3)], 2.95, 4.7)
  return short.start === 2.25 && short.lead > 0 && short.lead < 0.031 && long.start === 2.9 && long.lead === 0.05
})())
ok('a line with no pause before it is not given a start', lineUp([sil(8.6, 9.3)], 2.7, 9.4).start === null)
ok('a line with no silence anywhere keeps the text estimate', (() => {
  const r = lineUp([], 2.7, 9.4)
  return r.start === null && r.end === 9.4
})())
ok('a short gap far from both estimates is not trusted', lineUp([sil(0.3, 0.35), sil(8.6, 9.3)], 2.7, 9.4).start === null)

// The beat after a line: only where a clear pause follows it, and only where
// that pause is far enough in to be the end of the line.
ok('a line that ends on a clear pause may be followed by a beat', (() => {
  const r = lineUp([sil(2.2, 2.6), sil(8.6, 9.3)], 2.7, 9.4)
  return r.tail === true && r.end === 8.6
})())
ok('a line the voice runs on from is not followed by a beat', lineUp([sil(2.2, 2.6)], 2.7, 9.4).tail === false)
ok('a pause too close to the start is a breath inside the line, not its end', (() => {
  // the estimate gives the line 1.8 seconds; the nearest pause is one second
  // in, which is where a comma would be, so the estimate stands
  const r = lineUp([sil(2.2, 2.6), sil(3.6, 4.1), sil(9.6, 10.2)], 2.7, 4.5)
  return r.tail === false && r.end === 4.5
})())
ok('a line with no pause before it can still be followed by a beat', (() => {
  const r = lineUp([sil(8.6, 9.3)], 2.7, 9.4)
  return r.start === null && r.tail === true
})())

// The engine: the beat is 0.3 s, and it is only ever held where a real silence
// backs the estimate.
ok('the engine holds a beat of 0.3 seconds', /const HOLD_MS = 300\b/.test(engineSrc4))
ok('the engine holds only at a line backed by a real silence', /m\.exact && !m\.held/.test(engineSrc4) && /m\.exact = true/.test(engineSrc4))
ok('a beat that would land inside a line is spent, not held', /t > m\.start - 0\.015/.test(engineSrc4))
ok('the engine holds a beat after a line too', /if \(!m\.tail \|\| m\.rested\) continue/.test(engineSrc4) && /t >= m\.end/.test(engineSrc4))
ok('a beat that would land in the narration is spent, not held', /t > m\.end \+ 0\.06/.test(engineSrc4))

// Reading speed: a new reader starts at 1x. The old 0.8x default migrates;
// explicit choices at other speeds stay intact.
const { prefsStore, SPEEDS, liftSpeed } = await import('../src/lib/prefs')
ok('the default speed is 1x', /speed: 1,/.test(fsMod.readFileSync('src/lib/prefs.ts', 'utf8')) && prefsStore.get().speed === 1)
ok('1x is one of the speeds on offer', SPEEDS.includes(1))
ok('the previous 0.8x default migrates to 1x', liftSpeed(0.8) === 1)
ok('a speed picked by hand is kept', liftSpeed(0.75) === 0.75 && liftSpeed(0.9) === 0.9 && liftSpeed(1.15) === 1.15)
ok('a speed this build does not offer is not lifted', liftSpeed(2) === null && liftSpeed(undefined) === null && liftSpeed('fast') === null)

// 28. the engine really holds both beats, and only where a silence backs them.
//
// The checks above prove lineUp's arithmetic on lists of silences. This drives
// the real engine: a fake <audio> element, and a fake decoder that hands back
// a waveform with gaps where the voice is said to pause. What is asserted is
// the element being paused, which is the part the reader hears.
{
  const g = globalThis as unknown as Record<string, unknown>
  const saved = {
    window: g.window,
    document: g.document,
    fetch: g.fetch,
    Audio: g.Audio,
    caches: g.caches,
    localStorage: g.localStorage,
    clearInterval: g.clearInterval,
    OfflineAudioContext: g.OfflineAudioContext,
  }
  const realSetTimeout = setTimeout
  const realClearTimeout = clearTimeout
  const nap = (ms: number) => new Promise<void>((r) => realSetTimeout(r, ms))
  const until = async (cond: () => boolean, ms = 1500) => {
    const end = Date.now() + ms
    while (!cond() && Date.now() < end) await nap(5)
    return cond()
  }

  // Timeouts are real, because a held beat is one. Intervals are only ever run
  // by hand, so the watchdog cannot fire in the middle of a measurement.
  const intervals = new Map<number, () => void>()
  let nextInterval = 1
  g.window = {
    setTimeout: (f: () => void, t: number) => realSetTimeout(f, t),
    clearTimeout: realClearTimeout,
    setInterval: (f: () => void) => {
      const id = nextInterval++
      intervals.set(id, f)
      return id
    },
    clearInterval: (id: number) => { intervals.delete(id) },
    addEventListener: () => {},
  }
  // The engine clears its intervals through the global, not through window.
  g.clearInterval = (id: number) => { intervals.delete(id) }
  g.document = { baseURI: 'https://app.test/', addEventListener: () => {}, visibilityState: 'visible' }
  g.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} }

  const stores = new Map<string, Map<string, Response>>()
  const absolute = (p: string) => new URL(p, 'https://app.test/').href
  g.caches = {
    open: async (name: string) => {
      const store = stores.get(name) ?? new Map<string, Response>()
      stores.set(name, store)
      return {
        put: async (p: string, res: Response) => { store.set(absolute(p), res) },
        match: async (p: string) => store.get(absolute(p))?.clone(),
        keys: async () => [...store.keys()].map((url) => ({ url })),
        delete: async (p: string) => store.delete(absolute(p)),
      }
    },
    delete: async (name: string) => stores.delete(name),
  }

  const text = 'He looked at the sky. "I know what you do not know." Then he was silent.'
  const SECONDS = 10
  const [estStart, estEnd] = estimateSpan(text, speechSpans(text)[0], SECONDS)
  // The voice reads a little slower than the text model expects, so the real
  // pauses are not where the estimate puts them.
  const grid = (x: number) => Math.round(x * 100) / 100
  const realStart = grid(estStart + 0.15)
  const realEnd = grid(estEnd + 0.15)

  /** A waveform: loud everywhere except inside the gaps. */
  let wave: { sampleRate: number; getChannelData: () => Float32Array } = {
    sampleRate: 8000,
    getChannelData: () => new Float32Array(0),
  }
  const buildWave = (gaps: [number, number][]) => {
    const rate = 8000
    const perFrame = rate / 100
    const out = new Float32Array(SECONDS * rate)
    for (let i = 0; i < out.length; i++) {
      const frame = Math.floor(i / perFrame)
      const quiet = gaps.some(([a, b]) => frame >= Math.round(a * 100) && frame < Math.round(b * 100))
      out[i] = quiet ? 0 : 0.5
    }
    wave = { sampleRate: rate, getChannelData: () => out }
  }
  class FakeDecoder {
    decodeAudioData() {
      return Promise.resolve(wave)
    }
  }
  g.OfflineAudioContext = FakeDecoder

  g.fetch = async (path: string) => {
    if (String(path).includes('manifest.json')) {
      return { ok: true, json: async () => ({ 'en/beat': [{ scene: 0, file: 'beat-0.mp3', duration: SECONDS }] }) }
    }
    return new Response(new Blob([`clip:${path}`], { type: 'audio/mpeg' }), { status: 200 })
  }

  class BeatAudio {
    paused = true
    playbackRate = 1
    volume = 1
    duration = SECONDS
    playCalls = 0
    pauseCalls = 0
    /** When the element was last paused, and when it was started again. */
    pausedAt = 0
    resumedAt = 0
    private source = ''
    private clock = 0
    private ready = false
    private pendingMeta = false
    private listeners: Record<string, (() => void)[]> = {}
    constructor() {
      made.push(this)
    }
    addEventListener(k: string, f: () => void) {
      ;(this.listeners[k] ||= []).push(f)
    }
    private fire(k: string) {
      ;(this.listeners[k] || []).forEach((f) => f())
    }
    get src() {
      return this.source
    }
    set src(v: string) {
      this.source = v
      this.clock = 0
      this.ready = false
      this.pendingMeta = true
    }
    get currentTime() {
      return this.clock
    }
    set currentTime(v: number) {
      if (this.ready) this.clock = v
    }
    async play() {
      if (this.paused && this.playCalls > 0) this.resumedAt = Date.now()
      this.playCalls++
      this.paused = false
      if (this.pendingMeta) {
        this.pendingMeta = false
        realSetTimeout(() => {
          this.ready = true
          this.fire('loadedmetadata')
        }, 2)
      }
    }
    pause() {
      if (!this.paused) this.pausedAt = Date.now()
      this.paused = true
      this.pauseCalls++
    }
  }
  const made: BeatAudio[] = []
  g.Audio = BeatAudio

  const { audio: shared } = await import('../src/lib/audioEngine')
  const Engine = shared.constructor as new () => typeof shared
  type Mark = { start: number; end: number; exact: boolean; tail: boolean; held: boolean; rested: boolean; lead: number }
  type Peek = { el: BeatAudio | null; marks: Mark[][]; lined: boolean[]; holdTicker: number | null }
  const peek = (e: typeof shared) => e as unknown as Peek
  const mark = (e: typeof shared) => peek(e).marks[0][0]
  const el = (e: typeof shared) => peek(e).el as BeatAudio
  /** Run the engine's watch for the next beat once, as its 20 ms timer would. */
  const pulse = (e: typeof shared) => {
    const id = peek(e).holdTicker
    const f = id === null ? undefined : intervals.get(id)
    f?.()
    return !!f
  }
  const engines: (typeof shared)[] = []

  /** Open the scene, start it, and wait for the clip to be lined up with its audio. */
  const open = async (gaps: [number, number][]) => {
    buildWave(gaps)
    const eng = new Engine()
    engines.push(eng)
    await eng.load('beat', [{ id: 's0', text }], { title: 't', album: 'a' })
    await eng.play()
    await until(() => peek(eng).lined[0] === true)
    return eng
  }
  const both = [[realStart - 0.4, realStart], [realEnd, realEnd + 0.5]] as [number, number][]

  // A pause before the line and a pause after it: both beats are held.
  const a = await open(both)
  const am = mark(a)
  ok(
    'the engine moves a line to where the voice really pauses',
    am.exact && am.tail && Math.abs(am.start - realStart) < 0.02 && Math.abs(am.end - realEnd) < 0.02,
    `start ${am.start.toFixed(2)} (estimate ${estStart.toFixed(2)}), end ${am.end.toFixed(2)} (estimate ${estEnd.toFixed(2)})`,
  )
  el(a).currentTime = am.start - 0.5
  pulse(a)
  await nap(60)
  ok('nothing is held while the narration before the line is running', el(a).pauseCalls === 0 && !el(a).paused)
  // The beat begins a hair before the voice does, inside the silence.
  el(a).currentTime = am.start - am.lead
  pulse(a)
  ok('the element is paused for the beat before the line', await until(() => el(a).paused && el(a).pauseCalls === 1))
  ok('and plays again after it', await until(() => !el(a).paused && el(a).playCalls === 2) && am.held)
  ok('the beat before the line lasts 0.3 seconds', el(a).resumedAt - el(a).pausedAt >= 295 && el(a).resumedAt - el(a).pausedAt < 700, `${el(a).resumedAt - el(a).pausedAt} ms`)
  el(a).currentTime = am.end - 0.1
  pulse(a)
  await nap(60)
  ok('nothing is held while the line is still being spoken', el(a).pauseCalls === 1 && !el(a).paused)
  el(a).currentTime = am.end
  pulse(a)
  ok('the element is paused for the beat after the line', await until(() => el(a).paused && el(a).pauseCalls === 2))
  ok('and plays again after it', await until(() => !el(a).paused && el(a).playCalls === 3) && am.rested)
  ok('the beat after the line lasts 0.3 seconds', el(a).resumedAt - el(a).pausedAt >= 295 && el(a).resumedAt - el(a).pausedAt < 700, `${el(a).resumedAt - el(a).pausedAt} ms`)
  // The watch stays armed so the hall can close on the quote's end, and stops
  // once the playhead is past the last quote in the scene.
  el(a).currentTime = am.end + 0.7
  pulse(a)
  ok('the watch stops once the playhead is past the last quote', peek(a).holdTicker === null)

  // A reader who lands inside the line, or who is already past it, gets no
  // beat: a pause there would cut into a word.
  const b = await open(both)
  const bm = mark(b)
  el(b).currentTime = bm.start + 0.6
  pulse(b)
  await nap(60)
  ok('a reader who arrives inside the line gets no beat before it', el(b).pauseCalls === 0 && bm.held)
  el(b).currentTime = bm.end + 0.7
  pulse(b)
  await nap(60)
  ok('nor one after it, once the narration has moved on', el(b).pauseCalls === 0 && bm.rested && peek(b).holdTicker === null)
  // Going back to the top of the clip puts both beats ahead of the playhead again.
  b.seek(0)
  await until(() => !bm.held && !bm.rested && peek(b).holdTicker !== null)
  ok('going back before the line offers both beats again', !bm.held && !bm.rested)
  el(b).currentTime = bm.start - bm.lead
  pulse(b)
  ok('and the beat before it is held again', await until(() => el(b).paused && el(b).pauseCalls === 1))
  await until(() => !el(b).paused)

  // No pause anywhere in the clip: the estimate is not trusted with anything.
  const c = await open([])
  const cm = mark(c)
  ok('a clip with no pause in it gets no beat at all', !cm.exact && !cm.tail)
  el(c).currentTime = estStart
  pulse(c)
  el(c).currentTime = estEnd
  pulse(c)
  await nap(60)
  ok('and the voice is never paused', el(c).pauseCalls === 0)
  // With nothing to hold, the watch only stops once the playhead is past the
  // last estimated line.
  el(c).currentTime = estEnd + 0.7
  pulse(c)
  ok('and the watch stops once the playhead is past the estimate', peek(c).holdTicker === null)

  // A pause before the line, and a breath in the middle of it: the breath is
  // not the end of the line, so nothing is held after it.
  const d = await open([[realStart - 0.4, realStart], [realStart + 1.5, realStart + 1.8]])
  const dm = mark(d)
  ok('a breath inside a line is not taken for its end', dm.exact && !dm.tail && Math.abs(dm.end - estEnd) < 0.001)
  el(d).currentTime = dm.end
  pulse(d)
  await nap(60)
  ok('so no beat is held after it', el(d).pauseCalls === 0)

  // A pause after the line and none before it: the voice runs straight into
  // the line and is held when it ends.
  const e = await open([[realEnd, realEnd + 0.5]])
  const em = mark(e)
  ok('a line with no pause before it is still followed by a beat', !em.exact && em.tail && Math.abs(em.end - realEnd) < 0.02)
  el(e).currentTime = em.start - em.lead
  pulse(e)
  await nap(60)
  ok('the voice runs straight into the line', el(e).pauseCalls === 0)
  el(e).currentTime = em.end
  pulse(e)
  ok('and is held when the line ends', await until(() => el(e).paused && el(e).pauseCalls === 1))
  ok('then plays on', await until(() => !el(e).paused) && em.rested)

  for (const eng of engines) eng.pause()
  g.window = saved.window
  g.document = saved.document
  g.fetch = saved.fetch
  g.Audio = saved.Audio
  g.caches = saved.caches
  g.localStorage = saved.localStorage
  g.clearInterval = saved.clearInterval
  g.OfflineAudioContext = saved.OfflineAudioContext
}



// 45. Categories remain the first library choice, with companions separate from Prophets.
const qasasAppSrc = fsMod.readFileSync('src/QasasApp.tsx', 'utf8')
const categoriesScreenSrc = fsMod.readFileSync('src/screens/Categories.tsx', 'utf8')
const audioManifestText = fsMod.readFileSync('public/audio/manifest.json', 'utf8')
ok(
  'the bottom dock opens Categories instead of a flat Chapters list',
  /label="Categories" active=\{activeTab === 'categories'\}/.test(qasasAppSrc) && !/label="Chapters" active=\{activeTab === 'chapters'\}/.test(qasasAppSrc),
)
ok(
  'Prophets, Sahaba and Iblis stay distinct top-level shelves',
  ['prophets', 'sahaba', 'iblis'].every((id) => libraryCategories.some((category) => category.id === id)),
)
ok(
  'Prophets and Sahaba remain separate categories',
  libraryCategories.some((category) => category.id === 'prophets') &&
    libraryCategories.some((category) => category.id === 'sahaba' && category.status === 'coming') &&
    /categoryId === 'prophets'/.test(categoriesScreenSrc) && /categoryId === 'sahaba'/.test(categoriesScreenSrc),
)
ok(
  'every category has its own lightweight noir artwork',
  libraryCategories.every((category) => {
    const path = `public/${category.image}`
    return fsMod.existsSync(path) && fsMod.statSync(path).size < 350_000
  }),
  libraryCategories.map((category) => `${category.id}:${Math.round(fsMod.statSync(`public/${category.image}`).size / 1024)}KB`).join(' · '),
)
ok(
  'category cards layer art, color glow and legible title copy',
  /major-category-card__image/.test(categoriesScreenSrc) && /major-category-card__glow/.test(categoriesScreenSrc) && /\.major-category-card__glow/.test(fsMod.readFileSync('src/app/library.css', 'utf8')),
)
ok(
  'Prophets opens the regular story shelf and other collections show preparation states',
  /readyStories\.map\(/.test(categoriesScreenSrc) && /category-coming/.test(categoriesScreenSrc),
)
ok(
  'the audio manifest contains only known story tracks and the English Iblis reader',
  Object.keys(JSON.parse(audioManifestText) as Record<string, unknown>).every((key) => {
    const [lang, chapterId] = key.split('/')
    return ((lang === 'en' || lang === 'hi') && allChapters.some((chapter) => chapter.id === chapterId)) ||
      (lang === 'en' && iblisChapters.some((chapter) => chapter.id === chapterId))
  }),
)

console.log(fail === 0 ? '\nALL PASS' : `\n${fail} FAILURES`)
process.exit(fail === 0 ? 0 : 1)

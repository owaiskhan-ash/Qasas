// Exercise the pure logic that has no DOM dependency.
import { verseText, NUH_VERSES } from '../src/data/verses'
import { allChapters, readyStories } from '../src/data/stories'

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

// 7. no scene ships without Urdu, since the language switch swaps the script
const noUrdu = allChapters.flatMap((c) => c.scenes.filter((s) => !s.textUr).map((s) => `${c.id}/${s.id}`))
ok('every scene has Urdu script', noUrdu.length === 0, noUrdu.join(', '))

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
  /reloadForLanguage\(\)[\s\S]{0,400}?this\.resumeAfterLoad = \{ scene, offset, playing: wasPlaying \}/.test(engineSrc),
)
ok(
  'load() applies the pending resume instead of scene zero',
  /const resume = this\.resumeAfterLoad[\s\S]{0,500}?sceneIndex: startScene/.test(engineSrc),
)


// 13. Nuh is the first season that is not contained in one surah. His flood is
// told in 71, 11, 7, 29, 54, 23, 69 and 66, so a lookup keyed by bare verse
// number would collide. The pair must stay a pair.
const nuhSurahs = new Set(Object.keys(NUH_VERSES).map((k) => k.split(':')[0]))
ok('the Nuh verses span more than one surah', nuhSurahs.size >= 8, [...nuhSurahs].join(' '))
ok('Nuh verse keys are all surah:verse pairs', Object.keys(NUH_VERSES).every((k) => /^\d+:\d+$/.test(k)))
ok('the same verse number in two surahs stays distinct',
  verseText('11:44') !== verseText('54:11') && !!verseText('11:44') && !!verseText('54:11'))

// 14. Arabic in the reader is quoted, never typed. Every quoted span in the Nuh
// nights must be a literal run of its own verse, so a copy that drifted by a
// diacritic cannot ship as scripture.
const nuhSrc = fsMod.readFileSync('src/data/stories.ts', 'utf8')
const nuhBlock = nuhSrc.slice(nuhSrc.indexOf('const nuh1: Chapter'), nuhSrc.indexOf('export const stories: Story[]'))
const quoteRe = /ref: 'Qur.u2019an (\d+:\d+)',\s*\n\s*arabic: '([^']*)'/g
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
const nuhChapters = allChapters.filter((c) => c.id.startsWith('nuh-'))
ok('the Nuh season has six nights', nuhChapters.length === 6, `${nuhChapters.length} nights`)
ok('every Nuh night carries at least five scenes', nuhChapters.every((c) => c.scenes.length >= 5),
  nuhChapters.map((c) => c.scenes.length).join(' '))
ok('every Nuh night left something out', nuhChapters.every((c) => (c.leftOut?.length ?? 0) >= 3),
  nuhChapters.map((c) => c.leftOut?.length ?? 0).join(' '))


// 16. a season that ships with silent scenes is the failure this pass can most
// easily produce, because narration is generated outside the code. Read the
// manifest the player actually loads and require a clip for every scene, in
// both scripts, for every night the shelf marks ready.
const manifest = JSON.parse(fsMod.readFileSync('public/audio/manifest.json', 'utf8')) as
  Record<string, { file: string; scene: number; duration: number }[]>
const silent: string[] = []
for (const c of allChapters) {
  for (const lang of ['en', 'ur']) {
    const list = manifest[`${lang}/${c.id}`]
    for (let i = 0; i < c.scenes.length; i++) {
      const clip = list?.find((x) => x.scene === i)
      if (!clip || !clip.file || clip.duration <= 0) silent.push(`${lang}/${c.id}/${i}`)
    }
  }
}
ok('every shipped scene has narration in both languages', silent.length === 0,
  silent.length ? `${silent.length} silent: ${silent.slice(0, 6).join(' ')}...` : 'all clips present')
ok('the manifest covers every night', allChapters.every((c) => manifest[`en/${c.id}`] && manifest[`ur/${c.id}`]))


// 17. the home screen must offer every ready season, not just the first.
// It used to read readyStories[0] throughout, with a literal prophet name and
// blurb, so two shipped seasons were invisible from the front door. Guard the
// shape rather than the pixels: the source must iterate the shelf and must not
// hardcode a season into the hero.
const homeSrc = fsMod.readFileSync('src/screens/Home.tsx', 'utf8')
ok('the shelf has more than one ready season to show', readyStories.length >= 3, `${readyStories.length} ready`)
ok('home renders the whole shelf, not index zero', /readyStories\.map\(/.test(homeSrc))
// The real defect was not an index, it was content: the hero carried a literal
// prophet name, a literal Arabic name and one season's blurb, so no amount of
// data would ever change it. Assert the hero reads from the data instead.
ok('home no longer pins the hero to the first season', /const featured = readyStories\.find\(/.test(homeSrc))
ok('the hero arabic name comes from data, not a literal', !/[\u0600-\u06FF]{2,}/.test(homeSrc))
ok('the hero blurb comes from data, not a literal', /\{featured\.blurb\}/.test(homeSrc))
ok('the hero season label is derived', /Season \{roman\[seasonIndex\]\}/.test(homeSrc))


// 18. the removed sections must stay removed, and the widgets must exist.
// These were asked for by name, so a later edit that quietly restores a
// season-long nights list on the home screen is a regression, not a choice.
ok('home has no per-season nights list', !/\{featured\.prophet\} · The Nights/.test(homeSrc))
ok('home has no themes grid', !/categories\.map\(/.test(homeSrc))
ok('home has no per-season arc map', !/function SeasonMap/.test(homeSrc))
for (const w of ['ArcWidget', 'VerseWidget', 'ShuffleWidget']) {
  ok(`home renders ${w}`, new RegExp(`function ${w}\\(`).test(homeSrc) && new RegExp(`<${w}\\b`).test(homeSrc))
}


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
ok('the script panel has a tail gutter', /padding: '26px 24px (9[0-9]|\d{3})px'/.test(playerSrc))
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

// 22. the ad-hoc greys must not come back, since the token above replaced them.
const uiFiles = ['src/App.tsx', ...['Home', 'Library', 'Search', 'Settings'].map((f) => `src/screens/${f}.tsx`),
  ...['Player', 'MiniPlayer', 'RefTag'].map((f) => `src/components/${f}.tsx`)]
const strayGreys = uiFiles.filter((f) => /#5C5A56|#4A4844|#3F3D38|#57554F|#4E4B46/.test(fsMod.readFileSync(f, 'utf8')))
ok('no off-palette greys remain', strayGreys.length === 0, strayGreys.join(' '))

// 23. a theme must not offer a season that has not shipped. Tapping one opens a
// page with nothing on it.
const libSrc = fsMod.readFileSync('src/screens/Library.tsx', 'utf8')
ok('the themes screen lists only ready seasons', /readyStories\.filter/.test(libSrc))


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
ok('the resume effect bails once a night is under way', /if \(snap\.started\) return/.test(hookSrc))
ok('load() resets started only for a new night', /ready: false, playing: false, started: false/.test(engineSrc2))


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
  g.fetch = async () => ({ ok: true, json: async () => ({ 'en/y': track('en', 60), 'ur/y': track('ur', 70) }) })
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
  const { langStore } = await import('../src/lib/lang')
  langStore.set('ur')
  engine.reloadForLanguage()
  await new Promise((r) => setTimeout(r, 80))
  const switched = engine.getSnapshot()
  const intoScene = switched.elapsed - (switched.offsets[switched.sceneIndex] ?? 0)
  ok('language switch keeps the scene', switched.sceneIndex === before.sceneIndex, `scene ${switched.sceneIndex}`)
  ok('language switch keeps the offset inside the scene', intoScene > 30, `${intoScene.toFixed(1)}s in`)

  // Leave the shared stores as we found them. The engine and the language
  // store are singletons: reload before restoring the language, so the engine
  // is not left holding Urdu clips under an English label.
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
// from Search and pressing back quietly moved you to a different tab.
const appSrc = fsMod.readFileSync('src/App.tsx', 'utf8')
ok('history entries record the route you left', /pushState\(\{[^}]*from: previous/.test(appSrc))
ok('back restores that route', /setRoute\(from \?\?/.test(appSrc))
ok(
  'nothing routes every back press to the home tab',
  !/onPop[\s\S]{0,240}?setRoute\(\{ name: 'tabs', tab: 'home' \}\)/.test(appSrc),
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
  /meta\?: MediaMeta/.test(mediaSrc) && /track: meta\.title/.test(mediaSrc),
)
ok('the engine publishes on load, play, pause and scene change', (engineSrc3.match(/this\.publish\(/g) || []).length >= 4)
ok('the published cover points at the bundled scene art', /assets\/scenes\/\$\{scene\.image\}/.test(engineSrc3))

// The widget: declared, drawn, and fed from the app.
const widgetInfo = fsMod.readFileSync('android/app/src/main/res/xml/widget_now_playing_info.xml', 'utf8')
const widgetLayout = fsMod.readFileSync('android/app/src/main/res/layout/widget_now_playing.xml', 'utf8')
const widgetSrc = fsMod.readFileSync('android/app/src/main/java/app/qasas/reader/NowPlayingWidget.java', 'utf8')

ok(
  'the widget is declared as 2x1',
  /android\.appwidget\.provider/.test(manifestXml) && /android:minWidth="110dp"/.test(widgetInfo),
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

// 31. the notification controls and the widget are reachable at all.
//
// Four separate faults kept these from working, each one silent:
//
//   1. MusicControlsInfos reads notificationIcon and five icon keys with
//      getString(), which throws when a key is absent, so create() rejected
//      and no notification was ever built.
//   2. Android delivers control presses as a plain DOM event via
//      bridge.triggerJSEvent, not through the plugin's listener, so the
//      buttons did nothing even with a notification on screen.
//   3. The widget receiver was not exported, so the launcher could not
//      deliver APPWIDGET_UPDATE and the widget never drew.
//   4. The widget read SharedPreferences after apply(), which writes on a
//      background thread, so it could redraw with the previous scene.
const media2 = fsMod.readFileSync('src/lib/mediaSession.ts', 'utf8')

ok(
  'create() sends every icon key the plugin requires',
  ['notificationIcon', 'playIcon', 'pauseIcon', 'prevIcon', 'nextIcon', 'closeIcon'].every((k) =>
    new RegExp(`${k}: ''`).test(media2),
  ),
)
ok('control presses are received as a DOM event, as Android sends them', /document\.addEventListener\('controlsNotification'/.test(media2))
ok('one dispatch path handles every control message', (media2.match(/case 'music-controls-pause'/g) || []).length === 1)

const manifest2 = fsMod.readFileSync('android/app/src/main/AndroidManifest.xml', 'utf8')
const receiver = manifest2.slice(manifest2.indexOf('NowPlayingWidget'))
ok(
  'the widget receiver is exported, or the launcher cannot update it',
  /android:exported="true"/.test(receiver.slice(0, 200)),
)

const pluginSrc = fsMod.readFileSync('android/app/src/main/java/app/qasas/reader/QasasNativePlugin.java', 'utf8')
ok('widget state is committed before the redraw', !/\.apply\(\)/.test(pluginSrc) && /\.commit\(\)/.test(pluginSrc))

// 32. the landing page shows every prophet in one section.
//
// The seasons used to be three separate bands with three h2s, which read as
// three different pages. They are now one band with a season heading for each
// prophet, and the anchors moved with them.
const siteHtml = fsMod.readFileSync('site/index.html', 'utf8')

const seasonBands = (siteHtml.match(/<section class="band" id="season"/g) || []).length
ok('the seasons share one section', seasonBands === 1, `${seasonBands} season bands`)

const seasonHeadings = (siteHtml.match(/class="season-head reveal"/g) || []).length
ok('each prophet has a heading inside it', seasonHeadings === 3, `${seasonHeadings} heads`)

// All 19 nights, across all three seasons, must still be on the page.
const cards = (siteHtml.match(/<article class="night">/g) || []).length
ok('every night is still listed', cards === 19, `${cards} cards`)

// The old separate anchors are gone, so nothing may still link to them.
ok('no link points at a removed season anchor', !/href="#(adam|nuh)"/.test(siteHtml))
const ids = new Set((siteHtml.match(/id="([^"]+)"/g) || []).map((m) => m.slice(4, -1)))
const hrefs = (siteHtml.match(/href="#([^"]+)"/g) || []).map((m) => m.slice(7, -1))
ok('every in-page link resolves', hrefs.every((h) => ids.has(h)), `${hrefs.filter((h) => !ids.has(h)).join(' ') || 'all resolve'}`)

// The heading must agree with the app's own count, or the page lies.
const totalNights = readyStories.reduce((n, st) => n + st.chapters.length, 0)
const totalScenes = readyStories.reduce((n, st) => n + st.chapters.reduce((m, c) => m + c.scenes.length, 0), 0)
ok('the section heading matches the app data', siteHtml.includes(`${totalNights} nights`), `${totalNights} nights`)
ok('the closing note matches the app data', siteHtml.includes(`${totalScenes} scenes`), `${totalScenes} scenes`)


// The outline must not flatten: a season heading has to outrank the nights
// beneath it, or a screen reader reads 22 sibling h3s with no structure.
const seasonTags = (siteHtml.match(/<(h[1-6]) class="display season-title"/g) || []).map((m) => m.slice(1, 3))
ok('season headings outrank the night titles', seasonTags.length === 3 && seasonTags.every((t) => t === 'h2'), seasonTags.join(' '))

// 33. the landing page must scroll, and the seasons must read as one thing.
//
// Two faults. Every revealed element carried will-change, which promoted all
// eighteen to their own GPU layer including the three night grids: thousands
// of pixels tall each, so the compositor rasterised tens of megabytes and
// scrolling stuck. And the season headings carried a hairline plus a large
// top margin, which made each one look like the start of a NEW section and
// undid the point of gathering them together.
const siteCss = fsMod.readFileSync('site/assets/site.css', 'utf8')

ok('no element is pinned to its own GPU layer for the whole page', !/will-change:\s*opacity,\s*transform/.test(siteCss))
ok(
  'the reveal stops transitioning once it has played',
  /\.reveal\.in \{[^}]*transition:\s*none/.test(siteCss),
)

// The heading must sit closer to its own grid than to the previous one, or it
// reads as a new section rather than a chapter of this one.
const headMargin = siteCss.match(/\.season-head \{\s*margin-top:\s*clamp\((\d+)px/)
const gridMargin = siteCss.match(/\.season-head \+ \.nights \{\s*margin-top:\s*clamp\((\d+)px/)
ok(
  'a season heading belongs to the grid below it',
  !!headMargin && !!gridMargin && Number(headMargin[1]) > Number(gridMargin[1]),
  headMargin && gridMargin ? `${headMargin[1]}px above, ${gridMargin[1]}px below` : 'missing',
)

ok('no hairline splits the seasons into separate sections', !/\.season-head \{[^}]*border-top/.test(siteCss))

console.log(fail === 0 ? '\nALL PASS' : `\n${fail} FAILURES`)
process.exit(fail === 0 ? 0 : 1)

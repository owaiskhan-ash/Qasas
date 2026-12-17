import { writeFileSync } from 'node:fs'
import { parseFile } from 'music-metadata'
import { readyStories } from '../src/data/stories.ts'
import { iblisScriptChapters } from '../src/data/iblis.ts'

/**
 * Builds public/audio/manifest.json.
 *
 * Clip naming is <chapter>-<sceneIndex>.mp3, e.g. yusuf-3-0.mp3 is the first
 * scene of chapter yusuf-3. We derive the manifest from this convention and
 * read real durations from the files, so nothing can fall out of sync.
 */

const LANGS = ['en', 'hi']

/**
 * Read the Prophets audio catalog and the separately shelved English Iblīs season.
 * Derive scene count and allowed languages from the script to avoid drift.
 */
const chapters = [...readyStories.flatMap((story) => story.chapters), ...iblisScriptChapters]
const required = new Set(iblisScriptChapters.map((chapter) => chapter.id))

console.log(`${chapters.length} chapters, ${chapters.reduce((n, c) => n + c.scenes.length, 0)} scenes\n`)

const manifest = {}
let total = 0
let seconds = 0

for (const lang of LANGS) {
for (const chapter of chapters) {
  if (chapter.audioLanguages && !chapter.audioLanguages.includes(lang)) continue
  const ch = chapter.id
  const count = chapter.scenes.length
  const list = []
  for (let i = 0; i < count; i++) {
    const file = `${ch}-${i}.mp3`
    const path = `public/audio/${lang}/${file}`
    try {
      const meta = await parseFile(path)
      const duration = meta.format.duration ?? 0
      if (required.has(ch) && !(duration > 0)) throw new Error('Missing measurable duration')
      list.push({ file, scene: i, duration: +duration.toFixed(3) })
      seconds += duration
      total++
      console.log(`${file.padEnd(16)} ${duration.toFixed(2).padStart(6)}s`)
    } catch (error) {
      if (required.has(ch)) throw new Error(`Invalid Iblīs narration clip: ${path}`, { cause: error })
      // Keep a placeholder so scene indices never shift. The player holds
      // these scenes for a read-time estimate instead of the wrong clip.
      list.push({ file: '', scene: i, duration: 0 })
      console.warn(`silent  ${file.padEnd(16)} (no audio yet)`)
    }
  }
  // Optional language tracks like 'hi' only publish chapters that have audio
  // so chapters still pending generation fall back cleanly in the player.
  if (lang === 'en' || list.some((x) => x.duration > 0)) {
    manifest[`${lang}/${ch}`] = list
  }
}
}

writeFileSync('public/audio/manifest.json', JSON.stringify(manifest, null, 2))
console.log(`\n✓ ${total} clips · ${Math.round(seconds)}s (${(seconds / 60).toFixed(1)} min) · ${Object.keys(manifest).length} chapters`)

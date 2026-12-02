import { readFileSync, writeFileSync } from 'node:fs'
import { parseFile } from 'music-metadata'

/**
 * Builds public/audio/manifest.json.
 *
 * Clip naming is <chapter>-<sceneIndex>.mp3, e.g. yusuf-3-0.mp3 is the first
 * scene of chapter yusuf-3. We derive the manifest from this convention and
 * read real durations from the files, so nothing can fall out of sync.
 */

const LANGS = ['en', 'ur', 'hi']

/**
 * The chapter list and each chapter's scene count are read from the script
 * itself rather than kept here by hand. A hardcoded copy silently goes stale
 * the moment a season is added, and a stale count shows the wrong clip for
 * every scene after it.
 */
const source = readFileSync('src/data/stories.ts', 'utf8')
const chapters = []
const SCENE_COUNTS = {}

for (const block of source.split(/const \w+\d*: Chapter = \{/).slice(1)) {
  const id = block.match(/^\s*id: '([^']+)'/)?.[1]
  if (!id) continue
  // the chapter ends at its closing brace; count the scene() calls inside it
  const end = block.indexOf('\n  leftOut:') >= 0 ? block.indexOf('\n  leftOut:') : block.length
  const body = block.slice(0, end)
  const count = (body.match(/^    scene\(/gm) ?? []).length
  if (count === 0) continue
  chapters.push(id)
  SCENE_COUNTS[id] = count
}

console.log(`${chapters.length} chapters, ${chapters.reduce((n, c) => n + SCENE_COUNTS[c], 0)} scenes\n`)

const manifest = {}
let total = 0
let seconds = 0

for (const lang of LANGS) {
for (const ch of chapters) {
  const count = SCENE_COUNTS[ch]
  const list = []
  for (let i = 0; i < count; i++) {
    const file = `${ch}-${i}.mp3`
    const path = `public/audio/${lang}/${file}`
    try {
      const meta = await parseFile(path)
      const duration = meta.format.duration ?? 0
      list.push({ file, scene: i, duration: +duration.toFixed(3) })
      seconds += duration
      total++
      console.log(`${file.padEnd(16)} ${duration.toFixed(2).padStart(6)}s`)
    } catch {
      // Keep a placeholder so scene indices never shift. The player holds
      // these scenes for a read-time estimate instead of the wrong clip.
      list.push({ file: '', scene: i, duration: 0 })
      console.warn(`silent  ${file.padEnd(16)} (no audio yet)`)
    }
  }
  // Optional language tracks like 'hi' only publish chapters that have audio
  // so chapters still pending generation fall back cleanly in the player.
  if (lang === 'en' || lang === 'ur' || list.some((x) => x.duration > 0)) {
    manifest[`${lang}/${ch}`] = list
  }
}
}

writeFileSync('public/audio/manifest.json', JSON.stringify(manifest, null, 2))
console.log(`\n✓ ${total} clips · ${Math.round(seconds)}s (${(seconds / 60).toFixed(1)} min) · ${Object.keys(manifest).length} chapters`)

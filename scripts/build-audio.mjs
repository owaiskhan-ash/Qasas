import { readFileSync, writeFileSync } from 'node:fs'
import { parseFile } from 'music-metadata'

/**
 * Builds public/audio/manifest.json.
 *
 * Clip naming is <chapter>-<sceneIndex>.mp3, e.g. yusuf-3-0.mp3 is the first
 * scene of chapter yusuf-3. We derive the manifest from this convention and
 * read real durations from the files, so nothing can fall out of sync.
 */

const LANGS = ['en', 'ur']
const chapters = ['yusuf-1', 'yusuf-2', 'yusuf-3', 'yusuf-4', 'yusuf-5', 'yusuf-6']
const SCENE_COUNTS = { 'yusuf-1': 5, 'yusuf-2': 5, 'yusuf-3': 5, 'yusuf-4': 5, 'yusuf-5': 4, 'yusuf-6': 5 }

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
  manifest[`${lang}/${ch}`] = list
}
}

writeFileSync('public/audio/manifest.json', JSON.stringify(manifest, null, 2))
console.log(`\n✓ ${total} clips · ${Math.round(seconds)}s (${(seconds / 60).toFixed(1)} min) · ${Object.keys(manifest).length} chapters`)

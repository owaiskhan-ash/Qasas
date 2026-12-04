import { writeFileSync } from 'node:fs'
import { parseFile } from 'music-metadata'
import { longerVersions, readyStories } from '../src/data/stories.ts'

/**
 * Builds public/audio/manifest.json.
 *
 * Clip naming is <chapter>-<sceneIndex>.mp3, e.g. yusuf-3-0.mp3 is the first
 * scene of chapter yusuf-3. We derive the manifest from this convention and
 * read real durations from the files, so nothing can fall out of sync.
 */

const LANGS = ['en', 'hi']

/**
 * Read only the seasons the shelf marks ready. A locked season can have all of
 * its clips sitting on disk without leaking into the player before release.
 * Importing the data also keeps chapter order and scene counts exact, so a
 * stale count can never point the player at the wrong clip.
 */
const chapters = readyStories.flatMap((story) => story.chapters.map((chapter) => chapter.id))
const SCENE_COUNTS = Object.fromEntries(
  readyStories.flatMap((story) => story.chapters.map((chapter) => [chapter.id, chapter.scenes.length])),
)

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
  if (lang === 'en' || list.some((x) => x.duration > 0)) {
    manifest[`${lang}/${ch}`] = list
  }
}
}

// Long-form chapters use the same player and manifest, but their files live
// under audio/longer/<lang>. The explicit path keeps the ordinary
// audio/<lang>/<chapter>-<scene>.mp3 convention intact.
for (const version of longerVersions) {
  for (const chapter of version.chapters) {
    for (const lang of LANGS) {
      const src = chapter.audio?.[lang]
      if (!src) continue
      try {
        const meta = await parseFile(`public/${src}`)
        const duration = meta.format.duration ?? 0
        manifest[`${lang}/${chapter.id}`] = [{
          file: src.split('/').pop(),
          scene: 0,
          duration: +duration.toFixed(3),
          path: src,
        }]
        seconds += duration
        total++
        console.log(`${`${lang}/${chapter.id}`.padEnd(28)} ${duration.toFixed(2).padStart(6)}s  ${src}`)
      } catch {
        console.warn(`missing ${lang}/${chapter.id} (${src})`)
      }
    }
  }
}

writeFileSync('public/audio/manifest.json', JSON.stringify(manifest, null, 2))
console.log(`\n✓ ${total} clips · ${Math.round(seconds)}s (${(seconds / 60).toFixed(1)} min) · ${Object.keys(manifest).length} chapters`)

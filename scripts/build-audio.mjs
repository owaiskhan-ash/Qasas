import { writeFileSync } from 'node:fs'
import { parseFile } from 'music-metadata'

/**
 * Builds public/audio/manifest.json from the per-scene clips.
 *
 * Each scene in a chapter is ONE audio clip. The player plays them in
 * sequence, so the image changes exactly when the clip ends — no
 * estimated timestamps, no drift, nothing to re-time when audio changes.
 */



const clips = [
  { chapter: 'yusuf-1', scene: 'dream-stars', file: 'yusuf-1-0.mp3' },
  { chapter: 'yusuf-1', scene: 'moon-bow', file: 'yusuf-1-1.mp3' },
  { chapter: 'yusuf-1', scene: 'canaan', file: 'yusuf-1-2.mp3' },
  // chapters 1-2 use 5 beats; scene ids repeat after the 3rd (see stories.ts order)
  { chapter: 'yusuf-1', scene: 'dream-stars', file: 'yusuf-1-3.mp3' },
  { chapter: 'yusuf-1', scene: 'canaan', file: 'yusuf-1-4.mp3' },
  { chapter: 'yusuf-2', scene: 'road', file: 'yusuf-2-0.mp3' },
  { chapter: 'yusuf-2', scene: 'well', file: 'yusuf-2-1.mp3' },
  { chapter: 'yusuf-2', scene: 'night', file: 'yusuf-2-2.mp3' },
  { chapter: 'yusuf-2', scene: 'road', file: 'yusuf-2-3.mp3' },
  { chapter: 'yusuf-2', scene: 'well', file: 'yusuf-2-4.mp3' },
]

const manifest = {}

for (const clip of clips) {
  const path = `public/audio/${clip.file}`
  try {
    const meta = await parseFile(path)
    const duration = meta.format.duration ?? 0
    ;(manifest[clip.chapter] ??= []).push({ file: clip.file, scene: clip.scene, duration })
    console.log(`${clip.file.padEnd(18)} ${duration.toFixed(2)}s  → ${clip.scene}`)
  } catch (err) {
    console.warn("skip " + clip.file + ": " + err.message)
  }
}

writeFileSync('public/audio/manifest.json', JSON.stringify(manifest, null, 2))
const total = clips.length
console.log(`\n✓ manifest.json — ${total} clips, ${Object.keys(manifest).length} chapters`)

#!/usr/bin/env node
/**
 * Render the Yusuf in Depth chapter thumbnails.
 *
 *   node scripts/build-yusuf-in-depth-art.mjs
 *
 * Raw generations live in art/yusuf-in-depth/raw (scratch, gitignored). This
 * script trims any letterboxing the generator added, crops to the 16:9 frame
 * the chapter cards use, and writes a single house-size PNG per chapter into
 * public/assets/scenes. The images are already graded: black and white noir
 * with one vibrant hint colour, painted wet into wet.
 *
 * Missing raws are reported, not fatal, so a partial render still works.
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const rawDir = path.join(root, 'art', 'yusuf-in-depth', 'raw')
const outDir = path.join(root, 'public', 'assets', 'scenes')

const WIDTH = 1280
const HEIGHT = 720

const chapters = Array.from({ length: 17 }, (_, i) => String(i + 1).padStart(2, '0'))

let written = 0
const missing = []

for (const number of chapters) {
  const raw = path.join(rawDir, `d${number}.png`)
  if (!fs.existsSync(raw)) {
    missing.push(number)
    continue
  }
  const out = path.join(outDir, `yusuf-in-depth-${number}.png`)
  // trim() removes the flat letterbox bars some generations carry. The frame
  // is then cropped from the middle, never stretched, so brushwork stays true.
  const trimmed = await sharp(raw).trim({ threshold: 12 }).toBuffer({ resolveWithObject: true })
  await sharp(trimmed.data)
    .resize(WIDTH, HEIGHT, { fit: 'cover', position: 'centre' })
    .png({ compressionLevel: 9, palette: true, quality: 92, effort: 10 })
    .toFile(out)
  const size = fs.statSync(out).size
  console.log(`yusuf-in-depth-${number}.png  ${WIDTH}x${HEIGHT}  ${(size / 1024).toFixed(0)}KB`)
  written++
}

console.log(`\n${written} thumbnails written`)
if (missing.length) console.log(`missing raws: d${missing.join(', d')}`)

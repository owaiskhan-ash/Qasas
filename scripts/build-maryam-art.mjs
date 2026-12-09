#!/usr/bin/env node
/**
 * Render the Maryam scene paintings.
 *
 *   node scripts/build-maryam-art.mjs
 *
 * Raw generations live in art/maryam/raw, named c<chapter>s<scene>.png, and are
 * scratch (gitignored). This script trims any letterboxing, crops to the 16:9
 * frame the player and the cards use, and writes maryam-c<chapter>s<scene>.png
 * into public/assets/scenes.
 *
 * A scene is only converted when its raw exists, so a partial set is safe.
 * Anything still missing is listed at the end.
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const rawDir = path.join(root, 'art', 'maryam', 'raw')
const outDir = path.join(root, 'public', 'assets', 'scenes')

const WIDTH = 1280
const HEIGHT = 720
const CHAPTERS = 7
const SCENES = 5

let written = 0
const missing = []

for (let c = 1; c <= CHAPTERS; c++) {
  for (let s = 0; s < SCENES; s++) {
    const raw = path.join(rawDir, `c${c}s${s}.png`)
    if (!fs.existsSync(raw)) {
      missing.push(`c${c}s${s}`)
      continue
    }
    const out = path.join(outDir, `maryam-c${c}s${s}.png`)
    // trim() removes flat letterbox bars, then a centred cover crop keeps the
    // brushwork true rather than stretching the frame.
    const trimmed = await sharp(raw).trim({ threshold: 12 }).toBuffer({ resolveWithObject: true })
    await sharp(trimmed.data)
      .resize(WIDTH, HEIGHT, { fit: 'cover', position: 'centre' })
      .png({ compressionLevel: 9, palette: true, quality: 92, effort: 10 })
      .toFile(out)
    console.log(`maryam-c${c}s${s}.png  ${WIDTH}x${HEIGHT}  ${(fs.statSync(out).size / 1024).toFixed(0)}KB`)
    written++
  }
}

console.log(`\n${written} paintings written`)
if (missing.length) console.log(`missing raws: ${missing.join(', ')}`)

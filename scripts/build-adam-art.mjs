#!/usr/bin/env node
/**
 * Render the Adam scene paintings.
 *
 *   node scripts/build-adam-art.mjs
 *
 * Raw generations live in art/adam/raw, named after the scene file they feed
 * (c1-ground.png -> adam-c1-ground.png, cover.png -> cover-adam.png). They are
 * scratch and gitignored; this script writes the graded frames into
 * public/assets/scenes and the story-page thumbnail into site/assets/scenes.
 *
 * The Adam set follows the same rule as Hūd, Maryam and Yūsuf: black-and-white
 * oil everywhere, with a single fluorescent colour glowing inside the frame.
 * Two frames are deliberately white-light (the stone ranks, the road and its
 * watchers) and carry no chroma at all, which is why the guard below measures
 * the whole frame rather than looking for saturated pixels. See the note in
 * check-logic.ts for why a saturation threshold cannot police this set.
 *
 * A scene is only converted when its raw exists, so a partial set is safe.
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const rawDir = path.join(root, 'art', 'adam', 'raw')
const outDir = path.join(root, 'public', 'assets', 'scenes')
const siteDir = path.join(root, 'site', 'assets', 'scenes')

const WIDTH = 1280
const HEIGHT = 543 // the frame the Adam set already ships at; keep the crop

/** raw name -> shipped name. The cover is the only one without the adam- prefix. */
const FRAMES = {
  cover: 'cover-adam.png',
  'c1-ground': 'adam-c1-ground.png',
  'c1-decree': 'adam-c1-decree.png',
  'c1-ranks': 'adam-c1-ranks.png',
  'c1-cloud': 'adam-c1-cloud.png',
  'c1-clay': 'adam-c1-clay.png',
  'c2-handful': 'adam-c2-handful.png',
  'c2-vessel': 'adam-c2-vessel.png',
  'c2-hollow': 'adam-c2-hollow.png',
  'c3-names': 'adam-c3-names.png',
  'c3-bow': 'adam-c3-bow.png',
  'c3-fire': 'adam-c3-fire.png',
  'c4-made': 'adam-c4-made.png',
  'c4-fall': 'adam-c4-fall.png',
  'c4-road': 'adam-c4-road.png',
  'c4-watch': 'adam-c4-watch.png',
  'c5-garden': 'adam-c5-garden.png',
  'c5-tree': 'adam-c5-tree.png',
  'c5-enemy': 'adam-c5-enemy.png',
  'c5-enough': 'adam-c5-enough.png',
  'c6-leaves': 'adam-c6-leaves.png',
  'c7-shaft': 'adam-c7-shaft.png',
  'c7-dawn': 'adam-c7-dawn.png',
  'c7-open': 'adam-c7-open.png',
  'c7-road': 'adam-c7-road.png',
}

/**
 * The story-page hook, converted at a smaller size. Adam's season is locked, so
 * no page is built for it yet and site/assets/scenes has no Adam thumbnail;
 * this stays off until the season opens, rather than shipping an orphan file
 * that the unused-thumbnail check would reject.
 */
const SITE_HOOK = null

/** A centred cover crop of the raw. Some generations carry a faint painted
 *  border on one edge, so trim first, then fit without stretching. */
async function frame(raw) {
  const trimmed = await sharp(raw).trim({ threshold: 12 }).toBuffer({ resolveWithObject: true })
  return sharp(trimmed.data)
    .resize(WIDTH, HEIGHT, { fit: 'cover', position: 'centre' })
    .toBuffer()
}

/** Mean chroma of the whole frame: how far the painting sits from neutral.
 *  A tinted photograph is warm everywhere; a monochrome painting with one lit
 *  object is neutral except at that object. Reported, not asserted here. */
async function meanChroma(buf) {
  const { data, info } = await sharp(buf).resize(220).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const { channels: C } = info
  let sum = 0
  const n = info.width * info.height
  for (let i = 0; i < n; i++) {
    const k = i * C
    sum += Math.max(data[k], data[k + 1], data[k + 2]) - Math.min(data[k], data[k + 1], data[k + 2])
  }
  return sum / n
}

fs.mkdirSync(siteDir, { recursive: true })

let written = 0
const missing = []
const measured = []

for (const [raw, out] of Object.entries(FRAMES)) {
  const src = path.join(rawDir, `${raw}.png`)
  if (!fs.existsSync(src)) {
    missing.push(raw)
    continue
  }
  const framed = await frame(src)
  const dest = path.join(outDir, out)
  await sharp(framed).png({ compressionLevel: 9, palette: true, quality: 96, effort: 10 }).toFile(dest)

  const chroma = await meanChroma(framed)
  measured.push({ out, chroma })
  console.log(
    `${out.padEnd(19)} ${WIDTH}x${HEIGHT}  ${(fs.statSync(dest).size / 1024).toFixed(0)}KB` +
      `  mean chroma ${chroma.toFixed(1)}`,
  )
  written++
}

if (SITE_HOOK && fs.existsSync(path.join(rawDir, `${SITE_HOOK.raw}.png`))) {
  const src = path.join(rawDir, `${SITE_HOOK.raw}.png`)
  const trimmed = await sharp(src).trim({ threshold: 12 }).toBuffer({ resolveWithObject: true })
  const dest = path.join(siteDir, SITE_HOOK.out)
  await sharp(trimmed.data)
    .resize(SITE_HOOK.width, null, { fit: 'inside' })
    .jpeg({ quality: 90, chromaSubsampling: '4:4:4' })
    .toFile(dest)
  console.log(`${SITE_HOOK.out.padEnd(19)} ${SITE_HOOK.width} wide  ${(fs.statSync(dest).size / 1024).toFixed(0)}KB`)
}

console.log(`\n${written} frames written`)
for (const m of measured.filter((m) => m.chroma > 18)) {
  console.log(`WARNING ${m.out} sits at mean chroma ${m.chroma.toFixed(1)} — the whole frame is tinted, not just one object`)
}
if (missing.length) console.log(`missing raws: ${missing.join(', ')}`)

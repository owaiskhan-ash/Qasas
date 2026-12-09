#!/usr/bin/env node
/**
 * Render the Hūd scene paintings.
 *
 *   node scripts/build-hud-art.mjs
 *
 * Raw generations live in art/hud/raw, named after the scene file they feed
 * (cover.png -> cover-hud.png, ahqaf.png -> hud-ahqaf.png). They are scratch
 * and gitignored; this script writes the graded frames into
 * public/assets/scenes and the story-page thumbnail into site/assets/scenes.
 *
 * The Hūd set is painted to the same rule as Maryam and Yūsuf: black-and-white
 * oil everywhere, with a single fluorescent colour glowing inside the frame.
 * The glow is what the script has to protect, so every step is sized to keep
 * the colour intact — a palette PNG at 1280 wide, a high-quality JPEG for the
 * static page, no extra saturation grade on top of the paint.
 *
 * A scene is only converted when its raw exists, so a partial set is safe.
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const rawDir = path.join(root, 'art', 'hud', 'raw')
const outDir = path.join(root, 'public', 'assets', 'scenes')
const siteDir = path.join(root, 'site', 'assets', 'scenes')

const WIDTH = 1280
const HEIGHT = 714 // 1280 x 714 is the frame the existing Hūd paintings use

/** raw name -> shipped name. The cover is the only one without the hud- prefix. */
const FRAMES = {
  cover: 'cover-hud.png',
  ahqaf: 'hud-ahqaf.png',
  pillars: 'hud-pillars.png',
  cloud: 'hud-cloud.png',
  rejection: 'hud-rejection.png',
  wind: 'hud-wind.png',
  after: 'hud-after.png',
}

/** The story-page hook, converted at a smaller size than the player frames. */
const SITE_HOOK = { raw: 'ahqaf', out: 'hud-ahqaf.jpg', width: 1200 }

/**
 * A square-pixel cover crop of the raw. The generations carry a faint painted
 * border on some edges, so trim first, then fit the frame without stretching.
 */
async function frame(raw) {
  const trimmed = await sharp(raw).trim({ threshold: 12 }).toBuffer({ resolveWithObject: true })
  return sharp(trimmed.data)
    .resize(WIDTH, HEIGHT, { fit: 'cover', position: 'centre' })
    .toBuffer()
}

/** How much colour survives, so a frame that lost its glow cannot ship quietly. */
async function glowShare(buf) {
  const { data, info } = await sharp(buf).resize(220).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const { channels: C } = info
  let lit = 0
  let peak = 0
  for (let i = 0; i < info.width * info.height; i++) {
    const k = i * C
    const chroma = Math.max(data[k], data[k + 1], data[k + 2]) - Math.min(data[k], data[k + 1], data[k + 2])
    if (chroma > 70) lit++
    if (chroma > peak) peak = chroma
  }
  return { share: lit / (info.width * info.height), peak }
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

  const { share, peak } = await glowShare(framed)
  measured.push({ out, share, peak })
  console.log(
    `${out.padEnd(17)} ${WIDTH}x${HEIGHT}  ${(fs.statSync(dest).size / 1024).toFixed(0)}KB` +
      `  glow ${(share * 100).toFixed(2)}%  peak chroma ${peak}`,
  )
  written++
}

if (fs.existsSync(path.join(rawDir, `${SITE_HOOK.raw}.png`))) {
  const src = path.join(rawDir, `${SITE_HOOK.raw}.png`)
  const trimmed = await sharp(src).trim({ threshold: 12 }).toBuffer({ resolveWithObject: true })
  const dest = path.join(siteDir, SITE_HOOK.out)
  await sharp(trimmed.data)
    .resize(SITE_HOOK.width, null, { fit: 'inside' })
    .jpeg({ quality: 90, chromaSubsampling: '4:4:4' })
    .toFile(dest)
  console.log(`${SITE_HOOK.out.padEnd(17)} ${SITE_HOOK.width} wide  ${(fs.statSync(dest).size / 1024).toFixed(0)}KB`)
}

console.log(`\n${written} app frames written`)
for (const m of measured.filter((m) => m.share < 0.002)) {
  console.log(`WARNING ${m.out} kept only ${(m.share * 100).toFixed(2)}% colour — the glow may have been lost`)
}
if (missing.length) console.log(`missing raws: ${missing.join(', ')}`)

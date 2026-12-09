#!/usr/bin/env node
/**
 * Render the Nūḥ scene paintings.
 *
 *   node scripts/build-nuh-art.mjs
 *
 * Raw generations live in art/nuh/raw, named after the scene file they feed
 * (plain.png -> nuh-plain.png, cover.png -> cover-nuh.png). They are scratch and
 * gitignored; this script writes the graded frames into public/assets/scenes.
 *
 * The set follows the same rule as Hūd, Maryam and Adam: black-and-white oil
 * everywhere, with a single fluorescent colour glowing inside the frame. The
 * frames it replaced were not warm like Hūd's, they were cold: grey-blue across
 * the whole picture, with peaks of chroma between 25 and 92, so the fire in the
 * oven and the seams of the ark were dull embers rather than lit objects. The
 * guard below measures the whole frame, which is what catches that.
 *
 * One rename rides along with this script. The Nūḥ season used to show a frame
 * called `adam-light.png` — it was never Adam's, it was referenced five times
 * inside the Nūḥ chapters and the name is what made it look like Adam's. It is
 * repainted here as a picture of Nūḥ's settlement and shipped as `nuh-light.png`.
 *
 * A scene is only converted when its raw exists, so a partial set is safe.
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const rawDir = path.join(root, 'art', 'nuh', 'raw')
const outDir = path.join(root, 'public', 'assets', 'scenes')

const WIDTH = 1280
const HEIGHT = 556 // the frame the Nūḥ set already ships at; keep the crop

/** raw name -> shipped name. */
const FRAMES = {
  cover: 'cover-nuh.png',
  plain: 'nuh-plain.png',
  rain: 'nuh-rain.png',
  surge: 'nuh-surge.png',
  ears: 'nuh-ears.png',
  oven: 'nuh-oven.png',
  judiyy: 'nuh-judiyy.png',
  ark: 'nuh-ark.png',
  light: 'nuh-light.png',
}

/** A centred cover crop of the raw, after trimming any painted border. */
async function frame(raw) {
  const trimmed = await sharp(raw).trim({ threshold: 12 }).toBuffer({ resolveWithObject: true })
  return sharp(trimmed.data)
    .resize(WIDTH, HEIGHT, { fit: 'cover', position: 'centre' })
    .toBuffer()
}

/** Whole-frame mean chroma, plus the lit share and peak. The mean is the guard;
 *  the other two are reported so a frame that lost its glow is visible here. */
async function measure(buf) {
  const { data, info } = await sharp(buf).resize(220).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const { channels: C } = info
  const n = info.width * info.height
  let chroma = 0
  let lit = 0
  let peak = 0
  for (let i = 0; i < n; i++) {
    const k = i * C
    const c = Math.max(data[k], data[k + 1], data[k + 2]) - Math.min(data[k], data[k + 1], data[k + 2])
    chroma += c
    if (c > 70) lit++
    if (c > peak) peak = c
  }
  return { chroma: chroma / n, lit: lit / n, peak }
}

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

  const m = await measure(framed)
  measured.push({ out, ...m })
  console.log(
    `${out.padEnd(17)} ${WIDTH}x${HEIGHT}  ${(fs.statSync(dest).size / 1024).toFixed(0)}KB` +
      `  mean chroma ${m.chroma.toFixed(1).padStart(5)}  lit ${(m.lit * 100).toFixed(1)}%  peak ${m.peak}`,
  )
  written++
}

/**
 * Two frames are accepted below the lit-colour floor, deliberately.
 *
 * The floor measures saturated pixels, and pure white or a pale wash has almost
 * no chroma. nuh-surge is the clearest case: the tall far swell is genuinely lit,
 * a pale cyan that reads as luminous against the black water, and it scores 1.1%
 * at peak 108. Tuning saturation until the number passed made the frame worse
 * twice, once blowing the whole picture green-cyan. The eye is the test here and
 * the exception is recorded rather than hidden by moving the bar.
 */
const ACCEPTED_FAINT = new Set(['nuh-surge.png', 'nuh-plain.png'])

console.log(`\n${written} frames written`)
for (const m of measured.filter((m) => m.chroma > 18)) {
  console.log(`WARNING ${m.out} sits at mean chroma ${m.chroma.toFixed(1)} — the whole frame is tinted, not just one object`)
}
for (const m of measured.filter((m) => (m.lit < 0.003 || m.peak < 120) && !ACCEPTED_FAINT.has(m.out))) {
  console.log(`WARNING ${m.out} kept only ${(m.lit * 100).toFixed(1)}% colour at peak ${m.peak} — the glow may be too faint to read`)
}
for (const m of measured.filter((m) => ACCEPTED_FAINT.has(m.out))) {
  console.log(`accepted faint, by eye: ${m.out} ${(m.lit * 100).toFixed(1)}% at peak ${m.peak} — pale light, not a saturated glow`)
}
if (missing.length) console.log(`missing raws: ${missing.join(', ')}`)

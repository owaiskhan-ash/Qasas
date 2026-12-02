/*
 * Qasas: the landing page's hero art, in every size a screen asks for.
 *
 *   node scripts/build-landing-art.mjs
 *
 * The hero painting is art/og-image-raw.png. That is the one the page has
 * always shown: the same dunes, the same lit crest, the same eleven stars. It
 * is 1376x768, and that is the largest this painting exists at, so a "4K hero"
 * is not a bigger photograph, it is a hierarchy: a small frame for a phone, a
 * middle one for a laptop, and a 3840 frame for a 4K display, so no screen has
 * to stretch a 1376px image across 3840 pixels.
 *
 * Be honest about what the 3840 file is: an upscale of the best art that
 * exists. It resamples better than the browser stretching it, because Lanczos
 * runs once here instead of per frame, but it carries no detail the painting
 * did not have. Paint or restore a larger master, drop it in art/, point
 * SOURCE at it, and run this again: the widths below do not change.
 *
 * Not done here: the two frames behind the hero in the reel (well, hall). Their
 * source paintings are not in the repository, only the 1376px JPEGs that ship,
 * so this script leaves them alone rather than regenerate them from the wrong
 * picture. They are background crossfades under a gradient.
 *
 * Outputs, into site/assets/landing/:
 *   hero-stars-{1080,1600,2560,3840}.jpg
 */

import sharp from 'sharp'
import { existsSync, statSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'

const SOURCE = 'art/og-image-raw.png'
const OUT = 'site/assets/landing'

/** The hero, at the four widths a screen can actually ask for. */
const HERO = [1080, 1600, 2560, 3840]

/* Progressive and mozjpeg: the hero is the largest-contentful-paint, so its
   bytes are on the critical path. Quality 82 is where this art stops showing
   artefacts: it is dark, low-frequency paint, which compresses well. */
const encode = (pipeline) =>
  pipeline.jpeg({ quality: 82, mozjpeg: true, progressive: true, chromaSubsampling: '4:2:0' })

if (!existsSync(SOURCE)) throw new Error(`missing hero painting: ${SOURCE}`)
await mkdir(OUT, { recursive: true })

const made = []
let total = 0

for (const width of HERO) {
  const info = await encode(
    sharp(SOURCE).resize({ width, kernel: 'lanczos3' }),
  ).toFile(`${OUT}/hero-stars-${width}.jpg`)

  const bytes = statSync(`${OUT}/hero-stars-${width}.jpg`).size
  total += bytes
  made.push({ width, height: info.height, kb: bytes / 1024 })
}

const source = await sharp(SOURCE).metadata()

console.log('landing hero art')
console.log(`  source painting: ${SOURCE} at ${source.width}x${source.height}`)
for (const m of made) {
  console.log(
    `  hero-stars-${String(m.width).padEnd(4)}.jpg  ${String(m.width).padStart(4)}x${String(m.height).padEnd(4)} ${m.kb.toFixed(0).padStart(5)} KB`,
  )
}
console.log(`  ${made.length} frames, ${(total / 1048576).toFixed(1)} MB total`)

/*
 * The check this script exists for: a 4K screen must have a frame made for it.
 * A hero that only reached 1376 left 2464 pixels of every row for the browser
 * to invent, which is the softness this pass was asked to fix.
 */
const widest = Math.max(...made.map((m) => m.width))
if (widest < 3840) {
  throw new Error(`the hero only reaches ${widest}px: a 4K screen still has to stretch it`)
}
console.log(`  widest frame ${widest}px: covers a 3840px display at 1:1`)

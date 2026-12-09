/*
 * Qasas: the landing page's paintings, at every size a screen asks for.
 *
 *   node scripts/build-landing-art.mjs
 *
 * The art is painted in art/landing (scratch) and graded here into
 * site/assets/landing. Every painting follows one rule: black and white oil
 * with a single warm object carrying the only colour, so the page reads as one
 * night rather than a set of unrelated stock frames.
 *
 *   hero-lamp.png    -> hero-lamp-{1080,1600,2560,3840}.jpg   (the page's one light)
 *   story-yusuf.png  -> story-yusuf-{640,960,1280}.jpg        (the well, teal water)
 *   story-hud.png    -> story-hud-{640,960,1280}.jpg          (ruins, one gold crack)
 *   story-maryam.png -> story-maryam-{640,960,1280}.jpg       (the palm, amber dates)
 *   cite-lamp.png    -> cite-lamp-{640,960,1280}.jpg          (the lamp on a blank page)
 *
 * The link card is not built here. art/og-image-raw.png (the dunes with eleven
 * stars) is composed and type-set separately by build-og-image.mjs, because it
 * needs shaped Arabic and the card states counts that come from the data.
 *
 * Progressive and mozjpeg, because the hero is the largest-contentful-paint
 * and its bytes are on the critical path. Quality 82 is where this art stops
 * showing artefacts: it is dark, low frequency paint, which compresses well.
 */

import sharp from 'sharp'
import { existsSync, statSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'

const SRC = 'art/landing'
const OUT = 'site/assets/landing'

/** The hero, at the four widths a screen can ask for, and at 1920.
 *
 * 1920 is the rung that most desktop windows actually stop at. Without it a
 * 1920 screen asks for 2560 and the browser shrinks the result back down,
 * which costs about 100 KB to look the same. */
const HERO = [1080, 1600, 1920, 2560, 3840]

/** Story and citation frames are shown in columns, never full bleed. */
const CARDS = [640, 960, 1280]

/* The hero is a different animal from the cards: it is twice their size, it is
 * the largest-contentful-paint, and it is covered in fine impasto texture, which
 * is exactly what a lossy codec spends bytes on.
 *
 * The hero ships twice, as WebP for the browsers that take it and JPEG for the
 * few that still do not. On this painting WebP is not merely smaller, it is
 * better at the same weight: measured against an unquantised decode of the same
 * frame, WebP q70 gives 34.3 dB where JPEG q76 gives 33.5, and it does it in
 * 166 KB against 183. The margin widens with the frame, to 18% at 2560, because
 * the painting is nearly monochrome and WebP spends less on a flat black sky.
 *
 * Colour is subsampled on both. The only saturated thing in the frame is a gold
 * flame against black, and the eye resolves that edge from luminance, not chroma:
 * 4:4:4 costs 15% more for a difference no one can see. */
const encode = (pipeline) =>
  pipeline.jpeg({ quality: 82, mozjpeg: true, progressive: true, chromaSubsampling: '4:2:0' })

const heroJpeg = (pipeline) =>
  pipeline.jpeg({ quality: 76, mozjpeg: true, progressive: true, chromaSubsampling: '4:2:0' })

const heroWebp = (pipeline) =>
  pipeline.webp({ quality: 70, effort: 6, smartSubsample: true })

await mkdir(OUT, { recursive: true })

const made = []
let total = 0

async function render(file, widths, prefix, codecs = [{ ext: 'jpg', encode }]) {
  const source = `${SRC}/${file}`
  if (!existsSync(source)) throw new Error(`missing painting: ${source}`)
  for (const width of widths) {
    for (const { ext, encode: codec } of codecs) {
      const target = `${OUT}/${prefix}-${width}.${ext}`
      const info = await codec(sharp(source).resize({ width, kernel: 'lanczos3' })).toFile(target)
      const bytes = statSync(target).size
      total += bytes
      made.push({ prefix, width, ext, height: info.height, kb: bytes / 1024 })
    }
  }
}

await render('hero-lamp.png', HERO, 'hero-lamp', [
  { ext: 'webp', encode: heroWebp },
  { ext: 'jpg', encode: heroJpeg },
])
await render('story-yusuf.png', CARDS, 'story-yusuf')
await render('story-hud.png', CARDS, 'story-hud')
await render('story-maryam.png', CARDS, 'story-maryam')
await render('cite-lamp.png', CARDS, 'cite-lamp')

console.log('landing art')
for (const m of made) {
  console.log(
    `  ${m.prefix}-${String(m.width).padEnd(4)}.${m.ext.padEnd(4)} ${String(m.width).padStart(4)}x${String(m.height).padEnd(4)} ${m.kb.toFixed(0).padStart(5)} KB`,
  )
}
console.log(`  ${made.length} frames, ${(total / 1048576).toFixed(1)} MB total`)

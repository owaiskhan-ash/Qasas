/*
 * Qasas: every image Play Console asks for, in one run.
 *
 *   node scripts/build-play-assets.mjs
 *
 * Produces:
 *   art/play-icon-512.png        512x512   App icon        (max 1 MB, PNG or JPEG)
 *   art/play-feature-graphic.png 1024x500  Feature graphic (max 15 MB)
 *   art/play-video-still.jpg     1280x720  a still for the optional video field
 *
 * And it verifies each one against the limits Play actually enforces, failing
 * loudly rather than leaving a file that will be rejected at upload.
 *
 * The icon is a crop of art/app-icon.png, not a new image. The lamp sits in
 * the upper right of the source, so used whole at 512 the store thumbnail was
 * a small flame over a large pale page and read as a white blob at 48px. The
 * crop is centred on the lamp, and the edge is vignetted onto the app's own
 * #07080A so the square has no seam against a dark store background.
 *
 * The feature graphic is composited by scripts/build-art.mjs, which sets the
 * type. This script only verifies it, so the two cannot disagree.
 */

import sharp from 'sharp'
import { existsSync, readdirSync, statSync } from 'node:fs'

const INK = { r: 0x07, g: 0x08, b: 0x0a }
const ICON_SIZE = 512
const SOURCE = 'art/app-icon.png'

/* The crop that centred on the lamp. Measured from the flame's centroid at
 * roughly (525, 455) in the 1024 source, then widened until the flame, the
 * bowl and the gold manuscript border all fit. */
const CROP = { left: 448, top: 296, size: 396 }

const fail = (msg) => {
  throw new Error(msg)
}

const kb = (p) => (existsSync(p) ? (statSync(p).size / 1024).toFixed(0) : '?')

async function icon() {
  if (!existsSync(SOURCE)) fail(`missing ${SOURCE}`)

  const crop = await sharp(SOURCE)
    .extract({ left: CROP.left, top: CROP.top, width: CROP.size, height: CROP.size })
    .resize(1400, 1400, { kernel: 'lanczos3' })
    .png()
    .toBuffer()

  // Land the edge exactly on the app's ink, so there is no visible square.
  const mask = Buffer.from(
    `<svg width="${ICON_SIZE}" height="${ICON_SIZE}">
       <defs>
         <radialGradient id="v" cx="50%" cy="46%" r="54%">
           <stop offset="46%" stop-color="white" stop-opacity="1"/>
           <stop offset="82%" stop-color="white" stop-opacity="0.6"/>
           <stop offset="100%" stop-color="white" stop-opacity="0"/>
         </radialGradient>
       </defs>
       <rect width="100%" height="100%" fill="url(#v)"/>
     </svg>`,
  )

  const art = await sharp(crop)
    .resize(ICON_SIZE, ICON_SIZE)
    .composite([{ input: mask, blend: 'dest-in' }])
    .png()
    .toBuffer()

  await sharp({ create: { width: ICON_SIZE, height: ICON_SIZE, channels: 3, background: INK } })
    .composite([{ input: art, blend: 'over' }])
    .png({ compressionLevel: 9 })
    .toFile('art/play-icon-512.png')

  console.log(`  art/play-icon-512.png        ${ICON_SIZE}x${ICON_SIZE}  ${kb('art/play-icon-512.png')}KB`)
}

async function still() {
  await sharp('public/assets/scenes/cover.png')
    .resize(1280, 720, { fit: 'cover', position: 'centre' })
    .modulate({ saturation: 0.92, brightness: 0.9 })
    .jpeg({ quality: 88, mozjpeg: true, progressive: true })
    .toFile('art/play-video-still.jpg')
  console.log(`  art/play-video-still.jpg     1280x720  ${kb('art/play-video-still.jpg')}KB`)
}

async function verify() {
  const checks = [
    { path: 'art/play-icon-512.png', w: 512, h: 512, maxKB: 1024, label: 'App icon' },
    { path: 'art/play-feature-graphic.png', w: 1024, h: 500, maxKB: 15360, label: 'Feature graphic' },
  ]

  let bad = 0
  for (const c of checks) {
    if (!existsSync(c.path)) {
      console.log(`  MISSING  ${c.label}: ${c.path}`)
      bad += 1
      continue
    }
    const m = await sharp(c.path).metadata()
    const size = kb(c.path)
    const sizeNum = Number(size)

    const problems = []
    if (m.width !== c.w || m.height !== c.h) problems.push(`is ${m.width}x${m.height}, needs ${c.w}x${c.h}`)
    if (!['png', 'jpeg'].includes(m.format)) problems.push(`is ${m.format}, needs PNG or JPEG`)
    if (sizeNum > c.maxKB) problems.push(`is ${size}KB, over the ${c.maxKB}KB limit`)

    if (problems.length) {
      console.log(`  FAIL     ${c.label}: ${problems.join('; ')}`)
      bad += 1
    } else {
      console.log(`  ok       ${c.label}: ${c.w}x${c.h}, ${m.format.toUpperCase()}, ${size}KB`)
    }
  }

  if (bad) fail(`${bad} asset(s) would be rejected by Play`)

  const shots = existsSync('art/screenshots/out')
    ? readdirSync('art/screenshots/out').filter((f) => /\.png$/i.test(f))
    : []
  if (shots.length < 2) {
    console.log(`\n  screenshots: ${shots.length} framed, Play needs at least 2`)
    console.log('  put raw phone screenshots in art/screenshots/in and run')
    console.log('  node scripts/frame-screenshots.mjs')
  } else {
    console.log(`\n  screenshots: ${shots.length} framed, ready`)
  }
}

console.log('building Play assets\n')
await icon()
await still()
console.log('\nverifying against Play limits')
await verify()
console.log('\nall required Play assets are valid')

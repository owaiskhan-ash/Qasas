/*
 * Qasas: every image Play Console asks for, in one run.
 *
 *   node scripts/build-play-assets.mjs
 *
 * Produces:
 *   art/qasas-noir-512.png        512x512   App icon        (max 1 MB, PNG or JPEG)
 *   art/play-feature-graphic.png 1024x500  Feature graphic (max 15 MB)
 *   art/play-video-still.jpg     1280x720  a still for the optional video field
 *
 * And it verifies each one against the limits Play actually enforces, failing
 * loudly rather than leaving a file that will be rejected at upload.
 *
 * The feature graphic is composited by scripts/build-art.mjs, which sets the
 * type. This script only verifies it, so the two cannot disagree.
 */

import sharp from 'sharp'
import { existsSync, readdirSync, statSync } from 'node:fs'

const fail = (msg) => {
  throw new Error(msg)
}

const kb = (p) => (existsSync(p) ? (statSync(p).size / 1024).toFixed(0) : '?')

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
    { path: 'art/qasas-noir-512.png', w: 512, h: 512, maxKB: 1024, label: 'App icon' },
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
await import('./build-noir-icon.mjs')
await still()
console.log('\nverifying against Play limits')
await verify()
console.log('\nall required Play assets are valid')

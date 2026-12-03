/*
 * Qasas: frame phone screenshots for the Play listing.
 *
 * Drop raw screenshots into art/screenshots/in/ and run:
 *
 *   node scripts/frame-screenshots.mjs
 *
 * Each one is cut to 1080x1920, set on the app's ink ground with a soft
 * vignette, and given the small ember caption bar the listing uses. Output
 * goes to art/screenshots/out/ as PNG, which is what Play wants.
 *
 * The script does not invent anything. The screenshot is the app; the frame
 * is only a border. If the folder is empty it says so and exits clean, so it
 * can live in the repository before the screenshots exist.
 *
 * Why 1080x1920: Play needs at least 1080px on the short side for a phone
 * screenshot, 2 to 8 of them, and 16:9 is the shape the store shows first.
 */

import { createCanvas, GlobalFonts, loadImage } from '@napi-rs/canvas'
import sharp from 'sharp'
import { existsSync } from 'node:fs'
import { mkdir, readdir, writeFile } from 'node:fs/promises'

const W = 1080
const H = 1920
const IN = 'art/screenshots/in'
const OUT = 'art/screenshots/out'

const T = { ink: '#07080A', bone: '#E8E2D6', ash: '#8C8A85', ember: '#C9A227' }

GlobalFonts.registerFromPath(
  'node_modules/@fontsource/amiri/files/amiri-latin-400-normal.woff2',
  'Amiri',
)
GlobalFonts.registerFromPath(
  'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2',
  'JBMono',
)

/* The caption shown above each screenshot, in order. Anything beyond this
 * list gets no caption rather than a guessed one. */
const CAPTIONS = [
  'The season, six nights',
  'Read along, line by line',
  'Every line sourced',
  'The scenes change with the voice',
  'Kept, for later',
  'English and Hinglish',
]

if (!existsSync(IN)) {
  await mkdir(IN, { recursive: true })
  console.log(`created ${IN}`)
  console.log('put your raw screenshots there, then run this again')
  process.exit(0)
}

const files = (await readdir(IN))
  .filter((f) => /\.(png|jpe?g|webp)$/i.test(f))
  .sort()

if (files.length === 0) {
  console.log(`${IN} is empty.`)
  console.log('Install qasas-debug.apk on a phone, take 2 to 8 screenshots, and copy them in.')
  process.exit(0)
}

await mkdir(OUT, { recursive: true })

const PAD = 62        // side margin around the screenshot
const TOP = 200       // room for the caption
const BOTTOM = 150    // room below the screenshot
const shotW = W - PAD * 2
const shotH = H - TOP - BOTTOM

let i = 0
for (const file of files) {
  const canvas = createCanvas(W, H)
  const ctx = canvas.getContext('2d')

  // the ground
  ctx.fillStyle = T.ink
  ctx.fillRect(0, 0, W, H)

  const img = await loadImage(await sharp(`${IN}/${file}`).toBuffer())

  // fit inside the frame without cropping the interface
  const scale = Math.min(shotW / img.width, shotH / img.height)
  const w = Math.round(img.width * scale)
  const h = Math.round(img.height * scale)
  const x = Math.round((W - w) / 2)
  const y = Math.round(TOP + (shotH - h) / 2)

  // a hairline of smoke around the screen, so it sits on the ground
  ctx.strokeStyle = '#171A1E'
  ctx.lineWidth = 2
  ctx.strokeRect(x - 1, y - 1, w + 2, h + 2)

  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, w, h)
  ctx.clip()
  ctx.drawImage(img, x, y, w, h)
  ctx.restore()

  // the vignette, pulled from the same values the site uses
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.34, W / 2, H / 2, H * 0.78)
  v.addColorStop(0, 'rgba(0,0,0,0)')
  v.addColorStop(1, 'rgba(0,0,0,0.55)')
  ctx.fillStyle = v
  ctx.fillRect(0, 0, W, H)

  // the caption, only if there is one for this slot
  const caption = CAPTIONS[i]
  if (caption) {
    ctx.textAlign = 'center'

    ctx.fillStyle = T.ember
    ctx.font = '17px JBMono'
    ctx.letterSpacing = '4px'
    ctx.fillText(`0${i + 1}`, W / 2, 104)
    ctx.letterSpacing = '0px'

    ctx.fillStyle = T.bone
    ctx.font = '62px Amiri'
    ctx.fillText(caption, W / 2, 168)

    // a short ember rule under the caption
    const g = ctx.createLinearGradient(W / 2 - 60, 0, W / 2 + 60, 0)
    g.addColorStop(0, 'rgba(201,162,39,0)')
    g.addColorStop(0.5, 'rgba(201,162,39,0.85)')
    g.addColorStop(1, 'rgba(201,162,39,0)')
    ctx.fillStyle = g
    ctx.fillRect(W / 2 - 60, 186, 120, 1)

    ctx.fillStyle = T.ash
    ctx.font = '15px JBMono'
    ctx.letterSpacing = '3px'
    ctx.fillText('QASAS', W / 2, H - 58)
    ctx.letterSpacing = '0px'
    ctx.textAlign = 'left'
  }

  const png = canvas.toBuffer('image/png')
  const name = `${String(i + 1).padStart(2, '0')}-${file.replace(/\.[^.]+$/, '')}.png`
  await writeFile(`${OUT}/${name}`, png)
  console.log(`  ${file} -> ${OUT}/${name}  ${W}x${H}`)
  i += 1
}

console.log(`\n${files.length} screenshot(s) framed at ${W}x${H}`)
if (files.length < 2) {
  console.log('Play needs at least 2 phone screenshots. Take more.')
}
if (files.length > 8) {
  console.log('Play accepts at most 8. Only the first 8 are shown, so delete the extras.')
}

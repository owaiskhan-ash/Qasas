/*
 * Qasas: build the social card and the Play feature graphic.
 *
 * Both are composites. The photography behind them is generated art in art/,
 * and the type is set here with the same Amiri the app uses, so the wordmark
 * cannot drift from the cover type on the site.
 *
 *   node scripts/build-art.mjs
 *
 * Outputs:
 *   site/assets/landing/og-image.jpg          1200x630   Open Graph
 *   art/og-image.png                          1200x630   the same, lossless
 *   art/play-feature-graphic.png              1024x500   Play Console
 *
 * Play's rules for the feature graphic: no device frames, no screenshots of
 * the app, no "download now" or ranking claims, no excessive text. We set the
 * wordmark and one line, which is inside the rules.
 */

import { createCanvas, GlobalFonts } from '@napi-rs/canvas'
import sharp from 'sharp'
import { existsSync } from 'node:fs'
import { readFile, writeFile } from 'node:fs/promises'

const FONTS = 'node_modules/@fontsource'
const register = (file, family) => {
  if (!existsSync(file)) throw new Error(`missing font: ${file}`)
  GlobalFonts.registerFromPath(file, family)
}

register(`${FONTS}/amiri/files/amiri-latin-400-normal.woff2`, 'Amiri')
register(`${FONTS}/amiri/files/amiri-latin-700-normal.woff2`, 'Amiri Bold')
register(`${FONTS}/amiri/files/amiri-arabic-400-normal.woff2`, 'Amiri Arabic')
register(`${FONTS}/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2`, 'JBMono')

// The app's palette, unchanged.
const T = {
  ink: '#07080A',
  bone: '#E8E2D6',
  ash: '#8C8A85',
  ember: '#C9A227',
}

/** Draw a soft dark wash on the left so type has something to sit on. */
function wash(ctx, w, h, x0, x1, peak) {
  const g = ctx.createLinearGradient(x0, 0, x1, 0)
  g.addColorStop(0, `rgba(7,8,10,${peak})`)
  g.addColorStop(0.62, `rgba(7,8,10,${peak * 0.55})`)
  g.addColorStop(1, 'rgba(7,8,10,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
}

/** A hairline in the app's ember, the only ornament the app allows. */
function rule(ctx, x, y, w) {
  const g = ctx.createLinearGradient(x, y, x + w, y)
  g.addColorStop(0, 'rgba(201,162,39,0.85)')
  g.addColorStop(1, 'rgba(201,162,39,0)')
  ctx.fillStyle = g
  ctx.fillRect(x, y, w, 1)
}

async function og() {
  const W = 1200
  const H = 630
  const canvas = createCanvas(W, H)
  const ctx = canvas.getContext('2d')

  const art = await sharp('art/og-image-raw.png')
    .resize(W, H, { fit: 'cover', position: 'right' })
    .modulate({ saturation: 0.85, brightness: 0.94 })
    .toBuffer()

  ctx.drawImage(await (await import('@napi-rs/canvas')).loadImage(art), 0, 0, W, H)

  // darkness for the type, and a vignette that matches the site
  wash(ctx, W, H, 0, 760, 0.93)
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.95)
  v.addColorStop(0, 'rgba(0,0,0,0)')
  v.addColorStop(1, 'rgba(0,0,0,0.72)')
  ctx.fillStyle = v
  ctx.fillRect(0, 0, W, H)

  const x = 88

  // eyebrow, exactly as the site sets it
  ctx.fillStyle = T.ember
  ctx.font = '17px JBMono'
  ctx.textBaseline = 'alphabetic'
  ctx.save()
  ctx.letterSpacing = '5px'
  ctx.fillText('SEASON ONE · 6 NIGHTS', x, 214)
  ctx.restore()

  // wordmark
  ctx.fillStyle = T.bone
  ctx.font = '118px Amiri'
  ctx.letterSpacing = '0px'
  ctx.fillText('Qasas', x, 330)

  // the Arabic sits to the right of the wordmark, measured, not guessed
  ctx.font = '118px Amiri'
  const wordW = ctx.measureText('Qasas').width
  ctx.font = '42px Amiri Arabic'
  const arW = ctx.measureText('قصص الأنبياء').width
  ctx.fillStyle = T.ember
  ctx.globalAlpha = 0.8
  ctx.direction = 'rtl'
  ctx.fillText('قصص الأنبياء', x + wordW + 34 + arW, 326)
  ctx.globalAlpha = 1
  ctx.direction = 'ltr'

  rule(ctx, x, 366, 300)

  // one line, taken from the app's own blurb for the season
  ctx.fillStyle = T.ash
  ctx.font = '30px Amiri'
  ctx.fillText('The best of stories, read aloud.', x, 428)

  ctx.fillStyle = 'rgba(140,138,133,0.72)'
  ctx.font = '16px JBMono'
  ctx.save()
  ctx.letterSpacing = '3px'
  ctx.fillText('EVERY LINE SOURCED', x, 500)
  ctx.restore()

  const png = canvas.toBuffer('image/png')
  await writeFile('art/og-image.png', png)
  await sharp(png).jpeg({ quality: 90, mozjpeg: true, progressive: true }).toFile('site/assets/landing/og-image.jpg')
  console.log(`og-image.png  ${W}x${H}  ${(png.length / 1024).toFixed(0)}KB`)
}

async function feature() {
  const W = 1024
  const H = 500
  const canvas = createCanvas(W, H)
  const ctx = canvas.getContext('2d')
  const { loadImage } = await import('@napi-rs/canvas')

  const art = await sharp('art/feature-graphic-raw.png')
    .resize(W, H, { fit: 'cover', position: 'right' })
    .modulate({ saturation: 0.9, brightness: 0.98 })
    .toBuffer()
  ctx.drawImage(await loadImage(art), 0, 0, W, H)

  wash(ctx, W, H, 0, 640, 0.92)

  const x = 68

  ctx.fillStyle = T.ember
  ctx.font = '14px JBMono'
  ctx.save()
  ctx.letterSpacing = '4px'
  ctx.fillText('STORIES OF THE PROPHETS', x, 176)
  ctx.restore()

  ctx.fillStyle = T.bone
  ctx.font = '96px Amiri'
  ctx.fillText('Qasas', x, 276)

  ctx.font = '96px Amiri'
  const wordW = ctx.measureText('Qasas').width
  ctx.font = '34px Amiri Arabic'
  const arW = ctx.measureText('قصص الأنبياء').width
  ctx.fillStyle = T.ember
  ctx.globalAlpha = 0.8
  ctx.direction = 'rtl'
  ctx.fillText('قصص الأنبياء', x + wordW + 26 + arW, 270)
  ctx.globalAlpha = 1
  ctx.direction = 'ltr'

  rule(ctx, x, 306, 250)

  ctx.fillStyle = T.ash
  ctx.font = '26px Amiri'
  ctx.fillText('Six nights of Yusuf, read aloud.', x, 360)

  ctx.fillStyle = 'rgba(140,138,133,0.7)'
  ctx.font = '14px JBMono'
  ctx.save()
  ctx.letterSpacing = '2.6px'
  ctx.fillText('ENGLISH · HINGLISH', x, 412)
  ctx.restore()

  const png = canvas.toBuffer('image/png')
  await writeFile('art/play-feature-graphic.png', png)
  console.log(`play-feature-graphic.png  ${W}x${H}  ${(png.length / 1024).toFixed(0)}KB`)
}

await og()
await feature()

// Play rejects a feature graphic that is not exactly 1024x500 and under 15MB.
const meta = await sharp('art/play-feature-graphic.png').metadata()
if (meta.width !== 1024 || meta.height !== 500) {
  throw new Error(`feature graphic is ${meta.width}x${meta.height}, must be 1024x500`)
}
console.log('feature graphic size verified')

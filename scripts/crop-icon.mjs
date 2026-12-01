import sharp from 'sharp'
import { existsSync } from 'node:fs'

// The source art has a baked-in rounded frame (~13% inset). Crop inside it so
// Android's own masking doesn't produce a frame-inside-a-frame.
const ICON = 'art/app-icon.png'
const meta = await sharp(ICON).metadata()
const inset = Math.round(meta.width * 0.135)
const crop = {
  left: inset, top: inset,
  width: meta.width - inset * 2,
  height: meta.height - inset * 2,
}
await sharp(ICON).extract(crop).png().toFile('art/app-icon-clean.png')
console.log(`cropped ${meta.width}→${crop.width}px`)

const RES = 'android/app/src/main/res'
const sizes = { 'mipmap-mdpi': 48, 'mipmap-hdpi': 72, 'mipmap-xhdpi': 96, 'mipmap-xxhdpi': 144, 'mipmap-xxxhdpi': 192 }

for (const [dir, px] of Object.entries(sizes)) {
  const out = `${RES}/${dir}`
  await sharp('art/app-icon-clean.png').resize(px, px).png().toFile(`${out}/ic_launcher.png`)

  const mask = Buffer.from(`<svg width="${px}" height="${px}"><circle cx="${px / 2}" cy="${px / 2}" r="${px / 2}" fill="#fff"/></svg>`)
  await sharp('art/app-icon-clean.png').resize(px, px)
    .composite([{ input: mask, blend: 'dest-in' }]).png()
    .toFile(`${out}/ic_launcher_round.png`)

  // Adaptive foreground: icon occupies the safe zone (~66%) of the canvas.
  const canvas = Math.round(px * 1.5)
  const inner = Math.round(px * 0.98)
  await sharp({ create: { width: canvas, height: canvas, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: await sharp('art/app-icon-clean.png').resize(inner, inner).toBuffer(), gravity: 'center' }])
    .png().toFile(`${out}/ic_launcher_foreground.png`)
}
await sharp({ create: { width: 1200, height: 1200, channels: 4, background: '#FFF7EC' } })
  .composite([{ input: await sharp('art/app-icon-clean.png').resize(520, 520).toBuffer(), gravity: 'center' }])
  .png().toFile(`${RES}/drawable/splash.png`)
console.log('✓ icons rebuilt')

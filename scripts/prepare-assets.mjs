import sharp from 'sharp'
import { readdirSync, mkdirSync, existsSync } from 'node:fs'

const SRC = 'public/assets/scenes'
const ICON = 'art/app-icon.png'

/* ── 1. Optimize scene images: 1280w max, progressive, mozjpeg-ish ── */
let before = 0
let after = 0
for (const f of readdirSync(SRC).filter((f) => f.endsWith('.png'))) {
  const p = `${SRC}/${f}`
  const { size } = await sharp(p).metadata().then((m) => ({ size: 0, m }))
  before += (await import('node:fs')).statSync(p).size
  const buf = await sharp(p)
    .resize({ width: 1280, withoutEnlargement: true })
    .png({ compressionLevel: 9, palette: true, quality: 92, effort: 10 })
    .toBuffer()
  ;(await import('node:fs')).writeFileSync(p, buf)
  after += buf.length
}
console.log(`scenes: ${(before / 1e6).toFixed(1)}MB → ${(after / 1e6).toFixed(1)}MB`)

/* ── 2. Android launcher icons ── */
const RES = 'android/app/src/main/res'
const sizes = {
  'mipmap-mdpi': 48,
  'mipmap-hdpi': 72,
  'mipmap-xhdpi': 96,
  'mipmap-xxhdpi': 144,
  'mipmap-xxxhdpi': 192,
}

for (const [dir, px] of Object.entries(sizes)) {
  const out = `${RES}/${dir}`
  if (!existsSync(out)) mkdirSync(out, { recursive: true })

  // Legacy square icon
  await sharp(ICON).resize(px, px).png().toFile(`${out}/ic_launcher.png`)

  // Round icon
  const r = px / 2
  const mask = Buffer.from(
    `<svg width="${px}" height="${px}"><circle cx="${r}" cy="${r}" r="${r}" fill="#fff"/></svg>`,
  )
  await sharp(ICON)
    .resize(px, px)
    .composite([{ input: mask, blend: 'dest-in' }])
    .png()
    .toFile(`${out}/ic_launcher_round.png`)

  // Adaptive foreground (icon sits in the safe 66% centre zone)
  const fg = `${RES}/${dir.replace('mipmap', 'mipmap')}`
  const inner = Math.round(px * 1.4)
  await sharp(ICON)
    .resize(inner, inner)
    .extend({
      top: 0,
      bottom: 0,
      left: 0,
      right: 0,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toFile(`${fg}/ic_launcher_foreground.png`)
}

/* ── 3. Splash screen ── */
const splashDir = `${RES}/drawable`
if (!existsSync(splashDir)) mkdirSync(splashDir, { recursive: true })
await sharp({
  create: { width: 1200, height: 1200, channels: 4, background: '#FFF7EC' },
})
  .composite([{ input: await sharp(ICON).resize(560, 560).toBuffer(), gravity: 'center' }])
  .png()
  .toFile(`${splashDir}/splash.png`)

console.log('✓ launcher icons + splash written')

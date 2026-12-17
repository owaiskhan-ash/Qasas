// Package the full-bleed original. The arch and book are already centred.
import sharp from 'sharp'
import { writeFile } from 'node:fs/promises'

const master = 'art/qasas-noir.png'
const res = 'android/app/src/main/res'
const png = size => sharp(master).resize(size, size).png({compressionLevel: 9})
await png(192).toFile('public/assets/qasas-noir.png')
await png(512).toFile('art/qasas-noir-512.png')
for (const [density, scale] of Object.entries({mdpi:1, hdpi:1.5, xhdpi:2, xxhdpi:3, xxxhdpi:4})) {
  const folder = `${res}/mipmap-${density}`
  const size = 48 * scale
  const radius = size / 2
  const mask = Buffer.from(`<svg width="${size}" height="${size}"><circle cx="${radius}" cy="${radius}" r="${radius}" fill="white"/></svg>`)
  await png(size).toFile(`${folder}/qasas.png`)
  await png(size).composite([{input: mask, blend: 'dest-in'}]).toFile(`${folder}/qasas_round.png`)
  // Keep the full book within the circular safe zone on adaptive launchers.
  const pad = Math.round(17 * scale)
  await png(108 * scale - 2 * pad).extend({top:pad, bottom:pad, left:pad, right:pad, background:'#000'})
    .toFile(`${folder}/qasas_foreground.png`)
}
for (const name of ['qasas','qasas_round']) {
  await writeFile(`${res}/mipmap-anydpi-v26/${name}.xml`, `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@android:color/black"/>
    <foreground android:drawable="@mipmap/qasas_foreground"/>
</adaptive-icon>
`)
}

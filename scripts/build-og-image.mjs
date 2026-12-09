/*
 * Qasas: the link-preview card.
 *
 *   node scripts/build-og-image.mjs
 *
 * This is the image Slack, WhatsApp and every other unfurler shows when the
 * site is shared, so it is the most-seen surface the project has. It is also
 * the one that goes stale first: it said "SEASON ONE · 6 NIGHTS" for a season
 * that had grown to eighteen nights and three stories, because the wording was
 * baked into a file nobody looked at.
 *
 * So the counts are read from the data and the type is set in the site's own
 * faces, not a system font that happens to be around. Arabic is shaped into
 * presentation forms first: a line of unjoined letters is not Arabic.
 *
 * Needs: ImageMagick, and `arabic-reshaper` plus `python-bidi` for the Arabic.
 */

import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { readyStories } from '../src/data/stories.ts'

const OUT = 'site/assets/landing/og-image.jpg'
const ART = 'art/og-image-raw.png'
const FONTS = 'site/assets/fonts'
const TMP = mkdtempSync(join(tmpdir(), 'qasas-og-'))

const GOLD = '#C9A227'
const CREAM = '#F2E8D5'
const MUTED = '#9A948A'
const HAIR = '#2A2620'
const W = 1200
const H = 630

const sh = (cmd, args) => execFileSync(cmd, args, { stdio: 'pipe' })

/** Render one line of type and report the box it occupies. */
function label(text, font, size, fill, { kerning = 0, name }) {
  const path = join(TMP, name)
  sh('convert', ['-background', 'none', '-fill', fill, '-font', font,
    '-pointsize', String(size), '-kerning', String(kerning), `label:${text}`, path])
  const [w, h] = sh('identify', ['-format', '%w %h', path]).toString().split(' ').map(Number)
  return { path, w, h }
}

/* The Arabic is laid out right to left and joined. Without this it renders as
 * disconnected letters, left to right, which is the markup order and not the
 * reading order. The Python shaper is the only one available to ImageMagick. */
const shaped = execFileSync('python3', ['-c', `
import sys, arabic_reshaper
from bidi.algorithm import get_display
sys.stdout.write(get_display(arabic_reshaper.reshape(sys.argv[1])))
`, 'قصص الأنبياء'], { encoding: 'utf8' })

const nights = readyStories.reduce((n, s) => n + s.chapters.length, 0)
const stories = readyStories.length

const kick = label(`SEASON ONE · ${nights} NIGHTS · ${stories} STORIES`,
  `${FONTS}/jetbrains-mono-latin-400.woff2`, 19, GOLD, { kerning: 4, name: 'kick.png' })
const brand = label('Qasas', `${FONTS}/amiri-latin-400.woff2`, 132, CREAM, { name: 'brand.png' })
const arabic = label(shaped, `${FONTS}/amiri-arabic-400.woff2`, 52, GOLD, { name: 'ar.png' })
const tag = label('The best of stories, read aloud.',
  `${FONTS}/amiri-latin-400.woff2`, 46, CREAM, { name: 'tag.png' })
const foot = label('EVERY LINE SOURCED',
  `${FONTS}/jetbrains-mono-latin-400.woff2`, 18, MUTED, { kerning: 4, name: 'foot.png' })

/* A solid field behind the type rather than a gradient overlay: a scrim that
 * fades out leaves a visible seam across the painting on a wide screen. */
const PANEL = 700
const LEFT = 78
const y1 = 196
const lineY = y1 + 34 + brand.h - 32

const args = [
  ART, '-resize', `${W}x${H}^`, '-gravity', 'center', '-extent', `${W}x${H}`,
  // Back to the top left: every offset below is measured from there, and a
  // lingering centre gravity shifts all of them.
  '-gravity', 'NorthWest',
  '-fill', '#07080A', '-draw', `rectangle 0,0 ${PANEL},${H}`,
  '-draw', `image over ${LEFT},${y1} 0,0 "${kick.path}"`,
  '-draw', `image over ${LEFT - 4},${y1 + 34} 0,0 "${brand.path}"`,
  '-draw', `image over ${LEFT - 4 + brand.w + 26},${y1 + 112} 0,0 "${arabic.path}"`,
  '-fill', HAIR,
  '-draw', `rectangle ${LEFT},${lineY} ${LEFT + brand.w + 26 + arabic.w},${lineY + 1}`,
  '-draw', `image over ${LEFT},${lineY + 38} 0,0 "${tag.path}"`,
  '-draw', `image over ${LEFT + 2},${H - 78} 0,0 "${foot.path}"`,
  '-quality', '86', '-strip', OUT,
]
sh('convert', args)

const size = readFileSync(OUT).length
console.log(`og-image.jpg  ${W}x${H}  ${(size / 1024).toFixed(0)} KB  ${nights} nights, ${stories} stories`)

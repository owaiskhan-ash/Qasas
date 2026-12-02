/**
 * Renders a verse as a shareable card.
 *
 * The card is drawn on a canvas rather than screenshotted, so it is sharp at
 * any size, needs no DOM measuring, and works the same in the browser and
 * inside the Android WebView. Output is a PNG blob.
 *
 * The design follows the app: ink ground, one ember rule, the Arabic in a
 * serif that stands in for Amiri, the reference in small caps beneath.
 */

type VerseCard = {
  loc: string
  arabic: string
  /** Translation, when we have one for this reference. */
  english?: string
}

const W = 1080
const H = 1350

const INK = '#07080A'
const BONE = '#E8E2D6'
const ASH = '#8C8A85'
const EMBER = '#C9A227'
const SMOKE = '#171A1E'

/** Break Arabic into lines that fit the card, by measuring as we go. */
function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let line = ''
  for (const w of words) {
    const next = line ? `${line} ${w}` : w
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line)
      line = w
    } else {
      line = next
    }
  }
  if (line) lines.push(line)
  return lines
}

/**
 * Canvas does not wait for webfonts, and the Arabic face is bundled rather than
 * system. Without this the very first card can be drawn in a fallback that has
 * no Arabic coverage at all, which renders as empty boxes.
 */
async function ensureFonts() {
  const fonts = (document as Document & { fonts?: FontFaceSet }).fonts
  if (!fonts) return
  const wanted = [
    "400 62px 'Amiri Quran'",
    "400 62px 'Amiri'",
    "300 30px 'Nunito Sans'",
    "500 28px 'JetBrains Mono'",
  ]
  try {
    await Promise.all(wanted.map((f) => fonts.load(f).catch(() => null)))
    await fonts.ready
  } catch {
    /* draw with whatever is available */
  }
}

async function renderVerseCard(card: VerseCard): Promise<Blob> {
  await ensureFonts()
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas unavailable')

  // ground
  ctx.fillStyle = INK
  ctx.fillRect(0, 0, W, H)

  // a very soft ember glow low on the page, the way the app lights a scene
  const glow = ctx.createRadialGradient(W / 2, H * 0.78, 0, W / 2, H * 0.78, W * 0.85)
  glow.addColorStop(0, 'rgba(201,162,39,0.10)')
  glow.addColorStop(0.55, 'rgba(201,162,39,0.03)')
  glow.addColorStop(1, 'rgba(201,162,39,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, W, H)

  // frame
  ctx.strokeStyle = SMOKE
  ctx.lineWidth = 2
  ctx.strokeRect(56, 56, W - 112, H - 112)

  const cx = W / 2
  const maxW = W - 260

  // wordmark
  ctx.textAlign = 'center'
  ctx.fillStyle = ASH
  ctx.font = "500 26px 'JetBrains Mono', ui-monospace, monospace"
  ctx.letterSpacing = '10px'
  ctx.fillText('QASAS', cx, 176)
  ctx.letterSpacing = '0px'

  // the verse + optional translation, sized to fit cleanly between wordmark and footer
  let fontSize = 62
  let lineH = 108
  ctx.direction = 'rtl'
  ctx.font = `400 ${fontSize}px 'Amiri Quran', 'Amiri', Georgia, serif`
  let lines = wrap(ctx, card.arabic, maxW)

  ctx.direction = 'ltr'
  ctx.font = "300 30px 'Nunito Sans', system-ui, sans-serif"
  const en = card.english ? wrap(ctx, card.english, maxW).slice(0, 4) : []
  const enHeight = en.length ? 46 + 74 + (en.length - 1) * 46 + 24 : 46

  while (lines.length * lineH + enHeight > 860 && fontSize > 40) {
    fontSize -= 6
    lineH = Math.round(fontSize * 1.72)
    ctx.direction = 'rtl'
    ctx.font = `400 ${fontSize}px 'Amiri Quran', 'Amiri', Georgia, serif`
    lines = wrap(ctx, card.arabic, maxW)
  }

  const totalH = lines.length * lineH + enHeight
  const topBound = 260
  const bottomBound = H - 220
  let y = Math.max(topBound, topBound + (bottomBound - topBound - totalH) / 2 + fontSize * 0.65)

  ctx.direction = 'rtl'
  ctx.fillStyle = BONE
  ctx.font = `400 ${fontSize}px 'Amiri Quran', 'Amiri', Georgia, serif`
  for (const line of lines) {
    ctx.fillText(line, cx, y)
    y += lineH
  }

  // ember rule
  const ruleY = y + 26
  ctx.strokeStyle = 'rgba(201,162,39,0.55)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(cx - 70, ruleY)
  ctx.lineTo(cx + 70, ruleY)
  ctx.stroke()

  // translation, when we have one
  ctx.direction = 'ltr'
  if (en.length) {
    ctx.fillStyle = ASH
    ctx.font = "300 30px 'Nunito Sans', system-ui, sans-serif"
    let ty = ruleY + 68
    for (const l of en) {
      ctx.fillText(l, cx, ty)
      ty += 46
    }
  }

  // reference
  ctx.fillStyle = EMBER
  ctx.font = "500 28px 'JetBrains Mono', ui-monospace, monospace"
  ctx.letterSpacing = '7px'
  ctx.fillText(`QUR’AN ${card.loc}`, cx, H - 150)
  ctx.letterSpacing = '0px'

  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('could not render card'))), 'image/png')
  })
}

type ShareResult = 'shared' | 'downloaded' | 'cancelled' | 'failed'

/**
 * Share the card. Uses the system sheet where the platform has one, and falls
 * back to a download so the card is never lost.
 */
export async function shareVerseCard(card: VerseCard): Promise<ShareResult> {
  let blob: Blob
  try {
    blob = await renderVerseCard(card)
  } catch {
    return 'failed'
  }

  const file = new File([blob], `qasas-${card.loc.replace(/[^0-9:]/g, '-')}.png`, { type: 'image/png' })
  const nav = navigator as Navigator & {
    canShare?: (data: ShareData) => boolean
    share?: (data: ShareData) => Promise<void>
  }

  if (nav.canShare?.({ files: [file] }) && nav.share) {
    try {
      await nav.share({
        files: [file],
        title: `Qur’an ${card.loc}`,
        text: `Qur’an ${card.loc}`,
      })
      return 'shared'
    } catch (err) {
      // The reader dismissing the sheet is not an error worth reporting.
      if (err instanceof DOMException && err.name === 'AbortError') return 'cancelled'
      return 'failed'
    }
  }

  try {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = file.name
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 4000)
    return 'downloaded'
  } catch {
    return 'failed'
  }
}

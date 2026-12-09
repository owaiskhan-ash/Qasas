import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { MPEGDecoder } from 'mpg123-decoder'
import { stories } from '../src/data/stories'
import type { Lang } from '../src/lib/lang'

/**
 * Precompute audio-aligned quote and sentence timings for the multi-scene
 * season chapters (Maryam, Hud, Yusuf), the same way Yusuf in Depth already
 * has them in yusufInDepthTimings.json.
 *
 * The runtime estimates a spoken line's position from the text and then lines
 * it up with the clip's silences one quote at a time. That is right most of the
 * time and wrong by seconds often enough to hear: the hall opens over
 * narration, or a beat lands inside a sentence. Aligning the whole clause
 * sequence against the whole clip's speech bursts is what fixes it, and it can
 * be done once, offline, because neither the script nor the audio changes at
 * runtime.
 *
 * Writes src/data/seasonTimings.json:
 *   { "en/maryam-1": { "scenes": [ { "quotes": [...], "sentences": [...] } ] } }
 *
 * Run with:  npx vite-node scripts/build-season-timings.ts
 */

type QuoteTiming = { start: number; end: number; exact: boolean; tail: boolean; lead: number }
type SceneTiming = { quotes: QuoteTiming[]; sentences: [number, number][] }
type Clause = { start: number; end: number; text: string; kind: 'sent' | 'clause' | 'para' | 'end' }

const QUOTE_RE = /"[^"\n]+"|“[^”\n]+”/g
const CLAUSE_BREAK_RE = /([.!?,;:][”"]?)(\s+)/g
// Must match splitSentences() in src/lib/quotes.ts.
const SENT_BREAK_RE = /([.!?。؟][”"]?)(\s+)|(\n{2,})/g

/** Decode an MP3 to 10 ms RMS frames, mixed to mono, like the runtime's analyser. */
async function decodeRms(path: string) {
  const bytes = readFileSync(path)
  const decoder = new MPEGDecoder()
  await decoder.ready
  const decoded = decoder.decode(new Uint8Array(bytes))
  decoder.free()
  const channels = decoded.channelData
  const n = decoded.samplesDecoded
  const mono = new Float32Array(n)
  for (let c = 0; c < channels.length; c++) {
    const data = channels[c]
    for (let i = 0; i < n; i++) mono[i] += data[i] / channels.length
  }
  const rate = decoded.sampleRate
  const win = Math.max(1, Math.round(rate * 0.01))
  const frames = Math.floor(n / win)
  const rms = new Float32Array(frames)
  let peak = 0
  for (let f = 0; f < frames; f++) {
    const o = f * win
    let e = 0
    for (let k = 0; k < win; k++) {
      const v = mono[o + k]
      e += v * v
    }
    const r = Math.sqrt(e / win)
    rms[f] = r
    if (r > peak) peak = r
  }
  return { rms, peak, dur: n / rate }
}

/** Frame-level voice activity, with isolated breath and lip-smack islands removed. */
function cleanedActivity(rms: Float32Array, peak: number, floorRatio = 0.025, minPeakRatio = 0.08) {
  const n = rms.length
  const floor = peak * floorRatio
  const active = new Array<boolean>(n)
  for (let i = 0; i < n; i++) active[i] = rms[i] >= floor
  let i = 0
  while (i < n) {
    if (!active[i]) {
      i++
      continue
    }
    let j = i
    let mx = 0
    while (j < n && active[j]) {
      if (rms[j] > mx) mx = rms[j]
      j++
    }
    // Keep a final stop release (short, after a closure) as part of the word,
    // but drop isolated breaths in pauses.
    if (mx < peak * minPeakRatio && j - i <= 25) {
      let leftQuiet = true
      for (let k = Math.max(0, i - 11); k < i; k++) if (rms[k] >= peak * minPeakRatio) { leftQuiet = false; break }
      let rightQuiet = true
      for (let k = j; k < Math.min(n, j + 11); k++) if (rms[k] >= peak * minPeakRatio) { rightQuiet = false; break }
      if (leftQuiet && rightQuiet) for (let k = i; k < j; k++) active[k] = false
    }
    i = j
  }
  return active
}

function silencesFromActive(active: boolean[], minSil: number): [number, number][] {
  const n = active.length
  const out: [number, number][] = []
  let s = -1
  for (let k = 0; k <= n; k++) {
    const quiet = k < n && !active[k]
    if (quiet && s < 0) s = k
    else if (!quiet && s >= 0) {
      if ((k - s) * 0.01 >= minSil) out.push([s * 0.01, k * 0.01])
      s = -1
    }
  }
  return out
}

/** Expand a speech burst up to 50 ms outward while quiet fricative energy is present. */
function expandEdge(rms: Float32Array, peak: number, frameStart: number, frameEnd: number, limitFrames = 5): [number, number] {
  const n = rms.length
  const low = peak * 0.01
  let s = frameStart
  let steps = 0
  while (s > 0 && steps < limitFrames && rms[s - 1] >= low) { s--; steps++ }
  let e = frameEnd
  steps = 0
  while (e < n && steps < limitFrames && rms[e] >= low) { e++; steps++ }
  return [s * 0.01, e * 0.01]
}

function extractBursts(rms: Float32Array, peak: number, minSil = 0.18, minBurst = 0.08) {
  const active = cleanedActivity(rms, peak)
  const sils = silencesFromActive(active, minSil)
  const fine = silencesFromActive(active, 0.08)
  const dur = rms.length * 0.01
  const raw: [number, number][] = []
  let prev = 0
  for (const [a, b] of sils) {
    if (a - prev >= minBurst) raw.push([prev, a])
    prev = b
  }
  if (dur - prev >= minBurst) raw.push([prev, dur])
  const bursts: [number, number][] = []
  for (let idx = 0; idx < raw.length; idx++) {
    const [a, b] = raw[idx]
    let [sa, sb] = expandEdge(rms, peak, Math.round(a * 100), Math.round(b * 100), 5)
    if (idx > 0) sa = Math.max(sa, bursts[idx - 1][1] + 0.02)
    bursts.push([sa, sb])
  }
  return { bursts, fine }
}

function splitClauses(text: string): Clause[] {
  const out: Clause[] = []
  let pos = 0
  for (const m of text.matchAll(CLAUSE_BREAK_RE)) {
    const end = m.index! + m[1].length
    const ws = m[2]
    const punc = m[1][0]!
    const kind: Clause['kind'] = ws.includes('\n\n') ? 'para' : '.!?'.includes(punc) ? 'sent' : 'clause'
    const seg = text.slice(pos, end)
    if (seg.trim()) out.push({ start: pos, end, text: seg, kind })
    pos = m.index! + m[0].length
  }
  if (pos < text.length && text.slice(pos).trim()) {
    out.push({ start: pos, end: text.length, text: text.slice(pos), kind: 'end' })
  }
  return out
}

/** Same ranges as splitSentences() in src/lib/quotes.ts. */
function splitSentenceRanges(text: string): [number, number][] {
  const out: [number, number][] = []
  let pos = 0
  for (const m of text.matchAll(SENT_BREAK_RE)) {
    const end = m[1] !== undefined ? m.index! + m[1].length : m.index! + m[0].length
    if (text.slice(pos, end).trim()) out.push([pos, end])
    pos = m.index! + m[0].length
  }
  if (pos < text.length && text.slice(pos).trim()) out.push([pos, text.length])
  return out
}

function wordWeight(text: string, lang: Lang): number {
  const expanded = text.replace(/ﷺ/g, lang === 'hi' ? ' sallallahu alaihi wasallam ' : ' peace be upon him ')
  let w = 0
  for (const tok of expanded.split(/\s+/)) {
    const core = tok.replace(/[^\p{L}\p{N}_]/gu, '')
    if (!core) continue
    let longV = 0
    for (const ch of core) if ('āīūĀĪŪ'.includes(ch)) longV++
    w += 0.35 + core.length * 0.55 + longV * 0.35
  }
  return w
}

/** Align a scene's clauses to the clip's speech bursts, then time its quotes. */
function alignScene(text: string, lang: Lang, rms: Float32Array, peak: number, dur: number): SceneTiming {
  const { bursts, fine: fineSilences } = extractBursts(rms, peak)
  const clauses = splitClauses(text)
  const cw = clauses.map((c) => Math.max(0.3, wordWeight(c.text, lang)))
  const bd = bursts.map(([a, b]) => b - a)
  const rawRate = bd.reduce((a, b) => a + b, 0) / cw.reduce((a, b) => a + b, 0)
  const allowSkip = rawRate < 0.091
  const rate = allowSkip ? 0.098 : rawRate

  const N = clauses.length
  const M = bursts.length
  const pcw = new Array<number>(N + 1).fill(0)
  for (let i = 0; i < N; i++) pcw[i + 1] = pcw[i] + cw[i]
  const pbd = new Array<number>(M + 1).fill(0)
  for (let j = 0; j < M; j++) pbd[j + 1] = pbd[j] + bd[j]
  const gap = new Array<number>(M + 1).fill(0)
  for (let j = 1; j < M; j++) gap[j] = Math.max(0, bursts[j][0] - bursts[j - 1][1])

  const INF = 1e18
  const dp: number[][] = Array.from({ length: N + 1 }, () => new Array<number>(M + 1).fill(INF))
  const back: ([number, number] | null)[][] = Array.from({ length: N + 1 }, () => new Array(M + 1).fill(null))
  dp[0][0] = 0
  const steps: [number, number][] = [[1, 1], [1, 2], [1, 3], [1, 4], [2, 1], [3, 1]]
  if (allowSkip) steps.push([1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0], [8, 0])

  for (let i = 0; i <= N; i++) {
    for (let j = 0; j <= M; j++) {
      const cur = dp[i][j]
      if (cur >= INF) continue
      for (const [di, dj] of steps) {
        const ni = i + di
        const nj = j + dj
        if (ni > N || nj > M) continue
        let cost: number
        if (dj === 0) {
          cost = 4.2 + 0.55 * di
          if (i > 0 && clauses[i - 1].kind === 'clause') cost += 2.0
          if (clauses[ni - 1].kind === 'clause') cost += 2.0
        } else {
          const exp = (pcw[ni] - pcw[i]) * rate
          const act = pbd[nj] - pbd[j]
          const le = Math.log((act + 0.15) / (exp + 0.15))
          const ae = act - exp
          cost = 1.8 * le * le + 0.6 * ae * ae
          if (di === 1 && dj > 1) {
            let maxIn = 0
            for (let k = j + 1; k < nj; k++) maxIn = Math.max(maxIn, gap[k])
            cost += (dj - 1) * (exp > 1.8 ? 0.28 : 0.75) + Math.max(0, maxIn - 0.42) * 1.4
          } else if (di > 1 && dj === 1) {
            for (let k = i; k < ni - 1; k++) {
              const kd = clauses[k].kind
              cost += kd === 'clause' ? 0.38 : kd === 'sent' ? 1.5 : 2.4
            }
          }
          if (ni < N && nj < M) {
            const kd = clauses[ni - 1].kind
            const g = gap[nj]
            if (kd === 'sent' || kd === 'para') {
              if (g < 0.22) cost += 0.35
              else if (g >= 0.45) cost -= 0.08
            }
          }
        }
        if (cur + cost < dp[ni][nj]) {
          dp[ni][nj] = cur + cost
          back[ni][nj] = [i, j]
        }
      }
    }
  }

  const groups: [number, number, number, number][] = []
  let i = N
  let j = M
  while (i > 0 || j > 0) {
    const prev = back[i][j]
    if (!prev) break
    groups.push([prev[0], i, prev[1], j])
    i = prev[0]
    j = prev[1]
  }
  groups.reverse()

  type Info = { start: number; end: number; skipped: boolean; prevGap: number; nextGap: number }
  const info: Info[] = new Array(N)
  let lastEnd = 0
  for (const [pi, ni, pj, nj] of groups) {
    if (pj === nj) {
      for (let k = pi; k < ni; k++) info[k] = { start: lastEnd, end: lastEnd, skipped: true, prevGap: 0, nextGap: 0 }
      continue
    }
    const t0 = bursts[pj][0]
    const t1 = bursts[nj - 1][1]
    const prevGap = pj > 0 ? t0 - bursts[pj - 1][1] : t0
    const nextGap = nj < M ? bursts[nj][0] - t1 : Math.max(0, dur - t1)
    lastEnd = t1
    if (ni - pi === 1) {
      info[pi] = { start: t0, end: t1, skipped: false, prevGap, nextGap }
    } else {
      // Split a merged burst proportionally, snapping internal cuts to fine silences.
      const gw = cw.slice(pi, ni).reduce((a, b) => a + b, 0)
      const cuts: [number, number, number][] = []
      let acc = 0
      for (let k = pi; k < ni - 1; k++) {
        acc += cw[k]
        const est = t0 + (acc / gw) * (t1 - t0)
        let best: [number, number] | null = null
        let bestDist = 0.35
        for (const [sa, sb] of fineSilences) {
          if (sa <= t0 + 0.12 || sb >= t1 - 0.12) continue
          const mid = 0.5 * (sa + sb)
          const d = Math.abs(mid - est)
          if (d < bestDist) { bestDist = d; best = [sa, sb] }
        }
        if (best && (!cuts.length || best[0] > cuts[cuts.length - 1][1] + 0.12)) {
          cuts.push([best[0], best[1], best[1] - best[0]])
        } else {
          cuts.push([est, est, 0])
        }
      }
      for (let idx = 0; idx < ni - pi; idx++) {
        const k = pi + idx
        const cs = idx === 0 ? t0 : cuts[idx - 1][1]
        const ce = idx === ni - pi - 1 ? t1 : cuts[idx][0]
        const pg = idx === 0 ? prevGap : cuts[idx - 1][2]
        const ng = idx === ni - pi - 1 ? nextGap : cuts[idx][2]
        info[k] = { start: cs, end: ce, skipped: false, prevGap: pg, nextGap: ng }
      }
    }
  }

  const sentences: [number, number][] = []
  for (const [sStart, sEnd] of splitSentenceRanges(text)) {
    const cs = clauses.findIndex((c) => c.start <= sStart && sStart < c.end)
    const ce = clauses.findIndex((c) => c.start < sEnd && sEnd <= c.end)
    if (cs < 0 || ce < 0) continue
    const a = info[cs].start
    const b = Math.max(a, info[ce].end)
    sentences.push([Math.round(a * 100) / 100, Math.round(b * 100) / 100])
  }

  const measuredSilenceBefore = (t: number) => {
    const f = Math.max(0, Math.min(rms.length, Math.round(t * 100)))
    const thr = peak * 0.025
    let k = f - 1
    while (k >= 0 && rms[k] < thr) k--
    return (f - 1 - k) * 0.01
  }
  const measuredSilenceAfter = (t: number) => {
    const f = Math.max(0, Math.min(rms.length, Math.round(t * 100)))
    const thr = peak * 0.025
    let k = f
    while (k < rms.length && rms[k] < thr) k++
    return (k - f) * 0.01
  }

  const quotes: QuoteTiming[] = []
  for (const m of text.matchAll(QUOTE_RE)) {
    const qs = m.index!
    const qe = m.index! + m[0].length
    const cs = clauses.findIndex((c) => c.start <= qs && qs < c.end)
    const ce = clauses.findIndex((c) => c.start < qe && qe <= c.end)
    if (cs < 0 || ce < 0) continue
    const is = info[cs]
    const ie = info[ce]
    if (is.skipped && ie.skipped) continue

    let qStart: number
    let exact = false
    let lead = 0
    if (qs === clauses[cs].start) {
      qStart = is.start
      const pg = Math.min(is.prevGap, measuredSilenceBefore(qStart))
      exact = pg >= 0.16 && qStart >= 0.2
      lead = exact ? Math.round(Math.min(0.08, Math.max(0.05, pg * 0.35)) * 1000) / 1000 : 0
    } else {
      const c = clauses[cs]
      const preW = wordWeight(text.slice(c.start, qs), lang)
      const totW = Math.max(0.01, wordWeight(c.text, lang))
      qStart = is.start + (preW / totW) * (is.end - is.start)
    }

    let qEnd: number
    let tail = false
    if (qe === clauses[ce].end) {
      qEnd = ie.end
      const ng = Math.min(ie.nextGap, measuredSilenceAfter(qEnd))
      tail = ng >= 0.16 && dur - qEnd >= 0.2
    } else {
      const c = clauses[ce]
      const preW = wordWeight(text.slice(c.start, qe), lang)
      const totW = Math.max(0.01, wordWeight(c.text, lang))
      qEnd = ie.start + (preW / totW) * (ie.end - ie.start)
    }

    if (qEnd <= qStart + 0.05) continue
    quotes.push({
      start: Math.round(qStart * 100) / 100,
      end: Math.round(qEnd * 100) / 100,
      exact,
      tail,
      lead,
    })
  }

  return { quotes, sentences }
}

async function main() {
  const manifest = JSON.parse(readFileSync('public/audio/manifest.json', 'utf8')) as Record<string, { scene: number; file: string }[]>
  const out: Record<string, { scenes: SceneTiming[] }> = {}
  let quotes = 0
  let exactStarts = 0
  let tails = 0
  for (const lang of ['en', 'hi'] as Lang[]) {
    for (const story of stories) {
      for (const chapter of story.chapters) {
        const key = `${lang}/${chapter.id}`
        const clips = manifest[key]
        const scenes: SceneTiming[] = []
        for (let i = 0; i < chapter.scenes.length; i++) {
          // Locked seasons (Adam, Nuh) are not in the playback manifest yet,
          // but their clips follow the same <chapter>-<scene>.mp3 convention.
          const clip = clips?.find((c) => c.scene === i)
          const file = clip?.file ?? `${chapter.id}-${i}.mp3`
          const text = lang === 'hi' ? chapter.scenes[i].textHi ?? '' : chapter.scenes[i].text
          if (!text) {
            scenes.push({ quotes: [], sentences: [] })
            continue
          }
          const path = `public/audio/${lang}/${file}`
          if (!existsSync(path)) {
            console.warn(`missing ${path}`)
            scenes.push({ quotes: [], sentences: [] })
            continue
          }
          const { rms, peak, dur } = await decodeRms(path)
          const timing = alignScene(text, lang, rms, peak, dur)
          scenes.push(timing)
          quotes += timing.quotes.length
          exactStarts += timing.quotes.filter((q) => q.exact).length
          tails += timing.quotes.filter((q) => q.tail).length
        }
        out[key] = { scenes }
        console.log(`${key.padEnd(16)} scenes=${scenes.length} quotes=${scenes.reduce((n, s) => n + s.quotes.length, 0)}`)
      }
    }
  }
  writeFileSync('src/data/seasonTimings.json', JSON.stringify(out))
  console.log(`\nWrote src/data/seasonTimings.json: ${Object.keys(out).length} chapters, ${quotes} quotes (${exactStarts} exact starts, ${tails} tails)`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})

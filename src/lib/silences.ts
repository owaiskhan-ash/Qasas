/**
 * Quiet stretches in a narration clip, found from its samples.
 *
 * The text says where a spoken line is; the audio says where the voice
 * actually stops for breath. Lining the two up is what lets the player hold
 * a beat before a quoted line without ever cutting into a word.
 */

export type Silence = { from: number; to: number }

/**
 * Every run of 10 ms frames quieter than 3% of the loudest frame, lasting at
 * least `minSeconds`. Three percent is about 30 dB under the loudest frame:
 * low enough that a soft consonant is not mistaken for a pause, high enough
 * that the breath between two sentences is found.
 */
export function findSilences(samples: Float32Array, sampleRate: number, minSeconds = 0.08): Silence[] {
  const win = Math.max(1, Math.floor(sampleRate * 0.01))
  const frames = Math.floor(samples.length / win)
  if (frames < 2) return []
  const rms = new Float32Array(frames)
  let peak = 0
  for (let f = 0; f < frames; f++) {
    const o = f * win
    let e = 0
    for (let k = 0; k < win; k++) e += samples[o + k] * samples[o + k]
    const r = Math.sqrt(e / win)
    rms[f] = r
    if (r > peak) peak = r
  }
  if (!(peak > 0)) return []
  const floor = peak * 0.03
  const out: Silence[] = []
  let s = -1
  for (let f = 0; f <= frames; f++) {
    const quiet = f < frames && rms[f] < floor
    if (quiet && s < 0) s = f
    if (!quiet && s >= 0) {
      const from = s * 0.01
      const to = f * 0.01
      if (to - from >= minSeconds) out.push({ from, to })
      s = -1
    }
  }
  return out
}

/**
 * The moment speech resumes nearest to `t`: the end of the silence closest to
 * it, provided that end is within `reach` seconds. Null when there is none,
 * which means the estimate is not backed by a real pause and must not be used
 * to cut anything.
 */
export function silenceEndingNear(silences: Silence[], t: number, reach: number): number | null {
  let best: number | null = null
  let bestDist = reach
  for (const s of silences) {
    const d = Math.abs(s.to - t)
    if (d <= bestDist) {
      bestDist = d
      best = s.to
    }
  }
  return best
}

/**
 * The moment speech stops nearest to `t`: the start of the silence closest to
 * it, searched from `before` seconds earlier to `after` seconds later. The
 * window is asymmetric because the estimate runs late at the end of a line:
 * a quote is followed by a longer pause than the model expects.
 */
export function silenceStartingNear(silences: Silence[], t: number, before: number, after: number): number | null {
  let best: number | null = null
  let bestDist = Infinity
  for (const s of silences) {
    const d = s.from - t
    if (d < -before || d > after) continue
    if (Math.abs(d) < bestDist) {
      bestDist = Math.abs(d)
      best = s.from
    }
  }
  return best
}

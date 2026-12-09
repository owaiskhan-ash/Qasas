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
 *
 * The floor is 40 ms, which is short enough to be the gap a fast reader
 * leaves at a colon, and short enough to be the closure of a stop consonant.
 * Which of the two a gap is, is decided by where it sits (see lineUp).
 */
export function findSilences(samples: Float32Array, sampleRate: number, minSeconds = 0.04): Silence[] {
  const win = Math.max(1, Math.floor(sampleRate * 0.01))
  const frameSec = win / sampleRate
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
      const from = s * frameSec
      const to = f * frameSec
      if (to - from >= minSeconds) out.push({ from, to })
      s = -1
    }
  }
  return out
}

/**
 * The silence that ends nearest to `t`, provided its end is within `reach`
 * seconds and it lasts at least `minSeconds`. Null when there is none, which
 * means the estimate is not backed by a real pause and must not be used to
 * cut anything.
 */
export function silenceEndingNear(silences: Silence[], t: number, reach: number, minSeconds = 0): Silence | null {
  let best: Silence | null = null
  let bestDist = reach
  for (const s of silences) {
    if (s.to - s.from < minSeconds) continue
    const d = Math.abs(s.to - t)
    if (d <= bestDist) {
      bestDist = d
      best = s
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

/**
 * How long a line may be, in seconds, for a gap shorter than a clear pause to
 * be taken as the pause before it when the estimate has drifted.
 *
 * A gap of 40 to 80 ms is two things at once: the breath a fast reader leaves
 * at a colon, and the closure of a stop consonant. Inside a short line there
 * is room for only one of them, and the pause is the likelier one. Inside a
 * long line there are a dozen closures, and a beat held on one of them lands
 * in the middle of a sentence.
 */
const SHORT_LINE = 3.5

/**
 * Where a spoken line really is, given where the text estimates it.
 *
 * A clear pause (80 ms or more) at the estimated start is taken as it is, and
 * the end is the nearest silence that starts where the text says the line
 * ends. When there is no such pause, the lead-in was read at a different pace
 * than the model expects. The end of a line is easier to find, because a real
 * pause follows it, so each candidate end is tried and the start is looked for
 * by measuring back from it by the length the text gives the line. The end
 * that puts a pause where that length says the line began wins. The end
 * window is wider than the start window: the text estimate can drift by more
 * than a second at a quote boundary, while the paired start pause keeps the
 * candidate from landing on an unrelated breath.
 *
 * `start` is null when no pause backs it, and nothing may be cut there.
 * `lead` is how long before the line the beat may begin: the pause has to
 * start inside the silence, however short that silence is.
 * `tail` says a beat may be held after the line as well. That needs a clear
 * pause at the end, and it needs the pause to be far enough in to be the end
 * of the line rather than a breath inside it: the estimate counts the breath
 * that follows, so a line that really ended is at least three fifths of its
 * estimated length. A shorter one was cut at a comma.
 *
 * `end` is the lined-up end where `tail` is true. Where it is not, `end` is
 * the caller's own estimate: the pause that was found may be a breath inside
 * the line, and the hall is better left open too long than shut too early.
 */
export function lineUp(
  silences: Silence[],
  start: number,
  end: number,
): { start: number | null; end: number; tail: boolean; lead: number } {
  const length = end - start
  // The estimate can miss the end of a quote by over a second in either
  // direction. A paired start pause (or a long enough span) distinguishes the
  // real boundary from a breath inside the line.
  const ends = silences
    .filter((s) => s.to - s.from >= 0.08)
    .map((s) => s.from)
    .filter((from) => from >= end - 1.5 && from <= end + 0.6)
  const nearestEnd = ends.length ? ends.reduce((a, b) => (Math.abs(b - end) < Math.abs(a - end) ? b : a)) : end
  const leadOf = (s: Silence) => Math.max(0, Math.min(0.05, s.to - s.from - 0.02))
  const tailOf = (e: number, from: number) => ends.length > 0 && e - from >= 0.6 * length

  const direct = silenceEndingNear(silences, start, 0.6, 0.08)
  if (direct) {
    const tail = tailOf(nearestEnd, direct.to)
    return { start: direct.to, end: tail ? nearestEnd : end, tail, lead: leadOf(direct) }
  }

  const floor = length <= SHORT_LINE ? 0.04 : 0.08
  let best: { s: Silence; e: number; miss: number } | null = null
  for (const e of ends) {
    const s = silenceEndingNear(silences, e - length, 0.6, floor)
    if (!s) continue
    const miss = Math.abs(s.to - (e - length))
    if (!best || miss < best.miss) best = { s, e, miss }
  }
  if (best) {
    const tail = tailOf(best.e, best.s.to)
    return { start: best.s.to, end: tail ? best.e : end, tail, lead: leadOf(best.s) }
  }
  const tail = tailOf(nearestEnd, start)
  return { start: null, end: tail ? nearestEnd : end, tail, lead: 0 }
}

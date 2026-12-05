/**
 * Spoken lines inside a scene: where they are in the text, and roughly when
 * they are spoken.
 *
 * The script marks the words that someone in the story speaks, the Qur'anic
 * speech of God and of the angels, with double quotes. A scene can also list
 * Qur'anic wording it reads as plain narration (`recited` in stories.ts).
 * The reader sees the quotation marks; the audio engine uses the position of
 * both to hold a beat before the line and to give it a different acoustic
 * treatment (see sanctuaryReverb.ts).
 *
 * A clip carries no word timings, so the position in time is estimated from
 * the text, and then lined up with the real silences in the audio. If the
 * generator ever exports word timings, this is the one file to change.
 */

export type QuoteSpan = {
  /** Where the line starts, as a fraction of the scene's characters. */
  f0: number
  /** Where it ends, as a fraction of the scene's characters. */
  f1: number
}

/** Straight and curly double quotes, on one line, with at least one character inside. */
const QUOTED = /"[^"\n]+"|“[^”\n]+”/g

export function quoteSpans(text: string): QuoteSpan[] {
  const len = text.length
  if (!len) return []
  const out: QuoteSpan[] = []
  for (const m of text.matchAll(QUOTED)) {
    const start = m.index ?? 0
    out.push({ f0: start / len, f1: (start + m[0].length) / len })
  }
  return out
}

/**
 * Every line in a scene that is spoken, not narrated: the quoted speech, then
 * any Qur'anic wording the scene reads without quotation marks. A listed line
 * that is not in this language's text is simply not found.
 */
export function speechSpans(text: string, recited: string[] = []): QuoteSpan[] {
  const len = text.length
  if (!len) return []
  const out = quoteSpans(text)
  for (const line of recited) {
    if (!line) continue
    const at = text.indexOf(line)
    // A line already inside quotation marks is covered by the quote around it.
    if (at < 0 || out.some((s) => at >= s.f0 * len && at + line.length <= s.f1 * len)) continue
    out.push({ f0: at / len, f1: (at + line.length) / len })
  }
  return out.sort((a, b) => a.f0 - b.f0)
}

/**
 * How long a stretch of narration takes to say, in arbitrary units.
 *
 * A word costs a fixed amount plus a little for its length, so short words
 * are not treated as free, and a comma or a full stop costs the breath the
 * voice takes there. Counted over the first night's narration, this predicts
 * where a sentence ends about half a second better than counting characters.
 */
export function speechWeight(text: string): number {
  let w = 0
  for (const tok of text.split(/\s+/).filter(Boolean)) {
    const core = tok.replace(/[^A-Za-zÀ-ɏ؀-ۿ]/g, '')
    w += 1 + core.length / 2
    if (/[.!?]["”]?$/.test(tok)) w += 5
    else if (/[,;:\u2014]["”]?$/.test(tok)) w += 2
  }
  return w
}

/** Where a span falls in a clip of `duration` seconds, by the estimate alone. */
export function estimateSpan(text: string, span: QuoteSpan, duration: number): [number, number] {
  const total = speechWeight(text)
  if (!(total > 0) || !(duration > 0)) return [0, 0]
  const a = text.slice(0, Math.round(span.f0 * text.length))
  const b = text.slice(0, Math.round(span.f1 * text.length))
  return [(speechWeight(a) / total) * duration, (speechWeight(b) / total) * duration]
}

/**
 * Split a script into the sentences the reader highlights.
 *
 * A sentence that ends inside quotation marks has its closing quote after the
 * punctuation. Include an optional straight or curly closing quote in the
 * boundary so `.”` and `."` split just like a plain full stop.
 */
export function splitSentences(text: string): string[] {
  return text.split(/(?<=[.!?。؟][”"]?)\s+/).filter(Boolean)
}

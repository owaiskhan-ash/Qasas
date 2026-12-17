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
  const expanded = text.replace(/ﷺ/g, ' peace be upon him ')
  for (const tok of expanded.split(/\s+/).filter(Boolean)) {
    const core = tok.replace(/[^A-Za-zÀ-ɏ\u1E00-\u1EFF؀-ۿ]/g, '')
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
 * boundary so `.”` and `."` split just like a plain full stop, and also split
 * on paragraph breaks (`\n\n`) so a lead-in ending with `:` stays distinct
 * from the quoted paragraph that follows it.
 */
export function splitSentences(text: string): string[] {
  return text.split(/\n{2,}|(?<=[.!?。؟][”"]?)\s+/).map((s) => s.trim()).filter(Boolean)
}

export type IndexedSentence = { index: number; text: string }

export type SentenceRun = { text: string; quoted: boolean }

export type StyledSentence = {
  index: number
  text: string
  runs: SentenceRun[]
}

export type StyledParagraph = {
  sentences: StyledSentence[]
  /** True when the entire paragraph is a single quoted line of speech. */
  standaloneQuote: boolean
}

/**
 * Split a script into paragraphs of indexed sentences whose indices match
 * `splitSentences(text)` 1:1, preserving paragraph breaks in long single-scene scripts.
 */
export function splitParagraphs(text: string): IndexedSentence[][] {
  const paragraphs: IndexedSentence[][] = []
  let index = 0
  for (const rawPara of text.split(/\n{2,}/)) {
    const sentences: IndexedSentence[] = []
    for (const part of rawPara.split(/(?<=[.!?。؟][”"]?)\s+/)) {
      const trimmed = part.trim()
      if (!trimmed) continue
      sentences.push({ index: index++, text: trimmed })
    }
    if (sentences.length > 0) paragraphs.push(sentences)
  }
  return paragraphs
}

/**
 * Annotate each paragraph's sentences with quoted-speech runs (including
 * multi-sentence quotes) so the script can typeset spoken lines distinctly
 * in sync with the hall reverb.
 */
export function splitStyledParagraphs(text: string): StyledParagraph[] {
  return splitParagraphs(text).map((sentences) => {
    const joined = sentences.map((s) => s.text).join(' ')
    const ranges: [number, number][] = []
    for (const m of joined.matchAll(QUOTED)) {
      const start = m.index ?? 0
      ranges.push([start, start + m[0].length])
    }
    if (ranges.length === 0) {
      return {
        sentences: sentences.map((s) => ({ ...s, runs: [{ text: s.text, quoted: false }] })),
        standaloneQuote: false,
      }
    }
    const standaloneQuote = ranges.length === 1 && ranges[0][0] === 0 && ranges[0][1] === joined.length
    let offset = 0
    const styled: StyledSentence[] = sentences.map((s) => {
      const sStart = offset
      const sEnd = sStart + s.text.length
      offset = sEnd + 1
      const runs: SentenceRun[] = []
      let cursor = sStart
      for (const [qStart, qEnd] of ranges) {
        if (qEnd <= cursor) continue
        if (qStart >= sEnd) break
        const a = Math.max(cursor, qStart)
        const b = Math.min(sEnd, qEnd)
        if (a > cursor) runs.push({ text: joined.slice(cursor, a), quoted: false })
        if (b > a) runs.push({ text: joined.slice(a, b), quoted: true })
        cursor = b
      }
      if (cursor < sEnd) runs.push({ text: joined.slice(cursor, sEnd), quoted: false })
      return { ...s, runs }
    })
    return { sentences: styled, standaloneQuote }
  })
}

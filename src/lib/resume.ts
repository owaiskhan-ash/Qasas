import { speechWeight, splitSentences } from './quotes'

/** Use the same alignment and fallback weights as read-along captions. */
export function sentenceStart(text: string, time: number, duration: number, timings?: [number, number][]) {
  const sentences = splitSentences(text)
  let start = 0
  if (timings?.length && timings.length === sentences.length) {
    for (const [from, to] of timings) {
      if (from > time) break
      if (to > from) start = Math.max(0, from)
    }
    return start
  }
  const weights = sentences.map(speechWeight)
  const total = weights.reduce((n, w) => n + w, 0)
  if (!total) return Math.max(0, time - 5)
  for (const weight of weights) {
    const next = start + duration * weight / total
    if (next > time) break
    start = next
  }
  return start
}

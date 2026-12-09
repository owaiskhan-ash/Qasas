import rawTimings from './yusufInDepthTimings.json'
import type { Lang } from '../lib/lang'

export type QuoteTiming = {
  start: number
  end: number
  exact: boolean
  tail: boolean
  lead: number
}

export type TrackTiming = {
  /** [start, end] in clip seconds, aligned 1:1 with splitSentences(). */
  sentences: [number, number][]
  /** Spoken quote spans in clip seconds, aligned against real audio pauses. */
  quotes: QuoteTiming[]
}

const timings = rawTimings as unknown as Record<string, TrackTiming>

/** Precomputed audio-aligned timings for a single-scene long-form chapter. */
export function trackTiming(chapterId: string, lang: Lang): TrackTiming | undefined {
  return timings[`${lang}/${chapterId}`]
}

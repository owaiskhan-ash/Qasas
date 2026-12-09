import rawTimings from './seasonTimings.json'
import type { Lang } from '../lib/lang'

export type QuoteTiming = {
  start: number
  end: number
  exact: boolean
  tail: boolean
  lead: number
}

export type SceneTiming = {
  /** Spoken quote spans in clip seconds, aligned against real audio pauses. */
  quotes: QuoteTiming[]
  /** [start, end] in clip seconds, aligned 1:1 with splitSentences(). */
  sentences: [number, number][]
}

export type SeasonTiming = {
  /** One entry per scene, in chapter order. */
  scenes: SceneTiming[]
}

const timings = rawTimings as unknown as Record<string, SeasonTiming>

/**
 * Precomputed audio-aligned timings for a multi-scene season chapter.
 *
 * The runtime estimates a quote's position from the text and then lines it up
 * with the clip's silences one quote at a time, which is right most of the
 * time and wrong by seconds often enough to hear. These timings come from
 * aligning the whole clause sequence against the whole clip's speech bursts
 * (scripts/build-season-timings.ts), the same way Yusuf in Depth already does.
 */
export function sceneTiming(chapterId: string, lang: Lang): SeasonTiming | undefined {
  return timings[`${lang}/${chapterId}`]
}

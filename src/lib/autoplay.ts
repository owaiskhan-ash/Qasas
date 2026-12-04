/**
 * The breath between two nights.
 *
 * Moving to the next chapter of the same prophet keeps the short gap that
 * autoplay has always used. Crossing into another prophet gets a little more
 * room, so the new story does not begin on the heels of the last one.
 */
export const CHAPTER_GAP_MS = 2200
export const NEW_PROPHET_GAP_MS = 4000

export const autoplayGap = (currentStoryId: string, nextStoryId: string): number =>
  currentStoryId === nextStoryId ? CHAPTER_GAP_MS : NEW_PROPHET_GAP_MS
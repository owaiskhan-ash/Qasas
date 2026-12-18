import type { ChapterGap } from './prefs'

export const autoplayGap = (seconds: ChapterGap) => seconds * 1000

/** A missing voice or stuck platform synthesizer must not block autoplay. */
export async function announceTitle(title: string, signal: AbortSignal) {
  if (signal.aborted || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return
  await new Promise<void>(resolve => {
    const utterance = new SpeechSynthesisUtterance(title)
    utterance.lang = 'en'
    const finish = () => {
      signal.removeEventListener('abort', cancel)
      clearTimeout(timer)
      resolve()
    }
    const cancel = () => {
      finish()
      window.speechSynthesis.cancel()
    }
    const timer = setTimeout(cancel, 8000)
    signal.addEventListener('abort', cancel, {once:true})
    utterance.onend = utterance.onerror = finish
    try { window.speechSynthesis.speak(utterance) } catch { finish() }
  })
}

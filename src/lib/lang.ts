import { useSyncExternalStore } from 'react'

/** Narration language. Clips live at audio/<lang>/<chapter>-<n>.mp3 */
export type Lang = 'en' | 'ur'

const KEY = 'qasas.lang.v1'

let current: Lang = (() => {
  try {
    const v = localStorage.getItem(KEY)
    return v === 'ur' ? 'ur' : 'en'
  } catch {
    return 'en'
  }
})()

const listeners = new Set<() => void>()

export const langStore = {
  get: () => current,
  set(l: Lang) {
    if (l === current) return
    current = l
    try {
      localStorage.setItem(KEY, l)
    } catch {
      /* ignore */
    }
    listeners.forEach((f) => f())
  },
  subscribe(f: () => void) {
    listeners.add(f)
    return () => listeners.delete(f)
  },
}

export function useLang() {
  const lang = useSyncExternalStore(langStore.subscribe, langStore.get, langStore.get)
  return { lang, setLang: (l: Lang) => langStore.set(l) }
}

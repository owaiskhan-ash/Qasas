import { useSyncExternalStore } from 'react'

/** Narration language. Clips live at audio/<lang>/<chapter>-<n>.mp3 */
export type Lang = 'en' | 'ur' | 'hi'

const KEY = 'qasas.lang.v1'
export const LANGS: Lang[] = ['en', 'hi', 'ur']

function load(): Lang {
  try {
    const saved = localStorage.getItem(KEY)
    return saved === 'ur' || saved === 'hi' ? saved : 'en'
  } catch {
    return 'en'
  }
}

export function nextLang(lang: Lang): Lang {
  const idx = LANGS.indexOf(lang)
  return LANGS[(idx + 1) % LANGS.length]
}

let current: Lang = load()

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

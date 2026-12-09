import { useSyncExternalStore } from 'react'
import { pushStatePatch } from './dbSync'

/** Narration language. Clips live at audio/<lang>/<chapter>-<n>.mp3 */
export type Lang = 'en' | 'hi'

const KEY = 'qasas.lang.v1'
export const LANGS: Lang[] = ['en', 'hi']

function load(): Lang {
  try {
    const saved = localStorage.getItem(KEY)
    return saved === 'hi' ? saved : 'en'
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
  set(l: Lang, sync = true) {
    if (l === current) return
    current = l
    try {
      localStorage.setItem(KEY, l)
    } catch {
      /* ignore */
    }
    if (sync) pushStatePatch({ lang: l })
    listeners.forEach((f) => f())
  },
  hydrateFromServer(serverLang: unknown) {
    if (serverLang === 'en' || serverLang === 'hi') {
      try {
        if (!localStorage.getItem(KEY)) {
          this.set(serverLang, false)
        }
      } catch {
        this.set(serverLang, false)
      }
    }
  },
  subscribe(f: () => void) {
    listeners.add(f)
    return () => listeners.delete(f)
  },
}

export function useLang() {
  const lang = useSyncExternalStore(langStore.subscribe, langStore.get, () => 'en' as const)
  return { lang, setLang: (l: Lang) => langStore.set(l) }
}

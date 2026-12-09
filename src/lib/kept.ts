import { useSyncExternalStore } from 'react'
import { verseText } from '../data/verses'
import { deleteStateTarget, pushStatePatch } from './dbSync'

/**
 * Verses the reader has kept.
 *
 * Stored by reference alone; the text itself is looked up from the verse table,
 * so a kept verse can never drift out of sync with what is actually in the app.
 */

export type Kept = {
  loc: string
  /** Chapter the reader was in when they kept it, so we can send them back. */
  chapterId: string
  at: number
}

const KEY = 'qasas.kept.v1'

function load(): Kept[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as Kept[]
    if (!Array.isArray(parsed)) return []
    // Drop anything the verse table no longer has, and anything malformed.
    return parsed.filter((k) => k && typeof k.loc === 'string' && !!verseText(k.loc))
  } catch {
    return []
  }
}

let kept: Kept[] = load()
const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((l) => l())
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(kept))
  } catch {
    /* ignore */
  }
}

export const keptStore = {
  get: () => kept,
  subscribe(l: () => void) {
    listeners.add(l)
    return () => listeners.delete(l)
  },
  has(loc: string) {
    return kept.some((k) => k.loc === loc)
  },
  clear() {
    kept = []
    save()
    deleteStateTarget('kept')
    emit()
  },
  /** Returns the new state: true if it is now kept. */
  toggle(loc: string, chapterId: string) {
    const isKept = kept.some((k) => k.loc === loc)
    kept = isKept ? kept.filter((k) => k.loc !== loc) : [{ loc, chapterId, at: Date.now() }, ...kept]
    save()
    pushStatePatch({ kept })
    emit()
    return !isKept
  },
  hydrateFromServer(serverKept: Kept[]) {
    if (!Array.isArray(serverKept)) return
    const valid = serverKept.filter((k) => k && typeof k.loc === 'string' && !!verseText(k.loc))
    if (valid.length === 0 && kept.length > 0) {
      pushStatePatch({ kept })
      return
    }
    if (valid.length > 0) {
      const mergedMap = new Map<string, Kept>()
      for (const item of [...kept, ...valid]) {
        const prev = mergedMap.get(item.loc)
        if (!prev || item.at > prev.at) mergedMap.set(item.loc, item)
      }
      kept = Array.from(mergedMap.values()).sort((a, b) => b.at - a.at)
      save()
      emit()
    }
  },
}

export function useKept() {
  return useSyncExternalStore(keptStore.subscribe, keptStore.get, keptStore.get)
}

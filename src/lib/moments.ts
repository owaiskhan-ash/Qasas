import { useSyncExternalStore } from 'react'
import { chapterById } from '../data/longChapters'
import { pushStatePatch } from './dbSync'

/** A remembered scene, rather than a copy of the story text. */
export type Moment = { chapterId: string; scene: number; at: number }

const KEY = 'qasas.moments.v1'

function load(): Moment[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? '[]') as Moment[]
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (m) =>
        m &&
        typeof m.chapterId === 'string' &&
        !!chapterById(m.chapterId) &&
        Number.isInteger(m.scene) &&
        m.scene >= 0 &&
        m.scene < chapterById(m.chapterId)!.scenes.length &&
        typeof m.at === 'number',
    )
  } catch {
    return []
  }
}

let moments = load()
const listeners = new Set<() => void>()

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(moments))
  } catch {
    /* storage may be unavailable; playback still works */
  }
}

function emit() {
  listeners.forEach((listener) => listener())
}

export const momentsStore = {
  get: () => moments,
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
  has(chapterId: string, scene: number) {
    return moments.some((m) => m.chapterId === chapterId && m.scene === scene)
  },
  toggle(chapterId: string, scene: number) {
    const exists = this.has(chapterId, scene)
    moments = exists
      ? moments.filter((m) => m.chapterId !== chapterId || m.scene !== scene)
      : [{ chapterId, scene, at: Date.now() }, ...moments]
    save()
    pushStatePatch({ moments })
    emit()
    return !exists
  },
  remove(chapterId: string, scene: number) {
    moments = moments.filter((m) => m.chapterId !== chapterId || m.scene !== scene)
    save()
    pushStatePatch({ moments })
    emit()
  },
  hydrateFromServer(serverMoments: Moment[]) {
    if (!Array.isArray(serverMoments)) return
    const valid = serverMoments.filter(
      (m) =>
        m &&
        typeof m.chapterId === 'string' &&
        !!chapterById(m.chapterId) &&
        Number.isInteger(m.scene) &&
        m.scene >= 0 &&
        m.scene < chapterById(m.chapterId)!.scenes.length &&
        typeof m.at === 'number',
    )
    if (valid.length === 0 && moments.length > 0) {
      pushStatePatch({ moments })
      return
    }
    if (valid.length > 0) {
      const mergedMap = new Map<string, Moment>()
      for (const item of [...moments, ...valid]) {
        const key = `${item.chapterId}:${item.scene}`
        const prev = mergedMap.get(key)
        if (!prev || item.at > prev.at) mergedMap.set(key, item)
      }
      moments = Array.from(mergedMap.values()).sort((a, b) => b.at - a.at)
      save()
      emit()
    }
  },
}

export function useMoments() {
  return useSyncExternalStore(momentsStore.subscribe, momentsStore.get, momentsStore.get)
}

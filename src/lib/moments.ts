import { useSyncExternalStore } from 'react'
import { chapterById } from '../data/longChapters'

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
    emit()
    return !exists
  },
  remove(chapterId: string, scene: number) {
    moments = moments.filter((m) => m.chapterId !== chapterId || m.scene !== scene)
    save()
    emit()
  },
}

export function useMoments() {
  return useSyncExternalStore(momentsStore.subscribe, momentsStore.get, momentsStore.get)
}

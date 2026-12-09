import { useSyncExternalStore } from 'react'
import { chapterById } from '../data/longChapters'
import { deleteStateTarget, pushStatePatch } from './dbSync'

const KEY = 'qasas.queue.v1'

function load(): string[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? '[]') as unknown
    if (!Array.isArray(parsed)) return []
    return [...new Set(parsed.filter((id): id is string => typeof id === 'string' && !!chapterById(id)))]
  } catch {
    return []
  }
}

let queue = load()
const listeners = new Set<() => void>()

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(queue))
  } catch {
    /* storage may be unavailable; the current session still works */
  }
}

function emit() {
  listeners.forEach((listener) => listener())
}

function replace(next: string[], sync = true) {
  if (queue.length === next.length && queue.every((id, i) => id === next[i])) return
  queue = next
  save()
  if (sync) {
    if (next.length === 0) deleteStateTarget('queue')
    else pushStatePatch({ queue: next })
  }
  emit()
}

export const queueStore = {
  get: () => queue,
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
  has(id: string) {
    return queue.includes(id)
  },
  add(id: string) {
    if (!chapterById(id) || queue.includes(id)) return false
    replace([...queue, id])
    return true
  },
  remove(id: string) {
    replace(queue.filter((queued) => queued !== id))
  },
  /** Remove a queued chapter when it is started or played next. */
  take(id: string) {
    if (!queue.includes(id)) return
    replace(queue.filter((queued) => queued !== id))
  },
  clear() {
    replace([])
  },
  hydrateFromServer(serverQueue: string[]) {
    if (!Array.isArray(serverQueue)) return
    const valid = [...new Set(serverQueue.filter((id): id is string => typeof id === 'string' && !!chapterById(id)))]
    if (valid.length === 0 && queue.length > 0) {
      pushStatePatch({ queue })
      return
    }
    if (valid.length > 0 && queue.length === 0) {
      replace(valid, false)
    }
  },
}

export function useQueue() {
  return useSyncExternalStore(queueStore.subscribe, queueStore.get, queueStore.get)
}

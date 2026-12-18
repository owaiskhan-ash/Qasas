/**
 * Offline store and look-ahead downloader.
 *
 * Playback used to stream every scene straight from the network, so each scene
 * change was a fresh request: on a poor connection the narration stalled at the
 * seam between two scenes, and a request that failed stopped the night.
 *
 * This module keeps the audio and the paintings on the device instead.
 *
 *   - the engine asks for a clip's URL and gets a blob: URL when the clip is
 *     already here, so a scene change is a memory read rather than a download
 *   - the night being read, and the ones after it, are fetched in the
 *     background, so the next one starts without a gap
 *   - everything is kept in Cache Storage, so it survives a restart and plays
 *     with no signal at all
 *
 * On an insecure origin (a dev server reached over plain http on a LAN) Cache
 * Storage does not exist. The same code then keeps clips in memory, which is
 * enough for the look-ahead to work for the length of the session.
 */

import { useSyncExternalStore } from 'react'
import { chapterById, chapterNarrationLanguage, playableChapters, asset, nextChapter, nextQueuedChapter, stories } from '../data/stories'
import { decodeOpening } from './opening'
import { langStore, type Lang } from './lang'
import { queueStore } from './queue'
import { prefsStore } from './prefs'

type ManifestClip = { file: string; scene: number | string; duration: number }
type Manifest = Record<string, ManifestClip[]>

const clipPath = (clip: ManifestClip, lang: Lang) => `audio/${lang}/${clip.file}`

export type ChapterDownload = {
  /** Files this night needs to play with no signal, in the current language. */
  total: number
  done: number
  /** `failed` means a file could not be fetched: the night still streams. */
  state: 'idle' | 'saving' | 'ready' | 'partial' | 'failed'
}

export type DownloadsSnapshot = {
  /** False until the clip manifest has been read: nothing can be planned before it. */
  ready: boolean
  chapters: Record<string, ChapterDownload>
  /** Files being fetched right now. */
  active: number
  /** Files waiting for a free slot. */
  queued: number
  files: number
  bytes: number
}

type Job = { path: string; priority: number; seq: number }
type Running = {
  /** Settles when the first attempt has finished, whichever way it went. */
  first: Promise<void>
}

const CACHE = 'qasas-media-v1'
const INDEX_KEY = 'qasas.downloads.v1'
/** Files fetched at once. Enough to stay ahead of a night, not enough to choke a phone. */
const CONCURRENCY = 3
/** A clip that is needed right now may go past that, rather than wait its turn. */
const URGENT_EXTRA = 2
const ATTEMPTS = 3
const RETRY_MS = 1500
const FETCH_TIMEOUT_MS = 45_000
/**
 * How long playback waits for the clip it is about to play to finish
 * downloading before streaming it instead. Waiting avoids fetching the same
 * file twice; the cap keeps a slow connection from holding the voice back.
 */
const WAIT_MS = 1500
/** How many nights after the current one are kept on the device. */
const LOOKAHEAD = 2

const listeners = new Set<() => void>()
let snap: DownloadsSnapshot = { ready: false, chapters: {}, active: 0, queued: 0, files: 0, bytes: 0 }

let manifest: Manifest = {}
let manifestReady = false
let focused: { chapterId: string; lang: Lang; startScene: number } | null = null
/** Seasons whose nights were asked for, by opening their page. */
const wantedStories = new Set<string>()
/** Nights asked for one at a time, by pressing their download control. */
const manual = new Set<string>()

const cached = new Set<string>()
const sizes = new Map<string, number>()
const memory = new Map<string, Blob>()
const objectUrls = new Map<string, string>()
/** Paths the audio element is reading right now. Never revoked from under it. */
const pinned = new Set<string>()
const failed = new Set<string>()
const inflight = new Map<string, Running>()
const queued = new Set<string>()
let queue: Job[] = []
let seq = 0
let active = 0
/** Bumped by clear(), so a fetch that was already in flight cannot refill the store. */
let generation = 0
let cachePromise: Promise<Cache | null> | null = null
let indexLoaded = false
let indexPromise: Promise<void> | null = null

/* ── small helpers ── */

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T | undefined> {
  return new Promise((resolve) => {
    let settled = false
    const timer = setTimeout(() => {
      if (settled) return
      settled = true
      resolve(undefined)
    }, ms)
    p.then(
      (v) => {
        if (settled) return
        settled = true
        clearTimeout(timer)
        resolve(v)
      },
      () => {
        if (settled) return
        settled = true
        clearTimeout(timer)
        resolve(undefined)
      },
    )
  })
}

function mimeFor(path: string) {
  if (path.endsWith('.mp3')) return 'audio/mpeg'
  if (path.endsWith('.png')) return 'image/png'
  if (path.endsWith('.webp')) return 'image/webp'
  if (path.endsWith('.jpg') || path.endsWith('.jpeg')) return 'image/jpeg'
  if (path.endsWith('.json')) return 'application/json'
  return 'application/octet-stream'
}

function offline() {
  try {
    return typeof navigator !== 'undefined' && navigator.onLine === false
  } catch {
    return false
  }
}

function isCellular() {
  try {
    const connection = (navigator as Navigator & { connection?: { type?: string } }).connection
    return connection?.type === 'cellular'
  } catch {
    return false
  }
}

/** Urgent work is a clip that is about to be played, so it ignores the Wi-Fi rule. */
function allowed(urgent: boolean) {
  if (offline()) return false
  if (!urgent && prefsStore.get().wifiOnly && isCellular()) return false
  return true
}

/* ── storage ── */

function openCache(): Promise<Cache | null> {
  if (!cachePromise) {
    cachePromise = (async () => {
      try {
        if (typeof caches === 'undefined') return null
        return await caches.open(CACHE)
      } catch {
        return null
      }
    })()
  }
  return cachePromise
}

/** An absolute cache key back to the path the app asks for. */
function relative(url: string) {
  try {
    let base = new URL(document.baseURI).pathname
    if (!base.endsWith('/')) base = base.slice(0, base.lastIndexOf('/') + 1)
    const path = new URL(url).pathname
    return path.startsWith(base) ? path.slice(base.length) : path.replace(/^\//, '')
  } catch {
    return ''
  }
}

function saveIndex() {
  try {
    const out: Record<string, number> = {}
    sizes.forEach((n, path) => {
      out[path] = n
    })
    localStorage.setItem(INDEX_KEY, JSON.stringify(out))
  } catch {
    /* storage unavailable: the bytes figure simply stays at zero */
  }
}

/**
 * Learn what is already on the device.
 *
 * Nothing is planned, and no file is fetched, until this has answered: a
 * store that does not yet know what it holds would download files that are
 * already here, which on a cold start meant re-fetching the first few clips
 * of a night that had been saved.
 *
 * Only ever adds to the in-memory set, so a file that lands while this is
 * reading cannot be forgotten. The browser may have evicted entries since the
 * index was written, which is why the cache's own keys are the authority.
 */
function loadIndex(): Promise<void> {
  if (!indexPromise) indexPromise = readIndex()
  return indexPromise
}

/**
 * The paintings a device keeps can outlive the ones the app ships.
 *
 * A painting is stored for good, so a reader who opened the app while other
 * artwork was in fashion would keep seeing it, whatever the server serves
 * now. When the art changes, this version changes with it: every stored
 * painting is let go of once, and the current ones are fetched again. Clips
 * are left alone — they are large, and they have not changed.
 */
const ART_VERSION = 2
const ART_KEY = 'qasas.art.v1'

async function refreshArt(cache: Cache) {
  let seen = 0
  try {
    seen = Number(localStorage.getItem(ART_KEY) ?? 0)
  } catch {
    seen = 0
  }
  if (seen === ART_VERSION) return
  try {
    for (const req of await cache.keys()) {
      const path = relative(req.url)
      if (path && isImage(path)) await cache.delete(req)
    }
    localStorage.setItem(ART_KEY, String(ART_VERSION))
  } catch {
    /* storage unavailable: the paintings are simply refreshed again next time */
  }
}

async function readIndex() {
  let saved: Record<string, number> = {}
  try {
    saved = JSON.parse(localStorage.getItem(INDEX_KEY) ?? '{}') as Record<string, number>
  } catch {
    saved = {}
  }
  const cache = await openCache()
  if (cache) {
    await refreshArt(cache)
    try {
      const keys = await cache.keys()
      for (const req of keys) {
        const path = relative(req.url)
        if (!path) continue
        cached.add(path)
        // A file that landed while this was reading already knows its size.
        if (!sizes.has(path)) sizes.set(path, saved[path] ?? 0)
      }
    } catch {
      /* an unreadable cache behaves like an empty one */
    }
  }
  saveIndex()
  indexLoaded = true
  rebuild()
  replan()
}

async function store(path: string, blob: Blob, gen: number) {
  if (gen !== generation) return
  const cache = await openCache()
  let kept = false
  if (cache) {
    try {
      await cache.put(path, new Response(blob, { headers: { 'Content-Type': blob.type || mimeFor(path) } }))
      kept = true
    } catch {
      /* quota, or a private window: memory still carries the session */
    }
  }
  if (gen !== generation) return
  if (!kept) memory.set(path, blob)
  cached.add(path)
  sizes.set(path, blob.size)
  failed.delete(path)
  saveIndex()
  // A painting that has just arrived for a night in play is shown from the
  // device straight away.
  if (path === openingClip || (keepPaths.has(path) && isImage(path))) warm(path)
}

async function readBlob(path: string): Promise<Blob | null> {
  const mem = memory.get(path)
  if (mem) return mem
  const cache = await openCache()
  if (!cache) return null
  try {
    const res = await cache.match(path)
    if (!res) return null
    return await res.blob()
  } catch {
    return null
  }
}

async function objectUrlFor(path: string): Promise<string | null> {
  const existing = objectUrls.get(path)
  if (existing) return existing
  try {
    if (typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') return null
    const blob = await readBlob(path)
    if (!blob) return null
    const existingUrl = objectUrls.get(path)
    if (existingUrl) return existingUrl
    const url = URL.createObjectURL(blob)
    objectUrls.set(path, url)
    // Tell anything waiting for this URL, an <img> included.
    rebuild()
    return url
  } catch {
    return null
  }
}

function revoke(path: string) {
  const url = objectUrls.get(path)
  if (!url) return
  try {
    URL.revokeObjectURL(url)
  } catch {
    /* already gone */
  }
  objectUrls.delete(path)
  prepared.delete(path)
}

/** Prepare a file's blob URL ahead of time, so reading it is instant. */
function warm(path: string) {
  if (!cached.has(path)) return
  if (path === openingClip && decodeAllowed) void prepareOpening(path)
  else if (!objectUrls.has(path)) void objectUrlFor(path)
}

const isImage = (path: string) => /\.(png|jpe?g|webp)$/.test(path)

/** The blob URL of a painting that is on the device, if one is ready. */
function imageUrl(image: string): string | null {
  return objectUrls.get(asset(image)) ?? null
}

/** Free the blob URLs of nights that are no longer in play. */
function prune(keep: Set<string>) {
  let changed = false
  for (const path of Array.from(objectUrls.keys())) {
    if (keep.has(path) || pinned.has(path)) continue
    revoke(path)
    changed = true
  }
  // Anything showing a painting that was let go falls back to the network.
  if (changed) rebuild()
}

/**
 * Paths whose blob URLs are worth holding in memory: the nights in play, and
 * the thumbnail of every night of a season that has been opened.
 */
let keepPaths = new Set<string>()
let openingClip: string | undefined
let decodeAllowed = false
const prepared = new Set<string>()
const preparing = new Set<string>()

async function prepareOpening(path: string) {
  if (preparing.has(path) || prepared.has(path) || pinned.has(path)) return
  preparing.add(path)
  try {
    const url = await objectUrlFor(path)
    if (!url || path !== openingClip || typeof OfflineAudioContext === 'undefined') return
    const wav = await decodeOpening(url)
    if (path !== openingClip || pinned.has(path) || objectUrls.get(path) !== url) return
    objectUrls.set(path, URL.createObjectURL(wav))
    prepared.add(path)
    URL.revokeObjectURL(url)
  } catch {
    // The original compressed clip remains immediately playable.
  } finally {
    preparing.delete(path)
  }
}

function firstImage(chapterId: string) {
  const chapter = playableChapters.find((c) => c.id === chapterId)
  const image = chapter?.scenes[0]?.image
  return image ? asset(image) : null
}

/** The painting at the top of a season's page. */
function storyCover(storyId: string) {
  const cover = stories.find((s) => s.id === storyId)?.cover
  return cover ? asset(cover) : null
}

/** The paintings a season's page shows: its header, and one per night. */
function storyPaintings(storyId: string) {
  const out: string[] = []
  const cover = storyCover(storyId)
  if (cover) out.push(cover)
  for (const c of playableChapters) {
    if (c.storyId !== storyId) continue
    const p = firstImage(c.id)
    if (p) out.push(p)
  }
  return out
}

/**
 * Hold the given paths, let go of the rest, and turn the paintings among them
 * into blob URLs so they can be shown with no signal.
 */
function hold(keep: Set<string>) {
  keepPaths = keep
  prune(keep)
  for (const path of keep) if (isImage(path)) warm(path)
}

/* ── what a night needs ── */

/** The narration track a night will actually use: Hinglish falls back to English. */
function trackFor(chapterId: string, lang: Lang): Lang {
  const selected = chapterNarrationLanguage(chapterById(chapterId), lang)
  if (selected === 'en') return 'en'
  const list = manifest[`${selected}/${chapterId}`]
  return list?.some((c) => !!c.file && (c.duration ?? 0) > 0) ? selected : 'en'
}

function audioPaths(chapterId: string, lang: Lang): string[] {
  const track = trackFor(chapterId, lang)
  return (manifest[`${track}/${chapterId}`] ?? [])
    .filter((c) => !!c.file && (c.duration ?? 0) > 0)
    .map((c) => clipPath(c, track))
}

function imagePaths(chapterId: string): string[] {
  const chapter = playableChapters.find((c) => c.id === chapterId)
  if (!chapter) return []
  return Array.from(new Set(chapter.scenes.map((s) => `assets/scenes/${s.image}`)))
}

function pathsFor(chapterId: string, lang: Lang): string[] {
  return [...audioPaths(chapterId, lang), ...imagePaths(chapterId)]
}

/** The nights that will play after this one, in the order autoplay takes them. */
function nightsAfter(chapterId: string, count: number) {
  const out: string[] = []
  let c = nextChapter(chapterId)
  for (let i = 0; i < count && c; i++) {
    out.push(c.id)
    c = nextChapter(c.id)
  }
  return out
}

/* ── snapshot ── */

function statusFor(chapterId: string, lang: Lang, pending: Set<string>): ChapterDownload {
  if (!manifestReady) return { total: 0, done: 0, state: 'idle' }
  const paths = pathsFor(chapterId, lang)
  let done = 0
  let busy = false
  for (const p of paths) {
    if (cached.has(p)) done++
    else if (pending.has(p)) busy = true
  }
  const total = paths.length
  let broke = false
  for (const p of paths) if (failed.has(p)) broke = true
  const state =
    total > 0 && done >= total ? 'ready' : busy ? 'saving' : broke ? 'failed' : done > 0 ? 'partial' : 'idle'
  return { total, done, state }
}

function rebuild() {
  const pending = new Set<string>(queued)
  inflight.forEach((_, path) => pending.add(path))
  const lang = langStore.get()
  const chapters: Record<string, ChapterDownload> = {}
  for (const c of playableChapters) chapters[c.id] = statusFor(c.id, lang, pending)
  let bytes = 0
  sizes.forEach((n) => {
    bytes += n
  })
  snap = { ready: manifestReady, chapters, active: inflight.size, queued: queue.length, files: cached.size, bytes }
  listeners.forEach((l) => l())
}

/* ── the queue ── */

function enqueue(path: string, priority: number) {
  if (cached.has(path) || inflight.has(path)) return
  const existing = queue.find((j) => j.path === path)
  if (existing) {
    // The same file asked for again, more urgently: let it move up the queue.
    existing.priority = Math.min(existing.priority, priority)
    return
  }
  queue.push({ path, priority, seq: seq++ })
  queued.add(path)
}

function enqueueChapter(chapterId: string, lang: Lang, priority: number, startScene = 0) {
  const track = trackFor(chapterId, lang)
  const clips = (manifest[`${track}/${chapterId}`] ?? []).filter((c) => !!c.file && (c.duration ?? 0) > 0)
  // The scene being read, and the ones after it, come first: they are the
  // files the night cannot do without.
  const ahead = (scene: number) => (scene >= startScene ? 0 : 1)
  const ordered = [...clips].sort(
    (a, b) => ahead(Number(a.scene)) - ahead(Number(b.scene)) || Number(a.scene) - Number(b.scene),
  )
  for (const c of ordered) enqueue(clipPath(c, track), priority * 10)
  // Paintings follow the voice: a night without a picture still reads.
  for (const img of imagePaths(chapterId)) enqueue(img, priority * 10 + 1)
}

async function fetchAndStore(path: string, gen: number) {
  const ctrl = typeof AbortController === 'function' ? new AbortController() : null
  const timer = ctrl ? setTimeout(() => ctrl.abort(), FETCH_TIMEOUT_MS) : null
  try {
    const res = await fetch(path, ctrl ? { signal: ctrl.signal } : undefined)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const blob = await res.blob()
    if (!blob.size) throw new Error('empty response')
    await store(path, blob, gen)
  } finally {
    if (timer !== null) clearTimeout(timer)
  }
}

function run(job: Job): Running {
  const gen = generation
  let settle: () => void = () => {}
  const first = new Promise<void>((resolve) => {
    settle = resolve
  })
  void (async () => {
    active++
    try {
      for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
        try {
          await fetchAndStore(job.path, gen)
          return
        } catch {
          if (gen !== generation) return
          if (attempt === ATTEMPTS - 1) {
            failed.add(job.path)
            return
          }
          await wait(RETRY_MS * (attempt + 1))
        } finally {
          // Playback may be waiting on this: tell it the first try is over so
          // it can stream the file instead of waiting for the retries.
          settle()
        }
      }
    } finally {
      active--
      inflight.delete(job.path)
      rebuild()
      pump()
    }
  })()
  return { first }
}

function pump() {
  let changed = false
  while (queue.length) {
    let best = 0
    for (let i = 1; i < queue.length; i++) {
      const a = queue[i]
      const b = queue[best]
      if (a.priority < b.priority || (a.priority === b.priority && a.seq < b.seq)) best = i
    }
    const job = queue[best]
    if (cached.has(job.path) || inflight.has(job.path)) {
      queue.splice(best, 1)
      queued.delete(job.path)
      changed = true
      continue
    }
    const urgent = job.priority === 0
    if (active >= CONCURRENCY && !(urgent && active < CONCURRENCY + URGENT_EXTRA)) break
    if (!allowed(urgent)) break
    queue.splice(best, 1)
    queued.delete(job.path)
    changed = true
    inflight.set(job.path, run(job))
  }
  if (changed) rebuild()
}

/** Make sure a file is on its way, and hand back the job that is fetching it. */
function ensure(path: string, priority: number): Running | null {
  const running = inflight.get(path)
  if (running) return running
  if (cached.has(path)) return null
  if (!allowed(priority === 0)) return null
  enqueue(path, priority)
  pump()
  return inflight.get(path) ?? null
}

/**
 * Rebuild the queue from what is wanted now.
 *
 * Pending work is dropped and re-added rather than patched, so turning a
 * preference off, or moving to another night, takes effect at once. Anything
 * already in flight is left to finish.
 */
function replan() {
  queue = []
  queued.clear()
  // Until the clip manifest and the list of what is already here have both
  // been read, there is nothing sensible to plan.
  if (!manifestReady || !indexLoaded) return
  const auto = prefsStore.get().autoDownload
  const lang = langStore.get()
  const seen = new Set<string>()
  const want = (chapterId: string, trackLang: Lang, priority: number, startScene = 0) => {
    const key = `${trackLang}/${chapterId}`
    if (seen.has(key)) return
    seen.add(key)
    enqueueChapter(chapterId, trackLang, priority, startScene)
  }

  const focus = focused
  const previousOpening = openingClip
  openingClip = undefined
  if (focus) {
    // The night being read is always kept, so its own scene changes are instant.
    want(focus.chapterId, focus.lang, 0, focus.startScene)
    const current = chapterById(focus.chapterId)
    const upNext = current && (nextQueuedChapter(current, queueStore.get()) ?? nextChapter(current.id))
    if (upNext && prefsStore.get().autoplay) {
      // Promote the opening clip ahead of background downloads. If automatic
      // downloads are off, only prepare audio already saved on the device.
      const track = trackFor(upNext.id, lang)
      const first = manifest[`${track}/${upNext.id}`]?.find(c => !!c.file && c.duration > 0)
      openingClip = first && clipPath(first,track)
      // Bound transient PCM memory on phones. Long single-clip chapters
      // still get an immediately usable compressed blob URL.
      decodeAllowed = !!first && first.duration <= 90
      if (openingClip) {
        warm(openingClip)
        if (auto) enqueue(openingClip, 1)
      }
      if (auto) want(upNext.id, lang, 1)
    }
    if (auto) nightsAfter(focus.chapterId, LOOKAHEAD).forEach((id, i) => want(id, focus.lang, i + 1))
  }
  if (previousOpening && previousOpening !== openingClip) {
    // Taking a queued chapter triggers replan before React mounts its player.
    // Keep its opening available through that handoff, then release stale URLs.
    setTimeout(() => {
      if (previousOpening === openingClip || pinned.has(previousOpening)) return
      if (focused && audioPaths(focused.chapterId, focused.lang).includes(previousOpening)) return
      revoke(previousOpening)
    }, 2000)
  }
  for (const id of manual) want(id, lang, 1)
  if (auto) {
    for (const storyId of wantedStories) {
      for (const c of playableChapters) if (c.storyId === storyId) want(c.id, lang, 2)
      // The header of the season's page, which no night counts among its own.
      const cover = storyCover(storyId)
      if (cover) enqueue(cover, 21)
    }
  }
  pump()
}

/* ── public API ── */

function forget(path: string) {
  cached.delete(path)
  sizes.delete(path)
  failed.delete(path)
  memory.delete(path)
  // Revoked even when pinned: forget() is only called for a file that could
  // not be read back, so the element must not be handed the same bytes again.
  revoke(path)
  void openCache().then((cache) => {
    try {
      void cache?.delete(path)
    } catch {
      /* nothing to delete */
    }
  })
  saveIndex()
  rebuild()
}

export const downloads = {
  subscribe: (l: () => void) => {
    listeners.add(l)
    return () => listeners.delete(l)
  },
  getSnapshot: () => snap,

  /**
   * The clip manifest, handed over by the audio engine that already loads it.
   *
   * Resolves once the store knows what is already on the device and has
   * planned from it.
   */
  useManifest(m: Manifest): Promise<void> {
    manifest = m
    manifestReady = Object.keys(m).length > 0
    // Reading what is already on the device is what triggers the first plan.
    return loadIndex()
  },

  /**
   * The night the engine has open. Its files, and those of the nights that
   * follow it, are kept on the device; anything else is let go.
   */
  focus(chapterId: string, lang: Lang, startScene = 0, keepPath: string | null = null) {
    focused = { chapterId, lang, startScene }
    const keep = new Set<string>(pathsFor(chapterId, lang))
    for (const id of nightsAfter(chapterId, LOOKAHEAD)) pathsFor(id, lang).forEach((p) => keep.add(p))
    if (keepPath) keep.add(keepPath)
    for (const id of wantedStories) storyPaintings(id).forEach((p) => keep.add(p))
    hold(keep)
    replan()
  },

  /** Every night of a season, asked for by opening that season's page. */
  planStory(storyId: string) {
    wantedStories.add(storyId)
    // The page shows a header painting and one per night, so those are held.
    const keep = new Set(keepPaths)
    storyPaintings(storyId).forEach((p) => keep.add(p))
    hold(keep)
    replan()
  },

  /** One night, asked for by hand. A previous failure gets another go. */
  requestChapter(chapterId: string) {
    manual.add(chapterId)
    for (const p of pathsFor(chapterId, langStore.get())) failed.delete(p)
    replan()
  },

  /**
   * The URL the audio element should play for a file.
   *
   * A clip already on the device is returned from memory. A clip that is still
   * arriving is waited for, briefly: playing it from the store means it is
   * fetched once, and the next scene change has nothing left to download. Past
   * the wait, or if the first try fails, the plain path is returned so the
   * element can stream it and playback is never held up by the store.
   */
  async urlFor(path: string): Promise<string> {
    // A cold start must not fetch what is already here.
    if (!indexLoaded) await loadIndex()
    const ready = objectUrls.get(path)
    if (ready) return ready
    if (cached.has(path)) {
      const url = await objectUrlFor(path)
      if (url) return url
      // The browser evicted it, or it will not read back. Fetch it again.
      forget(path)
    }
    const job = ensure(path, 0)
    if (job) await withTimeout(job.first, WAIT_MS)
    if (cached.has(path)) {
      const url = await objectUrlFor(path)
      if (url) return url
    }
    return path
  },

  /**
   * The clip's blob URL if it is already in memory, without waiting for
   * anything. Lets the engine point the element at a stored clip in the same
   * tick the reader tapped, rather than a promise later.
   */
  readyUrl(path: string): string | null {
    return objectUrls.get(path) ?? null
  },

  /** Prepare a clip's blob URL ahead of time, so the scene change is instant. */
  warm,

  /** The blob URL of a painting that is on the device, if one is ready. */
  imageUrl,

  /** The element is reading this file: do not revoke its blob URL. */
  pin(path: string | null) {
    if (path) pinned.add(path)
  },

  unpin(path: string | null) {
    if (path) pinned.delete(path)
  },

  /** Drop a file that turned out to be unreadable, so it is fetched afresh. */
  forget,

  /** Seconds of narration a night runs, from the manifest. */
  durationFor(chapterId: string, lang: Lang = langStore.get()): number {
    const track = trackFor(chapterId, lang)
    return (manifest[`${track}/${chapterId}`] ?? []).reduce((n, c) => n + (c.duration ?? 0), 0)
  },

  /** Empty the store. The clip being played is left alone until it finishes. */
  async clear() {
    generation++
    queue = []
    queued.clear()
    manual.clear()
    wantedStories.clear()
    failed.clear()
    keepPaths = new Set()
    for (const path of Array.from(objectUrls.keys())) {
      if (!pinned.has(path)) revoke(path)
    }
    cached.clear()
    sizes.clear()
    memory.clear()
    try {
      if (typeof caches !== 'undefined') await caches.delete(CACHE)
    } catch {
      /* nothing to delete */
    }
    cachePromise = null
    saveIndex()
    rebuild()
  },
}

export function useDownloads() {
  return useSyncExternalStore(downloads.subscribe, downloads.getSnapshot, downloads.getSnapshot)
}

/**
 * The URL to put in an <img> for a scene painting.
 *
 * A painting that has been saved is shown from the device, so the player
 * keeps its pictures with no signal. Anything else is left to the network,
 * exactly as before.
 */
export function useImageUrl(image: string | undefined): string | undefined {
  useDownloads()
  if (!image) return undefined
  return imageUrl(image) ?? asset(image)
}

/** The same, for a whole night's paintings at once. */
export function useImageUrls(images: string[]): string[] {
  useDownloads()
  return images.map((image) => imageUrl(image) ?? asset(image))
}

/* ── reacting to the world ── */

queueStore.subscribe(replan)
let downloadPrefs = prefsStore.get()
prefsStore.subscribe(() => {
  const before = downloadPrefs
  downloadPrefs = prefsStore.get()
  if (before.autoDownload !== downloadPrefs.autoDownload || before.wifiOnly !== downloadPrefs.wifiOnly ||
      before.autoplay !== downloadPrefs.autoplay) replan()
})
langStore.subscribe(() => {
  rebuild()
  replan()
})

if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  // The queue stops while there is no signal and picks up where it left off.
  // Anything that failed while there was no signal gets another go.
  window.addEventListener('online', () => replan())
  window.addEventListener('offline', () => rebuild())
  try {
    const connection = (navigator as Navigator & { connection?: EventTarget }).connection
    connection?.addEventListener?.('change', () => pump())
  } catch {
    /* not every browser reports the network type */
  }
}

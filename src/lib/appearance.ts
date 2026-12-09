import { useSyncExternalStore } from 'react'

/**
 * Appearance: the paper day (light) or the original night (dark).
 *
 * Light is the papercut UI and its layered-paper illustrations. Dark puts
 * back the cinematic night the app shipped with, including its paintings, so
 * a reader who prefers the dark can have it exactly as it was.
 */
export type Appearance = 'light' | 'dark'

const KEY = 'qasas.appearance.v1'

function read(): Appearance {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'dark' || saved === 'light') return saved
  } catch {
    /* storage unavailable: paper day */
  }
  return 'light'
}

let appearance: Appearance = read()
const listeners = new Set<() => void>()

function apply() {
  const root = document.documentElement
  root.dataset.theme = appearance
  root.style.colorScheme = appearance
}

function write() {
  try {
    localStorage.setItem(KEY, appearance)
  } catch {
    /* ignore */
  }
}

apply()

/** Switch the whole app between the paper day and the night. */
export function setAppearance(next: Appearance) {
  if (next === appearance) return
  appearance = next
  write()
  apply()
  listeners.forEach((listener) => listener())
}

export function toggleAppearance() {
  setAppearance(appearance === 'light' ? 'dark' : 'light')
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useAppearance(): Appearance {
  return useSyncExternalStore(subscribe, () => appearance, () => appearance)
}

/**
 * The images that belong to an appearance.
 *
 * Covers exist twice: the paper day has its own layered-paper covers, the
 * night keeps the paintings it shipped with. Anything the paper day does not
 * paint (the scene illustrations inside a chapter) is shared, because those
 * are the story itself rather than the room it is told in.
 */
/** The paintings the night shipped with, kept beside their paper counterparts. */
const NIGHT_COVERS: Record<string, string> = {
  'cover-yusuf.png': 'assets/scenes/dark/cover-yusuf.png',
  'cover-hud.png': 'assets/scenes/dark/cover-hud.png',
  'cover-maryam.png': 'assets/scenes/dark/cover-maryam.png',
}

export function coverFor(cover: string | undefined, appearance: Appearance): string | undefined {
  if (!cover) return undefined
  const name = cover.slice(cover.lastIndexOf('/') + 1)
  if (appearance === 'dark') return NIGHT_COVERS[name] ?? cover
  if (name === 'well.png') return 'assets/ui/cover-in-depth.png'
  return cover
}

/** Home hero art: the paper well by day, the chapter's own scene by night. */
export function heroArtFor(storyId: string, scene: string | undefined, appearance: Appearance): string | undefined {
  if (appearance === 'dark') return scene
  if (storyId === 'yusuf') return 'assets/ui/hero-well.png'
  if (storyId === 'maryam') return 'assets/scenes/cover-maryam.png'
  if (storyId === 'hud') return 'assets/scenes/cover-hud.png'
  return scene
}

/** The small picture on the "For tonight" card. */
export function tonightArtFor(scene: string | undefined, appearance: Appearance): string | undefined {
  return appearance === 'dark' ? scene : 'assets/ui/tonight.png'
}

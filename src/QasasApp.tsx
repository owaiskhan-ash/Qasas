'use client'

import { flushSync } from 'react-dom'
import { press, tick } from './lib/haptics'
import './app/dock.css'
import './app/motion.css'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { chapterById, nextChapter, nextQueuedChapter, readyStories, type ChapterRef } from './data/stories'
import type { LibraryCategoryId } from './data/libraryCategories'
import { Home } from './screens/Home'
import { CategoryDetail, CategoriesHome } from './screens/Categories'
import { StoryDetail } from './screens/Library'
import { Saved } from './screens/Saved'
import { Search } from './screens/Search'
import { Settings } from './screens/Settings'
import { Player } from './components/Player'
import { MiniPlayer } from './components/MiniPlayer'
import { DockIcon } from './components/DockIcon'
import { SettingsIcon, BackIcon } from './components/Icons'
import { playback, usePlayback, hydrateProgressFromServer } from './lib/store'
import { useLang, nextLang, langStore } from './lib/lang'
import { keptStore } from './lib/kept'
import { prefsStore } from './lib/prefs'
import { sleepStore } from './lib/sleep'
import { momentsStore } from './lib/moments'
import { queueStore } from './lib/queue'
import { announceTitle, autoplayGap } from './lib/autoplay'
import { audio } from './lib/audioEngine'
import { consumeLaunchChapter } from './lib/nativeBridge'

type Tab = 'home' | 'categories' | 'saved' | 'search'
type OriginTab = 'home' | 'categories'
type PageRoute =
  | { name: 'tabs'; tab: Tab }
  | { name: 'category'; id: LibraryCategoryId }
  | { name: 'story'; id: string; originTab?: OriginTab }
  | { name: 'settings' }
type Route = PageRoute | { name: 'player'; chapterId: string; sceneIndex?: number; autoPlay?: boolean }
type HistoryEntry = { qasas?: number; route?: Route; page?: PageRoute; scroll?: number }
const homeRoute: PageRoute = { name: 'tabs', tab: 'home' }

// Only animate paired artwork. Play requests still run in the original tap.
function expandArtwork(update: () => void) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    update()
    return
  }
  document.startViewTransition(() => flushSync(update))
}

export default function App() {
  const [route, setRoute] = useState<Route>(homeRoute)
  // Keep the browsing screen mounted beneath the player. Filtering and scroll
  // position should survive listening, rather than sending the reader to the top.
  const [page, setPage] = useState<PageRoute>(homeRoute)
  const currentRoute = useRef<Route>(homeRoute)
  const currentPage = useRef<PageRoute>(homeRoute)
  const depth = useRef(0)
  const content = useRef<HTMLDivElement>(null)
  const pendingScroll = useRef<number | null>(null)
  const historyReady = useRef(false)
  const { chapterId } = usePlayback()
  const miniStart = useRef<string | null>(null)
  const { lang, setLang } = useLang()
  const onPoster = page.name === 'story' || (page.name === 'category' && page.id === 'iblis')
  const onPlayerScreen = route.name === 'player'
  const activeChapter = chapterId ? chapterById(chapterId) : undefined
  const playerChapter = route.name === 'player' ? chapterById(route.chapterId) : undefined
  const activeTab = page.name === 'tabs'
    ? page.tab
    : page.name === 'settings'
      ? null
      : page.name === 'category'
        ? 'categories'
        : page.originTab ?? 'home'

  const applyRoute = useCallback((next: Route, background?: PageRoute, scroll?: number) => {
    if (next.name === 'player') miniStart.current = null
    currentRoute.current = next
    setRoute(next)
    const nextPage = next.name === 'player' ? background : next
    if (nextPage) {
      currentPage.current = nextPage
      setPage(nextPage)
    }
    if (typeof scroll === 'number') pendingScroll.current = scroll
  }, [])

  const navigate = useCallback((next: Route) => {
    const oldScroll = content.current?.scrollTop ?? 0
    window.history.replaceState({
      ...window.history.state,
      qasas: depth.current,
      route: currentRoute.current,
      page: currentPage.current,
      scroll: oldScroll,
    }, '')
    depth.current += 1
    const background = next.name === 'player' ? currentPage.current : next
    const scroll = next.name === 'player' ? oldScroll : 0
    window.history.pushState({ ...window.history.state, qasas: depth.current, route: next, page: background, scroll }, '')
    const apply = () => applyRoute(next, background, scroll)
    if (next.name === 'story' && currentRoute.current.name === 'tabs' && currentRoute.current.tab === 'home') {
      expandArtwork(apply)
    } else apply()
  }, [applyRoute])

  const goTab = useCallback((tab: Tab) => {
    const current = currentRoute.current
    if (current.name === 'tabs' && current.tab === tab) {
      content.current?.scrollTo({ top: 0 })
      return
    }
    navigate({ name: 'tabs', tab })
  }, [navigate])

  const back = useCallback(() => {
    if (depth.current > 0) window.history.back()
    else navigate(homeRoute)
  }, [navigate])

  const openChapter = useCallback((chapter: ChapterRef, sceneIndex?: number) => {
    press()
    playback.set({ chapterId: chapter.id })
    queueStore.take(chapter.id)
    const next: Route = { name: 'player', chapterId: chapter.id, sceneIndex, autoPlay: true }
    if (currentRoute.current.name === 'player') {
      window.history.replaceState({ ...window.history.state, route: next }, '')
      applyRoute(next)
    } else navigate(next)
  }, [navigate, applyRoute])

  // A single completion handler survives minimising and expanding the player.
  // Only a real end event can advance, never a pause or a seek near the end.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    audio.onChapterEnd = id => {
      clearTimeout(timer)
      const chapter = chapterById(id)
      const sleep = sleepStore.get()
      if (!chapter || !prefsStore.get().autoplay || sleep.mode.kind === 'night') return
      const upNext = nextQueuedChapter(chapter, queueStore.get()) ?? nextChapter(id)
      if (!upNext) return
      const signal = audio.beginBridge()
      const targetNow = () => {
        const now = audio.getSnapshot()
        const mode = sleepStore.get().mode
        if (signal.aborted || now.chapterId !== id || now.playing || now.progress < .999 ||
            playback.get().chapterId !== id || !prefsStore.get().autoplay || mode.kind === 'night' ||
            (mode.kind === 'minutes' && Date.now() >= mode.endsAt) ||
            (sleep.mode.kind === 'minutes' && Date.now() >= sleep.mode.endsAt)) return
        return nextQueuedChapter(chapter, queueStore.get()) ?? nextChapter(id)
      }
      timer = setTimeout(async () => {
        const candidate = targetNow()
        if (!candidate) { if (!signal.aborted) audio.cancelBridge(); return }
        if (prefsStore.get().announce) await announceTitle(candidate.title, signal)
        const target = targetNow()
        if (!target) { if (!signal.aborted) audio.cancelBridge(); return }
        if (currentRoute.current.name === 'player') openChapter(target, 0)
        else {
          queueStore.take(target.id)
          miniStart.current = target.id
          playback.set({ chapterId: target.id })
        }
      }, autoplayGap(prefsStore.get().chapterGap))
    }
    return () => {
      audio.cancelBridge()
      audio.onChapterEnd = undefined
      clearTimeout(timer)
    }
  }, [openChapter])

  useEffect(() => {
    if (pendingScroll.current !== null && content.current) {
      content.current.scrollTop = pendingScroll.current
      pendingScroll.current = null
    }
  }, [route, page])

  useEffect(() => {
    if (!historyReady.current) {
      historyReady.current = true
      window.history.replaceState({ ...window.history.state, qasas: 0, route: homeRoute, page: homeRoute, scroll: 0 }, '')
    }
    const onPop = (event: PopStateEvent) => {
      const entry = event.state as HistoryEntry | null
      depth.current = entry?.qasas ?? 0
      applyRoute(entry?.route ?? homeRoute, entry?.page, entry?.scroll ?? 0)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [applyRoute])

  useEffect(() => {
    const controller = new AbortController()
    let cancelled = false
    sleepStore.hydrate()
    void audio.prepare().catch(() => {})
    void fetch('/api/qasas/state', { signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => {
        if (cancelled || !data?.ok) return
        if (data.progress) hydrateProgressFromServer(data.progress)
        if (data.kept) keptStore.hydrateFromServer(data.kept)
        if (data.moments) momentsStore.hydrateFromServer(data.moments)
        if (data.queue) queueStore.hydrateFromServer(data.queue)
        if (data.lang) langStore.hydrateFromServer(data.lang)
        if (data.prefs) prefsStore.hydrateFromServer(data.prefs)
      })
      .catch(() => { /* Offline: keep local reader state. */ })
    void consumeLaunchChapter().then((id) => {
      const chapter = id ? chapterById(id) : undefined
      if (!cancelled && chapter) openChapter(chapter)
    })
    const onWidgetOpen = (event: Event) => {
      const id = (event as CustomEvent<{ chapterId?: string }>).detail?.chapterId
      const chapter = id ? chapterById(id) : undefined
      if (chapter) openChapter(chapter)
    }
    window.addEventListener('qasasOpenChapter', onWidgetOpen)
    return () => {
      cancelled = true
      controller.abort()
      window.removeEventListener('qasasOpenChapter', onWidgetOpen)
    }
  }, [openChapter])

  const showPlayerChapters = () => {
    if (!playerChapter) return
    const id = playerChapter.storyId
    const originTab: OriginTab = page.name === 'tabs'
      ? page.tab === 'categories' ? 'categories' : 'home'
      : page.name === 'category'
        ? 'categories'
        : page.name === 'settings' ? 'home' : page.originTab ?? 'home'
    if (id === 'iblis') {
      navigate({ name: 'category', id: 'iblis' })
    } else if (readyStories.some((story) => story.id === id)) {
      navigate({ name: 'story', id, originTab })
    } else {
      navigate({ name: 'tabs', tab: 'categories' })
    }
  }

  return (
    <div className="app-surround">
      <div className="app-shell grain q-plate">
        {!onPlayerScreen && <header className="app-header q-bar-top">
          {page.name === 'settings' || onPoster ? <button type="button" className="app-icon-button q-chip" aria-label="Back" onClick={back}><BackIcon size={18} /></button> : <button type="button" className="app-brand" onClick={() => goTab('home')} aria-label="Qasas home"><img className="brand-mark" src="assets/qasas-noir.png" width="38" height="38" alt="" /><span>QASAS</span><span lang="ar" dir="rtl">قصص</span></button>}
          <div className="app-header__actions">
            <button type="button" className="language-button q-chip" onClick={() => { tick(); setLang(nextLang(lang)) }} aria-label={`Narration: ${lang === 'en' ? 'English' : 'Hinglish'}. Switch language`}>{lang === 'en' ? 'EN' : 'HI'}</button>
            <button type="button" className="app-icon-button" aria-label="Settings" onClick={() => { if (page.name !== 'settings') navigate({ name: 'settings' }) }}><SettingsIcon size={19} /></button>
          </div>
        </header>}

        <div ref={content} className="app-content" inert={onPlayerScreen} aria-hidden={onPlayerScreen} style={{ visibility: onPlayerScreen ? 'hidden' : 'visible' }}>
          {page.name === 'tabs' && page.tab === 'home' && <Home onOpenChapter={openChapter} onOpenStory={(id) => navigate({ name: 'story', id, originTab: 'home' })} onBrowseCategories={() => goTab('categories')} />}
          {page.name === 'tabs' && page.tab === 'categories' && <CategoriesHome onOpenCategory={(id) => navigate({ name: 'category', id })} />}
          {page.name === 'tabs' && page.tab === 'saved' && <Saved onOpen={openChapter} onBrowse={() => goTab('categories')} />}
          {page.name === 'tabs' && page.tab === 'search' && <Search onOpenChapter={openChapter} />}
          {page.name === 'category' && <CategoryDetail categoryId={page.id} onBack={back} onOpenStory={(id) => navigate({ name: 'story', id, originTab: 'categories' })} onOpenChapter={openChapter} />}
          {page.name === 'story' && <StoryDetail storyId={page.id} onBack={back} onOpenChapter={openChapter} />}
          {page.name === 'settings' && <Settings onClose={back} />}
        </div>

        {!onPlayerScreen && <footer className="dock">
          {activeChapter && <MiniPlayer key={activeChapter.id} chapter={activeChapter} continuePlaying={miniStart.current === activeChapter.id}
            onOpen={() => expandArtwork(() => navigate({ name: 'player', chapterId: activeChapter.id, autoPlay: false }))} />}

          <nav className="app-nav" aria-label="Main navigation" data-tab={activeTab}>
            <NavButton label="Home" active={activeTab === 'home'} onClick={() => goTab('home')} />
            <NavButton label="Categories" active={activeTab === 'categories'} onClick={() => goTab('categories')} />
            <NavButton label="Saved" active={activeTab === 'saved'} onClick={() => goTab('saved')} />
            <NavButton label="Search" active={activeTab === 'search'} onClick={() => goTab('search')} />
          </nav>
        </footer>}

        {route.name === 'player' && playerChapter && <Player key={playerChapter.id} chapter={playerChapter} initialScene={route.sceneIndex} autoPlayOnOpen={route.autoPlay} onClose={back} onShowChapters={showPlayerChapters} onOpenChapter={(id) => { const chapter = chapterById(id); if (chapter) openChapter(chapter, 0) }} />}
      </div>
    </div>
  )
}

function NavButton({ label, active, onClick }: {
  label: 'Home' | 'Categories' | 'Saved' | 'Search'
  active: boolean
  onClick: () => void
}) {
  const glyph = useRef<HTMLSpanElement>(null)
  const previous = useRef<number | undefined>(undefined)
  // Move the glyph from its last painted position without interpolating layout.
  useLayoutEffect(() => {
    const node = glyph.current
    if (!node) return
    const x = node.parentElement!.offsetLeft + node.offsetLeft
    const last = previous.current
    previous.current = x
    if (last === undefined || x === last || !node.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const current = new DOMMatrixReadOnly(getComputedStyle(node).transform === 'none' ? undefined : getComputedStyle(node).transform)
    node.getAnimations().forEach(animation => animation.cancel())
    node.animate([{transform: 'translateX(' + (last + current.m41 - x) + 'px)'}, {transform:'translateX(0)'}],
      {duration: 540, easing: 'cubic-bezier(.19,1.24,.32,1)'})
  })
  return <button type="button" className="nav-button" aria-label={label}
    aria-current={active ? 'page' : undefined} onClick={() => { tick(); onClick() }}>
    <span ref={glyph} className="nav-button__icon"><DockIcon name={label} /></span>
    <span className="dock-label" aria-hidden="true">{label}</span>
  </button>
}

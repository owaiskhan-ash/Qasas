'use client'

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { readyStories, type ChapterRef } from './data/stories'
import { chapterById } from './data/longChapters'
import { Home } from './screens/Home'
import { ChapterBrowser, StoryDetail } from './screens/Library'
import { LongerVersionDetail } from './screens/LongerVersion'
import { Saved } from './screens/Saved'
import { Search } from './screens/Search'
import { Settings } from './screens/Settings'
import { Player } from './components/Player'
import { MiniPlayer } from './components/MiniPlayer'
import {
  HomeIcon, GridIcon, BookmarkIcon, SearchIcon, SettingsIcon, BackIcon,
  HomeSolidIcon, GridSolidIcon, BookmarkSolidIcon, SearchSolidIcon, GearSolidIcon, SunIcon, MoonIcon,
} from './components/Icons'
import { toggleAppearance, useAppearance } from './lib/appearance'
import { playback, usePlayback, hydrateProgressFromServer } from './lib/store'
import { useLang, nextLang, langStore } from './lib/lang'
import { keptStore } from './lib/kept'
import { prefsStore } from './lib/prefs'
import { sleepStore } from './lib/sleep'
import { momentsStore } from './lib/moments'
import { queueStore } from './lib/queue'
import { audio } from './lib/audioEngine'
import { consumeLaunchChapter } from './lib/nativeBridge'

type Tab = 'home' | 'chapters' | 'saved' | 'search'
type PageRoute = { name: 'tabs'; tab: Tab } | { name: 'story'; id: string } | { name: 'longer'; id: string } | { name: 'settings' }
type Route = PageRoute | { name: 'player'; chapterId: string; sceneIndex?: number; autoPlay?: boolean }
type HistoryEntry = { qasas?: number; route?: Route; page?: PageRoute; scroll?: number }
const homeRoute: PageRoute = { name: 'tabs', tab: 'home' }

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
  const { lang, setLang } = useLang()
  const onPlayerScreen = route.name === 'player'
  const activeChapter = chapterId ? chapterById(chapterId) : undefined
  const playerChapter = route.name === 'player' ? chapterById(route.chapterId) : undefined
  const activeTab = page.name === 'tabs' ? page.tab : page.name === 'settings' ? null : 'home'

  const applyRoute = useCallback((next: Route, background?: PageRoute, scroll?: number) => {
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
    applyRoute(next, background, scroll)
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
    playback.set({ chapterId: chapter.id })
    queueStore.take(chapter.id)
    const next: Route = { name: 'player', chapterId: chapter.id, sceneIndex, autoPlay: true }
    if (currentRoute.current.name === 'player') {
      window.history.replaceState({ ...window.history.state, route: next }, '')
      applyRoute(next)
    } else navigate(next)
  }, [navigate, applyRoute])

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

  const appearance = useAppearance()
  const paper = appearance === 'light'
  const navIcon = (paperIcon: ReactNode, nightIcon: ReactNode) => (paper ? paperIcon : nightIcon)

  const showPlayerChapters = () => {
    if (!playerChapter) return
    const id = playerChapter.storyId
    navigate(readyStories.some((story) => story.id === id) ? { name: 'story', id } : { name: 'longer', id })
  }

  return (
    <div className="app-surround">
      <div className="app-shell grain q-plate">
        {!onPlayerScreen && <header className="app-header q-bar-top">
          {page.name === 'settings' ? <button type="button" className="app-icon-button q-chip" aria-label="Back" onClick={back}><BackIcon size={18} /></button> : <button type="button" className="app-brand" onClick={() => goTab('home')} aria-label="Qasas home"><span>QASAS</span><span lang="ar" dir="rtl">قصص</span></button>}
          <div className="app-header__actions">
            <button type="button" className="language-button q-chip" onClick={() => setLang(nextLang(lang))} aria-label={`Narration: ${lang === 'en' ? 'English' : 'Hinglish'}. Switch language`}>{lang === 'en' ? 'EN' : 'HI'}</button>
            <button type="button" className="app-icon-button appearance-button" onClick={toggleAppearance} aria-label={paper ? 'Switch to the dark appearance' : 'Switch to the light appearance'} title={paper ? 'Dark appearance' : 'Light appearance'}>
              {paper ? <MoonIcon size={17} /> : <SunIcon size={17} />}
            </button>
            <button type="button" className="app-icon-button" aria-label="Settings" onClick={() => { if (page.name !== 'settings') navigate({ name: 'settings' }) }}>{paper ? <GearSolidIcon size={19} /> : <SettingsIcon size={19} />}</button>
          </div>
        </header>}

        <div ref={content} className="app-content" inert={onPlayerScreen} aria-hidden={onPlayerScreen} style={{ visibility: onPlayerScreen ? 'hidden' : 'visible' }}>
          {page.name === 'tabs' && page.tab === 'home' && <Home onOpenChapter={openChapter} onOpenStory={(id) => navigate({ name: 'story', id })} onOpenLongerVersion={(id) => navigate({ name: 'longer', id })} onBrowseChapters={() => goTab('chapters')} />}
          {page.name === 'tabs' && page.tab === 'chapters' && <ChapterBrowser onOpenChapter={openChapter} />}
          {page.name === 'tabs' && page.tab === 'saved' && <Saved onOpen={openChapter} onBrowse={() => goTab('chapters')} />}
          {page.name === 'tabs' && page.tab === 'search' && <Search onOpenChapter={openChapter} />}
          {page.name === 'story' && <StoryDetail storyId={page.id} onBack={back} onOpenChapter={openChapter} />}
          {page.name === 'longer' && <LongerVersionDetail versionId={page.id} onBack={back} onOpenChapter={openChapter} />}
          {page.name === 'settings' && <Settings onClose={back} />}
        </div>

        {!onPlayerScreen && activeChapter && <MiniPlayer chapter={activeChapter} withTabBar onOpen={() => navigate({ name: 'player', chapterId: activeChapter.id, autoPlay: false })} />}

        {!onPlayerScreen && <nav className="app-nav q-bar-bottom" aria-label="Main navigation">
          <NavButton icon={navIcon(<HomeSolidIcon size={21} />, <HomeIcon size={21} strokeWidth={1.6} />)} label="Home" active={activeTab === 'home'} onClick={() => goTab('home')} />
          <NavButton icon={navIcon(<GridSolidIcon size={21} />, <GridIcon size={21} strokeWidth={1.6} />)} label="Chapters" active={activeTab === 'chapters'} onClick={() => goTab('chapters')} />
          <NavButton icon={navIcon(<BookmarkSolidIcon size={21} />, <BookmarkIcon size={21} strokeWidth={1.6} />)} label="Saved" active={activeTab === 'saved'} onClick={() => goTab('saved')} />
          <NavButton icon={navIcon(<SearchSolidIcon size={21} />, <SearchIcon size={21} strokeWidth={1.6} />)} label="Search" active={activeTab === 'search'} onClick={() => goTab('search')} />
        </nav>}

        {route.name === 'player' && playerChapter && <Player key={playerChapter.id} chapter={playerChapter} initialScene={route.sceneIndex} autoPlayOnOpen={route.autoPlay} onClose={back} onShowChapters={showPlayerChapters} onOpenChapter={(id) => { const chapter = chapterById(id); if (chapter) openChapter(chapter, 0) }} />}
      </div>
    </div>
  )
}

function NavButton({ icon, label, active, onClick }: { icon: ReactNode; label: string; active: boolean; onClick: () => void }) {
  return <button type="button" className="nav-button q-press" aria-current={active ? 'page' : undefined} onClick={onClick}><span className="nav-button__icon">{icon}</span><span>{label}</span></button>
}

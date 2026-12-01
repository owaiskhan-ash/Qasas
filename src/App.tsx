import { useCallback, useEffect, useState } from 'react'
import { chapterById, nextChapter, asset, asset as img, type ChapterRef } from './data/stories'
import { Home } from './screens/Home'
import { Categories, StoryDetail } from './screens/Library'
import { Player } from './components/Player'
import { MiniPlayer } from './components/MiniPlayer'
import { font, t } from './lib/theme'
import { HomeIcon, GridIcon, BookmarkIcon, SearchIcon, BackIcon } from './components/Icons'
import { playback, usePlayback, loadProgress, saveProgress } from './lib/store'

type Tab = 'home' | 'categories' | 'saved'

type Route =
  | { name: 'tabs'; tab: Tab }
  | { name: 'story'; id: string }
  | { name: 'search' }
  | { name: 'player'; chapterId: string }

export default function App() {
  const [route, setRoute] = useState<Route>({ name: 'tabs', tab: 'home' })
  const [history, setHistory] = useState<Route[]>([])
  const { chapterId, playing } = usePlayback()

  const push = useCallback((r: Route) => {
    setHistory((h) => [...h, route])
    setRoute(r)
  }, [route])

  const back = useCallback(() => {
    setHistory((h) => {
      if (!h.length) {
        setRoute({ name: 'tabs', tab: 'home' })
        return h
      }
      setRoute(h[h.length - 1])
      return h.slice(0, -1)
    })
  }, [])

  const openChapter = useCallback(
    (c: ChapterRef) => {
      saveProgress(c.id, 0)
      playback.set({ chapterId: c.id })
      push({ name: 'player', chapterId: c.id })
    },
    [push],
  )

  const activeChapter = chapterId ? chapterById(chapterId) : undefined
  const onPlayerScreen = route.name === 'player'

  // Android hardware back button support.
  useEffect(() => {
    const onPop = (e: PopStateEvent) => {
      e.preventDefault()
      back()
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [back])

  // Persist a "finished" marker once the last scene is reached.
  useEffect(() => {
    if (!activeChapter) return
    const p = loadProgress()[activeChapter.id]
    if (p?.scene >= activeChapter.scenes.length - 1) saveProgress(activeChapter.id, activeChapter.scenes.length - 1, true)
  }, [activeChapter])

  return (
    <div style={{ position: 'fixed', inset: 0, display: 'flex', justifyContent: 'center', background: '#EDE4D6' }}>
      <GlobalStyle />
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: 480,
          height: '100%',
          background: t.cream,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 0 60px rgba(44,36,64,0.16)',
        }}
      >
        {/* ── scroll area ── */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            scrollbarWidth: 'none',
            opacity: onPlayerScreen ? 0 : 1,
            pointerEvents: onPlayerScreen ? 'none' : 'auto',
            transition: 'opacity 220ms ease',
          }}
        >
          <div style={{ paddingTop: 'max(env(safe-area-inset-top), 30px)' }} />

          {route.name === 'tabs' && route.tab === 'home' && (
            <Home
              onOpenStory={(id) => push({ name: 'story', id })}
              onOpenChapter={openChapter}
              onOpenCategories={() => setRoute({ name: 'tabs', tab: 'categories' })}
              onSearch={() => push({ name: 'search' })}
            />
          )}

          {route.name === 'tabs' && route.tab === 'categories' && (
            <Categories onOpenStory={(id) => push({ name: 'story', id })} />
          )}

          {route.name === 'tabs' && route.tab === 'saved' && <Saved onOpen={openChapter} onOpenChapter={openChapter} />}

          {route.name === 'story' && (
            <StoryDetail storyId={route.id} onBack={back} onOpenChapter={openChapter} />
          )}

          {route.name === 'search' && <Search onBack={back} onOpenChapter={openChapter} />}
        </div>

        {/* ── mini player ── */}
        {!onPlayerScreen && activeChapter && (
          <MiniPlayer chapter={activeChapter} onOpen={() => setRoute({ name: 'player', chapterId: activeChapter.id })} playing={playing} />
        )}

        {/* ── tab bar ── */}
        {route.name === 'tabs' && (
          <div
            style={{
              flex: '0 0 auto',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-around',
              padding: '10px 14px calc(14px + env(safe-area-inset-bottom))',
              background: 'rgba(255,247,236,0.94)',
              backdropFilter: 'blur(14px)',
              borderTop: `1px solid ${t.sandDeep}80`,
            }}
          >
            <TabBtn icon={<HomeIcon size={22} />} label="Home" active={route.tab === 'home'} onClick={() => setRoute({ name: 'tabs', tab: 'home' })} />
            <TabBtn icon={<GridIcon size={22} />} label="Categories" active={route.tab === 'categories'} onClick={() => setRoute({ name: 'tabs', tab: 'categories' })} />
            <TabBtn icon={<BookmarkIcon size={22} />} label="Saved" active={route.tab === 'saved'} onClick={() => setRoute({ name: 'tabs', tab: 'saved' })} />
          </div>
        )}

        {/* ── full player ── */}
        {onPlayerScreen && chapterId && chapterById(chapterId) && (
          <Player
            chapter={chapterById(chapterId)!}
            onClose={back}
            onOpenChapter={(id) => {
              const c = chapterById(id)
              if (c) {
                saveProgress(c.id, 0)
                playback.set({ chapterId: c.id })
                setRoute({ name: 'player', chapterId: id })
              }
            }}
          />
        )}
      </div>
    </div>
  )
}

function TabBtn({
  icon,
  label,
  active,
  onClick,
}: {
  icon: React.ReactNode
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      style={{
        border: 'none',
        background: 'none',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4,
        cursor: 'pointer',
        padding: '4px 18px',
        color: active ? t.coral : '#B4ABC2',
        transition: 'color 200ms ease',
      }}
    >
      <div style={{ color: 'currentColor', display: 'flex' }}>{icon}</div>
      <span style={{ fontSize: 10.5, fontWeight: 800, fontFamily: font.body, letterSpacing: 0.1 }}>{label}</span>
    </button>
  )
}

/* ───────────────────────────── saved ───────────────────────────── */

function Saved({ onOpen, onOpenChapter }: { onOpen: (c: ChapterRef) => void; onOpenChapter: (c: ChapterRef) => void }) {
  const progress = loadProgress()
  const entries = Object.entries(progress)
    .map(([id, v]) => ({ chapter: chapterById(id), v }))
    .filter((e) => e.chapter)
    .sort((a, b) => b.v.at - a.v.at)

  return (
    <div style={{ padding: '0 20px 140px' }}>
      <div style={{ padding: '8px 0 20px' }}>
        <div style={{ fontFamily: font.body, fontSize: 26, fontWeight: 900, color: t.ink, letterSpacing: -0.5 }}>Saved</div>
        <div style={{ fontSize: 13.5, fontWeight: 700, color: t.inkSoft, marginTop: 3 }}>Pick up where you left off</div>
      </div>

      {entries.length === 0 && (
        <div
          style={{
            background: '#fff',
            borderRadius: t.radius,
            padding: '40px 24px',
            textAlign: 'center',
            boxShadow: t.shadowSoft,
          }}
        >
          <img src={img('home-dawn.png')} alt="" style={{ width: 120, height: 90, objectFit: 'cover', borderRadius: 18, marginBottom: 16 }} />
          <div style={{ fontFamily: font.body, fontSize: 15.5, fontWeight: 800, color: t.ink }}>Nothing yet</div>
          <div style={{ fontSize: 13, fontWeight: 600, color: t.inkSoft, marginTop: 4, lineHeight: 1.5 }}>
            The thread is still being spun. Start with Night 1.
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {entries.map(({ chapter, v }) => (
          <button
            key={chapter!.id}
            onClick={() => onOpen(chapter!)}
            style={{
              border: 'none',
              textAlign: 'left',
              background: '#fff',
              borderRadius: 22,
              padding: 12,
              display: 'flex',
              gap: 13,
              alignItems: 'center',
              cursor: 'pointer',
              boxShadow: t.shadowSoft,
            }}
          >
            <img src={asset(chapter!.scenes[0].image)} alt="" style={{ width: 62, height: 62, borderRadius: 18, objectFit: 'cover' }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 10, fontWeight: 900, letterSpacing: 0.9, color: t.coral, textTransform: 'uppercase' }}>
                {chapter!.kicker}
              </div>
              <div style={{ fontFamily: font.body, fontSize: 15.5, fontWeight: 800, color: t.ink }}>{chapter!.title}</div>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: t.inkSoft, marginTop: 2 }}>
                {v.done ? 'Finished' : `Scene ${v.scene + 1} of ${chapter!.scenes.length}`}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

/* ───────────────────────────── search ───────────────────────────── */

function Search({ onBack, onOpenChapter }: { onBack: () => void; onOpenChapter: (c: ChapterRef) => void }) {
  const [q, setQ] = useState('')
  const all = ['yusuf']
  const results = q.trim()
    ? all
        .map((id) => chapterById(id))
        .filter(Boolean)
        .filter((c) => !!c)
    : []

  const found = q.trim()
    ? ['yusuf-1', 'yusuf-2', 'yusuf-3']
        .map(chapterById)
        .filter((c): c is ChapterRef => !!c)
        .filter(
          (c) =>
            c.title.toLowerCase().includes(q.toLowerCase()) ||
            c.scenes.some((s) => s.text.toLowerCase().includes(q.toLowerCase())),
        )
    : []

  return (
    <div style={{ padding: '0 20px 40px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0 18px' }}>
        <button
          onClick={onBack}
          style={{
            border: 'none',
            background: t.sand,
            width: 38,
            height: 38,
            borderRadius: 14,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <BackIcon size={18} color={t.ink} />
        </button>
        <div
          style={{
            flex: 1,
            background: '#fff',
            borderRadius: 16,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '11px 14px',
            boxShadow: t.shadowSoft,
          }}
        >
          <SearchIcon size={17} color={t.inkSoft} />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search a night…"
            style={{
              border: 'none',
              outline: 'none',
              background: 'none',
              fontFamily: font.body,
              fontSize: 14.5,
              fontWeight: 700,
              color: t.ink,
              width: '100%',
            }}
          />
        </div>
      </div>

      {!q.trim() && (
        <div style={{ fontSize: 13, fontWeight: 700, color: t.inkSoft, textAlign: 'center', paddingTop: 40 }}>
          Try “well”, “dream”, or “patience”.
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {found.map((c) => (
          <button
            key={c.id}
            onClick={() => onOpenChapter(c)}
            style={{
              border: 'none',
              textAlign: 'left',
              background: '#fff',
              borderRadius: 20,
              padding: 10,
              display: 'flex',
              gap: 12,
              alignItems: 'center',
              cursor: 'pointer',
              boxShadow: t.shadowSoft,
            }}
          >
            <img src={asset(c.scenes[0].image)} alt="" style={{ width: 52, height: 52, borderRadius: 15, objectFit: 'cover' }} />
            <div>
              <div style={{ fontFamily: font.body, fontSize: 15, fontWeight: 800, color: t.ink }}>{c.title}</div>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: t.inkSoft }}>
                {c.kicker} · {c.storyTitle}
              </div>
            </div>
          </button>
        ))}
        {q.trim() && !found.length && (
          <div style={{ fontSize: 13, fontWeight: 700, color: t.inkSoft, textAlign: 'center', paddingTop: 30 }}>
            Nothing found. Try another word.
          </div>
        )}
      </div>
    </div>
  )
}

function GlobalStyle() {
  return (
    <style>{`
      @keyframes fadeUp { from { opacity: 0; transform: translateY(10px) } to { opacity: 1; transform: none } }
      * { -webkit-tap-highlight-color: transparent; box-sizing: border-box; }
      body { margin: 0; overscroll-behavior: none; }
      ::-webkit-scrollbar { display: none; }
      button:active { transform: scale(0.975); }
    `}</style>
  )
}

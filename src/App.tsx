import { useCallback, useEffect, useRef, useState } from 'react'
import { asset, type ChapterRef } from './data/stories'
import { chapterById } from './data/longChapters'
import { Home } from './screens/Home'
import { Categories, StoryDetail } from './screens/Library'
import { Search } from './screens/Search'
import { Settings } from './screens/Settings'
import { Player } from './components/Player'
import { MiniPlayer } from './components/MiniPlayer'
import { font, t } from './lib/theme'
import { HomeIcon, GridIcon, BookmarkIcon, SearchIcon, SettingsIcon, BackIcon } from './components/Icons'
import { playback, usePlayback, loadProgress } from './lib/store'
import { useLang, nextLang } from './lib/lang'
import { useKept } from './lib/kept'
import { sleepStore } from './lib/sleep'
import { consumeLaunchChapter } from './lib/nativeBridge'
import { verseText } from './data/verses'
import { roman } from './data/stories'
import { momentsStore, useMoments } from './lib/moments'
import { queueStore, useQueue } from './lib/queue'
import { LongerVersionDetail } from './screens/LongerVersion'

type Tab = 'home' | 'themes' | 'library' | 'search'
type Route =
  | { name: 'tabs'; tab: Tab }
  | { name: 'story'; id: string }
  | { name: 'longer'; id: string }
  | { name: 'player'; chapterId: string; sceneIndex?: number }
  | { name: 'settings' }

export default function App() {
  const [route, setRoute] = useState<Route>({ name: 'tabs', tab: 'home' })
  const { chapterId } = usePlayback()
  const { lang, setLang } = useLang()

  // Navigation history lives in the browser's own history stack, so the Android
  // hardware back button and the gesture both work for free.
  //
  // The previous build kept a private array and listened for popstate, but
  // nothing ever pushed a history entry, so popstate could never fire: the back
  // button was inert. Every forward move now pushes a real entry; every back
  // move rewinds one.
  const depth = useRef(0)
  const routeRef = useRef(route)
  routeRef.current = route

  const push = useCallback(
    (previous: Route, r: Route) => {
      depth.current += 1
      // Each entry carries the route it stands for, and the one before it.
      // The old handler always routed to the Season tab, so opening a night
      // from Search and pressing back silently moved you to a different tab.
      //
      // The route itself has to be on the entry: going back lands on the entry
      // that was left, and the browser reports that entry's state. Storing
      // only "from" meant every back press skipped a page once two moves had
      // been made: prophet -> nights -> player -> back went to home, not to
      // the nights.
      window.history.pushState({ qasas: depth.current, route: r, from: previous }, '')
      setRoute(r)
    },
    [],
  )

  const back = useCallback(() => {
    if (depth.current > 0) {
      // This triggers popstate, which does the actual routing.
      window.history.back()
    } else {
      setRoute({ name: 'tabs', tab: 'home' })
    }
  }, [])

  // Opening a night must never wipe where the reader stopped. That single
  // line used to reset every night to scene one.
  const openChapter = useCallback(
    (c: ChapterRef, sceneIndex?: number) => {
      const cur = routeRef.current
      playback.set({ chapterId: c.id })
      if (cur.name === 'player') {
        if (cur.chapterId !== c.id || typeof sceneIndex === 'number') {
          setRoute({ name: 'player', chapterId: c.id, sceneIndex })
        }
        return
      }
      push(cur, { name: 'player', chapterId: c.id, sceneIndex })
    },
    [push],
  )

  const onPlayerScreen = route.name === 'player'
  const activeChapter = chapterId ? chapterById(chapterId) : undefined

  useEffect(() => {
    sleepStore.hydrate()
    void consumeLaunchChapter().then((id) => {
      const c = id ? chapterById(id) : undefined
      if (c) openChapter(c)
    })
    const onWidgetOpen = (e: Event) => {
      const id = (e as CustomEvent<{ chapterId?: string }>).detail?.chapterId
      const c = id ? chapterById(id) : undefined
      if (c) openChapter(c)
    }
    window.addEventListener('qasasOpenChapter', onWidgetOpen)
    return () => window.removeEventListener('qasasOpenChapter', onWidgetOpen)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // One popstate listener, reading only stable setters, so it never needs to be
  // torn down and re-added (which could drop an event in flight).
  useEffect(() => {
    const onPop = (e: PopStateEvent) => {
      depth.current = Math.max(0, depth.current - 1)
      const state = e.state as { route?: Route; from?: Route } | null
      // The entry being landed on is the page that was left. `from` is only a
      // fallback for an entry written before the route was stored.
      setRoute(state?.route ?? state?.from ?? { name: 'tabs', tab: 'home' })
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  return (
    <div style={{ position: 'fixed', inset: 0, display: 'flex', justifyContent: 'center', background: '#000' }}>
      <GlobalStyle />
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: 480,
          height: '100%',
          background: t.ink,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
        className="grain"
      >
        {/* ── masthead ── */}
        {!onPlayerScreen && (
          <div
            style={{
              flex: '0 0 auto',
              paddingTop: 'max(env(safe-area-inset-top), 18px)',
              paddingBottom: 12,
              paddingLeft: 24,
              paddingRight: 24,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: `1px solid ${t.smoke}`,
              background: t.ink,
              zIndex: 5,
            }}
          >
            {route.name === 'settings' ? (
              <button
                onClick={back}
                aria-label="Back"
                style={{
                  border: `1px solid ${t.smoke}`,
                  background: 'transparent',
                  borderRadius: 2,
                  padding: '5px 9px',
                  display: 'flex',
                  alignItems: 'center',
                  cursor: 'pointer',
                }}
              >
                <BackIcon size={15} color={t.ash} />
              </button>
            ) : (
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 9 }}>
                <span
                  style={{
                    fontFamily: font.mono,
                    fontSize: 10,
                    letterSpacing: 4.5,
                    color: t.bone,
                    textTransform: 'uppercase',
                  }}
                >
                  Qasas
                </span>
                <span style={{ fontFamily: font.mono, fontSize: 8, letterSpacing: 1.6, color: t.muted }}>قصص</span>
              </div>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                onClick={() => setLang(nextLang(lang))}
                aria-label="Switch narration language"
                style={{
                  border: `1px solid ${t.smoke}`,
                  background: 'transparent',
                  borderRadius: 2,
                  padding: '4px 9px',
                  fontFamily: font.mono,
                  fontSize: 9,
                  letterSpacing: 1.8,
                  color: t.ash,
                  cursor: 'pointer',
                }}
              >
                {lang === 'hi' ? 'HI' : 'EN'}
              </button>
              <button
                onClick={() => push(route, { name: 'settings' })}
                aria-label="Settings"
                style={{
                  border: 'none',
                  background: 'none',
                  padding: 2,
                  display: 'flex',
                  alignItems: 'center',
                  cursor: 'pointer',
                }}
              >
                <SettingsIcon size={18} color={t.ash} />
              </button>
            </div>
          </div>
        )}

        {/* ── content ── */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            scrollbarWidth: 'none',
            opacity: onPlayerScreen ? 0 : 1,
            pointerEvents: onPlayerScreen ? 'none' : 'auto',
          }}
        >
          {route.name === 'tabs' && route.tab === 'home' && (
            <Home
              onOpenChapter={openChapter}
              onOpenStory={(id) => push(route, { name: 'story', id })}
              onOpenLongerVersion={(id) => push(route, { name: 'longer', id })}
            />
          )}
          {route.name === 'tabs' && route.tab === 'themes' && <Categories onOpenStory={(id) => push(route, { name: 'story', id })} />}
          {route.name === 'tabs' && route.tab === 'library' && <LibraryTab onOpen={openChapter} />}
          {route.name === 'tabs' && route.tab === 'search' && <Search onOpenChapter={openChapter} />}
          {route.name === 'story' && <StoryDetail storyId={route.id} onBack={back} onOpenChapter={openChapter} />}
          {route.name === 'longer' && (
            <LongerVersionDetail
              versionId={route.id}
              onBack={back}
              onOpenChapter={openChapter}
            />
          )}
          {route.name === 'settings' && <Settings onClose={back} />}
        </div>

        {/* ── mini player ── */}
        {!onPlayerScreen && activeChapter && (
          <MiniPlayer
            chapter={activeChapter}
            withTabBar={route.name === 'tabs'}
            onOpen={() => push(route, { name: 'player', chapterId: activeChapter.id })}
          />
        )}

        {/* ── tab bar ── */}
        {route.name === 'tabs' && (
          <div
            style={{
              flex: '0 0 auto',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-around',
              padding: '12px 14px calc(14px + env(safe-area-inset-bottom))',
              background: t.ink,
              borderTop: `1px solid ${t.smoke}`,
            }}
          >
            <TabBtn icon={<HomeIcon size={19} />} label="Season" active={route.tab === 'home'} onClick={() => setRoute({ name: 'tabs', tab: 'home' })} />
            <TabBtn icon={<GridIcon size={19} />} label="Themes" active={route.tab === 'themes'} onClick={() => setRoute({ name: 'tabs', tab: 'themes' })} />
            <TabBtn icon={<BookmarkIcon size={19} />} label="Kept" active={route.tab === 'library'} onClick={() => setRoute({ name: 'tabs', tab: 'library' })} />
            <TabBtn icon={<SearchIcon size={19} />} label="Search" active={route.tab === 'search'} onClick={() => setRoute({ name: 'tabs', tab: 'search' })} />
          </div>
        )}

        {/* ── full player ── */}
        {route.name === 'player' && chapterById(route.chapterId) && (
          <Player
            key={route.chapterId}
            chapter={chapterById(route.chapterId)!}
            initialScene={route.sceneIndex}
            onClose={back}
            onOpenChapter={(id) => {
              const c = chapterById(id)
              if (c) {
                playback.set({ chapterId: c.id })
                setRoute({ name: 'player', chapterId: id, sceneIndex: 0 })
              }
            }}
          />
        )}
      </div>
    </div>
  )
}

function TabBtn({ icon, label, active, onClick }: { icon: React.ReactNode; label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        border: 'none',
        background: 'none',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 6,
        cursor: 'pointer',
        padding: '2px 22px',
        color: active ? t.ember : t.muted,
      }}
    >
      <div style={{ display: 'flex', color: 'currentColor' }}>{icon}</div>
      <span style={{ fontFamily: font.mono, fontSize: 8, letterSpacing: 2, textTransform: 'uppercase' }}>{label}</span>
    </button>
  )
}

/* ─────────────── Kept (progress) ─────────────── */

function LibraryTab({ onOpen }: { onOpen: (c: ChapterRef, sceneIndex?: number) => void }) {
  const progress = loadProgress()
  const kept = useKept()
  const moments = useMoments()
  const queue = useQueue()
  const [mode, setMode] = useState<'nights' | 'verses' | 'moments' | 'queue'>('nights')

  const entries = Object.entries(progress)
    .map(([id, v]) => ({ chapter: chapterById(id), v }))
    .filter((e) => e.chapter)
    .sort((a, b) => b.v.at - a.v.at)

  return (
    <div style={{ padding: '4px 24px 150px' }}>
      <h1 style={{ fontFamily: font.display, fontSize: 40, color: t.bone, margin: '0 0 6px', letterSpacing: -0.8 }}>Kept</h1>
      <div style={{ fontFamily: font.body, fontSize: 12.5, color: t.ash, fontWeight: 300, marginBottom: 18 }}>
        Resume chapters, revisit saved scenes and verses, and choose what plays next.
      </div>

      <div style={{ display: 'flex', gap: 7, marginBottom: 24 }}>
        {(['nights', 'verses', 'moments', 'queue'] as const).map((m) => {
          const on = mode === m
          const count = m === 'nights' ? entries.length : m === 'verses' ? kept.length : m === 'moments' ? moments.length : queue.length
          return (
            <button
              key={m}
              onClick={() => setMode(m)}
              style={{
                border: `1px solid ${on ? `${t.ember}90` : t.smoke}`,
                background: on ? `${t.ember}18` : 'transparent',
                color: on ? t.ember : t.ash,
                borderRadius: 2,
                padding: '8px 13px',
                fontFamily: font.mono,
                fontSize: 9,
                letterSpacing: 1.6,
                textTransform: 'uppercase',
                cursor: 'pointer',
              }}
            >
              {m === 'nights' ? `Ch. ${count}` : m === 'verses' ? `Verses ${count}` : m === 'moments' ? `Moments ${count}` : `Queue ${count}`}
            </button>
          )
        })}
      </div>

      {mode === 'verses' && (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {kept.length === 0 && (
            <div style={{ borderTop: `1px solid ${t.smoke}`, paddingTop: 34, fontFamily: font.body, fontSize: 13, color: t.muted, lineHeight: 1.8 }}>
              Nothing kept yet.
              <br />
              <span style={{ color: t.ash }}>Reveal a verse while listening, then keep it.</span>
            </div>
          )}
          {kept.map((k) => {
            const chapter = chapterById(k.chapterId)
            const arabic = verseText(k.loc)
            const sceneIdx = chapter
              ? chapter.scenes.findIndex(
                  (sc) =>
                    sc.refs.some((r) => r.loc === k.loc) ||
                    sc.verse?.ref.replace(/^Qur[’']an\s+/, '') === k.loc,
                )
              : -1
            return (
              <button
                key={k.loc}
                onClick={() => chapter && onOpen(chapter, sceneIdx >= 0 ? sceneIdx : undefined)}
                style={{
                  textAlign: 'left',
                  background: 'none',
                  border: 'none',
                  borderTop: `1px solid ${t.smoke}`,
                  padding: '18px 0',
                  cursor: 'pointer',
                }}
              >
                <div style={{ fontFamily: font.mono, fontSize: 8.5, letterSpacing: 2, color: t.ember, textTransform: 'uppercase' }}>
                  Qur’an {k.loc}
                  {chapter ? ` · Chapter ${roman[chapter.index]}` : ''}
                </div>
                <div dir="rtl" style={{ fontFamily: font.arabic, fontSize: 19, lineHeight: 2, color: t.bone, marginTop: 8 }}>
                  {arabic}
                </div>
              </button>
            )
          })}
          {kept.length > 0 && <div style={{ borderTop: `1px solid ${t.smoke}` }} />}
        </div>
      )}

      {mode === 'nights' && (
        <>
          {entries.length === 0 && (
            <div style={{ borderTop: `1px solid ${t.smoke}`, paddingTop: 34, fontFamily: font.body, fontSize: 13, color: t.muted, lineHeight: 1.8 }}>
              Nothing yet.
              <br />
              <span style={{ color: t.ash }}>The thread is still being spun.</span>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {entries.map(({ chapter, v }) => (
              <button
                key={chapter!.id}
                onClick={() => onOpen(chapter!)}
                style={{
                  display: 'flex',
                  gap: 15,
                  alignItems: 'center',
                  textAlign: 'left',
                  background: 'none',
                  border: 'none',
                  borderTop: `1px solid ${t.smoke}`,
                  padding: '18px 0',
                  cursor: 'pointer',
                }}
              >
                <img src={asset(chapter!.scenes[0].image)} alt="" style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: 2, filter: 'saturate(0.7) brightness(0.85)' }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: font.mono, fontSize: 8.5, letterSpacing: 2, color: t.ember, textTransform: 'uppercase' }}>{chapter!.kicker}</div>
                  <div style={{ fontFamily: font.display, fontSize: 19, color: t.bone, marginTop: 2 }}>{chapter!.title}</div>
                  <div style={{ fontFamily: font.body, fontSize: 11, color: t.muted, marginTop: 2, fontWeight: 300 }}>
                    {v.done ? 'Finished' : `Stopped at scene ${v.scene + 1} of ${chapter!.scenes.length}`}
                  </div>
                </div>
              </button>
            ))}
            {entries.length > 0 && <div style={{ borderTop: `1px solid ${t.smoke}` }} />}
          </div>
        </>
      )}

      {mode === 'moments' && (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {moments.length === 0 && <EmptySaved title="No moments saved yet." detail="While listening, tap Save moment to return to a scene here." />}
          {moments.map((moment) => {
            const chapter = chapterById(moment.chapterId)
            const scene = chapter?.scenes[moment.scene]
            if (!chapter || !scene) return null
            return (
              <div key={`${moment.chapterId}:${moment.scene}`} style={{ display: 'flex', alignItems: 'center', gap: 8, borderTop: `1px solid ${t.smoke}` }}>
                <button onClick={() => onOpen(chapter, moment.scene)} style={{ flex: 1, minWidth: 0, textAlign: 'left', background: 'none', border: 'none', padding: '15px 0', cursor: 'pointer' }}>
                  <div style={{ fontFamily: font.mono, fontSize: 8.5, letterSpacing: 1.8, color: t.ember, textTransform: 'uppercase' }}>{chapter.kicker} · Scene {moment.scene + 1}</div>
                  <div style={{ fontFamily: font.display, fontSize: 18, color: t.bone, marginTop: 3 }}>{scene.caption}</div>
                  <div style={{ fontFamily: font.body, fontSize: 11, color: t.muted, marginTop: 2 }}>{chapter.title}</div>
                </button>
                <button onClick={() => momentsStore.remove(moment.chapterId, moment.scene)} aria-label={`Remove saved moment ${scene.caption}`} style={{ border: `1px solid ${t.smoke}`, background: 'transparent', color: t.muted, padding: '8px 10px', fontFamily: font.mono, fontSize: 8, textTransform: 'uppercase', cursor: 'pointer' }}>Remove</button>
              </div>
            )
          })}
        </div>
      )}

      {mode === 'queue' && (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {queue.length === 0 && <EmptySaved title="Your queue is empty." detail="Add chapters from a story page to build what plays next." />}
          {queue.map((id, index) => {
            const chapter = chapterById(id)
            if (!chapter) return null
            return (
              <div key={id} style={{ display: 'flex', alignItems: 'center', gap: 10, borderTop: `1px solid ${t.smoke}`, padding: '13px 0' }}>
                <button onClick={() => { queueStore.take(id); onOpen(chapter) }} style={{ flex: 1, minWidth: 0, textAlign: 'left', background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}>
                  <div style={{ fontFamily: font.mono, fontSize: 8.5, letterSpacing: 1.8, color: t.ember, textTransform: 'uppercase' }}>Up next · {index + 1} · {chapter.kicker}</div>
                  <div style={{ fontFamily: font.display, fontSize: 18, color: t.bone, marginTop: 3 }}>{chapter.title}</div>
                  <div style={{ fontFamily: font.body, fontSize: 11, color: t.muted, marginTop: 2 }}>{chapter.storyTitle}</div>
                </button>
                <button onClick={() => queueStore.remove(id)} aria-label={`Remove ${chapter.title} from queue`} style={{ border: `1px solid ${t.smoke}`, background: 'transparent', color: t.muted, padding: '8px 10px', fontFamily: font.mono, fontSize: 8, textTransform: 'uppercase', cursor: 'pointer' }}>Remove</button>
              </div>
            )
          })}
          {queue.length > 0 && <button onClick={() => queueStore.clear()} style={{ alignSelf: 'flex-start', marginTop: 16, border: `1px solid ${t.smoke}`, background: 'transparent', color: t.muted, padding: '9px 12px', fontFamily: font.mono, fontSize: 8, letterSpacing: 1.4, textTransform: 'uppercase', cursor: 'pointer' }}>Clear queue</button>}
        </div>
      )}
    </div>
  )
}

function EmptySaved({ title, detail }: { title: string; detail: string }) {
  return (
    <div style={{ borderTop: `1px solid ${t.smoke}`, paddingTop: 28, fontFamily: font.body, fontSize: 13, color: t.muted, lineHeight: 1.8 }}>
      {title}<br /><span style={{ color: t.ash }}>{detail}</span>
    </div>
  )
}

function GlobalStyle() {
  return (
    <style>{`
      @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
      @keyframes fadeUp { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }
      @keyframes sheetUp { from { transform: translateY(100%); } to { transform: translateY(0); } }

      /* slow, cinematic entries. Nothing bounces. */
      @keyframes riseIn {
        from { opacity: 0; transform: translateY(14px); }
        to   { opacity: 1; transform: translateY(0); }
      }
      @keyframes driftIn {
        from { opacity: 0; transform: scale(1.06); }
        to   { opacity: 1; transform: scale(1); }
      }
      @keyframes hairlineIn {
        from { transform: scaleX(0); }
        to   { transform: scaleX(1); }
      }
      @keyframes emberPulse {
        0%, 100% { opacity: 0.55; }
        50%      { opacity: 1; }
      }
      @keyframes grainShift {
        0%   { transform: translate(0, 0); }
        25%  { transform: translate(-1.5%, 1%); }
        50%  { transform: translate(1%, -1.5%); }
        75%  { transform: translate(-1%, -1%); }
        100% { transform: translate(0, 0); }
      }

      .rise   { animation: riseIn 900ms cubic-bezier(.2,.7,.2,1) both; }
      .drift  { animation: driftIn 1400ms cubic-bezier(.2,.7,.2,1) both; }
      .rise-1 { animation-delay: 60ms; }
      .rise-2 { animation-delay: 140ms; }
      .rise-3 { animation-delay: 230ms; }
      .rise-4 { animation-delay: 330ms; }
      .rise-5 { animation-delay: 440ms; }

      /* verse reveal: arabic, then the rule, then the translation, then the
         citation, so a verse reads in the order it is recited */
      .vrs { animation: riseIn 700ms cubic-bezier(.2,.7,.2,1) both; }
      .vrs-1 { animation-delay: 40ms; }
      .vrs-2 { animation-delay: 420ms; }
      .vrs-3 { animation-delay: 520ms; }
      .vrs-4 { animation-delay: 700ms; }

      @media (prefers-reduced-motion: reduce) {
        .vrs { animation: fadeIn 240ms ease both; }
      }

      /* film grain: an almost-invisible texture that makes flat colour feel filmic */
      .grain::after {
        content: '';
        position: absolute;
        inset: -50%;
        pointer-events: none;
        opacity: 0.035;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)'/%3E%3C/svg%3E");
        animation: grainShift 8s steps(4) infinite;
      }

      @media (prefers-reduced-motion: reduce) {
        .rise, .drift, .grain::after { animation: none !important; opacity: 1 !important; transform: none !important; }
      }
      * { -webkit-tap-highlight-color: transparent; box-sizing: border-box; }
      body { margin: 0; overscroll-behavior: none; background: #000; }
      ::-webkit-scrollbar { display: none; }
      button:active { opacity: 0.72; }
    `}</style>
  )
}

import { useEffect, useMemo, useRef, useState } from 'react'
import type { ChapterRef, Scene } from '../data/stories'
import { asset, roman } from '../data/stories'
import { chapterById, nextChapter } from '../data/longChapters'
import { verseText } from '../data/verses'
import { speechWeight, splitSentences } from '../lib/quotes'
import { usePlayer } from '../lib/usePlayer'
import { useDownloads, useImageUrl, useImageUrls } from '../lib/downloads'
import { useLang, LANGS, type Lang } from '../lib/lang'
import { font, t } from '../lib/theme'
import { useSleep, sleepStore } from '../lib/sleep'
import { usePrefs, prefsStore, scaleFor } from '../lib/prefs'
import { keptStore, useKept } from '../lib/kept'
import { momentsStore, useMoments } from '../lib/moments'
import { queueStore, useQueue } from '../lib/queue'
import { tick, press } from '../lib/haptics'
import { shareVerseCard } from '../lib/verseCard'
import { autoplayGap } from '../lib/autoplay'
import { RefRow } from './RefTag'
import { BackIcon, NextIcon, PauseIcon, PlayIcon, ChevronRight, CloseIcon, BookmarkIcon } from './Icons'

const pad = (s: number) => `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, '0')}`

/**
 * Which sentence of a scene is being spoken.
 *
 * The audio is one clip per scene and we never get word timings from it. A
 * character-share estimate drifts because short words and full stops are not
 * free: the narration spends longer on them than their character count says.
 * The same speech weighting the engine uses for quoted lines keeps the
 * highlight much closer to the voice, especially across a long chapter.
 */
function readingIndex(text: string, elapsed: number, duration: number) {
  if (duration <= 0) return 0
  const parts = splitSentences(text)
  if (parts.length < 2) return 0
  const weights = parts.map(speechWeight)
  const total = weights.reduce((n, w) => n + w, 0)
  const target = Math.max(0, Math.min(1, elapsed / duration)) * total
  let acc = 0
  for (let i = 0; i < parts.length; i++) {
    acc += weights[i]
    if (target < acc) return i
  }
  return parts.length - 1
}

export function Player({
  chapter,
  initialScene,
  onClose,
  onOpenChapter,
}: {
  chapter: ChapterRef
  initialScene?: number
  onClose: () => void
  onOpenChapter: (id: string) => void
}) {
  const player = usePlayer(chapter, initialScene)
  const downloads = useDownloads()
  const { lang, setLang } = useLang()
  // A long-form chapter can be published in one language before the other.
  // Its script must always match the recording that will actually play.
  const scriptLang: Lang = chapter.audioLanguages && !chapter.audioLanguages.includes(lang) ? 'en' : lang
  const { speed, size, autoplay: autoPlay, crossfade, highlight } = usePrefs()
  const sleep = useSleep()
  const keptList = useKept()
  const moments = useMoments()
  const queue = useQueue()
  const [sheet, setSheet] = useState(false)
  const [openVerse, setOpenVerse] = useState<{ loc: string; arabic: string; english?: string } | null>(null)
  const [share, setShare] = useState<'idle' | 'working' | 'shared' | 'downloaded' | 'failed'>('idle')
  const lastScene = useRef(-1)
  const textRef = useRef<HTMLDivElement>(null)

  const scene = chapter.scenes[player.sceneIndex] ?? chapter.scenes[0]
  const momentSaved = moments.some((m) => m.chapterId === chapter.id && m.scene === player.sceneIndex)
  // Paintings already on the device are shown from there, so the night keeps
  // its pictures with no signal.
  const paintings = useImageUrls(chapter.scenes.map((s) => s.image))
  const sceneImage = useImageUrl(scene?.image ?? 'stars.png')
  const next = useMemo(() => nextChapter(chapter.id), [chapter.id])
  const queuedNext = queue.length ? chapterById(queue[0]) : undefined
  const upNext = queuedNext ?? next
  // The next queued night (or the following story night), and whether it is
  // already on the device. It is fetched ahead while this one plays.
  const nextSaved = upNext ? downloads.chapters[upNext.id] : undefined
  const savingNext = nextSaved?.state === 'saving' ? nextSaved : null

  // Keep the spoken scene in view by scrolling ONLY the script panel.
  //
  // Two earlier bugs live here:
  //  1. scrollIntoView() scrolls every scrollable ancestor, so it dragged the
  //     page with it.
  //  2. offsetTop is measured against the nearest POSITIONED ancestor, and the
  //     panel was not positioned, so the offset came back relative to the outer
  //     fixed page and the scroll overshot, badly, every time.
  //
  // This measures with rects, which are always viewport relative, so it cannot
  // depend on which ancestor happens to be positioned. It also aims for the
  // top of the panel rather than the middle, so the sentence you are hearing
  // sits where your eyes already are, not half a screen down.
  useEffect(() => {
    if (lastScene.current === player.sceneIndex) return
    const first = lastScene.current === -1
    lastScene.current = player.sceneIndex
    const panel = textRef.current
    const node = panel?.querySelector<HTMLElement>(`[data-s="${player.sceneIndex}"]`)
    if (panel && node) {
      const panelRect = panel.getBoundingClientRect()
      const nodeRect = node.getBoundingClientRect()
      // Distance from the top of the scroll content to this scene; leaving 2px of
      // breathing room stays safely inside the active scene's 22px bottom gap
      // below the previous scene so the prior scene's tail does not peek half-cut
      // at the top edge when playback advances.
      const top = panel.scrollTop + (nodeRect.top - panelRect.top) - 2
      // Scroll as far as is useful and no further. Past this the browser would
      // clamp anyway, but easing toward an impossible value made the tail of
      // the last scene stop short of the bottom of the panel.
      const max = Math.max(0, panel.scrollHeight - panel.clientHeight)
      panel.scrollTo({
        top: Math.min(Math.max(0, top), max),
        behavior: first ? 'auto' : 'smooth',
      })
    }
    if (!first) void tick()
  }, [player.sceneIndex])

  const isLast = player.sceneIndex === chapter.scenes.length - 1

  const finished = player.ready && !player.playing && player.progress >= 0.999

  // A timer set to "end of night" must hold the reader here rather than
  // letting autoplay carry them into the next one.
  const sleepNight = sleep.mode.kind === 'night'

  // Rolling on. The guard used to be a ref that was set once and never
  // cleared, so if you left and came back to the same night it would never
  // roll again. Keying on the chapter re-arms it naturally.
  useEffect(() => {
    if (!finished || !upNext || !autoPlay || sleepNight) return
    const timer = setTimeout(() => {
      if (queuedNext?.id === upNext.id) queueStore.take(upNext.id)
      onOpenChapter(upNext.id)
    }, autoplayGap(chapter.storyId, upNext.storyId))
    return () => clearTimeout(timer)
  }, [finished, upNext, queuedNext, autoPlay, sleepNight, onOpenChapter, chapter.storyId])

  const toggleAutoPlay = () => {
    void tick()
    prefsStore.set('autoplay', !autoPlay)
  }

  const revealVerse = (loc: string, arabic: string, english?: string) => {
    void press()
    setShare('idle')
    setOpenVerse({ loc, arabic, english })
  }

  const keptHere = openVerse ? keptList.some((k) => k.loc === openVerse.loc) : false
  const scale = scaleFor(size)

  return (
    <div style={{ position: 'absolute', inset: 0, background: t.ink, display: 'flex', flexDirection: 'column', zIndex: 40 }}>
      {/* ══ the frame ══ */}
      <div style={{ position: 'relative', flex: '0 0 auto', height: '44vh', background: t.ink, overflow: 'hidden' }}>
        {chapter.scenes.map((s, i) => (
          <img
            key={i}
            src={paintings[i]}
            alt={s.alt}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              opacity: i === player.sceneIndex ? 1 : 0,
              transform: i === player.sceneIndex ? 'scale(1.06)' : 'scale(1.12)',
              transition: crossfade
                ? 'opacity 1400ms cubic-bezier(.4,0,.1,1), transform 16000ms linear'
                : 'opacity 0ms linear',
              filter: 'saturate(0.9) contrast(1.06)',
            }}
          />
        ))}

        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(to top, #07080A 0%, rgba(7,8,10,0.82) 22%, rgba(7,8,10,0.05) 62%, rgba(7,8,10,0.7) 100%)',
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            boxShadow: 'inset 0 0 120px 40px rgba(0,0,0,0.85)',
            pointerEvents: 'none',
          }}
        />

        {/* top bar */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            paddingTop: 'max(env(safe-area-inset-top), 14px)',
            paddingBottom: 10,
            paddingLeft: 18,
            paddingRight: 18,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            zIndex: 10,
          }}
        >
          <button onClick={onClose} aria-label="Back" style={{ ...iconBtn, width: 40, height: 40 }}>
            <BackIcon size={19} color={t.bone} />
          </button>
          {savingNext && (
            <span
              role="status"
              style={{
                flex: 1,
                minWidth: 0,
                textAlign: 'center',
                fontFamily: font.mono,
                fontSize: 8,
                letterSpacing: 1.6,
                color: t.muted,
                textTransform: 'uppercase',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              Saving next chapter · {savingNext.done}/{savingNext.total}
            </span>
          )}
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {/* alternative languages, always visible: one tap to switch directly */}
            {LANGS.filter((l) => l !== lang && (!chapter.audioLanguages || chapter.audioLanguages.includes(l))).map((alt) => (
              <button
                key={alt}
                onClick={() => setLang(alt)}
                aria-label={`Switch to ${alt === 'hi' ? 'Hinglish' : 'English'}`}
                style={{
                  ...iconBtn,
                  padding: '0 13px',
                  border: `1px solid ${t.ember}80`,
                  background: `${t.ember}14`,
                }}
              >
                <span
                  style={{
                    fontFamily: font.mono,
                    fontSize: 8.5,
                    letterSpacing: 1.4,
                    color: t.ash,
                    textTransform: 'uppercase',
                  }}
                >
                  {alt === 'hi' ? 'HI' : 'EN'}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* bottom meta */}
        <div style={{ position: 'absolute', left: 22, right: 22, bottom: 12 }}>
          <div style={{ fontFamily: font.mono, fontSize: 9, letterSpacing: 3, color: t.ember, textTransform: 'uppercase', marginBottom: 8 }}>
            Chapter {roman[chapter.index]} · {scene?.caption}
          </div>
          <h1 style={{ fontFamily: font.display, fontSize: 36, lineHeight: 1.05, color: t.bone, margin: 0, letterSpacing: -0.8 }}>
            {chapter.title}
          </h1>
        </div>
      </div>

      {/* ══ the script ══ */}
      <div
        ref={textRef}
        style={{
          flex: 1,
          overflowY: 'auto',
          background: t.ink,
          // a positioned box so any offsetTop inside it stays local
          position: 'relative',
          // never hand a scroll gesture back to the page underneath
          overscrollBehavior: 'contain',
          WebkitOverflowScrolling: 'touch',
          // the tail matters: the last scene and the "what we left out" block
          // were being clipped because the scroll was clamped to the panel
          // height with no room left under them
          padding: '18px 24px 96px',
          scrollbarWidth: 'none',
        }}
      >
        {scriptLang !== lang && (
          <div
            style={{
              fontFamily: font.mono,
              fontSize: 8,
              letterSpacing: 1.4,
              color: t.ember,
              textTransform: 'uppercase',
              marginBottom: 18,
            }}
          >
            Hinglish audio is not ready · showing the English script and narration
          </div>
        )}
        {chapter.scenes.map((s, i) => {
          const active = i === player.sceneIndex
          const past = i < player.sceneIndex
          const spoken =
            active && highlight
              ? readingIndex(shownText(s, scriptLang), player.elapsed - (player.sceneOffsets[i] ?? 0), playedLength(player, chapter))
              : -1
          return (
            <div
              key={i}
              data-s={i}
              onClick={() => player.jumpToScene(i)}
              style={{
                marginBottom: active ? 30 : 22,
                paddingLeft: 14,
                borderLeft: `1px solid ${active ? t.ember : past ? '#211F1B' : '#181613'}`,
                transition: 'border-color 700ms ease',
                cursor: 'pointer',
                scrollMarginTop: 120,
              }}
            >
              <SceneText
                scene={s}
                lang={scriptLang}
                active={active}
                past={past}
                spoken={spoken}
                scale={scale}
                live={active && highlight}
              />
              {active && s.refs.length > 0 && <RefRow refs={s.refs} />}
              {active &&
                s.refs
                  .filter((r) => r.degree === 'quran')
                  .map((r) => {
                    const arabic = verseText(r.loc)
                    if (!arabic) return null
                    const isSeeded = s.verse && r.loc === s.verse.ref.replace('Qur’an ', '')
                    return (
                      <button
                        key={r.loc}
                        onClick={(e) => {
                          e.stopPropagation()
                          revealVerse(r.loc, arabic, isSeeded ? s.verse?.english : undefined)
                        }}
                        style={{
                          marginTop: 10,
                          border: `1px solid ${t.ember}${isSeeded ? '45' : '2E'}`,
                          background: 'transparent',
                          borderRadius: 2,
                          padding: '10px 13px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          cursor: 'pointer',
                          width: '100%',
                          justifyContent: 'space-between',
                        }}
                      >
                        <span style={{ fontFamily: font.mono, fontSize: 8.5, letterSpacing: 1.7, color: t.ember, textTransform: 'uppercase' }}>
                          Reveal the verse {r.loc}
                        </span>
                        <ChevronRight size={12} color={t.ember} />
                      </button>
                    )
                  })}
            </div>
          )
        })}

        {chapter.leftOut && (
          <div
            style={{
              marginTop: 34,
              borderTop: `1px solid ${t.smoke}`,
              paddingTop: 20,
              paddingBottom: 26,
            }}
          >
            <div style={{ fontFamily: font.mono, fontSize: 9, letterSpacing: 3, color: t.ember, textTransform: 'uppercase', marginBottom: 14 }}>
              What we left out
            </div>
            {chapter.leftOut.map((l, i) => (
              <div key={i} style={{ marginBottom: 16 }}>
                <div style={{ fontFamily: font.body, fontSize: 13.5, color: t.bone, lineHeight: 1.6, fontWeight: 400 }}>
                  {l.claim}
                </div>
                <div style={{ fontFamily: font.body, fontSize: 12.5, color: t.muted, lineHeight: 1.65, marginTop: 3, fontWeight: 300 }}>
                  {l.reason}
                </div>
              </div>
            ))}
          </div>
        )}

        {isLast && upNext && autoPlay && !sleepNight && (
          <div
            style={{
              fontFamily: font.mono,
              fontSize: 8.5,
              letterSpacing: 2,
              color: t.muted,
              textTransform: 'uppercase',
              textAlign: 'center',
              marginBottom: 10,
            }}
          >
            {nextSaved?.state === 'ready'
              ? `${queuedNext ? 'Queued chapter' : 'Next chapter'} saved · continues automatically`
              : nextSaved?.state === 'saving'
                ? `Saving ${queuedNext ? 'queued' : 'next'} chapter · ${nextSaved.done} of ${nextSaved.total}`
                : queuedNext ? `Queue continues with ${queuedNext.title}` : 'Continues automatically'}
          </div>
        )}
        {upNext && (
          <button
            onClick={toggleAutoPlay}
            style={{
              width: '100%',
              border: 'none',
              background: 'transparent',
              color: autoPlay ? t.ember : t.muted,
              padding: '4px 0 12px',
              fontFamily: font.mono,
              fontSize: 8.5,
              letterSpacing: 2,
              textTransform: 'uppercase',
              cursor: 'pointer',
            }}
          >
            Autoplay next chapter: {autoPlay ? 'on' : 'off'}
          </button>
        )}
        {isLast && upNext && (
          <button
            onClick={() => {
              if (queuedNext?.id === upNext.id) queueStore.take(upNext.id)
              onOpenChapter(upNext.id)
            }}
            style={{
              width: '100%',
              border: `1px solid ${t.ember}55`,
              background: 'transparent',
              color: t.ember,
              padding: '15px 18px',
              borderRadius: 2,
              fontFamily: font.mono,
              fontSize: 10,
              letterSpacing: 2.2,
              textTransform: 'uppercase',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              cursor: 'pointer',
              marginBottom: 26,
            }}
          >
            <span>{queuedNext ? 'Queued next' : 'Next chapter'} · {upNext.title}</span>
            <NextIcon size={13} color={t.ember} />
          </button>
        )}
      </div>

      {/* ══ verse sheet ══ */}
      {openVerse && (
        <div
          onClick={() => {
            setShare('idle')
            setOpenVerse(null)
          }}
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(4,4,5,0.985)',
            zIndex: 60,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 28px',
            cursor: 'pointer',
            animation: 'fadeIn 900ms ease both',
          }}
        >
          <div
            className="vrs vrs-1"
            style={{
              fontFamily: font.arabic,
              fontSize: 27,
              lineHeight: 2.1,
              color: t.bone,
              textAlign: 'center',
              direction: 'rtl',
            }}
          >
            {openVerse.arabic}
          </div>
          <div className="vrs vrs-2" style={{ width: 26, height: 1, background: `${t.ember}60`, margin: '28px 0' }} />
          <div
            className="vrs vrs-3"
            style={{
              fontFamily: font.body,
              fontSize: 15,
              lineHeight: 1.95,
              color: t.ash,
              textAlign: 'center',
              fontWeight: 300,
              maxWidth: 320,
            }}
          >
            {openVerse.english ?? 'The verse as it stands in the Uthmanic text.'}
          </div>
          <div className="vrs vrs-4" style={{ marginTop: 26, fontFamily: font.mono, fontSize: 9, letterSpacing: 3, color: `${t.ember}90`, textTransform: 'uppercase' }}>
            Qur’an {openVerse.loc}
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 26, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button
              onClick={(e) => {
                e.stopPropagation()
                keptStore.toggle(openVerse.loc, chapter.id)
                void press()
              }}
              style={{
                border: `1px solid ${keptHere ? t.ember : `${t.ash}40`}`,
                background: keptHere ? `${t.ember}18` : 'transparent',
                color: keptHere ? t.ember : t.ash,
                borderRadius: 2,
                padding: '11px 18px',
                fontFamily: font.mono,
                fontSize: 9,
                letterSpacing: 2,
                textTransform: 'uppercase',
                cursor: 'pointer',
              }}
            >
              {keptHere ? 'Kept' : 'Keep this verse'}
            </button>
            <button
              onClick={async (e) => {
                e.stopPropagation()
                setShare('working')
                const result = await shareVerseCard({
                  loc: openVerse.loc,
                  arabic: openVerse.arabic,
                  english: openVerse.english,
                })
                // Dismissing the sheet is not a failure, so it just resets.
                setShare(result === 'cancelled' ? 'idle' : result)
              }}
              style={{
                border: `1px solid ${t.smoke}`,
                background: 'transparent',
                color: share === 'failed' ? '#C86A5E' : t.ash,
                borderRadius: 2,
                padding: '11px 18px',
                fontFamily: font.mono,
                fontSize: 9,
                letterSpacing: 2,
                textTransform: 'uppercase',
                cursor: 'pointer',
              }}
            >
              {share === 'working'
                ? 'Rendering'
                : share === 'shared'
                  ? 'Shared'
                  : share === 'downloaded'
                    ? 'Saved'
                    : share === 'failed'
                      ? 'Could not share'
                      : 'Share'}
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation()
                setOpenVerse(null)
              }}
              style={{
                border: `1px solid ${t.smoke}`,
                background: 'transparent',
                color: t.ash,
                borderRadius: 2,
                padding: '11px 18px',
                fontFamily: font.mono,
                fontSize: 9,
                letterSpacing: 2,
                textTransform: 'uppercase',
                cursor: 'pointer',
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* ══ the listening sheet ══ */}
      {sheet && (
        <div
          onClick={() => setSheet(false)}
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(4,4,5,0.6)',
            zIndex: 55,
            display: 'flex',
            alignItems: 'flex-end',
            animation: 'fadeIn 400ms ease both',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              background: t.coal,
              borderTop: `1px solid ${t.smoke}`,
              padding: '18px 22px calc(20px + env(safe-area-inset-bottom))',
              animation: 'sheetUp 380ms cubic-bezier(.2,.7,.2,1) both',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <span style={{ fontFamily: font.mono, fontSize: 9, letterSpacing: 3, color: t.ash, textTransform: 'uppercase' }}>
                Listening
              </span>
              <button onClick={() => setSheet(false)} aria-label="Close" style={{ ...iconBtn, width: 30, height: 30 }}>
                <CloseIcon size={13} color={t.ash} />
              </button>
            </div>

            <Row label="Sleep">
              {(['off', 5, 10, 20, 30, 'night'] as const).map((m) => {
                const on =
                  (m === 'off' && sleep.mode.kind === 'off') ||
                  (m === 'night' && sleep.mode.kind === 'night') ||
                  (typeof m === 'number' && sleep.mode.kind === 'minutes' && sleep.mode.total === m)
                const label = m === 'off' ? 'Off' : m === 'night' ? 'End' : `${m}m`
                return (
                  <Chip
                    key={String(m)}
                    on={on}
                    onClick={() => {
                      sleepStore.set(m === 'off' ? 'off' : m === 'night' ? 'night' : m)
                      void tick()
                    }}
                  >
                    {label}
                  </Chip>
                )
              })}
            </Row>

            <div style={{ fontFamily: font.body, fontSize: 11.5, color: t.muted, lineHeight: 1.7, marginTop: 14, fontWeight: 300 }}>
              {prefsStore.get().fade
                ? `A sleep timer fades the last ${player.fadeSeconds} seconds out rather than cutting.`
                : 'A sleep timer stops playback at the mark.'}
              {sleepNight ? ' Set to end with this chapter, so nothing follows you into the next.' : ''}
              {' '}Speed and script size are in Settings.
            </div>
          </div>
        </div>
      )}

      {/* ══ transport ══ */}
      <div style={{ flex: '0 0 auto', padding: '6px 22px calc(16px + env(safe-area-inset-bottom))', background: t.ink }}>
        {/* scene ticks */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={timeStyle}>{pad(player.elapsed)}</span>
          <div
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect()
              if (r.width > 0) player.seek((e.clientX - r.left) / r.width)
            }}
            style={{ flex: 1, height: 26, display: 'flex', alignItems: 'center', cursor: 'pointer', position: 'relative' }}
          >
            <div style={{ position: 'relative', height: 2, width: '100%', background: '#211F1B' }}>
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: `${Math.max(0.5, player.progress * 100)}%`,
                  background: t.ember,
                  transition: 'width 300ms linear',
                }}
              />
              {/* where each scene begins, so the night is legible at a glance */}
              {chapter.scenes.map((_, i) => {
                if (i === 0) return null
                const frac = sceneFraction(player, i)
                return (
                  <span
                    key={i}
                    style={{
                      position: 'absolute',
                      left: `${frac * 100}%`,
                      top: -3,
                      width: 1,
                      height: 8,
                      background: '#3A3730',
                    }}
                  />
                )
              })}
            </div>
          </div>
          <span style={timeStyle}>{pad(Math.round(player.duration))}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26, marginTop: 8 }}>
          <button onClick={() => player.skip(-15)} style={plain} aria-label="Back 15 seconds">
            <SkipIcon seconds={15} dir="back" />
          </button>
          <button
            onClick={player.toggle}
            aria-label={player.playing ? 'Pause' : 'Play'}
            style={{
              width: 60,
              height: 60,
              borderRadius: '50%',
              border: `1px solid ${t.ember}60`,
              background: 'transparent',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              position: 'relative',
              boxShadow: player.playing ? `0 0 22px -6px ${t.ember}70` : 'none',
              transition: 'box-shadow 700ms ease',
            }}
          >
            <GlyphSwap on={player.playing} a={<PauseIcon size={23} color={t.ember} />} b={<PlayIcon size={23} color={t.ember} />} />
            {/* the sleep timer, as a cooling ring around play */}
            {sleep.mode.kind === 'minutes' && (
              <span
                style={{
                  position: 'absolute',
                  inset: -5,
                  borderRadius: '50%',
                  border: `1px solid ${t.ember}`,
                  opacity: Math.max(0.12, Math.min(0.85, sleep.remaining / (sleep.mode.total * 60))),
                  pointerEvents: 'none',
                }}
              />
            )}
          </button>
          <button onClick={() => player.skip(30)} style={plain} aria-label="Forward 30 seconds">
            <SkipIcon seconds={30} dir="forward" />
          </button>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: 10,
            paddingTop: 10,
            borderTop: `1px solid ${t.smoke}`,
          }}
        >
          <button
            onClick={onClose}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 9,
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: 0,
            }}
          >
            <img
              src={sceneImage}
              alt=""
              style={{ width: 30, height: 30, objectFit: 'cover', borderRadius: 2, filter: 'saturate(0.8)' }}
            />
            <span
              style={{
                fontFamily: font.mono,
                fontSize: 8.5,
                letterSpacing: 1.8,
                color: t.ash,
                textTransform: 'uppercase',
              }}
            >
              Back to season
            </span>
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            {sleep.mode.kind === 'minutes' && (
              <span style={{ fontFamily: font.mono, fontSize: 8.5, letterSpacing: 1.6, color: t.ember, fontVariantNumeric: 'tabular-nums' }}>
                {pad(sleep.remaining)}
              </span>
            )}
            <div style={{ fontFamily: font.mono, fontSize: 8.5, letterSpacing: 2, color: t.muted, textTransform: 'uppercase' }}>
              {player.sceneIndex + 1} / {chapter.scenes.length}
            </div>
            <button
              onClick={() => momentsStore.toggle(chapter.id, player.sceneIndex)}
              aria-label={momentSaved ? 'Remove saved moment' : 'Save this scene as a moment'}
              aria-pressed={momentSaved}
              title={momentSaved ? 'Saved moment' : 'Save moment'}
              style={{ border: 'none', background: 'transparent', color: momentSaved ? t.ember : t.ash, padding: 4, display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer', fontFamily: font.mono, fontSize: 7.5, letterSpacing: 0.8, textTransform: 'uppercase', whiteSpace: 'nowrap' }}
            >
              <BookmarkIcon size={15} color={momentSaved ? t.ember : t.ash} />
              {momentSaved ? 'Saved' : 'Save'}
            </button>
            <button
              onClick={() => setSheet(true)}
              aria-label="Listening settings"
              style={{
                border: `1px solid ${t.smoke}`,
                background: 'transparent',
                borderRadius: 2,
                padding: '5px 10px',
                fontFamily: font.mono,
                fontSize: 8.5,
                letterSpacing: 1.6,
                color: sleep.mode.kind !== 'off' || speed !== 1 || size !== 1 ? t.ember : t.ash,
                textTransform: 'uppercase',
                cursor: 'pointer',
              }}
            >
              {speed === 1 ? 'Aa' : `${speed}x`}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── the script, with the spoken sentences carrying the light ── */

function shownText(scene: Scene, lang: Lang) {
  if (lang === 'hi' && scene.textHi) return scene.textHi
  return scene.text
}

/**
 * Span of the scene that is playing, in seconds.
 *
 * The engine knows the true duration of every clip; this is the share of the
 * night that the current clip occupies, which is what the sentence estimate
 * needs. Falls back to an even split only when nothing is loaded yet.
 */
function playedLength(player: { duration: number; sceneShare?: number }, chapter: ChapterRef) {
  if (player.sceneShare) return player.sceneShare
  return player.duration > 0 ? player.duration / chapter.scenes.length : 0
}

/** Where a scene begins, as a fraction of the whole night. */
function sceneFraction(player: { sceneOffsets?: number[]; duration: number }, index: number) {
  const off = player.sceneOffsets
  if (!off || !player.duration) return 0
  return off[index] / player.duration
}

function SceneText({
  scene,
  lang,
  active,
  past,
  spoken,
  scale,
  live,
}: {
  scene: Scene
  lang: Lang
  active: boolean
  past: boolean
  spoken: number
  scale: number
  /** Whether the spoken sentence should be picked out. */
  live: boolean
}) {
  const text = shownText(scene, lang)
  const parts = splitSentences(text)

  const base: React.CSSProperties = {
    fontFamily: font.body,
    fontSize: (active ? 16.5 : 15) * scale,
    lineHeight: 1.92,
    fontWeight: active ? 400 : 300,
    margin: 0,
    transition: 'color 600ms ease',
    textAlign: 'left',
    // Long-form chapters keep their paragraph breaks; ordinary scenes have
    // no newlines, so this leaves their appearance unchanged.
    whiteSpace: 'pre-wrap',
  }

  // A single sentence is just a paragraph, and with the highlight off every
  // scene reads as one plain block.
  if (parts.length < 2 || !live) {
    return (
      <p dir="ltr" style={{ ...base, color: active ? t.bone : past ? t.muted : '#332F2A' }}>
        {text}
      </p>
    )
  }

  return (
    <p dir="ltr" style={base}>
      {parts.map((part, i) => (
        <span
          key={i}
          data-w={i}
          style={{
            color: !active ? (past ? t.muted : '#332F2A') : i === spoken ? t.bone : i < spoken ? '#7A776F' : '#43403A',
            transition: 'color 500ms ease',
          }}
        >
          {part}
          {i < parts.length - 1 ? ' ' : ''}
        </span>
      ))}
    </p>
  )
}

/* ── small pieces ── */

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ fontFamily: font.mono, fontSize: 8.5, letterSpacing: 2.4, color: t.muted, textTransform: 'uppercase', marginBottom: 9 }}>
        {label}
      </div>
      <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>{children}</div>
    </div>
  )
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      style={{
        border: `1px solid ${on ? `${t.ember}90` : t.smoke}`,
        background: on ? `${t.ember}18` : 'transparent',
        color: on ? t.ember : t.ash,
        borderRadius: 2,
        padding: '8px 13px',
        fontFamily: font.mono,
        fontSize: 9,
        letterSpacing: 1.4,
        textTransform: 'uppercase',
        cursor: 'pointer',
      }}
    >
      {children}
    </button>
  )
}

/**
 * Circular skip arrows.
 *
 * Both are built from the same two angles so they are exact mirrors of each
 * other: the arc always covers 300 degrees, leaving a gap where the arrowhead
 * sits. Forward runs clockwise and ends pointing down-right; back runs
 * counterclockwise and ends pointing down-left. The figure sits in the middle
 * of the ring at a size you can actually read.
 */
function SkipIcon({ seconds, dir }: { seconds: number; dir: 'back' | 'forward' }) {
  const R = 11.6
  const C = 17
  const rad = (deg: number) => (deg * Math.PI) / 180
  const at = (deg: number) => [C + R * Math.cos(rad(deg)), C + R * Math.sin(rad(deg))] as const

  // Forward: 300 degrees clockwise, ending at -60 (upper right).
  // Back: the mirror of that, counterclockwise, ending at 240 (upper left).
  const forward = dir === 'forward'
  const from = forward ? 0 : 180
  const to = forward ? 300 : 240
  const sweep = forward ? 1 : 0

  const [ax, ay] = at(from)
  const [bx, by] = at(to)
  const arc = `M${ax.toFixed(2)} ${ay.toFixed(2)} A${R} ${R} 0 1 ${sweep} ${bx.toFixed(2)} ${by.toFixed(2)}`

  // Arrowhead at the end of the arc, tangent to the direction of travel.
  const ang = rad(to)
  const tx = forward ? -Math.sin(ang) : Math.sin(ang)
  const ty = forward ? Math.cos(ang) : -Math.cos(ang)
  const nx = Math.cos(ang)
  const ny = Math.sin(ang)
  const tipX = bx + tx * 4
  const tipY = by + ty * 4
  const head = `${tipX.toFixed(2)},${tipY.toFixed(2)} ${(bx + nx * 2.7).toFixed(2)},${(by + ny * 2.7).toFixed(2)} ${(bx - nx * 2.7).toFixed(2)},${(by - ny * 2.7).toFixed(2)}`

  return (
    <span
      style={{
        position: 'relative',
        width: 38,
        height: 38,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flex: '0 0 auto',
      }}
    >
      <svg width="38" height="38" viewBox="0 0 34 34" fill="none" style={{ display: 'block' }} aria-hidden="true">
        <path d={arc} stroke="#8C8A85" strokeWidth="1.7" strokeLinecap="round" />
        <polygon points={head} fill="#8C8A85" />
      </svg>
      <span
        style={{
          position: 'absolute',
          fontFamily: font.mono,
          fontSize: 8.5,
          lineHeight: 1,
          letterSpacing: 0,
          color: t.ash,
          fontVariantNumeric: 'tabular-nums',
          marginTop: 1,
        }}
      >
        {seconds}
      </span>
    </span>
  )
}


const iconBtn: React.CSSProperties = {
  height: 34,
  minWidth: 34,
  padding: '0 8px',
  border: `1px solid rgba(232,226,214,0.16)`,
  borderRadius: 2,
  background: 'rgba(7,8,10,0.4)',
  backdropFilter: 'blur(6px)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
}

const plain: React.CSSProperties = { border: 'none', background: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: 0 }

const timeStyle: React.CSSProperties = {
  fontFamily: font.mono,
  fontSize: 9.5,
  letterSpacing: 0.8,
  color: t.muted,
  fontVariantNumeric: 'tabular-nums',
}

/**
 * Play/pause as one control rather than two glyphs swapping.
 *
 * The two icons sit on top of each other and cross-fade, while the button
 * itself gives a small settle. A hard swap reads as a flicker on a dark screen.
 */
function GlyphSwap({ on, a, b }: { on: boolean; a: React.ReactNode; b: React.ReactNode }) {
  return (
    <span style={{ position: 'relative', width: 23, height: 23, display: 'block' }}>
      {[{ k: 'a', node: a, vis: on }, { k: 'b', node: b, vis: !on }].map(({ k, node, vis }) => (
        <span
          key={k}
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: vis ? 1 : 0,
            transform: vis ? 'scale(1)' : 'scale(0.94)',
            transition: 'opacity 220ms ease, transform 220ms ease',
          }}
        >
          {node}
        </span>
      ))}
    </span>
  )
}

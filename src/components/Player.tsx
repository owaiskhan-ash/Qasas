import { useEffect, useMemo, useRef, useState } from 'react'
import type { ChapterRef, Scene } from '../data/stories'
import { asset, chapterNarrationLanguage, nextChapter, nextQueuedChapter, roman } from '../data/stories'
import { verseText } from '../data/verses'
import { sceneTiming } from '../data/seasonTimings'
import { speechWeight, splitSentences, splitStyledParagraphs, type SentenceRun } from '../lib/quotes'
import { usePlayer } from '../lib/usePlayer'
import { useDownloads, useImageUrl, useImageUrls } from '../lib/downloads'
import { useLang, LANGS, type Lang } from '../lib/lang'
import { font, t } from '../lib/theme'
import { useSleep, sleepStore } from '../lib/sleep'
import { usePrefs, prefsStore, scaleFor, type ScriptFont } from '../lib/prefs'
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
 * A scene may supply audio-aligned `[start, end]` sentence timings. When those
 * are unavailable, speech-weighted estimation keeps the highlight moving.
 */
function readingIndex(parts: string[], elapsed: number, duration: number, timings?: [number, number][]) {
  if (duration <= 0 || parts.length < 2) return 0
  if (timings && timings.length === parts.length) {
    const t = Math.max(0, elapsed)
    let best = 0
    for (let i = 0; i < timings.length; i++) {
      const [start, end] = timings[i]
      if (end <= start) continue
      if (t >= start - 0.04) best = i
      else break
    }
    return best
  }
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

function prefersReducedMotion() {
  try {
    return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch {
    return false
  }
}

export function Player({
  chapter,
  initialScene,
  autoPlayOnOpen = false,
  onClose,
  onShowChapters,
  onOpenChapter,
}: {
  chapter: ChapterRef
  initialScene?: number
  autoPlayOnOpen?: boolean
  onClose: () => void
  onShowChapters?: () => void
  onOpenChapter: (id: string) => void
}) {
  const player = usePlayer(chapter, initialScene, autoPlayOnOpen)
  const downloads = useDownloads()
  const { lang, setLang } = useLang()
  // A chapter can be published in one language before the other. Its script
  // must always match the recording that will actually play.
  const scriptLang: Lang = chapterNarrationLanguage(chapter, lang)
  const englishOnly = chapter.audioLanguages?.length === 1 && chapter.audioLanguages[0] === 'en'
  const { speed, size, scriptFont, autoplay: autoPlay, crossfade, highlight } = usePrefs()
  const sleep = useSleep()
  const keptList = useKept()
  const moments = useMoments()
  const queue = useQueue()
  const [sheet, setSheet] = useState(false)
  const [openVerse, setOpenVerse] = useState<{ loc: string; arabic: string; english?: string } | null>(null)
  const [share, setShare] = useState<'idle' | 'working' | 'shared' | 'downloaded' | 'failed'>('idle')
  const [offVoice, setOffVoice] = useState(false)
  const lastScene = useRef(-1)
  const lastSpoken = useRef<{ scene: number; index: number; lang: Lang; size: number; scriptFont: ScriptFont } | null>(null)
  const userScrollUntil = useRef(0)
  const textRef = useRef<HTMLDivElement>(null)

  const singleScene = chapter.scenes.length === 1
  const scene = chapter.scenes[player.sceneIndex] ?? chapter.scenes[0]
  // Audio-aligned sentence timings are optional; speech-weighted estimates
  // remain the fallback when a scene has no precomputed alignment.
  const chapterTiming = useMemo(() => sceneTiming(chapter.id, scriptLang), [chapter.id, scriptLang])
  const sceneSentences = chapterTiming?.scenes?.[player.sceneIndex]?.sentences
  const activeText = scene ? shownText(scene, scriptLang) : ''
  const activeParts = useMemo(() => splitSentences(activeText), [activeText])
  const activeSceneElapsed = player.elapsed - (player.sceneOffsets[player.sceneIndex] ?? 0)
  const activeSceneDuration = playedLength(player, chapter)
  const activeSpoken = useMemo(
    () => (highlight && scene ? readingIndex(activeParts, activeSceneElapsed, activeSceneDuration, sceneSentences) : -1),
    [highlight, scene, activeParts, activeSceneElapsed, activeSceneDuration, sceneSentences],
  )
  const momentSaved = moments.some((m) => m.chapterId === chapter.id && m.scene === player.sceneIndex)
  // Paintings already on the device are shown from there, so the night keeps
  // its pictures with no signal.
  const paintings = useImageUrls(chapter.scenes.map((s) => s.image))

  /**
   * Only the paintings around the current scene are mounted.
   *
   * The stage used to render every frame of the night at once. The scenes are
   * 520 KB of PNG each, so opening the heaviest night pulled 3.3 MB before the
   * narration began, and the browser decoded all of it. Two frames are kept
   * ahead so the next one has arrived by the time the crossfade starts, and the
   * previous one stays mounted because the outgoing painting has to be on
   * screen for the 1400ms fade — unmounting it would cut to black instead.
   *
   * This changes what is mounted, not what is held: downloads.focus() keeps
   * every painting of the open night warm in memory, so offline playback is
   * unaffected. Reading a frame back out of the blob store is a local read.
   */
  const mounted = useMemo(() => {
    const keep = new Set<number>()
    for (let i = player.sceneIndex - 1; i <= player.sceneIndex + 2; i++) {
      if (i >= 0 && i < chapter.scenes.length) keep.add(i)
    }
    return keep
  }, [player.sceneIndex, chapter.scenes.length])

  const sceneImage = useImageUrl(scene?.image ?? 'stars.png')
  const next = useMemo(() => nextChapter(chapter.id), [chapter.id])
  const queuedNext = nextQueuedChapter(chapter, queue)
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
      const top = panel.scrollTop + (nodeRect.top - panelRect.top) - 16
      // Scroll as far as is useful and no further. Past this the browser would
      // clamp anyway, but easing toward an impossible value made the tail of
      // the last scene stop short of the bottom of the panel.
      const max = Math.max(0, panel.scrollHeight - panel.clientHeight)
      panel.scrollTo({
        top: Math.min(Math.max(0, top), max),
        behavior: first ? 'auto' : 'smooth',
      })
      setOffVoice(false)
    }
    if (!first) void tick()
  }, [player.sceneIndex])

  // Keep the lit sentence in view through a long single-scene recording, where
  // sceneIndex stays at zero for the whole narration.
  useEffect(() => {
    if (!highlight || !player.ready || activeSpoken < 0) {
      // Reset this transient scroll indicator when highlighting is unavailable.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setOffVoice(false)
      return
    }
    const panel = textRef.current
    const node = panel?.querySelector<HTMLElement>(`[data-s="${player.sceneIndex}"] [data-w="${activeSpoken}"]`)
    if (!panel || !node) return

    const prev = lastSpoken.current
    const initial = !prev
    const sceneChanged = !prev || prev.scene !== player.sceneIndex
    const contextChanged = !!prev && (prev.lang !== scriptLang || prev.size !== size || prev.scriptFont !== scriptFont)
    const jumped = !!prev && !sceneChanged && Math.abs(activeSpoken - prev.index) > 3
    lastSpoken.current = { scene: player.sceneIndex, index: activeSpoken, lang: scriptLang, size, scriptFont }

    // On multi-scene chapters, let the scene-level scroll own the start of a newly entered scene.
    if (!singleScene && sceneChanged && activeSpoken === 0) return

    if (initial || jumped || contextChanged) {
      userScrollUntil.current = 0
    } else if (Date.now() < userScrollUntil.current) {
      return
    }

    const panelRect = panel.getBoundingClientRect()
    const nodeRect = node.getBoundingClientRect()
    const viewH = panel.clientHeight
    if (viewH <= 0) return

    const relTop = nodeRect.top - panelRect.top
    const relBottom = nodeRect.bottom - panelRect.top
    const anchor = Math.min(60, Math.max(28, viewH * 0.22))
    const topLimit = 22
    const bottomLimit = singleScene ? viewH * 0.64 : viewH * 0.8
    const tallSentence = nodeRect.height > viewH * 0.52

    const outOfBand = relTop < topLimit || relBottom > bottomLimit || (tallSentence && relTop > anchor + 16)
    if (!outOfBand && !contextChanged) {
      setOffVoice(false)
      return
    }
    if (initial && activeSpoken === 0 && relTop >= 0 && relBottom <= viewH) {
      setOffVoice(false)
      return
    }

    const max = Math.max(0, panel.scrollHeight - viewH)
    const target = Math.min(Math.max(0, panel.scrollTop + relTop - anchor), max)
    setOffVoice(false)
    if (Math.abs(target - panel.scrollTop) < 2) return

    const farJump = Math.abs(target - panel.scrollTop) > viewH * 1.5
    const instant = initial || contextChanged || farJump || prefersReducedMotion()
    panel.scrollTo({ top: target, behavior: instant ? 'auto' : 'smooth' })
  }, [highlight, player.ready, player.sceneIndex, activeSpoken, scriptLang, size, scriptFont, singleScene])

  const snapToVoice = () => {
    userScrollUntil.current = 0
    setOffVoice(false)
    const panel = textRef.current
    const node = panel?.querySelector<HTMLElement>(`[data-s="${player.sceneIndex}"] [data-w="${activeSpoken}"]`)
    if (!panel || !node) return
    const viewH = panel.clientHeight
    const relTop = node.getBoundingClientRect().top - panel.getBoundingClientRect().top
    const anchor = Math.min(60, Math.max(28, viewH * 0.22))
    const max = Math.max(0, panel.scrollHeight - viewH)
    panel.scrollTo({
      top: Math.min(Math.max(0, panel.scrollTop + relTop - anchor), max),
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    })
  }

  const checkVoiceInView = () => {
    if (!highlight || activeSpoken < 0) {
      if (offVoice) setOffVoice(false)
      return
    }
    const panel = textRef.current
    const node = panel?.querySelector<HTMLElement>(`[data-s="${player.sceneIndex}"] [data-w="${activeSpoken}"]`)
    if (!panel || !node) return
    const pr = panel.getBoundingClientRect()
    const nr = node.getBoundingClientRect()
    const isOff = nr.bottom < pr.top + 12 || nr.top > pr.bottom - 18
    setOffVoice(isOff && Date.now() < userScrollUntil.current + 1500)
  }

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
  const readerFont = scriptFont === 'sans' ? font.body : font.script

  return (
    <div style={{ position: 'absolute', inset: 0, background: t.ink, display: 'flex', flexDirection: 'column', zIndex: 40 }}>
      {/* ══ the frame ══ */}
      <div
        className="q-stage"
        style={{
          position: 'relative',
          flex: '0 0 auto',
          height: singleScene ? 'clamp(210px, 32vh, 276px)' : 'clamp(240px, 36.5vh, 320px)',
          background: t.ink,
          overflow: 'hidden',
        }}
      >
        {chapter.scenes.map((s, i) =>
          mounted.has(i) ? (
            <img
              key={i}
              src={paintings[i]}
              alt={s.alt}
              decoding="async"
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
          ) : null,
        )}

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
            // vignette, plus the frame's own bevel: lit along the top edge,
            // shaded along the bottom, so the painting reads as set into it.
            boxShadow:
              'inset 0 0 120px 40px rgba(0,0,0,0.85), inset 0 1px 0 rgba(232,226,214,0.09), inset 0 -1px 0 rgba(0,0,0,0.9)',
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
          className="q-fg-mid"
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
            {englishOnly && <span
              aria-label="English narration only"
              style={{ fontFamily: font.mono, fontSize: 8.5, letterSpacing: 1.4, color: t.ash }}
            >EN</span>}
            {/* Alternative languages: only tracks actually available here. */}
            {!englishOnly && LANGS.filter((l) => l !== lang && (!chapter.audioLanguages || chapter.audioLanguages.includes(l))).map((alt) => (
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
        <div className="q-fg-near" style={{ position: 'absolute', left: 22, right: 22, bottom: 12 }}>
          <div style={{ fontFamily: font.mono, fontSize: 9, letterSpacing: 3, color: t.ember, textTransform: 'uppercase', marginBottom: 8 }}>
            Chapter {roman[chapter.index]} · {scene?.caption}
          </div>
          <h1 style={{ fontFamily: font.display, fontSize: 36, lineHeight: 1.05, color: t.bone, margin: 0, letterSpacing: -0.8 }}>
            {chapter.title}{chapter.narrationCredit && <span className="narration-title-credit">{chapter.narrationCredit}</span>}
          </h1>
        </div>
      </div>

      {/* ══ the script ══ */}
      <div className="script-stage">
        <div
          ref={textRef}
          data-script-panel="true"
          className="script-panel"
          onWheel={() => {
            userScrollUntil.current = Date.now() + 4500
          }}
          onTouchMove={() => {
            userScrollUntil.current = Date.now() + 4500
          }}
          onScroll={checkVoiceInView}
        >
          <div className="script-measure">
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
                {englishOnly ? 'This chapter is narrated in English' : 'Hinglish audio is not ready · showing the English script and narration'}
              </div>
            )}
            {chapter.scenes.map((s, i) => {
              const active = i === player.sceneIndex
              const past = i < player.sceneIndex
              const spoken = active ? activeSpoken : -1
              const revealable = active
                ? s.refs.flatMap((r) => {
                    if (r.degree !== 'quran') return []
                    const arabic = verseText(r.loc)
                    if (!arabic) return []
                    const isSeeded = !!(s.verse && r.loc === s.verse.ref.replace(/^Qur[’']an\s+/, ''))
                    return [{ loc: r.loc, arabic, isSeeded }]
                  })
                : []
              const revealableLocs = new Set(revealable.map((v) => v.loc))
              // A single-scene script may cite a verse range; show the range once as
              // the card heading instead of listing each verse as a separate tag.
              const otherRefs = active
                ? s.refs.filter((r) =>
                    singleScene ? r.degree !== 'quran' : !(r.degree === 'quran' && revealableLocs.has(r.loc)),
                  )
                : []
              const hasSources = active && (revealable.length > 0 || otherRefs.length > 0 || (singleScene && !!s.caption))

              return (
                <div
                  key={i}
                  data-s={i}
                  data-scene-active={!singleScene && active ? 'true' : undefined}
                  data-scene-past={!singleScene && past ? 'true' : undefined}
                  className={singleScene ? 'script-single' : 'script-scene'}
                  onClick={singleScene ? undefined : () => player.jumpToScene(i)}
                >
                  {!singleScene && (
                    <div className="script-scene__kicker">
                      <span className="script-scene__num">{String(i + 1).padStart(2, '0')}</span>
                      <span className="script-scene__dot" aria-hidden="true" />
                      <span>{s.caption}</span>
                    </div>
                  )}
                  <SceneText
                    scene={s}
                    lang={scriptLang}
                    active={active}
                    past={past}
                    spoken={spoken}
                    scale={scale}
                    scriptFont={scriptFont}
                    singleScene={singleScene}
                    live={active && highlight}
                  />
                  {hasSources && (
                    <div className="script-sources">
                      {otherRefs.length > 0 && <RefRow refs={otherRefs} />}
                      {singleScene ? (
                        <div className="script-verses-card q-raise-1" style={{ marginTop: otherRefs.length > 0 ? 10 : 0 }}>
                          <div
                            className="script-verses-card__head"
                            style={{ marginBottom: revealable.length > 0 ? 11 : 0 }}
                          >
                            <span>{s.caption || 'Qur’an verses'}</span>
                            <span>{revealable.length > 0 ? 'Tap verse to reveal' : 'Source range'}</span>
                          </div>
                          {revealable.length > 0 && (
                            <div className="script-verses-grid">
                              {revealable.map((v) => (
                                <button
                                  key={v.loc}
                                  type="button"
                                  className="script-verse-chip q-chip"
                                  aria-label={`Reveal the verse ${v.loc}`}
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    revealVerse(v.loc, v.arabic, v.isSeeded ? s.verse?.english : undefined)
                                  }}
                                >
                                  Qur’an {v.loc}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      ) : revealable.length >= 3 ? (
                        <div className="script-verses-card q-raise-1" style={{ marginTop: otherRefs.length > 0 ? 10 : 0 }}>
                          <div className="script-verses-card__head">
                            <span>Qur’an verses</span>
                            <span>Tap to reveal</span>
                          </div>
                          <div className="script-verses-grid">
                            {revealable.map((v) => (
                              <button
                                key={v.loc}
                                type="button"
                                className="script-verse-chip q-chip"
                                aria-label={`Reveal the verse ${v.loc}`}
                                onClick={(e) => {
                                  e.stopPropagation()
                                  revealVerse(v.loc, v.arabic, v.isSeeded ? s.verse?.english : undefined)
                                }}
                              >
                                {v.loc}
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : (
                        revealable.map((v, vIdx) => (
                          <button
                            key={v.loc}
                            type="button"
                            data-seeded={v.isSeeded ? 'true' : undefined}
                            className="script-verse-btn q-chip"
                            style={{ marginTop: vIdx === 0 && otherRefs.length === 0 ? 0 : 8 }}
                            onClick={(e) => {
                              e.stopPropagation()
                              revealVerse(v.loc, v.arabic, v.isSeeded ? s.verse?.english : undefined)
                            }}
                          >
                            <span className="script-verse-btn__label">
                              <span className="script-verse-btn__dot" aria-hidden="true" />
                              Qur’an {v.loc}
                            </span>
                            <span className="script-verse-btn__hint">
                              Reveal verse
                              <ChevronRight size={12} color={t.ember} />
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
              )
            })}

            {chapter.leftOut && (
              <div className="script-leftout q-raise-1">
                <div className="script-leftout__head">What we left out</div>
                {chapter.leftOut.map((l, i) => (
                  <div key={i} className="script-leftout__item">
                    <div
                      style={{
                        fontFamily: readerFont,
                        fontSize: (scriptFont === 'serif' ? 14.5 : 13.5) * scale,
                        color: '#E8E2D6',
                        lineHeight: 1.55,
                        fontWeight: 500,
                      }}
                    >
                      {l.claim}
                    </div>
                    <div
                      style={{
                        fontFamily: readerFont,
                        fontSize: (scriptFont === 'serif' ? 13.5 : 12.5) * scale,
                        color: '#969084',
                        lineHeight: 1.65,
                        marginTop: 4,
                        fontWeight: 400,
                      }}
                    >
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
                type="button"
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
                type="button"
                className="script-next-btn q-raise-1 q-press"
                onClick={() => {
                  if (queuedNext?.id === upNext.id) queueStore.take(upNext.id)
                  onOpenChapter(upNext.id)
                }}
              >
                <span>{queuedNext ? 'Queued next' : 'Next chapter'} · {upNext.title}</span>
                <NextIcon size={13} color={t.ember} />
              </button>
            )}
          </div>
        </div>
        {offVoice && (
          <button type="button" className="script-follow-pill" onClick={snapToVoice}>
            <span className="script-follow-pill__dot" aria-hidden="true" />
            Follow voice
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
              fontFamily: font.script,
              fontStyle: openVerse.english ? 'italic' : 'normal',
              fontSize: openVerse.english ? 17 : 15,
              lineHeight: 1.8,
              color: '#C7BFB0',
              textAlign: 'center',
              fontWeight: 400,
              maxWidth: 330,
            }}
          >
            {openVerse.english ?? 'The verse as it stands in the Uthmanic text.'}
          </div>
          <div className="vrs vrs-4" style={{ marginTop: 26, fontFamily: font.mono, fontSize: 9, letterSpacing: 3, color: `${t.ember}90`, textTransform: 'uppercase' }}>
            Qur’an {openVerse.loc}
          </div>
          {chapter.storyId === 'iblis' && <a
            className="text-link"
            href={`https://quran.com/${openVerse.loc.replace(':', '/')}`}
            target="_blank"
            rel="noreferrer"
            onClick={(event) => event.stopPropagation()}
            style={{ marginTop: 10, textDecoration: 'underline' }}
          >Open Qur’an {openVerse.loc}</a>}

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
            background: 'rgba(4,4,5,0.42)',
            zIndex: 55,
            display: 'flex',
            alignItems: 'flex-end',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              background: '#0E1014',
              borderTop: '1px solid #292722',
              borderRadius: '14px 14px 0 0',
              padding: '18px 22px calc(20px + env(safe-area-inset-bottom))',
              animation: prefersReducedMotion() ? 'none' : 'sheetUp 300ms cubic-bezier(.2,.7,.2,1) both',
            }}
            className="q-sheet"
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <span style={{ fontFamily: font.mono, fontSize: 9, letterSpacing: 3, color: t.ash, textTransform: 'uppercase' }}>
                Reading &amp; Sleep
              </span>
              <button onClick={() => setSheet(false)} aria-label="Close" style={{ ...iconBtn, width: 30, height: 30 }}>
                <CloseIcon size={13} color={t.ash} />
              </button>
            </div>

            <Row label="Font">
              {([
                { id: 'serif', label: 'Serif' },
                { id: 'sans', label: 'Sans' },
              ] as const).map((f) => (
                <Chip
                  key={f.id}
                  on={scriptFont === f.id}
                  onClick={() => {
                    prefsStore.set('scriptFont', f.id)
                    void tick()
                  }}
                >
                  {f.label}
                </Chip>
              ))}
            </Row>

            <Row label="Text size">
              {([
                { id: 0, label: 'Small' },
                { id: 1, label: 'Normal' },
                { id: 2, label: 'Large' },
              ] as const).map((sz) => (
                <Chip
                  key={sz.id}
                  on={size === sz.id}
                  onClick={() => {
                    prefsStore.setSize(sz.id)
                    void tick()
                  }}
                >
                  {sz.label}
                </Chip>
              ))}
            </Row>

            <Row label="Follow voice">
              <Chip
                on={highlight}
                onClick={() => {
                  prefsStore.set('highlight', true)
                  void tick()
                }}
              >
                On
              </Chip>
              <Chip
                on={!highlight}
                onClick={() => {
                  prefsStore.set('highlight', false)
                  void tick()
                }}
              >
                Off
              </Chip>
            </Row>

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

            <div style={{ fontFamily: font.body, fontSize: 11.5, color: t.muted, lineHeight: 1.65, marginTop: 10, fontWeight: 300 }}>
              {prefsStore.get().fade
                ? `A sleep timer fades the last ${player.fadeSeconds} seconds out rather than cutting.`
                : 'A sleep timer stops playback at the mark.'}
              {sleepNight ? ' Set to end with this chapter, so nothing follows you into the next.' : ''}
              {' '}Playback speed and reverb are in Settings.
            </div>
          </div>
        </div>
      )}

      {/* ══ transport ══ */}
      <div style={{ flex: '0 0 auto', padding: '6px 22px calc(16px + env(safe-area-inset-bottom))', background: t.ink, boxShadow: 'inset 0 1px 0 rgba(232,226,214,0.045)' }}>
        {/* scene ticks */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={timeStyle}>{pad(player.elapsed)}</span>
          <div
            role="slider"
            aria-label="Chapter progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(player.progress * 100)}
            onClick={(e) => {
              userScrollUntil.current = 0
              const r = e.currentTarget.getBoundingClientRect()
              if (r.width > 0) player.seek((e.clientX - r.left) / r.width)
            }}
            style={{ flex: 1, height: 26, display: 'flex', alignItems: 'center', cursor: 'pointer', position: 'relative' }}
          >
            {/* the groove is cut into the panel; the ember lies proud of it */}
            <div
              style={{
                position: 'relative',
                height: 2,
                width: '100%',
                background: '#211F1B',
                boxShadow: 'inset 0 1px 1px rgba(0,0,0,0.9), 0 1px 0 rgba(232,226,214,0.05)',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: `${Math.max(0.5, player.progress * 100)}%`,
                  background: t.ember,
                  boxShadow: `0 0 9px -2px ${t.ember}90, inset 0 1px 0 rgba(232,226,214,0.4)`,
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

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26, marginTop: 8, perspective: 900 }}>
          <button
            onClick={() => {
              userScrollUntil.current = 0
              player.skip(-15)
            }}
            style={plain}
            aria-label="Back 15 seconds"
          >
            <SkipIcon seconds={15} dir="back" />
          </button>
          <button
            onClick={player.toggle}
            aria-label={player.playing ? 'Pause' : 'Play'}
            className="q-press"
            style={{
              width: 60,
              height: 60,
              borderRadius: '50%',
              border: `1px solid ${t.ember}60`,
              backgroundColor: 'rgba(14,16,19,0.55)',
              // The dome: light on the upper rim, shade pooled beneath it.
              backgroundImage:
                'radial-gradient(118% 118% at 50% 6%, rgba(232,226,214,0.12), rgba(0,0,0,0) 54%), linear-gradient(180deg, rgba(23,26,30,0.9), rgba(7,8,10,0.95))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              position: 'relative',
              transform: 'translateZ(18px)',
              boxShadow: [
                'inset 0 1px 0 rgba(232,226,214,0.18)',
                'inset 0 -8px 15px -9px rgba(0,0,0,0.95)',
                '0 2px 4px rgba(0,0,0,0.7)',
                '0 16px 28px -15px rgba(0,0,0,0.95)',
                player.playing
                  ? `0 0 26px -6px ${t.ember}80`
                  : `inset 0 0 22px -12px ${t.ember}`,
              ].join(', '),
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
          <button
            onClick={() => {
              userScrollUntil.current = 0
              player.skip(30)
            }}
            style={plain}
            aria-label="Forward 30 seconds"
          >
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
            onClick={onShowChapters ?? onClose}
            aria-label="View this story’s chapters"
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
              className="q-art"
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
              Chapters
            </span>
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            {sleep.mode.kind === 'minutes' && (
              <span style={{ fontFamily: font.mono, fontSize: 8.5, letterSpacing: 1.6, color: t.ember, fontVariantNumeric: 'tabular-nums' }}>
                {pad(sleep.remaining)}
              </span>
            )}
            <div style={{ fontFamily: font.mono, fontSize: 8.5, letterSpacing: 1.8, color: t.muted, textTransform: 'uppercase', fontVariantNumeric: 'tabular-nums' }}>
              {singleScene ? `${Math.round(player.progress * 100)}%` : `${player.sceneIndex + 1} / ${chapter.scenes.length}`}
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
              className="q-chip"
              style={{
                border: `1px solid ${sleep.mode.kind !== 'off' || speed !== 1 || size !== 1 || scriptFont !== 'serif' ? `${t.ember}70` : '#28292D'}`,
                background: '#101216',
                borderRadius: 6,
                padding: speed === 1 ? '4px 10px' : '5px 9px',
                fontFamily: speed === 1 ? readerFont : font.mono,
                fontSize: speed === 1 ? 12 : 8.5,
                letterSpacing: speed === 1 ? 0.3 : 1.2,
                color: sleep.mode.kind !== 'off' || speed !== 1 || size !== 1 || scriptFont !== 'serif' ? t.ember : '#C6C0B4',
                cursor: 'pointer',
                lineHeight: 1.2,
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

function renderWithHonorific(text: string) {
  if (!text.includes('ﷺ')) return text
  const parts = text.split('ﷺ')
  return parts.map((chunk, i) => (
    <span key={i}>
      {chunk}
      {i < parts.length - 1 && <span className="script-honorific">ﷺ</span>}
    </span>
  ))
}

function renderRuns(runs: SentenceRun[]) {
  return runs.map((run, idx) =>
    run.quoted ? (
      <span key={idx} className="script-quote">
        {renderWithHonorific(run.text)}
      </span>
    ) : (
      <span key={idx}>{renderWithHonorific(run.text)}</span>
    ),
  )
}

function SceneText({
  scene,
  lang,
  active,
  past,
  spoken,
  scale,
  scriptFont,
  singleScene,
  live,
}: {
  scene: Scene
  lang: Lang
  active: boolean
  past: boolean
  spoken: number
  scale: number
  scriptFont: ScriptFont
  singleScene: boolean
  /** Whether the spoken sentence should be picked out. */
  live: boolean
}) {
  const text = shownText(scene, lang)
  const paragraphs = useMemo(() => splitStyledParagraphs(text), [text])
  const totalSentences = useMemo(() => paragraphs.reduce((n, p) => n + p.sentences.length, 0), [paragraphs])

  const isSerif = scriptFont === 'serif'
  const baseSize = isSerif ? (active ? 17.5 : 15.6) : active ? 16.2 : 14.8
  const base: React.CSSProperties = {
    fontFamily: isSerif ? font.script : font.body,
    fontSize: baseSize * scale,
    lineHeight: isSerif ? 1.76 : 1.82,
    letterSpacing: isSerif ? '0.006em' : '0.002em',
    fontWeight: isSerif ? (active ? 390 : 350) : active ? 400 : 330,
  }

  // A single sentence is just a paragraph, and with the highlight off every
  // paragraph reads as calm literary prose while keeping paragraph breaks and quote styling.
  if (totalSentences < 2 || !live) {
    return (
      <div>
        {paragraphs.map((para, pIdx) => {
          const gap = pIdx < paragraphs.length - 1 ? (para.standaloneQuote ? 16 : 13) * scale : 0
          return (
            <p
              key={pIdx}
              dir="ltr"
              data-plain-active={active ? 'true' : undefined}
              className={para.standaloneQuote && singleScene ? 'script-para script-para--quote' : 'script-para'}
              style={{
                ...base,
                fontSize: (para.standaloneQuote && singleScene ? baseSize * 1.04 : baseSize) * scale,
                marginBottom: gap,
                color: active ? '#F0EAE0' : past ? '#857F75' : '#5E5951',
              }}
            >
              {para.sentences.map((s, sIdx) => (
                <span key={s.index} data-w={s.index}>
                  {renderRuns(s.runs)}
                  {sIdx < para.sentences.length - 1 ? ' ' : ''}
                </span>
              ))}
            </p>
          )
        })}
      </div>
    )
  }

  return (
    <div>
      {paragraphs.map((para, pIdx) => {
        const paraActive = active && para.sentences.some((s) => s.index === spoken)
        const nextIsQuote = paragraphs[pIdx + 1]?.standaloneQuote
        const gap =
          pIdx < paragraphs.length - 1
            ? (para.standaloneQuote || nextIsQuote ? 16 : 12) * scale
            : 0
        return (
          <p
            key={pIdx}
            dir="ltr"
            data-para-active={paraActive ? 'true' : undefined}
            className={para.standaloneQuote && singleScene ? 'script-para script-para--quote' : 'script-para'}
            style={{
              ...base,
              fontSize: (para.standaloneQuote && singleScene ? baseSize * 1.04 : baseSize) * scale,
              marginBottom: gap,
            }}
          >
            {para.sentences.map((s, sIdx) => {
              const state = s.index === spoken ? 'active' : s.index < spoken ? 'past' : 'upcoming'
              return (
                <span
                  key={s.index}
                  data-w={s.index}
                  data-state={state}
                  data-active={active && s.index === spoken ? 'true' : undefined}
                  className="script-sentence"
                >
                  {renderRuns(s.runs)}
                  {sIdx < para.sentences.length - 1 ? ' ' : ''}
                </span>
              )
            })}
          </p>
        )
      })}
    </div>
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
      type="button"
      aria-pressed={on}
      onClick={onClick}
      style={{
        border: `1px solid ${on ? `${t.ember}90` : '#28292D'}`,
        background: on ? `${t.ember}1E` : '#111317',
        color: on ? '#E5C374' : '#B2ACA0',
        borderRadius: 6,
        padding: '8px 13px',
        fontFamily: font.mono,
        fontSize: 9,
        letterSpacing: 1.4,
        textTransform: 'uppercase',
        cursor: 'pointer',
      }}
      className="q-chip"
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
  backgroundColor: 'rgba(7,8,10,0.4)',
  // A chip of frosted glass sitting proud of the painting behind it: light
  // caught along the top edge, a soft cast under the bottom one.
  backgroundImage:
    'linear-gradient(178deg, rgba(232,226,214,0.09), rgba(232,226,214,0.015) 42%, rgba(0,0,0,0.18))',
  boxShadow:
    '0 1px 2px rgba(0,0,0,0.6), 0 8px 18px -10px rgba(0,0,0,0.95), inset 0 -1px 0 rgba(0,0,0,0.5)',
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

import { useEffect, useMemo, useRef, useState } from 'react'
import type { ChapterRef } from '../data/stories'
import { asset, nextChapter } from '../data/stories'
import { verseText } from '../data/verses'
import { usePlayer } from '../lib/usePlayer'
import { useLang } from '../lib/lang'
import { font, t } from '../lib/theme'
import { RefRow } from './RefTag'
import { BackIcon, NextIcon, PauseIcon, PlayIcon, PrevIcon, ChevronRight } from './Icons'

const pad = (s: number) => `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, '0')}`
const roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII']

export function Player({
  chapter,
  onClose,
  onOpenChapter,
}: {
  chapter: ChapterRef
  onClose: () => void
  onOpenChapter: (id: string) => void
}) {
  const player = usePlayer(chapter)
  const { lang, setLang } = useLang()
  const [cast, setCast] = useState(false)
  const [openVerse, setOpenVerse] = useState<{ loc: string; arabic: string } | null>(null)
  const lastScene = useRef(-1)
  const textRef = useRef<HTMLDivElement>(null)

  const scene = chapter.scenes[player.sceneIndex] ?? chapter.scenes[0]
  const next = useMemo(() => nextChapter(chapter.id), [chapter.id])

  useEffect(() => {
    if (lastScene.current === player.sceneIndex) return
    lastScene.current = player.sceneIndex
    textRef.current
      ?.querySelector<HTMLElement>(`[data-s="${player.sceneIndex}"]`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [player.sceneIndex])

  const isLast = player.sceneIndex === chapter.scenes.length - 1

  // When a night ends, wait a beat (so the last line lands) then move on.
  const [autoPlay, setAutoPlay] = useState(() => {
    try {
      return localStorage.getItem('qasas.autoplay') !== '0'
    } catch {
      return true
    }
  })
  const finished = player.ready && !player.playing && player.progress >= 0.999
  const advanced = useRef(false)

  useEffect(() => {
    if (!finished || !next || !autoPlay || advanced.current) return
    advanced.current = true
    const timer = setTimeout(() => onOpenChapter(next.id), 2200)
    return () => clearTimeout(timer)
  }, [finished, next, autoPlay, onOpenChapter])

  const toggleAutoPlay = () => {
    setAutoPlay((v) => {
      try {
        localStorage.setItem('qasas.autoplay', v ? '0' : '1')
      } catch {
        /* ignore */
      }
      return !v
    })
  }

  return (
    <div style={{ position: 'absolute', inset: 0, background: t.ink, display: 'flex', flexDirection: 'column', zIndex: 40 }}>
      {/* ══ the frame ══ */}
      <div style={{ position: 'relative', flex: '0 0 auto', height: '48vh', background: '#000' }}>
        {chapter.scenes.map((s, i) => (
          <img
            key={i}
            src={asset(s.image)}
            alt={s.alt}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              opacity: i === player.sceneIndex ? 1 : 0,
              transform: i === player.sceneIndex ? 'scale(1.06)' : 'scale(1.12)',
              transition: 'opacity 1400ms cubic-bezier(.4,0,.1,1), transform 16000ms linear',
              filter: 'saturate(0.9) contrast(1.06)',
            }}
          />
        ))}

        {/* heavy cinematic grading */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(to top, #07080A 1%, rgba(7,8,10,0.72) 26%, rgba(7,8,10,0.05) 62%, rgba(7,8,10,0.7) 100%)',
            pointerEvents: 'none',
          }}
        />
        {/* vignette */}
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
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button onClick={() => setCast((v) => !v)} aria-label="Cast" style={iconBtn}>
              <span style={{ fontFamily: font.mono, fontSize: 9, letterSpacing: 1.6, textTransform: 'uppercase', color: cast ? t.ember : t.ash }}>
                Cast
              </span>
            </button>
            {/* language switch, always visible: shows the language you can switch TO */}
            <button
              onClick={() => setLang(lang === 'ur' ? 'en' : 'ur')}
              aria-label="Switch narration language"
              style={{
                ...iconBtn,
                padding: '0 13px',
                border: `1px solid ${t.ember}80`,
                background: `${t.ember}14`,
                gap: 6,
              }}
            >
              <span style={{ fontFamily: font.mono, fontSize: 8.5, letterSpacing: 1.4, color: t.ash, textTransform: 'uppercase' }}>
                {lang === 'ur' ? 'EN' : 'اردو'}
              </span>
            </button>
          </div>
        </div>

        {/* bottom meta */}
        <div style={{ position: 'absolute', left: 22, right: 22, bottom: 18 }}>
          <div style={{ fontFamily: font.mono, fontSize: 9, letterSpacing: 3, color: t.ember, textTransform: 'uppercase', marginBottom: 10 }}>
            Night {roman[chapter.index]} · {scene?.caption}
          </div>
          <h1 style={{ fontFamily: font.display, fontSize: 40, lineHeight: 1, color: t.bone, margin: 0, letterSpacing: -0.8 }}>
            {chapter.title}
          </h1>
        </div>
      </div>

      {/* ══ the script ══ */}
      <div ref={textRef} style={{ flex: 1, overflowY: 'auto', padding: '26px 24px 10px', scrollbarWidth: 'none' }}>
        {cast && (
          <div
            style={{
              border: `1px solid ${t.smoke}`,
              background: t.coal,
              borderRadius: 2,
              padding: '14px 16px',
              marginBottom: 24,
              fontFamily: font.mono,
              fontSize: 10,
              lineHeight: 2.1,
              letterSpacing: 1.1,
              color: t.ash,
            }}
          >
            <div style={{ color: t.bone, letterSpacing: 2.4, marginBottom: 8, textTransform: 'uppercase' }}>Season Cast</div>
            Narrator · <span style={{ color: t.bone }}>Qasas</span>
            <br />
            {chapter.storyTitle} · <span style={{ color: t.bone }}>{chapter.kicker}</span>
            <br />
            Recitation · <span style={{ color: t.ember }}>human reciter</span>
            <br />
            Language · <span style={{ color: t.bone }}>{lang === 'ur' ? 'Urdu' : 'English'}</span>
          </div>
        )}

        {chapter.scenes.map((s, i) => {
          const active = i === player.sceneIndex
          const past = i < player.sceneIndex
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
              <p
                key={active ? 'a' : 'i'}
                dir={lang === 'ur' && s.textUr ? 'rtl' : 'ltr'}
                style={{
                  fontFamily: lang === 'ur' && s.textUr ? font.urdu : font.body,
                  fontSize: lang === 'ur' && s.textUr ? (active ? 19 : 17) : active ? 16.5 : 15,
                  lineHeight: lang === 'ur' && s.textUr ? 2.35 : 1.92,
                  fontWeight: active ? 400 : 300,
                  color: active ? t.bone : past ? '#4A4844' : '#332F2A',
                  margin: 0,
                  transition: 'color 700ms ease',
                  textAlign: lang === 'ur' && s.textUr ? 'right' : 'left',
                }}
              >
                {lang === 'ur' && s.textUr ? s.textUr : s.text}
              </p>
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
                          setOpenVerse({ loc: r.loc, arabic })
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
                <div style={{ fontFamily: font.body, fontSize: 12.5, color: '#5C5A56', lineHeight: 1.65, marginTop: 3, fontWeight: 300 }}>
                  {l.reason}
                </div>
              </div>
            ))}
          </div>
        )}

        {isLast && next && autoPlay && (
          <div
            style={{
              fontFamily: font.mono,
              fontSize: 8.5,
              letterSpacing: 2,
              color: '#57554F',
              textTransform: 'uppercase',
              textAlign: 'center',
              marginBottom: 10,
            }}
          >
            Continues automatically
          </div>
        )}
        {next && (
          <button
            onClick={toggleAutoPlay}
            style={{
              width: '100%',
              border: 'none',
              background: 'transparent',
              color: autoPlay ? t.ember : '#57554F',
              padding: '4px 0 12px',
              fontFamily: font.mono,
              fontSize: 8.5,
              letterSpacing: 2,
              textTransform: 'uppercase',
              cursor: 'pointer',
            }}
          >
            Autoplay next night: {autoPlay ? 'on' : 'off'}
          </button>
        )}
        {isLast && next && (
          <button
            onClick={() => onOpenChapter(next.id)}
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
            <span>Night {roman[next.index]} · {next.title}</span>
            <NextIcon size={13} color={t.ember} />
          </button>
        )}
      </div>

      {/* ══ verse overlay ══ */}
      {openVerse && (
        <div
          onClick={() => setOpenVerse(null)}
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
            animation: 'fadeIn 1200ms ease both',
          }}
        >
          <div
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
          <div style={{ width: 26, height: 1, background: `${t.ember}60`, margin: '28px 0' }} />
          <div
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
            {scene?.verse && scene.verse.ref.replace('Qur’an ', '') === openVerse.loc
              ? scene.verse.english
              : 'Tap and hold the verse number to read it in full.'}
          </div>
          <div style={{ marginTop: 30, fontFamily: font.mono, fontSize: 9, letterSpacing: 3, color: `${t.ember}90`, textTransform: 'uppercase' }}>
            Qur’an {openVerse.loc}
          </div>
        </div>
      )}

      {/* ══ transport ══ */}
      <div style={{ flex: '0 0 auto', padding: '8px 24px 24px', background: t.ink }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={timeStyle}>{pad(player.elapsed)}</span>
          <div
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect()
              player.seek((e.clientX - r.left) / r.width)
            }}
            style={{ flex: 1, height: 30, display: 'flex', alignItems: 'center', cursor: 'pointer' }}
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
            </div>
          </div>
          <span style={timeStyle}>{pad(player.duration)}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30, marginTop: 12 }}>
          <button onClick={() => player.jumpToScene(Math.max(0, player.sceneIndex - 1))} style={plain} aria-label="Previous scene">
            <PrevIcon size={19} color={t.ash} />
          </button>
          <button
            onClick={player.toggle}
            aria-label={player.playing ? 'Pause' : 'Play'}
            style={{
              width: 62,
              height: 62,
              borderRadius: '50%',
              border: `1px solid ${t.ember}60`,
              background: 'transparent',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: player.playing ? `0 0 22px -6px ${t.ember}70` : 'none',
              animation: player.playing ? 'emberPulse 3.2s ease-in-out infinite' : 'none',
              transition: 'box-shadow 700ms ease',
            }}
          >
            {player.playing ? <PauseIcon size={24} color={t.ember} /> : <PlayIcon size={24} color={t.ember} />}
          </button>
          <button onClick={() => player.jumpToScene(Math.min(chapter.scenes.length - 1, player.sceneIndex + 1))} style={plain} aria-label="Next scene">
            <NextIcon size={19} color={t.ash} />
          </button>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: 12,
            paddingTop: 12,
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
              src={asset(scene?.image ?? 'stars.png')}
              alt=""
              style={{ width: 34, height: 34, objectFit: 'cover', borderRadius: 2, filter: 'saturate(0.8)' }}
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
          <div style={{ fontFamily: font.mono, fontSize: 8.5, letterSpacing: 2.2, color: '#3F3D38', textTransform: 'uppercase' }}>
            Scene {player.sceneIndex + 1} / {chapter.scenes.length}
          </div>
        </div>
      </div>
    </div>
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

const plain: React.CSSProperties = { border: 'none', background: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }

const timeStyle: React.CSSProperties = {
  fontFamily: font.mono,
  fontSize: 9.5,
  letterSpacing: 0.8,
  color: '#57554F',
  fontVariantNumeric: 'tabular-nums',
}

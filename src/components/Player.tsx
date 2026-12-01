import { useEffect, useMemo, useRef, useState } from 'react'
import type { ChapterRef } from '../data/stories'
import { asset, nextChapter } from '../data/stories'
import { usePlayer } from '../lib/usePlayer'
import { font, t } from '../lib/theme'
import { BackIcon, NextIcon, PauseIcon, PlayIcon, PrevIcon, BookIcon, ClockIcon } from './Icons'

const pad = (s: number) => {
  const m = Math.floor(s / 60)
  const r = Math.floor(s % 60)
  return `${m}:${r.toString().padStart(2, '0')}`
}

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
  const playing = player.playing
  const [showVerse, setShowVerse] = useState(false)
  const [seen, setSeen] = useState<number[]>([])
  const scrollRef = useRef<HTMLDivElement>(null)
  const textRef = useRef<HTMLDivElement>(null)
  const lastScene = useRef(-1)

  const scene = chapter.scenes[player.sceneIndex] ?? chapter.scenes[0]
  const next = useMemo(() => nextChapter(chapter.id), [chapter.id])

  // Keep the current scene's paragraph in view.
  useEffect(() => {
    if (lastScene.current === player.sceneIndex) return
    lastScene.current = player.sceneIndex
    textRef.current
      ?.querySelector<HTMLElement>(`[data-scene="${player.sceneIndex}"]`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [player.sceneIndex])

  // A verse fades in once per scene that has one.
  useEffect(() => {
    const s = chapter.scenes[player.sceneIndex]
    if (!s?.verse) return
    if (seen.includes(player.sceneIndex)) return
    setSeen((v) => [...v, player.sceneIndex])
    setShowVerse(true)
  }, [player.sceneIndex, chapter.scenes, seen])

  const isLast = player.sceneIndex === chapter.scenes.length - 1

  return (
    <div style={{ position: 'absolute', inset: 0, background: t.cream, display: 'flex', flexDirection: 'column', zIndex: 40 }}>
      {/* ── hero scene ── */}
      <div style={{ position: 'relative', flex: '0 0 auto' }}>
        <div
          style={{
            position: 'relative',
            height: 356,
            margin: '0 12px',
            borderRadius: 30,
            overflow: 'hidden',
            boxShadow: t.shadow,
            background: '#000',
          }}
        >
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
                transform: i === player.sceneIndex ? 'scale(1.02)' : 'scale(1.08)',
                transition: 'opacity 900ms ease, transform 9000ms linear',
              }}
            />
          ))}

          {/* top controls over the image */}
          <button
            onClick={onClose}
            aria-label="Back"
            style={roundBtn}
          >
            <BackIcon size={20} color={t.ink} />
          </button>

          <div style={{ position: 'absolute', left: 20, bottom: 18, right: 20 }}>
            <div
              style={{
                display: 'inline-block',
                background: 'rgba(255,247,236,0.94)',
                padding: '6px 13px',
                borderRadius: 999,
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: 0.6,
                color: t.inkSoft,
                textTransform: 'uppercase',
                fontFamily: font.body,
              }}
            >
              {chapter.kicker} · {scene?.caption}
            </div>
          </div>
        </div>
      </div>

      {/* ── transcript ── */}
      <div
        ref={scrollRef}
        style={{ flex: 1, overflowY: 'auto', padding: '22px 26px 8px', scrollbarWidth: 'none' }}
      >
        <h1
          style={{
            fontFamily: font.body,
            fontSize: 27,
            fontWeight: 900,
            color: t.ink,
            margin: '0 0 2px',
            letterSpacing: -0.4,
          }}
        >
          {chapter.title}
        </h1>
        <div style={{ fontSize: 13.5, color: t.inkSoft, fontWeight: 700, marginBottom: 18 }}>
          {chapter.storyTitle} · {chapter.scenes.length} scenes
        </div>

        <div ref={textRef}>
          {chapter.scenes.map((s, i) => {
            const isCurrent = i === player.sceneIndex
            const isPast = i < player.sceneIndex
            return (
              <p
                key={i}
                data-scene={i}
                onClick={() => player.jumpToScene(i)}
                style={{
                  fontFamily: font.body,
                  fontSize: isCurrent ? 19 : 17,
                  lineHeight: 1.62,
                  fontWeight: isCurrent ? 700 : 500,
                  color: isCurrent ? t.ink : isPast ? '#A9A2B8' : '#BEB7CA',
                  margin: '0 0 16px',
                  transition: 'color 500ms ease, font-size 400ms ease',
                  cursor: 'pointer',
                  scrollMarginTop: 100,
                }}
              >
                {s.text}
              </p>
            )
          })}

          {chapter.leftOut && (
            <div
              style={{
                marginTop: 8,
                marginBottom: 26,
                background: t.sand,
                borderRadius: 22,
                padding: '18px 18px 16px',
                border: `1.5px dashed ${t.sandDeep}`,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 7,
                  fontSize: 11,
                  fontWeight: 900,
                  letterSpacing: 0.8,
                  color: t.coral,
                  textTransform: 'uppercase',
                  marginBottom: 10,
                }}
              >
                <BookIcon size={15} color={t.coral} /> What we left out
              </div>
              {chapter.leftOut.map((l, i) => (
                <div key={i} style={{ marginBottom: i === chapter.leftOut!.length - 1 ? 0 : 12 }}>
                  <div style={{ fontSize: 14.5, fontWeight: 800, color: t.ink, lineHeight: 1.45 }}>{l.claim}</div>
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: t.inkSoft, lineHeight: 1.5, marginTop: 2 }}>
                    {l.reason}
                  </div>
                </div>
              ))}
            </div>
          )}

          {isLast && next && (
            <button
              onClick={() => onOpenChapter(next.id)}
              style={{
                width: '100%',
                border: 'none',
                background: t.plum,
                color: '#fff',
                borderRadius: 20,
                padding: '16px 18px',
                fontFamily: font.body,
                fontSize: 15,
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
                marginBottom: 22,
                boxShadow: '0 10px 24px -14px rgba(108,92,231,0.9)',
              }}
            >
              <span>Continue the thread · {next.kicker}</span>
              <NextIcon size={18} color="#fff" />
            </button>
          )}
        </div>
      </div>

      {/* ── verse overlay ── */}
      {showVerse && scene?.verse && (
        <div
          onClick={() => setShowVerse(false)}
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(18,14,32,0.965)',
            zIndex: 60,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 30px',
            cursor: 'pointer',
            animation: 'fadeUp 700ms ease both',
          }}
        >
          <div style={{ fontFamily: font.arabic, fontSize: 34, lineHeight: 1.9, color: '#F6E7C9', textAlign: 'center', direction: 'rtl' }}>
            {scene.verse.arabic}
          </div>
          <div style={{ height: 26 }} />
          <div style={{ fontFamily: font.body, fontSize: 16.5, lineHeight: 1.7, color: 'rgba(246,231,201,0.82)', textAlign: 'center', fontWeight: 500, maxWidth: 330 }}>
            {scene.verse.english}
          </div>
          <div style={{ marginTop: 26, fontSize: 11.5, letterSpacing: 1.6, textTransform: 'uppercase', color: 'rgba(246,231,201,0.45)', fontWeight: 800 }}>
            {scene.verse.ref}
          </div>
          <div style={{ marginTop: 34, fontSize: 11.5, letterSpacing: 1.2, textTransform: 'uppercase', color: 'rgba(246,231,201,0.3)', fontWeight: 800 }}>
            tap to continue
          </div>
        </div>
      )}

      {/* ── controls ── */}
      <div
        style={{
          flex: '0 0 auto',
          padding: '10px 24px 22px',
          background: `linear-gradient(to top, ${t.cream} 60%, rgba(255,247,236,0))`,
        }}
      >
        {/* scrubber */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
          <span style={{ fontSize: 11.5, fontWeight: 800, color: t.inkSoft, fontVariantNumeric: 'tabular-nums' }}>
            {pad(player.elapsed)}
          </span>
          <div
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect()
              player.seek((e.clientX - r.left) / r.width)
            }}
            style={{ flex: 1, height: 26, display: 'flex', alignItems: 'center', cursor: 'pointer' }}
          >
            <div style={{ position: 'relative', height: 6, width: '100%', background: t.sandDeep, borderRadius: 999 }}>
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: `${Math.max(1.5, player.progress * 100)}%`,
                  background: `linear-gradient(90deg, ${t.gold}, ${t.coral})`,
                  borderRadius: 999,
                  transition: 'width 240ms linear',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: `${Math.max(1.5, player.progress * 100)}%`,
                  width: 15,
                  height: 15,
                  borderRadius: '50%',
                  background: '#fff',
                  boxShadow: '0 2px 8px rgba(44,36,64,0.35)',
                  transform: 'translate(-50%, -50%)',
                }}
              />
            </div>
          </div>
          <span style={{ fontSize: 11.5, fontWeight: 800, color: t.inkSoft, fontVariantNumeric: 'tabular-nums' }}>
            {pad(player.duration)}
          </span>
        </div>

        {/* scene dots — the cute "where am I" */}
        <div style={{ display: 'flex', gap: 5, justifyContent: 'center', marginBottom: 14 }}>
          {chapter.scenes.map((s, i) => (
            <div
              key={i}
              onClick={() => player.jumpToScene(i)}
              style={{
                width: i === player.sceneIndex ? 20 : 6,
                height: 6,
                borderRadius: 999,
                background: i === player.sceneIndex ? t.coral : i < player.sceneIndex ? t.sandDeep : '#EDE3D4',
                transition: 'all 320ms ease',
                cursor: 'pointer',
              }}
            />
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
          <button
            onClick={() => player.jumpToScene(Math.max(0, player.sceneIndex - 1))}
            style={ctrlBtn}
            aria-label="Previous scene"
          >
            <PrevIcon size={22} color={t.ink} />
          </button>

          <button
            onClick={player.toggle}
            aria-label={playing ? 'Pause' : 'Play'}
            style={{
              width: 74,
              height: 74,
              borderRadius: '50%',
              border: 'none',
              background: `linear-gradient(145deg, ${t.coral}, #E8613F)`,
              boxShadow: '0 12px 30px -10px rgba(242,121,94,0.85)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'transform 140ms ease',
            }}
          >
            {playing ? <PauseIcon size={30} color="#fff" /> : <PlayIcon size={30} color="#fff" />}
          </button>

          <button
            onClick={() => player.jumpToScene(Math.min(chapter.scenes.length - 1, player.sceneIndex + 1))}
            style={ctrlBtn}
            aria-label="Next scene"
          >
            <NextIcon size={22} color={t.ink} />
          </button>
        </div>

        <div style={{ textAlign: 'center', marginTop: 10, fontSize: 11.5, fontWeight: 700, color: '#B3AABF', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
          <ClockIcon size={13} color="#B3AABF" /> Scene {player.sceneIndex + 1} of {chapter.scenes.length}
          {!player.ready && ' · preparing'}
        </div>
      </div>
    </div>
  )
}

const roundBtn: React.CSSProperties = {
  position: 'absolute',
  top: 16,
  left: 16,
  width: 38,
  height: 38,
  borderRadius: '50%',
  border: 'none',
  background: 'rgba(255,247,236,0.92)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  backdropFilter: 'blur(8px)',
  boxShadow: '0 4px 14px rgba(20,12,40,0.22)',
}

const ctrlBtn: React.CSSProperties = {
  width: 50,
  height: 50,
  borderRadius: '50%',
  border: 'none',
  background: t.sand,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
}

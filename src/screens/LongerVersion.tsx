import { useEffect, useRef, useState } from 'react'
import { asset, longerVersions } from '../data/stories'
import { font, t } from '../lib/theme'
import { useLang } from '../lib/lang'
import { usePlayback } from '../lib/store'
import { audio } from '../lib/audioEngine'
import { BackIcon, LockIcon, PauseIcon, PlayIcon } from '../components/Icons'

const formatTime = (seconds?: number) => {
  if (!seconds || !Number.isFinite(seconds)) return ''
  const whole = Math.round(seconds)
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`
}

/**
 * A long-form retelling has one audio file per chapter and language, rather
 * than the scene-by-scene manifest used by the main seasons. Keeping its
 * player here means drafts and finished long-form chapters cannot leak into
 * the ordinary shelf, queue, search, or autoplay logic.
 */
export function LongerVersionDetail({
  versionId,
  onBack,
}: {
  versionId: string
  onBack: () => void
}) {
  const version = longerVersions.find((item) => item.id === versionId) ?? longerVersions[0]
  const { lang } = useLang()
  const { playing: seasonPlaying } = usePlayback()
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)

  useEffect(() => {
    const el = new Audio()
    el.preload = 'metadata'
    audioRef.current = el
    const onTime = () => setCurrentTime(el.currentTime)
    const onPlay = () => setPlaying(true)
    const onPause = () => setPlaying(false)
    const onEnded = () => {
      setPlaying(false)
      setCurrentTime(0)
    }
    el.addEventListener('timeupdate', onTime)
    el.addEventListener('play', onPlay)
    el.addEventListener('pause', onPause)
    el.addEventListener('ended', onEnded)
    return () => {
      el.pause()
      el.removeEventListener('timeupdate', onTime)
      el.removeEventListener('play', onPlay)
      el.removeEventListener('pause', onPause)
      el.removeEventListener('ended', onEnded)
      el.removeAttribute('src')
      el.load()
      audioRef.current = null
    }
  }, [])

  // The ordinary season has its own audio engine and mini player. If it starts,
  // the long-form chapter must yield instead of talking over it.
  useEffect(() => {
    if (!seasonPlaying) return
    audioRef.current?.pause()
    setPlaying(false)
  }, [seasonPlaying])

  // A chapter in one language is not the same recording as the other. Stop
  // rather than silently continuing English audio under a Hinglish label.
  useEffect(() => {
    const el = audioRef.current
    if (el) {
      el.pause()
      el.removeAttribute('src')
      el.load()
    }
    setActiveId(null)
    setPlaying(false)
    setCurrentTime(0)
  }, [lang])

  const toggle = (chapterId: string, src?: string) => {
    const el = audioRef.current
    if (!el || !src) return
    if (activeId === chapterId) {
      if (el.paused) {
        audio.pause()
        void el.play().catch(() => setPlaying(false))
      } else {
        el.pause()
      }
      return
    }
    audio.pause()
    el.pause()
    el.src = src
    el.load()
    setActiveId(chapterId)
    setCurrentTime(0)
    void el.play().catch(() => setPlaying(false))
  }

  const drafted = version.chapters.filter((chapter) => chapter.status === 'ready').length

  return (
    <div style={{ paddingBottom: 150 }}>
      <div style={{ position: 'relative', height: 320, overflow: 'hidden' }}>
        <img
          src={asset(version.cover)}
          alt=""
          style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'saturate(0.82)' }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to top, #07080A 3%, rgba(7,8,10,0.58) 48%, rgba(7,8,10,0.68) 100%)',
          }}
        />
        <button
          onClick={onBack}
          aria-label="Back"
          style={{
            position: 'absolute',
            top: 18,
            left: 20,
            width: 34,
            height: 34,
            border: '1px solid rgba(232,226,214,0.18)',
            borderRadius: 2,
            background: 'rgba(7,8,10,0.45)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <BackIcon size={15} color={t.bone} />
        </button>
        <div style={{ position: 'absolute', left: 24, right: 24, bottom: 22 }}>
          <div
            style={{
              fontFamily: font.mono,
              fontSize: 9,
              letterSpacing: 3,
              color: t.ember,
              textTransform: 'uppercase',
              marginBottom: 10,
            }}
          >
            Longer version
          </div>
          <h1
            style={{
              fontFamily: font.display,
              fontSize: 44,
              lineHeight: 0.98,
              fontWeight: 400,
              color: t.bone,
              margin: 0,
              letterSpacing: -1,
            }}
          >
            {version.title}
          </h1>
          <div
            style={{
              fontFamily: font.mono,
              fontSize: 9,
              letterSpacing: 2.2,
              color: t.ember,
              textTransform: 'uppercase',
              marginTop: 12,
            }}
          >
            {version.subtitle} · {version.chapters.length} chapters
          </div>
        </div>
      </div>

      <div style={{ padding: '22px 24px 0' }}>
        <p
          style={{
            fontFamily: font.body,
            fontSize: 13,
            lineHeight: 1.75,
            color: t.ash,
            margin: 0,
            fontWeight: 300,
          }}
        >
          {version.blurb}
        </p>

        <div style={{ height: 28 }} />
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            gap: 12,
            marginBottom: 8,
          }}
        >
          <span
            style={{
              fontFamily: font.mono,
              fontSize: 9.5,
              letterSpacing: 3,
              textTransform: 'uppercase',
              color: t.ash,
            }}
          >
            The chapters
          </span>
          <span style={{ fontFamily: font.mono, fontSize: 8, letterSpacing: 1.3, color: t.muted }}>
            {drafted} of {version.chapters.length} drafted
          </span>
        </div>
        <div
          style={{
            fontFamily: font.body,
            fontSize: 11,
            color: t.muted,
            marginBottom: 12,
            fontWeight: 300,
          }}
        >
          Listening in {lang === 'hi' ? 'Roman Hinglish' : 'English'}. Switch language from the masthead.
        </div>

        <div style={{ borderTop: `1px solid ${t.smoke}` }}>
          {version.chapters.map((chapter, index) => {
            const src = chapter.audio?.[lang]
            const active = activeId === chapter.id
            const duration = chapter.duration?.[lang]
            const pct = active && duration ? Math.min(100, (currentTime / duration) * 100) : 0
            return (
              <button
                key={chapter.id}
                onClick={() => toggle(chapter.id, src)}
                disabled={!src}
                aria-label={src ? `${active && playing ? 'Pause' : 'Play'} chapter ${index + 1}: ${chapter.title}` : `${chapter.title}, audio not ready`}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 13,
                  padding: '16px 0',
                  border: 'none',
                  borderBottom: `1px solid ${t.smoke}`,
                  background: 'none',
                  textAlign: 'left',
                  cursor: src ? 'pointer' : 'default',
                  opacity: src ? 1 : 0.48,
                }}
              >
                <span
                  style={{
                    width: 24,
                    flex: '0 0 auto',
                    fontFamily: font.mono,
                    fontSize: 9,
                    letterSpacing: 1,
                    color: active ? t.ember : t.muted,
                  }}
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span
                    style={{
                      display: 'block',
                      fontFamily: font.display,
                      fontSize: 19,
                      lineHeight: 1.2,
                      color: active ? t.ember : t.bone,
                    }}
                  >
                    {chapter.title}
                  </span>
                  <span
                    style={{
                      display: 'block',
                      fontFamily: font.mono,
                      fontSize: 8,
                      letterSpacing: 1.2,
                      color: t.muted,
                      textTransform: 'uppercase',
                      marginTop: 5,
                    }}
                  >
                    {chapter.reference}
                  </span>
                  {active && (
                    <span
                      role="progressbar"
                      aria-label={`${chapter.title} progress`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(pct)}
                      style={{
                        display: 'block',
                        height: 2,
                        background: t.smoke,
                        marginTop: 10,
                        maxWidth: 190,
                      }}
                    >
                      <span style={{ display: 'block', width: `${pct}%`, height: '100%', background: t.ember }} />
                    </span>
                  )}
                </span>
                <span
                  style={{
                    flex: '0 0 auto',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-end',
                    gap: 6,
                    fontFamily: font.mono,
                    fontSize: 7.5,
                    letterSpacing: 1.1,
                    color: src ? t.ash : t.muted,
                    textTransform: 'uppercase',
                  }}
                >
                  {src ? (
                    active && playing ? <PauseIcon size={15} color={t.ember} /> : <PlayIcon size={15} color={t.ember} />
                  ) : (
                    <LockIcon size={13} color={t.muted} />
                  )}
                  <span>
                    {src ? formatTime(duration) : chapter.status === 'ready' ? 'Audio pending' : 'In preparation'}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
import type { ChapterRef } from '../data/stories'
import { asset } from '../data/stories'
import { font, t } from '../lib/theme'
import { PauseIcon, PlayIcon, ChevronRight } from './Icons'
import { usePlayer } from '../lib/usePlayer'
import { usePlayback } from '../lib/store'

/**
 * Persistent mini-player. It owns its own audio engine instance, so it
 * keeps playing while the reader browses — tapping it opens the full player.
 */
export function MiniPlayer({
  chapter,
  onOpen,
  playing,
}: {
  chapter: ChapterRef
  onOpen: () => void
  playing: boolean
}) {
  const player = usePlayer(chapter)
  const scene = chapter.scenes[player.sceneIndex] ?? chapter.scenes[0]

  return (
    <div
      style={{
        position: 'absolute',
        left: 12,
        right: 12,
        bottom: 84,
        zIndex: 30,
      }}
    >
      <div
        style={{
          background: '#fff',
          borderRadius: 22,
          boxShadow: '0 14px 34px -14px rgba(44,36,64,0.45)',
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '9px 10px' }}>
          <img
            src={asset(scene.image)}
            alt=""
            onClick={onOpen}
            style={{ width: 44, height: 44, borderRadius: 14, objectFit: 'cover', cursor: 'pointer', flex: '0 0 auto' }}
          />
          <div onClick={onOpen} style={{ flex: 1, minWidth: 0, cursor: 'pointer' }}>
            <div
              style={{
                fontFamily: font.body,
                fontSize: 13.5,
                fontWeight: 900,
                color: t.ink,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {chapter.title}
            </div>
            <div style={{ fontSize: 11, fontWeight: 700, color: t.inkSoft }}>{chapter.kicker} · {scene?.caption}</div>
          </div>
          <button
            onClick={player.toggle}
            aria-label={playing ? 'Pause' : 'Play'}
            style={{
              width: 38,
              height: 38,
              borderRadius: '50%',
              border: 'none',
              background: t.coral,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flex: '0 0 auto',
            }}
          >
            {playing ? <PauseIcon size={16} color="#fff" /> : <PlayIcon size={16} color="#fff" />}
          </button>
          <button
            onClick={onOpen}
            aria-label="Open player"
            style={{
              border: 'none',
              background: 'none',
              display: 'flex',
              alignItems: 'center',
              cursor: 'pointer',
              padding: '0 2px 0 0',
            }}
          >
            <ChevronRight size={17} color="#C9C2D6" />
          </button>
        </div>
        <div style={{ height: 3, background: t.sandDeep }}>
          <div
            style={{
              height: '100%',
              width: `${player.progress * 100}%`,
              background: `linear-gradient(90deg, ${t.gold}, ${t.coral})`,
              transition: 'width 240ms linear',
            }}
          />
        </div>
      </div>
    </div>
  )
}

import type { ChapterRef } from '../data/stories'
import { asset } from '../data/stories'
import { font, t } from '../lib/theme'
import { PauseIcon, PlayIcon, ChevronRight } from './Icons'
import { usePlayer } from '../lib/usePlayer'

const roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII']

export function MiniPlayer({ chapter, onOpen }: { chapter: ChapterRef; onOpen: () => void }) {
  const player = usePlayer(chapter)
  const scene = chapter.scenes[player.sceneIndex] ?? chapter.scenes[0]

  return (
    <div style={{ position: 'absolute', left: 10, right: 10, bottom: 82, zIndex: 30 }}>
      <div
        style={{
          background: 'rgba(14,16,19,0.97)',
          border: `1px solid ${t.smoke}`,
          borderRadius: 3,
          overflow: 'hidden',
          backdropFilter: 'blur(14px)',
          boxShadow: '0 18px 40px -18px rgba(0,0,0,0.9)',
          animation: 'fadeIn 400ms ease both',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px' }}>
          <img
            src={asset(scene.image)}
            alt=""
            onClick={onOpen}
            style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 2, cursor: 'pointer', filter: 'saturate(0.8)', flex: '0 0 auto' }}
          />
          <div onClick={onOpen} style={{ flex: 1, minWidth: 0, cursor: 'pointer' }}>
            <div style={{ fontFamily: font.mono, fontSize: 8, letterSpacing: 2, color: t.ember, textTransform: 'uppercase' }}>
              Night {roman[chapter.index]} \
            </div>
            <div
              style={{
                fontFamily: font.display,
                fontSize: 17,
                color: t.bone,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                marginTop: 1,
              }}
            >
              {chapter.title}
            </div>
          </div>
          <button
            onClick={player.toggle}
            aria-label={player.playing ? 'Pause' : 'Play'}
            style={{
              width: 38,
              height: 38,
              borderRadius: '50%',
              border: `1px solid ${t.ember}70`,
              background: 'transparent',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flex: '0 0 auto',
            }}
          >
            {player.playing ? <PauseIcon size={15} color={t.ember} /> : <PlayIcon size={15} color={t.ember} />}
          </button>
          <button onClick={onOpen} aria-label="Open" style={{ border: 'none', background: 'none', display: 'flex', alignItems: 'center', cursor: 'pointer', padding: 0 }}>
            <ChevronRight size={15} color="#3F3D38" />
          </button>
        </div>
        <div style={{ height: 1, background: '#211F1B' }}>
          <div
            style={{
              height: '100%',
              width: `${player.progress * 100}%`,
              background: t.ember,
              transition: 'width 300ms linear',
            }}
          />
        </div>
      </div>
    </div>
  )
}

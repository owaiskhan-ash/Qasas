import type { ChapterRef } from '../data/stories'
import { roman } from '../data/stories'
import { font, t } from '../lib/theme'
import { PauseIcon, PlayIcon, ChevronRight } from './Icons'
import { usePlayer } from '../lib/usePlayer'
import { useImageUrl } from '../lib/downloads'


export function MiniPlayer({
  chapter,
  withTabBar = true,
  onOpen,
}: {
  chapter: ChapterRef
  withTabBar?: boolean
  onOpen: () => void
}) {
  const player = usePlayer(chapter)
  const scene = chapter.scenes[player.sceneIndex] ?? chapter.scenes[0]
  const image = useImageUrl(scene.image)

  return (
    <div style={{ position: 'absolute', left: 10, right: 10, bottom: withTabBar ? 82 : 16, zIndex: 30 }}>
      <div
        style={{
          background: 'rgba(14,16,19,0.97)',
          border: `1px solid ${t.smoke}`,
          borderRadius: 3,
          overflow: 'hidden',
          backdropFilter: 'blur(14px)',
          animation: 'fadeIn 400ms ease both',
        }}
        className="q-raise q-raise-3 q-press"
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px' }}>
          <img
            src={image}
            alt=""
            onClick={onOpen}
            className="q-art"
            style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 2, cursor: 'pointer', filter: 'saturate(0.8)', flex: '0 0 auto' }}
          />
          <div onClick={onOpen} style={{ flex: 1, minWidth: 0, cursor: 'pointer' }}>
            <div style={{ fontFamily: font.mono, fontSize: 8, letterSpacing: 2, color: t.ember, textTransform: 'uppercase' }}>
              Chapter {roman[chapter.index]}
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
              backgroundColor: 'transparent',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flex: '0 0 auto',
            }}
            className="q-knob q-press"
          >
            {player.playing ? <PauseIcon size={15} color={t.ember} /> : <PlayIcon size={15} color={t.ember} />}
          </button>
          <button
            onClick={() => player.skip(-15)}
            aria-label="Back 15 seconds"
            style={{
              border: 'none',
              background: 'none',
              display: 'flex',
              alignItems: 'center',
              cursor: 'pointer',
              padding: 0,
              fontFamily: font.mono,
              fontSize: 8.5,
              letterSpacing: 1,
              color: t.ash,
            }}
          >
            15
          </button>
          <button onClick={onOpen} aria-label="Open" style={{ border: 'none', background: 'none', display: 'flex', alignItems: 'center', cursor: 'pointer', padding: 0 }}>
            <ChevronRight size={15} color={t.muted} />
          </button>
        </div>
        {/* the progress line is the scrubber: a 14px tall hit area on a 2px rule */}
        <div
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect()
            if (r.width > 0) player.seek((e.clientX - r.left) / r.width)
          }}
          role="slider"
          aria-label="Progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(player.progress * 100)}
          className="q-well"
          style={{ height: 14, background: t.coal, cursor: 'pointer', display: 'flex', alignItems: 'center' }}
        >
          <div style={{ position: 'relative', height: 2, width: '100%', background: '#211F1B' }}>
            <div
              style={{
                position: 'absolute',
                inset: 0,
                width: `${player.progress * 100}%`,
                background: t.ember,
                transition: 'width 300ms linear',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

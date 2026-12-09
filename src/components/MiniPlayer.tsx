import type { ChapterRef } from '../data/stories'
import { roman } from '../data/stories'
import { ChevronRight, PauseIcon, PlayIcon } from './Icons'
import { usePlayer } from '../lib/usePlayer'
import { useImageUrl } from '../lib/downloads'

/**
 * The strip that keeps the chapter being read within reach.
 *
 * By day it is a slip of cream paper with the scene glued to its edge; by
 * night it goes back to the smoked glass the app shipped with.
 */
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
    <div className="miniplayer" style={{ bottom: withTabBar ? 82 : 16 }}>
      <div className="miniplayer__card q-press">
        <div className="miniplayer__row">
          <img src={image} alt="" onClick={onOpen} className="miniplayer__art" />
          <div className="miniplayer__body" onClick={onOpen}>
            <div className="miniplayer__kicker">Chapter {roman[chapter.index]}</div>
            <div className="miniplayer__title">{chapter.title}</div>
          </div>
          <button onClick={player.toggle} aria-label={player.playing ? 'Pause' : 'Play'} className="miniplayer__play q-knob">
            {player.playing ? <PauseIcon size={15} /> : <PlayIcon size={15} />}
          </button>
          <button onClick={() => player.skip(-15)} aria-label="Back 15 seconds" className="miniplayer__skip">15</button>
          <button onClick={onOpen} aria-label="Open" className="miniplayer__open"><ChevronRight size={15} /></button>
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
          className="miniplayer__track"
        >
          <div className="miniplayer__rail">
            <div className="miniplayer__fill" style={{ width: `${player.progress * 100}%` }} />
          </div>
        </div>
      </div>
    </div>
  )
}

import { useRef, useState } from 'react'
import type { ChapterRef } from '../data/stories'
import { roman } from '../data/stories'
import { PauseIcon, PlayIcon, SkipIcon } from './Icons'
import { usePlayer } from '../lib/usePlayer'
import { useImageUrl } from '../lib/downloads'
import { clock } from '../lib/catalog'
import { tick, press } from '../lib/haptics'
import { NoirCover } from './NoirCover'
import { SeekBar } from './SeekBar'

export function MiniPlayer({chapter, onOpen, continuePlaying}: {chapter: ChapterRef; continuePlaying?: boolean; onOpen: () => void}) {
  const player = usePlayer(chapter, continuePlaying ? 0 : undefined)
  const [scrub, setScrub] = useState<number | null>(null)
  const touch = useRef(0)
  const scene = chapter.scenes[player.sceneIndex] ?? chapter.scenes[0]
  const image = useImageUrl(scene.image)
  const ended = player.ready && !player.playing && player.progress >= .999

  return <section className="mini" aria-label="Mini player" data-playing={player.playing}>
    <div className="mini-row">
      <button className="mini-expand" onClick={onOpen} aria-label={`Open ${chapter.title}`}
        onTouchStart={e => { touch.current = e.touches[0].clientY }}
        onTouchEnd={e => {
          if (touch.current - e.changedTouches[0].clientY > 32) {
            tick()
            onOpen()
          }
        }}>
        <span className="mini-art">
          <NoirCover key={scene.image} image={image} art={scene.image} />
        </span>
        <span className="mini-copy">
          <span className="mini-kicker">
            {player.playing && <span className="mini-levels" aria-hidden="true"><i/><i/><i/><i/></span>}
            {scrub === null ? `${chapter.storyTitle} · Ch. ${roman[chapter.index]}` :
              `${clock(scrub)} / ${clock(player.duration)}`}
          </span>
          <span className="mini-name">{chapter.title}</span>
        </span>
      </button>
      <button aria-label="Back 15 seconds" onClick={() => {tick(); player.skip(-15)}}>
        <SkipIcon seconds={15} size={28}/>
      </button>
      <button className="mini-toggle" aria-label={player.playing ? 'Pause' : ended ? 'Replay' : 'Play'}
        onClick={() => {
          press()
          if (ended) { player.seek(0); player.play() }
          else player.toggle()
        }}>
        {player.playing ? <PauseIcon size={23}/> : <PlayIcon size={23}/>}
      </button>
      <button aria-label="Forward 30 seconds" onClick={() => {tick(); player.skip(30)}}>
        <SkipIcon seconds={30} size={28}/>
      </button>
    </div>
    <SeekBar player={player} scrub={scrub} preview={setScrub} mini />
  </section>
}

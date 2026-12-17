import { useRef } from 'react'
import { clock } from '../lib/catalog'
import type { usePlayer } from '../lib/usePlayer'

/** Preview a drag locally, then move the audio engine once on release. */
export function SeekBar({ player, scrub, preview, mini = false }: {
  player: ReturnType<typeof usePlayer>
  scrub: number | null
  preview: (time: number | null) => void
  mini?: boolean
}) {
  const dragging = useRef(false)
  const time = scrub ?? player.elapsed
  const duration = player.duration
  const cancel = () => {
    dragging.current = false
    preview(null)
  }
  return <div className="noir-seek" data-scrubbing={scrub !== null}>
    <div className="noir-track" aria-hidden="true">
      <span style={{width: (duration ? time * 100 / duration : 0) + '%'}} />
      {!mini && duration > 0 && player.sceneOffsets.slice(1).map((offset,i) =>
        <i key={i} style={{left: offset * 100 / duration + '%'}} />)}
    </div>
    <input type="range" aria-label={mini ? 'Playback position' : 'Chapter progress'}
      min={0} max={duration || 1} step="any" value={time} disabled={!duration}
      aria-valuetext={`${clock(time)} of ${clock(duration)}`}
      onPointerDown={e => {
        dragging.current = true
        e.currentTarget.setPointerCapture(e.pointerId)
        preview(player.elapsed)
      }}
      onChange={e => {
        if (dragging.current) preview(e.currentTarget.valueAsNumber)
        else player.seek(e.currentTarget.valueAsNumber / duration)
      }}
      onPointerUp={e => {
        if (dragging.current && duration) player.seek(e.currentTarget.valueAsNumber / duration)
        cancel()
      }}
      onPointerCancel={cancel}
      onLostPointerCapture={() => { if (dragging.current) cancel() }}
      onKeyDown={e => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault()
          player.skip((e.key === 'ArrowLeft' ? -1 : 1) * (e.shiftKey ? 15 : 5))
        }
      }} />
  </div>
}

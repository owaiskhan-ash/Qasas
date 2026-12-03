import { useEffect, useMemo, useState } from 'react'
import { asset, categories, readyStories, roman, stories, type ChapterRef } from '../data/stories'
import { font, t } from '../lib/theme'
import { ChevronRight, ClockIcon, LockIcon, BackIcon, DownloadIcon, CheckIcon } from '../components/Icons'
import { SectionLabel } from './Home'
import { audio } from '../lib/audioEngine'
import { downloads, useDownloads, useImageUrl, useImageUrls, type ChapterDownload } from '../lib/downloads'
import { useLang } from '../lib/lang'
import { loadProgress, usePlayback } from '../lib/store'
import { momentsStore, useMoments } from '../lib/moments'
import { queueStore, useQueue } from '../lib/queue'


export function Categories({ onOpenStory }: { onOpenStory: (id: string) => void }) {
  const [active, setActive] = useState('all')
  const list = useMemo(
    // Only seasons that exist. A theme that lists a locked volume is a dead
    // end: tapping it opens a page with nothing on it.
    () =>
      active === 'all'
        ? readyStories
        : readyStories.filter((s) => s.categories.includes(active)),
    [active],
  )

  return (
    <div style={{ padding: '4px 24px 150px' }}>
      <h1 style={{ fontFamily: font.display, fontSize: 40, color: t.bone, margin: '0 0 6px', letterSpacing: -0.8 }}>
        Themes
      </h1>
      <div style={{ fontFamily: font.body, fontSize: 12.5, color: t.ash, fontWeight: 300, marginBottom: 24 }}>
        The weight a story carries.
      </div>

      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', margin: '0 -24px 26px', padding: '0 24px', scrollbarWidth: 'none' }}>
        {[{ id: 'all', label: 'All' }, ...categories].map((c) => {
          const on = active === c.id
          return (
            <button
              key={c.id}
              onClick={() => setActive(c.id)}
              style={{
                flex: '0 0 auto',
                border: `1px solid ${on ? t.ember : t.smoke}`,
                background: on ? `${t.ember}14` : 'transparent',
                color: on ? t.ember : t.ash,
                padding: '7px 14px',
                borderRadius: 2,
                fontFamily: font.mono,
                fontSize: 9,
                letterSpacing: 1.8,
                textTransform: 'uppercase',
                cursor: 'pointer',
              }}
            >
              {c.label}
            </button>
          )
        })}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {list.map((s) => (
          <button
            key={s.id}
            onClick={() => s.status === 'ready' && onOpenStory(s.id)}
            style={{
              display: 'flex',
              gap: 15,
              alignItems: 'center',
              textAlign: 'left',
              background: 'none',
              border: 'none',
              borderTop: `1px solid ${t.smoke}`,
              padding: '18px 0',
              cursor: s.status === 'ready' ? 'pointer' : 'default',
              opacity: s.status === 'ready' ? 1 : 0.42,
            }}
          >
            <div style={{ position: 'relative', flex: '0 0 auto' }}>
              <img
                src={asset(s.cover)}
                alt=""
                style={{
                  width: 64,
                  height: 64,
                  objectFit: 'cover',
                  borderRadius: 2,
                  filter: s.status === 'ready' ? 'saturate(0.7) brightness(0.9)' : 'grayscale(1) brightness(0.42) contrast(0.9)',
                }}
              />
              {s.status !== 'ready' && (
                <>
                  {/* a wash so the lock sits on darkness, not on detail */}
                  <span
                    style={{
                      position: 'absolute',
                      inset: 0,
                      borderRadius: 2,
                      background: 'linear-gradient(to top, rgba(7,8,10,0.72), rgba(7,8,10,0.28))',
                    }}
                  />
                  <span
                    style={{
                      position: 'absolute',
                      inset: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <LockIcon size={19} color="#6E6B64" />
                  </span>
                </>
              )}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <span style={{ fontFamily: font.display, fontSize: 21, color: s.status === 'ready' ? t.bone : '#7A7770', lineHeight: 1.15 }}>
                  {s.prophet}
                </span>
                {s.status !== 'ready' && (
                  <span
                    style={{
                      fontFamily: font.mono,
                      fontSize: 7.5,
                      letterSpacing: 1.6,
                      textTransform: 'uppercase',
                      color: '#6E6B64',
                      border: '1px solid #2A2723',
                      borderRadius: 2,
                      padding: '2px 5px',
                      flex: '0 0 auto',
                      lineHeight: 1.3,
                    }}
                  >
                    Locked
                  </span>
                )}
              </div>
              <div style={{ fontFamily: font.body, fontSize: 11.5, color: s.status === 'ready' ? t.muted : t.muted, marginTop: 3, lineHeight: 1.5, fontWeight: 300 }}>
                {s.blurb}
              </div>
              {s.status !== 'ready' && (
                <div style={{ fontFamily: font.mono, fontSize: 8, letterSpacing: 1.5, textTransform: 'uppercase', color: t.muted, marginTop: 6 }}>
                  Not yet told
                </div>
              )}
            </div>
            {s.status === 'ready' ? (
              <ChevronRight size={15} color={t.ember} />
            ) : (
              <LockIcon size={14} color={t.muted} />
            )}
          </button>
        ))}
        <div style={{ borderTop: `1px solid ${t.smoke}` }} />
      </div>
    </div>
  )
}

export function StoryDetail({
  storyId,
  onBack,
  onOpenChapter,
}: {
  storyId: string
  onBack: () => void
  /** A night chosen here opens in the player at `sceneIndex` and starts. */
  onOpenChapter: (c: ChapterRef, sceneIndex?: number) => void
}) {
  const story = stories.find((s) => s.id === storyId)!
  const { lang } = useLang()
  const dl = useDownloads()
  const { chapterId: openId } = usePlayback()
  const queue = useQueue()
  const progress = loadProgress()

  // Opening a prophet's page saves their nights in the background, so whichever
  // night the reader picks starts at once instead of waiting on the network.
  useEffect(() => {
    void audio.prepare()
    downloads.planStory(story.id)
  }, [story.id])

  const totals = story.chapters.reduce(
    (acc, c) => {
      const s = dl.chapters[c.id]
      return { total: acc.total + (s?.total ?? 0), done: acc.done + (s?.done ?? 0) }
    },
    { total: 0, done: 0 },
  )
  const allReady = totals.total > 0 && totals.done >= totals.total
  const finishedChapters = story.chapters.filter((c) => progress[c.id]?.done).length
  const startedChapters = story.chapters.filter((c) => progress[c.id] && !progress[c.id].done).length
  const saving = story.chapters.some((c) => dl.chapters[c.id]?.state === 'saving')
  const saveAll = () => story.chapters.forEach((c) => downloads.requestChapter(c.id))
  // Paintings already on the device are shown from there, so the page still
  // looks like itself with no signal.
  const cover = useImageUrl(story.cover)
  const thumbs = useImageUrls(story.chapters.map((c) => c.scenes[0].image))

  return (
    <div style={{ paddingBottom: 150 }}>
      <div style={{ position: 'relative', height: 330 }}>
        <img src={cover} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'saturate(0.85)' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, #07080A 3%, rgba(7,8,10,0.5) 45%, rgba(7,8,10,0.65) 100%)' }} />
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
          <h1 style={{ fontFamily: font.display, fontSize: 50, color: t.bone, margin: 0, lineHeight: 0.95, letterSpacing: -1.2 }}>
            {story.prophet}
          </h1>
          <div style={{ fontFamily: font.arabic, fontSize: 24, color: t.ember, opacity: 0.72, direction: 'rtl', marginTop: 4 }}>
            {story.arabic}
          </div>
          <div style={{ fontFamily: font.mono, fontSize: 9, letterSpacing: 3, color: t.ember, textTransform: 'uppercase', marginTop: 10 }}>
            {story.title} · {story.chapters.length} Chapters
          </div>
        </div>
      </div>

      <div style={{ padding: '24px 24px 0' }}>
        <div style={{ fontFamily: font.body, fontSize: 13.5, color: t.ash, lineHeight: 1.8, fontWeight: 300 }}>{story.blurb}</div>

        <div style={{ height: 30 }} />
        <SectionLabel>The Chapters</SectionLabel>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, margin: '8px 0 14px', fontFamily: font.body, fontSize: 11, color: t.muted, fontWeight: 300 }}>
          <span>{finishedChapters} of {story.chapters.length} finished{startedChapters ? ` · ${startedChapters} in progress` : ''}</span>
          <span>{story.chapters.length ? Math.round((finishedChapters / story.chapters.length) * 100) : 0}%</span>
        </div>
        <div role="progressbar" aria-label={`${story.prophet} story progress`} aria-valuemin={0} aria-valuemax={story.chapters.length} aria-valuenow={finishedChapters} style={{ height: 2, background: '#211F1B', marginBottom: 10 }}>
          <div style={{ width: `${story.chapters.length ? (finishedChapters / story.chapters.length) * 100 : 0}%`, height: '100%', background: t.ember, transition: 'width 300ms ease' }} />
        </div>

        {/* Whether these nights are on the device, in one line. */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, minHeight: 40, margin: '8px 0 6px' }}>
          {!dl.ready ? (
            <span style={{ fontFamily: font.body, fontSize: 11.5, color: t.muted, fontWeight: 300 }}>
              Choose a chapter to begin.
            </span>
          ) : allReady ? (
            <>
              <CheckIcon size={14} color={t.ember} />
              <span style={{ fontFamily: font.body, fontSize: 11.5, color: t.ash, fontWeight: 300 }}>
                All {story.chapters.length} chapters are saved on this device.
              </span>
            </>
          ) : saving ? (
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: font.body, fontSize: 11.5, color: t.ash, fontWeight: 300 }}>
                Saving these nights for offline listening · {totals.done} of {totals.total}
              </div>
              <div style={{ height: 2, background: '#211F1B', marginTop: 8 }}>
                <div
                  style={{
                    height: '100%',
                    width: `${totals.total ? (totals.done / totals.total) * 100 : 0}%`,
                    background: t.ember,
                    transition: 'width 400ms linear',
                  }}
                />
              </div>
            </div>
          ) : (
            <>
              <span style={{ flex: 1, fontFamily: font.body, fontSize: 11.5, color: t.muted, fontWeight: 300 }}>
                {totals.done > 0 ? `${totals.done} of ${totals.total} files saved.` : 'Nothing saved yet.'}
              </span>
              <button
                onClick={saveAll}
                style={{
                  border: `1px solid ${t.ember}70`,
                  background: 'transparent',
                  color: t.ember,
                  borderRadius: 2,
                  padding: '8px 13px',
                  fontFamily: font.mono,
                  fontSize: 9,
                  letterSpacing: 1.8,
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <DownloadIcon size={13} color={t.ember} />
                Save all chapters
              </button>
            </>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {story.chapters.map((c, i) => {
            const ref: ChapterRef = { ...c, storyId: story.id, storyTitle: story.prophet, index: i }
            const saved = progress[c.id]
            const state = dl.chapters[c.id]
            const seconds = dl.ready ? downloads.durationFor(c.id, lang) : 0
            // A night chosen here starts where it was left; a finished one
            // starts over. Either way it plays, rather than waiting on a tap.
            const resume = saved && !saved.done ? saved.scene : 0
            const open = openId === c.id
            const queued = queue.includes(c.id)
            const where = saved?.done
              ? 'Finished'
              : saved
                ? `Stopped at scene ${Math.min(saved.scene + 1, c.scenes.length)} of ${c.scenes.length}`
                : 'Not yet heard'
            return (
              <div
                key={c.id}
                style={{
                  display: 'flex',
                  alignItems: 'stretch',
                  borderTop: `1px solid ${t.smoke}`,
                  // the night open in the player, marked with a thread of ember
                  boxShadow: open ? `inset 2px 0 0 ${t.ember}` : 'none',
                }}
              >
                <button
                  onClick={() => onOpenChapter(ref, resume)}
                  style={{
                    flex: 1,
                    minWidth: 0,
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 16,
                    textAlign: 'left',
                    background: 'none',
                    border: 'none',
                    padding: '19px 0 19px 10px',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ fontFamily: font.mono, fontSize: 10, letterSpacing: 1.6, color: t.ember, paddingTop: 4, width: 26, flex: '0 0 auto' }}>
                    {roman[i]}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: font.display, fontSize: 21, color: t.bone, lineHeight: 1.2 }}>{c.title}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 5, fontFamily: font.mono, fontSize: 9, letterSpacing: 1.3, color: t.ash, textTransform: 'uppercase', flexWrap: 'wrap' }}>
                      <ClockIcon size={10} color={t.ash} />
                      {c.scenes.length} scenes · {c.scenes.reduce((n, s) => n + s.refs.length, 0)} citations
                      {seconds > 0 ? ` · ${clock(seconds)}` : ''}
                    </div>
                    <div style={{ fontFamily: font.body, fontSize: 11, color: open ? t.ember : t.muted, marginTop: 5, fontWeight: 300 }}>
                      {open ? 'Open now' : where}
                    </div>
                    {saved && (
                      <div role="progressbar" aria-label={`${c.title}: ${saved.done ? c.scenes.length : Math.min(saved.scene, c.scenes.length)} of ${c.scenes.length} scenes completed`} aria-valuemin={0} aria-valuemax={c.scenes.length} aria-valuenow={saved.done ? c.scenes.length : Math.min(saved.scene, c.scenes.length)} style={{ height: 2, background: '#211F1B', marginTop: 8, maxWidth: 190 }}>
                        <div style={{ width: `${saved.done ? 100 : Math.min(100, (saved.scene / c.scenes.length) * 100)}%`, height: '100%', background: saved.done ? t.ember : `${t.ember}9A` }} />
                      </div>
                    )}
                    {dl.ready && <SavedLine state={state} />}
                  </div>
                  <img
                    src={thumbs[i]}
                    alt=""
                    style={{ width: 58, height: 44, objectFit: 'cover', borderRadius: 2, filter: 'saturate(0.7) brightness(0.9)', flex: '0 0 auto' }}
                  />
                </button>
                <button
                  onClick={() => queued ? queueStore.remove(c.id) : queueStore.add(c.id)}
                  aria-label={queued ? `Remove ${c.title} from queue` : `Add ${c.title} to queue`}
                  style={{ flex: '0 0 44px', border: 'none', borderTop: `1px solid ${t.smoke}`, background: queued ? `${t.ember}10` : 'transparent', color: queued ? t.ember : t.muted, fontFamily: font.mono, fontSize: 8, letterSpacing: 1.2, textTransform: 'uppercase', cursor: 'pointer' }}
                >
                  {queued ? 'Queued' : '+ Queue'}
                </button>
                <SaveControl state={state} title={c.title} onSave={() => downloads.requestChapter(c.id)} />
              </div>
            )
          })}
          <div style={{ borderTop: `1px solid ${t.smoke}` }} />
        </div>
      </div>
    </div>
  )
}

const clock = (s: number) => `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, '0')}`

/** One line under a night saying whether it is on the device. */
function SavedLine({ state }: { state?: ChapterDownload }) {
  if (!state || state.total === 0) return null
  const text =
    state.state === 'ready'
      ? 'Saved on this device'
      : state.state === 'saving'
        ? `Saving · ${state.done} of ${state.total}`
        : state.state === 'failed'
          ? 'Could not save · tap the arrow to try again'
          : state.state === 'partial'
            ? `${state.done} of ${state.total} saved`
            : 'Not saved'
  return (
    <div style={{ fontFamily: font.body, fontSize: 10.5, color: state.state === 'ready' ? t.ash : t.muted, marginTop: 3, fontWeight: 300 }}>
      {text}
    </div>
  )
}

/**
 * The control at the end of a night's row.
 *
 * A night already on the device shows a tick and does nothing. One being saved
 * shows how far along it is. Anything else offers to save it.
 */
function SaveControl({ state, title, onSave }: { state?: ChapterDownload; title: string; onSave: () => void }) {
  const box: React.CSSProperties = {
    flex: '0 0 auto',
    width: 46,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  }
  if (state?.state === 'ready') {
    return (
      <span style={box} title="Saved on this device">
        <CheckIcon size={15} color={t.ember} />
      </span>
    )
  }
  if (state?.state === 'saving') {
    const pct = state.total ? state.done / state.total : 0
    return (
      <span style={box} role="img" aria-label={`Saving ${title}: ${state.done} of ${state.total}`}>
        <span
          style={{
            width: 20,
            height: 20,
            borderRadius: '50%',
            background: `conic-gradient(${t.ember} ${pct * 360}deg, #2A2723 0)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span style={{ width: 15, height: 15, borderRadius: '50%', background: t.ink }} />
        </span>
      </span>
    )
  }
  return (
    <button onClick={onSave} aria-label={`Save ${title} for offline listening`} style={{ ...box, border: 'none', background: 'none', cursor: 'pointer', padding: 0 }}>
      <DownloadIcon size={17} color={t.ash} />
    </button>
  )
}

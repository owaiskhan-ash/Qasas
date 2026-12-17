'use client'

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { NoirCover } from './NoirCover'
import './story.css'
import { readyStories, type ChapterRef } from '../data/stories'
import { useImageUrl, useDownloads, downloads } from '../lib/downloads'
import { audio } from '../lib/audioEngine'
import { useLang } from '../lib/lang'
import { usePlayback, useProgress } from '../lib/store'
import { queueStore, useQueue } from '../lib/queue'
import { chapterPercent, chapterSeconds, clock } from '../lib/catalog'
import { BackIcon, BookIcon, CheckIcon, ChevronRight, ClockIcon, DownloadIcon, PlayIcon } from './Icons'

export type OpenChapter = (chapter: ChapterRef, sceneIndex?: number) => void

export function SectionHeading({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="section-heading"><h2>{title}</h2>{children}</div>
}

export function StoryCard({
  title, cover, count, arabic, label, illuminated, completed = 0, onOpen,
}: {
  title: string
  cover: string
  count: number
  illuminated?: boolean
  arabic?: string
  label?: string
  completed?: number
  onOpen: () => void
}) {
  const image = useImageUrl(cover)
  return (
    <button type="button" className="story-card q-tile" onClick={onOpen} aria-label={`${title}, ${count} chapters. View chapters`}>
      <span className="story-card__art">
        {illuminated ? <NoirCover image={image} art={cover} /> :
          <img src={image} alt="" loading="lazy" decoding="async" />}
        {arabic && <span className="story-card__arabic" lang="ar" dir="rtl" aria-hidden="true">{arabic}</span>}
        {label && <span className="story-card__badge">{label}</span>}
      </span>
      <span className="story-card__body">
        <span className="story-card__title">{title}</span>
        <span className="story-card__footer">
          <span><BookIcon size={13} /> {completed > 0 ? `${completed} of ${count} finished` : `${count} chapters`}</span>
          <span className="story-card__arrow" aria-hidden="true"><ChevronRight size={14} /></span>
        </span>
      </span>
      {completed > 0 && <span className="story-card__progress" style={{ width: `${Math.min(100, completed / count * 100)}%` }} />}
    </button>
  )
}

const hooks: Record<string, string> = {
  yusuf: 'Eleven stars, the sun and the moon bowed before him.',
  hud: 'They saw a cloud and hoped for rain.',
  maryam: 'Before she was born, her mother made a vow.',
}

export function FeatureChapter({ chapter, resume, onOpen, active, onDetails }: {
  chapter: ChapterRef; resume: boolean; onOpen: OpenChapter; active: boolean; onDetails: () => void
}) {
  const progress = useProgress()
  const { lang } = useLang()
  const playing = useSyncExternalStore(audio.subscribe, () => {
    const current = audio.getSnapshot()
    return current.chapterId === chapter.id && current.playing
  }, () => false)
  const story = readyStories.find(s => s.id === chapter.storyId)
  const art = chapter.storyId === 'yusuf' ? 'stars.png' : story?.cover ?? chapter.scenes[0].image
  const image = useImageUrl(art)
  const seconds = chapterSeconds(chapter.id, lang)
  const percent = chapterPercent(chapter, progress[chapter.id], seconds)
  const minutes = Math.max(1, Math.round(seconds / 60))
  return (
    <article className="marquee-slide" aria-label={chapter.storyTitle} inert={!active}>
      <NoirCover art={art} image={image} priority={active} />
      <span className="air" aria-hidden="true" />
      <div className="marquee-copy">
        <div className="marquee-meta">Chapter {chapter.index + 1} <span>✦</span> {minutes} min</div>
        <h1>{chapter.storyTitle}</h1>
        <p>{resume ? chapter.title : hooks[chapter.storyId] ?? chapter.title}</p>
        <div className="marquee-actions">
          <button className="marquee-play" onClick={() => onOpen(chapter)} aria-label={`${playing ? 'Open player for' : resume ? 'Resume' : 'Play'} ${chapter.title}`}>
            {playing ? <span className="mini-levels" aria-hidden="true"><i/><i/><i/><i/></span> : <PlayIcon size={20} />}
            {playing ? 'Open player' : resume ? 'Resume listening' : 'Begin listening'}
            {resume && <span className="marquee-progress" style={{width: percent + '%'}} />}
          </button>
          <button className="marquee-info" aria-label={`About ${chapter.storyTitle}`} onClick={onDetails}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.3"/>
            </svg>
          </button>
        </div>
      </div>
    </article>
  )
}

export function ChapterCard({ chapter, onOpen, showStory = false, options = true, row = false }: {
  chapter: ChapterRef
  onOpen: OpenChapter
  showStory?: boolean
  options?: boolean
  row?: boolean
}) {
  const progress = useProgress()
  const { chapterId } = usePlayback()
  const { lang } = useLang()
  const image = useImageUrl(chapter.scenes[0]?.image)
  const saved = progress[chapter.id]
  const seconds = chapterSeconds(chapter.id, lang)
  const percent = chapterPercent(chapter, saved, seconds)
  const action = saved?.done ? 'Replay' : saved ? 'Resume' : 'Play'

  if (row) return (
    <article className="episode" data-current={chapterId === chapter.id}>
      <button className="episode-open" onClick={() => onOpen(chapter)}
        aria-label={`${action} ${chapter.storyTitle}, chapter ${chapter.index + 1}: ${chapter.title}`}>
        <span className="episode-still">
          <NoirCover image={image} art={chapter.scenes[0].image} />
          <span className="episode-icon"><PlayIcon size={14} /></span>
          {saved && <span className="episode-progress" style={{width: percent + '%'}} />}
        </span>
        <span className="episode-copy">
          <span className="episode-number">Chapter {String(chapter.index + 1).padStart(2, '0')}</span>
          <span className="episode-title">{chapter.title}</span>
          <span className="episode-time">{clock(seconds)}
            {saved && <span>{saved.done ? 'Finished' : `${Math.floor(percent)}% played`}</span>}
          </span>
        </span>
      </button>
      <ChapterOptions chapter={chapter} />
    </article>
  )

  return (
    <article className="chapter-card chapter-card--wide q-tile" data-current={chapterId === chapter.id ? 'true' : undefined}>
      <button type="button" className="chapter-card__open" onClick={() => onOpen(chapter)} aria-label={`${action} ${chapter.storyTitle}, chapter ${chapter.index + 1}: ${chapter.title}`}>
        {/* The painting is the card. The text sits on its lower shadow, so the
            frame is never cut in half by a solid panel. */}
        <NoirCover image={image} art={chapter.scenes[0].image} />
        <span className="chapter-card__shade" aria-hidden="true" />
        <span className="chapter-card__number">{String(chapter.index + 1).padStart(2, '0')}</span>
        <span className="chapter-card__play" aria-hidden="true"><PlayIcon size={18} /></span>
        <span className="chapter-card__body">
          {showStory && <span className="chapter-card__collection">{chapter.storyTitle}</span>}
          <span className="chapter-card__title">{chapter.title}</span>
          <span className="chapter-card__meta">
            <span><ClockIcon size={12} /> {seconds > 0 ? clock(seconds) : 'Listen'}</span>
            {saved?.done ? <span className="chapter-status"><CheckIcon size={12} /> Finished</span> : saved ? <span className="chapter-status">Continue</span> : null}
          </span>
        </span>
        {saved && <span className="chapter-card__progress" aria-hidden="true"><span style={{ width: `${percent}%` }} /></span>}
      </button>
      {options && <ChapterOptions chapter={chapter} />}
    </article>
  )
}

function ChapterOptions({ chapter }: { chapter: ChapterRef }) {
  const [open, setOpen] = useState(false)
  const [preparing, setPreparing] = useState(false)
  const [failed, setFailed] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const queue = useQueue()
  const downloadState = useDownloads().chapters[chapter.id]
  const queued = queue.includes(chapter.id)
  const ready = downloadState?.state === 'ready'
  const saving = preparing || downloadState?.state === 'saving'

  useEffect(() => {
    if (!open) return
    const outside = (event: Event) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        trigger.current?.focus()
      }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  const download = async () => {
    setPreparing(true)
    setFailed(false)
    try {
      await audio.prepare()
      downloads.requestChapter(chapter.id)
    } catch {
      setFailed(true)
    } finally {
      setPreparing(false)
    }
  }

  return (
    <div ref={root} className="chapter-options" data-open={open ? 'true' : undefined}>
      <button ref={trigger} type="button" className="chapter-options__trigger" aria-label={`Options for ${chapter.title}`} aria-expanded={open} onClick={() => setOpen(!open)}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.7" /><circle cx="12" cy="12" r="1.7" /><circle cx="19" cy="12" r="1.7" /></svg>
      </button>
      {open && <div className="chapter-options__panel q-sheet" role="group" aria-label={`${chapter.title} actions`}>
        <button type="button" onClick={() => { queued ? queueStore.remove(chapter.id) : queueStore.add(chapter.id); setOpen(false); trigger.current?.focus() }}>
          {queued ? <CheckIcon size={16} /> : <span className="queue-plus" aria-hidden="true">+</span>}
          {queued ? 'Remove from queue' : 'Add to queue'}
        </button>
        <button type="button" disabled={ready || saving} onClick={() => void download()}>
          {ready ? <CheckIcon size={16} /> : <DownloadIcon size={16} />}
          {ready ? 'Available offline' : saving ? 'Downloading…' : failed || downloadState?.state === 'failed' ? 'Retry download' : 'Download'}
        </button>
      </div>}
    </div>
  )
}

export function ChapterGrid({ chapters, onOpen, showStory = false, options = true }: {
  chapters: ChapterRef[]
  onOpen: OpenChapter
  showStory?: boolean
  options?: boolean
}) {
  return <div className="chapter-grid">{chapters.map((chapter) => <ChapterCard key={chapter.id} chapter={chapter} onOpen={onOpen} showStory={showStory} options={options} />)}</div>
}

export function ChapterCollection({ id, title, arabic, subtitle, cover, chapters, about, titleCredit, onBack, onOpen }: {
  id: string
  title: string
  arabic: string
  subtitle: string
  cover: string
  chapters: ChapterRef[]
  about: string
  titleCredit?: string
  onBack: () => void
  onOpen: OpenChapter
}) {
  const progress = useProgress()
  const { lang } = useLang()
  const image = useImageUrl(cover)
  const dl = useDownloads()
  const [downloadError, setDownloadError] = useState(false)
  const completed = chapters.filter((chapter) => progress[chapter.id]?.done).length
  const resume = [...chapters].filter((chapter) => progress[chapter.id] && !progress[chapter.id].done)
    .sort((a, b) => progress[b.id].at - progress[a.id].at)[0]
  const start = resume ?? chapters.find((chapter) => !progress[chapter.id]?.done) ?? chapters[0]
  const duration = chapters.reduce((sum, chapter) => sum + chapterSeconds(chapter.id, lang), 0)
  const downloaded = chapters.length > 0 && chapters.every((chapter) => dl.chapters[chapter.id]?.state === 'ready')
  const saving = chapters.some((chapter) => dl.chapters[chapter.id]?.state === 'saving')
  const downloadFailed = downloadError || chapters.some((chapter) => dl.chapters[chapter.id]?.state === 'failed')

  useEffect(() => {
    void audio.prepare().catch(() => {})
    downloads.planStory(id)
  }, [id])

  const saveAll = async () => {
    setDownloadError(false)
    try {
      await audio.prepare()
      chapters.forEach((chapter) => downloads.requestChapter(chapter.id))
    } catch {
      setDownloadError(true)
    }
  }

  return (
    <div className="library-page collection-page" data-story={id}>
      <header className="story-poster">
        <div className="poster-art">
          <NoirCover image={image} art={cover} priority />
          <span className="air" aria-hidden="true" />
        </div>
        <div className="poster-credits">
          <div className="poster-name">
            <h1>{title}</h1>
            <span lang="ar" dir="rtl">{arabic}</span>
          </div>
          <div className="poster-subtitle">{subtitle}</div>
          <p>{about}</p>
          {titleCredit && <small className="narration-title-credit">{titleCredit}</small>}
          {start && <button className="poster-play" onClick={() => onOpen(start)}
            aria-label={`${resume ? 'Continue' : 'Play'} ${title}`}>
            <PlayIcon size={18} />
            {resume ? 'Resume' : completed === chapters.length ? 'Replay' : 'Play'} chapter {start.index + 1}
          </button>}
        </div>
      </header>
      <section className="episodes" aria-label={`${title} chapters`}>
        <SectionHeading title={`${chapters.length} chapters · ${Math.round(duration / 60)} min`}>
          <button type="button" className="download-all" disabled={downloaded || saving} onClick={() => void saveAll()}>
            {downloaded ? <CheckIcon size={14} /> : <DownloadIcon size={14} />}
            {downloaded ? 'Offline ready' : saving ? 'Downloading…' : downloadFailed ? 'Retry download' : 'Download all'}
          </button>
        </SectionHeading>
        {completed > 0 && <div className="collection-progress"><span>{completed} of {chapters.length} finished</span><span className="collection-progress__track"><span style={{ width: `${completed / chapters.length * 100}%` }} /></span></div>}
        {chapters.map(chapter => <ChapterCard key={chapter.id} chapter={chapter} onOpen={onOpen} row />)}
        {chapters.length === 0 && <div className="library-empty"><h2>Chapters are on their way.</h2><button type="button" className="text-link" onClick={onBack}>Back to stories <ChevronRight size={14} /></button></div>}
      </section>

    </div>
  )
}

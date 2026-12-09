'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { ChapterRef } from '../data/stories'
import { useImageUrl, useDownloads, downloads } from '../lib/downloads'
import { audio } from '../lib/audioEngine'
import { useLang } from '../lib/lang'
import { usePlayback, useProgress } from '../lib/store'
import { queueStore, useQueue } from '../lib/queue'
import { chapterPercent, chapterSeconds, clock } from '../lib/catalog'
import { BackIcon, BookIcon, CheckIcon, ChevronRight, ClockIcon, DownloadIcon, PlayIcon, WaveIcon } from './Icons'

export type OpenChapter = (chapter: ChapterRef, sceneIndex?: number) => void

export function SectionHeading({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="section-heading"><h2>{title}</h2>{children}</div>
}

export function StoryCard({
  title, cover, count, arabic, label, completed = 0, onOpen,
}: {
  title: string
  cover: string
  count: number
  arabic?: string
  label?: string
  completed?: number
  onOpen: () => void
}) {
  const image = useImageUrl(cover)
  return (
    <button type="button" className="story-card q-tile" onClick={onOpen} aria-label={`${title}, ${count} chapters. View chapters`}>
      <span className="story-card__art">
        <img src={image} alt="" loading="lazy" decoding="async" />
        {arabic && <span className="story-card__arabic" lang="ar" dir="rtl" aria-hidden="true">{arabic}</span>}
        {label && <span className="story-card__badge">{label}</span>}
      </span>
      <span className="story-card__body">
        <span className="story-card__title">{title}</span>
        <span className="story-card__footer">
          <span><BookIcon size={13} /> {count} chapters{completed > 0 ? ` · ${completed} finished` : ''}</span>
          <span className="story-card__arrow" aria-hidden="true"><ChevronRight size={14} /></span>
        </span>
      </span>
      {completed > 0 && <span className="story-card__progress" style={{ width: `${Math.min(100, completed / count * 100)}%` }} />}
    </button>
  )
}

/** The papercut art for a featured chapter, matched to its story. */
function heroArt(chapter: ChapterRef, fallback: string | undefined) {
  if (chapter.storyId === 'yusuf') return 'assets/ui/hero-well.png'
  if (chapter.storyId === 'maryam') return 'assets/scenes/cover-maryam.png'
  if (chapter.storyId === 'hud') return 'assets/scenes/cover-hud.png'
  return fallback
}

export function FeatureChapter({ chapter, resume, onOpen }: { chapter: ChapterRef; resume: boolean; onOpen: OpenChapter }) {
  const progress = useProgress()
  const { lang } = useLang()
  const sceneImage = useImageUrl(chapter.scenes[0]?.image)
  const seconds = chapterSeconds(chapter.id, lang)
  const percent = chapterPercent(chapter, progress[chapter.id], seconds)
  const image = heroArt(chapter, sceneImage)
  const minutes = Math.max(1, Math.round(seconds / 60))
  return (
    <button type="button" className="feature-chapter q-tile" onClick={() => onOpen(chapter)} aria-label={`${resume ? 'Resume' : 'Play'} ${chapter.title}`}>
      <span className="feature-chapter__art">
        <img src={image} alt="" fetchPriority="high" />
        <span className="feature-chapter__play" aria-hidden="true"><PlayIcon size={26} /></span>
        <span className="feature-chapter__duration"><ClockIcon size={13} /> {minutes} MIN</span>
      </span>
      <span className="feature-chapter__strip">
        <span className="feature-chapter__titles">
          <span className="feature-chapter__title">{chapter.title}</span>
          <span className="feature-chapter__meta">The story of {chapter.storyTitle} (AS)</span>
        </span>
        <span className="feature-chapter__audio" aria-hidden="true"><WaveIcon size={15} /> AUDIO</span>
      </span>
      {resume && <span className="feature-chapter__progress" style={{ width: `${percent}%` }} />}
    </button>
  )
}

export function ChapterCard({ chapter, onOpen, showStory = false, options = true }: {
  chapter: ChapterRef
  onOpen: OpenChapter
  showStory?: boolean
  options?: boolean
}) {
  const progress = useProgress()
  const { chapterId } = usePlayback()
  const { lang } = useLang()
  const image = useImageUrl(chapter.scenes[0]?.image)
  const saved = progress[chapter.id]
  const seconds = chapterSeconds(chapter.id, lang)
  const percent = chapterPercent(chapter, saved, seconds)
  const action = saved?.done ? 'Replay' : saved ? 'Resume' : 'Play'

  return (
    <article className="chapter-card q-tile" data-current={chapterId === chapter.id ? 'true' : undefined}>
      <button type="button" className="chapter-card__open" onClick={() => onOpen(chapter)} aria-label={`${action} ${chapter.storyTitle}, chapter ${chapter.index + 1}: ${chapter.title}`}>
        <span className="chapter-card__art">
          <img src={image} alt="" loading="lazy" decoding="async" />
          <span className="chapter-card__number">{String(chapter.index + 1).padStart(2, '0')}</span>
          <span className="chapter-card__play" aria-hidden="true"><PlayIcon size={20} /></span>
        </span>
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

export function ChapterCollection({ id, title, subtitle, cover, chapters, about, onBack, onOpen }: {
  id: string
  title: string
  subtitle: string
  cover: string
  chapters: ChapterRef[]
  about: string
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
    <div className="library-page collection-page">
      <button type="button" className="back-link" onClick={onBack}><BackIcon size={16} /> Back</button>
      <header className="collection-header">
        <img src={image} alt="" />
        <div className="collection-header__shade" />
        <div className="collection-header__body">
          <span className="card-eyebrow">{subtitle}</span>
          <h1>{title}</h1>
          <p>{chapters.length} chapters <span>·</span> {Math.round(duration / 60)} min</p>
        </div>
        {start && <button type="button" className="collection-play q-knob q-press" onClick={() => onOpen(start)} aria-label={`${resume ? 'Continue' : 'Play'} ${title}`}><PlayIcon size={23} /></button>}
      </header>
      <section aria-label={`${title} chapters`}>
        <SectionHeading title="Chapters">
          <button type="button" className="download-all" disabled={downloaded || saving} onClick={() => void saveAll()}>
            {downloaded ? <CheckIcon size={14} /> : <DownloadIcon size={14} />}
            {downloaded ? 'Offline ready' : saving ? 'Downloading…' : downloadFailed ? 'Retry download' : 'Download all'}
          </button>
        </SectionHeading>
        {completed > 0 && <div className="collection-progress"><span>{completed} of {chapters.length} finished</span><span className="collection-progress__track"><span style={{ width: `${completed / chapters.length * 100}%` }} /></span></div>}
        <ChapterGrid chapters={chapters} onOpen={onOpen} />
        {chapters.length === 0 && <div className="library-empty"><h2>Chapters are on their way.</h2><button type="button" className="text-link" onClick={onBack}>Back to stories <ChevronRight size={14} /></button></div>}
      </section>
      <details className="story-about"><summary>About this story <span aria-hidden="true">+</span></summary><p>{about}</p></details>
    </div>
  )
}

import { NoirCover } from '../components/NoirCover'
import { useState, type ReactNode } from 'react'
import { asset, chapterById } from '../data/stories'
import { verseText } from '../data/verses'
import { useProgress } from '../lib/store'
import { keptStore, useKept } from '../lib/kept'
import { momentsStore, useMoments } from '../lib/moments'
import { queueStore, useQueue } from '../lib/queue'
import { BookmarkIcon, CloseIcon, PlayIcon } from '../components/Icons'
import { ChapterGrid, type OpenChapter } from '../components/LibraryCards'

type Mode = 'chapters' | 'verses' | 'moments' | 'queue'

export function Saved({ onOpen, onBrowse }: { onOpen: OpenChapter; onBrowse: () => void }) {
  const progress = useProgress()
  const kept = useKept()
  const moments = useMoments()
  const queue = useQueue()
  const [mode, setMode] = useState<Mode>('chapters')
  const chapters = Object.entries(progress).sort((a, b) => b[1].at - a[1].at).flatMap(([id]) => {
    const chapter = chapterById(id)
    return chapter ? [chapter] : []
  })
  const queuedChapters = queue.flatMap((id) => {
    const chapter = chapterById(id)
    return chapter ? [chapter] : []
  })
  const tabs: { id: Mode; label: string; count: number }[] = [
    { id: 'chapters', label: 'Chapters', count: chapters.length },
    { id: 'verses', label: 'Verses', count: kept.length },
    { id: 'moments', label: 'Moments', count: moments.length },
    { id: 'queue', label: 'Queue', count: queue.length },
  ]

  return (
    <div className="library-page saved-page">
      <header className="page-heading"><span className="page-eyebrow">Keep the good close</span><h1>Saved</h1></header>
      <div className="filter-pills saved-filters" role="group" aria-label="Saved items">
        {tabs.map((tab) => <button type="button" key={tab.id} className="filter-pill q-chip" aria-pressed={mode === tab.id} onClick={() => setMode(tab.id)}>{tab.label}{tab.count > 0 && <span className="filter-count">{tab.count}</span>}</button>)}
      </div>

      {mode === 'chapters' && (chapters.length ? <ChapterGrid chapters={chapters} onOpen={onOpen} showStory /> : <EmptySaved title="Your stories will be here." onBrowse={onBrowse}>Start a chapter to keep your place.</EmptySaved>)}

      {mode === 'verses' && (kept.length ? <div className="saved-verses">
        {kept.map((verse) => {
          const chapter = chapterById(verse.chapterId)
          const scene = chapter?.scenes.findIndex((item) => item.refs.some((ref) => ref.loc === verse.loc) || item.verse?.ref.replace(/^Qur[’']an\s+/, '') === verse.loc)
          return <article key={verse.loc} className="saved-verse q-raise">
            <button type="button" className="saved-verse__open" disabled={!chapter} onClick={() => chapter && onOpen(chapter, scene !== undefined && scene >= 0 ? scene : undefined)} aria-label={`Open Qur’an ${verse.loc} in its chapter`}>
              <span className="card-eyebrow">Qur’an {verse.loc}</span>
              <span lang="ar" dir="rtl" className="saved-verse__arabic">{verseText(verse.loc)}</span>
            </button>
            <button type="button" className="saved-remove" aria-label={`Remove saved verse ${verse.loc}`} onClick={() => keptStore.toggle(verse.loc, verse.chapterId)}><CloseIcon size={15} /></button>
          </article>
        })}
      </div> : <EmptySaved title="A place for your verses." onBrowse={onBrowse}>Keep a verse while listening.</EmptySaved>)}

      {mode === 'moments' && (moments.length ? <div className="chapter-grid">
        {moments.map((moment) => {
          const chapter = chapterById(moment.chapterId)
          const scene = chapter?.scenes[moment.scene]
          if (!chapter || !scene) return null
          return <article key={`${moment.chapterId}:${moment.scene}`} className="chapter-card saved-moment q-tile">
            <button type="button" className="chapter-card__open" onClick={() => onOpen(chapter, moment.scene)} aria-label={`Play saved moment: ${scene.caption}`}>
              <span className="chapter-card__art"><NoirCover image={asset(scene.image)} art={scene.image} /><span className="chapter-card__play"><PlayIcon size={20} /></span></span>
              <span className="chapter-card__body"><span className="chapter-card__collection">{chapter.storyTitle} · Ch. {chapter.index + 1}</span><span className="chapter-card__title">{scene.caption}</span><span className="chapter-card__meta">Scene {moment.scene + 1}</span></span>
            </button>
            <button type="button" className="saved-remove" aria-label={`Remove saved moment ${scene.caption}`} onClick={() => momentsStore.remove(moment.chapterId, moment.scene)}><CloseIcon size={15} /></button>
          </article>
        })}
      </div> : <EmptySaved title="Remember a moment." onBrowse={onBrowse}>Save a scene from the player.</EmptySaved>)}

      {mode === 'queue' && (queuedChapters.length ? <>
        <div className="chapter-results-heading"><p>Plays in this order</p><button type="button" className="text-link" onClick={() => queueStore.clear()}>Clear queue</button></div>
        <ChapterGrid chapters={queuedChapters} onOpen={(chapter) => { queueStore.take(chapter.id); onOpen(chapter) }} showStory />
      </> : <EmptySaved title="Choose what plays next." onBrowse={onBrowse}>Add chapters using the card’s ··· menu.</EmptySaved>)}
    </div>
  )
}

function EmptySaved({ title, children, onBrowse }: { title: string; children: ReactNode; onBrowse: () => void }) {
  return <div className="library-empty"><BookmarkIcon size={28} /><h2>{title}</h2><p>{children}</p><button type="button" className="primary-small q-chip" onClick={onBrowse}>Browse categories</button></div>
}

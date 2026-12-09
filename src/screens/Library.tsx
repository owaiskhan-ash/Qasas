import { useMemo, useState } from 'react'
import { allChapters, categories, longerVersions, readyStories } from '../data/stories'
import { playbackChapters } from '../data/longChapters'
import { normaliseQuery } from '../lib/catalog'
import { ChapterCollection, ChapterGrid, type OpenChapter } from '../components/LibraryCards'
import { CloseIcon, SearchIcon } from '../components/Icons'

export function ChapterBrowser({ onOpenChapter }: { onOpenChapter: OpenChapter }) {
  const [collection, setCollection] = useState('all')
  const [query, setQuery] = useState('')
  const [theme, setTheme] = useState('all')
  const collections = [
    { id: 'all', label: 'All' },
    ...readyStories.map((story) => ({ id: story.id, label: story.prophet })),
    ...longerVersions.filter((version) => version.status === 'ready').map((version) => ({ id: version.id, label: 'In depth' })),
  ]
  const chapters = useMemo(() => {
    const needle = normaliseQuery(query.trim())
    return playbackChapters.filter((chapter) => {
      if (collection !== 'all' && chapter.storyId !== collection) return false
      if (theme !== 'all') {
        const story = readyStories.find((item) => item.id === chapter.storyId || (chapter.storyId === 'yusuf-in-depth' && item.id === 'yusuf'))
        if (!story?.categories.includes(theme)) return false
      }
      return !needle || normaliseQuery(`${chapter.title} ${chapter.storyTitle} chapter ${chapter.index + 1} ${String(chapter.index + 1).padStart(2, '0')}`).includes(needle)
    })
  }, [collection, query, theme])

  return (
    <div className="library-page browser-page">
      <header className="page-heading"><span className="page-eyebrow">Find your next listen</span><h1>Chapters</h1></header>
      <div className="library-search q-well">
        <SearchIcon size={18} />
        <input aria-label="Find a chapter" placeholder="Find a chapter…" type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
        {query && <button type="button" onClick={() => setQuery('')} aria-label="Clear chapter search"><CloseIcon size={16} /></button>}
      </div>
      <div className="filter-pills" role="group" aria-label="Filter chapters by story">
        {collections.map((item) => <button type="button" key={item.id} className="filter-pill q-chip" aria-pressed={collection === item.id} onClick={() => setCollection(item.id)}>{item.label}</button>)}
      </div>
      <div className="chapter-results-heading">
        <p role="status" aria-live="polite">{chapters.length} {chapters.length === 1 ? 'chapter' : 'chapters'}</p>
        <select aria-label="Filter chapters by theme" value={theme} onChange={(event) => setTheme(event.target.value)}>
          <option value="all">All themes</option>
          {categories.map((category) => <option key={category.id} value={category.id}>{category.label}</option>)}
        </select>
      </div>
      {chapters.length > 0 ? <ChapterGrid chapters={chapters} onOpen={onOpenChapter} showStory /> : <div className="library-empty">
        <SearchIcon size={26} />
        <h2>No chapters found</h2>
        <p>Try another title or story.</p>
        <button type="button" className="text-link" onClick={() => { setQuery(''); setCollection('all'); setTheme('all') }}>Clear filters</button>
      </div>}
    </div>
  )
}

export function StoryDetail({ storyId, onBack, onOpenChapter }: {
  storyId: string
  onBack: () => void
  onOpenChapter: OpenChapter
}) {
  const story = readyStories.find((item) => item.id === storyId)
  if (!story) return <div className="library-page library-empty"><h1>Story unavailable</h1><button type="button" className="text-link" onClick={onBack}>Back to stories</button></div>
  return <ChapterCollection
    id={story.id}
    title={story.prophet}
    subtitle={story.title}
    cover={story.cover}
    chapters={allChapters.filter((chapter) => chapter.storyId === story.id)}
    about={story.blurb}
    onBack={onBack}
    onOpen={onOpenChapter}
  />
}

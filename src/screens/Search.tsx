import { useMemo, useState } from 'react'
import { allChapters, asset, type ChapterRef, type Scene } from '../data/stories'
import { playbackChapters } from '../data/longChapters'
import { normaliseQuery } from '../lib/catalog'
import { ChapterGrid, SectionHeading, type OpenChapter } from '../components/LibraryCards'
import { CloseIcon, PlayIcon, SearchIcon } from '../components/Icons'

type Hit = { chapter: ChapterRef; scene: Scene; index: number; excerpt: string }

export function Search({ onOpenChapter }: { onOpenChapter: OpenChapter }) {
  const [query, setQuery] = useState('')
  const needle = normaliseQuery(query.trim())
  const results = useMemo<Hit[]>(() => {
    if (needle.length < 2) return []
    const hits: Hit[] = []
    for (const chapter of playbackChapters) {
      const titleMatch = normaliseQuery(`${chapter.title} ${chapter.storyTitle}`).includes(needle)
      chapter.scenes.forEach((scene, index) => {
        if (titleMatch && index === 0) {
          hits.push({ chapter, scene, index, excerpt: scene.caption })
          return
        }
        if (titleMatch) return
        const fields = [scene.text, scene.textHi ?? '', scene.caption, scene.alt, ...scene.refs.map((ref) => `${ref.work} ${ref.loc}`)]
        const match = fields.find((field) => normaliseQuery(field).includes(needle))
        if (match) {
          const at = Math.max(0, normaliseQuery(match).indexOf(needle) - 25)
          hits.push({ chapter, scene, index, excerpt: `${at > 0 ? '…' : ''}${match.slice(at, at + 105)}${match.length > at + 105 ? '…' : ''}` })
        }
      })
    }
    return hits.slice(0, 40)
  }, [needle])

  return (
    <div className="library-page search-page">
      <header className="page-heading"><span className="page-eyebrow">Stories, scenes & verses</span><h1>Search</h1></header>
      <div className="library-search q-well">
        <SearchIcon size={18} />
        <input aria-label="Search stories, scenes and verses" type="search" placeholder="A story, a scene, a verse…" autoFocus value={query} onChange={(event) => setQuery(event.target.value)} />
        {query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search"><CloseIcon size={16} /></button>}
      </div>
      {needle.length < 2 ? <>
        <div className="search-suggestions" role="group" aria-label="Search suggestions">{['The well', 'Mercy', 'Maryam', '12:4'].map((word) => <button type="button" key={word} className="filter-pill q-chip" onClick={() => setQuery(word)}>{word}</button>)}</div>
        <SectionHeading title="A place to begin" />
        <ChapterGrid chapters={allChapters.slice(0, 2)} onOpen={onOpenChapter} showStory options={false} />
      </> : <>
        <div className="chapter-results-heading"><p role="status" aria-live="polite">{results.length}{results.length === 40 ? '+' : ''} {results.length === 1 ? 'match' : 'matches'}</p></div>
        <div className="chapter-grid">
          {results.map(({ chapter, scene, index, excerpt }) => <button type="button" key={`${chapter.id}:${index}`} className="scene-result q-tile" onClick={() => onOpenChapter(chapter, index)} aria-label={`Play ${chapter.title}, scene ${index + 1}`}>
            <span className="chapter-card__art"><img src={asset(scene.image)} alt="" loading="lazy" /><span className="chapter-card__play"><PlayIcon size={20} /></span></span>
            <span className="chapter-card__body"><span className="chapter-card__collection">{chapter.storyTitle} · Ch. {chapter.index + 1}</span><span className="chapter-card__title">{chapter.title}</span><span className="scene-result__excerpt">{excerpt}</span><span className="chapter-card__meta">Scene {index + 1}</span></span>
          </button>)}
        </div>
        {!results.length && <div className="library-empty"><SearchIcon size={28} /><h2>No matches yet.</h2><p>Try a name, a place, or a verse number.</p><button type="button" className="text-link" onClick={() => setQuery('')}>Clear search</button></div>}
      </>}
    </div>
  )
}

import { tick } from '../lib/haptics'
import { NoirCover } from '../components/NoirCover'
import { useRef, useState } from 'react'
import './home.css'
import { allChapters, readyStories, asset } from '../data/stories'
import { useProgress } from '../lib/store'
import { chapterSeconds } from '../lib/catalog'
import { useLang } from '../lib/lang'
import { FeatureChapter, SectionHeading, StoryCard, type OpenChapter } from '../components/LibraryCards'
import { ChevronRight, PlayIcon } from '../components/Icons'

export function Home({ onOpenChapter, onOpenStory, onBrowseCategories }: {
  onOpenChapter: OpenChapter
  onOpenStory: (id: string) => void
  onBrowseCategories: () => void
}) {
  const progress = useProgress()
  const { lang } = useLang()
  const resume = [...allChapters]
    .filter((chapter) => progress[chapter.id] && !progress[chapter.id].done)
    .sort((a, b) => progress[b.id].at - progress[a.id].at)[0]
  const featured = resume ?? allChapters[0]
  const rail = useRef<HTMLDivElement>(null)
  const [slide, setSlide] = useState(0)
  const chapters = [featured, ...readyStories
    .filter(story => story.id !== featured.storyId)
    .map(story => allChapters.find(c => c.storyId === story.id)!)]
  const tonight = allChapters[0]
  const tonightMinutes = Math.max(1, Math.round(chapterSeconds(tonight.id, lang) / 60))

  return (
    <div className="library-page home-page">
      <section className="marquee" aria-label="Featured stories" aria-roledescription="carousel">
        <div className="marquee-track" ref={rail} onScroll={event => {
          const track = event.currentTarget
          setSlide(Math.round(track.scrollLeft / track.clientWidth))
        }}>
          {chapters.map((chapter, i) =>
            <FeatureChapter key={chapter.storyId} chapter={chapter} resume={i === 0 && !!resume} onOpen={onOpenChapter} active={slide === i} onDetails={() => onOpenStory(chapter.storyId)} />
          )}
        </div>
        <div className="marquee-pages">
          {chapters.map((chapter, i) => <button key={chapter.id} aria-label={`Show ${chapter.storyTitle}`}
            aria-current={i === slide} onClick={() => {
              tick()
              const track = rail.current
              if (track) track.scrollTo({left: i * track.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'})
            }} />)}
        </div>
      </section>

      <section aria-label="Popular stories">
        <SectionHeading title="Popular stories">
          <button type="button" className="text-link" onClick={onBrowseCategories}>See all <ChevronRight size={13} /></button>
        </SectionHeading>
        <div className="story-rail">
          {readyStories.map((story) => <StoryCard
            key={story.id}
            title={story.prophet}
            arabic={story.arabic}
            cover={story.cover}
            illuminated
            count={story.chapters.length}
            completed={story.chapters.filter((chapter) => progress[chapter.id]?.done).length}
            onOpen={() => onOpenStory(story.id)}
          />)}
        </div>
      </section>

      <section className="tonight" aria-label="For tonight">
        <SectionHeading title="For tonight">
          <button type="button" className="text-link" onClick={onBrowseCategories}>See all <ChevronRight size={13} /></button>
        </SectionHeading>
        <button type="button" className="tonight-card q-tile" onClick={() => onOpenChapter(tonight)} aria-label={`Before you sleep: ${tonight.title}, ${tonightMinutes} min`}>
          <span className="tonight-card__art">
            <NoirCover image={asset(tonight.scenes[0].image)} art={tonight.scenes[0].image} />
          </span>
          <span className="tonight-card__body">
            <span className="tonight-card__title">{tonight.title}</span>
            <span className="tonight-card__meta">{tonight.storyTitle} · {tonightMinutes} min</span>
          </span>
          <span className="tonight-card__play" aria-hidden="true"><PlayIcon size={20} /></span>
        </button>
      </section>
    </div>
  )
}

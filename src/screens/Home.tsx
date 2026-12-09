import { allChapters, longerVersions, readyStories } from '../data/stories'
import { playbackChapters } from '../data/longChapters'
import { useProgress } from '../lib/store'
import { ChapterCard, FeatureChapter, SectionHeading, StoryCard, type OpenChapter } from '../components/LibraryCards'
import { ChevronRight } from '../components/Icons'

export function Home({ onOpenChapter, onOpenStory, onOpenLongerVersion, onBrowseChapters }: {
  onOpenChapter: OpenChapter
  onOpenStory: (id: string) => void
  onOpenLongerVersion: (id: string) => void
  onBrowseChapters: () => void
}) {
  const progress = useProgress()
  const resume = [...playbackChapters]
    .filter((chapter) => progress[chapter.id] && !progress[chapter.id].done)
    .sort((a, b) => progress[b.id].at - progress[a.id].at)[0]
  const featured = resume ?? allChapters[0]
  const firstChapters = readyStories.flatMap((story) => {
    const chapter = allChapters.find((item) => item.storyId === story.id)
    return chapter ? [chapter] : []
  })

  return (
    <div className="library-page home-page">
      <header className="page-heading">
        <span className="page-eyebrow">Stories, told slowly</span>
        <h1>A story awaits.</h1>
      </header>

      {featured && <FeatureChapter chapter={featured} resume={!!resume} onOpen={onOpenChapter} />}

      <section aria-label="Browse stories">
        <SectionHeading title="Browse stories">
          <button type="button" className="text-link" onClick={onBrowseChapters}>All chapters <ChevronRight size={13} /></button>
        </SectionHeading>
        <div className="story-grid">
          {readyStories.map((story) => <StoryCard
            key={story.id}
            title={story.prophet}
            arabic={story.arabic}
            cover={story.cover}
            count={story.chapters.length}
            completed={story.chapters.filter((chapter) => progress[chapter.id]?.done).length}
            onOpen={() => onOpenStory(story.id)}
          />)}
          {longerVersions.filter((version) => version.status === 'ready').map((version) => {
            const chapters = playbackChapters.filter((chapter) => chapter.storyId === version.id)
            return <StoryCard
              key={version.id}
              title={version.title}
              cover={version.id === 'yusuf-in-depth' ? 'well.png' : version.cover}
              label="In depth"
              count={chapters.length}
              completed={chapters.filter((chapter) => progress[chapter.id]?.done).length}
              onOpen={() => onOpenLongerVersion(version.id)}
            />
          })}
        </div>
      </section>

      <section className="first-chapters" aria-label="First chapters">
        <SectionHeading title="Begin a new story"><span className="section-caption">Chapter one</span></SectionHeading>
        <div className="chapter-rail">
          {firstChapters.map((chapter) => <ChapterCard key={chapter.id} chapter={chapter} onOpen={onOpenChapter} showStory options={false} />)}
        </div>
      </section>
    </div>
  )
}

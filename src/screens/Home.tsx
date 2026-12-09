import { allChapters, longerVersions, readyStories, asset } from '../data/stories'
import { playbackChapters } from '../data/longChapters'
import { useProgress } from '../lib/store'
import { chapterSeconds } from '../lib/catalog'
import { useLang } from '../lib/lang'
import { FeatureChapter, SectionHeading, StoryCard, type OpenChapter } from '../components/LibraryCards'
import { ChevronRight, PlayIcon } from '../components/Icons'
import { coverFor, tonightArtFor, useAppearance } from '../lib/appearance'

export function Home({ onOpenChapter, onOpenStory, onOpenLongerVersion, onBrowseChapters }: {
  onOpenChapter: OpenChapter
  onOpenStory: (id: string) => void
  onOpenLongerVersion: (id: string) => void
  onBrowseChapters: () => void
}) {
  const progress = useProgress()
  const { lang } = useLang()
  const appearance = useAppearance()
  const resume = [...playbackChapters]
    .filter((chapter) => progress[chapter.id] && !progress[chapter.id].done)
    .sort((a, b) => progress[b.id].at - progress[a.id].at)[0]
  const featured = resume ?? allChapters[0]
  const tonight = allChapters[0]
  const tonightMinutes = Math.max(1, Math.round(chapterSeconds(tonight.id, lang) / 60))

  return (
    <div className="library-page home-page">
      <header className="page-heading home-heading">
        <h1>A story awaits.</h1>
        <p className="home-heading__sub">Listen to timeless stories.</p>
      </header>

      {featured && <FeatureChapter chapter={featured} resume={!!resume} onOpen={onOpenChapter} />}

      <section aria-label="Popular stories">
        <SectionHeading title="Popular stories">
          <button type="button" className="text-link" onClick={onBrowseChapters}>See all <ChevronRight size={13} /></button>
        </SectionHeading>
        <div className="story-rail">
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
              cover={coverFor(version.id === 'yusuf-in-depth' ? 'well.png' : version.cover, appearance)}
              label="In depth"
              count={chapters.length}
              completed={chapters.filter((chapter) => progress[chapter.id]?.done).length}
              onOpen={() => onOpenLongerVersion(version.id)}
            />
          })}
        </div>
      </section>

      <section className="tonight" aria-label="For tonight">
        <SectionHeading title="For tonight">
          <button type="button" className="text-link" onClick={onBrowseChapters}>See all <ChevronRight size={13} /></button>
        </SectionHeading>
        <button type="button" className="tonight-card q-tile" onClick={() => onOpenChapter(tonight)} aria-label={`Before you sleep: ${tonight.title}, ${tonightMinutes} minutes`}>
          <span className="tonight-card__art">
            <img src={asset(tonightArtFor(tonight.scenes[0]?.image, appearance) ?? '')} alt="" loading="lazy" decoding="async" />
          </span>
          <span className="tonight-card__body">
            <span className="tonight-card__title">Before you sleep</span>
            <span className="tonight-card__meta">A calming tale · {tonightMinutes} min</span>
          </span>
          <span className="tonight-card__play" aria-hidden="true"><PlayIcon size={20} /></span>
        </button>
      </section>
    </div>
  )
}

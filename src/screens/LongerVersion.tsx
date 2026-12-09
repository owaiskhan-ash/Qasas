import { longerVersions } from '../data/stories'
import { allLongerChapters } from '../data/longChapters'
import { ChapterCollection, type OpenChapter } from '../components/LibraryCards'

export function LongerVersionDetail({ versionId, onBack, onOpenChapter }: {
  versionId: string
  onBack: () => void
  onOpenChapter: OpenChapter
}) {
  const version = longerVersions.find((item) => item.id === versionId)
  if (!version) return <div className="library-page library-empty"><h1>Story unavailable</h1><button type="button" className="text-link" onClick={onBack}>Back to stories</button></div>
  return <ChapterCollection
    id={version.id}
    title={version.title}
    subtitle="Longer listening"
    cover={version.cover}
    chapters={allLongerChapters.filter((chapter) => chapter.storyId === version.id)}
    about={version.blurb}
    onBack={onBack}
    onOpen={onOpenChapter}
  />
}

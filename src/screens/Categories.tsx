'use client'

import type { CSSProperties } from 'react'
import { libraryCategories, type LibraryCategoryId } from '../data/libraryCategories'
import { readyStories } from '../data/stories'
import { iblisStory } from '../data/iblis'
import { BackIcon, ChevronRight } from '../components/Icons'
import { SectionHeading, StoryCard } from '../components/LibraryCards'

export function CategoriesHome({ onOpenCategory }: { onOpenCategory: (id: LibraryCategoryId) => void }) {
  return (
    <div className="library-page categories-page">
      <header className="page-heading">
        <span className="page-eyebrow">Browse the stories</span>
        <h1>Categories</h1>
        <p className="categories-intro">Choose a tradition first. Each collection opens into its chapters.</p>
      </header>

      <div className="major-category-list">
        {libraryCategories.map((category) => (
          <button
            type="button"
            key={category.id}
            className="major-category-card q-tile"
            data-coming={category.status === 'coming' ? 'true' : undefined}
            onClick={() => onOpenCategory(category.id)}
            aria-label={`${category.title}. ${category.subtitle}. ${category.status === 'coming' ? 'Coming soon' : 'Open category'}`}
            style={{ '--category-accent': category.accent } as CSSProperties}
          >
            <img className="major-category-card__image" src={category.image} alt="" loading="lazy" decoding="async" />
            <span className="major-category-card__shade" aria-hidden="true" />
            <span className="major-category-card__glow" aria-hidden="true" />
            <span className="major-category-card__body">
              <span className="major-category-card__eyebrow"><span className="major-category-card__mark">{category.mark}</span>{category.subtitle}</span>
              <span className="major-category-card__title">{category.title}</span>
              <span className="major-category-card__description">{category.description}</span>
              {category.status === 'coming' && <span className="major-category-card__status">Coming soon</span>}
            </span>
            <span className="major-category-card__arrow" aria-hidden="true"><ChevronRight size={17} /></span>
          </button>
        ))}
      </div>
    </div>
  )
}

export function CategoryDetail({
  categoryId,
  onBack,
  onOpenStory,
}: {
  categoryId: LibraryCategoryId
  onBack: () => void
  onOpenStory: (id: string) => void
}) {
  const category = libraryCategories.find((item) => item.id === categoryId)!

  return (
    <div className="library-page category-detail-page">
      <button type="button" className="back-link" onClick={onBack}><BackIcon size={16} /> Categories</button>
      <header className="page-heading">
        <span className="page-eyebrow">{category.subtitle}</span>
        <h1>{category.title}</h1>
      </header>

      {categoryId === 'prophets' && <>
        <SectionHeading title="Prophet stories" />
        <div className="story-grid">
          {readyStories.map((story) => (
            <StoryCard
              key={story.id}
              title={story.prophet}
              arabic={story.arabic}
              cover={story.cover}
              count={story.chapters.length}
              label="Prophet"
              onOpen={() => onOpenStory(story.id)}
            />
          ))}
        </div>
      </>}

      {categoryId === 'sahaba' && <div className="category-coming q-well">
        <img className="category-coming__image" src={category.image} alt="" loading="lazy" decoding="async" />
        <span className="category-coming__mark" aria-hidden="true">{category.mark}</span>
        <h2>In preparation</h2>
        <p>The companions remain in their own collection, separate from the Prophets. Their stories are being prepared and reviewed.</p>
      </div>}

      {categoryId === 'iblis' && <IblisScriptPreview />}
    </div>
  )
}

const iblisBatches = [
  { title: 'Batch I · What revelation says', start: 0, end: 5 },
  { title: 'Batch II · The refusal', start: 5, end: 10 },
  { title: 'Batch III · The vow and its limit', start: 10, end: 14 },
  { title: 'Batch IV · Adam, the whisper, and repentance', start: 14, end: 20 },
  { title: 'Batch V · The warning for us', start: 20, end: 24 },
]
const iblisAudioPreviewChapters = new Set(['iblis-1', 'iblis-2'])

function IblisScriptPreview() {
  return (
    <section className="iblis-script-preview" aria-label="Iblis script preview">
      <div className="iblis-script-notice q-well">
        <span className="page-eyebrow">English script · 24 chapters</span>
        <h2>Listen to the opening audio preview</h2>
        <p>The English voice is selected, and the first ten scenes (Chapters I–II) now have audio controls. The remaining recordings and symbolic artwork are still in progress, so this stays a script preview, not part of the main player. Later chapters are guidance by theme, not an invented timeline.</p>
      </div>

      {iblisBatches.map((batch) => (
        <section className="iblis-script-batch" key={batch.title} aria-label={batch.title}>
          <SectionHeading title={batch.title} />
          <div className="iblis-script-list">
            {iblisStory.chapters.slice(batch.start, batch.end).map((chapter) => (
              <details className="iblis-script-chapter q-tile" key={chapter.id}>
                <summary>
                  <span className="iblis-script-chapter__number">{chapter.kicker}</span>
                  <span className="iblis-script-chapter__title">{chapter.title}</span>
                  <span className="iblis-script-chapter__count">{chapter.scenes.length} scenes</span>
                </summary>
                <div className="iblis-script-scenes">
                  {chapter.scenes.map((scene, sceneIndex) => (
                    <article className="iblis-script-scene" key={scene.id}>
                      <h3>{scene.caption}</h3>
                      <p>{scene.text}</p>
                      {iblisAudioPreviewChapters.has(chapter.id) && <audio
                        className="iblis-script-audio"
                        controls
                        preload="none"
                        src={`audio/en/${chapter.id}-${sceneIndex}.mp3`}
                        aria-label={`Listen to ${chapter.title}: ${scene.caption}`}
                      />}
                      <div className="iblis-script-citations" aria-label="Qur’an citations">
                        {scene.refs.map((ref) => <span key={`${scene.id}:${ref.loc}`}>{ref.work} {ref.loc}</span>)}
                      </div>
                      {scene.verse && <blockquote className="iblis-script-verse">
                        <p className="iblis-script-verse__arabic" lang="ar" dir="rtl">{scene.verse.arabic}</p>
                        <span className="iblis-script-verse__label">Approximate English meaning · draft</span>
                        <p>{scene.verse.english}</p>
                        <cite>{scene.verse.ref}</cite>
                      </blockquote>}
                    </article>
                  ))}
                </div>
              </details>
            ))}
          </div>
        </section>
      ))}
    </section>
  )
}

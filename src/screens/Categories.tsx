'use client'

import type { CSSProperties } from 'react'
import { libraryCategories, type LibraryCategoryId } from '../data/libraryCategories'
import { readyStories } from '../data/stories'
import { iblisStory, iblisScriptChapters } from '../data/iblis'
import { BackIcon, ChevronRight } from '../components/Icons'
import { ChapterCollection, SectionHeading, StoryCard, type OpenChapter } from '../components/LibraryCards'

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
            <img className="major-category-card__image category-light" src={category.image} alt="" loading="lazy" decoding="async" />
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
  onOpenChapter,
}: {
  categoryId: LibraryCategoryId
  onBack: () => void
  onOpenStory: (id: string) => void
  onOpenChapter: OpenChapter
}) {
  if (categoryId === 'iblis') return <ChapterCollection
    id={iblisStory.id}
    title={iblisStory.prophet}
    arabic={iblisStory.arabic}
    titleCredit={iblisStory.narrationCredit}
    subtitle={`${iblisStory.title} · English narration`}
    cover={iblisStory.cover}
    chapters={iblisScriptChapters}
    about={iblisStory.blurb}
    onBack={onBack}
    onOpen={onOpenChapter}
  />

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
              illuminated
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

    </div>
  )
}

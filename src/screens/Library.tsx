import { useMemo, useState } from 'react'
import { asset, categories, stories, type ChapterRef } from '../data/stories'
import { font, t } from '../lib/theme'
import { PlayIcon, ChevronRight, BookIcon, SparkleIcon } from '../components/Icons'
import { SectionHead } from './Home'

export function Categories({ onOpenStory }: { onOpenStory: (id: string) => void }) {
  const [active, setActive] = useState<string>('all')

  const list = useMemo(
    () => (active === 'all' ? stories : stories.filter((s) => s.categories.includes(active))),
    [active],
  )

  return (
    <div style={{ padding: '0 20px 140px' }}>
      <div style={{ padding: '8px 0 20px' }}>
        <div style={{ fontFamily: font.body, fontSize: 26, fontWeight: 900, color: t.ink, letterSpacing: -0.5 }}>
          Categories
        </div>
        <div style={{ fontSize: 13.5, fontWeight: 700, color: t.inkSoft, marginTop: 3 }}>
          Find the kind of night you’re after
        </div>
      </div>

      <div style={{ display: 'flex', gap: 9, overflowX: 'auto', margin: '0 -20px 20px', padding: '0 20px', scrollbarWidth: 'none' }}>
        <Chip label="All" active={active === 'all'} onClick={() => setActive('all')} color={t.plum} />
        {categories.map((c) => (
          <Chip key={c.id} label={c.label} active={active === c.id} onClick={() => setActive(c.id)} color={c.color} />
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
        {list.map((s) => (
          <button
            key={s.id}
            onClick={() => s.status === 'ready' && onOpenStory(s.id)}
            style={{
              border: 'none',
              textAlign: 'left',
              background: '#fff',
              borderRadius: t.radius,
              padding: 12,
              display: 'flex',
              gap: 13,
              alignItems: 'center',
              cursor: s.status === 'ready' ? 'pointer' : 'default',
              boxShadow: t.shadowSoft,
              opacity: s.status === 'ready' ? 1 : 0.62,
            }}
          >
            <img
              src={asset(s.cover)}
              alt=""
              style={{ width: 76, height: 76, borderRadius: 20, objectFit: 'cover', flex: '0 0 auto' }}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontFamily: font.body, fontSize: 16.5, fontWeight: 900, color: t.ink }}>{s.prophet}</span>
                <span style={{ fontFamily: font.arabic, fontSize: 15, color: t.inkSoft }}>{s.arabic}</span>
              </div>
              <div style={{ fontSize: 13, fontWeight: 700, color: t.inkSoft, lineHeight: 1.4, marginTop: 2 }}>{s.blurb}</div>
              <div style={{ display: 'flex', gap: 5, marginTop: 7 }}>
                {s.categories.map((c) => {
                  const cat = categories.find((x) => x.id === c)!
                  return (
                    <span
                      key={c}
                      style={{
                        fontSize: 10,
                        fontWeight: 900,
                        letterSpacing: 0.5,
                        color: cat.color,
                        background: `${cat.color}18`,
                        padding: '3px 8px',
                        borderRadius: 999,
                        textTransform: 'uppercase',
                      }}
                    >
                      {cat.label}
                    </span>
                  )
                })}
              </div>
            </div>
            {s.status === 'ready' ? (
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  background: t.coral,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flex: '0 0 auto',
                }}
              >
                <PlayIcon size={15} color="#fff" />
              </div>
            ) : (
              <span
                style={{
                  fontSize: 9.5,
                  fontWeight: 900,
                  letterSpacing: 0.8,
                  color: t.inkSoft,
                  background: t.sand,
                  padding: '5px 9px',
                  borderRadius: 999,
                  textTransform: 'uppercase',
                  flex: '0 0 auto',
                }}
              >
                Soon
              </span>
            )}
          </button>
        ))}
      </div>

      <div
        style={{
          marginTop: 22,
          background: t.sand,
          borderRadius: 20,
          padding: '15px 16px',
          display: 'flex',
          gap: 10,
          alignItems: 'flex-start',
        }}
      >
        <SparkleIcon size={17} color={t.gold} />
        <div style={{ fontSize: 12.5, fontWeight: 700, color: t.inkSoft, lineHeight: 1.5 }}>
          One story is told at a time, slowly. A new night is added every season — never all at once.
        </div>
      </div>
    </div>
  )
}

function Chip({
  label,
  active,
  onClick,
  color,
}: {
  label: string
  active: boolean
  onClick: () => void
  color: string
}) {
  return (
    <button
      onClick={onClick}
      style={{
        border: 'none',
        background: active ? color : '#fff',
        color: active ? '#fff' : t.inkSoft,
        padding: '9px 16px',
        borderRadius: 999,
        fontSize: 12.5,
        fontWeight: 800,
        fontFamily: font.body,
        cursor: 'pointer',
        whiteSpace: 'nowrap',
        flex: '0 0 auto',
        boxShadow: active ? `0 8px 20px -10px ${color}` : t.shadowSoft,
        transition: 'all 220ms ease',
      }}
    >
      {label}
    </button>
  )
}

export function StoryDetail({
  storyId,
  onBack,
  onOpenChapter,
}: {
  storyId: string
  onBack: () => void
  onOpenChapter: (c: ChapterRef) => void
}) {
  const story = stories.find((s) => s.id === storyId)!
  return (
    <div style={{ paddingBottom: 140 }}>
      <div style={{ position: 'relative', height: 300 }}>
        <img src={asset(story.chapters[0]?.scenes[0].image ?? story.cover)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(28,22,46,0.9), rgba(28,22,46,0.1) 55%, rgba(28,22,46,0.35))' }} />
        <button
          onClick={onBack}
          aria-label="Back"
          style={{
            position: 'absolute',
            top: 16,
            left: 16,
            width: 38,
            height: 38,
            borderRadius: '50%',
            border: 'none',
            background: 'rgba(255,247,236,0.92)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            backdropFilter: 'blur(8px)',
          }}
        >
          <ChevronRight size={18} color={t.ink} />
        </button>
        <div style={{ position: 'absolute', left: 22, right: 22, bottom: 20 }}>
          <div style={{ fontFamily: font.body, fontSize: 30, fontWeight: 900, color: '#fff', letterSpacing: -0.6 }}>
            {story.prophet}
          </div>
          <div style={{ fontSize: 14.5, fontWeight: 700, color: 'rgba(255,255,255,0.8)', marginTop: 2 }}>{story.title}</div>
        </div>
      </div>

      <div style={{ padding: '22px 20px 0' }}>
        <div style={{ fontSize: 14.5, fontWeight: 600, color: t.inkSoft, lineHeight: 1.6 }}>{story.blurb}</div>

        <div style={{ height: 24 }} />
        <SectionHead title={`${story.chapters.length} nights`} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {story.chapters.map((c, i) => (
            <button
              key={c.id}
              onClick={() => onOpenChapter({ ...c, storyId: story.id, storyTitle: story.prophet, index: i })}
              style={{
                border: 'none',
                textAlign: 'left',
                background: '#fff',
                borderRadius: 22,
                padding: 12,
                display: 'flex',
                gap: 13,
                alignItems: 'center',
                cursor: 'pointer',
                boxShadow: t.shadowSoft,
              }}
            >
              <div style={{ position: 'relative', flex: '0 0 auto' }}>
                <img src={asset(c.scenes[0].image)} alt="" style={{ width: 66, height: 66, borderRadius: 18, objectFit: 'cover' }} />
                <div
                  style={{
                    position: 'absolute',
                    bottom: -5,
                    left: 6,
                    background: t.ink,
                    color: '#fff',
                    fontSize: 9.5,
                    fontWeight: 900,
                    padding: '3px 7px',
                    borderRadius: 999,
                    letterSpacing: 0.4,
                  }}
                >
                  {i + 1}
                </div>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 10, fontWeight: 900, letterSpacing: 0.9, color: t.coral, textTransform: 'uppercase' }}>
                  {c.kicker}
                </div>
                <div style={{ fontFamily: font.body, fontSize: 16, fontWeight: 800, color: t.ink, marginTop: 1 }}>{c.title}</div>
                <div style={{ fontSize: 12, fontWeight: 700, color: t.inkSoft, marginTop: 2 }}>
                  {c.scenes.length} scenes · {c.scenes.reduce((n, s) => n + s.text.split(' ').length, 0)} words
                </div>
              </div>
              <PlayIcon size={18} color={t.coral} />
            </button>
          ))}
        </div>

        <div
          style={{
            marginTop: 22,
            background: t.sand,
            borderRadius: 20,
            padding: '15px 16px',
            display: 'flex',
            gap: 10,
            alignItems: 'flex-start',
          }}
        >
          <BookIcon size={18} color={t.coral} />
          <div style={{ fontSize: 12.5, fontWeight: 700, color: t.inkSoft, lineHeight: 1.5 }}>
            Nothing in these stories is invented. Where the sources are silent, we say so — open any night and scroll to
            the end for “What we left out”.
          </div>
        </div>
      </div>
    </div>
  )
}

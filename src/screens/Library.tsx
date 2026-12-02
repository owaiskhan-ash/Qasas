import { useMemo, useState } from 'react'
import { asset, categories, readyStories, roman, stories, type ChapterRef } from '../data/stories'
import { font, t } from '../lib/theme'
import { ChevronRight, ClockIcon, LockIcon, BackIcon } from '../components/Icons'
import { SectionLabel } from './Home'


export function Categories({ onOpenStory }: { onOpenStory: (id: string) => void }) {
  const [active, setActive] = useState('all')
  const list = useMemo(
    // Only seasons that exist. A theme that lists a locked volume is a dead
    // end: tapping it opens a page with nothing on it.
    () =>
      active === 'all'
        ? readyStories
        : readyStories.filter((s) => s.categories.includes(active)),
    [active],
  )

  return (
    <div style={{ padding: '4px 24px 150px' }}>
      <h1 style={{ fontFamily: font.display, fontSize: 40, color: t.bone, margin: '0 0 6px', letterSpacing: -0.8 }}>
        Themes
      </h1>
      <div style={{ fontFamily: font.body, fontSize: 12.5, color: t.ash, fontWeight: 300, marginBottom: 24 }}>
        The weight a story carries.
      </div>

      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', margin: '0 -24px 26px', padding: '0 24px', scrollbarWidth: 'none' }}>
        {[{ id: 'all', label: 'All' }, ...categories].map((c) => {
          const on = active === c.id
          return (
            <button
              key={c.id}
              onClick={() => setActive(c.id)}
              style={{
                flex: '0 0 auto',
                border: `1px solid ${on ? t.ember : t.smoke}`,
                background: on ? `${t.ember}14` : 'transparent',
                color: on ? t.ember : t.ash,
                padding: '7px 14px',
                borderRadius: 2,
                fontFamily: font.mono,
                fontSize: 9,
                letterSpacing: 1.8,
                textTransform: 'uppercase',
                cursor: 'pointer',
              }}
            >
              {c.label}
            </button>
          )
        })}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {list.map((s) => (
          <button
            key={s.id}
            onClick={() => s.status === 'ready' && onOpenStory(s.id)}
            style={{
              display: 'flex',
              gap: 15,
              alignItems: 'center',
              textAlign: 'left',
              background: 'none',
              border: 'none',
              borderTop: `1px solid ${t.smoke}`,
              padding: '18px 0',
              cursor: s.status === 'ready' ? 'pointer' : 'default',
              opacity: s.status === 'ready' ? 1 : 0.42,
            }}
          >
            <div style={{ position: 'relative', flex: '0 0 auto' }}>
              <img
                src={asset(s.cover)}
                alt=""
                style={{
                  width: 64,
                  height: 64,
                  objectFit: 'cover',
                  borderRadius: 2,
                  filter: s.status === 'ready' ? 'saturate(0.7) brightness(0.9)' : 'grayscale(1) brightness(0.42) contrast(0.9)',
                }}
              />
              {s.status !== 'ready' && (
                <>
                  {/* a wash so the lock sits on darkness, not on detail */}
                  <span
                    style={{
                      position: 'absolute',
                      inset: 0,
                      borderRadius: 2,
                      background: 'linear-gradient(to top, rgba(7,8,10,0.72), rgba(7,8,10,0.28))',
                    }}
                  />
                  <span
                    style={{
                      position: 'absolute',
                      inset: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <LockIcon size={19} color="#6E6B64" />
                  </span>
                </>
              )}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <span style={{ fontFamily: font.display, fontSize: 21, color: s.status === 'ready' ? t.bone : '#7A7770', lineHeight: 1.15 }}>
                  {s.prophet}
                </span>
                {s.status !== 'ready' && (
                  <span
                    style={{
                      fontFamily: font.mono,
                      fontSize: 7.5,
                      letterSpacing: 1.6,
                      textTransform: 'uppercase',
                      color: '#6E6B64',
                      border: '1px solid #2A2723',
                      borderRadius: 2,
                      padding: '2px 5px',
                      flex: '0 0 auto',
                      lineHeight: 1.3,
                    }}
                  >
                    Locked
                  </span>
                )}
              </div>
              <div style={{ fontFamily: font.body, fontSize: 11.5, color: s.status === 'ready' ? t.muted : t.muted, marginTop: 3, lineHeight: 1.5, fontWeight: 300 }}>
                {s.blurb}
              </div>
              {s.status !== 'ready' && (
                <div style={{ fontFamily: font.mono, fontSize: 8, letterSpacing: 1.5, textTransform: 'uppercase', color: t.muted, marginTop: 6 }}>
                  Not yet told
                </div>
              )}
            </div>
            {s.status === 'ready' ? (
              <ChevronRight size={15} color={t.ember} />
            ) : (
              <LockIcon size={14} color={t.muted} />
            )}
          </button>
        ))}
        <div style={{ borderTop: `1px solid ${t.smoke}` }} />
      </div>
    </div>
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
    <div style={{ paddingBottom: 150 }}>
      <div style={{ position: 'relative', height: 330 }}>
        <img src={asset(story.cover)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'saturate(0.85)' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, #07080A 3%, rgba(7,8,10,0.5) 45%, rgba(7,8,10,0.65) 100%)' }} />
        <button
          onClick={onBack}
          aria-label="Back"
          style={{
            position: 'absolute',
            top: 18,
            left: 20,
            width: 34,
            height: 34,
            border: '1px solid rgba(232,226,214,0.18)',
            borderRadius: 2,
            background: 'rgba(7,8,10,0.45)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <BackIcon size={15} color={t.bone} />
        </button>
        <div style={{ position: 'absolute', left: 24, right: 24, bottom: 22 }}>
          <h1 style={{ fontFamily: font.display, fontSize: 50, color: t.bone, margin: 0, lineHeight: 0.95, letterSpacing: -1.2 }}>
            {story.prophet}
          </h1>
          <div style={{ fontFamily: font.mono, fontSize: 9, letterSpacing: 3, color: t.ember, textTransform: 'uppercase', marginTop: 10 }}>
            {story.title} · {story.chapters.length} Nights
          </div>
        </div>
      </div>

      <div style={{ padding: '24px 24px 0' }}>
        <div style={{ fontFamily: font.body, fontSize: 13.5, color: t.ash, lineHeight: 1.8, fontWeight: 300 }}>{story.blurb}</div>

        <div style={{ height: 30 }} />
        <SectionLabel>The Nights</SectionLabel>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {story.chapters.map((c, i) => (
            <button
              key={c.id}
              onClick={() => onOpenChapter({ ...c, storyId: story.id, storyTitle: story.prophet, index: i })}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 16,
                textAlign: 'left',
                background: 'none',
                border: 'none',
                borderTop: `1px solid ${t.smoke}`,
                padding: '19px 0',
                cursor: 'pointer',
              }}
            >
              <div style={{ fontFamily: font.mono, fontSize: 10, letterSpacing: 1.6, color: t.ember, paddingTop: 4, width: 26, flex: '0 0 auto' }}>
                {roman[i]}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: font.display, fontSize: 21, color: t.bone, lineHeight: 1.2 }}>{c.title}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 5, fontFamily: font.mono, fontSize: 9, letterSpacing: 1.3, color: t.ash, textTransform: 'uppercase' }}>
                  <ClockIcon size={10} color={t.ash} />
                  {c.scenes.length} scenes · {c.scenes.reduce((n, s) => n + s.refs.length, 0)} citations
                </div>
              </div>
              <img
                src={asset(c.scenes[0].image)}
                alt=""
                style={{ width: 58, height: 44, objectFit: 'cover', borderRadius: 2, filter: 'saturate(0.7) brightness(0.9)', flex: '0 0 auto' }}
              />
            </button>
          ))}
          <div style={{ borderTop: `1px solid ${t.smoke}` }} />
        </div>
      </div>
    </div>
  )
}

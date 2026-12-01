import { categories, readyStories, asset, stories, type ChapterRef } from '../data/stories'
import { font, t } from '../lib/theme'
import { PlayIcon, ClockIcon, SparkleIcon, ChevronRight, SearchIcon, BookIcon } from '../components/Icons'
import { loadProgress } from '../lib/store'

export function Home({
  onOpenStory,
  onOpenChapter,
  onOpenCategories,
  onSearch,
}: {
  onOpenStory: (id: string) => void
  onOpenChapter: (c: ChapterRef) => void
  onOpenCategories: () => void
  onSearch: () => void
}) {
  const progress = loadProgress()
  const featured = readyStories[0]
  const upcoming = stories.filter((s) => s.status === 'soon')

  // "Continue" = the furthest chapter the reader has opened and not finished.
  const resume: ChapterRef | undefined =
    featured?.chapters
      .map((c, i) => ({ c, i }))
      .filter(({ c }) => progress[c.id] && !progress[c.id].done)
      .map(({ c }) => ({ ...c, storyId: featured.id, storyTitle: featured.prophet, index: featured.chapters.indexOf(c) }))
      .pop()

  return (
    <div style={{ padding: '0 20px 140px' }}>
      {/* header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', padding: '8px 0 18px' }}>
        <div>
          <div style={{ fontSize: 13, fontWeight: 800, color: t.inkSoft, letterSpacing: 0.2 }}>Assalamu alaykum</div>
          <div style={{ fontFamily: font.body, fontSize: 26, fontWeight: 900, color: t.ink, letterSpacing: -0.5, lineHeight: 1.15 }}>
            What shall we<br />listen to tonight?
          </div>
        </div>
        <button
          onClick={onSearch}
          aria-label="Search"
          style={{
            width: 44,
            height: 44,
            borderRadius: 16,
            border: 'none',
            background: t.sand,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            flex: '0 0 auto',
          }}
        >
          <SearchIcon size={20} color={t.ink} />
        </button>
      </div>

      {/* continue listening */}
      {resume && (
        <button
          onClick={() => onOpenChapter(resume)}
          style={{
            width: '100%',
            border: 'none',
            textAlign: 'left',
            background: t.ink,
            borderRadius: t.radius,
            padding: 14,
            display: 'flex',
            alignItems: 'center',
            gap: 13,
            cursor: 'pointer',
            marginBottom: 22,
            boxShadow: '0 14px 30px -16px rgba(44,36,64,0.8)',
          }}
        >
          <img
            src={asset(resume.scenes[0].image)}
            alt=""
            style={{ width: 54, height: 54, borderRadius: 18, objectFit: 'cover', flex: '0 0 auto' }}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 10.5, fontWeight: 900, letterSpacing: 1.1, color: '#B9AEF9', textTransform: 'uppercase' }}>
              Keep listening
            </div>
            <div
              style={{
                fontFamily: font.body,
                fontSize: 16,
                fontWeight: 800,
                color: '#fff',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                marginTop: 1,
              }}
            >
              {resume.title}
            </div>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.55)' }}>
              {resume.kicker} · {resume.storyTitle}
            </div>
          </div>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              background: t.coral,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flex: '0 0 auto',
            }}
          >
            <PlayIcon size={17} color="#fff" />
          </div>
        </button>
      )}

      {/* categories */}
      <SectionHead title="Categories" action="See all" onAction={onOpenCategories} />
      <div style={{ display: 'flex', gap: 11, overflowX: 'auto', paddingBottom: 6, margin: '0 -20px', paddingLeft: 20, paddingRight: 20, scrollbarWidth: 'none' }}>
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={onOpenCategories}
            style={{
              border: 'none',
              background: '#fff',
              borderRadius: 22,
              padding: '13px 15px 12px',
              minWidth: 104,
              cursor: 'pointer',
              boxShadow: t.shadowSoft,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: 7,
              flex: '0 0 auto',
            }}
          >
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 15,
                background: `${c.color}1F`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 21,
              }}
            >
              <img src={asset(c.image)} alt="" style={{ width: 30, height: 30, borderRadius: 8, objectFit: 'cover' }} />
            </div>
            <div style={{ fontSize: 13, fontWeight: 800, color: t.ink, fontFamily: font.body }}>{c.label}</div>
          </button>
        ))}
      </div>

      {/* the season */}
      <div style={{ height: 26 }} />
      <SectionHead title="Now playing" action={undefined} />
      {featured && (
        <div>
          <div
            onClick={() => onOpenStory(featured.id)}
            style={{
              position: 'relative',
              borderRadius: t.radius,
              overflow: 'hidden',
              boxShadow: t.shadow,
              cursor: 'pointer',
              aspectRatio: '16 / 11',
              background: '#ddd',
            }}
          >
            <img src={asset('home-dawn.png')} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(to top, rgba(28,22,46,0.82) 0%, rgba(28,22,46,0.25) 42%, rgba(28,22,46,0) 70%)',
              }}
            />
            <div style={{ position: 'absolute', left: 18, right: 18, bottom: 16 }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  background: 'rgba(255,255,255,0.2)',
                  backdropFilter: 'blur(6px)',
                  padding: '5px 11px',
                  borderRadius: 999,
                  fontSize: 10.5,
                  fontWeight: 900,
                  letterSpacing: 0.9,
                  color: '#fff',
                  textTransform: 'uppercase',
                  marginBottom: 9,
                }}
              >
                <SparkleIcon size={11} color="#F5B942" /> {featured.chapters.length} nights
              </div>
              <div style={{ fontFamily: font.body, fontSize: 23, fontWeight: 900, color: '#fff', letterSpacing: -0.3, lineHeight: 1.15 }}>
                {featured.prophet} — {featured.title}
              </div>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'rgba(255,255,255,0.78)', marginTop: 3 }}>{featured.blurb}</div>
            </div>
          </div>

          {/* chapter rows */}
          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 9 }}>
            {featured.chapters.map((c, i) => {
              const ref: ChapterRef = { ...c, storyId: featured.id, storyTitle: featured.prophet, index: i }
              const p = progress[c.id]
              return (
                <button
                  key={c.id}
                  onClick={() => onOpenChapter(ref)}
                  style={{
                    border: 'none',
                    background: '#fff',
                    borderRadius: 20,
                    padding: '11px 13px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    cursor: 'pointer',
                    boxShadow: t.shadowSoft,
                    textAlign: 'left',
                  }}
                >
                  <img
                    src={asset(c.scenes[0].image)}
                    alt=""
                    style={{ width: 50, height: 50, borderRadius: 16, objectFit: 'cover', flex: '0 0 auto' }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 10.5, fontWeight: 900, letterSpacing: 0.9, color: t.coral, textTransform: 'uppercase' }}>
                      {c.kicker}
                    </div>
                    <div style={{ fontFamily: font.body, fontSize: 15.5, fontWeight: 800, color: t.ink, marginTop: 1 }}>{c.title}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11.5, fontWeight: 700, color: t.inkSoft, marginTop: 2 }}>
                      <ClockIcon size={11} color={t.inkSoft} /> {c.scenes.length} scenes
                      {p?.done && <span style={{ color: t.teal, marginLeft: 4 }}>· finished</span>}
                    </div>
                  </div>
                  <ChevronRight size={18} color="#C9C2D6" />
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* coming soon */}
      <div style={{ height: 26 }} />
      <SectionHead title="Waiting in the thread" />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
        {upcoming.map((s) => (
          <div
            key={s.id}
            style={{
              background: '#fff',
              borderRadius: 20,
              padding: '12px 14px',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              boxShadow: t.shadowSoft,
              opacity: 0.9,
            }}
          >
            <img src={asset(s.cover)} alt="" style={{ width: 42, height: 42, borderRadius: 14, objectFit: 'cover' }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: font.body, fontSize: 15, fontWeight: 800, color: t.ink }}>{s.prophet}</div>
              <div style={{ fontSize: 12, fontWeight: 700, color: t.inkSoft, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {s.blurb}
              </div>
            </div>
            <div
              style={{
                fontSize: 10,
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
            </div>
          </div>
        ))}
      </div>

      <div
        style={{
          marginTop: 26,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          background: t.sand,
          borderRadius: 18,
          padding: '13px 15px',
          fontSize: 12,
          fontWeight: 700,
          color: t.inkSoft,
          lineHeight: 1.45,
        }}
      >
        <BookIcon size={17} color={t.coral} />
        <span>Every scene is sourced: Qur’an first, then the Ṣaḥīḥayn, then Tafsīr Ibn Kathīr.</span>
      </div>
    </div>
  )
}

export function SectionHead({
  title,
  action,
  onAction,
}: {
  title: string
  action?: string
  onAction?: () => void
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
      <div style={{ fontFamily: font.body, fontSize: 18, fontWeight: 900, color: t.ink, letterSpacing: -0.2 }}>{title}</div>
      {action && (
        <button
          onClick={onAction}
          style={{
            border: 'none',
            background: 'none',
            color: t.coral,
            fontSize: 12.5,
            fontWeight: 800,
            cursor: 'pointer',
            padding: 0,
            fontFamily: font.body,
          }}
        >
          {action}
        </button>
      )}
    </div>
  )
}

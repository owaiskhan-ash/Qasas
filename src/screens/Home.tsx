import { useEffect, useMemo, useState } from 'react'
import { asset, categories, readyStories, roman, stories, type ChapterRef } from '../data/stories'
import { font, t } from '../lib/theme'
import { ChevronRight, ClockIcon, LockIcon } from '../components/Icons'
import { loadProgress } from '../lib/store'


/**
 * Which season to open on.
 *
 * The page used to always open on Yusuf, which is why the other two seasons
 * looked absent even once they shipped. Opening on the season the reader was
 * most recently inside makes the page resume where their attention was, and
 * only falls back to the first season when there is no history to go on.
 */
function lastTouchedStory(progress: Record<string, { at?: number; done?: boolean }>): string {
  let bestId = readyStories[0]?.id ?? ''
  let bestAt = -1
  for (const story of readyStories) {
    for (const c of story.chapters) {
      const at = progress[c.id]?.at
      if (typeof at === 'number' && at > bestAt) {
        bestAt = at
        bestId = story.id
      }
    }
  }
  return bestId
}

export function Home({
  onOpenStory,
  onOpenChapter,
  onOpenCategories,
  currentId,
}: {
  onOpenStory: (id: string) => void
  onOpenChapter: (c: ChapterRef) => void
  onOpenCategories: () => void
  currentId: string | null
}) {
  const progress = loadProgress()

  // Which prophet the page is currently showing. Every ready season is on the
  // shelf, so the page opens on whichever one the reader was last inside, and
  // falls back to the first only when there is nothing to go on. Without this
  // the whole screen was pinned to one season and the other two were reachable
  // only by leaving it.
  const [selected, setSelected] = useState(() => lastTouchedStory(progress))
  // fall back to whatever the shelf offers first, without assuming an index
  const featured = readyStories.find((s) => s.id === selected) ?? readyStories.at(0) ?? readyStories[0]
  const seasonIndex = Math.max(0, readyStories.findIndex((s) => s.id === featured.id))

  // The selected story's night openings, then its own poster, so the reel tells
  // the shape of that season rather than cycling one image forever.
  const reel = useMemo(
    () => [...featured.chapters.map((c) => c.scenes[0].image), featured.cover],
    [featured],
  )

  // Resume spans every season, not just the shown one, so "continue" means the
  // thing you were actually listening to.
  const resume = useMemo(() => {
    let best: ChapterRef | undefined
    let bestAt = -1
    for (const story of readyStories) {
      story.chapters.forEach((c, i) => {
        const p = progress[c.id]
        if (!p || p.done) return
        if (p.at > bestAt) {
          bestAt = p.at
          best = { ...c, storyId: story.id, storyTitle: story.prophet, index: i }
        }
      })
    }
    return best
  }, [progress])

  return (
    <div style={{ paddingBottom: 150 }}>
      {/* ── hero: the season poster ── */}
      <div style={{ position: 'relative', height: 430, overflow: 'hidden' }}>
        <HeroReel scenes={reel} />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(to top, #07080A 6%, rgba(7,8,10,0.86) 34%, rgba(7,8,10,0.25) 68%, rgba(7,8,10,0.55) 100%)',
          }}
        />
        <div style={{ position: 'absolute', left: 24, right: 24, bottom: 26 }}>
          <div
            className="rise rise-1"
            style={{
              fontFamily: font.mono,
              fontSize: 9.5,
              letterSpacing: 3.4,
              color: t.ember,
              textTransform: 'uppercase',
              marginBottom: 14,
            }}
          >
            Season {roman[seasonIndex]} · {featured.chapters.length} Nights
          </div>
          <h1
            className="rise rise-2"
            style={{
              fontFamily: font.display,
              fontSize: 62,
              lineHeight: 0.94,
              fontWeight: 400,
              color: t.bone,
              margin: 0,
              letterSpacing: -1.5,
            }}
          >
            {featured.prophet}
          </h1>
          <div
            className="rise rise-3"
            style={{
              fontFamily: font.arabic,
              fontSize: 30,
              color: t.ember,
              opacity: 0.72,
              marginTop: 6,
              direction: 'rtl',
            }}
          >
            {featured.arabic}
          </div>
          <p
            className="rise rise-4"
            style={{
              fontFamily: font.body,
              fontSize: 14,
              lineHeight: 1.68,
              color: t.ash,
              margin: '16px 0 20px',
              maxWidth: 320,
              fontWeight: 400,
            }}
          >
            {featured.blurb}
          </p>
          <button
            className="rise rise-5"
            onClick={() => {
              const mine = featured.chapters
                .map((c, i) => ({ ...c, storyId: featured.id, storyTitle: featured.prophet, index: i }))
                .filter((c) => progress[c.id] && !progress[c.id].done)
                .pop()
              const target = mine ?? {
                ...featured.chapters[0],
                storyId: featured.id,
                storyTitle: featured.prophet,
                index: 0,
              }
              onOpenChapter(target)
            }}
            style={{
              border: `1px solid ${t.ember}70`,
              background: 'transparent',
              color: t.ember,
              padding: '12px 22px',
              borderRadius: 2,
              fontFamily: font.mono,
              fontSize: 10.5,
              letterSpacing: 2.6,
              textTransform: 'uppercase',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
            }}
          >
            {featured.chapters.some((c) => progress[c.id] && !progress[c.id].done)
              ? 'Continue the thread'
              : 'Begin with Night I'}
            <ChevronRight size={13} color={t.ember} />
          </button>
        </div>
      </div>

      <div style={{ padding: '0 24px' }}>
        {/* ── the shelf: every prophet, one tap away ──
            The page used to open on a single season with the others only
            reachable from inside the library. This puts all of them on the
            first screen, each with the fraction of it that has been heard,
            so the shape of the whole collection is visible before any tap. */}
        <div
          style={{
            display: 'flex',
            gap: 8,
            marginTop: 18,
            marginBottom: 22,
            overflowX: 'auto',
            scrollbarWidth: 'none',
            paddingBottom: 2,
          }}
        >
          {readyStories.map((s, i) => {
            const on = s.id === featured.id
            const total = s.chapters.length
            const heard = s.chapters.filter(
              (c) => progress[c.id]?.done || (progress[c.id]?.scene ?? 0) > 0,
            ).length
            const done = s.chapters.filter((c) => progress[c.id]?.done).length
            return (
              <button
                key={s.id}
                onClick={() => setSelected(s.id)}
                aria-pressed={on}
                aria-label={`${s.prophet}, ${total} nights, ${done} finished`}
                style={{
                  position: 'relative',
                  flex: '1 0 0',
                  minWidth: 96,
                  height: 108,
                  borderRadius: 3,
                  overflow: 'hidden',
                  padding: 0,
                  cursor: 'pointer',
                  border: `1px solid ${on ? `${t.ember}80` : t.smoke}`,
                  background: t.coal,
                  transition: 'border-color 260ms ease',
                }}
              >
                <img
                  src={asset(s.cover)}
                  alt=""
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    filter: on ? 'saturate(0.9) brightness(0.85)' : 'saturate(0.3) brightness(0.42)',
                    transition: 'filter 320ms ease',
                  }}
                />
                <span
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(to top, rgba(7,8,10,0.95) 18%, rgba(7,8,10,0.15) 78%)',
                  }}
                />

                {/* heard, as a thin rise along the floor */}
                <span
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    bottom: 0,
                    height: `${total ? (heard / total) * 100 : 0}%`,
                    background:
                      'linear-gradient(to top, rgba(201,162,39,0.34), rgba(201,162,39,0.04))',
                    transition: 'height 700ms cubic-bezier(.2,.7,.2,1)',
                  }}
                />
                <span
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    bottom: 0,
                    height: 2,
                    background: on ? t.ember : heard > 0 ? `${t.ember}80` : '#2A2723',
                  }}
                />

                <span
                  style={{
                    position: 'absolute',
                    left: 9,
                    top: 8,
                    fontFamily: font.mono,
                    fontSize: 8,
                    letterSpacing: 1.4,
                    color: on ? t.ember : '#6C6A64',
                    textTransform: 'uppercase',
                  }}
                >
                  {roman[i]}
                </span>

                <span
                  style={{
                    position: 'absolute',
                    left: 9,
                    right: 8,
                    bottom: 9,
                    textAlign: 'left',
                  }}
                >
                  <span
                    style={{
                      display: 'block',
                      fontFamily: font.display,
                      fontSize: 17,
                      lineHeight: 1.1,
                      letterSpacing: -0.2,
                      color: on ? t.bone : '#9A968E',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {s.prophet}
                  </span>
                  <span
                    style={{
                      display: 'block',
                      fontFamily: font.mono,
                      fontSize: 7.5,
                      letterSpacing: 1.1,
                      color: '#5C5A56',
                      marginTop: 3,
                      textTransform: 'uppercase',
                    }}
                  >
                    {total} nights
                  </span>
                </span>
              </button>
            )
          })}
        </div>

        {/* ── resume ── */}
        {resume && (
          <button
            onClick={() => onOpenChapter(resume)}
            style={{
              width: '100%',
              textAlign: 'left',
              border: `1px solid ${t.smoke}`,
              background: t.coal,
              borderRadius: 3,
              padding: 14,
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              cursor: 'pointer',
              marginBottom: 34,
            }}
          >
            <img
              src={asset(resume.scenes[0].image)}
              alt=""
              style={{ width: 52, height: 52, objectFit: 'cover', borderRadius: 2, filter: 'saturate(0.8)' }}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontFamily: font.mono,
                  fontSize: 9,
                  letterSpacing: 2,
                  color: t.ember,
                  textTransform: 'uppercase',
                }}
              >
                Continue
              </div>
              <div style={{ fontFamily: font.display, fontSize: 20, color: t.bone, marginTop: 3 }}>
                {resume.kicker} · {resume.title}
              </div>
              <div style={{ fontFamily: font.body, fontSize: 11, color: '#5C5A56', marginTop: 2, fontWeight: 300 }}>
                Scene {(progress[resume.id]?.scene ?? 0) + 1} of {resume.scenes.length}
              </div>
            </div>
            <ChevronRight size={16} color={t.ash} />
          </button>
        )}

        {/* ── where the reader is in the whole arc ── */}
        <SeasonMap
          title={`${featured.prophet} · the whole arc`}
          chapters={featured.chapters}
          progress={progress}
          onOpen={onOpenChapter}
          featured={featured}
          currentId={currentId}
        />

        {/* ── the nights ── */}
        <SectionLabel action="The season" onAction={() => onOpenStory(featured.id)}>
          {featured.prophet} · The Nights
        </SectionLabel>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {featured.chapters.map((c, i) => {
            const ref: ChapterRef = { ...c, storyId: featured.id, storyTitle: featured.prophet, index: i }
            const done = progress[c.id]?.done
            const started = progress[c.id] && !done
            return (
              <button
                key={c.id}
                onClick={() => onOpenChapter(ref)}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 16,
                  textAlign: 'left',
                  background: 'none',
                  border: 'none',
                  borderTop: `1px solid ${t.smoke}`,
                  padding: '17px 0',
                  cursor: 'pointer',
                }}
              >
                <div
                  aria-hidden="true"
                  style={{
                    fontFamily: font.display,
                    fontSize: 34,
                    lineHeight: 1,
                    letterSpacing: -1,
                    paddingTop: 1,
                    width: 40,
                    flex: '0 0 auto',
                    textAlign: 'right',
                    // engraved rather than printed: the numeral sits a shade
                    // darker than the page and catches a little light at its
                    // lower edge, the way a struck letter would.
                    color: done ? '#2E2B27' : '#3A352C',
                    textShadow: done ? 'none' : '0 1px 0 rgba(201,162,39,0.16)',
                  }}
                >
                  {roman[i]}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontFamily: font.display,
                      fontSize: 21,
                      color: done ? t.ash : t.bone,
                      letterSpacing: -0.2,
                      lineHeight: 1.2,
                    }}
                  >
                    {c.title}
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      marginTop: 5,
                      fontFamily: font.mono,
                      fontSize: 9,
                      letterSpacing: 1.3,
                      color: t.ash,
                      textTransform: 'uppercase',
                    }}
                  >
                    <ClockIcon size={10} color={t.ash} />
                    {c.scenes.length} scenes
                    {started && <span style={{ color: t.ember }}>· in progress</span>}
                    {done && <span>· finished</span>}
                  </div>
                </div>
                <img
                  src={asset(c.scenes[0].image)}
                  alt=""
                  style={{
                    width: 58,
                    height: 44,
                    objectFit: 'cover',
                    borderRadius: 2,
                    filter: `saturate(0.7) ${done ? 'brightness(0.55)' : 'brightness(0.9)'}`,
                    flex: '0 0 auto',
                  }}
                />
              </button>
            )
          })}
          <div style={{ borderTop: `1px solid ${t.smoke}` }} />
        </div>

        {/* ── themes ── */}
        <div style={{ height: 40 }} />
        <SectionLabel action="All themes" onAction={onOpenCategories}>
          Themes
        </SectionLabel>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={onOpenCategories}
              style={{
                position: 'relative',
                height: 104,
                borderRadius: 3,
                overflow: 'hidden',
                border: 'none',
                padding: 0,
                cursor: 'pointer',
                background: t.coal,
              }}
            >
              <img
                src={asset(c.image)}
                alt=""
                style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'saturate(0.55) brightness(0.62)' }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(to top, rgba(7,8,10,0.92), rgba(7,8,10,0.1))',
                }}
              />
              <div style={{ position: 'absolute', left: 13, bottom: 12, right: 12, textAlign: 'left' }}>
                <div
                  style={{
                    fontFamily: font.display,
                    fontSize: 19,
                    color: t.bone,
                    letterSpacing: -0.2,
                  }}
                >
                  {c.label}
                </div>
                <div
                  style={{
                    fontFamily: font.body,
                    fontSize: 10.5,
                    color: t.ash,
                    marginTop: 2,
                    lineHeight: 1.35,
                  }}
                >
                  {c.blurb}
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* ── upcoming ── */}
        {stories.some((s) => s.status === 'soon') && (
          <>
        <div style={{ height: 40 }} />
        <SectionLabel>Still to come</SectionLabel>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {stories
            .filter((s) => s.status === 'soon')
            .map((s) => (
              <div
                key={s.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  borderTop: `1px solid ${t.smoke}`,
                  padding: '16px 0',
                }}
              >
                <div style={{ position: 'relative', flex: '0 0 auto' }}>
                  <img
                    src={asset(s.cover)}
                    alt=""
                    style={{ width: 46, height: 46, objectFit: 'cover', borderRadius: 2, filter: 'grayscale(1) brightness(0.4)' }}
                  />
                  <span style={{ position: 'absolute', inset: 0, borderRadius: 2, background: 'rgba(7,8,10,0.45)' }} />
                  <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <LockIcon size={15} color="#6E6B64" />
                  </span>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: font.display, fontSize: 19, color: '#7A7770', lineHeight: 1.2 }}>
                    {s.prophet}
                  </div>
                  <div style={{ fontFamily: font.body, fontSize: 11, color: '#4E4B46', lineHeight: 1.45, marginTop: 2, fontWeight: 300 }}>
                    {s.blurb}
                  </div>
                </div>
                <LockIcon size={14} color="#3F3D38" />
              </div>
            ))}
          <div style={{ borderTop: `1px solid ${t.smoke}` }} />
        </div>
          </>
        )}

        {/* ── provenance note ── */}
        <div
          style={{
            marginTop: 38,
            paddingTop: 20,
            borderTop: `1px solid ${t.smoke}`,
            fontFamily: font.mono,
            fontSize: 9.5,
            lineHeight: 2,
            letterSpacing: 1.1,
            color: '#57554F',
            textTransform: 'uppercase',
          }}
        >
          Every line is sourced. Qur’an first, then the Two Ṣaḥīḥs, then Tafsīr Ibn Kathīr.
          <br />
          Where the sources are silent, we say so.
        </div>
      </div>
    </div>
  )
}

/**
 * The season as one object.
 *
 * Six nights is short enough to hold in your head as a shape, and long enough
 * that people lose track of where they are in the arc. Each night shows its own
 * opening painting; the wash rising inside it is how much has been heard.
 */
function SeasonMap({
  title,
  chapters,
  progress,
  onOpen,
  featured,
  currentId,
}: {
  title: string
  chapters: { id: string; title: string; kicker: string; scenes: { image: string }[] }[]
  progress: Record<string, { scene: number; done?: boolean }>
  onOpen: (c: ChapterRef) => void
  featured: { id: string; prophet: string }
  currentId: string | null
}) {
  const started = chapters.filter((c) => progress[c.id]).length
  return (
    <div style={{ marginBottom: 34 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 }}>
        <span style={{ fontFamily: font.mono, fontSize: 9.5, letterSpacing: 3, color: t.ash, textTransform: 'uppercase' }}>
          {title}
        </span>
        <span style={{ fontFamily: font.mono, fontSize: 9, letterSpacing: 1.6, color: '#4A4844' }}>
          {started} of {chapters.length} heard
        </span>
      </div>

      <div style={{ display: 'flex', gap: 5 }}>
        {chapters.map((c, i) => {
          const p = progress[c.id]
          const done = !!p?.done
          const heard = done ? 1 : p ? Math.min(1, (p.scene + 1) / c.scenes.length) : 0
          const current = currentId === c.id
          return (
            <button
              key={c.id}
              onClick={() => onOpen({ ...c, storyId: featured.id, storyTitle: featured.prophet, index: i } as ChapterRef)}
              aria-label={`Night ${i + 1}, ${c.title}${done ? ', finished' : heard > 0 ? `, scene ${(p?.scene ?? 0) + 1}` : ', not started'}`}
              style={{
                position: 'relative',
                flex: 1,
                aspectRatio: '3 / 4',
                minWidth: 0,
                border: 'none',
                borderRadius: 2,
                padding: 0,
                overflow: 'hidden',
                cursor: 'pointer',
                background: t.smoke,
                outline: current ? `1px solid ${t.ember}` : 'none',
                outlineOffset: 1,
              }}
            >
              <img
                src={asset(c.scenes[0].image)}
                alt=""
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  filter: heard > 0 ? 'saturate(0.8) brightness(0.95)' : 'saturate(0.35) brightness(0.45)',
                  transition: 'filter 600ms ease',
                }}
              />

              {/* how much of this night has been heard, rising from the floor */}
              <span
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  bottom: 0,
                  height: `${heard * 100}%`,
                  background: done
                    ? 'linear-gradient(to top, rgba(140,138,133,0.5), rgba(140,138,133,0.06))'
                    : 'linear-gradient(to top, rgba(201,162,39,0.62), rgba(201,162,39,0.08))',
                  transition: 'height 800ms cubic-bezier(.2,.7,.2,1)',
                }}
              />

              {/* the floor line: ember while unfinished, ash once done */}
              <span
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  bottom: 0,
                  height: 2,
                  background: done ? t.ash : heard > 0 ? t.ember : '#2A2723',
                }}
              />

              <span
                style={{
                  position: 'absolute',
                  left: 6,
                  top: 5,
                  fontFamily: font.mono,
                  fontSize: 8.5,
                  letterSpacing: 1,
                  color: heard > 0 ? t.bone : '#5C5A56',
                  textShadow: '0 1px 3px rgba(0,0,0,0.9)',
                }}
              >
                {roman[i]}
              </span>
            </button>
          )
        })}
      </div>

      {/* name the night under the row so the images are not the only clue */}
      <div style={{ display: 'flex', gap: 5, marginTop: 7 }}>
        {chapters.map((c) => {
          const p = progress[c.id]
          const done = !!p?.done
          return (
            <div
              key={c.id}
              style={{
                flex: 1,
                minWidth: 0,
                fontFamily: font.body,
                fontSize: 9,
                lineHeight: 1.25,
                fontWeight: 300,
                color: done ? '#4A4844' : p ? t.ash : '#3F3D38',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {c.title}
            </div>
          )
        })}
      </div>
    </div>
  )
}

/**
 * The hero, as a slow reel.
 *
 * One painting held forever reads as a wallpaper. Six, cross dissolving every
 * five and a half seconds, read as a title sequence: you see the whole season
 * before you have tapped anything. Each frame also drifts and scales very
 * slightly, so even a still frame breathes.
 */
function HeroReel({ scenes }: { scenes: string[] }) {
  const [frame, setFrame] = useState(0)

  useEffect(() => {
    if (scenes.length < 2) return
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduced) return
    const id = window.setInterval(() => setFrame((f) => (f + 1) % scenes.length), 5500)
    return () => clearInterval(id)
  }, [scenes.length])

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      {scenes.map((src, i) => (
        <img
          key={src + i}
          src={asset(src)}
          alt={i === 0 ? 'A monumental desert at night' : ''}
          aria-hidden={i !== 0}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            filter: 'saturate(0.85) contrast(1.05)',
            opacity: i === frame ? 1 : 0,
            transform: i === frame ? 'scale(1.05)' : 'scale(1.01)',
            transition: 'opacity 1600ms ease-in-out, transform 7000ms linear',
          }}
        />
      ))}
    </div>
  )
}

export function SectionLabel({
  children,
  action,
  onAction,
}: {
  children: React.ReactNode
  action?: string
  onAction?: () => void
}) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'baseline',
        justifyContent: 'space-between',
        marginBottom: 4,
      }}
    >
      <div
        style={{
          fontFamily: font.mono,
          fontSize: 9.5,
          letterSpacing: 3,
          textTransform: 'uppercase',
          color: t.ash,
        }}
      >
        {children}
      </div>
      {action && (
        <button
          onClick={onAction}
          style={{
            background: 'none',
            border: 'none',
            color: t.ember,
            fontFamily: font.mono,
            fontSize: 9,
            letterSpacing: 1.6,
            textTransform: 'uppercase',
            cursor: 'pointer',
            padding: 0,
            opacity: 0.8,
          }}
        >
          {action}
        </button>
      )}
    </div>
  )
}

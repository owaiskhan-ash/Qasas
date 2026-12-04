import { useEffect, useMemo, useState } from 'react'
import { allChapters, asset, longerVersions, readyStories, roman, stories, type ChapterRef } from '../data/stories'
import { font, t } from '../lib/theme'
import { ChevronRight, LockIcon, ShuffleIcon } from '../components/Icons'
import { loadProgress } from '../lib/store'
import { useImageUrl, useImageUrls } from '../lib/downloads'
import { verseText } from '../data/verses'
import { useKept } from '../lib/kept'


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
  onOpenChapter,
  onOpenStory,
  onOpenLongerVersion,
}: {
  onOpenChapter: (c: ChapterRef) => void
  /** Open a prophet's page of nights, rather than a night itself. */
  onOpenStory: (id: string) => void
  /** Open a long-form retelling and its chapter list. */
  onOpenLongerVersion: (id: string) => void
}) {
  const progress = loadProgress()

  // Which prophet the page opens on. Every ready season is on the shelf, so the
  // page opens on whichever one the reader was last inside, and falls back to
  // the first only when there is nothing to go on. Without this the whole
  // screen was pinned to one season and the other two were reachable only by
  // leaving it.
  //
  // Tapping a prophet no longer swaps the hero in place: it opens that
  // prophet's nights, so the reader chooses the night before the player does.
  const selected = lastTouchedStory(progress)
  // fall back to whatever the shelf offers first, without assuming an index
  const featured = readyStories.find((s) => s.id === selected) ?? readyStories.at(0) ?? readyStories[0]
  const seasonIndex = Math.max(0, readyStories.findIndex((s) => s.id === featured.id))

  // The selected story's night openings, then its own poster, so the reel tells
  // the shape of that season rather than cycling one image forever.
  const reel = useMemo(
    () => [...featured.chapters.map((c) => c.scenes[0].image), featured.cover],
    [featured],
  )

  // Paintings already on the device are shown from there, so the shelf and the
  // reel still look like themselves with no signal.
  const covers = useImageUrls(readyStories.map((s) => s.cover))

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
  const resumeImage = useImageUrl(resume?.scenes[0].image)

  return (
    <div style={{ paddingBottom: 150 }}>
      {/* ── hero: the season poster ── */}
      <div style={{ position: 'relative', height: 430, overflow: 'hidden' }}>        <HeroReel key={featured.id} scenes={reel} />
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
            Season {roman[seasonIndex]} · {featured.chapters.length} Chapters
          </div>
          {/* The prophet's name is the door to their nights. */}
          <button
            onClick={() => onOpenStory(featured.id)}
            aria-label={`Open the chapters of ${featured.prophet}`}
            style={{
              display: 'block',
              width: '100%',
              textAlign: 'left',
              background: 'none',
              border: 'none',
              padding: 0,
              cursor: 'pointer',
            }}
          >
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
          </button>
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
          <div className="rise rise-5" style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <button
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
                : 'Begin with Chapter I'}
              <ChevronRight size={13} color={t.ember} />
            </button>
            {/* The other way in: choose the night first. */}
            <button
              onClick={() => onOpenStory(featured.id)}
              style={{
                border: `1px solid ${t.smoke}`,
                background: 'transparent',
                color: t.ash,
                padding: '12px 16px',
                borderRadius: 2,
                fontFamily: font.mono,
                fontSize: 10.5,
                letterSpacing: 2.6,
                textTransform: 'uppercase',
                cursor: 'pointer',
              }}
            >
              Choose a chapter
            </button>
          </div>
        </div>
      </div>

      <div style={{ padding: '0 24px' }}>
        {/* ── the shelf: every prophet, one tap away ──
            The page used to open on a single season with the others only
            reachable from inside the library. This puts all of them on the
            first screen, each with the fraction of it that has been heard,
            so the shape of the whole collection is visible before any tap.
            A tap opens that prophet's nights; it used to swap the hero in
            place, which left no way to choose a night from here. */}
        <div style={{ marginTop: 20, marginBottom: 12 }}>
          <SectionLabel>Select prophet</SectionLabel>
          <div
            style={{
              fontFamily: font.body,
              fontSize: 11.5,
              color: t.muted,
              marginTop: 5,
              fontWeight: 300,
            }}
          >
            Choose a prophet to begin listening.
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            gap: 8,
            marginTop: 0,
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
                onClick={() => onOpenStory(s.id)}
                aria-label={`${s.prophet}, ${total} chapters, ${done} finished. Open the chapters.`}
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
                  src={covers[i]}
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
                      color: t.muted,
                      marginTop: 3,
                      textTransform: 'uppercase',
                    }}
                  >
                    {total} chapters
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
              src={resumeImage}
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
              <div style={{ fontFamily: font.body, fontSize: 11, color: t.muted, marginTop: 2, fontWeight: 300 }}>
                Scene {(progress[resume.id]?.scene ?? 0) + 1} of {resume.scenes.length}
              </div>
              <div role="progressbar" aria-label={`${resume.title} scene progress`} aria-valuemin={0} aria-valuemax={resume.scenes.length} aria-valuenow={Math.min(progress[resume.id]?.scene ?? 0, resume.scenes.length)} style={{ height: 2, background: '#211F1B', marginTop: 8, maxWidth: 170 }}>
                <div style={{ height: '100%', width: `${Math.min(100, ((progress[resume.id]?.scene ?? 0) / resume.scenes.length) * 100)}%`, background: t.ember }} />
              </div>
            </div>
            <ChevronRight size={16} color={t.ash} />
          </button>
        )}

        {/* ── longer versions ──
            These are drafts, not playable seasons. Keeping them in their own
            collection means the home screen can show the work in progress
            without adding it to the shelf, search, or autoplay queue. */}
        {longerVersions.length > 0 && (
          <section aria-label="Longer versions" style={{ marginBottom: 34 }}>
            <SectionLabel>Longer versions</SectionLabel>
            <p
              style={{
                fontFamily: font.body,
                fontSize: 11.5,
                lineHeight: 1.6,
                color: t.muted,
                margin: '7px 0 14px',
                fontWeight: 300,
              }}
            >
              The same stories, with room to go deeper and the sources kept in view.
            </p>
            <div style={{ borderTop: `1px solid ${t.smoke}` }}>
              {longerVersions.map((version) => {
                const drafted = version.chapters.filter((chapter) => chapter.status === 'ready').length
                return (
                  <button
                    key={version.id}
                    onClick={() => onOpenLongerVersion(version.id)}
                    aria-label={`Open ${version.title}`}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 14,
                      width: '100%',
                      padding: '16px 0',
                      border: 'none',
                      borderBottom: `1px solid ${t.smoke}`,
                      background: 'none',
                      textAlign: 'left',
                      cursor: 'pointer',
                    }}
                  >
                    <img
                      src={asset(version.cover)}
                      alt=""
                      style={{
                        width: 64,
                        height: 80,
                        objectFit: 'cover',
                        borderRadius: 2,
                        filter: 'saturate(0.72) brightness(0.82)',
                        flex: '0 0 auto',
                      }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span style={{ fontFamily: font.display, fontSize: 21, color: t.bone, lineHeight: 1.15 }}>
                          {version.title}
                        </span>
                        {version.status === 'writing' && (
                          <span
                            style={{
                              fontFamily: font.mono,
                              fontSize: 7,
                              letterSpacing: 1.3,
                              textTransform: 'uppercase',
                              color: t.ember,
                              border: `1px solid ${t.ember}45`,
                              borderRadius: 2,
                              padding: '3px 5px',
                              lineHeight: 1.2,
                            }}
                          >
                            In the workshop
                          </span>
                        )}
                      </div>
                      <div
                        style={{
                          fontFamily: font.mono,
                          fontSize: 8,
                          letterSpacing: 1.6,
                          color: t.ember,
                          textTransform: 'uppercase',
                          marginTop: 5,
                        }}
                      >
                        {version.subtitle}
                      </div>
                      <div
                        style={{
                          fontFamily: font.body,
                          fontSize: 11.5,
                          color: t.muted,
                          lineHeight: 1.55,
                          marginTop: 6,
                          fontWeight: 300,
                        }}
                      >
                        {version.blurb}
                      </div>
                      <div
                        style={{
                          fontFamily: font.mono,
                          fontSize: 8,
                          letterSpacing: 1.2,
                          color: t.ash,
                          textTransform: 'uppercase',
                          marginTop: 9,
                        }}
                      >
                        {version.chapters.length} chapters ·{' '}
                        {drafted === 1 ? 'Chapter I drafted' : `${drafted} chapters drafted`}
                      </div>
                    </div>
                    <ChevronRight size={15} color={t.ember} />
                  </button>
                )
              })}
            </div>
          </section>
        )}

        {/* ── the arc, as one number ── */}
        <ArcWidget progress={progress} onOpenChapter={onOpenChapter} />

        {/* ── a verse to carry ── */}
        <VerseWidget />

        {/* ── somewhere to start when you cannot choose ── */}
        <ShuffleWidget onOpenChapter={onOpenChapter} />

        {/* ── what has been kept ── */}
        <KeptWidget />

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
                  <div style={{ fontFamily: font.body, fontSize: 11, color: t.muted, lineHeight: 1.45, marginTop: 2, fontWeight: 300 }}>
                    {s.blurb}
                  </div>
                </div>
                <LockIcon size={14} color={t.muted} />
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
            color: t.muted,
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
 * The collection, as one number.
 *
 * Three seasons is now enough that "how far am I?" stops being answerable by
 * looking at one row of nights. This is the whole shelf in a single bar.
 */
function ArcWidget({
  progress,
  onOpenChapter,
}: {
  progress: Record<string, { scene: number; at?: number; done?: boolean }>
  onOpenChapter: (c: ChapterRef) => void
}) {
  const all = useMemo(
    () => readyStories.flatMap((s) => s.chapters.map((c, i) => ({ c, s, i }))),
    [],
  )
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    const id = window.setTimeout(() => setMounted(true), 120)
    return () => clearTimeout(id)
  }, [])
  const done = all.filter((x) => progress[x.c.id]?.done).length
  const started = all.filter((x) => progress[x.c.id] && !progress[x.c.id].done).length
  const pct = all.length ? (done / all.length) * 100 : 0

  const last = all
    .filter((x) => progress[x.c.id] && !progress[x.c.id].done)
    .sort((a, b) => (progress[b.c.id]?.at ?? 0) - (progress[a.c.id]?.at ?? 0))[0]

  return (
    <div style={{ marginBottom: 26 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
        <span style={{ fontFamily: font.mono, fontSize: 9.5, letterSpacing: 3, color: t.ash, textTransform: 'uppercase' }}>
          The whole arc
        </span>
        <span style={{ fontFamily: font.mono, fontSize: 9, letterSpacing: 1.4, color: t.muted }}>
          {done} of {all.length} chapters
        </span>
      </div>

      <div style={{ height: 3, background: t.smoke, borderRadius: 2, overflow: 'hidden' }}>
        <div
          style={{
            width: mounted ? `${pct}%` : '0%',
            height: '100%',
            background: `linear-gradient(to right, ${t.emberDim}, ${t.ember})`,
            transition: 'width 900ms cubic-bezier(.2,.7,.2,1)',
          }}
        />
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10, alignItems: 'center' }}>
        <span style={{ fontFamily: font.body, fontSize: 11, color: t.muted, fontWeight: 300 }}>
          {done === 0 && started === 0 ? 'Nothing started yet.' : `${started} in progress`}
        </span>
        {last && (
          <button
            onClick={() =>
              onOpenChapter({ ...last.c, storyId: last.s.id, storyTitle: last.s.prophet, index: last.i })
            }
            style={{
              background: 'none',
              border: 'none',
              padding: 0,
              cursor: 'pointer',
              fontFamily: font.mono,
              fontSize: 9,
              letterSpacing: 1.6,
              textTransform: 'uppercase',
              color: t.ember,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              opacity: 0.85,
            }}
          >
            {last.s.prophet} · {last.c.kicker}
            <ChevronRight size={10} color={t.ember} />
          </button>
        )}
      </div>
    </div>
  )
}

/**
 * One verse, chosen by the day rather than at random.
 * A verse that changes on every redraw is noise; one that holds all day is
 * something you can come back to.
 */
function VerseWidget() {
  const locs = useMemo(
    () =>
      Array.from(
        new Set(
          readyStories.flatMap((s) =>
            s.chapters.flatMap((c) =>
              c.scenes.flatMap((sc) =>
                sc.refs.filter((r) => r.degree === 'quran' && !!verseText(r.loc)).map((r) => r.loc),
              ),
            ),
          ),
        ),
      ),
    [],
  )
  const loc = useMemo(() => {
    if (!locs.length) return ''
    const day = Math.floor(Date.now() / 86400000)
    return locs[day % locs.length]
  }, [locs])
  const arabic = verseText(loc)
  if (!arabic) return null

  return (
    <div
      style={{
        border: `1px solid ${t.smoke}`,
        borderRadius: 3,
        background: t.coal,
        padding: '18px 16px 14px',
        marginBottom: 26,
      }}
    >
      <div style={{ fontFamily: font.mono, fontSize: 8.5, letterSpacing: 2.6, color: t.ember, textTransform: 'uppercase', marginBottom: 12 }}>
        Verse for today
      </div>
      <div
        lang="ar"
        dir="rtl"
        style={{ fontFamily: font.arabic, fontSize: 21, lineHeight: 1.9, color: t.bone, textAlign: 'right' }}
      >
        {arabic}
      </div>
      <div style={{ fontFamily: font.mono, fontSize: 8.5, letterSpacing: 1.6, color: t.muted, marginTop: 12 }}>
        Qur’an {loc}
      </div>
    </div>
  )
}

/**
 * Somewhere to start. With nineteen nights it is easy to open the app, feel
 * the size of it and close it again. This picks one and hands you the door.
 */
function ShuffleWidget({ onOpenChapter }: { onOpenChapter: (c: ChapterRef) => void }) {
  const pick = () => {
    const pool = readyStories.flatMap((s) =>
      s.chapters.map((c, i) => ({ ...c, storyId: s.id, storyTitle: s.prophet, index: i })),
    )
    if (!pool.length) return
    onOpenChapter(pool[Math.floor(Math.random() * pool.length)])
  }

  return (
    <button
      onClick={pick}
      style={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        border: `1px solid ${t.smoke}`,
        background: 'transparent',
        borderRadius: 3,
        padding: '14px 15px',
        marginBottom: 26,
        cursor: 'pointer',
        textAlign: 'left',
      }}
    >
      <ShuffleIcon size={16} color={t.ember} />
      <span style={{ flex: 1 }}>
        <span style={{ display: 'block', fontFamily: font.display, fontSize: 17, color: t.bone }}>
          Any night
        </span>
        <span style={{ display: 'block', fontFamily: font.body, fontSize: 10.5, color: t.muted, marginTop: 2, fontWeight: 300 }}>
          {allChapters.length} nights in {readyStories.length} seasons. Let it choose.
        </span>
      </span>
      <ChevronRight size={14} color={t.ash} />
    </button>
  )
}

/** Verses held on to, if there are any. Says nothing when the shelf is empty. */
function KeptWidget() {
  const kept = useKept()
  if (!kept.length) return null
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, borderTop: `1px solid ${t.smoke}`, padding: '14px 0', marginBottom: 18 }}>
      <div
        style={{
          width: 34,
          height: 34,
          flex: '0 0 auto',
          borderRadius: 2,
          border: `1px solid ${t.smoke}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: font.display,
          fontSize: 16,
          color: t.ember,
        }}
      >
        {kept.length}
      </div>
      <div>
        <div style={{ fontFamily: font.body, fontSize: 12, color: t.bone }}>Verses kept</div>
        <div style={{ fontFamily: font.body, fontSize: 10.5, color: t.muted, fontWeight: 300 }}>
          Held on to from the nights you have read
        </div>
      </div>
    </div>
  )
}

function HeroReel({ scenes }: { scenes: string[] }) {
  const [frame, setFrame] = useState(0)
  const urls = useImageUrls(scenes)

  useEffect(() => {
    if (scenes.length < 2) return
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduced) return
    const id = window.setInterval(() => setFrame((f) => (f + 1) % scenes.length), 5500)
    return () => clearInterval(id)
  }, [scenes.length])

  return (
    <div className="drift" style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      {scenes.map((src, i) => (
        <img
          key={src + i}
          src={urls[i]}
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

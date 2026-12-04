import { useEffect } from 'react'
import { asset, longerVersions, type ChapterRef } from '../data/stories'
import { chapterById } from '../data/longChapters'
import { font, t } from '../lib/theme'
import { useLang } from '../lib/lang'
import { loadProgress, usePlayback } from '../lib/store'
import { audio } from '../lib/audioEngine'
import { downloads, useDownloads, useImageUrls } from '../lib/downloads'
import { BackIcon, ChevronRight, LockIcon } from '../components/Icons'

const formatTime = (seconds?: number) => {
  if (!seconds || !Number.isFinite(seconds)) return ''
  const whole = Math.round(seconds)
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`
}

/**
 * The long-form table of contents.
 *
 * Playback itself lives in the ordinary Player, so a chapter opens with the
 * same full script, transport, language switch, sleep timer and autoplay as a
 * season night. This screen only decides which chapters are ready and hands
 * the chosen chapter to that player.
 */
export function LongerVersionDetail({
  versionId,
  onBack,
  onOpenChapter,
}: {
  versionId: string
  onBack: () => void
  onOpenChapter: (chapter: ChapterRef) => void
}) {
  const version = longerVersions.find((item) => item.id === versionId) ?? longerVersions[0]
  const { lang } = useLang()
  const { chapterId: openId } = usePlayback()
  const dl = useDownloads()
  const progress = loadProgress()
  const draftedChapters = version.chapters.filter((chapter) => chapter.status === 'ready' && chapterById(chapter.id))
  const drafted = draftedChapters.length
  const saved = draftedChapters.reduce(
    (acc, chapter) => {
      const state = dl.chapters[chapter.id]
      return { total: acc.total + (state?.total ?? 0), done: acc.done + (state?.done ?? 0) }
    },
    { total: 0, done: 0 },
  )
  const allSaved = saved.total > 0 && saved.done >= saved.total
  const thumbnails = useImageUrls(
    draftedChapters.map((chapter) => chapterById(chapter.id)?.scenes[0]?.image ?? version.cover),
  )
  const thumbnailFor = (id: string) => {
    const index = draftedChapters.findIndex((chapter) => chapter.id === id)
    return index >= 0 ? thumbnails[index] : undefined
  }

  // Match a season page: read the clip manifest and keep this collection's
  // recordings and artwork available for offline listening.
  useEffect(() => {
    void audio.prepare()
    downloads.planStory(version.id)
  }, [version.id])

  return (
    <div style={{ paddingBottom: 150 }}>
      <div style={{ position: 'relative', height: 320, overflow: 'hidden' }}>
        <img
          src={asset(version.cover)}
          alt=""
          style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'saturate(0.82)' }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to top, #07080A 3%, rgba(7,8,10,0.58) 48%, rgba(7,8,10,0.68) 100%)',
          }}
        />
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
          <div
            style={{
              fontFamily: font.mono,
              fontSize: 9,
              letterSpacing: 3,
              color: t.ember,
              textTransform: 'uppercase',
              marginBottom: 10,
            }}
          >
            Longer version
          </div>
          <h1
            style={{
              fontFamily: font.display,
              fontSize: 44,
              lineHeight: 0.98,
              fontWeight: 400,
              color: t.bone,
              margin: 0,
              letterSpacing: -1,
            }}
          >
            {version.title}
          </h1>
          <div
            style={{
              fontFamily: font.mono,
              fontSize: 9,
              letterSpacing: 2.2,
              color: t.ember,
              textTransform: 'uppercase',
              marginTop: 12,
            }}
          >
            {version.subtitle} · {version.chapters.length} chapters
          </div>
        </div>
      </div>

      <div style={{ padding: '22px 24px 0' }}>
        <p
          style={{
            fontFamily: font.body,
            fontSize: 13,
            lineHeight: 1.75,
            color: t.ash,
            margin: 0,
            fontWeight: 300,
          }}
        >
          {version.blurb}
        </p>

        <div style={{ height: 28 }} />
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            gap: 12,
            marginBottom: 8,
          }}
        >
          <span
            style={{
              fontFamily: font.mono,
              fontSize: 9.5,
              letterSpacing: 3,
              textTransform: 'uppercase',
              color: t.ash,
            }}
          >
            The chapters
          </span>
          <span style={{ fontFamily: font.mono, fontSize: 8, letterSpacing: 1.3, color: t.muted }}>
            {drafted} of {version.chapters.length} drafted
          </span>
        </div>
        <div
          style={{
            fontFamily: font.body,
            fontSize: 11,
            color: t.muted,
            marginBottom: 12,
            fontWeight: 300,
          }}
        >
          Each chapter opens with its full script and the same audio player as the main stories.
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            minHeight: 40,
            margin: '4px 0 12px',
          }}
        >
          <span style={{ flex: 1, fontFamily: font.body, fontSize: 11, color: t.muted, fontWeight: 300 }}>
            {!dl.ready
              ? 'Choose a chapter to begin.'
              : allSaved
                ? `All ${drafted} drafted chapters are saved on this device.`
                : saved.done > 0
                  ? `${saved.done} of ${saved.total} files saved.`
                  : 'Save the drafted chapters for offline listening.'}
          </span>
          {dl.ready && !allSaved && (
            <button
              onClick={() => draftedChapters.forEach((chapter) => downloads.requestChapter(chapter.id))}
              style={{
                border: `1px solid ${t.ember}70`,
                background: 'transparent',
                color: t.ember,
                borderRadius: 2,
                padding: '8px 12px',
                fontFamily: font.mono,
                fontSize: 8.5,
                letterSpacing: 1.5,
                textTransform: 'uppercase',
                cursor: 'pointer',
                flex: '0 0 auto',
              }}
            >
              Save all
            </button>
          )}
        </div>

        <div style={{ borderTop: `1px solid ${t.smoke}` }}>
          {version.chapters.map((chapter, index) => {
            const ref = chapter.status === 'ready' ? chapterById(chapter.id) : undefined
            const saved = progress[chapter.id]
            const open = openId === chapter.id
            const playbackLang = chapter.audio?.[lang]
              ? lang
              : chapter.audio?.en
                ? 'en'
                : chapter.audio?.hi
                  ? 'hi'
                  : undefined
            const duration = playbackLang ? chapter.duration?.[playbackLang] : undefined
            const ready = !!ref
            const status = saved?.done
              ? 'Finished'
              : open
                ? 'Open now'
                : saved
                  ? 'In progress'
                  : chapter.status === 'ready'
                    ? playbackLang && playbackLang !== lang
                      ? 'English audio'
                      : 'Not yet heard'
                    : 'In preparation'
            return (
              <button
                key={chapter.id}
                onClick={() => ref && onOpenChapter(ref)}
                disabled={!ready}
                aria-label={ready ? `Open chapter ${index + 1}: ${chapter.title}` : `${chapter.title}, in preparation`}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 13,
                  padding: '16px 0',
                  border: 'none',
                  borderBottom: `1px solid ${t.smoke}`,
                  background: 'none',
                  textAlign: 'left',
                  cursor: ready ? 'pointer' : 'default',
                  opacity: ready ? 1 : 0.48,
                }}
              >
                <span
                  style={{
                    width: 24,
                    flex: '0 0 auto',
                    fontFamily: font.mono,
                    fontSize: 9,
                    letterSpacing: 1,
                    color: open ? t.ember : t.muted,
                  }}
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span
                    style={{
                      display: 'block',
                      fontFamily: font.display,
                      fontSize: 19,
                      lineHeight: 1.2,
                      color: open ? t.ember : t.bone,
                    }}
                  >
                    {chapter.title}
                  </span>
                  <span
                    style={{
                      display: 'block',
                      fontFamily: font.mono,
                      fontSize: 8,
                      letterSpacing: 1.2,
                      color: t.muted,
                      textTransform: 'uppercase',
                      marginTop: 5,
                    }}
                  >
                    {chapter.reference}
                  </span>
                  <span
                    style={{
                      display: 'block',
                      fontFamily: font.body,
                      fontSize: 10.5,
                      color: open ? t.ember : t.muted,
                      marginTop: 5,
                      fontWeight: 300,
                    }}
                  >
                    {status}
                    {duration ? ` · ${formatTime(duration)}` : ''}
                  </span>
                </span>
                {ready && (
                  <img
                    src={thumbnailFor(chapter.id)}
                    alt=""
                    style={{
                      width: 58,
                      height: 44,
                      objectFit: 'cover',
                      borderRadius: 2,
                      filter: 'saturate(0.7) brightness(0.9)',
                      flex: '0 0 auto',
                    }}
                  />
                )}
                <span
                  style={{
                    flex: '0 0 auto',
                    display: 'flex',
                    alignItems: 'center',
                    color: ready ? t.ember : t.muted,
                  }}
                >
                  {ready ? <ChevronRight size={15} color={t.ember} /> : <LockIcon size={13} color={t.muted} />}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
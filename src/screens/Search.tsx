import { useMemo, useState } from 'react'
import { allChapters, asset, roman, type ChapterRef, type Scene } from '../data/stories'
import { allLongerChapters } from '../data/longChapters'
import { font, t } from '../lib/theme'
import { ChevronRight, SearchIcon, CloseIcon } from '../components/Icons'

/**
 * Search the season.
 *
 * Twenty nine scenes is small enough that a straight substring scan over the
 * script, the captions, the night titles and the verse references is instant,
 * and precise far beyond what a fuzzy index would buy us.
 */

type Hit = {
  chapter: ChapterRef
  scene: Scene
  sceneIndex: number
  /** Where it matched, and the surrounding words. */
  where: string
  snippet: string
}

function normalise(s: string) {
  return s
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[ūú]/g, 'u')
    .replace(/[āá]/g, 'a')
    .replace(/[īí]/g, 'i')
    .replace(/[ṣš]/g, 's')
    .replace(/[ḥ]/g, 'h')
    .replace(/[ḍ]/g, 'd')
    .replace(/[ṭ]/g, 't')
    .replace(/[ẓ]/g, 'z')
    .replace(/[ʿʾ']/g, '')
}

/** A window of words around the match, so the result reads like a line of the story. */
function snippetFor(text: string, query: string) {
  let norm = ''
  const map: number[] = []
  for (let i = 0; i < text.length; i++) {
    const ch = normalise(text[i])
    for (let j = 0; j < ch.length; j++) {
      norm += ch[j]
      map.push(i)
    }
  }
  const at = norm.indexOf(query)
  if (at < 0) return text.slice(0, 110)
  const rawStart = map[at] ?? 0
  const rawEnd = (map[at + query.length - 1] ?? rawStart) + 1
  const start = Math.max(0, rawStart - 42)
  const end = Math.min(text.length, rawEnd + 68)
  return `${start > 0 ? '… ' : ''}${text.slice(start, end).trim()}${end < text.length ? ' …' : ''}`
}

export function Search({ onOpenChapter }: { onOpenChapter: (c: ChapterRef, sceneIndex?: number) => void }) {
  const [q, setQ] = useState('')
  const query = normalise(q.trim())

  const hits = useMemo<Hit[]>(() => {
    if (query.length < 2) return []
    const out: Hit[] = []
    // Long-form chapters are readable through the same player, so their full
    // scripts belong in search without changing the season counts.
    for (const chapter of [...allChapters, ...allLongerChapters]) {
      chapter.scenes.forEach((scene, sceneIndex) => {
        const fields: { where: string; text: string }[] = [
          { where: 'Script', text: scene.text },
          { where: 'Script', text: scene.textHi ?? '' },
          { where: 'Image', text: `${scene.caption} ${scene.alt}` },
          { where: 'Chapter', text: `${chapter.title} ${chapter.kicker}` },
          ...scene.refs.map((r) => ({ where: r.degree === 'quran' ? 'Qur’an' : 'Reference', text: `${r.loc} ${r.work}` })),
        ]
        for (const field of fields) {
          if (!field.text) continue
          if (normalise(field.text).includes(query)) {
            out.push({ chapter, scene, sceneIndex, where: field.where, snippet: snippetFor(field.text, query) })
            break
          }
        }
      })
    }
    return out.slice(0, 40)
  }, [query])

  return (
    <div style={{ padding: '4px 24px 150px' }}>
      <h1 style={{ fontFamily: font.display, fontSize: 40, color: t.bone, margin: '0 0 14px', letterSpacing: -0.8 }}>
        Search
      </h1>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          border: `1px solid ${t.smoke}`,
          background: t.coal,
          borderRadius: 2,
          padding: '12px 14px',
          marginBottom: 22,
        }}
      >
        <SearchIcon size={15} color={t.ash} />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="the shirt, the well, eleven stars"
          autoFocus
          style={{
            flex: 1,
            border: 'none',
            outline: 'none',
            background: 'transparent',
            color: t.bone,
            fontFamily: font.body,
            fontSize: 14,
            fontWeight: 300,
          }}
        />
        {q && (
          <button
            onClick={() => setQ('')}
            aria-label="Clear"
            style={{ border: 'none', background: 'none', padding: 0, display: 'flex', cursor: 'pointer' }}
          >
            <CloseIcon size={13} color={t.ash} />
          </button>
        )}
      </div>

      {query.length < 2 && (
        <div style={{ fontFamily: font.body, fontSize: 12.5, color: t.muted, lineHeight: 1.8, fontWeight: 300 }}>
          Search the narration, the image captions and the citations. Two letters is enough.
        </div>
      )}

      {query.length >= 2 && hits.length === 0 && (
        <div style={{ borderTop: `1px solid ${t.smoke}`, paddingTop: 26, fontFamily: font.body, fontSize: 13, color: t.muted, lineHeight: 1.8 }}>
          Nothing in the season matches that.
          <br />
          <span style={{ color: t.ash }}>Try a place, an object, or a verse number.</span>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {hits.map((h, i) => (
          <button
            key={`${h.chapter.id}-${h.sceneIndex}-${i}`}
            onClick={() => onOpenChapter(h.chapter, h.sceneIndex)}
            style={{
              display: 'flex',
              gap: 14,
              alignItems: 'flex-start',
              textAlign: 'left',
              background: 'none',
              border: 'none',
              borderTop: `1px solid ${t.smoke}`,
              padding: '16px 0',
              cursor: 'pointer',
            }}
          >
            <img
              src={asset(h.scene.image)}
              alt=""
              style={{ width: 46, height: 46, objectFit: 'cover', borderRadius: 2, filter: 'saturate(0.65) brightness(0.85)', flex: '0 0 auto' }}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'baseline' }}>
                <span style={{ fontFamily: font.mono, fontSize: 8, letterSpacing: 1.8, color: t.ember, textTransform: 'uppercase', flex: '0 0 auto' }}>
                  {roman[h.chapter.index]} · {h.where}
                </span>
                <span style={{ fontFamily: font.mono, fontSize: 8, letterSpacing: 1.4, color: t.muted, textTransform: 'uppercase', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {h.chapter.title} · scene {h.sceneIndex + 1}
                </span>
              </div>
              <div style={{ fontFamily: font.body, fontSize: 12.5, color: t.ash, lineHeight: 1.65, marginTop: 4, fontWeight: 300 }}>
                {h.snippet}
              </div>
            </div>
            <ChevronRight size={13} color={t.muted} />
          </button>
        ))}
        {hits.length > 0 && <div style={{ borderTop: `1px solid ${t.smoke}` }} />}
      </div>
    </div>
  )
}

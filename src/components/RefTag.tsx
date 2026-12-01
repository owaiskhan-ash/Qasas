import type { Ref } from '../data/stories'
import { degreeStyle } from '../data/stories'
import { font, t } from '../lib/theme'

/**
 * A small citation tag rendered inline beside the narration.
 * Degree is signalled by a hairline colour + a 1px dot, never by a bright chip:
 *   Qur'an  — ember
 *   Ṣaḥīḥ   — muted green
 *   Tafsīr  — ash
 */
export function RefTag({ r }: { r: Ref }) {
  const d = r.degree ? degreeStyle[r.degree] : undefined
  const colour = d?.color ?? t.ash
  return (
    <span
      title={`${r.work} ${r.loc}${d ? ` · ${d.label}` : ''}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        marginRight: 7,
        marginTop: 6,
        padding: '2px 7px 2px 6px',
        border: `1px solid ${colour}45`,
        borderRadius: 2,
        background: `${colour}0D`,
        fontFamily: font.mono,
        fontSize: 9.5,
        letterSpacing: 0.5,
        lineHeight: 1.5,
        color: colour,
        whiteSpace: 'nowrap',
        verticalAlign: 'middle',
        textTransform: 'uppercase',
      }}
    >
      <span
        style={{
          width: 3,
          height: 3,
          borderRadius: '50%',
          background: colour,
          flex: '0 0 auto',
          opacity: 0.9,
        }}
      />
      {r.work} {r.loc}
    </span>
  )
}

export function RefRow({ refs }: { refs: Ref[] }) {
  if (!refs.length) return null
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', marginTop: 2 }}>
      {refs.map((r, i) => (
        <RefTag key={i} r={r} />
      ))}
    </div>
  )
}

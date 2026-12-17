import type { Ref } from '../data/stories'
import { degreeStyle } from '../data/stories'
import { font, t } from '../lib/theme'

/**
 * A small citation tag rendered inline beside the narration.
 * Degree is signalled by a hairline colour and a 1px dot, never by a bright chip:
 *   Qur'an : ember
 *   Ṣaḥīḥ  : muted green
 *   Tafsīr : ash
 */
export function RefTag({ r }: { r: Ref }) {
  const d = r.degree ? degreeStyle[r.degree] : undefined
  const colour = d?.color ?? t.ash
  const Tag = r.url ? 'a' : 'span'
  return (
    <Tag
      title={`${r.work} ${r.loc}${d ? ` · ${d.label}` : ''}`}
      {...(r.url ? { href: r.url, target: '_blank', rel: 'noreferrer' } : {})}
      onClick={r.url ? (event) => event.stopPropagation() : undefined}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        marginRight: 7,
        marginTop: 6,
        padding: '3px 8px 3px 7px',
        border: `1px solid ${colour}3D`,
        borderRadius: 5,
        background: `${colour}10`,
        fontFamily: font.mono,
        fontSize: 8.5,
        letterSpacing: 0.9,
        lineHeight: 1.5,
        color: colour,
        whiteSpace: 'nowrap',
        verticalAlign: 'middle',
        textTransform: 'uppercase',
        textDecoration: r.url ? 'underline' : undefined,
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
    </Tag>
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

import { useId } from 'react'
import './noir-cover.css'

export function NoirCover({ image, art, priority = false }: { image: string | undefined; art: string; priority?: boolean }) {
  const halo = useId()
  return <span className="noir-cover" data-art={art} aria-hidden="true">
    <img src={image} alt="" fetchPriority={priority ? 'high' : 'auto'} decoding="async" />
    {art === 'stars.png' ? (
      <svg viewBox="0 0 1280 538" preserveAspectRatio="xMidYMid slice">
        {[[342,316],[415,287],[475,259],[552,236],[628,230],[709,243],[746,265],[785,253],[833,287],[855,270],[915,318]].map(([x,y], i) =>
          <g key={x} transform={`translate(${x} ${y}) scale(${x === 628 ? 1.65 : .65 + i % 3 * .14})`}>
            <circle r="29" fill={`url(#${halo})`} />
            <path d="M0 -16 Q1 -1 12 0 Q1 1 0 16 Q-1 1 -12 0 Q-1 -1 0 -16" fill="#fff6c1" />
          </g>)}
        <defs><radialGradient id={halo}>
          <stop stopColor="#fff8ae"/><stop offset=".2" stopColor="#ffb419" stopOpacity=".85"/>
          <stop offset="1" stopColor="#ff9000" stopOpacity="0"/>
        </radialGradient></defs>
      </svg>
    ) : <img className="cover-light" src={image} alt="" decoding="async" />}
  </span>
}

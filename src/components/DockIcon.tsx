const glyphs = {
  Home: <>
    <path d="M2.4 11Q2 9 4 7.5l6-5q2-1.6 4 0l6 5q2 1.5 1.6 3.5l-.7 8q-.2 2.5-3 2.5h-12q-2.5 0-2.8-2.5Z"/>
    <path fill="var(--ink)" d="M9 22v-5a3 3 0 0 1 6 0v5Z"/>
    <path className="detail" fill="var(--ink)" d="M12 5q.5 3 3.5 3.5Q12.5 9 12 12q-.5-3-3.5-3.5Q11.5 8 12 5"/>
  </>,
  Categories: <>
    <rect x="2" y="2" width="9" height="9" rx="3"/>
    <rect x="2" y="13" width="9" height="9" rx="3"/>
    <rect x="13" y="13" width="9" height="9" rx="3"/>
    <path className="detail" d="M17.5 1Q18 6 23 6.5 18 7 17.5 12 17 7 12 6.5 17 6 17.5 1"/>
  </>,
  Saved: <>
    <path d="M4 6q0-4 4-4h8q4 0 4 4v14q0 3-2.5 1.5L12 18l-5.5 3.5Q4 23 4 20Z"/>
    <path className="detail" d="m8.5 10 2.4 2.4 4.6-5" fill="none" stroke="var(--ink)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </>,
  Search: <>
    <path d="m16 16 5 5" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
    <circle cx="10.5" cy="10.5" r="9"/>
    <circle cx="10.5" cy="10.5" r="6" fill="var(--ink)"/>
    <path className="detail" d="M7 10q.5-2.6 3-3" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>
  </>,
}

export function DockIcon({name}: {name: keyof typeof glyphs}) {
  return <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">{glyphs[name]}</svg>
}

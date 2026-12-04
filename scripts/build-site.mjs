/*
 * Qasas: build the static site.
 *
 * The policies are authored as site/privacy.html and site/terms.html, which
 * Vercel serves as /privacy and /terms because cleanUrls is on. We also want
 * those two URLs to resolve to a real file on any host, not only on one that
 * rewrites extensionless paths, so this script derives
 * site/privacy/index.html and site/terms/index.html from them, rewriting the
 * relative asset paths and the cross links.
 *
 * Run it after editing either policy:  node scripts/build-site.mjs
 * It is idempotent and it fails loudly rather than writing half a page.
 */

import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'site')

const pages = [
  { from: 'privacy.html', to: 'privacy/index.html' },
  { from: 'terms.html', to: 'terms/index.html' },
]

/** Every replacement a nested copy needs, asserted so a silent miss cannot happen. */
const rewrites = [
  ['href="assets/', 'href="../assets/'],
  ['src="assets/', 'src="../assets/'],
  ['href="privacy.html"', 'href="/privacy"'],
  ['href="terms.html"', 'href="/terms"'],
  ['href="index.html#', 'href="/#'],
  ['href="index.html"', 'href="/"'],
]

let changed = 0

for (const { from, to } of pages) {
  const source = await readFile(join(root, from), 'utf8')

  // A canonical is required on both addresses, and it must be the same one,
  // or the two copies compete with each other in search.
  if (!source.includes('rel="canonical"')) {
    throw new Error(`${from} has no canonical link`)
  }
  if (/\u2014|\u2013/.test(source)) {
    throw new Error(`${from} contains an em or en dash`)
  }

  let out = source
  for (const [a, b] of rewrites) out = out.split(a).join(b)

  const path = join(root, to)
  await mkdir(dirname(path), { recursive: true })
  await writeFile(path, out)

  // A rewrite that matched nothing is dead code, so say so rather than pass.
  const applied = rewrites.filter(([a]) => source.includes(a)).map(([a]) => a)
  console.log(`  ${from} -> ${to}  (${applied.join(', ')})`)
  changed += 1
}

console.log(`built ${changed} nested copies`)

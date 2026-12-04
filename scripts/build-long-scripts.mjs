#!/usr/bin/env node
/**
 * Build the app's long-form script data from the Markdown source of truth.
 *
 *   node scripts/build-long-scripts.mjs          write src/data/yusufInDepthScripts.json
 *   node scripts/build-long-scripts.mjs --check  fail if the committed JSON is stale
 *
 * The narration stays in docs/yusuf-in-depth so it can be reviewed and saved
 * before audio exists. The generated JSON is committed so the app, checks and
 * audio manifest can all use exactly the same text without a runtime fetch.
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const sourceDir = path.join(root, 'docs', 'yusuf-in-depth')
const outputPath = path.join(root, 'src', 'data', 'yusufInDepthScripts.json')

const LANGUAGES = {
  en: 'English narration script',
  hi: 'Roman Hinglish narration script',
}

function section(markdown, heading) {
  const start = markdown.indexOf(`## ${heading}`)
  if (start < 0) return ''
  const body = markdown.slice(start + `## ${heading}`.length)
  const end = body.search(/\n---\s*(?:\n|$)/)
  return (end >= 0 ? body.slice(0, end) : body).trim()
}

const scripts = {}
for (const file of fs.readdirSync(sourceDir).filter((name) => /^\d{2}-.+\.md$/.test(name)).sort()) {
  const number = Number(file.slice(0, 2))
  const markdown = fs.readFileSync(path.join(sourceDir, file), 'utf8')
  const entry = {}
  for (const [lang, heading] of Object.entries(LANGUAGES)) {
    const text = section(markdown, heading)
    if (!text) throw new Error(`${file} has no ${heading} section.`)
    entry[lang] = text
  }
  scripts[`yusuf-in-depth-${number}`] = entry
}

const output = `${JSON.stringify(scripts, null, 2)}\n`
if (process.argv.includes('--check')) {
  const current = fs.existsSync(outputPath) ? fs.readFileSync(outputPath, 'utf8') : ''
  if (current !== output) {
    console.error('The generated long-form scripts are stale. Run: npm run build:long-scripts')
    process.exit(1)
  }
  console.log(`Long-form scripts are current (${Object.keys(scripts).length} chapters).`)
} else {
  fs.writeFileSync(outputPath, output)
  console.log(`Wrote ${path.relative(root, outputPath)} (${Object.keys(scripts).length} chapters).`)
}
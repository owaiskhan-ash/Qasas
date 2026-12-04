#!/usr/bin/env node
/**
 * Prepare the saved Yūsuf in Depth narration scripts for speech generation.
 *
 * The Markdown files are the source of truth. This script never rewrites them
 * and never calls a TTS service, so it needs no API key and can be run before
 * every audio session:
 *
 *   npm run audio:yusuf
 *   node scripts/prepare-yusuf-audio.mjs --max 900
 *   node scripts/prepare-yusuf-audio.mjs --out art/audio-drafts/my-session
 *
 * It writes one UTF-8 text file per speech passage and a manifest containing
 * the selected voices and final MP3 destinations. Generate the passages in
 * filename order, save each MP3 beside its text file, then join them in that
 * order into the chapter's final destination.
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const sourceDir = path.join(root, 'docs', 'yusuf-in-depth')

const args = process.argv.slice(2)
const valueAfter = (flag, fallback) => {
  const index = args.indexOf(flag)
  return index >= 0 && args[index + 1] ? args[index + 1] : fallback
}

const maxChars = Number(valueAfter('--max', '1200'))
const outDir = path.resolve(root, valueAfter('--out', 'art/audio-drafts/yusuf-in-depth'))

if (!Number.isInteger(maxChars) || maxChars < 300 || maxChars > 1500) {
  console.error('--max must be a whole number from 300 to 1500 characters.')
  process.exit(1)
}

const LANGUAGES = {
  en: {
    heading: 'English narration script',
    label: 'English',
    voice: 'voice-14',
    outputDir: 'public/audio/longer/en',
  },
  hi: {
    heading: 'Roman Hinglish narration script',
    label: 'Roman Hinglish',
    voice: 'voice-13',
    outputDir: 'public/audio/longer/hi',
  },
}

const section = (markdown, heading) => {
  const match = markdown.match(
    new RegExp(`^## ${heading.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\n([\\s\\S]*?)(?:\\n---\\s*(?:\\n|$)|(?=\\n## ))`, 'm'),
  )
  return match?.[1]?.trim() ?? ''
}

const paragraphsOf = (text) => text.split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean)

function chunkParagraphs(paragraphs, limit) {
  const chunks = []
  let current = ''
  for (const paragraph of paragraphs) {
    if (paragraph.length > limit) {
      throw new Error(`A paragraph is ${paragraph.length} characters, over the ${limit}-character limit.`)
    }
    const candidate = current ? `${current}\n\n${paragraph}` : paragraph
    if (current && candidate.length > limit) {
      chunks.push(current)
      current = paragraph
    } else {
      current = candidate
    }
  }
  if (current) chunks.push(current)
  return chunks
}

const files = fs
  .readdirSync(sourceDir)
  .filter((name) => /^\d{2}-.+\.md$/.test(name))
  .sort()

if (!files.length) {
  console.error(`No chapter scripts found in ${path.relative(root, sourceDir)}.`)
  process.exit(1)
}

fs.mkdirSync(outDir, { recursive: true })

const manifest = {
  collection: 'yusuf-in-depth',
  title: 'Yūsuf in Depth',
  source: 'docs/yusuf-in-depth',
  chunkLimit: maxChars,
  note: 'Generate the text files in order. The scripts in Git are authoritative; no API key is stored here.',
  chapters: [],
}

for (const file of files) {
  const sourcePath = path.join(sourceDir, file)
  const markdown = fs.readFileSync(sourcePath, 'utf8')
  const number = Number(file.slice(0, 2))
  const id = `yusuf-in-depth-${number}`
  const title = markdown.match(/^## Chapter \d+:\s*(.+)$/m)?.[1]?.trim() ?? file.replace(/\.md$/, '')
  const reference = markdown.match(/^\*\*Qur’an:\*\*\s*(.+)$/m)?.[1]?.trim() ?? ''
  const chapter = {
    id,
    number,
    title,
    reference,
    source: path.relative(root, sourcePath),
    languages: {},
  }

  for (const [lang, config] of Object.entries(LANGUAGES)) {
    const text = section(markdown, config.heading)
    if (!text) throw new Error(`${file} has no ${config.heading} section.`)
    const paragraphs = paragraphsOf(text)
    const chunks = chunkParagraphs(paragraphs, maxChars)

    // Guard the most important property: preparation must not alter the
    // narration. Joining the chunks recreates the saved script exactly.
    if (chunks.join('\n\n') !== paragraphs.join('\n\n')) {
      throw new Error(`Chunk verification failed for ${file} (${lang}).`)
    }

    const chapterDir = path.join(outDir, id, lang)
    fs.mkdirSync(chapterDir, { recursive: true })
    const chunkFiles = chunks.map((chunk, index) => {
      const name = `${String(index + 1).padStart(2, '0')}.txt`
      fs.writeFileSync(path.join(chapterDir, name), `${chunk}\n`)
      return path.relative(root, path.join(chapterDir, name))
    })

    const output = `${config.outputDir}/${id}.mp3`
    chapter.languages[lang] = {
      label: config.label,
      voice: config.voice,
      output,
      audioExists: fs.existsSync(path.join(root, output)),
      chunks: chunkFiles,
    }
  }

  manifest.chapters.push(chapter)
}

const manifestPath = path.join(outDir, 'manifest.json')
fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`)

console.log(`Prepared ${manifest.chapters.length} chapter scripts in ${path.relative(root, outDir)}.`)
for (const chapter of manifest.chapters) {
  const en = chapter.languages.en
  const hi = chapter.languages.hi
  console.log(
    `${String(chapter.number).padStart(2, '0')}  ${chapter.title} — ${chapter.reference}\n` +
      `    English: ${en.chunks.length} passages, ${en.audioExists ? 'audio present' : 'audio pending'}\n` +
      `    Roman Hinglish: ${hi.chunks.length} passages, ${hi.audioExists ? 'audio present' : 'audio pending'}`,
  )
}
console.log(`\nManifest: ${path.relative(root, manifestPath)}`)
console.log('No speech was generated and no network request was made.')
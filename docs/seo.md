# Search and discovery

Qasas is a free, source-led audiobook of prophet stories, in English and conversational Roman Hinglish. The site should make those two language tracks clear without treating Hinglish as a line-by-line translation: it follows the same story and evidence, while sounding natural to contemporary Desi listeners.

## Search intent

| Audience | What they need | Page |
|---|---|---|
| Someone looking for a prophet's story | A complete, careful account with citations | `/stories/{prophet}/` |
| Someone browsing the library | A clear list of finished stories and chapters | `/stories/` |
| Someone listening before sleep | Screen-off playback, timer, and autoplay details | `/night/` |
| Someone deciding whether to install | Price, languages, sourcing, and offline behavior | `/` |

The homepage describes the product; dedicated story and night pages answer focused searches. Do not add claims about historical details that are absent from the scripts and citations.

## Page and content rules

- Every language claim must reflect the app: English and Roman Hinglish.
- Hinglish copy should be conversational, cinematic, easy to understand, and written in Roman script. It should adapt the English story without translating each sentence mechanically.
- Story pages are generated from `src/data/stories.ts` and the audio manifest. Keep `scripts/build-pages.mjs` as the source of generated page copy.
- Keep citations visible and factual. Every narrative claim must follow the source hierarchy in `docs/content.md`.
- Qur'anic quotations are displayed in Uthmani Arabic and are never synthesised.
- Avoid keyword stuffing, unsupported authenticity claims, and invented durations or source details.

## Structured data

The generated pages use JSON-LD for the organization, app, books, breadcrumbs, and FAQs. `inLanguage` should match the supported narration tracks (`en` and `hi`), with Arabic noted only where the schema describes displayed Qur'anic text. FAQ markup must match visible page copy.

## Build and verify

After changing story copy, audio durations, or page templates, run:

```sh
node scripts/build-audio.mjs
node scripts/build-pages.mjs
npm run check
```

The check suite verifies generated routes, links, sitemap entries, citation counts, and language copy against the app's actual data.

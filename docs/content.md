# Content model

Ready stories in `src/data/stories.ts` are the source of truth for the reader and audio build. Each released scene carries English narration (`text`) and conversational Roman Hinglish (`textHi`), alongside its caption, citations, any Uthmani verse, and `leftOut` notes. The Hinglish follows the English story and its sources, but is written naturally for contemporary Desi listeners rather than translated word for word.

The Iblīs collection is an explicit English-first draft exception: its 24 chapters live in `src/data/iblis.ts`, are staged as `soon`, and are previewable but not in the main player. The English narration voice is selected; the first two chapters have per-scene audio controls in the script preview while the remaining scenes and artwork are prepared. It has no Hinglish text or audio yet. See `docs/iblis-sources.md` for its Qur’an-only scope and review guardrails.

Audio files live in `public/audio/en/` and `public/audio/hi/`; `scripts/build-audio.mjs` reads their durations into `public/audio/manifest.json`. Adam 1–7's Hinglish clips have been recut from the current Roman Hinglish scripts with the selected Hindi narration voice.

Both scripts follow the same source hierarchy:

| Tier | Source | Use |
|---|---|---|
| 1 | Qur'an | Primary. Verses quoted in Uthmani script via `src/data/verses.ts`. |
| 2 | Sahih al-Bukhari / Sahih Muslim | Additional detail, incidents. |
| 3 | Tafsir Ibn Kathir | Narrative continuity; reports individually checked. |
| 4 | Qisas al-Anbiya (Ibn Kathir) | Chronology scaffolding only: never the sole source of a claim. |

**Rule:** if a detail exists only at tier 4, it does not go in the script. It goes in the chapter's *"left out"* note instead.

## Spoken lines and sentence rhythm

Dialogue is enclosed in straight double quotation marks in both scripts. The player uses quoted lines and each scene's optional `recited` entries to identify spoken Qur'anic wording. It gives a 0.3-second beat before and after a spoken line when the audio contains a real pause, and a hall reverb while the line is spoken. Sentence punctuation also gives the narration room to breathe. Keep quoted dialogue in the same story position in English and Hinglish; adapt its wording naturally, but preserve its meaning and source.

A scene may carry `recited`: Qur'anic wording read as plain narration, without quotation marks, each entry `{ loc, text }` copied exactly from the English `text`. `npm run check` fails if a `recited` line is not in the scene text or cites a verse the scene does not.

Line positions are estimated from the English text and lined up with real silences in the audio (`src/lib/quotes.ts`, `src/lib/silences.ts`). A beat is only held where a real silence backs the estimate, so it never cuts into a word. Where the voice runs straight on, it is not paused. Settings → Listening → Reverence (Off / Subtle / Full) controls the hall; the beats are always there.

## Performance tags (English)

A scene may carry `audioEn`: English narration with performance tags in square brackets, the way ElevenLabs takes them (`[reverent]`, `[long pause]`, `[slowly]`). The generator reads `audioEn` when it exists and `text` when it does not. The reader only ever sees `text`, and `npm run check` fails if the tagged copy, with its tags removed, is not exactly the displayed words.

## Audio recuts

Write or revise both scripts in `src/data/stories.ts` first. The English and Hinglish audio must match the text the reader sees. Generate one clip per scene into `public/audio/en/` and `public/audio/hi/`, named `<chapter>-<scene>.mp3`, then run `node scripts/build-audio.mjs` to rebuild the manifest. A scene with no clip yet gets a zero duration and a reading-time estimate; the build prints `silent` rather than failing.

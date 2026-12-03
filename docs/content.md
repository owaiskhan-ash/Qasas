# Content model

`src/data/stories.ts` is the single source of truth for both the reader and the audio build: every season, night, scene caption, citation tag, English script, Urdu script (`textUr`), Uthmani verse quotation (`verse`), and `leftOut` note lives there.

The app and audio stay in lockstep because each scene has its own audio clip (`public/audio/en/<chapter>-<scene>.mp3` and `public/audio/ur/<chapter>-<scene>.mp3`) generated directly from `text` and `textUr`.

Both are derived from the same source hierarchy:

| Tier | Source | Use |
|---|---|---|
| 1 | Qur'an | Primary. Verses quoted in Uthmani script via `src/data/verses.ts`. |
| 2 | Sahih al-Bukhari / Sahih Muslim | Additional detail, incidents. |
| 3 | Tafsir Ibn Kathir | Narrative continuity; reports individually checked. |
| 4 | Qisas al-Anbiya (Ibn Kathir) | Chronology scaffolding only: never the sole source of a claim. |

**Rule:** if a detail exists only at tier 4, it does not go in the script. It goes in the chapter's *"left out"* note instead.

## Scene sync

`src/lib/audioEngine.ts` owns one shared `<audio>` element and builds chapter offsets from `public/audio/manifest.json` (`offsets[]`). Each scene plays its clip in sequence; when a clip ends, the next scene and painting cut at the exact boundary. Highlighting inside a scene is estimated proportionally across sentences from the clip's real duration.

### Spoken lines (Reverence)

Quoted speech, the words someone in the story says, is given a 0.3 s beat of
silence before it and a long hall reverb while it is spoken. The player finds
those lines from the quotation marks in the scene text. A scene may also carry
`recited`: Qur'anic wording it reads as plain narration, without quotation
marks, each entry `{ loc, text }` with `text` copied exactly from `text`. Those
lines get the same beat and the same hall. `npm run check` fails if a `recited`
line is not in the scene's text or cites a verse the scene does not.

The position of a line in the clip is estimated from the text and then lined up
with the real silences in the audio (`src/lib/quotes.ts`, `src/lib/silences.ts`).
The beat is only held where a real silence backs the estimate, so it never
cuts into a word. Settings → Listening → Reverence (Off / Subtle / Full)
controls the hall; the beat is always there.

## Audio build

`scripts/build-audio.mjs` reads real MP3 durations from `public/audio/en/` and `public/audio/ur/` via `music-metadata` and writes `public/audio/manifest.json`.

### Performance tags (English)

A scene may carry `audioEn`: the English narration with performance tags in
square brackets, the way ElevenLabs takes them (`[reverent]`, `[long pause]`,
`[slowly]`). The generator reads `audioEn` when it exists and `text` when it
does not. The reader only ever sees `text`, and `npm run check` fails if the
tagged copy, with its tags removed, is not exactly the displayed words.

## Voices

The narrator voices, recorded so a re-cut does not mean auditioning again.

### Yūsuf, Ādam, and Nūḥ

Both are deep, masculine, and read at the slow end the player expects.

| Track | Voice | Chosen | Notes |
|---|---|---|---|
| English | `voice-09` (initial cut) / `voice-18` (2026-12-02 revisions) | 2026-12-01 / 2026-12-02 | Masculine narration |
| Urdu | `voice-16` (initial cut) / `voice-19` (2026-12-02 revisions) | 2026-12-01 / 2026-12-02 | Masculine narration |

### Maryam

Soft, feminine narration voices chosen for Maryam’s season.

| Track | Voice | Chosen |
|---|---|---|
| English | `voice-07` | 2026-12-02 |
| Urdu | `voice-14` | 2026-12-02 |

The Yusuf season was cut with a different English voice per scene across
five takes, which is why its scenes are 15 to 19 seconds rather than a
continuous performance. Adam, Night I was cut with one voice per language
throughout, and that is the pattern to keep: a season should sound like one
reader, not five.

### What the files actually are

`music-metadata` reports the English clips as MPEG 1 Layer 3, 44.1 kHz,
64 kbps, and the Urdu clips as MPEG 2 Layer 3, 24 kHz, 32 kbps. The Urdu
files being half the rate is the engine's own rate for that language, not a
mistake: every `ur/` clip in the repo is 24 kHz, including Yusuf's.

### Re-cutting a night

1. Write the scene text into `src/data/stories.ts` first. The audio is cut
   from the same strings the reader shows, so they cannot drift apart.
2. Generate one clip per scene, named `<chapter>-<scene>.mp3`, into both
   `public/audio/en/` and `public/audio/ur/`.
3. Run `node scripts/build-audio.mjs`. It reads the chapter list and scene
   counts out of the script itself, so a new season needs no edit there, and
   it writes real durations into `public/audio/manifest.json`.

A scene with no clip yet is not an error. The manifest holds a zero duration
for it and the player substitutes a reading-time estimate, which is why the
build prints `silent` rather than failing.

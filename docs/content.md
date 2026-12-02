# Content model

Two layers, deliberately separate:

- **`src/data/stories.ts`**: the *reader* layer. Short, safe, gentle story text for children. Uses `[[img:sceneId|caption]]` inline markers so scenes swap mid-chapter.
- **`content/scripts/*.md`**: the *production* layer. The full narration + provenance for the audio build. Not shipped in the app bundle.

Both are derived from the same source hierarchy:

| Tier | Source | Use |
|---|---|---|
| 1 | Qur'an | Primary. Verses quoted in full context. |
| 2 | Sahih al-Bukhari / Sahih Muslim | Additional detail, incidents. |
| 3 | Tafsir Ibn Kathir | Narrative continuity; reports individually checked. |
| 4 | Qisas al-Anbiya (Ibn Kathir) | Chronology scaffolding only: never the sole source of a claim. |

**Rule:** if a detail exists only at tier 4, it does not go in the script. It goes in the chapter's *"left out"* note instead.

## Scene sync

The reader text carries scene markers:

```
He was small, and the sky was very wide. [[img:dream-night|The dream]]
```

`src/lib/audio.ts` builds a **timing map** at load time: each scene's word-count share of the chapter's total words, scaled to the real audio duration, with a small lead-in. It exposes `sceneIndexAt(t)`, which the player polls against `audio.currentTime`.

Because the map is derived from word counts rather than hardcoded timestamps, it stays correct when the audio is regenerated at a different length: and when the audio is missing entirely (the app is usable offline, before audio is built).

When real per-sentence timing is available, replace `buildTimings()` with a direct lookup from an `audio/timings.json` keyed by chapter id. Nothing else needs to change.

## Audio build

`content/scripts/` holds one markdown file per chapter, split into `## TAKE n`. `scripts/build-audio.mjs` turns those into `public/audio/<chapter>.mp3` plus `public/audio/manifest.json` with real durations read via `music-metadata`.

## Voices

The narrator voices, recorded so a re-cut does not mean auditioning again.

### Yūsuf, Ādam, and Nūḥ

Both are deep, masculine, and read at the slow end the player expects.

| Track | Voice | Chosen |
|---|---|---|
| English | `voice-09` | 2026-12-01 |
| Urdu | `voice-16` | 2026-12-01 |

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

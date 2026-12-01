# Content model

Two layers, deliberately separate:

- **`src/data/stories.ts`** — the *reader* layer. Short, safe, gentle story text for children. Uses `[[img:sceneId|caption]]` inline markers so scenes swap mid-chapter.
- **`content/scripts/*.md`** — the *production* layer. The full narration + provenance for the audio build. Not shipped in the app bundle.

Both are derived from the same source hierarchy:

| Tier | Source | Use |
|---|---|---|
| 1 | Qur'an | Primary. Verses quoted in full context. |
| 2 | Sahih al-Bukhari / Sahih Muslim | Additional detail, incidents. |
| 3 | Tafsir Ibn Kathir | Narrative continuity; reports individually checked. |
| 4 | Qisas al-Anbiya (Ibn Kathir) | Chronology scaffolding only — never the sole source of a claim. |

**Rule:** if a detail exists only at tier 4, it does not go in the script. It goes in the chapter's *"left out"* note instead.

## Scene sync

The reader text carries scene markers:

```
He was small, and the sky was very wide. [[img:dream-night|The dream]]
```

`src/lib/audio.ts` builds a **timing map** at load time: each scene's word-count share of the chapter's total words, scaled to the real audio duration, with a small lead-in. It exposes `sceneIndexAt(t)`, which the player polls against `audio.currentTime`.

Because the map is derived from word counts rather than hardcoded timestamps, it stays correct when the audio is regenerated at a different length — and when the audio is missing entirely (the app is usable offline, before audio is built).

When real per-sentence timing is available, replace `buildTimings()` with a direct lookup from an `audio/timings.json` keyed by chapter id. Nothing else needs to change.

## Audio build

`content/scripts/` holds one markdown file per chapter, split into `## TAKE n`. `scripts/build-audio.mjs` turns those into `public/audio/<chapter>.mp3` plus `public/audio/manifest.json` with real durations read via `music-metadata`.

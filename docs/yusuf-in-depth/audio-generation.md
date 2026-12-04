# Yūsuf in Depth: audio generation

The narration scripts in this folder are the source of truth. They are saved in Git before audio is generated, and the audio must always be generated **from those scripts**, not from a separate paraphrase.

## Prepare the scripts

From the repository root:

```bash
npm run audio:yusuf
```

That runs `scripts/prepare-yusuf-audio.mjs` and writes to the ignored working folder `art/audio-drafts/yusuf-in-depth/`:

- `yusuf-in-depth-<n>/en/01.txt`, `02.txt`, … for English.
- `yusuf-in-depth-<n>/hi/01.txt`, `02.txt`, … for Roman Hinglish.
- `manifest.json` with the source file, voice, final output path and audio status for every language.

The default passage limit is **1,200 characters**. For a service that rejects longer requests, use a smaller limit:

```bash
node scripts/prepare-yusuf-audio.mjs --max 900
```

The script splits only at paragraph boundaries and verifies that joining the passages recreates the saved narration exactly. It does not call a speech service, does not contain credentials and does not alter the scripts.

## Voices and destinations

| Language | Voice | Final file |
|---|---|---|
| English | `voice-12` | `public/audio/longer/en/yusuf-in-depth-<n>.mp3` |
| Roman Hinglish | `voice-13` | `public/audio/longer/hi/yusuf-in-depth-<n>.mp3` |

Both are masculine narration voices. Generate the numbered text files in order, save the MP3s beside them, and join the passages in that same order into the final file. Check that the finished file decodes and that its duration is reasonable before committing it.

When a new recording is added, update its `audio` path and `duration` in `longerVersions` (`src/data/stories.ts`), then run `npm run build:audio`. The normal `npm run dev` and `npm run build` commands also refresh the manifest automatically. This is what makes the recording available to the shared player.

Keep long-form recordings under `public/audio/longer/`. `scripts/build-audio.mjs` lists them in `public/audio/manifest.json` with explicit paths, so the shared player can use them. They stay out of the ordinary season shelf, counts, shuffle and normal autoplay sequence; long-form autoplay advances only to the next in-depth chapter.

## When a passage is declined

A hosted speech service may apply its own content filter. Treat that as a speech-generation issue, not an application build failure. First try a smaller passage limit. If one passage is still declined, isolate the sentence, make the smallest meaning-preserving rephrase, update the Markdown script, and regenerate from the updated script so the saved text and narration stay aligned. Do not remove the theological meaning or add details to work around a filter.

## Current recordings

| Chapter | English | Roman Hinglish |
|---|---|---|
| 1. The Best of Stories | 5:27 | 6:03 |
| 2. The Brothers’ Plot | 4:24 | 4:31 |
| 3. The Well | 3:57 | Pending |

Chapter 3’s first Roman Hinglish pass was partly declined by the speech service. The script is complete and saved; its audio can be resumed at any time with the preparation command above.
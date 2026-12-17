# Iblīs · The First Refusal

**Edition:** Six English-first chapters with 29 scenes, following Yūsuf’s five / five / five / five / four / five scene structure. In the app, open **Categories → Iblīs & the unseen**. English narration was generated with the John Doe synthetic voice on the ElevenLabs Free plan. Narration by [elevenlabs.io](https://elevenlabs.io/). Hinglish is not available for this edition.

- **Script:** `src/data/iblis-narration.json`; preserve scene order when producing clips.
- **App data:** `src/data/iblis.ts` normalizes citations, applying separate Qur’an, ṣaḥīḥ, and tafsīr labels.
- **Chapters and player:** the same shared illustrated chapter cards and full player as Yūsuf, with one English narration clip per scene. The player moves to the next scene when a clip finishes and preserves source links and revealable Arabic verse text. Iblīs stays separate from the Prophets autoplay queue.

## Chapter order

1. The Refusal
2. Until the Appointed Time
3. The Whisper
4. The Way Back
5. What the Promise Was Worth
6. The Refuge

The final two chapters turn from the events around Ādam to guidance and accountability. They do not extend the story into an invented chronology.

## Editorial boundary

Narration paraphrases the Qur’an and the two cited reports in [Ṣaḥīḥ Muslim 2996](https://sunnah.com/muslim:2996) and [Ṣaḥīḥ Muslim 2610a](https://sunnah.com/muslim:2610a). Where used, [Ibn Kathīr on 18:50](https://quran.com/18/50/tafsirs/en-tafisr-ibn-kathir) and [20:122](https://quran.com/20/122/tafsirs/en-tafisr-ibn-kathir) are identified expressly as commentary. The separate “What we left out” notes are editorial context and are not part of the voice script. The player reuses non-figurative artwork from the existing Qasas library.

The Uthmani Arabic is from Risan Bagja Pradana’s [`quran-json` v3.1.2](https://github.com/risan/quran-json), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Additional entries live in `src/data/iblis-verses.json`; ranges assemble unchanged verses. Keep Arabic verse text display-only, distinct from the English narration.

## Recordings and timing

The 29 ElevenLabs Free-plan voice clips are distributed here for noncommercial use only. Their inclusion in the repository, APK, or bundle is not an unrestricted audio license and does not grant permission for commercial use. Keep the elevenlabs.io credit in both the app’s content titles and the public release titles when distributing the clips.

Old preview takes do not match this edition. They were removed from public assets and preserved with the local drafts in `art/audio-drafts/iblis/previous-edition/` (the previous repository revision also retains them). Do not reuse their timings or filenames for mismatched text. The replacement MP3s are in `public/audio/en/`, numbered by chapter and zero-based scene index. `npm run build:audio` measures the real clip lengths and rejects missing or invalid replacement takes; `npm run check` validates the complete scene mapping.

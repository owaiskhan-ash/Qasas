# Iblīs · The First Refusal

**Edition:** Twelve English-only chapters, each with three narrated scenes (three to four minutes per chapter), available under **Categories → Iblīs & the unseen**. The narration is AI-generated in the voice selected for this edition. It is distinct from the previous ElevenLabs recordings.

- **Script:** `src/data/iblis-narration.json`; the readable draft and scene-by-scene links are in `docs/iblis-expanded-draft.md`.
- **App data:** `src/data/iblis.ts` labels Qur’an and ṣaḥīḥ hadith citations separately and routes this collection through the shared player without adding it to the Prophets autoplay queue.
- **Audio:** `public/audio/en/iblis-v3-<chapter>-<scene>.mp3`, one clip per scene with zero-based scene numbers. Versioned IDs and filenames prevent old progress and cached clips from being mistaken for the new narration. `npm run build:audio` measures all clips and rejects missing or invalid Iblīs recordings.
- **Dialogue and echo:** Straight double quotes in the script mark spoken passages for the player's existing hall treatment. The English wording is a paraphrase of the cited source, not a verbatim published translation. Quote timings are estimated and adjusted against audio silences, so alignment is not word-exact.

## Editorial boundary

The story draws on Qur’anic passages and reports in Ṣaḥīḥ al-Bukhārī and Ṣaḥīḥ Muslim, cited per scene. The script does not invent dialogue or assert an unseen chronology. Narrative bridges are commentary, not revealed speech. The different scriptural passages are arranged thematically. The draft awaits religious and editorial review before any claim of scholarly verification.

The Arabic verse data is drawn from Risan Bagja Pradana’s [`quran-json` v3.1.2](https://github.com/risan/quran-json), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Previous edition

The original six-chapter edition used 29 John Doe clips generated on the ElevenLabs Free plan and credited [elevenlabs.io](https://elevenlabs.io/). Those original recordings were noncommercial only. The subsequent twelve-chapter short edition used separate AI narration and has also been superseded. They are no longer included in the app's current public audio; their prior repository revisions retain their original credit and restrictions. Do not reuse old audio with the new script.

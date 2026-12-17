# Iblīs · Qur’an-only script draft

**Status:** 24-chapter English script draft. Visible in the app under **Categories → Iblis & the unseen** for review. The user selected an English narration voice; the first 10 scenes (chapters I–II) have audio previews in the script preview, with source drafts at `art/audio-drafts/iblis/en/`. The remaining 110 scene recordings and final symbolic artwork are pending, so the story is still not available in the main player.

**Script:** `src/data/iblis.ts`
**Arabic verse text:** `src/data/iblis-verses.json`, resolved with `verseText()` in `src/data/verses.ts`
**App preview:** `src/screens/Categories.tsx`

## Editorial boundary

This draft uses Qur’anic citations only. Every scene carries Qur’an references; selected scenes show Uthmani Arabic and a short English rendering. The English narration is conversational paraphrase, not presented as a verbatim published translation. No later biography, folklore, or unsupported unseen detail is narrated as fact. Each chapter’s `leftOut` notes name details the source does not establish.

The displayed Uthmani Arabic comes from Risan Bagja Pradana’s [`quran-json` v3.1.2](https://github.com/risan/quran-json), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The story reuses verses already in the app’s tables and `src/data/iblis-verses.json` adds only the additional strings needed by this draft. At authoring time, all 33 displayed Arabic cards were compared against the upstream chapter data with no mismatches. For ranges, the app joins unchanged per-verse strings with spaces. `npm run check` also verifies local citation resolution and Arabic-text alignment.

The short English lines beside Arabic are original provisional renderings for editorial review—not text copied from or attributed to a published English translation. The preview labels them as approximate draft meanings. They require a separate translation/editor review before release; the English narration is also a paraphrase, not a verbatim published translation.

## Chapter batches

| Batch | Chapters | Focus |
|---|---:|---|
| I · What revelation says | 1–5 | Source limits, the unseen, jinn and fire, Adam’s creation, and knowledge |
| II · The refusal | 6–10 | The command, Iblīs’s refusal and argument, judgment, and his identity as jinn |
| III · The vow and its limit | 11–14 | Respite, the vow to mislead, the directions named in the verse, and God’s stated limit on Iblīs’s authority |
| IV · Adam, the whisper, and repentance | 15–20 | The Garden, the unnamed tree, the whisper and oath, the choice, repentance, and the descent |
| V · The warning for us | 21–24 | Satan’s steps and promises, seeking refuge, and the final separation of caller and followers |

Chapters 1–10 set the source boundaries and follow the Qur’anic account around creation and refusal. Chapters 11–20 cover respite, the vow, Adam and his spouse, the Garden, repentance, and the descent. Chapters 21–24 shift to Qur’anic guidance for listeners; they are thematic, not additional chronological episodes in Iblīs’s biography.

## Guardrails

- The Qur’an says Iblīs was **of the jinn** (18:50). The script does not call him a fallen angel or claim all jinn share his choice.
- It does not name the forbidden tree or fruit, depict a serpent, or invent dialogue beyond what the Qur’an records.
- It does not assign Iblīs a physical appearance, a pre-refusal biography, or a geography for the unseen.
- Qur’anic ranges remain ranges in citations. Arabic range text is assembled from the exact local Uthmani verse strings.
- The story stays staged as `status: 'soon'`. Only the first 10 English clips have controls in this script preview; they are excluded from the build manifest and main player. Full playback waits for all narration and symbolic artwork.

## Review and production sequence

1. Review the 24-chapter script in the app preview and correct any wording or source boundary.
2. Complete: the English narration voice has been selected from the auditions.
3. Finish the remaining 110 English scene clips; the first 10 (chapters I–II) are previewable in the category and preserved as drafts in `art/audio-drafts/iblis/en/`. Then run the timing builder and audio checks.
4. Commission symbolic scene artwork that does not depict Iblīs or other unseen beings.
5. Only then make the collection playable. Hinglish narration is a separate later pass.

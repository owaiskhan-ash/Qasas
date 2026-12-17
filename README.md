# Qasas

Stories of the prophets, told slowly: a cinematic audio reader for Android.

**[Download the APK](https://github.com/owaiskhan-ash/Qasas/releases/latest)** · open it on an Android phone and allow installs from your browser when prompted.

---

## What's in it

Three seasons, eighteen narrated nights, in English and conversational Roman Hinglish. **Yūsuf**, the Qur'an's own *aḥsan al-qaṣaṣ* or "the best of stories"; **Hūd**, from the call at al-Aḥqāf to the wind and the rescue; and **Maryam**, pledged before her birth, spoken to in solitude, and vindicated from a cradle.

Yusuf, six nights:

| Night | Title | Scenes |
|---|---|---|
| 1 | The Dream | 5 |
| 2 | The Well | 5 |
| 3 | The Long Years | 5 |
| 4 | The Cup | 5 |
| 5 | What It Cost | 4 |
| 6 | The Best of Stories | 5 |

**29 scenes in Yūsuf (8 min EN · 9 min UR) · 89 scenes across all 3 seasons (28 min EN · 29 min UR).**

Screens: **Home · Categories · Story · Player · Mini-player · Kept · Search · Settings**

**Iblīs · The First Refusal** is a separate English-only collection with 29 scenes across six chapters. The John Doe narration was generated on the ElevenLabs Free plan and is credited to [elevenlabs.io](https://elevenlabs.io/). These recordings are for noncommercial use only; their inclusion in the repository and APK does not grant an unrestricted audio license or permission for commercial use. See [Iblīs sources and recording notes](docs/iblis-sources.md).

## The idea: images that follow the voice

Most "audio with pictures" apps estimate when a picture should change. Qasas doesn't estimate: **each scene is its own audio clip**, played in sequence. The image changes at the exact sample where its clip ends.

```
scene 1 -> clip 1 ends -> scene 2 -> clip 2 ends -> scene 3
```

Because the text and the narration come from the same source, sync can't drift. If the audio is regenerated at a different length, the sync is still correct: there are no timestamps to update.

Real durations are read from the MP3s with `music-metadata` at build time and written to `audio/manifest.json`. The player uses those same durations to light the sentence currently being spoken.

## Listening

- **Sleep timer** · 5, 10, 20 or 30 minutes, or end of night. The last 20 seconds fade out rather than cut, and the countdown shows as a cooling ring around the play button.
- **Skip back 15 / forward 30** · crosses scene boundaries.
- **Reading speed** · 0.75x to 1.15x, applied to the live clip and everything after it.
- **Resume** · a night picks up at the scene you stopped on, and Home names that scene.
- **Season shelf & arc** · every ready season on Home with a single arc bar across all nights.
- **Autoplay** · the next night follows automatically, unless a timer is set to end the night.
- **Settings** · language, speed, script size, follow the voice, crossfade, autoplay, sleep fade,
  haptics, the timer itself, and controls to clear progress or kept verses. Every switch changes
  behaviour; nothing on that page is decoration.

## The script

- The **sentence being spoken is lit** as the voice reaches it, estimated from the playhead against real per scene durations.
- **Three script sizes**, because Nastaliq at a small size is genuinely hard to read.
- Every Qur'anic citation has a **Reveal the verse** control showing the Uthmanic text.
- Any revealed verse can be **kept**, and Kept collects them alongside your unfinished nights.

## Sourcing

Nothing is invented. Every chapter is built from the hierarchy in `docs/source-reference.png`:

1. **Qur'an**: primary; verses quoted in context
2. **Ṣaḥīḥ al-Bukhārī / Muslim**: additional detail
3. **Tafsīr Ibn Kathīr**: narrative continuity
4. **Qisas al-Anbiyāʾ**: chronology scaffolding only, never the sole source

Where a common detail comes *only* from tier 4, it is not narrated. It goes into that chapter's **"What we left out"** card, with the reason. That card is part of the product, not a disclaimer.

The Arabic text is extracted from the `quran-json` Uthmani dataset rather than typed by hand, and `npm run check` verifies that every citation in the season resolves.

## Screen-locked playback

Android suspends the WebView when the screen turns off, which would cut a story
off mid-sentence. The app hands control to the platform's MediaSession via
`capacitor-music-controls-plugin`, so playback continues in a foreground media
notification with **play / pause / next / previous** on both the notification and
the lock screen. `src/lib/mediaSession.ts` is the only place that touches native
code, and it no-ops on the web.

## Stack

- **React 19 + Vite** web app: the same code runs in the browser and in the APK
- **Capacitor 8** wraps it as a native Android app (proper hardware back, haptics, and a real MediaSession so playback survives a locked screen)
- **GitHub Actions** builds the signed debug APK on every push (`android/` is committed, so CI needs no SDK setup step beyond the standard runner image)

```
src/
  data/stories.ts        content + scene definitions
  data/verses.ts         Uthmani text for every cited verse
  lib/audioEngine.ts     single shared engine, scene-by-scene playback
  lib/usePlayer.ts       React binding, resume, sleep timer
  lib/sleep.ts           sleep timer state and the fade curve
  lib/prefs.ts           reading speed and script size
  lib/kept.ts            kept verses
  components/Player.tsx  full-screen player
  components/MiniPlayer.tsx
  screens/Home.tsx       home: the shelf, resume, arc progress, verse of the day
  screens/Library.tsx    themes and a season's own page
  screens/Search.tsx     search across every season
  screens/Settings.tsx   preferences, data controls, about
scripts/
  build-audio.mjs        MP3 durations -> manifest.json
  check-logic.ts         pure logic checks (verses, narration, search, fade, motion)
  prepare-assets.mjs     image optimisation + launcher icons
  crop-icon.mjs          icon crop/masking
```

## Local development

```bash
npm install
npm run dev            # http://localhost:5173
npm run check          # logic checks
npm run build          # -> dist/
npm run sync:android   # build + copy into the Android project
```

Building the APK locally needs a JDK 21 and the Android SDK; otherwise push and let the
workflow do it. **Note:** `npx cap sync android` must run before a native build, because
`dist/` is gitignored.

## Roadmap

- [x] Six nights of Yūsuf, English and Roman Hinglish
- [x] Seven nights of Ādam, six nights of Nūḥ, seven nights of Maryam
- [x] Background audio + lock-screen controls
- [x] Sleep timer, skip, speed, resume, search, kept verses
- [ ] Human Qur’anic recitation audio alongside the narration
- [ ] Mūsā · Ibrāhīm · ʿĪsā seasons
- [ ] Ambient bed per season (wind, water, fire)

## Credits

Illustrations generated for this project in a consistent chiaroscuro style.
Story narration is synthesised in English and Roman Hinglish; **Qur'anic quotations are always displayed in Uthmani script**, never synthesised.

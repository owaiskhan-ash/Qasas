# Qasas

Stories of the prophets, told slowly — a cute 2D audio reader for Android.

**[⬇ Download the APK](https://github.com/owaiskhan-ash/Qasas/releases/latest)** · open it on an Android phone and allow installs from your browser when prompted.

---

## What's in it

Three illustrated, narrated nights of **Yūsuf** — the Qur'an's own *aḥsan al-qaṣaṣ*, "the best of stories":

| Night | Title | Scenes |
|---|---|---|
| 1 | The Dream | 5 |
| 2 | The Well | 5 |
| 3 | The Shirt, Again | 5 |
| 4 | The Cup | 4 |
| 5 | The Dream Comes True | 3 |

**22 scenes · ~5.5 minutes of narration · 15 illustrations.**

Screens: **Home · Categories · Story · Player · Mini-player · Saved · Search**

## The idea: images that follow the voice

Most "audio with pictures" apps estimate when a picture should change. Qasas doesn't estimate — **each scene is its own audio clip**, played in sequence. The image changes at the exact sample where its clip ends.

```
scene 1 ─▶ clip 1 ends ─▶ scene 2 ─▶ clip 2 ends ─▶ scene 3
```

Because the text and the narration come from the same source, sync can't drift. If the audio is regenerated at a different length, the sync is still correct — there are no timestamps to update.

Real durations are read from the MP3s with `music-metadata` at build time and written to `audio/manifest.json`.

## Sourcing

Nothing is invented. Every chapter is built from the hierarchy in `docs/source-reference.png`:

1. **Qur'an** — primary; verses quoted in context
2. **Ṣaḥīḥ al-Bukhārī / Muslim** — additional detail
3. **Tafsīr Ibn Kathīr** — narrative continuity
4. **Qisas al-Anbiyāʾ** — chronology scaffolding only, never the sole source

Where a common detail comes *only* from tier 4, it is not narrated. It goes into that chapter's **"What we left out"** card, with the reason. That card is part of the product, not a disclaimer.

## Screen-locked playback

Android suspends the WebView when the screen turns off, which would cut a story
off mid-sentence. The app hands control to the platform's MediaSession via
`capacitor-music-controls-plugin`, so playback continues in a foreground media
notification with **play / pause / next / previous** on both the notification and
the lock screen. `src/lib/mediaSession.ts` is the only place that touches native
code, and it no-ops on the web.

## Stack

- **React 19 + Vite** web app — the same code runs in the browser and in the APK
- **Capacitor 8** wraps it as a native Android app (proper hardware back, and a real
  MediaSession so playback survives a locked screen)
- **GitHub Actions** builds the signed debug APK on every push (`android/` is committed, so CI needs no SDK setup step beyond the standard runner image)

```
src/
  data/stories.ts        content + scene definitions
  lib/audioEngine.ts     single shared engine, scene-by-scene playback
  lib/usePlayer.ts       React binding + progress persistence
  components/Player.tsx  full-screen player (hero image, transcript, scrubber)
  components/MiniPlayer.tsx
  screens/Home.tsx       Home + Categories + StoryDetail
scripts/
  build-audio.mjs        MP3 durations → manifest.json
  prepare-assets.mjs     image optimisation + launcher icons
  crop-icon.mjs          icon crop/masking
```

## Local development

```bash
npm install
npm run dev            # http://localhost:5173
npm run build          # → dist/
npm run sync:android   # build + copy into the Android project
```

Building the APK locally needs a JDK 21 and the Android SDK; otherwise push and let the
workflow do it. **Note:** `npx cap sync android` must run before a native build, because
`dist/` is gitignored.

## Roadmap

- [x] All five nights of Yūsuf
- [x] Background audio + lock-screen controls (`capacitor-music-controls-plugin`)
- [ ] Two remaining Narration clips (Night 3, scenes 3 & 5)
- [ ] Nūḥ · Mūsā · Maryam seasons
- [ ] Urdu narration from the same performance (voice is locked per season)
- [ ] Ambient bed per season (wind, water, fire)

## Credits

Illustrations generated for this project in a consistent storybook style. Narration
synthesised; **Qur'anic recitation is always a human reciter**, never synthesised.

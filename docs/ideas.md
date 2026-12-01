# Qasas — Ideas for the app

> **Qasas** (قَصَص) — "narratives." The Qur'an calls Surah Yusuf *aḥsan al-qaṣaṣ*, "the best of stories."
> Ideas only — no build plan. Each numbered idea can be taken alone.

---

## The problem to solve

Every Islamic prophet-story app looks the same: **a grid of 25 cards → tap → podcast player → progress bar.** It's a library. It's generic because it treats sacred narrative as catalogue content, and because it has nothing to say visually.

So the question isn't *"what features?"* It's: **what should this feel like that nothing else does?**

---

## The one idea everything else hangs on

### 1. Design around absence — you never show the prophet

No faces. No figures. No illustrations. No AI character art. In most apps that's a hole. Made deliberate, it's the whole identity:

> **You never see the prophet. You see the object they held, the light they stood in, the ground they walked. The absence *is* the aesthetic.**

This one rule instantly kills every generic option (stock arabesque, cartoon prophets, AI hero images) and forces a look nobody in this category uses: **macro objects, one lamp, deep black, calligraphy, grain.**

It's also the only respectful answer. Everything below grows out of it.

---

## Four concept directions

Pick one as the spine. They're not exclusive, but don't build all four.

### A. The Thread — the home screen is a lineage, not a list

The home screen is a **woven family tree** in gold thread on deep indigo, in the visual grammar of an illuminated manuscript. Ibrahim branches to Ishaq and Ismail. Ishaq to Yaqub. Yaqub to Yusuf. You drag along a thread and the life unspools beneath your finger.

- **Why it's memorable:** nobody in this category has a spatial home screen. It teaches the real structure of prophetic history — genealogical, not alphabetical — for free.
- **Hero moment:** unlocking a story draws its thread in gold across the dark, ~1.8s, ease-out. That's the signature animation.
- **Shape on a phone:** not a full tree — a single vertical thread you scroll, with branches as tappable forks. One axis, thumb-reachable.

### B. The Object — you enter a story through a thing

Every story opens on **one physical object**, lit like a museum vitrine at midnight.

> Yusuf: a torn shirt · Musa: a length of dead wood · Nuh: one water-stained ark timber · Yunus: a pale rib of bone · Maryam: a dried palm frond, still green at the stem.

The episode doesn't start with a title card. It starts with a voice, very close, describing the object in macro — texture, weight, temperature — for forty seconds. *Then* the story begins.

- **Hero moment:** the object is drag-rotatable. Turning the shirt reveals the stain, and the narration responds to the gesture. The gesture and the story become the same event.
- **Why it lands:** it's the only way to *show* a prophet's story without showing the prophet. Every screen is one lit object in black — unbelievably screenshot-able.

**Visual reference** (generated as a mood test — single lamp, black void, no figures): `docs/visual/object-shirt.jpg`, `object-rope.jpg`, `object-door.jpg`, `object-cup.jpg`

### C. The Sanad — make provenance the product

Everyone else competes on production. Compete on **trust**. Turn the source hierarchy (Qur'an → Sahihayn → Tafsir Ibn Kathir → Qisas al-Anbiya) from a data pipeline into a visible feature.

Long-press any sentence in an episode and it lifts off the page:

```
  "They cast him into the depths of the well."
  ─────────────────────────────────────────────
  QUR'ĀN 12:10                  ● PRIMARY
  TAFSĪR  Ibn Kathīr, vol. 2     ● COMMENTARY
  ─────────────────────────────────────────────
  Left out: the well's location, the brothers'
  names, the colour of the shirt.
  Reason: isrāʾīliyyāt / weak isnād.
```

- **The killer detail:** that last block — **what was deliberately left out, and why.** No app does this. It's the thing a serious listener trusts instantly.
- **Hero moment:** a story-level *"What we left out"* page, written as an editor's note, not a disclaimer. It says: *we could have made this more dramatic. We didn't, because it isn't in the sources.*
- **Warning:** this can't be bolted on later — it has to be in the content model from day one.

### D. The Season — stop shipping 25 stories, ship one arc like a film

The library framing is what makes these apps feel cheap. Do the opposite: **one prophet, one season, seven nights.**

*Yūsuf*, seven nights, ~14 minutes each — with a bookend that's almost too perfect:

| Night | Title | Object | The turn |
|---|---|---|---|
| 01 | The Dream | a boy's cloak, folded | eleven stars bow |
| 02 | The Well | a frayed rope | the shirt comes back with false blood |
| 03 | The Door | a brass latch | the shirt torn *from behind* |
| 04 | The Prison | a clay cup, cracked | two dreams, one interpretation |
| 05 | The Cup | a silver measure | the trap that isn't cruelty |
| 06 | The Throne | a signet ring | "I am Yusuf" |
| 07 | The Shirt Again | the same shirt, forty years older | the father's sight returns |

- **Why Yusuf:** the Qur'an's own "best of stories" — a complete narrative with betrayal, rise and recognition. It proves the format.
- **Why it works commercially and creatively:** seven nights is an *event*. Twenty-five cards is a backlog nobody finishes.

**Recommendation:** **A as the shell, B as the entry, C as the spine, D as the first release.**

---

## Using generated audio + images without becoming generic

### First, the trap

**"We generate the audio and images" is not a differentiator — it's table stakes.** In twelve months every app in this category will generate the same things. If generation *is* the idea, the idea is already dead.

What's ownable is the **rule set**: what you refuse to generate, and what the generation is *for*. Generated media should do structural work — carry progress, carry memory, carry meaning — not decorate.

### Four rules that keep it from looking like AI slop

1. **Never generate a prophet — generate the world.** Land, weather, objects, textiles, water, skies, architecture, topography. Absence is the art direction. This is the single rule that saves you from the category's worst failure mode.
2. **Never generate Qur'anic recitation.** Real reciters only. And *use the seam*: the moment generation stops is the moment that matters. Generated ambience → a human voice reciting → generated narration again. The switch itself tells the listener *pay attention, this is different*. A limitation becomes a structural signal.
3. **One house style, forever.** One palette, one grade, one grain, one lens. If a frame could come from three different apps, it's wrong. The test: cover the logo — can someone still say "that's Qasas"?
4. **Withhold.** Default to black. Images are *earned*, never ambient. The tradition is oral; the app should be too. A screen that stays dark for four minutes is more confident than one that never does.

### Seven ideas that only work because you can generate

**1. Progress is the night, not a bar.** ⭐
The screen is one generated landscape — and it's the *same place, at four times*. Dusk. Night. Deep night. Dawn. As the episode plays, the plates cross-fade. The story is 14 minutes long and the listener watches a night pass. You never scrub a timeline; you *move through the dark*. Ending an episode on dawn is an emotional event you cannot fake with a progress bar.

**2. The place you travel, not the list you scroll.** ⭐
Yusuf's arc as **one continuous scroll** across a generated landscape: Canaan → the well → the caravan road → Egypt → the prison → the river → the palace. Hand-drawn map texture, no borders, no icons. You advance by *moving forward through terrain*. Navigation and narrative become the same gesture. Nobody in this category has a spatial home screen.

**3. Visual rhymes — the same frame, forty years apart.** ⭐
Generate in **pairs**: the shirt new / the shirt grey and thin. The well full of water / the well dry. A boy at a doorway / a man at the same doorway. Show them as a slow dissolve across a night. Two images, one second of screen time each — and the whole theme of the story lands without a word of narration. This is the cheapest, most devastating trick available to you.

**4. The object turntable.** Generate 8–12 angles of one object via image-to-image, then scrub with a finger. Turning the shirt reveals the tear; the narration responds to the angle. The gesture *is* the storytelling. This is the one interaction that makes people hand the phone to a friend.

**5. One voice, two languages, same night.** 
Lock a narrator voice as a brand asset, then produce every season in **English and Urdu from the same performance** — matched cadence, matched warmth, matched pacing. Generation makes this near-free; recording it twice would be prohibitive. In your market that's not a nice-to-have, it's the wedge — and almost nobody does it with this level of craft.

**6. A sonic signature per prophet.**
A 60-second ambient "portrait" — wind and stone for Musa, water and rope-creak for Yusuf, timber and rain for Nuh. It becomes the season's sonic logo, the transition sting, and the notification sound. Seven portraits = an instantly recognisable audio brand, built entirely from ambience. No music required.

**7. The Sanad as a physical artifact.**
Don't render citations in a tooltip. Render them as a **generated manuscript page** — foxed paper, iron-gall ink, a hand-ruled margin, mono type for the reference line, an editor's red mark in the margin reading *"left out: the well's location."* Provenance as an object you can almost touch. It's the most shareable screen in the app, and it isn't audio at all.

### Two more that cost almost nothing

- **The sky is real.** Five generated sky plates keyed to the listener's actual local time — Fajr pale, Dhuhr bleached, Maghrib ember, Isha deep indigo, pre-dawn blue-black. The app's background is always *tonight's* sky. Open it at 2am and it knows.
- **The night card.** Every episode exports a 20-second vertical card: one generated still, one line of Arabic, the recitation, the app name ghosted at 12% opacity. It's your only growth loop, and it looks like a film still, not an ad.

### Practical guardrails

- Generate at **16:9 and 9:16** from the same composition, so the same frame works in-app and as a card.
- Keep **one grade/LUT** across all seasons. New content should feel like new *nights*, not new *designs*.
- Store the prompt + seed for every approved frame. A "house style" is a file, not a memory.
- Never mix photographic macro with painterly illustration. Pick macro-photography for objects, and engraved/topographic for places. Two languages, clearly separated.

---

## Signature moments (build four, not twenty)

Small, cheap, unforgettable. These are the ideas people will describe to a friend.

1. **The thread unspools** — unlocking a story draws its lineage in gold across black. Haptic thump at the end.
2. **The object entry** — 40 seconds of macro description before the title appears. No logo, no intro sting. You're already inside.
3. **Verse cards that breathe** — when a verse arrives, narration *stops*. Screen fades to near-black over 900ms. Arabic appears alone, one line, slow reveal. Recitation plays. Ambience ducks. Then the translation fades in beneath, cream, 60% opacity. Nothing is tappable. This is the app's chapel — protect it.
4. **The silence budget** — a minimum of ~8 seconds of near-silence per episode. Real silence, not faded audio. Every competitor is terrified of dead air; use it as the loudest tool you have.
5. **Resume as a place, not a timestamp** — not "resume at 6:42" but *"You stopped while he was still in the well."* A 5-second whispered recap, then straight back in.
6. **Sleep = The Ember** — screen fades to one glowing ember that breathes. Episode ends with a short duʿāʾ, then silence, then nothing. **No autoplay into the next night. Ever.**
7. **One ritual, not a streak** — no XP, no badges, no fire emoji. A single **Night Lamp**: at Maghrib, one ayah from tonight's story, twenty seconds of recitation, one line to sit with. One tap to close.
8. **The ambience mixer** — three hand-lit toggles: Wind · Water · Fire. Off by default. On, and the listener tunes the room. ASMR, done with dignity.
9. **The object as a chapter marker** — instead of a timeline, a row of small objects. You see how far you've come by *what's behind you*.
10. **A printed feel** — grain, vignette, letterspaced mono for citations. It should look like something set in type, not rendered by a browser.

---

## Content ideas

- **Verses chosen first, prose written around them.** Never write narration and sprinkle verses in. That inversion is what keeps the Qur'an the spine instead of the garnish — three verses per night, each one given full silence.
- **The narrator is a witness, not an actor.** He never performs a prophet or voices a companion in character. Low, unhurried, ~130 wpm (podcasts run 160+).
- **No instrumental music. At all.** Only voice + recorded ambience: wind over sand, water in a well, cloth, wood, a real door two metres away. This is both the identity and a deliberate accommodation — many listeners won't accept instrumental music here. Refusing it makes the app *more* immersive, not less, and you never have to argue about where the line is.
- **Qur'anic recitation is always a real human reciter** — never synthesized. One reciter per season, for identity.
- **Field recordings over score.** Nothing should sound "cinematic." A door should sound like a door.
- **Test on a phone speaker, then headphones.** Most people will hear Night 03 on a Mumbai local at 7am.

---

## Look & feel

- **Palette:** ink `#070B16` · indigo `#101A33` · lamp gold `#D8B26A` · paper cream `#F2E8D5` · verdigris `#3E7C6B` (provenance only, never decoration) · ember `#E0703A` (sleep only).
- **Type:** KFGQPC Uthmanic Hafs or Amiri for Arabic — never a UI font. A literary serif for display (Instrument Serif, Fraunces). Newsreader for narration. JetBrains Mono, small caps, wide tracking for citations — it makes provenance feel *engineered*.
- **Motion:** 600–1200ms, ease-out. No bounces, no springs, no confetti. Everything fades; nothing slides in from the right.
- **The lamp breathes** at ±6% opacity over 7 seconds. Perpetual, almost subliminal.
- **Never show:** faces, figures, prophet depictions, cartoons, stock arabesque tiles, 3D mosque icons, emoji.

---

## The name

**Qasas** is already right — it's the Qur'an's own word, it's short, ownable, and it means exactly what the app does.

- Taglines: *Stories, told slowly.* · *Enter the night.* · *The best of stories, one night at a time.*
- Episodes are **`Night 02 — The Well`**, never `Episode 2: Yusuf and the Well`.
- Voice is plain and human. Empty state: *"Nothing yet. The thread is still being spun."* Error: *"The lamp went out."*
- Never say: content, users, engagement, binge, drop.

---

## What makes it hard to copy (in order)

1. **The refusal to depict** → an aesthetic competitors can't casually imitate
2. **The provenance layer** → needs real editorial work; nobody will do it
3. **The season format** → a body of work, not a catalogue
4. **No music + the silence budget** → recognisable on a blind listen
5. **The thread** → the only navigation idea that scales past 25 entries

---

## Two questions worth answering before anything else

1. **Voice** — record a human narrator for Night 02, or use a strong synthesized voice to prototype the format fast? (Qur'an and hadith stay human either way.)
2. **Language** — English first, or bilingual English/Urdu from day one? Given the audience, Urdu may be the wedge rather than the afterthought.

---

*Source hierarchy per the attached reference: Qur'ān → Ṣaḥīḥ al-Bukhārī & Muslim → Tafsīr Ibn Kathīr → Qisas al-Anbiyāʾ (chronology only — not every narration in it is authentic).*

# The website

One static site, one hand-written page and three generators. It lives in
`site/`, and Vercel deploys it straight from this repository.

| Generator | What it writes | Run it when |
|---|---|---|
| `scripts/build-pages.mjs` | the story pages, the story index, the night page, `sitemap.xml`, `llms.txt`, `robots.txt` | the script, the audio, or a page template changes |
| `scripts/build-site.mjs` | the nested `/privacy/` and `/terms/` copies | a policy changes |
| `scripts/build-landing-art.mjs` | the hero frames | the hero painting changes |
| `scripts/build-og-image.mjs` | `assets/landing/og-image.jpg`, the link card | the counts, the wording, or the type change |

Nothing in the generated set is typed by hand. The counts on the pages ("291
citations", "18 nights", "28 minutes") are computed from `src/data/stories.ts`
and `public/audio/manifest.json`, so a page cannot claim a number the app does
not have. `npm run check` asserts that the homepage, the sitemap and `llms.txt`
all agree with the data.

## URLs

| Page | URL | Source |
|---|---|---|
| Landing | `https://qasas.justsimpleapps.online/` | `site/index.html`, by hand |
| Stories | `https://qasas.justsimpleapps.online/stories/` | generated |
| Yusuf | `https://qasas.justsimpleapps.online/stories/yusuf/` | generated |
| Hud | `https://qasas.justsimpleapps.online/stories/hud/` | generated |
| Maryam | `https://qasas.justsimpleapps.online/stories/maryam/` | generated |
| Night mode | `https://qasas.justsimpleapps.online/night/` | generated |
| Privacy Policy | `https://qasas.justsimpleapps.online/privacy` | `site/privacy.html` |
| Terms of Use | `https://qasas.justsimpleapps.online/terms` | `site/terms.html` |

The sitemap lists the extensionless address, because `cleanUrls` is on and
`/privacy.html` would be a redirect rather than the page. The nested
`privacy/index.html` copy exists for hosts that do not rewrite extensionless
paths; both copies carry the same canonical, so they do not compete.

Put the last two in Play Console. The privacy policy is a required field; the
terms are optional, but they belong in the listing.

Both also answer at `/privacy.html` and `/terms.html` for hosts that do not
rewrite extensionless paths, and both carry a canonical, so the two addresses
do not compete in search.

## No seasons section

The landing page does not list the prophets. The section that held them was
removed outright at the product's request, along with the nav item, the hero
button, the four footer links, and the shelf that repeated the same three
seasons. `npm run check` asserts the removal: no `id="season"`, no prophet or
night cards, and no `#season` link on any page.

The page now runs: hero, the verse, the player, sourcing, two languages,
download. The app's own seasons are unchanged; only the landing page stopped
listing them.

### The hero art

The hero painting is `art/landing/hero-lamp.png`: one clay lamp on a stone
ledge in a dark desert, the only warm thing in the frame, and the only colour
on the page. Everything else in it is charcoal and ash, measured at a chroma of
under 7 out of 255. It is a true 2720x1530 canvas, so unlike the repaint it
replaced, none of the shipped frames are upscales: 1080, 1600 and 1920 are all
downsampled from more detail than they need.

`node scripts/build-landing-art.mjs` builds the ladder, one frame per screen,
in two codecs:

| Frame | Size | WebP | JPEG | Served to |
|---|---|---|---|---|
| `hero-lamp-1080` | 1080x608 | 71 KB | 73 KB | phones |
| `hero-lamp-1600` | 1600x900 | 166 KB | 183 KB | small laptops (the `src` fallback) |
| `hero-lamp-1920` | 1920x1080 | 232 KB | 262 KB | the common desktop |
| `hero-lamp-2560` | 2560x1440 | 367 KB | 450 KB | studio displays |
| `hero-lamp-3840` | 3840x2160 | 592 KB | 827 KB | 4K panels |

WebP is offered first through a `<picture>` source, with a JPEG of the same size
behind it for the browsers that cannot read it. On this painting WebP is not
merely smaller, it is closer to the original at the same weight: measured
against an unquantised decode of the same frame, WebP q70 scores 34.3 dB where
JPEG q76 scores 33.5, in 166 KB against 183. The margin widens with the frame,
to 18% at 2560, because a nearly monochrome painting has a large flat sky and
WebP spends less on it. The cards stay on JPEG: they are small, and their
frames are busy with colour in a way that costs WebP its advantage.

The hero's block is centred in the frame rather than anchored to its bottom.
The copy is a fixed height and the hero flexes with the window, so the slack has
to land somewhere; anchored low it all landed above the tag, which on a tall
window is a third of the screen of empty black sky over the headline.

The browser picks the smallest that covers its width at its pixel ratio, so a
phone never downloads the 592 KB frame and a 4K screen is never handed a 2720px
painting to stretch across 3840 pixels.

The widths are pinned: the `srcset` declares exactly 1080, 1600, 1920, 2560 and
3840, in both codecs, and the checks fail if a declared frame is missing, if a
frame on disk is undeclared, or if the WebP ever stops being the smaller of the
two.

The story cards, the citation painting and the player stills are built by the
same script from `art/landing/story-*.png` and `cite-lamp.png`. The link card is
not: it is composed and type-set by `build-og-image.mjs`.

### The one glowing thing

The painting rule is black-and-white oil with a single colour in the frame, and
the colour is fluorescent: a neon pigment that looks lit from within and throws
a faint halo onto the grey around it. It is not a sepia tint, a warm cast, or a
graded photograph. The three story cards show it: Yūsuf's well with teal water,
Maryam's palm with amber dates, and Hūd's colonnade with a gold gap between two
columns.

Hūd was the outlier. Its seven paintings shipped as sepia desert scenes, mean
chroma between 13 and 28 out of 255 across the whole frame, which reads as a
warm photograph rather than a painting with one lit object. They were repainted
and are built by `node scripts/build-hud-art.mjs` from `art/hud/raw` into
`public/assets/scenes` at 1280x714, with the story page's hook image at 1200
wide:

| Frame | Scene | The one colour |
|---|---|---|
| `cover-hud` | the plain before the ruins | amber, a low band on the horizon |
| `hud-ahqaf` | the dunes of al-Aḥqāf | burnt orange, a thread in the troughs |
| `hud-pillars` | the columns of Iram | copper, veined through the stone |
| `hud-cloud` | the cloud over the valley | electric violet, inside the cloud |
| `hud-rejection` | the settlement that refused | red, one monolith |
| `hud-wind` | the wind that scoured them | acid ochre, in the driven sand |
| `hud-after` | the rooms left empty | blue, in one dark interior |

The script measures the colour it kept, as a share of pixels above chroma 70
and the peak chroma, and warns when a frame comes back under 0.2%: a repaint
that loses its glow fails loudly rather than shipping grey. Every frame keeps
1.5% to 4.7% and a peak of 147 to 255, and the check is repeated against the
16:11 crop the player actually draws, so the glow cannot survive the file and
die in the card. The Hūd landing card is `art/landing/story-hud.png`, repainted
to the same rule and rebuilt by the landing script.

### Adam, and the limit of a colour test

Adam's twenty-four frames had a different fault. They were not warm; they were
abstract. The angels were a field of glowing white columns, the refusal was the
same columns bowing, the fire was a white rod, and two frames were a shaft of
light falling on nothing. They read as light effects where the narration is
describing places.

They are repainted as places — a cut clay bank with a palm-sized hollow pressed
out of it, two mounds side by side, an orchard at the boundary wall, broad
leaves crushed over each other on wet ground — and built by
`node scripts/build-adam-art.mjs` from `art/adam/raw` at 1280x543, which is the
size the set already shipped at.

The interesting part is what broke when the guard was ported across. The Hūd
test looks for saturated pixels: a share above chroma 70 and a peak of 120.
Adam has two white-light scenes, the stone ranks lit in their cracks and the
pale road with its watchers, and **pure white is chroma 0**. Those frames are
unmistakably luminescent and measure 0% colour, so the Hūd test would fail
correct art.

A luminance-excess metric was built to replace it — brightness against a local
blur, which is what a glow physically is. It was rejected on evidence: it scored
the old abstract frames *higher* (181, 167) than the repaint, because it measures
brightness rather than whether a frame is somewhere you could stand. A check
that prefers the thing you are replacing is worse than no check.

So Adam is guarded by the whole-frame mean chroma instead, with a ceiling of 18:

| Set | Mean chroma |
|---|---|
| the sepia Hūd frames, shipped by mistake | 24.0 |
| the Hūd repaint | 10.6 |
| Adam, repainted | 10.2 (range 3.2 to 15.9) |

That catches the failure that actually happened — a whole set drifting warm —
and it caught a real one on the way in: `adam-c1-decree` came out at 18.4, over
the line, and was desaturated rather than given an exemption.

It does not prove a frame has a glow. No cheap measurement distinguishes a lit
white road from a white light effect, and the check does not claim to; for the
white-light scenes the verification is the eye. The doc is recording the limit
rather than implying the number covers more than it does.

`adam-light.png` was never Adam's. It belonged to the Nūḥ season, referenced
five times inside the Nūḥ chapters, and the name is what made it look like
Adam's. It has since been repainted as Nūḥ's and renamed `nuh-light.png`; the
checks now fail if the old name comes back.

### Nūḥ, and the opposite failure

Nūḥ failed in the other direction. Its eight paintings were not warm like Hūd's,
they were cold: grey-blue across the whole frame, with peaks of chroma between
25 and 92. The oven was meant to be a burning thing and measured as a dull
ember; the seams of the ark carried no light at all. A tint can be blue as
easily as sepia, and the same whole-frame mean catches both.

They are repainted and built by `node scripts/build-nuh-art.mjs` from
`art/nuh/raw` at 1280x556, which is the size the set already shipped at.

| Frame | Scene | The one colour |
|---|---|---|
| `cover-nuh` | the hull on black water | wood-amber along the seams |
| `nuh-plain` | the long plain and its stones | cold green in the markers |
| `nuh-rain` | the downpour | cyan caught in the falling water |
| `nuh-surge` | the swells | pale cyan inside the water |
| `nuh-ears` | the reeds bent by wind | magenta where the stems broke |
| `nuh-oven` | the oven | ember-red in its mouth and cracks |
| `nuh-judiyy` | the ridge in cloud | gold on the highest shoulder |
| `nuh-ark` | the flank of the hull | amber seeping from the wet seams |
| `nuh-light` | the settlement before dawn | gold from one open doorway |

Two frames are **accepted below the lit-colour floor, by eye and on the record**.
`nuh-surge` scores 1.5% at peak 107 and `nuh-plain` 0.3% at peak 203: both are
pale light rather than saturated glow, and the surge is the one place in the set
where the light is genuinely a wash over a whole swell. Tuning the saturation
until the number passed made the surge worse twice — once turning the entire
picture green-cyan — so the exception is written down in the build script rather
than hidden by moving the threshold.

### Scrolling

The landing page has no scroll effects. Measured with headless Chromium at
1440x900, five wheel notches on the committed `main` moved the page
`[0, 0, 500, 500, 1000]`: the first two notches did nothing at all. On this
branch the same input moves it `[500, 1000, 1500, 2000, 2500]`, one pixel of
page per pixel of wheel.

The cause was not one rule but the combination. Each of these is checked by
`npm run check`, so none can come back:

| Cause | Why it broke the scroll |
|---|---|
| `scroll-behavior: smooth` on `html` | Every wheel notch became an animation on the main thread, which the next notch retargeted. Animated scrolls are starved by any sustained main thread work, so the wheel appeared dead while the keyboard still worked. Removed: the page scrolls natively, with no `scroll-behavior` anywhere. |
| Four `.grain::after` overlays at `inset: -50%`, each 200% of its section, each animated forever | Two viewport-sized layers repainted four times per second per section. They now cover their own box and shift by `background-position` instead of by a transform. |
| A 1.1s transition on every `.reveal`, cleared by an `IntersectionObserver` | Every revealed block got its own compositing layer, one of them thousands of pixels tall, and re-rasterised while the page scrolled. Any block the observer could not reach stayed at opacity 0. Removed entirely: nothing is hidden until it is scrolled to. |
| An eight second zoom on the hero image | Kept a transform animating on a full-bleed layer for eight seconds at a time. |
| Hero parallax on the same layer | Moved it on every scroll frame, on top of the zoom. Removed. |
| `backdrop-filter` on the fixed nav, plus a padding change on scroll | Re-read the page behind the nav and reflowed the fixed bar on every scroll state change. |
| Hero reel and player mock timers | Swapped full-bleed frames and rewrote text for the whole life of the page, including while off screen. They now pause when their section is out of view. |
| `overflow-x: hidden` on `html` | Made the root element a scroll container. The horizontal clip now lives on `body` only. |

If scrolling ever looks wrong again, the cheapest diagnosis is to open the page
at 1440x900, and check `getComputedStyle(document.documentElement).scrollBehavior`
is `auto` and that one wheel notch moves `window.scrollY` by the same amount.

## Why a custom domain and not the vercel.app one

This Vercel account has SSO protection set to "all except custom domains" at
the account level. Every `*.vercel.app` hostname on the account therefore
returns a Vercel login page to anyone not signed in. A Play reviewer is not
signed in, so a `vercel.app` link would look like a dead policy.

`qasas.justsimpleapps.online` is public and verified. If that subdomain is
ever removed from the project, the privacy link in the store listing breaks.
Check it before every submission.

## Deploying

The project `qasas` is connected to `owaiskhan-ash/Qasas`, root directory
`site`, production branch `main`. Pushing to `main` is the deploy.

To redeploy without a commit, deploy from the Vercel dashboard. From the
connector, create a deployment against `prj_iYT1KZhK34nBVAiuYOhk0FZaHLmg`
with `target: "production"`. The first deployment of a project needs
`project_settings` as a JSON string, for example
`{"framework":null,"rootDirectory":"site","buildCommand":null,"installCommand":null,"outputDirectory":null}`.
Later deployments can pass `null`.

## Editing a policy

Edit `site/privacy.html` or `site/terms.html`, then:

```
node scripts/build-site.mjs
```

That derives `site/privacy/index.html` and `site/terms/index.html`, which is
what a host without `cleanUrls` will serve. The script asserts that a
canonical exists and fails on an em dash, so it will not write half a page.

Do not hand edit the nested copies. They are generated, and they drifted
within one manual edit the first time.

## The art

```
node scripts/build-art.mjs
```

Composites the type onto the generated art and writes:

| Output | Size | Where it goes |
|---|---|---|
| `site/assets/landing/og-image.jpg` | 1200x630 | the `og:image` on all three pages |
| `art/og-image.png` | 1200x630 | the same, lossless, for reuse |
| `art/play-feature-graphic.png` | 1024x500 | Play Console, feature graphic |

The script verifies the feature graphic is exactly 1024x500, which Play
requires, and fails if it is not. Type is set in Amiri and JetBrains Mono,
the same families the app and the site use. The source paintings are
`art/og-image-raw.png` and `art/feature-graphic-raw.png`; regenerate those
with the image tool if you want different art, then rerun the script.

Play's rules for the feature graphic, all respected here: no device frames,
no screenshots of the app interface, no "download now" or ranking claims, and
no more text than necessary.

## Play Console assets

```
node scripts/build-play-assets.mjs
```

| Output | Size | Field in Play Console | Limit |
|---|---|---|---|
| `art/play-icon-512.png` | 512x512 | App icon | 1 MB, PNG or JPEG |
| `art/play-feature-graphic.png` | 1024x500 | Feature graphic | 15 MB |
| `art/play-video-still.jpg` | 1280x720 | a still, if a video is ever made | not uploaded |

The script writes the icon and the still, verifies both required assets
against the limits Play actually enforces, and fails rather than leaving a
file that would be rejected at upload.

**The icon is a crop, not a new image.** The lamp sits in the upper right of
`art/app-icon.png`. Used whole at 512 it read as a small flame over a large
pale page, and at 48px on a home screen it was a white blob. The crop is
centred on the lamp, measured from the flame's centroid, and the edge is
vignetted onto the app's own `#07080A` so the square has no seam.

If you ever change `art/app-icon.png`, re-measure `CROP` in the script before
regenerating, or the crop will land somewhere else.

### Screenshots

Play needs 2 to 8 phone screenshots, at least 1080px on the short side, and
they must show the real app. They cannot be generated here: there is no
Android runtime in this sandbox, and a mock would be both a policy problem
and a misrepresentation of the app.

Take them off a phone running `qasas-debug.apk`, then:

```
# copy them into art/screenshots/in/
node scripts/frame-screenshots.mjs
```

That cuts each to 1080x1920 on the ink ground, with a caption bar using the
same type as the site, into `art/screenshots/out/`. Raw and framed files are
gitignored; only the script and the folders are tracked. Captions live in the
`CAPTIONS` array in the script and apply in filename order.

## House rules the site shares with the app

- **No em dashes.** Not in copy, markup, comments or JSON.
- **No invented content.** Night titles, blurbs, scenes, verse ranges and the
  English and Hinglish excerpts come from `src/data/stories.ts`. Verse text comes
  from the bundled Uthmani dataset. If a fact is not in the app, it does not
  go on the page. That is why the Night VI card no longer says "thirteen
  years": the app never states a length of exile.
- **No faces.** Scene art is places, objects and skies only.
- **No invented script in generated art.** The first feature graphic had
  pseudo-Arabic on the manuscript page and was rejected and regenerated with
  blank pages. Check every generated image for this.
- **Self hosted fonts.** Eight `.woff2` files under `site/assets/fonts/`, the
  same five families the app uses. No CDN.
- **Motion stays slow.** 1.6 to 1.8 second crossfades, a 14px rise, 12
  percent parallax. Everything is still and visible under
  `prefers-reduced-motion`, and every reveal is visible with scripting off.

## Checks before shipping a change

```
node scripts/build-site.mjs
npx --yes html-validate@9 --config .htmlvalidate.json site/index.html site/privacy.html site/terms.html site/404.html site/privacy/index.html site/terms/index.html
grep -rnP '\x{2014}|\x{2013}' site/ --include=*.html --include=*.css --include=*.js
```

The config file `.htmlvalidate.json` lives at the repository root. Every local
`href` and `src` should resolve, the fonts declared in `site.css` should all
exist on disk, and nothing should reference `qasas-reader.vercel.app`, which
does not exist.

## Search and the answer engines

`docs/seo.md` holds the research: the keyword cluster, who holds it now, and
what is winnable. This is the part that describes the shipped site.

### One page per intent

The homepage is one page and cannot rank for five different searches. Each
search now has an address:

| Address | The search it answers |
|---|---|
| `/` | what the app is |
| `/stories/` | browse the library |
| `/stories/{yusuf,hud,maryam}/` | "story of X", the long tail |
| `/night/` | calm night mode, sleep, listening in the dark |

The core search terms (`stories of the prophets`, `audio book`, `free`) live in
the homepage title, its `h1`, and its description. Story pages serve individual
prophet searches, and the night-mode page covers listening in the dark.

### The narrow block

The landing page does not list the prophets, at the product's request, and that
holds: there is no season section, no card, no art. What the product owner
allowed is one text block naming the finished stories and linking to them. It
exists because a crawler that does not run the app's JavaScript otherwise sees a
page that never says what it contains.

### Structured data

Every page carries JSON-LD, and the parts that matter:

- `Organization` and `WebSite` on the homepage, with `sameAs` to the Play
  listing and the GitHub repository, so the name resolves to one entity.
- `MobileApplication` with a `featureList`, because the features are what a
  question about the app is asking about.
- `Book` per story, with `inLanguage` en and hi, `isAccessibleForFree`, its
  chapters, and its citations.
- `FAQPage` on the story pages and `/night/`. Each question in the
  markup is also in the visible copy, and `npm run check` compares the two,
  because a FAQ that is not on the page is treated as misuse.
- `BreadcrumbList` on every page below the root.

The homepage does **not** carry a `FAQPage`. It did in the first draft, and was
removed: the questions were answered in the markup and nowhere on the page.

### robots and llms.txt

`robots.txt` names each crawler rather than leaving them to the wildcard, so
the policy is a visible diff. Answer and search engines (`OAI-SearchBot`,
`ChatGPT-User`, `PerplexityBot`, `Perplexity-User`, `Claude-SearchBot`,
`Claude-User`, `Applebot`, `Bingbot`, `Googlebot`) are allowed. Training
crawlers (`GPTBot`, `ClaudeBot`, `Google-Extended`, `CCBot`) are also allowed,
deliberately: the product is free, the material is public, and being in the
training data is distribution rather than a cost. Reversing that is a one line
change and should be a deliberate one.

`llms.txt` is a briefing for a model, not a brochure: about six hundred words,
the counts, the sources, what is free, and the exact pages to read. It is
linked from `robots.txt`.

### Two faults the page carried before this

Both were invisible in the markup and only showed up when measured:

- `.doc-wrap` set `padding`, a shorthand, which reset the rail's horizontal
  gutter. On a phone the policy and story pages ran flush to the screen edge,
  and the wide table overhung it by exactly one gutter.
- `.skip` hid the skip link with `left: -9999px`. In a right to left document
  that does not hide the link, it extends the scrollable area to the left: the
  the old right-to-left landing page measured 11439px wide. The skip link is now parked on a transform.

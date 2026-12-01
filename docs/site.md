# The website

One static site, three pages, one small generator for the copies and one for
the art. It lives in `site/`, and Vercel deploys it straight from this
repository.

## URLs

| Page | URL |
|---|---|
| Landing | `https://qasas.justsimpleapps.online/` |
| Privacy Policy | `https://qasas.justsimpleapps.online/privacy` |
| Terms of Use | `https://qasas.justsimpleapps.online/terms` |

Put the last two in Play Console. The privacy policy is a required field; the
terms are optional, but they belong in the listing.

Both also answer at `/privacy.html` and `/terms.html` for hosts that do not
rewrite extensionless paths, and both carry a canonical, so the two addresses
do not compete in search.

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
  English and Urdu excerpts come from `src/data/stories.ts`. Verse text comes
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
grep -rn "—\|–" site/ --include=*.html --include=*.css --include=*.js
```

The config file `.htmlvalidate.json` lives at the repository root. Every local
`href` and `src` should resolve, the fonts declared in `site.css` should all
exist on disk, and nothing should reference `qasas-reader.vercel.app`, which
does not exist.

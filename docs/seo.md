# SEO and AI search

What the site is trying to be found for, who is currently found for it instead,
and the argument for why the plan below works. Written before any of the changes
landed, so that the reasoning can be checked against the result later rather
than reverse-engineered from it.

This file is the research. `docs/site.md` is the description of the pages that
resulted from it.

## 1. The brief

Rank first on Google for the cluster below, and be the answer that a ChatGPT
class assistant gives when asked for the same thing.

| Seed | What the searcher actually wants |
|---|---|
| Stories of the Prophet | The material. The narrative, told properly. |
| Urdu | The material **in their own language**, read or heard. |
| Audio book | To listen rather than read. Long form, hands free. |
| Free | No subscription, no paywall, no account. Possibly no app install. |
| Calm night mode | To listen at night, in the dark, to fall asleep to. |

Five seeds is really four different people:

1. **The Urdu listener.** Searches in Urdu or in romanised Urdu. Wants
   *qasas ul anbiya* audio, and wants it to actually download.
2. **The English listener.** Searches "stories of the prophets". Wants the
   classical material in English, and cares whether it is sound.
3. **The sleeper.** Searches for something calm to fall asleep to. Not
   necessarily looking for a religious app at all.
4. **The parent.** Wants it for a child, in Urdu or English.

The mistake would be to write one page for all four. Each one wants a different
sentence on the screen at second zero.

## 2. Method, and its limits

What was done:

- Read the live site's head, markup, CSS and build config at `a4e161e` to
  establish the baseline, which is the state the plan starts from.
- Read the script itself (`src/data/stories.ts`) so that every claim in the new
  copy is a fact about the product rather than an adjective about it.
- Searched for each seed and read the pages that came back, plus their
  metadata where it was visible in the result.
- Read the current guidance on AI crawler directives and `llms.txt`.

What was **not** done, and should not be implied in a report to anyone:

- No keyword tool was available (Ahrefs, Semrush, Search Console). There are
  **no search volumes in this document**. Any difficulty rating below is my
  judgement from reading what actually ranks, and is labelled as such.
- No Search Console access, so no impressions, positions or CTR baseline
  exists yet. Section 9 is the measurement plan, not a report.
- Search results are personalised and localised. Treat the competitor set as
  "who is in this space", not as a frozen ranking.

## 3. The cluster, mapped to intent

Volume is absent by necessity. "Winnable" is the honest column: can a site of
this size, with this much content, plausibly take the position, and how soon.

### A. Urdu audio, the biggest and ugliest cluster

| Query shape | Intent | Current owner | Winnable |
|---|---|---|---|
| qasas ul anbiya audio | hear it | archive.org, ad-laden Play apps | **yes**, fast |
| قصص الانبیاء آڈیو / اردو | hear it, in Urdu script | same | **yes**, fast |
| qasas ul anbiya mp3 download | download files | archive.org | **no**. 1 to 2 GB of mp3s, and they are welcome to it |
| stories of the prophets in urdu | read/listen | blogs, YouTube | **yes** |
| qasas ul anbiya urdu pdf | read text | PDF hosts | no. Different product |
| yusuf story in urdu full | one story | YouTube, blogs | **yes** |
| nuh / adam story in urdu | one story | thin blog posts | **yes**, strong |

Read: the Urdu cluster is served by archive.org dumps and ad-stuffed apps. There
is no page that is *good* for the person who wants to listen tonight. That is
the opening.

### B. English listening

| Query shape | Intent | Current owner | Winnable |
|---|---|---|---|
| stories of the prophets | broad, the head | Ibn Kathir text sites, apps, podcasts | slow, needs authority |
| stories of the prophets audio | listen | podcasts, YouTube, audiobook stores | **yes**, medium |
| prophets stories audiobook free | free listen | paywalled stores, YouTube | **yes**, medium |
| story of prophet yusuf full | one story | long-form articles, YouTube | **yes** |
| story of prophet nuh / adam | one story | articles | **yes**, strong |
| islamic audio stories no music | a specific, picky need | scattered | **yes**, strong |

Read: the head term is contested by text sites with a decade of links. Do not
fight for it head on first. Take the long tail, which is where the actual
queries are, then arrive at the head with four story pages and some history.

### C. The sleep cluster, which nobody good is serving

| Query shape | Intent | Current owner | Winnable |
|---|---|---|---|
| islamic stories to fall asleep to | sleep | YouTube compilations | **yes**, strong |
| bedtime stories for adults islamic | sleep | thin lists | **yes**, strong |
| calm islamic audio night mode | sleep, dark screen | **Noor: Muslim Sleep Stories** | contested but winnable |
| sleep stories prophets | sleep | Noor, YouTube | contested |
| listen in the dark, screen off | the mechanism | almost nobody says it plainly | **yes** |

Read: this is the only seed where Qasas has a **product** rather than a
content advantage. The player already does the thing: scene changes on its own,
the screen can go dark, lock screen controls, sleep timer 5 to 30 minutes or end
of night, autoplay continues between nights, resumes where you stopped. Noor is
strong but it is a closed app with no web content to speak of. Nobody has a page
that answers "what can I listen to in the dark tonight" in words a crawler can
read.

### D. Free, and the trust objection

| Query shape | Intent | Current owner | Winnable |
|---|---|---|---|
| free islamic audiobooks no sign up | avoid the trap | ad-supported apps | **yes**, strong |
| qasas app free no ads | validate | Play listings | **yes** |
| authentic stories of the prophets sources | verify before trusting | scholarly sites | **yes**, with the citation system |
| stories of prophets sahih sources only | verify | forums, fatwa sites | **yes**, strong |

Read: "free" in this niche has been poisoned by ad-heavy apps, and "authentic"
is the thing every competitor claims and none of them demonstrates. Qasas has
291 graded citations across 134 scenes, a per-line citation tag in the player,
and a published set of statements it deliberately left out with the reason. That
is not a claim. That is evidence, on the page. It is the single most citable
thing the project owns, for Google and for an answer engine alike.

## 4. What is actually unique, in one list

Written as facts, because facts are what get quoted.

1. Every line of narration carries a source: Qur'an with the verse given
   exactly, Bukhari or Muslim, an explicitly graded hasan report, or a named
   classical commentary cited as commentary.
2. 291 citations across 134 scenes in four completed stories.
3. Statements that could not be sourced are listed by name with the reason they
   were left out. Most products in this space narrate them.
4. Two full narration tracks, English and Urdu, scene for scene in the same
   order, not a translation bolted on.
5. Qur'an quotations are displayed in Uthmani Arabic script and never synthesised.
6. Free, no account, no analytics, no advertising, nothing collected.
7. Twenty-six nights, each four to six scenes. A night runs one to three
   minutes and autoplay carries it into the next, so a story plays as one
   continuous piece. The four stories run 62 minutes in English and 64 in Urdu.
8. Built for listening in the dark: scene changes on its own, screen can be off, sleep timer,
   lock screen controls, resumes where you stopped.

Every one of those is checkable. Amazon does not sell a book with a citation
under each sentence. The archive.org mp3 dumps do not have any of this. This is
the moat, and the copy should be built out of it rather than around it.

## 5. Honest assessment of "rank 1"

Saying "we will rank first" for all five seeds on a site this new would be a
lie, so here is the version that is true:

- **Weeks, not months:** long tail story queries ("story of prophet yusuf"),
  Urdu story queries, the sleep and night-mode queries, and the "free, no sign
  up, sourced" objection queries. Competition here is thin blog posts,
  YouTube videos, and archive.org listings with no page copy. Four good story
  pages plus a night-mode page can take these, because there is nothing serious
  standing there.
- **Months:** "stories of the prophets audio", "islamic audiobooks".
- **The head term, "stories of the prophets", is a link problem, not a copy
  problem.** Text sites have held it for years on accumulated links. The plan
  gets us in range by owning the long tail first, publishing four real story
  URLs, and earning a handful of links from Islamic-studies sites and
  directories. No amount of title tuning substitutes for that.

Being first in an AI answer is a different and faster race than being first in
a blue link, and the plan treats it separately in section 8. On several of the
question-shaped queries below, being the cited source is achievable well before
a number one blue link is.

## 6. Information architecture

One URL per intent. Not one page carrying five keywords, which is what the site
has now.

| URL | Serves | Primary intent |
|---|---|---|
| `/` | the product, the brand, all five seeds at summary level | "what is this" |
| `/stories/` | index of what can be listened to | browse |
| `/stories/yusuf/` | Yusuf, 6 nights, 59 citations | story + long form |
| `/stories/adam/` | Adam, 7 nights, 96 citations | story |
| `/stories/nuh/` | Nuh, 6 nights, 64 citations | story |
| `/stories/maryam/` | Maryam, 7 nights, 72 citations | story |
| `/urdu/` | the Urdu surface, in Urdu | Urdu cluster |
| `/night/` | listening in the dark | calm night mode, sleep |
| `/privacy/`, `/terms/` | unchanged | |

Why `/urdu/` and `/night/` are separate rather than sections of the homepage: a
section in the middle of a long landing page competes with the landing page's own
title for the same query. A page of its own can rank for its own phrase, and
then the homepage links to it with a keyword-shaped anchor. It also lets
`/urdu/` be `<html lang="ur" dir="rtl">`, which is a real relevance signal that
a `lang` attribute on a div does not deliver.

Why `/night/` is not just a heading on the homepage: "calm night mode" is
searched by someone who does not know the product exists and will never type
"Qasas". They need a page that answers their search in their words.

Constraint honoured: the landing page keeps its sky, its verse and its player.
The one addition allowed is a single quiet text block naming the four stories,
so the content exists in the HTML rather than only inside a JavaScript bundle
that a crawler will not run.

## 7. On-page plan

Per URL: one `<h1>` containing the phrase the page is for, a title under about
60 characters that leads with the phrase rather than the brand, a description
that reads as a promise rather than a keyword list, and body copy that answers
the query in the first paragraph before anything atmospheric.

The story pages are the substance: what the story is, how many nights, what it
covers night by night, what its sources are with the count, an excerpt of the
actual narration with its citation, and a link to listen. Written as editorial
content, not as keyword padding.

Copy rules carried over from the existing site, and made permanent by
`npm run check`:

- no em dashes or en dashes anywhere in the shipped HTML
- `Qur’an` with the curly apostrophe, matching the script
- no heading level skipped on any page
- every claim about the product traceable to the code or to this document

## 8. Being quoted by an answer engine

Google and an assistant fail differently. Google rewards a page it can rank. An
assistant wants a **passage it can lift and attribute**. Same content, different
shape. Three things matter, in this order:

**1. Structured data.** It is the highest-leverage item on the list and the
current site has one `MobileApplication` node and nothing else. Adding:

- `Organization` with `sameAs` to the Play listing and the GitHub repo, so the
  brand resolves to one entity rather than to a name collision.
- `WebSite` with the site name and URL.
- `MobileApplication` as it exists, plus `featureList` and `screenshot`.
- `Book` / `BookSeries`-ish nodes for the stories, with `numberOfPages`
  not applicable and `inLanguage` en and ur, `isAccessibleForFree`, `author`,
  and `citation`.
- `FAQPage` on `/night/` and `/urdu/`. Confirmed present on a competitor that
  surfaces for this niche, and it is what turns a page into a quoted answer.
- `BreadcrumbList` on every page below the root.

**2. Crawler policy, said explicitly.** The current `robots.txt` is a wildcard
allow. Most sites are silently *blocking* the answer engines without knowing it,
because a wildcard rule and an edge firewall interact in ways nobody audits.
Naming each crawler is both a decision and a documented record of the decision:

- Answer and search: `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`,
  `Perplexity-User`, `Claude-SearchBot`, `Claude-User`, `Applebot`, `Bingbot`
  are allowed. These are how the product gets mentioned in an answer.
- Training: `GPTBot`, `ClaudeBot`, `Google-Extended`, `CCBot` are allowed too,
  because the material is a public retelling of public revelation and there is
  nothing to protect by withholding it. Being in the training data is a
  distribution channel for a free product. The decision is written down here so
  it can be reversed deliberately rather than by accident.

**3. `llms.txt`.** Low cost, unproven benefit, worth having. Kept short, under
about three thousand tokens, opening with a blockquote summary and then
extractable facts in plain sentences under `##` headings: what it is, what is
free, what the sources are, what the stories are, how to listen. Not marketing
adjectives. The format exists to be read by a model in one pass, so it should
read like a briefing, not a landing page.

**4. Visible dates.** A `dateModified` that matches something a human can see.
An answer engine discounts a page with no provenance, and a schema date with no
visible counterpart is a claim, not provenance.

## 8a. What was actually built, and where it differs from the plan

The plan above was written before implementation. These are the places where
the build departs from it, so the document does not read as though the plan was
executed unchanged:

- `/stories/` shipped as a plain index rather than a separate hub per prophet.
- The homepage FAQ node was **removed** after the fact. It described questions
  the homepage does not visibly answer, which is the pattern Google treats as
  misuse. The FAQ nodes that ship (`/stories/{yusuf,adam,nuh,maryam}/`, `/night/`,
  `/urdu/`) each render the same questions in visible copy, and
  `npm run check` compares the markup against the visible text, not the source.
- The story pages are generated by `scripts/build-pages.mjs` from
  `src/data/stories.ts` and the audio manifest, so the counts, the night titles
  and the runtimes cannot drift from what the app narrates.
- Two layout faults were found and fixed while building: the doc layout's
  `padding` shorthand reset the rail gutter (page content flush to the screen
  edge, table overhanging on a phone), and the skip link's `left: -9999px` made
  the RTL Urdu page 11439px wide.

## 9. Measurement

Nothing below can be reported until it exists, so this is the plan:

| Signal | Where | What it means |
|---|---|---|
| Impressions on the five seeds | Search Console | the only real volume data available, for free |
| Position for the long tail story queries | Search Console | expect movement first in weeks |
| Queries where we are the cited source | manual, monthly, ask the assistants | the AI side of the brief |
| Indexed URL count vs sitemap count | Search Console | catches the cleanUrls mismatch class of bug |
| Crawl requests by user agent | server logs | proves the named bot rules did anything |

A thing worth saying out loud: the `cleanUrls` bug found in the audit (sitemap
listing `/privacy.html` while the host serves `/privacy`, and a nested copy at
`/privacy/index.html` as a third address) is exactly the kind of fault that
shows up as "not indexed" weeks later with no obvious cause. It is fixed in this
change and asserted by `npm run check`.

## 10. Risks, and what is being done about them

| Risk | Response |
|---|---|
| Thin pages: five new URLs of two hundred words each is worse than one good page | Every story page carries the real night by night breakdown and the citation count, so it is the longest, most specific page on the topic |
| Duplicate content between `/` and `/stories/` | Homepage stays atmospheric and links out; the story pages hold the detail |
| Overclaiming in copy ("the most authentic") | No unverifiable superlative ships. Counts and sources only |
| A promise the app does not keep ("works offline") | Offline audio is not claimed anywhere unless it is verified in the app first |
| Making the landing page worse at being a landing page | It keeps its existing shape; the only addition is the narrow story block the product owner approved |
| `robots.txt` blocking something by accident | Named per crawler, wildcard retained underneath, asserted in `npm run check` |

## 11. Sources read

- Qissora, an Islamic kids audio app with Urdu content and 26 series: holds the
  "for children" angle, in English and Urdu.
- archive.org, `Qisas-ul-Ambiya ... Urdu Audio MP3` and related items: 1 to 2 GB
  of Urdu mp3s, 20 to 30 chapters. Owns "mp3 download", has no page copy, no
  sourcing, and no mobile experience.
- Play Store, `qasasulanbiyaurdump3` (two publishers): near identical,
  ad-supported, Urdu. Owns "free app" but loses on trust.
- App Store, "Stories of Prophets in Islam", Ibn Kathir, 29 prophets, 22
  languages: established the `qasas ul anbiya` and Ibn Kathir vocabulary that
  the cluster is built from. Use as secondary wording, not as the title.
- qissahapp.com/quran-stories: 47 stories, 8 languages, FAQ schema visible in
  the result. Evidence that FAQ markup surfaces for this niche.
- App Store, "Noor: Muslim Sleep Stories": the direct competitor for calm night
  mode. Beatable on the web because it has almost no indexable content.
- YouTube, "Fall Asleep to the Story of Prophet Musa": the sleep shaped query
  pattern is real and currently owned by video.
- Current AI crawler guidance (seoscore.tools, ecomexperts, app-lab, nevatrix,
  shanegring): wildcard only robots files silently block answer engines; name
  the crawlers; separate training from answering; JSON-LD, `sameAs` and visible
  dates carry the citation lift; `llms.txt` is cheap and unproven, keep it short
  and factual.

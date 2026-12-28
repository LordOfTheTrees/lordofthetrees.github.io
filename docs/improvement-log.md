---
layout: default
permalink: /docs/improvement-log.html
sitemap: false
title: Improvement log
description: "Dated record of site improvements, the baseline they started from, and the pre/post checks that follow."
redirect_from:
  - /TreePage/docs/improvement-log.html
---

# Improvement log

Newest entries are first. This is a record of what changed and what to measure. It is not a running A/B test. Active split tests, if any, live in `_data/experiments.yml`.

## 2026-12-28

### Restore legacy Combat Cognition privacy-policy PDF URL

**Problem:** The App Store listing still points at `/TreePage/assets/documents/combat-cognition-privacy-policy.pdf` from before the site moved to the domain root. That path 404’d after the rename; the PDF at `/assets/documents/combat-cognition-privacy-policy.pdf` was unchanged.

**Change:** Byte-identical copy at `TreePage/assets/documents/combat-cognition-privacy-policy.pdf` so Jekyll publishes it. `TreePage/assets/documents` gets the same `sitemap: false` default as `assets/documents`. Existing `redirect_from` pages under `/TreePage/` are untouched.

## 2026-12-21

Review: [issue #40](https://github.com/LordOfTheTrees/lordofthetrees.github.io/issues/40) (two fixes from the weekly improvement review).

### Scope `latest_on_treeflow` telemetry to the homepage

**Problem:** `experiment_exposure` for `latest_on_treeflow` and `experiment_key` on `substack_link_click` were firing on every page, polluting the experiment with non-homepage sessions even though the split applies only on `/`.

**Change:** `assets/js/track.js` uses an `isHome()` helper so `latest_on_treeflow` exposure and substack click tagging run only on `/` or `/index.html`. Other experiments in `_data/experiments.yml` still log exposure site-wide. Homepage `page_view` tagging and treatment block reveal are unchanged.

### Sync newest TreeFlow essay and About bio tense

**Change:** `_data/treeflow_latest.yml` points at **People Don’t Know What They Want** (2026-12-20). About, `person-jsonld.html`, and `llms.txt` list the new essay. About **Elsewhere** copy uses past tense for the Yale MBA (completed 2026).

## 2026-12-15

### `latest_on_treeflow` clock restart (placement)

After [PR #36](https://github.com/LordOfTheTrees/lordofthetrees.github.io/pull/36) merged, treatment visitors saw the **Latest on TreeFlow** block **after** the homepage post list (below the fold), so most treatment sessions never saw it.

- **Change:** Render the same block at the **top** of the Writing column — directly under the “Writing” heading and above the featured post. Post-row width and typography; subscribe sidebar and `track.js` payloads unchanged (`experiment_key`, `variant`, `props.in_block` on homepage `page_view` and `substack_link_click`). Block stays `hidden` until treatment assignment (control: no visible block, no layout shift).
- **Clock:** Exclude every `latest_on_treeflow` exposure **before this merge** from the experiment read. **start:** 2026-12-15 · **check:** 2027-01-05 · **read / end:** 2027-01-12 (about three weeks after merge). Dates also recorded on the experiment row in `_data/experiments.yml`.
- **Cosmetic (same day):** Restored the shaded treatment block to match the homepage subscribe sidebar (`lavender-accent` / `mist` fill, forest top accent on desktop). Placement and experiment clock unchanged.

## 2026-12-14

Review: [issue #34](https://github.com/LordOfTheTrees/lordofthetrees.github.io/issues/34): product telemetry restore (see below), experiment proposals **3** (`internal_link_holdout`, content-only) and **2** (`latest_on_treeflow`, client-side split in `_data/experiments.yml`), and site-side Substack links. The indexing holdout does not use `experiments.yml`.

### What broke

After [PR #31](https://github.com/LordOfTheTrees/lordofthetrees.github.io/pull/31) merged on 2026-12-07, `public.treepage_events` stopped receiving rows while `public.visits` kept logging. The table has had zero new rows since 2026-12-07 13:53 UTC.

### Evidence (2026-12-14)

- A probe `POST` with `Content-Type: text/plain;charset=UTF-8`, `Origin` and `Referer` set to `https://lordofthetrees.github.io/`, and body `{"event":"page_view","path":"/x/","session_id":"probe"}` to `https://remarkable-syrniki-5c721e.netlify.app/.netlify/functions/treepage-track` returned **204** but inserted nothing.
- The same body to the Supabase Edge Function `https://uwwokqqfnqtdlddbvqgk.supabase.co/functions/v1/treepage-track` returned **204** and inserted a row (CORS allows the live origin).

The likely cause is missing `SUPABASE_URL` and/or a service database key on the Netlify site: `netlify/functions/treepage-track.js` could accept the beacon and answer 204 while `insertRow` no-oped.

### What changed (product telemetry)

- `assets/js/track.js` now sends product events to the Supabase Edge Function by default (same URL as before, still overridable with `data-endpoint` on the script tag). Payload shape, DNT/GPC opt-out, experiment assignment, and `sendBeacon` / `fetch` behavior are unchanged aside from the `latest_on_treeflow` fields documented below. Visits still use the Netlify `track-visit` path.
- `netlify/functions/treepage-track.js` returns **503** with a JSON error when Supabase settings are missing or the REST insert is rejected, instead of answering 204 with no row. The function stays deployed for a future Netlify env fix.

### Measurement note

The `post_end_subscribe` pre/post clock in the log below treated merge date as the start. After this fix ships, product telemetry should be trusted again; for `post_end_subscribe` and `latest_on_treeflow`, treat **this merge date** as when the measurement clock effectively restarts.

### Baseline (indexing and discovery)

Google URL inspection on 2026-12-14:

- **5 of 14** HTML sitemap URLs indexed: `/`, `/pages/about/`, `/pages/contact/`, `/pages/photography/`, `/pages/projects/`.
- **Unknown to Google:** `/pages/posts/` and all **7** sitemap posts (the welcome post is out of the sitemap).
- **Request indexing** was submitted on 2026-12-14 for all 7 posts. Treatment and holdout received the same manual request; the only deliberate difference between arms is new internal links from indexed pages.

### Experiment

Randomized holdout (not a client-side split).

- **key:** `internal_link_holdout`
- **hypothesis:** Contextual links from already-indexed pages (`/pages/about/`, `/pages/projects/`) get assigned posts indexed faster than posts with no new links from those pages.
- **unit:** post URL (7 sitemap posts).
- **randomization:** Sort the 7 post paths lexicographically, then Fisher–Yates shuffle with a **mulberry32** PRNG seeded with **`20261214`** (review date as an integer). The first 4 shuffled URLs are **treatment**; the last 3 are **holdout**. No hand-picking.

**Treatment (new links from About and/or Projects):**

| Post URL |
| --- |
| `https://lordofthetrees.github.io/posts/quantifying_QB_success_Pt_1/` |
| `https://lordofthetrees.github.io/posts/quantifying_QB_success_PT_2/` |
| `https://lordofthetrees.github.io/posts/quantifying_QB_success_Pt_3/` |
| `https://lordofthetrees.github.io/posts/combat-cognition-beta-announcement/` |

**Holdout (no new links from any page):**

| Post URL |
| --- |
| `https://lordofthetrees.github.io/posts/octagon-elo-launch/` |
| `https://lordofthetrees.github.io/posts/QB_Injuries/` |
| `https://lordofthetrees.github.io/posts/Corona/` |

- **primary metric:** indexed yes/no per post URL (Google Search Console URL inspection).
- **start:** merge date of this change.
- **check:** 2027-01-04 (early read).
- **read / end:** 2027-01-11 (primary read).
- **analysis:** Arm × indexed 2×2 crosstab; **Fisher’s exact test** (expected cell counts under 5). Report counts and one-sided *p* as a **directional** read only (treatment indexed rate vs holdout). **Never** declare a winner on *n* = 7.
- **guardrail:** Do **not** submit another manual **Request indexing** for any of the 7 posts until the 2027-01-11 read.

### Change (`internal_link_holdout`)

- **Treatment:** `/pages/about/` adds a short Selected writing list (QB trilogy). `/pages/projects/` adds Selected writing (QB trilogy plus Combat Cognition beta). No other on-site post URLs are edited for this experiment.
- **Holdout:** no new links from About, Projects, or elsewhere to those three posts.
- Posts, `/pages/posts/`, the sitemap, and existing links to these posts elsewhere on the site are unchanged.

### Site-to-Substack links (separate change)

Part of two-way Substack wiring ([issue #34](https://github.com/LordOfTheTrees/lordofthetrees.github.io/issues/34) proposal 1), **site side only**. The Substack about page still does not link back to lordofthetrees.github.io as of 2026-12-14.

- **key:** `substack_site_links` (pre/post; not part of `internal_link_holdout`)
- **hypothesis:** Outbound links from the site to TreeFlow and its newest essays lift indexed HTML URL count and weekly Search Console impressions (off-site authority and discovery).
- **baseline (2026-12-14):** 5 of 14 sitemap URLs indexed; 10 impressions in the last 7 days (Search Console root property); no `referrer_domain=substack.com` product sessions on record.
- **change:** `/pages/about/` adds a short **Writing on TreeFlow** block linking `https://treeflow.substack.com`, [On Doing Less](https://treeflow.substack.com/p/on-doing-less), and [The Next Step](https://treeflow.substack.com/p/the-next-step) (both published 2026-12-12; URLs from the live feed). `llms.txt` lists the same essays; Person JSON-LD adds `workExample` Article entries (canonical essay URLs, no UTM on identity fields). The homepage has **no** Substack links outside the `latest_on_treeflow` treatment block (see below). **No** new or removed links to any of the 7 GitHub Pages blog posts.
- **metrics:** indexed HTML URL count; weekly impressions; optional telemetry `referrer_domain=substack.com` once product tracking is live.
- **check:** 2027-01-04
- **read / end:** 2027-01-11
- **analysis:** Before/after read only (single property; no holdout).

### Experiment (`latest_on_treeflow`)

Client-side A/B on the homepage only.

- **key:** `latest_on_treeflow`
- **hypothesis:** A homepage **Latest on TreeFlow** block (newest essay title, one-line excerpt, link to the essay, link to the publication) raises the share of homepage sessions with at least one `substack_link_click` to treeflow.substack.com.
- **unit:** browser tab session (`sessionStorage` seed `tp_exp_seed`; variant = `hash(key + seed)` modulo 2).
- **arms:** `control` (no block; no Substack `<a href>` on the homepage except none in control) · `treatment` (block shown after client assignment).
- **assignment:** 50/50 from `_data/experiments.yml`. Block is in the HTML with `hidden`; treatment removes `hidden` in `track.js` before `page_view` to limit flicker. No JavaScript → block stays hidden, no beacon (control; not logged).
- **content:** `_data/treeflow_latest.yml` (hardcoded newest essay from the TreeFlow feed as of 2026-12-14).
- **exposure:** Homepage `page_view` rows carry `experiment_key` = `latest_on_treeflow` and `variant`; `experiment_exposure` still fires per site convention.
- **primary metric:** Among homepage `page_view` sessions with `experiment_key` = `latest_on_treeflow`, share with ≥1 `substack_link_click` where `variant` matches and `props.in_block` is true or false (intent: any TreeFlow click while in the experiment).
- **baseline:** Product telemetry has recorded **no** `substack_link_click` rows since 2026-12-07 (silent Netlify ingest per [issue #34](https://github.com/LordOfTheTrees/lordofthetrees.github.io/issues/34)); pre-fix click rate **not measurable**. Post-merge baseline is **0** attributed homepage Substack clicks with the Supabase default beacon.
- **start:** merge date.
- **check:** 2027-01-04
- **read / end:** 2027-01-11
- **analysis:** 2×2 (arm × clicked yes/no); **Fisher’s exact test** by default (all expected cells under 5 at ~100 homepage sessions). Use chi-square only if every expected cell is ≥5. Report counts and *p* as directional; **~100 sessions detects only a large effect**.

### Check next

Around **2027-01-04** and again on **2027-01-11**:

- URL inspection on each of the 7 post URLs; record indexed vs unknown.
- Fill the crosstab and run Fisher’s exact (directional: treatment indexed proportion vs holdout).
- Search Console: indexed HTML URLs and weekly impressions for the `substack_site_links` read.
- `latest_on_treeflow`: homepage session counts per arm and `substack_link_click` rate (Fisher’s exact).

## 2026-12-07

Review: [issue #30](https://github.com/LordOfTheTrees/lordofthetrees.github.io/issues/30). `_data/experiments.yml` stays empty. This entry records the measurement fix, IndexNow, the post-end subscribe prompt, and the pre/post record for `post_end_subscribe`.

### Baseline

Pulled 2026-12-07, before this change.

- Google had indexed 3 of 14 HTML sitemap URLs. The root property showed 7 impressions and 0 clicks in the last 7 days. The sitemap was resubmitted the same day and still sat pending, with no processed counts. The last Googlebot crawl of a root URL was 2026-11-23.
- `public.visits` (Netlify `track-visit`): 54 rows in 7 days (~7.7 per day). Nothing filters bots out; the function accepts open cross-origin POSTs.
- `public.treepage_events` (product beacon): **1** `page_view` in 7 days, with almost nothing since 2026-11-28 while `visits` kept logging several hits per day. The two pipelines disagreed, so experiment readouts were not trustworthy.

### Measurement

The browser tracker now POSTs to `/.netlify/functions/treepage-track` on the same Netlify app as `track-visit`, using `window.NETLIFY_FUNCTIONS_URL` from `_config.yml`. That avoids sending beacons straight to `*.supabase.co`, which blockers and some `sendBeacon` stacks handle differently than the visits POST. The Netlify function shares `supabase/functions/_shared/telemetry.mjs` with the Edge Function.

The Edge Function accepts a missing `Origin` when `Referer` is the live site or localhost, because `sendBeacon` sometimes omits `Origin` even on allowed pages. `sendBeacon` now sends a `text/plain;charset=UTF-8` `Blob` body.

**Trust `treepage_events` for product metrics and experiments** once deploy steps below are done. Treat `public.visits` as an unfiltered gross counter until it is retired.

**Deploy (manual):**

1. Netlify: deploy the updated functions bundle (includes `treepage-track.js`). Set `SUPABASE_SERVICE_ROLE_KEY` or `SUPABASE_SECRET_KEY` on that site if it is not already present; `track-visit` only needs the anon key, but product events insert with the service role.
2. Supabase (optional but recommended): `supabase functions deploy treepage-track` from this repo so direct Edge ingest picks up the Referer fallback.

### Discovery outside Google

- **IndexNow.** Public key file `8f3c2a1b9d0e4f7a6b5c4d3e2f1a0b9c.txt` at the site root. `.github/workflows/indexnow.yml` waits for GitHub Pages after a push to `main` (or runs on `workflow_dispatch`), reads the live `sitemap.xml`, and POSTs the URL list to `https://api.indexnow.org/indexnow`. It does not run on pull requests.
- **Atom feed.** The default layout head links `/feed.xml` with `<link rel="alternate" type="application/atom+xml">`. Sitemap content is unchanged.

### Post-end subscribe

Each post layout now includes `_includes/post-subscribe.html` after the article body and before Related writing: a short line and a link to Substack with `utm_campaign=post_end`. No form POST. Copy does not claim a back catalog; the publication is new. `track.js` still classifies `treeflow.substack.com` hosts as `substack_link_click`.

### Photography indexing

On 2026-12-07, Search Console rejected a **Request indexing** for `/pages/photography/` after live testing reported indexing issues. The page returned 200 with a self-canonical, but the HTML had **no `<img>` tags**: the gallery was filled only after `fetchPhotosFromGitHub()` (unauthenticated GitHub Contents API), which likely fails or returns nothing during Googlebot render.

The grid is now **built at Jekyll build time** from `_data/photography.yml` (`npm run photos:data`, checked in CI). `_includes/photography-gallery-static.html` emits thumbnail `<img>` elements that point at `assets/images/photography-thumbs/`; the lightbox still uses web-size previews and links to full-resolution originals in `assets/images/photography/`. `photography.js` reads the embedded JSON first and keeps filters and the modal as JS enhancements, with the GitHub API as fallback when the data file is absent.

### Experiment

Pre/post only. No variant split.

- key: `post_end_subscribe`
- hypothesis: an end-of-post prompt produces the first attributed Substack clicks from post pages
- metric: `substack_link_click` with `utm_campaign=post_end` (once the Netlify `treepage-track` deploy above is live)
- start: merge date
- check: 2027-01-04

Expect inconclusive on current traffic.

### `entity_and_hire_path` (check 2026-12-21)

**On track to miss; inconclusive.** Indexed count is still 3 of 14 (target ≥10). Impressions are 7 in 7 days (target ≥20). No UTM-attributed Substack clicks or submits. Contact-page views in telemetry were from review verification, not visitors. Below 10 indexed URLs, the gap is off-site authority per the log rule.

### Check next

Around 2027-01-04:

- Search Console: indexed HTML URLs and weekly impressions.
- Telemetry: `substack_link_click` rows with `utm_campaign=post_end`, and daily `page_view` counts that roughly track real browsing (not `visits` alone).
- IndexNow workflow: success on the first `main` push after merge.

## 2026-11-23

Review: [issue #20](https://github.com/LordOfTheTrees/lordofthetrees.github.io/issues/20). Traffic is about 3 to 10 visitors a day, too thin to split. `_data/experiments.yml` stays empty. This entry is the pre/post record for `entity_and_hire_path`.

### Baseline

Pulled 2026-11-23, before this change.

- Google had indexed 3 of 15 HTML sitemap URLs: `/`, `/pages/about/`, and `/pages/projects/`. The other 12, including every post, were unknown to Google.
- Search Console, root property, last 7 days and last 28 days: 2 impressions and 0 clicks.
- Telemetry for the prior 7 days: 0 `substack_link_click` events and 0 `substack_subscribe_submit` events.
- The homepage had no hire, consulting, or advisory path. The hero linked only to LinkedIn and GitHub.
- The Netlify functions host also serves a full copy of the site, and Google had crawled it.

### Discovery and indexing

**Person entity.** Every page that uses the default layout now includes a standalone schema.org `Person` block (`_includes/person-jsonld.html`) with `@id` `https://lordofthetrees.github.io/#person`. It carries the name, url, profile image, job title, Raleigh NC postal address, Yale School of Management (MBA, 2026), Penn State (B.S. Computer Engineering and Philosophy, 2016), Navy Surface Warfare Officer service from 2016 to 2024, the `knowsAbout` topics, and `sameAs` links from `_config.yml`. jekyll-seo-tag 2.8 writes its own author object with `@type`, `name`, and `url` only. Putting `@id` on that object would mean another string replace of the plugin output, so the plugin output is unchanged, including the existing `sameAs` injection. The standalone block is the entity with `@id`.

**`/llms.txt`.** A plain-text file at the site root, in the llmstxt.org shape: a short factual summary, then links to About, Projects, Writing, Contact, and each post. jekyll-sitemap 1.4 only emits static `.htm`, `.html`, `.xhtml`, and `.pdf` files, so a `.txt` file is already outside the sitemap. A `sitemap: false` default on `llms.txt` keeps it out if that filter changes.

**Internal links.** The homepage About section links to `/pages/about/`. The homepage nav links to `/pages/contact/`. Each post ends with a Related writing block: up to three other posts that share a category, filled out with newer posts when fewer than three match, plus a link to `/pages/posts/`. The QB series nav is unchanged. Related writing skips posts with `sitemap: false`, so the thin welcome note is not pushed as a recommendation.

**Sitemap.** `/posts/welcome/` has `sitemap: false` rather than a noindex tag. It is a short 2025 placeholder, it is not indexed yet, and the review asked to drop it from the sitemap. The URL still resolves, and the posts archive can still list it. noindex would also hide it after a crawl from that archive; sitemap exclusion is the smaller change and matches the request. PDFs under `assets/documents/` are excluded with a jekyll-sitemap default (`sitemap: false` on that path). After this change the HTML sitemap set is 14 URLs: the welcome post is the one HTML URL removed from the previous 15.

**lastmod.** jekyll-sitemap emits `<lastmod>` for posts from `last_modified_at` or `date`. Posts already have `date`, so they already emitted lastmod. Pages only emit lastmod from `last_modified_at`. The HTML pages that stay in the sitemap now set `last_modified_at: 2026-11-23`.

**Headings.** `/pages/projects/` had two `h1` elements: the layout title and a markdown "My Projects". That markdown heading is now an `h2`, so the page has one `h1`. `/pages/about/` now has `h2` sections for Background, What I work on, and Elsewhere. The sentences under them are unchanged.

**Netlify duplicate.** `netlify.toml` sets `X-Robots-Tag: noindex` on `/*` so the functions host does not compete with the GitHub Pages canonical. The functions directory and the function source are unchanged. The header does not change a function's status code or body. If Netlify also attaches it to `/.netlify/functions/*`, crawlers can skip those JSON URLs; the endpoints still respond.

### Hire path

The homepage ends with a Work with me section: applied AI systems that ship (OctagonELO, Combat Cognition), analytics and measurement (the quarterback evaluation framework), and product strategy for data-heavy tools. One button goes to `/pages/contact/` with `utm_source=lordofthetrees`, `utm_medium=site`, and `utm_campaign=work_with_me`. The homepage nav has a Contact item. The top of `/pages/contact/` now says what to write about, what to include, and that LinkedIn is the fastest route. The contact form, its honeypot, and the anonymous feedback link are the same.

This copy is new. Read it before treating the wording as final.

### Attribution and page weight

Clickable Substack links now carry `utm_source=lordofthetrees`, `utm_medium=site`, and a placement campaign:

- Homepage text link beside the subscribe box: `home_alt`
- `llms.txt`: `llms`

`sameAs` and `author.links` stay the canonical `https://treeflow.substack.com` URL. A campaign query on an identity URL would make the Person entity point at a different address.

The subscribe form still posts to `https://treeflow.substack.com/api/v1/free?nojs=true` with the email field only. That path is not a documented Substack API. A probe from this environment got HTTP 403 for both the plain URL and the same URL with UTM query parameters, which is edge blocking, not proof the API accepts the extra parameters. A hidden field would also change the POST body. Either change could drop a real subscription, so the form action is unchanged. `home_subscribe` is unused for that reason. `track.js` still classifies a `substack.com` host as `substack_link_click`; the UTM query is not part of the host check. The form submit still matches `treeflow.substack.com` in the action.

Homepage images in `assets/images/home/` are still 1600x1000 JPEGs. `scripts/generate-home-images.js` writes an 800px JPEG and an 800px WebP next to each one (`name-800.jpg`, `name-800.webp`). The existing 1600 WebP files stay in place. The picture element uses those widths with `srcset` and `sizes`, and keeps the `width` and `height` attributes. The first selected-work card stays `loading="eager"`. The other home images stay `loading="lazy"`. The hero portrait is unchanged. `npm run photos:thumbs:check` still only looks at `assets/images/photography-thumbs/`. `npm run home:images:check` checks the 800px variants.

### Experiment

Pre/post only. No variant split.

- key: `entity_and_hire_path`
- hypothesis: Person schema, llms.txt, and internal links get >=10 of 14 HTML sitemap URLs indexed and >=20 weekly impressions in Google Search Console; the Work with me section produces the first contact-page views and UTM-attributed Substack clicks
- start: merge date (target 2026-11-24)
- check: 2026-12-21
- baseline: 3 of 15 indexed, 2 impressions and 0 clicks in 7 and 28 days, 0 Substack clicks and submits

If fewer than 10 HTML URLs are indexed on the check date, the gap is off-site authority, not another on-page pass.

### Check next week

Around 2026-11-30, before the formal check:

- Search Console: whether the sitemap has left "pending", and whether indexed HTML URLs have moved past 3.
- Telemetry: any `page_view` whose path is `/pages/contact/`, and any `substack_link_click`. UTM fields on those events are the campaign, not a stored query string. Paths are stored without the query.
- The Netlify host as a referring URL. Recrawl is slow; noindex will not show up the day it ships.
- The Work with me and contact sentences, in case the wording should be tighter.

Do not start a split test on this traffic.

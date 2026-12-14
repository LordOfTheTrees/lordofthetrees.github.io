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

## 2026-12-14

Review: [issue #34](https://github.com/LordOfTheTrees/lordofthetrees.github.io/issues/34).

### What broke

After [PR #31](https://github.com/LordOfTheTrees/lordofthetrees.github.io/pull/31) merged on 2026-12-07, `public.treepage_events` stopped receiving rows while `public.visits` kept logging. The table has had zero new rows since 2026-12-07 13:53 UTC.

### Evidence (2026-12-14)

- A probe `POST` with `Content-Type: text/plain;charset=UTF-8`, `Origin` and `Referer` set to `https://lordofthetrees.github.io/`, and body `{"event":"page_view","path":"/x/","session_id":"probe"}` to `https://remarkable-syrniki-5c721e.netlify.app/.netlify/functions/treepage-track` returned **204** but inserted nothing.
- The same body to the Supabase Edge Function `https://uwwokqqfnqtdlddbvqgk.supabase.co/functions/v1/treepage-track` returned **204** and inserted a row (CORS allows the live origin).

The likely cause is missing `SUPABASE_URL` and/or a service database key on the Netlify site: `netlify/functions/treepage-track.js` could accept the beacon and answer 204 while `insertRow` no-oped.

### What changed

- `assets/js/track.js` now sends product events to the Supabase Edge Function by default (same URL as before, still overridable with `data-endpoint` on the script tag). Payload shape, DNT/GPC opt-out, and `sendBeacon` / `fetch` behavior are unchanged. Visits still use the Netlify `track-visit` path.
- `netlify/functions/treepage-track.js` returns **503** with a JSON error when Supabase settings are missing or the REST insert is rejected, instead of answering 204 with no row. The function stays deployed for a future Netlify env fix.

### Measurement note

The `post_end_subscribe` pre/post clock in the log below treated merge date as the start. After this fix ships, product telemetry should be trusted again; for that experiment, treat **this merge date** as when the measurement clock effectively restarts.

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

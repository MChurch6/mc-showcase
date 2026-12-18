# MC Showcase
Three static portfolio demos: MC Opportunity Radar, Claimshift Motor and Claimshift Fraud.
All cases and training decisions are fictional. The radar is a dated public-source snapshot
with illustrative plans and a browser-local tracker. Do not enter confidential information.
No build, ChatGPT account, back end, analytics, API keys, or external script dependencies.

## Local preview
From the repository root, run `python -m http.server 8000 --directory docs`,
then open http://localhost:8000/. The project also supports deployment under a repository path.

## GitHub Pages
This repository does not deploy automatically. If public release is approved, use
Settings → Pages → Build and deployment → Deploy from a branch → main → /docs.
For private Pages, use an eligible GitHub Enterprise Cloud organization and verify the
published visibility is Private before sharing. A private repository alone does not make
a Pages website private. Otherwise keep the repository private and use an approved host
with viewer authentication. A noindex tag is not access control.

Before release, verify the homepage, both games, the radar, and direct asset links.
Do not carry over browser saves or export any real campaign records.

### Weekly Radar editions

The Radar reads `docs/radar/editions/index.json` and loads one dated JSON edition at a time, with no backend. A pinned URL is `radar/index.html#opportunity/YYYY-MM-DD/STABLE-STORY-ID`. The dated tab shows the entire edition, including its peer coverage and marketing plans. Campaigns and queue entries live only in the visitor’s browser and are never included.

To publish an edition:
1. Copy the current dated JSON into a **new** `editions/YYYY-MM-DD.json`, retaining the complete editorial content unless a source-backed change calls for an edit. Use the Monday Europe/London edition date, update `id`, the actual research date in `checked`, and the `summary`. On a quiet week, retain the content and say no material change was found. Use `featured` for an optional editorial recommendation.
2. Carry forward stable story IDs. Pair every story with a `plans` entry and at least one original public HTTPS source. Separate peer commentary from primary sources. Keep only public-source material and generic proposed activities here. Do not add private or employer-specific information.
3. Add the new date to `index.json` and set `current` to it. **Do not edit or remove an earlier dated JSON file or manifest entry.** Publish the new file and manifest together in a single non-forced update on `main`. If that date is already published, avoid a second publication.
4. Run `node tests/radar-editions.cjs`. Verify Pages serves the new edition, the former current edition still opens at its dated tab and sharing a pinned opportunity opens just that card.

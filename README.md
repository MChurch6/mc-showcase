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

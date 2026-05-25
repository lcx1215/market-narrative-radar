# SKILLS.md

Recommended development skills for Market Narrative Radar.

Use this file to decide which skills belong in this project workflow. Keep the app narrow: evidence-backed market narrative briefs, not trading automation, price prediction, or a large financial terminal.

## Default Skills

Use these for most product work:

- `build-web-apps:frontend-testing-debugging`
  - Use for local web UI fixes, button states, responsive checks, console errors, export/download flows, and page-level QA.
  - Pair with browser testing before claiming a rendered feature is complete.

- `playwright`
  - Use for real browser verification against `http://127.0.0.1:8765`.
  - Required checks after meaningful UI changes:
    - page loads,
    - `Pay $1 & generate` returns from `Generating...`,
    - source health updates,
    - narrative shift renders,
    - source groups render,
    - watchlist evidence renders,
    - Markdown brief export downloads,
    - no relevant console errors or warnings.

- `github:github`
  - Use for GitHub repository inspection, comparing pushed state, reading remote files, and future issue or pull request work.

- `yeet`
  - Use only when intentionally staging, committing, and pushing local changes.
  - Keep commits scoped and do not include `.env`, `.mnr-runtime/`, screenshots, Playwright downloads, pycache, or local logs.

## Productization Skills

Use these when moving from local demo toward a real product:

- `security-best-practices`
  - Use before exposing the app beyond local development.
  - Check `.env`, provider keys, relay boundaries, CORS, logging, frontend secret exposure, downloaded artifacts, and GitHub-visible files.
  - Keep `MNR_ALLOWED_ORIGINS` narrow; provider-backed relay endpoints should not use wildcard CORS.

- `netlify-deploy`
  - Use when deploying the static frontend only.
  - Do not use it as a workaround for private relay or provider-key hosting.

- `vercel-deploy`
  - Use when deploying the static/frontend app or lightweight serverless frontend routes.
  - Keep provider keys server-side.

- `render-deploy`
  - Use for the Python data relay or LLM relay if moving backend services off localhost.
  - Good fit for `server/data_relay.py` and `server/llm_relay.py` style services.

- `cloudflare-deploy`
  - Use for CDN, edge routing, public preview, or future cached source endpoints.
  - Do not add edge complexity until local reliability is stable.

- `build-web-apps:stripe-best-practices`
  - Use only when real payment or subscription work begins.
  - The current `$1` button is a product-flow mock and should not be treated as live payments.

## Documentation And Presentation Skills

Use these when packaging the product for users, investors, or open source:

- `doc`
  - Use for README, roadmap, product notes, replication package, open-source boundaries, and user-facing setup docs.

- `presentations:Presentations`
  - Use for pitch decks, demo decks, class-to-product transition decks, and visual product summaries.

## Research Skills

Use only when the project needs deeper market-research methodology, not for ordinary UI work:

- `finance-learning-researcher`
  - Use for research-only finance framing, ETF/sector/macro source design, evidence standards, and watchlist methodology.
  - Do not turn outputs into investment advice, trading signals, or forecasts.

## Skills To Avoid For Now

Avoid these unless the product direction changes:

- `game-studio`
  - Not relevant to this app.

- `expo`
  - Do not move to mobile before the web product is stable.

- `build-ios-apps:*`
  - Do not build native iOS before the web workflow, source relays, and product loop are proven.

- `build-macos-apps:*`
  - The existing `.app` is only a local launcher. Do not turn this into a native macOS app yet.

## Product Boundary

Do not use skills to expand this into:

- automated trading,
- portfolio instructions,
- price targets,
- social-media scraping at large scale,
- a full Bloomberg-like terminal,
- account systems before deployment basics are settled,
- dashboards that bury the daily brief.

The strongest next skill sequence is:

1. `build-web-apps:frontend-testing-debugging` plus `playwright`
2. `security-best-practices`
3. `doc`
4. `netlify-deploy`, `vercel-deploy`, or `render-deploy` only after local quality is stable

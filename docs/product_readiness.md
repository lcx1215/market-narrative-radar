# Product Readiness Notes

This project is a local course build with a product-shaped operating loop.

## What Is Product-Ready Locally

- One-click macOS launcher: `Open Market Narrative Radar.command`.
- Clean process management through `scripts/mnr.py`.
- PID files and logs are isolated under `.mnr-runtime/`.
- Private model keys stay server-side in `.env` or environment variables.
- LLM relay exposes `/api/health` without leaking keys.
- Analysis requests are rate-limited with `MNR_MAX_ANALYSES_PER_MINUTE`.
- Public source fetches are cached with `MNR_DATA_CACHE_TTL_SECONDS`.
- Public source health is returned per adapter, so one failed source does not break the whole brief.
- The UI falls back to local structured NLP if the model relay fails.
- Local relays restrict browser calls through `MNR_ALLOWED_ORIGINS` instead of wildcard CORS.
- The main brief shows coverage, evidence freshness, market-session context, narrative shifts, source-group comparison, and watchlist evidence.
- The generated answer separates direct evidence, interpretation, concerns, watch items, and evidence references.
- Evidence ranking now weights official, company, and research text above broad news context, and the UI names the source-quality mix behind the answer.
- The app compares the latest live source set with the prior browser-local source snapshot to show what changed.
- The UI shows saved source snapshots and lets the user clear the browser-local diff baseline.
- Markdown brief export includes coverage, freshness, source groups, watchlist hits, and evidence links.
- Recent public-source snapshots are stored in the local browser so the next live refresh can compare against a prior source set.
- Recent Markdown briefs are searchable in the current browser, and watchlist/query preferences are stored locally.

## Current Product Boundary

This is a public-text narrative product. It reads source language and evidence passages. It does not:

- predict prices,
- recommend trades,
- automate portfolios,
- claim causality from text alone,
- replace a full market-news terminal.

The strongest current use case is a repeatable daily or event-driven public-source read.

## What Still Belongs To A Hosted SaaS Build

- User accounts and authentication.
- Stripe or another checkout provider.
- Persistent database-backed source cache.
- Background scheduler for daily refresh.
- Observability, alerts, and uptime checks.
- Abuse prevention beyond the local rate limiter.
- Hosted relay authentication and origin policy.
- Account-level saved watchlists, source snapshots, and exported briefs.
- Production legal pages and stronger financial-disclaimer review.

## Instructor Demo Positioning

For course review, this should be presented as a public text analysis app, not as investment advice. The instructor can run the app with local MiniMax credentials if `.env` is present on the demo machine, but the key is not exposed in the frontend and is not committed to Git.

## Product Demo Positioning

For product review, start with one question: "What changed in public market language, and which passages support that read?"

Show the app in this order:

1. market-session and freshness boundary,
2. daily brief,
3. what changed since the prior snapshot,
4. narrative shift,
5. source groups,
6. watchlist evidence,
7. recent brief history,
8. exported Markdown brief.

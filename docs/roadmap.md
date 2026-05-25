# Roadmap

Market Narrative Radar is structured so the static app can grow into a hosted research system.

## Done Locally

- Local app shell with one-click macOS launcher.
- Data relay for SEC EDGAR, Federal Register, Federal Reserve RSS, NY Fed, FTC, DOJ Antitrust, CFTC, GDELT, and optional Congress.gov.
- Optional LLM relay with server-side provider keys.
- Built-in local fallback when provider calls fail.
- Coverage, freshness, market-session, and source-health summaries.
- Narrative-shift comparison against the starting corpus or the latest local source snapshot.
- Snapshot diff for rising themes, newly visible terms, source mix shifts, and supporting evidence.
- Source reliability weights for evidence retrieval, answer confidence, and snapshot diff quality.
- Source-group comparison across company, regulator, policy, research, and news text.
- Watchlist evidence cards with source, date, and representative passage.
- Markdown brief export.
- Local relay CORS allowlist through `MNR_ALLOWED_ORIGINS`.
- Browser-local source snapshot history for recent live-source baselines.
- Browser-local brief history and saved watchlist/query preferences.

## Next Narrow Product Layers

- Add source-snapshot review and clear controls.
- Add saved brief search or lightweight labels only if the local history starts to feel crowded.
- Improve diff scoring with term families and named-actor continuity.
- Add a scheduled ingestion worker for public sources.
- Store source health checks with timestamps.
- Add a minimal hosted backend plan with relay authentication and cache persistence.
- Add a small payment or subscription flow only after hosted source refresh is reliable.

## NLP Upgrades

- TF-IDF similarity search.
- Topic modeling over selected source groups.
- Embedding index for passage retrieval.
- Named entity recognition through a replaceable local or hosted model.
- Transcript diarization metadata for interviews and videos.
- Small baseline language-model notebook for educational comparison.

## Later Product Upgrades

- User accounts and saved workspaces.
- Durable source snapshots and evidence diff between two dates or source groups.
- Hosted daily brief checkout, for example a simple `$1` per generated daily brief demo unit.
- Optional open-ended question mode for personal research use after the daily brief workflow is stable.
- GitHub Pages demo plus optional hosted backend.
- Test suite for ingestion workers and browser functions.

## Avoid For Now

- Trading recommendations or automated portfolio actions.
- Price targets or return forecasts.
- A broad social-media firehose.
- A Bloomberg-like terminal layout.
- Native mobile or desktop rewrites before the web loop is reliable.

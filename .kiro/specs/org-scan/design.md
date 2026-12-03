# Design: graveyard scan

- `web/src/org.ts`: `listOwnerRepos` (org endpoint, then user endpoint), `fetchRepoVitals` (commits?per_page=1 with the total from the Link header's last page; contributors?per_page=100&anon=true), `burialScore` (0.65 * min(1, silentDays/730) + 0.35 * 1/carriedBy) and the pane renderer, which reuses the spirit-row styles.
- Rate limits: a 403/429 with x-ratelimit-remaining: 0 is fatal and stops the walk with what it has; a secondary throttle marks only that repo (huge repos like torvalds/linux trip it on the contributors endpoint).
- `web/src/main.ts`: a Graveyard tab wired like Compare, rows rendered as they arrive, click-through to load(repo). The viewer's GitHub token is used when set.
- Why not haunted share: haunting needs file-level history, which costs one request per commit. Across 12 repos that is hundreds of requests; the anonymous budget is 60 an hour. The burial score is the honest two-call version and the click-through runs the real analysis.

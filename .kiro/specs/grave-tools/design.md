# Design: grave tools

- `src/core/grave.ts` (pure): `curseList(commits, limit, now?)`, `obituary(commits, author, now?)`, `whoToAsk(commits, path, now?)`, `hauntedReport(commits, now?)` returning markdown. Reuse buildReport, buildFileIndex, findGhosts, busFactor, lastWords, whyExists. No node or DOM imports, no fetch.
- Curse score: 0..100 = 40 * hauntingWeight (quiet 0, restless .5, haunted 1) + 30 * decay + 20 * (busFactor == 1 ? 1 : 0) + 10 * min(1, rewrites / (2 * medianCommits)). Each result carries a one-line reason.
- `src/mcp/index.ts`: four new tools wrapping the core functions. Read-only.
- `src/cli.ts`: reads git history with the existing loader in src/mcp/repo.ts and writes HAUNTED.md to the given path or prints it. package.json script `report`.
- Viewer: timeline slider in the map header re-runs buildReport on commits up to the chosen date (debounced). A Curse tab lists curseList(15) with click-to-summon. Clicking a departed author in the Departed tab shows their obituary.
- Tests: vitest plus fast-check, including a property that every curse score is within 0..100 and the list is sorted descending.

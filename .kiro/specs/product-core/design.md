# Design: product core

- New module `src/core/product.ts` holding lastWordsWall, ifLeaves, hauntingSeries, seance, hauntedHtml, resurrectIssueUrl. Reuse `curseList`, `obituary`, `whoToAsk`, `hauntedReport`, analysis helpers and the as-of filter already used by the scrubber. Do not duplicate logic: import it.
- `seance` routing: lowercase the question, extract candidate file paths by matching against the repo's known paths (longest match wins, then basename match) and authors by matching known author names. Then match intent keywords in order: "if .* leaves|quits|goes" -> ifLeaves; "last words|final|goodbye" -> lastWords; "who (owns|wrote|should i ask|knows)" -> whoToAsk; "why" with a file -> whyExists style answer from analysis; "cursed|haunted|risky|worst" -> curseList; "left|departed|gone" -> departed list; "bus factor" -> bus factor summary.
- `write_spec` lives in the MCP layer (it does I/O) and calls the pure bundle function. Slug is derived from the path. Path must stay inside the repo (reject `..`).
- HTML report escapes all repo-derived text.
- Steering: core stays pure (see hook core-stays-pure).

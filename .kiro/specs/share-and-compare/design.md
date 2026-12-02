# Design: share and compare

- `src/core/share.ts` (pure): `badgeSvg(report, opts?)` returns an SVG string (two-part badge, thermal colours, escaped text); `badgeMarkdown(url)`; `compareRepos(a: Commit[], b: Commit[], now?)` returning a typed structure with both sides plus a `verdict` sentence naming the more haunted repo.
- MCP: `compare_repos` takes two repo paths and uses loadCommits twice. CLI: `src/badge.ts`, script `badge`, writes haunted-badge.svg.
- Viewer: Compare tab (second-repo select, stat rows with bars, top cursed lists), Copy link button (clipboard with fallback), URL sync on every selection, token field behind a small "token" disclosure in the header, stored in sessionStorage, passed to fetchGithubHistory as opts.token, perPage 100 when set.
- Tests: vitest + fast-check: badge SVG is well-formed and escapes author-controlled text; compareRepos is antisymmetric on counts; compare of a repo with itself yields equal sides.

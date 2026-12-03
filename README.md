# Exhume

**Every codebase is a graveyard of decisions. Exhume digs them up and lets your AI ask the dead why.**

[![npm](https://img.shields.io/npm/v/exhume)](https://www.npmjs.com/package/exhume)
[![license](https://img.shields.io/npm/l/exhume)](https://github.com/swayamsgit/exhume/blob/main/LICENSE)
[![live viewer](https://img.shields.io/badge/spirit%20board-live-c9a45c)](https://swayamsgit.github.io/exhume/)
![haunted: 136 files / 0 departed](haunted-badge.svg)

Exhume reads a repo's git history and answers the question nobody can answer once the author has left: *why is this here?*

![Exhume: landing, spirit board, file dossier, departed authors, haunting trend](docs/demo.gif)

It is three things that share one engine:

| | |
|---|---|
| **MCP server** | Kiro (or any MCP client) calls 17 tools like `why_exists`, `hotspots`, `ghosts`, `bus_factor`, `seance` and `write_spec` while it works on your code. |
| **Spirit board** | A live map of a repo where every file is tinted by decay. Click a file to summon its story: birth, last touch, the people who wrote it, whether they are still around, turning points, linked issues. |
| **Resurrect** | Pick a dead module and Exhume writes a Kiro spec (requirements, design, tasks) and a steering note from its history, each requirement citing the commit it came from. |

No model is called at runtime and nothing is uploaded. All analysis is deterministic and runs on git history alone. Kiro's own model does the reasoning inside Kiro.

## Try it

The viewer is live at **https://swayamsgit.github.io/exhume/** and ships with the packed history of twelve well-known projects (request, bower, grunt, backbone, brackets, jquery-mobile, browserify, requirejs, left-pad, colors.js, Modernizr, typeahead.js). Deep links work:

```
https://swayamsgit.github.io/exhume/?repo=request/request&file=request.js
https://swayamsgit.github.io/exhume/?repo=adobe/brackets&dir=src/editor
```

You can also **raise any public GitHub repo**: type `owner/repo` in the bar. Anonymous mode reads the first 25 commits (60 API requests/hour per IP); paste a GitHub token to read 100. The token lives in `sessionStorage` for that tab only and is sent only to api.github.com.

## Use the MCP server in Kiro

Add to your project's `.kiro/settings/mcp.json`:

```json
{
  "mcpServers": {
    "exhume": {
      "command": "npx",
      "args": ["-y", "-p", "exhume", "exhume-mcp"],
      "env": { "EXHUME_REPO": "." }
    }
  }
}
```

Then ask Kiro: *"Why does `src/billing/retry.ts` exist, and is it safe to delete?"*

| Tool | Answers |
|---|---|
| `ghosts` | Who has gone quiet, and which files were deleted |
| `why_exists` | Who created a file, when, which turning points reshaped it, which issues and PRs it links to |
| `hotspots` | Haunted files: rewritten often, writers gone. Check before editing |
| `bus_factor` | How few people wrote half of a file or folder |
| `time_travel` | What existed under a path on a given date |
| `last_words` | A contributor's first and last commits, favourite files, final messages |
| `resurrect_bundle` | A Kiro spec and steering note for reviving a module |
| `curse_list` | The riskiest files, ranked by a 0 to 100 curse score with the reason for each |
| `obituary` | A departed author's dates, commit count, last words and the files only they ever owned |
| `who_to_ask` | Who to ask about a file, living contributors first, the departed marked as such |
| `haunted_report` | A shareable HAUNTED.md (or self-contained HTML with `format: "html"`) for the whole repo |
| `compare_repos` | Two repos side by side: commits, haunted share, decay, departed authors, bus factor, top cursed files |
| `last_words_wall` | Final commit messages from every departed contributor, ordered most recent departure first |
| `if_leaves` | Files that would become orphaned or drop to bus factor 1 if a given author left |
| `haunting_series` | Trend data: haunted share, departed count, bus-factor-one share at evenly spaced points across the repo's life, plus a straight-line forecast of where the haunting is heading |
| `seance` | Ask a plain-English question; a deterministic router answers from git history with no LLM or network call. Optional BYO tier: set `EXHUME_GEMINI_API_KEY` (free key from Google AI Studio) and Gemini answers instead, grounded in a digest of the repo's history; any failure falls back to the deterministic router |
| `write_spec` | Write a resurrect bundle into `.kiro/specs/<slug>/` under the local repo (requires approval) |

## GitHub Action: curse check on every PR

Exhume ships as a GitHub Action that comments on each pull request listing every changed file that is haunted or restless: curse score, decay, bus factor and who to ask. Live example: [PR #1 in this repo](https://github.com/swayamsgit/exhume/pull/1). This repo runs the action on its own PRs with `fail-on-curse: "80"`, and a second workflow regenerates the haunted badge at the top of this README on every push, so the count is always current.

```yaml
name: Exhume PR check
on:
  pull_request:
    types: [opened, synchronize, reopened]

permissions:
  pull-requests: write
  contents: read

jobs:
  exhume:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - uses: swayamsgit/exhume@v1
        with:
          github-token: ${{ secrets.GITHUB_TOKEN }}
          max-files: "15"
          # fail-on-curse: "80"   # optionally fail the check at a curse threshold
```

## CLI

```bash
npx -y -p exhume exhume-report <path>          # writes HAUNTED.md; --html for a self-contained report
npx -y -p exhume exhume-badge <path>           # writes haunted-badge.svg for your README
```

## Share, compare, export

- **Copy link** encodes repo, file, tab and timeline position in the URL.
- **Share card** downloads a 1200x630 PNG of a file's dossier, ready to post.
- **Open as GitHub issue** turns a resurrection plan into a prefilled issue on the repo.
- **Compare** tab puts two repos side by side, from the crypt or any `owner/repo`.
- **Haunt forecast**: the Trend tab projects the haunting a quarter of the repo's life into the future and dates the day half of it is haunted. Deterministic; a straight-line fit over the recent half of the series.
- **Graveyard** tab scans a GitHub user or org and ranks their repos by how deep the grave is (silence plus how few people carry the repo), in two light requests per repo. Click one to exhume it fully.
- **Badge**: commit `haunted-badge.svg` next to your README and paste the snippet.

## Run it from source

```bash
npm install
npm test                 # unit + property-based tests
npm run build            # builds the MCP server to dist/
npm run snapshot         # rebuild the packed histories in web/public/data
npm run web:dev          # the spirit board on localhost
npm run web:build        # static site in web/dist
```

Requires Node 20+ and git.

## How it works

- `src/core` is pure TypeScript with no I/O. It parses `git log --name-status`, replays history oldest to newest (so renames are followed), and scores each file.
- **Ghost**: an author with no commit in 365 days. **Decay**: `0.6 * (1 - exp(-days/540)) + 0.4 * share of commits by ghosts`, always in [0,1]. **Bus factor**: fewest authors covering half the commits. **Haunted**: rewritten at least twice as often as the median file, with decay of 0.55 or more.
- `src/mcp` is the only code that shells out to git, with an argument array.
- `web` is Vite and vanilla TypeScript. It runs the same core in the browser against packed JSON snapshots, so hosting is static and free.

## The `.kiro` folder

- `steering/`: product rules, tech rules, the visual language, and a note telling Kiro to consult Exhume before rewriting a file.
- `specs/`: requirements, design and tasks for the history engine, MCP server, spirit board, resurrect bundle, share and compare, product core, PR action and viewer polish.
- `hooks/`: a haunted-file guard (asks Exhume about a file as you save it), a purity check for `src/core`, a manual crypt refresh, and the ghost writer (drafts a resurrection spec for a dead module on demand).
- `settings/mcp.json`: wires Exhume into Kiro for this repo.

## Limits

Squash-merge repos hide who really wrote what, and linked-issue detection reads commit subjects only. Live mode reads at most 100 commits per repo from the GitHub API; the crypt snapshots carry full history.

## License

MIT

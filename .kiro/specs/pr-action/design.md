# Design: PR action

- `action.yml` at repo root (composite or node20 runs). Use `runs: using: node20, main: action/dist/index.cjs`. Branding icon/color set. Inputs: github-token (default ${{ github.token }}), fail-on-curse, max-files (default 15).
- Source in `action/src/main.ts`; pure comment-building function `buildComment(commits, changedPaths, now)` in `src/core/pr.ts` (export from core index) so it is unit-tested. main.ts does the I/O: run git log with GIT_LOG_ARGS via child_process (see src/mcp/repo.ts for how history is loaded), `git diff --name-only base...head`, read event payload from GITHUB_EVENT_PATH, call the REST API with fetch (list issue comments, create or patch).
- Detect shallow clones with `git rev-parse --is-shallow-repository`.
- Build script `npm run build:action` bundles with esbuild (platform node, target node20, format cjs) into action/dist/index.cjs. Commit the bundle.
- Workflow `.github/workflows/exhume.yml` in this repo dogfoods it on pull_request with `uses: ./` and `permissions: pull-requests: write, contents: read`, checkout fetch-depth 0.

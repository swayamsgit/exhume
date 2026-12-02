# Requirements: PR action

1. WHEN a pull request changes files THE ACTION SHALL comment on the PR listing each changed file that is haunted or restless (from curseList/analysis on the repo's full history), with its curse score, decay, bus factor, departed owners, and who to ask (living contributors first).
2. WHEN every changed file is healthy THE ACTION SHALL post a short all-clear comment, not stay silent.
3. WHEN the action runs again on the same PR THE ACTION SHALL update its existing comment (identified by a hidden marker) instead of adding a new one.
4. THE ACTION SHALL be usable as `uses: swayamsgit/exhume@v1` with no install step for the user: a single bundled file `action/dist/index.cjs` (built with esbuild, committed), Node 20, only GITHUB_TOKEN, no network calls other than api.github.com.
5. THE ACTION SHALL have a local dry-run mode (`--dry-run --repo <path> --base <sha> --head <sha>`) that prints the comment body and does no network writes, so it can be tested without GitHub.
6. THE ACTION SHALL fail soft: a shallow checkout yields a clear comment/log telling the user to set `fetch-depth: 0`, never a crash.
7. Optional input `fail-on-curse` (number, default off): when set and any changed file scores at or above it, the check fails after commenting.

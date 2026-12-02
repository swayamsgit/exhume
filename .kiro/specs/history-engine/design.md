# Design: history engine

## Overview
`src/core` is pure TypeScript with no I/O. `gitlog.ts` parses, `analysis.ts` computes, `bundle.ts` writes specs, `pack.ts` shrinks a history for the browser.

## Data model
`Commit { sha, author, date, subject, changes[] }`, `FileChange { path, kind: A|M|D|R, from? }`, `FileHistory { path, alive, firstTouched, lastTouched, commits, authors, shas }`.

## Decisions
- **Replay oldest to newest.** Renames need order, so `buildFileIndex` sorts first. This is what makes Requirement 2.2 true by construction.
- **Decay = 0.6 * age + 0.4 * orphaned.** Age is `1 - exp(-days / 540)` (smooth, bounded, monotonic). Orphaned is the share of commits written by ghosts. Both are in [0,1], so the blend is too.
- **Bus factor** is the smallest set of authors covering half the commits.
- **Haunted** means churn at least twice the median file and decay of 0.55 or more. Restless is one of the two.
- **Turning point**: a commit that touched 8 or more files, or a revert.

## Testing
Property tests (fast-check) for decay range and monotonicity, bus factor bounds, and order independence of the file index. Example tests for parsing and rename following.

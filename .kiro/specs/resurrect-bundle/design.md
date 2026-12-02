# Design: resurrect bundle

`resurrectBundle(commits, prefix)` in `src/core/bundle.ts`.

1. Select commits that touched anything under the prefix.
2. Rank them by subject length plus files touched in the module, take the top eight, and sort them by date. These are the "intent" commits.
3. Requirements: one per intent commit, in EARS style (WHEN / THEN / SHALL), each citing sha and date.
4. Design: authors (with departed flags), bus factor, biggest files, the decision trail, and removed files.
5. Tasks: confirm intent, write characterization tests, decide on each removed file, rebuild.
6. Steering: an `inclusion: always` note so Kiro reads the decisions before it edits.

Same function powers the viewer button and the MCP tool, so the output is identical in both.

---
inclusion: always
---
# Exhume: product

Exhume answers one question about any codebase: **why is this here, and who knew?**

It reads git history and turns it into three things:
1. An MCP server so Kiro can ask a repo's past questions while it works.
2. A viewer (the spirit board) so a human can see where a repo is dead, orphaned, or haunted.
3. A "resurrect" bundle: a Kiro spec and steering note generated from history, so a dead module can be revived with its original intent.

## Rules we hold to
- Deterministic only. No model is called at runtime and no paid API is used. Kiro's own model does the reasoning inside Kiro.
- Every claim shown to a user must trace to a commit. If history cannot answer, say so.
- Public repos only. The viewer never asks for a login and never stores anything.
- Words: "ghost" is an author with no commit in a year. "Haunted" is a file rewritten often whose writers are gone. "Buried" is a deleted file. Do not invent other terms.

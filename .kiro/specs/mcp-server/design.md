# Design: MCP server

Stdio server built on `@modelcontextprotocol/sdk`. One module (`src/mcp/index.ts`) registers the tools; `repo.ts` runs `git log` through `execFile` and hands the text to the core parser.

Each tool: validate input with zod, load commits, call a pure core function, format a few lines of text. Errors come back as `isError` results.

`resurrect_bundle` returns four documents in one reply so Kiro can write them to `.kiro/specs/` and `.kiro/steering/` itself.

Not done on purpose: caching (git is fast enough at this size), write tools, remote repos.

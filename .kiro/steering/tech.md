---
inclusion: always
---
# Exhume: tech

- TypeScript, strict mode, ES modules, Node 20+.
- `src/core` is pure: no file system, no network, no DOM. Both the MCP server and the viewer import it, so analysis can never drift between them.
- `src/mcp` is the only place that shells out to `git`. Use `execFile`, never a shell string.
- `web` is Vite + vanilla TypeScript and d3-hierarchy. No UI framework. Ship static files; host free (Cloudflare Pages).
- Escape every string that comes from git history before it touches `innerHTML`. Commit messages are untrusted input.
- Tests: vitest. Pure functions in `src/core` get property-based tests with fast-check (decay stays in [0,1], bus factor stays in [1, authors], rename-following is order independent).
- Run `npm test` and `npm run build` before calling a task done.

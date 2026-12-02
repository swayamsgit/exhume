# Requirements: share and compare

1. WHEN a user selects a file, tab, repo or date THE VIEWER SHALL keep the address bar in sync and offer a Copy link button, so every summoned view is a shareable permalink (?repo=&file=&dir=&tab=&at=).
2. WHEN a user wants a README badge THE SYSTEM SHALL generate a self-contained SVG badge ("haunted" label, value like "73 files / 335 departed") for any repo, as a pure function, via the viewer (Download SVG and Copy Markdown buttons) and the CLI (`npm run badge -- <path>`).
3. WHEN a user compares two repos THE SYSTEM SHALL show side by side: commits, files, haunted share, average decay, departed authors, bus-factor-one share, and each repo's top three cursed files. Available as pure function compareRepos, an MCP tool compare_repos (two repo paths), and a Compare tab in the viewer with a second-repo picker over the crypt.
4. WHEN a user wants live mode without the anonymous GitHub rate limit THE VIEWER SHALL offer an optional GitHub token field. The token SHALL stay in the browser (sessionStorage), SHALL only ever be sent to api.github.com in the Authorization header, SHALL be clearable, and SHALL raise live mode to 100 commits.

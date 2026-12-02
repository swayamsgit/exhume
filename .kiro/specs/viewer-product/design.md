# Design: viewer product polish

- Split new UI into modules under `web/src/` (landing.ts, seance.ts, trend.ts, states.ts, card.ts) instead of growing main.ts further; main.ts wires tabs and state. Tab strip may scroll horizontally on narrow widths; labels stay short.
- Landing reads `data/index.json`; haunted share per card computed lazily on hover/first paint from the packed file only if cheap, otherwise omit the stat rather than fake it.
- Trend chart: d3-scale, d3-shape, d3-axis if already installed, otherwise draw axes by hand; no new heavy dependencies.
- Share card uses an offscreen canvas and the system mono font stack already used by the viewer.
- Errors: a typed `ViewerError` (kind: invalid | notFound | rateLimit | network | empty) mapped to panel copy in states.ts. fetchGithubHistory errors must be classified without string-matching UI text where possible (status codes).

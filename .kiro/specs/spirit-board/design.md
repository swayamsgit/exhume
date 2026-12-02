# Design: spirit board

Vite + vanilla TypeScript. `main.ts` holds a small state object and re-renders the map and the board. d3-hierarchy lays out the treemap; SVG draws it. The history engine runs in the browser from packed JSON snapshots in `web/public/data`, so hosting is static and free.

Layout: map on the left, board on the right (440px). Two tabs on the board: Summon and The departed.

Visual rules live in `.kiro/steering/design-language.md`. One animation only: the slow breath on the 25 most haunted cells.

Known limits: only repos in the crypt can be opened; live GitHub mode is a later task.

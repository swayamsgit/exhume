# Requirements: spirit board (viewer)

## Introduction
A person should see where a codebase is dead in one glance, then ask any file why it exists.

### Requirement 1: the map
#### Acceptance criteria
1. The viewer SHALL draw every file as a treemap cell sized by how often it was rewritten and tinted by decay.
2. Deleted files SHALL be hidden by default and shown as dashed outlines on request.
3. The most haunted files SHALL be marked; no more than 25 at once.
4. Colour SHALL be ranked by percentile so an old repo still shows contrast.

### Requirement 2: summon
#### Acceptance criteria
1. WHEN a file is clicked THEN the board SHALL show a one-sentence verdict, birth, last touch, spirits with bus factor, turning points, linked issues and a rewrite timeline.
2. WHEN a folder label is clicked THEN the board SHALL show the same for the folder.
3. A file SHALL be reachable by search without the mouse.

### Requirement 3: the departed
#### Acceptance criteria
1. A tab SHALL list authors who never came back and show last words, favourite haunts and final commits for the selected one.

### Requirement 4: trust
#### Acceptance criteria
1. Every string from git history SHALL be escaped before it is rendered.
2. The viewer SHALL work with no login and store nothing.
3. A repo, file and folder SHALL be linkable by URL.

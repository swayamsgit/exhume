# Requirements: MCP server

## Introduction
Kiro should be able to ask a repository's history questions while it works, through the Model Context Protocol, without sending the code anywhere.

### Requirement 1: tools
**User story:** As a developer using Kiro, I want it to call history tools, so its changes respect why the code is the way it is.

#### Acceptance criteria
1. The server SHALL expose `ghosts`, `why_exists`, `hotspots`, `bus_factor`, `time_travel`, `last_words` and `resurrect_bundle`.
2. WHEN a tool is called THEN it SHALL read the repo from the `repo` argument, then `EXHUME_REPO`, then the working directory.
3. Each tool SHALL return short plain text that Kiro can quote.

### Requirement 2: safe failure
#### Acceptance criteria
1. IF the path is not a git repo, or has no commits THEN the tool SHALL return an error result that says what to fix, and the server SHALL stay up.
2. IF a file or author is unknown THEN the tool SHALL say so rather than guess.
3. The server SHALL call git with an argument array, never a shell string.

### Requirement 3: no side effects
#### Acceptance criteria
1. The server SHALL only read. It SHALL NOT write to the repo or the network.
2. Read-only tools MAY be auto-approved in Kiro's MCP settings.

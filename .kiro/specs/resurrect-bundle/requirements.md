# Requirements: resurrect bundle

## Introduction
Reviving a dead module starts with knowing what it was for. Exhume writes that down as a Kiro spec from history.

### Requirement 1: spec from history
**User story:** As a developer, I want a ready spec for reviving a folder, so Kiro starts from the original intent.

#### Acceptance criteria
1. WHEN a folder or file is chosen THEN the bundle SHALL contain `requirements.md`, `design.md`, `tasks.md` and a steering note.
2. Every requirement SHALL cite the commit it came from.
3. The bundle SHALL list who wrote the module, flag departed authors, and state the bus factor.
4. IF files under the module were deleted THEN the tasks SHALL ask whether each should come back.

### Requirement 2: honest output
#### Acceptance criteria
1. The bundle SHALL say that it is generated from history and must be checked.
2. Long commit subjects SHALL be clipped, not dropped.
3. No model SHALL be called to write it.

### Requirement 3: delivery
#### Acceptance criteria
1. The viewer SHALL show each document, with copy and download, and the path to save it at.
2. The MCP tool SHALL return the same four documents in one reply.

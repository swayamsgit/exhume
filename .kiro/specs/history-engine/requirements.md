# Requirements: history engine

## Introduction
The history engine turns a list of commits into facts about files and people. It is the only analysis code in Exhume, and it is shared by the MCP server and the viewer.

## Requirements

### Requirement 1: parse git history
**User story:** As a developer, I want `git log` output turned into structured commits, so every tool reads the same data.

#### Acceptance criteria
1. WHEN `git log --name-status` output is given THEN the parser SHALL return one commit per record with sha, author, date, subject and file changes.
2. WHEN a change is a rename THEN the parser SHALL keep both the old and new path.
3. IF a record is malformed THEN the parser SHALL skip it and keep the rest.

### Requirement 2: follow a file through renames
**User story:** As a maintainer, I want a moved file to keep its whole past.

#### Acceptance criteria
1. WHEN a file is renamed THEN its history SHALL continue under the new path with the old commits attached.
2. WHEN commits arrive in any order THEN the result SHALL be identical.
3. WHEN the last change to a file is a delete THEN the file SHALL be marked not alive.

### Requirement 3: identify departed authors
**User story:** As a new maintainer, I want to know who has left, so I know whose knowledge is gone.

#### Acceptance criteria
1. WHEN an author's last commit is older than the threshold THEN they SHALL be reported as a ghost with days silent.
2. The default threshold SHALL be 365 days.

### Requirement 4: score decay and bus factor
#### Acceptance criteria
1. Decay SHALL always be between 0 and 1.
2. Decay SHALL never decrease as a file gets older, all else equal.
3. Decay SHALL be higher when more of a file's history was written by ghosts.
4. Bus factor SHALL be between 1 and the number of authors, and 0 for an empty history.

### Requirement 5: explain a file
#### Acceptance criteria
1. WHEN asked why a file exists THEN the engine SHALL return its first commit, last commit, turning points, authors and linked issue or PR numbers.
2. The engine SHALL NOT invent a reference that is not in a commit subject.

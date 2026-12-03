# Requirements: graveyard scan

Raising one repo answers for one repo. This spec answers for a whole owner: which of their repos is the deepest grave.

1. WHEN a visitor enters a GitHub user or org THE SYSTEM SHALL list that owner's public, non-fork repos, most recently pushed first, capped at 12.
2. THE SCAN SHALL stay inside GitHub's anonymous rate budget: at most two requests per repo (commit vitals from the commits endpoint's Link header, contributor weights from the contributors endpoint), never the one-request-per-commit history fetch.
3. THE SYSTEM SHALL rank repos by a burial score: 65% how long the repo has been silent (two years of silence is a full grave), 35% how few contributors carry half the commits.
4. WHEN a repo cannot be read THE SYSTEM SHALL mark it and continue; WHEN the primary rate budget is spent THE SYSTEM SHALL stop the walk and keep the rows already read.
5. WHEN a visitor clicks a ranked repo THE SYSTEM SHALL raise it with the full exhumation.

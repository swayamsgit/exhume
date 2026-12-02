# Requirements: grave tools

Exhume can already summon one file. This spec adds repo-wide tools for deciding what to do about the dead.

1. WHEN a maintainer asks for the riskiest files THE SYSTEM SHALL rank files by a curse score that combines haunting level, decay, bus factor one, and how often the file was rewritten, and return the top N with the reason for each score.
2. WHEN a maintainer asks about a departed author THE SYSTEM SHALL return an obituary: first and last commit dates, commit count, the files they still solely own, their last words, and how long they have been gone.
3. WHEN a contributor asks who to ask about a file THE SYSTEM SHALL return living contributors ranked by how much of the file they touched, and the departed authors who matter, marked as departed.
4. WHEN a maintainer wants to share the findings THE SYSTEM SHALL produce a HAUNTED.md report (summary, curse list, obituaries of top departed authors) as plain markdown.
5. WHEN the viewer shows a repo THE SYSTEM SHALL let the user scrub a timeline to see the map as of any date, and show a Curse tab and an Obituary for a selected departed author.
6. All of this SHALL live in src/core as pure functions, exposed as MCP tools (curse_list, obituary, who_to_ask, haunted_report) and a CLI (`npm run report -- <path>`).

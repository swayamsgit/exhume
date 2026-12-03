# Requirements: haunt forecast

The Trend tab shows how the haunting grew. This spec makes it say where it is going.

1. WHEN the viewer shows a repo with at least 40 commits THE SYSTEM SHALL extend the trend chart with a dashed forecast of the haunted share, projected a quarter of the series' span past the last sample.
2. WHEN the recent half of the series rises THE SYSTEM SHALL date the point at which half the repo is projected to be haunted, if that point falls within five years.
3. THE FORECAST SHALL be deterministic: a least-squares fit over the recent half of the hauntingSeries data, anchored at the last sample, with every projected share clamped to [0, 1] and the departed count never negative.
4. WHEN the trend falls or holds steady THE SYSTEM SHALL say so in one dry sentence instead of showing a crossing date.
5. THE FORECAST SHALL live in src/core as a pure function (hauntForecast), be rendered by the Trend tab, and be appended to the haunting_series MCP tool's output.

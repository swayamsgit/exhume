# Design: haunt forecast

- `src/core/product.ts`: `hauntForecast(series, futurePoints = 4)` returns `{ points, halfHauntedAt?, trend }` or null for fewer than 4 samples. Fits least-squares slopes for haunted share, bus-factor-one share and departed count over the recent half of the series (max(2, ceil(n/2)) points), anchors at the last sample and projects a quarter of the series span ahead (minimum 30 days). Shares clamp to [0, 1]; departed rounds and clamps at 0. `trend` is steady when the haunted-share slope is under 2 points per year.
- `web/src/trend.ts`: the x-domain extends by the forecast length. The forecast is the same crimson line, dashed, with a dotted divider labelled "now" and an italic future year on the axis. The verdict under the chart is one sentence with one amber phrase: a crossing date, "still rising", "receding" or "holds steady".
- `src/mcp/index.ts`: haunting_series appends the projected points as `(forecast)` lines plus the trend and crossing date.
- Tests: rising series forecasts higher and dates a crossing; falling has no crossing; flat is steady; a fast-check property keeps every projection in range.

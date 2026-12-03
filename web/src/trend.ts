/**
 * trend.ts – Trend tab: d3 line chart of hauntingSeries data.
 *
 * Uses d3-shape line generator via inline math (no extra imports beyond
 * what's already installed: d3-hierarchy is in devDeps, but d3-shape/d3-scale
 * are not). We draw axes and paths by hand to avoid adding heavy deps.
 *
 * The chart has three series:
 *   1. haunted share (0–1, left axis)
 *   2. bus-factor-one share (0–1, left axis)
 *   3. departed authors (count, normalised to right axis for display)
 *
 * Click a point → fires onScrub(isoDate).
 */
import { hauntingSeries, hauntForecast, type Commit, type HauntingPoint, type HauntForecast } from "../../src/core/index.js";

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]!);
}

function day(iso: string): string { return iso.slice(0, 10); }
function year(iso: string): string { return iso.slice(0, 4); }

// Thermal palette
const COLOR_HAUNTED  = "#ff3d6e"; // accent crimson
const COLOR_BF1      = "#ffb12e"; // amber
const COLOR_DEPARTED = "#7a54a8"; // cool magenta

const MARGIN = { top: 18, right: 40, bottom: 36, left: 44 };

/** Build an SVG polyline path string from x,y pixel pairs. */
function linePath(points: [number, number][]): string {
  if (!points.length) return "";
  return points.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
}

/** Left-axis tick values for 0–1 scale. */
const LEFT_TICKS = [0, 0.25, 0.5, 0.75, 1.0];

function formatPct(v: number): string {
  return `${Math.round(v * 100)}%`;
}

/**
 * Render the trend chart SVG markup.
 * `width` and `height` are the total SVG dimensions.
 */
export function trendSvg(
  data: HauntingPoint[],
  width: number,
  height: number,
  forecast?: HauntForecast | null,
): string {
  if (!data.length) return `<text x="${width / 2}" y="${height / 2}" text-anchor="middle" fill="#7a54a8" font-size="13">No data</text>`;

  const W = width - MARGIN.left - MARGIN.right;
  const H = height - MARGIN.top - MARGIN.bottom;

  // When a forecast is present the x-domain extends past the last sample so
  // the projection has room to run.
  const futN = forecast && forecast.points.length ? forecast.points.length : 0;
  const totalN = data.length + futN;
  const xScale = (i: number): number => MARGIN.left + (totalN > 1 ? (i / (totalN - 1)) * W : W / 2);
  const yLeft  = (v: number): number => MARGIN.top + (1 - v) * H;

  // Departed: normalise against max so it fits on the same 0–1 canvas, right axis
  const maxDep = Math.max(...data.map((d) => d.departedCount), 1);
  const yRight = (v: number): number => yLeft(v / maxDep);

  // Build polyline paths
  const hauntedPath  = linePath(data.map((d, i) => [xScale(i), yLeft(d.hauntedShare)]));
  const bf1Path      = linePath(data.map((d, i) => [xScale(i), yLeft(d.busFactorOneShare)]));
  const depPath      = linePath(data.map((d, i) => [xScale(i), yRight(d.departedCount)]));

  // X-axis labels: first, mid, last
  const xLabels = [0, Math.floor((data.length - 1) / 2), data.length - 1]
    .filter((i, idx, arr) => arr.indexOf(i) === idx)
    .map((i) => `<text x="${xScale(i).toFixed(1)}" y="${MARGIN.top + H + 20}" text-anchor="middle" font-size="10" fill="#7a54a8">${esc(year(data[i].date))}</text>`);

  // Left axis ticks (haunted / bf1 scale)
  const leftTicks = LEFT_TICKS.map((v) => {
    const y = yLeft(v).toFixed(1);
    return `<line x1="${MARGIN.left - 4}" x2="${MARGIN.left}" y1="${y}" y2="${y}" stroke="#2a1a6e"/>
    <text x="${MARGIN.left - 6}" y="${parseFloat(y) + 4}" text-anchor="end" font-size="9" fill="#7a54a8">${formatPct(v)}</text>`;
  }).join("");

  // Right axis ticks for departed count (0, max/2, max)
  const rightTickVals = [0, Math.round(maxDep / 2), maxDep];
  const rightTicks = rightTickVals.map((v) => {
    const y = yRight(v).toFixed(1);
    const rx = MARGIN.left + W;
    return `<line x1="${rx}" x2="${rx + 4}" y1="${y}" y2="${y}" stroke="#2a1a6e"/>
    <text x="${rx + 6}" y="${parseFloat(y) + 4}" text-anchor="start" font-size="9" fill="#7a54a8">${v}</text>`;
  }).join("");

  // Forecast: dashed continuation of the haunted line past the last sample
  let forecastMarks = "";
  if (futN && forecast) {
    const anchor: [number, number] = [xScale(data.length - 1), yLeft(data.at(-1)!.hauntedShare)];
    const futPts: [number, number][] = forecast.points.map((p, i) => [xScale(data.length + i), yLeft(p.hauntedShare)]);
    forecastMarks = `<line x1="${anchor[0].toFixed(1)}" x2="${anchor[0].toFixed(1)}" y1="${MARGIN.top}" y2="${MARGIN.top + H}" stroke="#2a1a6e" stroke-dasharray="2 3"/>
<text x="${anchor[0].toFixed(1)}" y="${MARGIN.top - 6}" text-anchor="middle" font-size="9" fill="#7a54a8">now</text>
<path d="${linePath([anchor, ...futPts])}" fill="none" stroke="${COLOR_HAUNTED}" stroke-width="2" stroke-dasharray="5 3" opacity="0.85" class="trend-line"/>
${futPts.map((p) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2" fill="${COLOR_HAUNTED}" opacity="0.7"/>`).join("")}
<text x="${futPts.at(-1)![0].toFixed(1)}" y="${MARGIN.top + H + 20}" text-anchor="middle" font-size="10" fill="#7a54a8" font-style="italic">${esc(year(forecast.points.at(-1)!.date))}?</text>`;
  }

  // Interactive dots (hit targets)
  const dots = data.map((d, i) => `<circle class="trend-dot" cx="${xScale(i).toFixed(1)}" cy="${yLeft(d.hauntedShare).toFixed(1)}" r="5" fill="transparent" stroke="transparent" data-idx="${i}" data-date="${esc(d.date)}" data-haunted="${d.hauntedShare.toFixed(3)}" data-bf1="${d.busFactorOneShare.toFixed(3)}" data-dep="${d.departedCount}"/>`).join("");

  return `
<line x1="${MARGIN.left}" x2="${MARGIN.left + W}" y1="${MARGIN.top + H}" y2="${MARGIN.top + H}" stroke="#2a1a6e"/>
<line x1="${MARGIN.left}" x2="${MARGIN.left}" y1="${MARGIN.top}" y2="${MARGIN.top + H}" stroke="#2a1a6e"/>
${leftTicks}
${rightTicks}
${xLabels.join("")}
<path d="${hauntedPath}" fill="none" stroke="${COLOR_HAUNTED}" stroke-width="2" class="trend-line"/>
<path d="${bf1Path}" fill="none" stroke="${COLOR_BF1}" stroke-width="2" class="trend-line"/>
<path d="${depPath}" fill="none" stroke="${COLOR_DEPARTED}" stroke-width="1.5" stroke-dasharray="4 2" class="trend-line"/>
${forecastMarks}
${dots}`;
}

/** Build the legend HTML for the trend chart. */
function legendHtml(hasForecast: boolean): string {
  return `<div class="trend-legend">
    <span class="trend-leg" style="--lc:${COLOR_HAUNTED}">Haunted share</span>
    <span class="trend-leg" style="--lc:${COLOR_BF1}">Bus-factor-1 share</span>
    <span class="trend-leg trend-leg--dash" style="--lc:${COLOR_DEPARTED}">Departed authors (right axis)</span>
    ${hasForecast ? `<span class="trend-leg trend-leg--dash" style="--lc:${COLOR_HAUNTED}">Forecast</span>` : ""}
  </div>`;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function monthYear(iso: string): string {
  return `${MONTHS[parseInt(iso.slice(5, 7), 10) - 1]} ${iso.slice(0, 4)}`;
}

/** One dry sentence about where the haunting is going. */
function forecastVerdict(data: HauntingPoint[], forecast: HauntForecast): string {
  const last = data.at(-1)!;
  if (forecast.trend === "falling") return `The haunting is <em>receding</em>.`;
  if (forecast.trend === "steady") return `The haunting <em>holds steady</em>.`;
  if (last.hauntedShare >= 0.5) return `More than half the repo is haunted, and it is <em>still rising</em>.`;
  if (forecast.halfHauntedAt) return `If nothing changes, <em>half this repo is haunted by ${monthYear(forecast.halfHauntedAt)}</em>.`;
  return `The haunting is <em>still growing</em>.`;
}

/** Full pane HTML for the Trend tab. */
export function trendPaneHtml(
  commits: Commit[],
  chartWidth = 380,
  chartHeight = 220,
): string {
  if (commits.length < 40) {
    return `<p class="eyebrow">Trend</p>
<p class="verdict">Not enough history.</p>
<p class="meta">The trend chart needs at least <em>40 commits</em> to show meaningful patterns. This repo has ${commits.length}.</p>`;
  }

  const data = hauntingSeries(commits, 16);
  const forecast = hauntForecast(data);

  const svgContent = trendSvg(data, chartWidth, chartHeight, forecast);

  return `<p class="eyebrow">Trend</p>
<p class="verdict">How the haunting grew.</p>
<div class="trend-wrap">
  <svg id="trend-svg" class="trend-svg" viewBox="0 0 ${chartWidth} ${chartHeight}" preserveAspectRatio="xMidYMid meet" width="100%" style="height:${chartHeight}px">
    ${svgContent}
  </svg>
  <div id="trend-tooltip" class="trend-tip" hidden></div>
</div>
${legendHtml(!!forecast)}
${forecast ? `<p class="verdict forecast-verdict">${forecastVerdict(data, forecast)}</p>` : ""}
<p class="meta trend-hint">Click a point to jump the timeline to that date. The dashed run is a straight-line forecast from the recent half of the series.</p>`;
}

/** Wire hover tooltip and click-to-scrub on the trend SVG. */
export function wireTrend(
  pane: HTMLElement,
  data: HauntingPoint[],
  onScrub: (isoDate: string) => void,
): void {
  const svg = pane.querySelector<SVGSVGElement>("#trend-svg");
  const tip = pane.querySelector<HTMLElement>("#trend-tooltip");
  if (!svg || !tip) return;

  svg.querySelectorAll<SVGCircleElement>(".trend-dot").forEach((dot) => {
    dot.addEventListener("mouseenter", (ev) => {
      const idx = parseInt(dot.dataset.idx ?? "0", 10);
      const d = data[idx];
      if (!d) return;
      tip.innerHTML = `<span class="trend-tip-date">${esc(day(d.date))}</span>
        <span>Haunted: ${(d.hauntedShare * 100).toFixed(0)}%</span>
        <span>BF1: ${(d.busFactorOneShare * 100).toFixed(0)}%</span>
        <span>Departed: ${d.departedCount}</span>`;
      tip.hidden = false;
      const svgRect = svg.getBoundingClientRect();
      const x = (ev as MouseEvent).clientX - svgRect.left + 10;
      const y = (ev as MouseEvent).clientY - svgRect.top + 10;
      tip.style.left = `${Math.min(x, svgRect.width - 160)}px`;
      tip.style.top = `${y}px`;
    });
    dot.addEventListener("mouseleave", () => { tip.hidden = true; });
    dot.addEventListener("click", () => {
      onScrub(dot.dataset.date ?? "");
    });
  });
}

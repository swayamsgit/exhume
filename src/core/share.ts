import type { Commit } from "./types.js";
import {
  buildFileIndex,
  buildReport,
  busFactor,
  chronological,
  findGhosts,
  medianCommits,
} from "./analysis.js";
import { curseList, type CurseEntry } from "./grave.js";

// ---------------------------------------------------------------------------
// Badge
// ---------------------------------------------------------------------------

export interface BadgeOpts {
  /** Label on the left side. Defaults to "haunted". */
  label?: string;
  /**
   * Thermal-style colour for the right panel.
   * "low" (<20 % haunted files) → cool blue-grey.
   * "mid" (20–49 %) → amber.
   * "high" (≥50 %) → deep crimson.
   * Default: auto-derived from `hauntedShare`.
   */
  color?: string;
}

export interface BadgeReport {
  /** Number of alive files. */
  files: number;
  /** Number of departed contributors. */
  departed: number;
  /** Share of alive files classified as haunted (0–1). */
  hauntedShare: number;
}

/** Escape text so it is safe inside SVG `<text>` elements. */
function escSvg(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Derive a thermal colour from the haunted share unless the caller supplies one. */
function thermalColor(share: number, override?: string): string {
  if (override) return override;
  if (share >= 0.5) return "#7a1a1a"; // deep crimson – many ghosts
  if (share >= 0.2) return "#b5651d"; // amber – moderate hauntings
  return "#3a5068"; // cool blue-grey – mostly quiet
}

/**
 * Returns a self-contained two-part SVG badge (like shields.io style) that is
 * safe to embed in a README or downloaded as a file.
 *
 * Both `label` and the value string are HTML-escaped; no untrusted input
 * reaches `innerHTML`.
 */
export function badgeSvg(report: BadgeReport, opts?: BadgeOpts): string {
  const label = escSvg(opts?.label ?? "haunted");
  const value = escSvg(`${report.files} files / ${report.departed} departed`);
  const color = thermalColor(report.hauntedShare, opts?.color);

  // Approximate text widths at 11 px with font-weight 600 / 400.
  // Using a simple heuristic: ~6.5 px per character for label, ~6 px for value.
  const lw = Math.max(label.length * 6.5 + 16, 40);
  const vw = Math.max(value.length * 6 + 16, 40);
  const total = lw + vw;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${total}" height="20" role="img" aria-label="${label}: ${value}">
  <title>${label}: ${value}</title>
  <linearGradient id="s" x2="0" y2="100%">
    <stop offset="0" stop-color="#bbb" stop-opacity=".1"/>
    <stop offset="1" stop-opacity=".1"/>
  </linearGradient>
  <clipPath id="r">
    <rect width="${total}" height="20" rx="3" fill="#fff"/>
  </clipPath>
  <g clip-path="url(#r)">
    <rect width="${lw}" height="20" fill="#555"/>
    <rect x="${lw}" width="${vw}" height="20" fill="${color}"/>
    <rect width="${total}" height="20" fill="url(#s)"/>
  </g>
  <g fill="#fff" text-anchor="middle" font-family="DejaVu Sans,Verdana,Geneva,sans-serif" font-size="11">
    <text x="${lw / 2}" y="15" fill="#010101" fill-opacity=".3" aria-hidden="true">${label}</text>
    <text x="${lw / 2}" y="14">${label}</text>
    <text x="${lw + vw / 2}" y="15" fill="#010101" fill-opacity=".3" aria-hidden="true">${value}</text>
    <text x="${lw + vw / 2}" y="14">${value}</text>
  </g>
</svg>`;
}

/**
 * Returns a Markdown image snippet that embeds the badge SVG at `svgUrl`.
 *
 * Example output:
 * `![haunted: 73 files / 12 departed](https://example.com/haunted-badge.svg)`
 */
export function badgeMarkdown(svgUrl: string, report: BadgeReport, label = "haunted"): string {
  const alt = `${label}: ${report.files} files / ${report.departed} departed`;
  return `![${alt}](${svgUrl})`;
}

// ---------------------------------------------------------------------------
// Compare
// ---------------------------------------------------------------------------

export interface RepoStats {
  commits: number;
  files: number;
  hauntedShare: number;
  avgDecay: number;
  departed: number;
  busFactorOneShare: number;
  topCursed: CurseEntry[];
}

export interface CompareResult {
  a: RepoStats;
  b: RepoStats;
  /** One-sentence summary naming the more haunted repo (or "tied"). */
  verdict: string;
}

function repoStats(commits: Commit[], now?: string): RepoStats {
  const chrono = chronological(commits);
  const ref = now ?? chrono.at(-1)?.date ?? new Date().toISOString();
  const report = buildReport(commits, ref);
  const index = buildFileIndex(chrono);
  const ghosts = findGhosts(chrono, ref);

  const alive = report.files.filter((f) => f.alive);
  const haunted = alive.filter((f) => f.haunting === "haunted").length;
  const hauntedShare = alive.length > 0 ? haunted / alive.length : 0;
  const avgDecay = alive.length > 0
    ? alive.reduce((s, f) => s + f.decay, 0) / alive.length
    : 0;

  // Bus-factor-one: files where a single author covers ≥50 % of commits.
  let bfOne = 0;
  for (const f of index.values()) {
    if (!f.alive) continue;
    if (busFactor(f.authors) === 1) bfOne += 1;
  }
  const busFactorOneShare = alive.length > 0 ? bfOne / alive.length : 0;

  const median = medianCommits(index);
  void median; // used internally by curseList

  const topCursed = curseList(commits, 3, ref);

  return {
    commits: commits.length,
    files: alive.length,
    hauntedShare,
    avgDecay,
    departed: ghosts.length,
    busFactorOneShare,
    topCursed,
  };
}

/**
 * Compare two repos by their commit arrays.
 *
 * Both sides are scored at the same `now` reference point (defaults to the
 * later of the two histories' last commits) so the comparison is fair across
 * repos with different cadences.
 *
 * The `verdict` sentence names the more haunted side (higher `hauntedShare`);
 * in a tie it falls back to higher `avgDecay`.
 */
export function compareRepos(
  aCommits: Commit[],
  bCommits: Commit[],
  now?: string,
): CompareResult {
  // Align both sides to the same reference date.
  const ref =
    now ??
    [
      ...chronological(aCommits).slice(-1),
      ...chronological(bCommits).slice(-1),
    ]
      .map((c) => c.date)
      .sort()
      .at(-1) ??
    new Date().toISOString();

  const a = repoStats(aCommits, ref);
  const b = repoStats(bCommits, ref);

  let verdict: string;
  if (a.hauntedShare > b.hauntedShare) {
    verdict = `Repo A is more haunted (${(a.hauntedShare * 100).toFixed(0)} % haunted files vs ${(b.hauntedShare * 100).toFixed(0)} %).`;
  } else if (b.hauntedShare > a.hauntedShare) {
    verdict = `Repo B is more haunted (${(b.hauntedShare * 100).toFixed(0)} % haunted files vs ${(a.hauntedShare * 100).toFixed(0)} %).`;
  } else if (a.avgDecay > b.avgDecay) {
    verdict = `Repos are tied on haunted share; Repo A has higher average decay (${a.avgDecay.toFixed(2)} vs ${b.avgDecay.toFixed(2)}).`;
  } else if (b.avgDecay > a.avgDecay) {
    verdict = `Repos are tied on haunted share; Repo B has higher average decay (${b.avgDecay.toFixed(2)} vs ${a.avgDecay.toFixed(2)}).`;
  } else {
    verdict = "Both repos are equally haunted.";
  }

  return { a, b, verdict };
}

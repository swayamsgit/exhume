/**
 * product.ts – higher-level product features built on top of core analysis.
 *
 * All functions are pure (no I/O, no global fetch, no DOM).
 */
import type { Commit } from "./types.js";
import {
  buildFileIndex,
  busFactor,
  chronological,
  daysBetween,
  findGhosts,
  lastWords,
  medianCommits,
  decayScore,
  hauntingOf,
} from "./analysis.js";
import { curseList, hauntedReport, obituary, whoToAsk } from "./grave.js";
import type { ResurrectBundle } from "./bundle.js";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const day = (iso: string) => iso.slice(0, 10);

const esc = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

// ---------------------------------------------------------------------------
// 1. lastWordsWall
// ---------------------------------------------------------------------------

export interface LastWordsEntry {
  author: string;
  lastCommit: string;  // ISO date
  daysSilent: number;
  message: string;     // final commit subject
  file: string;        // first file touched in the final commit (or "" if none)
}

/**
 * For each departed author, their final commit message, date, and the first
 * file they touched in that commit. Ordered most recent departure first.
 *
 * "Departed" means no commit within the same 365-day threshold used by
 * `findGhosts`.
 */
export function lastWordsWall(
  commits: Commit[],
  limit = 20,
  now?: string,
): LastWordsEntry[] {
  const chrono = chronological(commits);
  const ref = now ?? chrono.at(-1)?.date ?? new Date().toISOString();
  const ghosts = findGhosts(chrono, ref);

  const bySha = new Map(commits.map((c) => [c.sha, c]));

  const entries: LastWordsEntry[] = [];
  for (const ghost of ghosts) {
    const lw = lastWords(commits, ghost.name);
    if (!lw) continue;
    const finalCommit = bySha.get(lw.last.sha) ?? lw.last;
    const file = finalCommit.changes[0]?.path ?? "";
    entries.push({
      author: ghost.name,
      lastCommit: lw.last.date,
      daysSilent: ghost.daysSilent,
      message: lw.last.subject,
      file,
    });
  }

  // Most recent departure first (smallest daysSilent = departed most recently)
  return entries
    .sort((a, b) => a.daysSilent - b.daysSilent)
    .slice(0, limit);
}

// ---------------------------------------------------------------------------
// 2. ifLeaves
// ---------------------------------------------------------------------------

export interface IfLeavesResult {
  author: string;
  orphaned: string[];        // files that would have no living owner
  dropsToOne: string[];      // files whose bus factor drops from >1 to 1
  summary: {
    orphanedCount: number;
    dropsToOneCount: number;
    totalAffected: number;
  };
}

/**
 * Simulate what happens when `author` leaves:
 *  - `orphaned`: alive files currently solely owned by this author
 *  - `dropsToOne`: alive files where removing this author drops bus factor to 1
 */
export function ifLeaves(
  commits: Commit[],
  author: string,
  now?: string,
): IfLeavesResult {
  const chrono = chronological(commits);
  const ref = now ?? chrono.at(-1)?.date ?? new Date().toISOString();
  const index = buildFileIndex(chrono);

  const orphaned: string[] = [];
  const dropsToOne: string[] = [];

  for (const file of index.values()) {
    if (!file.alive) continue;
    if (!(author in file.authors)) continue;

    const otherAuthors: Record<string, number> = {};
    for (const [name, count] of Object.entries(file.authors)) {
      if (name !== author) otherAuthors[name] = count;
    }

    const hasOthers = Object.keys(otherAuthors).length > 0;
    if (!hasOthers) {
      orphaned.push(file.path);
      continue;
    }

    const before = busFactor(file.authors);
    const after = busFactor(otherAuthors);
    // "drops to one" means: wasn't 1 before, becomes 1 after
    if (before > 1 && after === 1) {
      dropsToOne.push(file.path);
    }
  }

  void ref; // ref not needed for pure ownership analysis

  return {
    author,
    orphaned,
    dropsToOne,
    summary: {
      orphanedCount: orphaned.length,
      dropsToOneCount: dropsToOne.length,
      totalAffected: orphaned.length + dropsToOne.length,
    },
  };
}

// ---------------------------------------------------------------------------
// 3. hauntingSeries
// ---------------------------------------------------------------------------

export interface HauntingPoint {
  date: string;             // ISO date of this sample
  hauntedShare: number;     // 0–1 fraction of alive files that are haunted
  departedCount: number;    // number of departed authors at this point
  busFactorOneShare: number; // 0–1 fraction of alive files with bus factor 1
}

/**
 * Evenly spaced snapshots across the repo's life. At each point, replay
 * history up to that date and compute stats using the same logic as the
 * real-time report.
 */
export function hauntingSeries(
  commits: Commit[],
  points = 12,
): HauntingPoint[] {
  const chrono = chronological(commits);
  if (chrono.length === 0) return [];

  const start = Date.parse(chrono[0].date);
  const end = Date.parse(chrono.at(-1)!.date);

  // Need at least 2 points; if repo spans <2 days, all points land on the same date
  const n = Math.max(2, points);
  const step = end === start ? 0 : (end - start) / (n - 1);

  const result: HauntingPoint[] = [];

  for (let i = 0; i < n; i++) {
    const ts = end === start ? end : start + Math.round(step * i);
    const asOf = new Date(ts).toISOString();

    // Filter commits up to this point (as-of logic identical to timeline scrubber)
    const past = chrono.filter((c) => Date.parse(c.date) <= ts);
    if (past.length === 0) {
      result.push({ date: asOf, hauntedShare: 0, departedCount: 0, busFactorOneShare: 0 });
      continue;
    }

    const index = buildFileIndex(past);
    const ghosts = findGhosts(past, asOf);
    const ghostNames = new Set(ghosts.map((g) => g.name));
    const median = medianCommits(index);

    const alive = [...index.values()].filter((f) => f.alive);
    if (alive.length === 0) {
      result.push({ date: asOf, hauntedShare: 0, departedCount: ghosts.length, busFactorOneShare: 0 });
      continue;
    }

    let hauntedCount = 0;
    let bfOneCount = 0;
    for (const file of alive) {
      const decay = decayScore(file, ghostNames, asOf);
      const haunting = hauntingOf(file, decay, median);
      if (haunting === "haunted") hauntedCount++;
      if (busFactor(file.authors) === 1) bfOneCount++;
    }

    result.push({
      date: asOf,
      hauntedShare: hauntedCount / alive.length,
      departedCount: ghosts.length,
      busFactorOneShare: bfOneCount / alive.length,
    });
  }

  return result;
}


// ---------------------------------------------------------------------------
// 3b. hauntForecast
// ---------------------------------------------------------------------------

export interface HauntForecast {
  /** Projected points beyond the last sample. Dates are in the future. */
  points: HauntingPoint[];
  /** ISO date when the haunted share is projected to reach 0.5, if the trend crosses it within five years. */
  halfHauntedAt?: string;
  /** Direction of the haunted-share trend over the recent half of the series. */
  trend: "rising" | "falling" | "steady";
}

const MS_DAY = 86_400_000;

/** Least-squares slope of ys against xs (both same length). Returns 0 for flat input. */
function slope(xs: number[], ys: number[]): number {
  const n = xs.length;
  if (n < 2) return 0;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let num = 0, den = 0;
  for (let i = 0; i < n; i++) {
    num += (xs[i] - mx) * (ys[i] - my);
    den += (xs[i] - mx) * (xs[i] - mx);
  }
  return den === 0 ? 0 : num / den;
}

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

/**
 * Project where the haunting is going. Fits a line over the recent half of the
 * series (the part that reflects how the repo is treated now) and extends it a
 * quarter of the series' span into the future. Deterministic; no model.
 */
export function hauntForecast(series: HauntingPoint[], futurePoints = 4): HauntForecast | null {
  if (series.length < 4) return null;

  const half = Math.max(2, Math.ceil(series.length / 2));
  const recent = series.slice(-half);
  const xs = recent.map((p) => Date.parse(p.date));
  if (xs[xs.length - 1] === xs[0]) return null;

  const hauntedSlope = slope(xs, recent.map((p) => p.hauntedShare));
  const bf1Slope = slope(xs, recent.map((p) => p.busFactorOneShare));
  const depSlope = slope(xs, recent.map((p) => p.departedCount));

  const last = series.at(-1)!;
  const lastT = Date.parse(last.date);
  const span = lastT - Date.parse(series[0].date);
  const horizon = Math.max(span / 4, MS_DAY * 30);

  // Anchor the projection at the last sample so the dashed line continues it.
  const points: HauntingPoint[] = [];
  for (let i = 1; i <= futurePoints; i++) {
    const t = lastT + (horizon * i) / futurePoints;
    const dt = t - lastT;
    points.push({
      date: new Date(t).toISOString(),
      hauntedShare: clamp01(last.hauntedShare + hauntedSlope * dt),
      busFactorOneShare: clamp01(last.busFactorOneShare + bf1Slope * dt),
      departedCount: Math.max(0, Math.round(last.departedCount + depSlope * dt)),
    });
  }

  const perYear = hauntedSlope * MS_DAY * 365;
  const trend: HauntForecast["trend"] = Math.abs(perYear) < 0.02 ? "steady" : perYear > 0 ? "rising" : "falling";

  let halfHauntedAt: string | undefined;
  if (hauntedSlope > 0 && last.hauntedShare < 0.5) {
    const tCross = lastT + (0.5 - last.hauntedShare) / hauntedSlope;
    if (tCross - lastT <= MS_DAY * 365 * 5) halfHauntedAt = new Date(tCross).toISOString();
  }

  return { points, halfHauntedAt, trend };
}

// ---------------------------------------------------------------------------
// 4. seance
// ---------------------------------------------------------------------------

export type SeanceIntent =
  | "ifLeaves"
  | "lastWords"
  | "whoToAsk"
  | "whyExists"
  | "curseList"
  | "departed"
  | "busFactor"
  | "unknown";

export interface SeanceResult {
  intent: SeanceIntent;
  answer: string;
  citations: string[]; // commit SHAs, file paths, or author names from the data
}

/**
 * Deterministic keyword router. No LLM, no network. Recognises intent by
 * keywords, then extracts file paths (longest match, then basename) and author
 * names from the question before answering from the data.
 */
export function seance(
  commits: Commit[],
  question: string,
  now?: string,
): SeanceResult {
  const chrono = chronological(commits);
  const ref = now ?? chrono.at(-1)?.date ?? new Date().toISOString();
  const q = question.toLowerCase();

  // Build lookup sets for files and authors
  const index = buildFileIndex(chrono);
  const knownPaths = [...index.keys()];
  const knownAuthors = new Set<string>();
  for (const c of commits) knownAuthors.add(c.author);

  // --- file extraction: longest match first, then basename ---
  function extractFile(): string | undefined {
    // Try longest path match by scanning each known path against the question
    let bestPath: string | undefined;
    let bestLen = 0;
    for (const p of knownPaths) {
      if (q.includes(p.toLowerCase()) && p.length > bestLen) {
        bestPath = p;
        bestLen = p.length;
      }
    }
    if (bestPath) return bestPath;

    // Basename match
    for (const p of knownPaths) {
      const base = p.split("/").at(-1)!.toLowerCase();
      if (q.includes(base)) return p;
    }
    return undefined;
  }

  // --- author extraction ---
  function extractAuthor(): string | undefined {
    for (const name of knownAuthors) {
      if (q.includes(name.toLowerCase())) return name;
    }
    return undefined;
  }

  // --- intent routing (order matters: more specific first) ---

  // "if <author> leaves / quits / goes"
  if (/if .*(leaves|quits|goes|left|departed)/.test(q)) {
    const author = extractAuthor();
    if (author) {
      const result = ifLeaves(commits, author, ref);
      const citations: string[] = [author, ...result.orphaned.slice(0, 5), ...result.dropsToOne.slice(0, 5)];
      const orphanList = result.orphaned.slice(0, 5).map((p) => `  - ${p}`).join("\n");
      const dropList = result.dropsToOne.slice(0, 5).map((p) => `  - ${p}`).join("\n");
      const answer = [
        `If ${author} leaves:`,
        `  ${result.summary.orphanedCount} file(s) would become orphaned (no other owner):`,
        orphanList || "    (none)",
        `  ${result.summary.dropsToOneCount} file(s) would drop to bus factor 1:`,
        dropList || "    (none)",
      ].join("\n");
      return { intent: "ifLeaves", answer, citations };
    }
  }

  // "last words / final / goodbye / farewell"
  if (/last words|final commit|goodbye|farewell|last message/.test(q)) {
    const author = extractAuthor();
    if (author) {
      const lw = lastWords(commits, author);
      if (!lw) return { intent: "lastWords", answer: `No commits found by "${author}".`, citations: [] };
      const citations = [lw.last.sha, ...lw.favoriteFiles.slice(0, 3)];
      const answer = `${lw.author}'s last commit was on ${day(lw.last.date)}: "${lw.last.subject}"\nFavourite files: ${lw.favoriteFiles.join(", ")}`;
      return { intent: "lastWords", answer, citations };
    }
    // No author: show the wall
    const wall = lastWordsWall(commits, 5, ref);
    if (!wall.length) return { intent: "lastWords", answer: "No departed authors found.", citations: [] };
    const citations = wall.map((e) => e.author);
    const answer = "Last words from departed authors:\n" + wall.map((e) => `  ${e.author} (${day(e.lastCommit)}): "${e.message}"`).join("\n");
    return { intent: "lastWords", answer, citations };
  }

  // "who owns / who wrote / who should i ask / who knows"
  if (/who (owns|wrote|should (i |we )?ask|knows|is responsible)/.test(q)) {
    const file = extractFile();
    if (file) {
      const contributors = whoToAsk(commits, file, ref);
      const citations = [file, ...contributors.slice(0, 3).map((c) => c.name)];
      const lines = contributors
        .slice(0, 5)
        .map((c) => `  ${c.departed ? "[departed] " : ""}${c.name}: ${Math.round(c.share * 100)}%`);
      const answer = `Who to ask about ${file}:\n${lines.join("\n")}`;
      return { intent: "whoToAsk", answer, citations };
    }
  }

  // "why" with a file → whyExists-style answer from the index
  if (/\bwhy\b/.test(q)) {
    const file = extractFile();
    if (file) {
      const fh = index.get(file);
      const bySha = new Map(commits.map((c) => [c.sha, c]));
      const born = fh ? bySha.get(fh.shas[0]) : undefined;
      const citations: string[] = [file];
      if (born) citations.push(born.sha);
      const answer = fh
        ? [
            `${file} was first touched on ${day(fh.firstTouched)}${born ? ` in ${born.sha.slice(0, 7)}: "${born.subject}"` : ""}.`,
            `Last touched ${day(fh.lastTouched)}.`,
            `Authors: ${Object.keys(fh.authors).join(", ")}.`,
          ].join(" ")
        : `No history found for "${file}".`;
      return { intent: "whyExists", answer, citations };
    }
  }

  // "cursed / haunted / risky / worst / most problematic"
  if (/cursed|haunted|risky|worst|most problematic/.test(q)) {
    const list = curseList(commits, 5, ref);
    const citations = list.map((e) => e.path);
    const answer = "Top cursed files:\n" + list.map((e) => `  [${e.score}] ${e.path} – ${e.reason}`).join("\n");
    return { intent: "curseList", answer, citations };
  }

  // "left / departed / gone / quit / no longer active / contributors"
  if (/\b(left|departed|gone|quit|no longer active|ghosts?|who left)\b/.test(q)) {
    const ghosts = findGhosts(chrono, ref);
    const citations = ghosts.slice(0, 10).map((g) => g.name);
    const answer = ghosts.length
      ? `${ghosts.length} departed contributor(s):\n` + ghosts.slice(0, 10).map((g) => `  ${g.name}: silent ${g.daysSilent} days`).join("\n")
      : "No departed contributors found.";
    return { intent: "departed", answer, citations };
  }

  // "bus factor"
  if (/bus factor/.test(q)) {
    const file = extractFile();
    if (file) {
      const fh = index.get(file);
      const bf = fh ? busFactor(fh.authors) : 0;
      const citations = [file];
      return { intent: "busFactor", answer: `Bus factor for ${file}: ${bf}.`, citations };
    }
    // Repo-wide bus factor summary
    let bfOne = 0;
    let total = 0;
    for (const fh of index.values()) {
      if (!fh.alive) continue;
      total++;
      if (busFactor(fh.authors) === 1) bfOne++;
    }
    return {
      intent: "busFactor",
      answer: `${bfOne} of ${total} alive files have bus factor 1.`,
      citations: [],
    };
  }

  // Unknown intent
  const answer = [
    "I don't recognise that question. Here are questions I can answer:",
    "  - Why does <file> exist?",
    "  - Who owns / should I ask about <file>?",
    "  - What is most cursed or haunted?",
    "  - Who has left or is departed?",
    "  - What happens if <author> leaves?",
    "  - What are the last words of departed contributors?",
    "  - What is the bus factor for <file>?",
  ].join("\n");
  return { intent: "unknown", answer, citations: [] };
}

// ---------------------------------------------------------------------------
// 5. hauntedHtml
// ---------------------------------------------------------------------------

/**
 * A self-contained HTML string (no external resources) with the same sections
 * as hauntedReport, styled with the Thermal palette from design-language.md.
 * All repo-derived text is HTML-escaped.
 */
export function hauntedHtml(commits: Commit[], repoName: string, now?: string): string {
  const chrono = chronological(commits);
  const ref = now ?? chrono.at(-1)?.date ?? new Date().toISOString();
  const curses = curseList(commits, 15, ref);
  const ghosts = findGhosts(chrono, ref);
  const index = buildFileIndex(chrono);
  const alive = [...index.values()].filter((f) => f.alive);
  const ghostNames = new Set(ghosts.map((g) => g.name));
  const median = medianCommits(index);

  let hauntedCount = 0;
  let restlessCount = 0;
  for (const file of alive) {
    const decay = decayScore(file, ghostNames, ref);
    const h = hauntingOf(file, decay, median);
    if (h === "haunted") hauntedCount++;
    else if (h === "restless") restlessCount++;
  }

  const deleted = [...index.values()].filter((f) => !f.alive);

  // --- Obituaries section ---
  const obitParts: string[] = [];
  for (const ghost of ghosts.slice(0, 5)) {
    const obit = obituary(commits, ghost.name, ref);
    if (!obit) continue;
    const owned = obit.solelyOwned.slice(0, 5).map((p) => `<li><code>${esc(p)}</code></li>`).join("");
    const subjects = obit.lastSubjects.map((s) => `<li>&ldquo;${esc(s)}&rdquo;</li>`).join("");
    obitParts.push(`
      <section class="obit">
        <h3>${esc(obit.author)}</h3>
        <ul>
          <li>Active: ${esc(day(obit.firstCommit))} to ${esc(day(obit.lastCommit))}</li>
          <li>Commits: ${obit.commitCount}</li>
          <li>Silent for ${obit.daysSilent} days</li>
          ${obit.solelyOwned.length ? `<li>Solely owns: <ul>${owned}</ul></li>` : ""}
          ${obit.lastSubjects.length ? `<li>Last words: <ul>${subjects}</ul></li>` : ""}
        </ul>
      </section>`);
  }

  // --- Curse table rows ---
  const curseRows = curses.map((e) => `
    <tr>
      <td class="score">${e.score}</td>
      <td><code>${esc(e.path)}</code></td>
      <td class="haunting haunting--${e.haunting}">${esc(e.haunting)}</td>
      <td class="num">${e.decay.toFixed(2)}</td>
      <td class="num">${e.busFactor}</td>
      <td>${esc(e.reason)}</td>
    </tr>`).join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>HAUNTED – ${esc(repoName)}</title>
<style>
  /* Thermal palette from design-language.md */
  :root {
    --bg:       #07041c;
    --text:     #ffe9b8;
    --hot:      #fff6c8;
    --amber:    #ffb12e;
    --crimson:  #e2335b;
    --magenta:  #6b1a8f;
    --cold:     #140b4a;
    --accent:   #ff3d6e;
  }
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    background: var(--bg);
    color: var(--text);
    font-family: 'Share Tech Mono', 'Courier New', monospace;
    padding: 2rem;
    line-height: 1.6;
  }
  h1 { color: var(--amber); font-size: 1.8rem; letter-spacing: .15em; text-transform: uppercase; margin-bottom: .25rem; }
  h2 { color: var(--amber); font-size: 1rem; letter-spacing: .12em; text-transform: uppercase; margin: 2rem 0 .75rem; border-bottom: 1px solid var(--magenta); padding-bottom: .25rem; }
  h3 { color: var(--accent); font-size: .9rem; letter-spacing: .1em; text-transform: uppercase; margin-bottom: .5rem; }
  code { color: var(--hot); font-size: .85em; }
  .meta { color: var(--amber); font-size: .8rem; letter-spacing: .1em; text-transform: uppercase; margin-bottom: 2rem; }
  .summary { display: flex; gap: 2rem; flex-wrap: wrap; margin-bottom: 1.5rem; }
  .stat { display: flex; flex-direction: column; }
  .stat__label { font-size: .7rem; letter-spacing: .12em; text-transform: uppercase; color: var(--amber); }
  .stat__value { font-size: 2rem; color: var(--hot); }
  table { border-collapse: collapse; width: 100%; font-size: .85rem; }
  thead { color: var(--amber); font-size: .7rem; letter-spacing: .1em; text-transform: uppercase; }
  td, th { padding: .4rem .6rem; text-align: left; border-bottom: 1px solid #1e1a40; }
  .score { color: var(--crimson); font-weight: bold; }
  .num { text-align: right; }
  .haunting--haunted { color: var(--accent); }
  .haunting--restless { color: var(--amber); }
  .haunting--quiet { color: var(--text); }
  .obit { margin-bottom: 1.5rem; }
  ul { margin-left: 1.5rem; }
  li { margin-bottom: .2rem; }
</style>
</head>
<body>
<h1>HAUNTED</h1>
<p class="meta">${esc(repoName)} &middot; Generated ${esc(day(ref))}</p>

<h2>Summary</h2>
<div class="summary">
  <div class="stat"><span class="stat__label">Alive files</span><span class="stat__value">${alive.length}</span></div>
  <div class="stat"><span class="stat__label">Deleted</span><span class="stat__value">${deleted.length}</span></div>
  <div class="stat"><span class="stat__label">Haunted</span><span class="stat__value">${hauntedCount}</span></div>
  <div class="stat"><span class="stat__label">Restless</span><span class="stat__value">${restlessCount}</span></div>
  <div class="stat"><span class="stat__label">Departed</span><span class="stat__value">${ghosts.length}</span></div>
</div>

<h2>Curse List (top 15 by score)</h2>
${curses.length === 0
  ? "<p><em>No cursed files.</em></p>"
  : `<table>
  <thead><tr><th>Score</th><th>File</th><th>Haunting</th><th class="num">Decay</th><th class="num">Bus&nbsp;Factor</th><th>Reason</th></tr></thead>
  <tbody>${curseRows}</tbody>
</table>`}

<h2>Obituaries</h2>
${ghosts.length === 0
  ? "<p><em>No departed contributors.</em></p>"
  : obitParts.join("\n")}

</body>
</html>`;
}

// ---------------------------------------------------------------------------
// 6. resurrectIssueUrl
// ---------------------------------------------------------------------------

const GITHUB_ISSUE_MAX = 6000;

/**
 * Returns a prefilled GitHub new-issue URL built from a resurrect bundle.
 * The combined title + body is kept under 6000 characters in the URL (after
 * encoding); a truncation notice is appended when the body is cut.
 */
export function resurrectIssueUrl(
  repo: string,  // "owner/repo" or full https:// URL
  path: string,
  bundle: ResurrectBundle,
): string {
  // Normalise repo to "owner/repo"
  const slug = repo
    .replace(/^https?:\/\/github\.com\//, "")
    .replace(/\.git$/, "")
    .replace(/\/$/, "");

  const title = `Revive \`${path}\``;
  const TRUNCATION_NOTICE = "\n\n_(Body truncated — see resurrect bundle for full spec.)_";

  let body = bundle.requirements;

  const base = `https://github.com/${slug}/issues/new`;
  const titleEncoded = encodeURIComponent(title);

  // Binary-search the right body length to stay under GITHUB_ISSUE_MAX
  const urlFor = (b: string) =>
    `${base}?title=${titleEncoded}&body=${encodeURIComponent(b)}`;

  const full = urlFor(body);
  if (full.length <= GITHUB_ISSUE_MAX) return full;

  // Need to truncate. Reserve space for the truncation notice.
  const notice = TRUNCATION_NOTICE;
  // Start from the full body, shrink until it fits
  let lo = 0;
  let hi = body.length;
  while (lo < hi) {
    const mid = Math.floor((lo + hi + 1) / 2);
    const candidate = body.slice(0, mid) + notice;
    if (urlFor(candidate).length <= GITHUB_ISSUE_MAX) {
      lo = mid;
    } else {
      hi = mid - 1;
    }
  }
  const truncated = body.slice(0, lo) + notice;
  return urlFor(truncated);
}

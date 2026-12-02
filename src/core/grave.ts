import type { Commit, Ghost } from "./types.js";
import {
  buildFileIndex,
  buildReport,
  busFactor,
  chronological,
  daysBetween,
  findGhosts,
  hauntingOf,
  lastWords,
  medianCommits,
  decayScore,
  type Haunting,
} from "./analysis.js";

export interface CurseEntry {
  path: string;
  score: number;
  haunting: Haunting;
  decay: number;
  busFactor: number;
  commits: number;
  lastTouched: string;
  reason: string;
}

/** Rank alive files by curse score (0–100), descending. */
export function curseList(commits: Commit[], limit = 15, now?: string): CurseEntry[] {
  const chrono = chronological(commits);
  const ref = now ?? chrono.at(-1)?.date ?? new Date().toISOString();
  const index = buildFileIndex(chrono);
  const ghosts = findGhosts(chrono, ref);
  const ghostNames = new Set(ghosts.map((g) => g.name));
  const median = medianCommits(index);

  const entries: CurseEntry[] = [];
  for (const file of index.values()) {
    if (!file.alive) continue;
    const decay = decayScore(file, ghostNames, ref);
    const haunting = hauntingOf(file, decay, median);
    const bf = busFactor(file.authors);

    // Haunting weight: quiet=0, restless=0.5, haunted=1
    const hauntingWeight = haunting === "haunted" ? 1 : haunting === "restless" ? 0.5 : 0;

    // Rewrite component: how many more times than median this file was touched
    const rewriteRatio = median > 0 ? Math.min(1, file.commits / (2 * median)) : 0;

    const score = Math.round(
      40 * hauntingWeight +
      30 * decay +
      20 * (bf === 1 ? 1 : 0) +
      10 * rewriteRatio,
    );

    // Build a one-line reason
    const reasons: string[] = [];
    if (haunting !== "quiet") reasons.push(haunting);
    if (decay >= 0.55) reasons.push(`decay ${decay.toFixed(2)}`);
    if (bf === 1) reasons.push("bus factor 1");
    if (rewriteRatio > 0.5) reasons.push(`${file.commits} rewrites`);
    const reason = reasons.length ? reasons.join(", ") : `decay ${decay.toFixed(2)}`;

    entries.push({ path: file.path, score, haunting, decay, busFactor: bf, commits: file.commits, lastTouched: file.lastTouched, reason });
  }

  return entries.sort((a, b) => b.score - a.score || a.path.localeCompare(b.path)).slice(0, limit);
}

export interface Obituary {
  author: string;
  firstCommit: string;
  lastCommit: string;
  commitCount: number;
  daysSilent: number;
  solelyOwned: string[];
  lastSubjects: string[];
  favoriteFiles: string[];
}

/**
 * Dossier for a departed author: dates, commit count, files they still solely
 * own, and their last words.
 */
export function obituary(commits: Commit[], author: string, now?: string): Obituary | undefined {
  const chrono = chronological(commits);
  const ref = now ?? chrono.at(-1)?.date ?? new Date().toISOString();
  const lw = lastWords(commits, author);
  if (!lw) return undefined;

  const index = buildFileIndex(chrono);
  const solelyOwned: string[] = [];
  for (const file of index.values()) {
    if (!file.alive) continue;
    const authors = Object.keys(file.authors);
    if (authors.length === 1 && authors[0] === author) solelyOwned.push(file.path);
  }

  return {
    author: lw.author,
    firstCommit: lw.first.date,
    lastCommit: lw.last.date,
    commitCount: lw.commits,
    daysSilent: daysBetween(lw.last.date, ref),
    solelyOwned,
    lastSubjects: lw.lastSubjects,
    favoriteFiles: lw.favoriteFiles,
  };
}

export interface Contributor {
  name: string;
  commits: number;
  share: number;
  departed: boolean;
  daysSilent: number;
}

/**
 * Who to ask about a file: living contributors first (ranked by share),
 * followed by departed authors who still matter.
 */
export function whoToAsk(commits: Commit[], path: string, now?: string): Contributor[] {
  const chrono = chronological(commits);
  const ref = now ?? chrono.at(-1)?.date ?? new Date().toISOString();
  const index = buildFileIndex(chrono);
  const file = index.get(path);
  if (!file) return [];

  const ghosts = findGhosts(chrono, ref);
  const ghostMap = new Map(ghosts.map((g) => [g.name, g]));
  const total = Object.values(file.authors).reduce((s, n) => s + n, 0);

  const contributors: Contributor[] = Object.entries(file.authors)
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => {
      const ghost = ghostMap.get(name);
      return {
        name,
        commits: count,
        share: total > 0 ? count / total : 0,
        departed: ghost !== undefined,
        daysSilent: ghost ? ghost.daysSilent : daysBetween(
          chrono.filter((c) => c.author === name).at(-1)?.date ?? ref,
          ref,
        ),
      };
    });

  // Living contributors first, then departed, within each group sorted by share desc
  const living = contributors.filter((c) => !c.departed);
  const departed = contributors.filter((c) => c.departed);
  return [...living, ...departed];
}

/** Full HAUNTED.md markdown report for the repo. */
export function hauntedReport(commits: Commit[], now?: string): string {
  const chrono = chronological(commits);
  const ref = now ?? chrono.at(-1)?.date ?? new Date().toISOString();
  const report = buildReport(commits, now);
  const curses = curseList(commits, 15, now);
  const ghosts = findGhosts(chrono, ref);

  const lines: string[] = [];
  const day = (iso: string) => iso.slice(0, 10);

  // Summary
  const haunted = report.files.filter((f) => f.haunting === "haunted").length;
  const restless = report.files.filter((f) => f.haunting === "restless").length;
  lines.push("# HAUNTED.md");
  lines.push("");
  lines.push(`Generated ${day(ref)}.`);
  lines.push("");
  lines.push("## Summary");
  lines.push("");
  lines.push(`- ${report.files.filter((f) => f.alive).length} alive files, ${report.deleted.length} deleted`);
  lines.push(`- ${haunted} haunted, ${restless} restless`);
  lines.push(`- ${ghosts.length} departed contributor(s)`);
  lines.push("");

  // Curse list
  lines.push("## Curse List (top 15 by score)");
  lines.push("");
  if (curses.length === 0) {
    lines.push("_No cursed files._");
  } else {
    lines.push("| Score | File | Haunting | Decay | Bus Factor | Reason |");
    lines.push("|------:|------|----------|------:|-----------:|--------|");
    for (const e of curses) {
      lines.push(`| ${e.score} | \`${e.path}\` | ${e.haunting} | ${e.decay.toFixed(2)} | ${e.busFactor} | ${e.reason} |`);
    }
  }
  lines.push("");

  // Obituaries for top 5 departed authors
  lines.push("## Obituaries");
  lines.push("");
  if (ghosts.length === 0) {
    lines.push("_No departed contributors._");
  } else {
    for (const ghost of ghosts.slice(0, 5)) {
      const obit = obituary(commits, ghost.name, now);
      if (!obit) continue;
      lines.push(`### ${obit.author}`);
      lines.push("");
      lines.push(`- Active: ${day(obit.firstCommit)} to ${day(obit.lastCommit)}`);
      lines.push(`- Commits: ${obit.commitCount}`);
      lines.push(`- Silent for: ${obit.daysSilent} days`);
      if (obit.solelyOwned.length > 0) {
        lines.push(`- Solely owns: ${obit.solelyOwned.slice(0, 5).map((p) => `\`${p}\``).join(", ")}`);
      }
      if (obit.lastSubjects.length > 0) {
        lines.push(`- Last words: ${obit.lastSubjects.map((s) => `"${s}"`).join("; ")}`);
      }
      lines.push("");
    }
  }

  return lines.join("\n");
}

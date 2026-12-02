/**
 * pr.ts – Pure helpers for the GitHub PR action comment.
 *
 * No I/O, no network, no DOM. The action entry point (action/src/main.ts)
 * handles all I/O; this module only builds the comment body from data.
 */
import type { Commit } from "./types.js";
import { curseList, whoToAsk } from "./grave.js";
import type { CurseEntry, Contributor } from "./grave.js";

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/** Hidden marker so the action can find and update its own comment. */
export const COMMENT_MARKER = "<!-- exhume-pr-action -->";

export interface PrFileReport {
  path: string;
  score: number;
  haunting: CurseEntry["haunting"];
  decay: number;
  busFactor: number;
  reason: string;
  whoToAsk: Contributor[];
}

export interface BuildCommentOptions {
  /** Changed file paths (from `git diff --name-only base...head`). */
  changedPaths: string[];
  /** Full history of the repo (used by curseList and whoToAsk). */
  commits: Commit[];
  /** ISO-8601 timestamp to treat as "now" for ghost detection. */
  now: string;
  /**
   * Maximum number of files to report on. Files beyond this limit are
   * summarised with a trailing note. Default 15.
   */
  maxFiles?: number;
  /** If a file scores at or above this threshold it is flagged. When undefined, no threshold applied. */
  failOnCurse?: number;
}

export interface BuildCommentResult {
  /** Full markdown comment body, including the hidden marker. */
  body: string;
  /** True when any reported file meets or exceeds the failOnCurse threshold. */
  shouldFail: boolean;
  /** The per-file reports, before truncation. */
  reports: PrFileReport[];
}

/**
 * Build the PR comment body from commits and a list of changed file paths.
 *
 * Pure function: takes data, returns a string. The action entry point
 * handles posting the comment to GitHub.
 */
export function buildComment(opts: BuildCommentOptions): BuildCommentResult {
  const { changedPaths, commits, now, maxFiles = 15, failOnCurse } = opts;

  // Build a full curse list once so we can look up scores by path.
  const allCursed = curseList(commits, 500, now);
  const cursedByPath = new Map(allCursed.map((e) => [e.path, e]));

  // For each changed path, find its curse entry and who to ask.
  const reports: PrFileReport[] = [];
  for (const path of changedPaths) {
    const entry = cursedByPath.get(path);
    if (!entry) continue; // path not in history (new file) → healthy by definition
    const contributors = whoToAsk(commits, path, now);
    reports.push({
      path: entry.path,
      score: entry.score,
      haunting: entry.haunting,
      decay: entry.decay,
      busFactor: entry.busFactor,
      reason: entry.reason,
      whoToAsk: contributors,
    });
  }

  // Sort by score descending so the worst files appear first.
  reports.sort((a, b) => b.score - a.score || a.path.localeCompare(b.path));

  // Split into troubled (haunted/restless) and quiet.
  const troubled = reports.filter((r) => r.haunting !== "quiet");
  const quiet = reports.filter((r) => r.haunting === "quiet");

  const shouldFail =
    failOnCurse !== undefined &&
    reports.some((r) => r.score >= failOnCurse);

  const body = renderComment(troubled, quiet, changedPaths, maxFiles, failOnCurse, shouldFail);

  return { body, shouldFail, reports };
}

// ---------------------------------------------------------------------------
// Rendering helpers
// ---------------------------------------------------------------------------

/** Escape markdown table cell content (pipes break tables). */
function escapeMd(s: string): string {
  return s.replace(/\|/g, "\\|").replace(/\n/g, " ");
}

function renderComment(
  troubled: PrFileReport[],
  quiet: PrFileReport[],
  changedPaths: string[],
  maxFiles: number,
  failOnCurse: number | undefined,
  shouldFail: boolean,
): string {
  const lines: string[] = [];

  lines.push(COMMENT_MARKER);
  lines.push("");
  lines.push("## 👻 Exhume — PR history check");
  lines.push("");

  if (troubled.length === 0) {
    // All-clear path (Requirement 2)
    lines.push(
      `✅ **All ${changedPaths.length} changed file(s) are healthy.** No haunted or restless files detected.`,
    );
    lines.push("");
    addFooter(lines, shouldFail, failOnCurse);
    return lines.join("\n");
  }

  // How many troubled files to show before truncating
  const toShow = troubled.slice(0, maxFiles);
  const overflow = troubled.length - toShow.length;

  lines.push(
    `⚠️ **${troubled.length} changed file(s) need attention** (out of ${changedPaths.length} changed).`,
  );
  lines.push("");

  for (const r of toShow) {
    const icon = r.haunting === "haunted" ? "🔴" : "🟡";
    lines.push(`### ${icon} \`${r.path}\``);
    lines.push("");
    lines.push(`| Field | Value |`);
    lines.push(`|-------|-------|`);
    lines.push(`| Curse score | **${r.score}** |`);
    lines.push(`| Haunting | ${r.haunting} |`);
    lines.push(`| Decay | ${r.decay.toFixed(2)} |`);
    lines.push(`| Bus factor | ${r.busFactor} |`);
    lines.push(`| Reason | ${escapeMd(r.reason)} |`);

    if (r.whoToAsk.length > 0) {
      const living = r.whoToAsk.filter((c) => !c.departed);
      const departed = r.whoToAsk.filter((c) => c.departed);
      const displayList = [...living, ...departed].slice(0, 4);
      const names = displayList
        .map((c) => (c.departed ? `~~${c.name}~~` : c.name) + ` (${Math.round(c.share * 100)}%)`)
        .join(", ");
      lines.push(`| Who to ask | ${escapeMd(names)} |`);
    }

    lines.push("");
  }

  if (overflow > 0) {
    lines.push(
      `> ${overflow} more troubled file(s) not shown (max-files limit is ${maxFiles}).`,
    );
    lines.push("");
  }

  if (quiet.length > 0) {
    lines.push(
      `<details><summary>${quiet.length} changed file(s) in history but healthy</summary>`,
    );
    lines.push("");
    for (const r of quiet) {
      lines.push(`- \`${r.path}\` (score ${r.score})`);
    }
    lines.push("");
    lines.push("</details>");
    lines.push("");
  }

  addFooter(lines, shouldFail, failOnCurse);
  return lines.join("\n");
}

function addFooter(lines: string[], shouldFail: boolean, failOnCurse: number | undefined): void {
  if (shouldFail && failOnCurse !== undefined) {
    lines.push(`> ❌ **Check failed**: one or more files scored ≥ ${failOnCurse} (fail-on-curse threshold).`);
    lines.push("");
  }
  lines.push(
    `<sub>Generated by [exhume](https://github.com/swayamsgit/exhume). ` +
    `All analysis is deterministic and runs on git history alone.</sub>`,
  );
}

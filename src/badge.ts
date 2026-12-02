#!/usr/bin/env node
/**
 * Usage:
 *   npm run badge [-- <repo-path>] [-- --out <file>]
 *
 * Writes haunted-badge.svg to the repo root (or the path given by --out).
 * Also prints the Markdown snippet so you can paste it straight into README.md.
 */
import { writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { loadCommits } from "./mcp/repo.js";
import { buildReport, chronological, findGhosts } from "./core/index.js";
import { badgeSvg, badgeMarkdown, type BadgeReport } from "./core/share.js";

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  let repoPath: string | undefined;
  let outPath: string | undefined;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--out" && args[i + 1]) {
      outPath = args[++i];
    } else if (!args[i].startsWith("--")) {
      repoPath = args[i];
    }
  }

  const { root, commits } = await loadCommits(repoPath);
  const chrono = chronological(commits);
  const ref = chrono.at(-1)?.date ?? new Date().toISOString();
  const report = buildReport(commits, ref);
  const ghosts = findGhosts(chrono, ref);

  const alive = report.files.filter((f) => f.alive);
  const haunted = alive.filter((f) => f.haunting === "haunted").length;
  const hauntedShare = alive.length > 0 ? haunted / alive.length : 0;

  const badgeReport: BadgeReport = {
    files: alive.length,
    departed: ghosts.length,
    hauntedShare,
  };

  const svg = badgeSvg(badgeReport);
  const dest = outPath ? resolve(outPath) : join(root, "haunted-badge.svg");
  await writeFile(dest, svg, "utf8");
  process.stderr.write(`Wrote ${dest}\n`);

  // Print a Markdown snippet relative to the repo root so it's paste-ready.
  const relPath = dest.startsWith(root) ? dest.slice(root.length + 1) : dest;
  const md = badgeMarkdown(relPath, badgeReport);
  process.stdout.write(md + "\n");
}

main().catch((e) => {
  process.stderr.write((e instanceof Error ? e.message : String(e)) + "\n");
  process.exit(1);
});

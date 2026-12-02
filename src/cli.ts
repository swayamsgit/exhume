#!/usr/bin/env node
/**
 * Usage:
 *   npm run report [-- <repo-path>] [-- --out <file>]
 *
 * Writes HAUNTED.md to the repo root (or stdout with --stdout).
 */
import { writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { loadCommits } from "./mcp/repo.js";
import { hauntedReport } from "./core/grave.js";

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  let repoPath: string | undefined;
  let outPath: string | undefined;
  let toStdout = false;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--out" && args[i + 1]) {
      outPath = args[++i];
    } else if (args[i] === "--stdout") {
      toStdout = true;
    } else if (!args[i].startsWith("--")) {
      repoPath = args[i];
    }
  }

  const { root, commits } = await loadCommits(repoPath);
  const md = hauntedReport(commits);

  if (toStdout) {
    process.stdout.write(md + "\n");
  } else {
    const dest = outPath ?? join(root, "HAUNTED.md");
    await writeFile(dest, md + "\n", "utf8");
    process.stderr.write(`Wrote ${resolve(dest)}\n`);
  }
}

main().catch((e) => {
  process.stderr.write((e instanceof Error ? e.message : String(e)) + "\n");
  process.exit(1);
});

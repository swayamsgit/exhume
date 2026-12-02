#!/usr/bin/env node
/**
 * Usage:
 *   npm run report [-- <repo-path>] [-- --out <file>] [-- --html]
 *
 * Writes HAUNTED.md (or HAUNTED.html with --html) to the repo root,
 * or to stdout with --stdout.
 */
import { writeFile } from "node:fs/promises";
import { resolve, join, basename } from "node:path";
import { loadCommits } from "./mcp/repo.js";
import { hauntedReport } from "./core/grave.js";
import { hauntedHtml } from "./core/product.js";

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  let repoPath: string | undefined;
  let outPath: string | undefined;
  let toStdout = false;
  let asHtml = false;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--out" && args[i + 1]) {
      outPath = args[++i];
    } else if (args[i] === "--stdout") {
      toStdout = true;
    } else if (args[i] === "--html") {
      asHtml = true;
    } else if (!args[i].startsWith("--")) {
      repoPath = args[i];
    }
  }

  const { root, commits } = await loadCommits(repoPath);
  const repoName = basename(root);

  let content: string;
  let defaultFilename: string;

  if (asHtml) {
    content = hauntedHtml(commits, repoName);
    defaultFilename = "HAUNTED.html";
  } else {
    content = hauntedReport(commits);
    defaultFilename = "HAUNTED.md";
  }

  if (toStdout) {
    process.stdout.write(content + "\n");
  } else {
    const dest = outPath ?? join(root, defaultFilename);
    await writeFile(dest, content + "\n", "utf8");
    process.stderr.write(`Wrote ${resolve(dest)}\n`);
  }
}

main().catch((e) => {
  process.stderr.write((e instanceof Error ? e.message : String(e)) + "\n");
  process.exit(1);
});

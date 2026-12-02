/**
 * action/src/main.ts
 *
 * GitHub Action entry point for the Exhume PR history check.
 *
 * Supports:
 *   - Full GitHub Actions mode: reads inputs from env, posts/updates a PR comment.
 *   - Dry-run mode: `--dry-run --repo <path> --base <sha> --head <sha>`
 *     Prints the comment body and exits with code 0 (or 1 on shouldFail).
 */

import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { GIT_LOG_ARGS, parseGitLog, buildComment, COMMENT_MARKER } from "../../src/core/index.js";

const run = promisify(execFile);

// ---------------------------------------------------------------------------
// CLI helpers
// ---------------------------------------------------------------------------

function getArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  return idx !== -1 ? process.argv[idx + 1] : undefined;
}

function getInput(name: string): string {
  // GitHub Actions sets inputs as INPUT_<UPPER_NAME> (hyphens preserved),
  // but accepts underscore-normalized lookups too. Try both.
  const upper = name.toUpperCase().replace(/ /g, "_");
  return (
    process.env[`INPUT_${upper}`] ??
    process.env[`INPUT_${upper.replace(/-/g, "_")}`] ??
    ""
  );
}

// ---------------------------------------------------------------------------
// Git helpers
// ---------------------------------------------------------------------------

async function isShallow(repoPath: string): Promise<boolean> {
  try {
    const { stdout } = await run("git", ["-C", repoPath, "rev-parse", "--is-shallow-repository"]);
    return stdout.trim() === "true";
  } catch {
    return false;
  }
}

async function changedFiles(repoPath: string, base: string, head: string): Promise<string[]> {
  const { stdout } = await run("git", ["-C", repoPath, "diff", "--name-only", `${base}...${head}`]);
  return stdout.split("\n").map((s) => s.trim()).filter(Boolean);
}

async function loadCommits(repoPath: string) {
  const { stdout } = await run("git", ["-C", repoPath, ...GIT_LOG_ARGS], {
    maxBuffer: 256 * 1024 * 1024,
  });
  return parseGitLog(stdout);
}

// ---------------------------------------------------------------------------
// GitHub API helpers
// ---------------------------------------------------------------------------

async function findExistingComment(
  token: string,
  owner: string,
  repo: string,
  prNumber: number,
): Promise<number | undefined> {
  const url = `https://api.github.com/repos/${owner}/${repo}/issues/${prNumber}/comments?per_page=100`;
  const resp = await fetch(url, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" },
  });
  if (!resp.ok) return undefined;
  const comments = (await resp.json()) as Array<{ id: number; body: string }>;
  const found = comments.find((c) => c.body?.includes(COMMENT_MARKER));
  return found?.id;
}

async function upsertComment(
  token: string,
  owner: string,
  repo: string,
  prNumber: number,
  body: string,
): Promise<void> {
  const existingId = await findExistingComment(token, owner, repo, prNumber);
  const base = `https://api.github.com/repos/${owner}/${repo}/issues`;
  const url = existingId ? `${base}/comments/${existingId}` : `${base}/${prNumber}/comments`;
  const method = existingId ? "PATCH" : "POST";
  const resp = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ body }),
  });
  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`GitHub API error ${resp.status}: ${text}`);
  }
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  const dryRun = process.argv.includes("--dry-run");

  // Determine inputs
  let repoPath: string;
  let base: string;
  let head: string;
  let token: string;
  let owner: string;
  let repoName: string;
  let prNumber: number;
  let maxFiles: number;
  let failOnCurse: number | undefined;

  if (dryRun) {
    // Local dry-run mode: --dry-run --repo <path> --base <sha> --head <sha>
    repoPath = resolve(getArg("--repo") ?? process.cwd());
    base = getArg("--base") ?? "";
    head = getArg("--head") ?? "";
    if (!base || !head) {
      console.error("Usage: --dry-run --repo <path> --base <sha> --head <sha>");
      process.exit(1);
    }
    token = "";
    owner = "";
    repoName = "";
    prNumber = 0;
    maxFiles = Number(getArg("--max-files") ?? "15") || 15;
    const failArg = getArg("--fail-on-curse");
    failOnCurse = failArg ? Number(failArg) : undefined;
  } else {
    // GitHub Actions mode
    token = getInput("github-token") || process.env.GITHUB_TOKEN || "";
    repoPath = process.env.GITHUB_WORKSPACE ?? process.cwd();
    maxFiles = Number(getInput("max-files") || "15") || 15;
    const failStr = getInput("fail-on-curse");
    failOnCurse = failStr ? Number(failStr) : undefined;

    // Read event payload for PR info
    const eventPath = process.env.GITHUB_EVENT_PATH ?? "";
    let event: { pull_request?: { number: number; base: { sha: string }; head: { sha: string } } } = {};
    try {
      event = JSON.parse(readFileSync(eventPath, "utf8"));
    } catch {
      console.error(`Could not read GITHUB_EVENT_PATH: ${eventPath}`);
      process.exit(1);
    }

    if (!event.pull_request) {
      console.error("This action must run on pull_request events.");
      process.exit(1);
    }

    prNumber = event.pull_request.number;
    base = event.pull_request.base.sha;
    head = event.pull_request.head.sha;

    const repoFullName = process.env.GITHUB_REPOSITORY ?? "";
    [owner, repoName] = repoFullName.split("/");
    if (!owner || !repoName) {
      console.error(`GITHUB_REPOSITORY not set or malformed: ${repoFullName}`);
      process.exit(1);
    }
  }

  // Check for shallow clone
  if (await isShallow(repoPath)) {
    const msg =
      `${COMMENT_MARKER}\n\n` +
      `## 👻 Exhume — PR history check\n\n` +
      `⚠️ **Shallow clone detected.** Exhume needs full history to analyse files.\n\n` +
      `Add \`fetch-depth: 0\` to your checkout step:\n\n` +
      "```yaml\n- uses: actions/checkout@v4\n  with:\n    fetch-depth: 0\n```\n";

    if (dryRun) {
      console.log(msg);
      process.exit(0);
    }
    await upsertComment(token, owner, repoName, prNumber, msg);
    process.exit(0);
  }

  // Load history and changed files
  let commits;
  let changed: string[];
  try {
    [commits, changed] = await Promise.all([
      loadCommits(repoPath),
      changedFiles(repoPath, base, head),
    ]);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    console.error(`Failed to read git history: ${msg}`);
    process.exit(1);
  }

  const now = new Date().toISOString();
  const { body, shouldFail } = buildComment({
    changedPaths: changed,
    commits,
    now,
    maxFiles,
    failOnCurse,
  });

  if (dryRun) {
    console.log(body);
    process.exit(shouldFail ? 1 : 0);
  }

  // Post or update comment on the PR
  await upsertComment(token, owner, repoName, prNumber, body);
  console.log(`Comment posted to PR #${prNumber} (shouldFail=${shouldFail})`);

  if (shouldFail) {
    process.exit(1);
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : String(e));
  process.exit(1);
});

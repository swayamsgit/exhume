import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { GIT_LOG_ARGS, parseGitLog, type Commit } from "../core/index.js";

const run = promisify(execFile);

export async function loadCommits(repoPath?: string): Promise<{ root: string; commits: Commit[] }> {
  const root = resolve(repoPath ?? process.env.EXHUME_REPO ?? process.cwd());
  if (!existsSync(root)) throw new Error(`Path does not exist: ${root}`);
  try {
    const { stdout } = await run("git", ["-C", root, ...GIT_LOG_ARGS], { maxBuffer: 256 * 1024 * 1024 });
    const commits = parseGitLog(stdout);
    if (!commits.length) throw new Error("No commits found. Is this a git repository with history?");
    return { root, commits };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    throw new Error(`Could not read git history at ${root}: ${msg}`);
  }
}

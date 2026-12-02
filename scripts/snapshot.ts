// Build the crypt: blobless clones of well-known abandoned repos, packed to JSON.
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { GIT_LOG_ARGS, pack, parseGitLog } from "../src/core/index.js";

const REPOS = process.argv.slice(2).length
  ? process.argv.slice(2)
  : ["request/request", "bower/bower", "Marak/faker.js", "jashkenas/backbone", "gruntjs/grunt"];

const outDir = join(process.cwd(), "web", "public", "data");
mkdirSync(outDir, { recursive: true });
const manifest: Array<{ repo: string; file: string; commits: number; files: number; first: string; last: string }> = [];
const mpath = join(outDir, "index.json");
const prior: typeof manifest = existsSync(mpath) ? JSON.parse(readFileSync(mpath, "utf8")) : [];

for (const repo of REPOS) {
  const dir = join(tmpdir(), "exhume-" + repo.replace("/", "-"));
  rmSync(dir, { recursive: true, force: true });
  console.log("cloning", repo);
  execFileSync("git", ["clone", "--quiet", "--bare", "--filter=blob:none", `https://github.com/${repo}.git`, dir], { stdio: "inherit" });
  const raw = execFileSync("git", ["-C", dir, ...GIT_LOG_ARGS], { maxBuffer: 512 * 1024 * 1024 }).toString();
  const head = execFileSync("git", ["-C", dir, "rev-parse", "HEAD"]).toString().trim();
  const commits = parseGitLog(raw);
  const packed = pack({ repo, generatedAt: new Date().toISOString(), head, commits });
  const file = repo.replace("/", "__") + ".json";
  writeFileSync(join(outDir, file), JSON.stringify(packed));
  const dates = commits.map((c) => c.date).sort();
  const row = { repo, file, commits: commits.length, files: packed.paths.length, first: dates[0], last: dates[dates.length - 1] };
  const i = prior.findIndex((r) => r.repo === repo);
  if (i >= 0) prior[i] = row; else prior.push(row);
  console.log(row);
  rmSync(dir, { recursive: true, force: true });
}
writeFileSync(mpath, JSON.stringify(prior, null, 1));

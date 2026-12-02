// Emit per-repo stats for share cards: node via tsx, read by scripts/og.py
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { compareRepos, unpack } from "../src/core/index.js";

const dir = join(process.cwd(), "web", "public", "data");
const index = JSON.parse(readFileSync(join(dir, "index.json"), "utf8")) as Array<{ repo: string; file: string; first: string; last: string }>;
const out = index.map((r) => {
  const commits = unpack(JSON.parse(readFileSync(join(dir, r.file), "utf8"))).commits;
  const s = compareRepos(commits, commits).a;
  return { repo: r.repo, commits: s.commits, files: s.files, hauntedShare: s.hauntedShare, departed: s.departed, from: r.first.slice(0, 4), to: r.last.slice(0, 4) };
});
writeFileSync("/tmp/og-stats.json", JSON.stringify(out, null, 1));
console.log(out.map((o) => `${o.repo} ${o.commits} ${(o.hauntedShare * 100).toFixed(0)}% ${o.departed}`).join("\n"));

"use strict";

// action/src/main.ts
var import_node_child_process = require("node:child_process");
var import_node_util = require("node:util");
var import_node_fs = require("node:fs");
var import_node_path = require("node:path");

// src/core/gitlog.ts
var RS = "";
var US = "";
var GIT_LOG_ARGS = [
  "log",
  "--no-merges",
  "-M",
  "--name-status",
  `--pretty=format:${RS}%H${US}%an${US}%ae${US}%aI${US}%s`
];
function parseGitLog(raw) {
  const commits = [];
  for (const block of raw.split(RS)) {
    if (!block.trim()) continue;
    const [head, ...rest] = block.split("\n");
    const [sha, author, email, date, ...subjectParts] = head.split(US);
    if (!sha || !date) continue;
    const changes = [];
    for (const line of rest) {
      if (!line.trim()) continue;
      const parts = line.split("	");
      const code = parts[0]?.[0];
      if (code === "A" || code === "M" || code === "D") {
        if (parts[1]) changes.push({ path: parts[1], kind: code });
      } else if (code === "R" && parts[1] && parts[2]) {
        changes.push({ path: parts[2], kind: "R", from: parts[1] });
      } else if (code === "C" && parts[2]) {
        changes.push({ path: parts[2], kind: "A" });
      } else if (code === "T" && parts[1]) {
        changes.push({ path: parts[1], kind: "M" });
      }
    }
    commits.push({
      sha,
      author: author || "unknown",
      email: email || "",
      date,
      subject: subjectParts.join(US),
      changes
    });
  }
  return commits;
}

// src/core/analysis.ts
var DAY = 864e5;
function daysBetween(fromIso, toIso) {
  return Math.max(0, Math.floor((Date.parse(toIso) - Date.parse(fromIso)) / DAY));
}
function chronological(commits) {
  return [...commits].sort((a, b) => Date.parse(a.date) - Date.parse(b.date));
}
function buildFileIndex(commits) {
  const index = /* @__PURE__ */ new Map();
  for (const c of chronological(commits)) {
    for (const ch of c.changes) {
      let h = ch.kind === "R" && ch.from ? index.get(ch.from) : index.get(ch.path);
      if (ch.kind === "R" && ch.from && h) {
        index.delete(ch.from);
        h.path = ch.path;
        index.set(ch.path, h);
      }
      if (!h) {
        h = {
          path: ch.path,
          alive: true,
          firstTouched: c.date,
          lastTouched: c.date,
          commits: 0,
          authors: {},
          shas: []
        };
        index.set(ch.path, h);
      }
      h.alive = ch.kind !== "D";
      h.lastTouched = c.date;
      h.commits += 1;
      h.authors[c.author] = (h.authors[c.author] ?? 0) + 1;
      h.shas.push(c.sha);
    }
  }
  return index;
}
function findGhosts(commits, now, thresholdDays = 365) {
  const by = /* @__PURE__ */ new Map();
  for (const c of chronological(commits)) {
    const g = by.get(c.author);
    if (!g) {
      by.set(c.author, {
        name: c.author,
        firstCommit: c.date,
        lastCommit: c.date,
        commits: 1,
        daysSilent: 0
      });
    } else {
      g.lastCommit = c.date;
      g.commits += 1;
    }
  }
  const out = [];
  for (const g of by.values()) {
    g.daysSilent = daysBetween(g.lastCommit, now);
    if (g.daysSilent >= thresholdDays) out.push(g);
  }
  return out.sort((a, b) => b.commits - a.commits);
}
function busFactor(authors) {
  const counts = Object.values(authors).sort((a, b) => b - a);
  const total = counts.reduce((s, n) => s + n, 0);
  if (total === 0) return 0;
  let covered = 0;
  for (let i = 0; i < counts.length; i++) {
    covered += counts[i];
    if (covered * 2 >= total) return i + 1;
  }
  return counts.length;
}
function decayScore(file, ghostNames, now) {
  const days = daysBetween(file.lastTouched, now);
  const age = 1 - Math.exp(-days / 540);
  const total = Object.values(file.authors).reduce((s, n) => s + n, 0);
  let gone = 0;
  for (const [name, n] of Object.entries(file.authors)) if (ghostNames.has(name)) gone += n;
  const orphaned = total === 0 ? 0 : gone / total;
  const score = 0.6 * age + 0.4 * orphaned;
  return Math.min(1, Math.max(0, score));
}
function hauntingOf(file, decay, medianCommits2) {
  const churny = file.commits >= Math.max(4, medianCommits2 * 2);
  if (churny && decay >= 0.55) return "haunted";
  if (churny || decay >= 0.7) return "restless";
  return "quiet";
}
function medianCommits(index) {
  const v = [...index.values()].map((f) => f.commits).sort((a, b) => a - b);
  if (!v.length) return 0;
  return v[Math.floor(v.length / 2)];
}

// src/core/grave.ts
function curseList(commits, limit = 15, now) {
  const chrono = chronological(commits);
  const ref = now ?? chrono.at(-1)?.date ?? (/* @__PURE__ */ new Date()).toISOString();
  const index = buildFileIndex(chrono);
  const ghosts = findGhosts(chrono, ref);
  const ghostNames = new Set(ghosts.map((g) => g.name));
  const median = medianCommits(index);
  const entries = [];
  for (const file of index.values()) {
    if (!file.alive) continue;
    const decay = decayScore(file, ghostNames, ref);
    const haunting = hauntingOf(file, decay, median);
    const bf = busFactor(file.authors);
    const hauntingWeight = haunting === "haunted" ? 1 : haunting === "restless" ? 0.5 : 0;
    const rewriteRatio = median > 0 ? Math.min(1, file.commits / (2 * median)) : 0;
    const score = Math.round(
      40 * hauntingWeight + 30 * decay + 20 * (bf === 1 ? 1 : 0) + 10 * rewriteRatio
    );
    const reasons = [];
    if (haunting !== "quiet") reasons.push(haunting);
    if (decay >= 0.55) reasons.push(`decay ${decay.toFixed(2)}`);
    if (bf === 1) reasons.push("bus factor 1");
    if (rewriteRatio > 0.5) reasons.push(`${file.commits} rewrites`);
    const reason = reasons.length ? reasons.join(", ") : `decay ${decay.toFixed(2)}`;
    entries.push({ path: file.path, score, haunting, decay, busFactor: bf, commits: file.commits, lastTouched: file.lastTouched, reason });
  }
  return entries.sort((a, b) => b.score - a.score || a.path.localeCompare(b.path)).slice(0, limit);
}
function whoToAsk(commits, path, now) {
  const chrono = chronological(commits);
  const ref = now ?? chrono.at(-1)?.date ?? (/* @__PURE__ */ new Date()).toISOString();
  const index = buildFileIndex(chrono);
  const file = index.get(path);
  if (!file) return [];
  const ghosts = findGhosts(chrono, ref);
  const ghostMap = new Map(ghosts.map((g) => [g.name, g]));
  const total = Object.values(file.authors).reduce((s, n) => s + n, 0);
  const contributors = Object.entries(file.authors).sort((a, b) => b[1] - a[1]).map(([name, count]) => {
    const ghost = ghostMap.get(name);
    return {
      name,
      commits: count,
      share: total > 0 ? count / total : 0,
      departed: ghost !== void 0,
      daysSilent: ghost ? ghost.daysSilent : daysBetween(
        chrono.filter((c) => c.author === name).at(-1)?.date ?? ref,
        ref
      )
    };
  });
  const living = contributors.filter((c) => !c.departed);
  const departed = contributors.filter((c) => c.departed);
  return [...living, ...departed];
}

// src/core/pr.ts
var COMMENT_MARKER = "<!-- exhume-pr-action -->";
function buildComment(opts) {
  const { changedPaths, commits, now, maxFiles = 15, failOnCurse } = opts;
  const allCursed = curseList(commits, 500, now);
  const cursedByPath = new Map(allCursed.map((e) => [e.path, e]));
  const reports = [];
  for (const path of changedPaths) {
    const entry = cursedByPath.get(path);
    if (!entry) continue;
    const contributors = whoToAsk(commits, path, now);
    reports.push({
      path: entry.path,
      score: entry.score,
      haunting: entry.haunting,
      decay: entry.decay,
      busFactor: entry.busFactor,
      reason: entry.reason,
      whoToAsk: contributors
    });
  }
  reports.sort((a, b) => b.score - a.score || a.path.localeCompare(b.path));
  const troubled = reports.filter((r) => r.haunting !== "quiet");
  const quiet = reports.filter((r) => r.haunting === "quiet");
  const shouldFail = failOnCurse !== void 0 && reports.some((r) => r.score >= failOnCurse);
  const body = renderComment(troubled, quiet, changedPaths, maxFiles, failOnCurse, shouldFail);
  return { body, shouldFail, reports };
}
function escapeMd(s) {
  return s.replace(/\|/g, "\\|").replace(/\n/g, " ");
}
function renderComment(troubled, quiet, changedPaths, maxFiles, failOnCurse, shouldFail) {
  const lines = [];
  lines.push(COMMENT_MARKER);
  lines.push("");
  lines.push("## \u{1F47B} Exhume \u2014 PR history check");
  lines.push("");
  if (troubled.length === 0) {
    lines.push(
      `\u2705 **All ${changedPaths.length} changed file(s) are healthy.** No haunted or restless files detected.`
    );
    lines.push("");
    addFooter(lines, shouldFail, failOnCurse);
    return lines.join("\n");
  }
  const toShow = troubled.slice(0, maxFiles);
  const overflow = troubled.length - toShow.length;
  lines.push(
    `\u26A0\uFE0F **${troubled.length} changed file(s) need attention** (out of ${changedPaths.length} changed).`
  );
  lines.push("");
  for (const r of toShow) {
    const icon = r.haunting === "haunted" ? "\u{1F534}" : "\u{1F7E1}";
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
      const names = displayList.map((c) => (c.departed ? `~~${c.name}~~` : c.name) + ` (${Math.round(c.share * 100)}%)`).join(", ");
      lines.push(`| Who to ask | ${escapeMd(names)} |`);
    }
    lines.push("");
  }
  if (overflow > 0) {
    lines.push(
      `> ${overflow} more troubled file(s) not shown (max-files limit is ${maxFiles}).`
    );
    lines.push("");
  }
  if (quiet.length > 0) {
    lines.push(
      `<details><summary>${quiet.length} changed file(s) in history but healthy</summary>`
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
function addFooter(lines, shouldFail, failOnCurse) {
  if (shouldFail && failOnCurse !== void 0) {
    lines.push(`> \u274C **Check failed**: one or more files scored \u2265 ${failOnCurse} (fail-on-curse threshold).`);
    lines.push("");
  }
  lines.push(
    `<sub>Generated by [exhume](https://github.com/swayamsgit/exhume). All analysis is deterministic and runs on git history alone.</sub>`
  );
}

// action/src/main.ts
var run = (0, import_node_util.promisify)(import_node_child_process.execFile);
function getArg(flag) {
  const idx = process.argv.indexOf(flag);
  return idx !== -1 ? process.argv[idx + 1] : void 0;
}
function getInput(name) {
  const upper = name.toUpperCase().replace(/ /g, "_");
  return process.env[`INPUT_${upper}`] ?? process.env[`INPUT_${upper.replace(/-/g, "_")}`] ?? "";
}
async function isShallow(repoPath) {
  try {
    const { stdout } = await run("git", ["-C", repoPath, "rev-parse", "--is-shallow-repository"]);
    return stdout.trim() === "true";
  } catch {
    return false;
  }
}
async function changedFiles(repoPath, base, head) {
  const { stdout } = await run("git", ["-C", repoPath, "diff", "--name-only", `${base}...${head}`]);
  return stdout.split("\n").map((s) => s.trim()).filter(Boolean);
}
async function loadCommits(repoPath) {
  const { stdout } = await run("git", ["-C", repoPath, ...GIT_LOG_ARGS], {
    maxBuffer: 256 * 1024 * 1024
  });
  return parseGitLog(stdout);
}
async function findExistingComment(token, owner, repo, prNumber) {
  const url = `https://api.github.com/repos/${owner}/${repo}/issues/${prNumber}/comments?per_page=100`;
  const resp = await fetch(url, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" }
  });
  if (!resp.ok) return void 0;
  const comments = await resp.json();
  const found = comments.find((c) => c.body?.includes(COMMENT_MARKER));
  return found?.id;
}
async function upsertComment(token, owner, repo, prNumber, body) {
  const existingId = await findExistingComment(token, owner, repo, prNumber);
  const base = `https://api.github.com/repos/${owner}/${repo}/issues`;
  const url = existingId ? `${base}/comments/${existingId}` : `${base}/${prNumber}/comments`;
  const method = existingId ? "PATCH" : "POST";
  const resp = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ body })
  });
  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`GitHub API error ${resp.status}: ${text}`);
  }
}
async function main() {
  const dryRun = process.argv.includes("--dry-run");
  let repoPath;
  let base;
  let head;
  let token;
  let owner;
  let repoName;
  let prNumber;
  let maxFiles;
  let failOnCurse;
  if (dryRun) {
    repoPath = (0, import_node_path.resolve)(getArg("--repo") ?? process.cwd());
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
    failOnCurse = failArg ? Number(failArg) : void 0;
  } else {
    token = getInput("github-token") || process.env.GITHUB_TOKEN || "";
    repoPath = process.env.GITHUB_WORKSPACE ?? process.cwd();
    maxFiles = Number(getInput("max-files") || "15") || 15;
    const failStr = getInput("fail-on-curse");
    failOnCurse = failStr ? Number(failStr) : void 0;
    const eventPath = process.env.GITHUB_EVENT_PATH ?? "";
    let event = {};
    try {
      event = JSON.parse((0, import_node_fs.readFileSync)(eventPath, "utf8"));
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
  if (await isShallow(repoPath)) {
    const msg = `${COMMENT_MARKER}

## \u{1F47B} Exhume \u2014 PR history check

\u26A0\uFE0F **Shallow clone detected.** Exhume needs full history to analyse files.

Add \`fetch-depth: 0\` to your checkout step:

\`\`\`yaml
- uses: actions/checkout@v4
  with:
    fetch-depth: 0
\`\`\`
`;
    if (dryRun) {
      console.log(msg);
      process.exit(0);
    }
    await upsertComment(token, owner, repoName, prNumber, msg);
    process.exit(0);
  }
  let commits;
  let changed;
  try {
    [commits, changed] = await Promise.all([
      loadCommits(repoPath),
      changedFiles(repoPath, base, head)
    ]);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    console.error(`Failed to read git history: ${msg}`);
    process.exit(1);
  }
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const { body, shouldFail } = buildComment({
    changedPaths: changed,
    commits,
    now,
    maxFiles,
    failOnCurse
  });
  if (dryRun) {
    console.log(body);
    process.exit(shouldFail ? 1 : 0);
  }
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

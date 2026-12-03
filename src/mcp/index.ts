#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { mkdir, writeFile, access } from "node:fs/promises";
import { join, resolve, relative } from "node:path";
import {
  buildFileIndex,
  buildReport,
  chronological,
  findGhosts,
  lastWords,
  resurrectBundle,
  whyExists,
} from "../core/index.js";
import { curseList, obituary, whoToAsk, hauntedReport } from "../core/grave.js";
import { compareRepos } from "../core/share.js";
import {
  lastWordsWall,
  ifLeaves,
  hauntingSeries,
  hauntForecast,
  seance,
  hauntedHtml,
  resurrectIssueUrl,
} from "../core/product.js";
import { loadCommits } from "./repo.js";
import { answerSeance, DEFAULT_GEMINI_MODEL } from "./gemini.js";

const server = new McpServer({ name: "exhume", version: "0.1.0" });
const repoArg = z.string().optional().describe("Path to a local git repo. Defaults to EXHUME_REPO or the working directory.");
const text = (s: string) => ({ content: [{ type: "text" as const, text: s }] });
const day = (iso: string) => iso.slice(0, 10);
const fail = (e: unknown) => ({ isError: true, ...text(e instanceof Error ? e.message : String(e)) });

server.tool(
  "ghosts",
  "List contributors who have gone quiet, and files that were deleted. Use this to learn who built the code and who is no longer around.",
  { repo: repoArg, silentDays: z.number().int().min(30).max(5000).default(365).describe("Days without a commit before someone counts as gone.") },
  async ({ repo, silentDays }) => {
    try {
      const { commits } = await loadCommits(repo);
      const now = chronological(commits).at(-1)!.date;
      const g = findGhosts(commits, now, silentDays);
      const report = buildReport(commits, now);
      const lines = g.slice(0, 25).map((x) => `- ${x.name}: ${x.commits} commits, ${day(x.firstCommit)} to ${day(x.lastCommit)}, silent ${x.daysSilent} days`);
      return text(`${g.length} departed contributor(s):\n${lines.join("\n") || "- none"}\n\n${report.deleted.length} deleted file(s). Most recent:\n${report.deleted.slice(0, 15).map((p) => `- ${p}`).join("\n") || "- none"}`);
    } catch (e) { return fail(e); }
  },
);

server.tool(
  "why_exists",
  "Explain why a file exists: who created it, when, in which commit, what turning points reshaped it, and which issues or PRs it links to.",
  { repo: repoArg, path: z.string().describe("File path relative to the repo root.") },
  async ({ repo, path }) => {
    try {
      const { commits } = await loadCommits(repo);
      const w = whyExists(commits, path);
      if (!w) return fail(`No history for ${path}. Check the path, or it may have been renamed.`);
      const parts = [
        `${path} is ${w.alive ? "alive" : "deleted"}.`,
        w.born ? `Born ${day(w.born.date)} in ${w.born.sha.slice(0, 7)} by ${w.born.author}: "${w.born.subject}"` : "",
        w.lastTouch ? `Last touched ${day(w.lastTouch.date)} by ${w.lastTouch.author}: "${w.lastTouch.subject}"` : "",
        w.removedBy ? `Removed in ${w.removedBy.sha.slice(0, 7)}.` : "",
        w.turningPoints.length ? `Turning points:\n${w.turningPoints.map((c) => `- ${day(c.date)} ${c.sha.slice(0, 7)} ${c.author}: ${c.subject}`).join("\n")}` : "",
        w.references.length ? `Linked: ${[...new Set(w.references.filter((r) => r.kind !== "revert").map((r) => r.ref))].join(", ")}` : "",
        `Authors: ${Object.entries(w.authors).sort((a, b) => b[1] - a[1]).map(([n, k]) => `${n} (${k})`).join(", ")}`,
      ];
      return text(parts.filter(Boolean).join("\n"));
    } catch (e) { return fail(e); }
  },
);

server.tool(
  "hotspots",
  "Files that are haunted: rewritten often, with the people who wrote them gone. Check these before editing.",
  { repo: repoArg, limit: z.number().int().min(1).max(50).default(10) },
  async ({ repo, limit }) => {
    try {
      const { commits } = await loadCommits(repo);
      const r = buildReport(commits);
      const rank = r.files.filter((f) => f.alive).sort((a, b) => b.commits * b.decay - a.commits * a.decay).slice(0, limit);
      return text(rank.map((f) => `- ${f.path}: ${f.haunting}, ${f.commits} commits, decay ${f.decay.toFixed(2)}, bus factor ${f.busFactor}, last touched ${day(f.lastTouched)}`).join("\n") || "No files.");
    } catch (e) { return fail(e); }
  },
);

server.tool(
  "bus_factor",
  "Bus factor for a file or folder: how few people wrote half of its history.",
  { repo: repoArg, path: z.string().describe("File or folder prefix.") },
  async ({ repo, path }) => {
    try {
      const { commits } = await loadCommits(repo);
      const r = buildReport(commits);
      const hit = r.files.filter((f) => f.path === path || f.path.startsWith(path.replace(/\/?$/, "/")));
      if (!hit.length) return fail(`Nothing found under ${path}.`);
      const idx = buildFileIndex(commits);
      const authors: Record<string, number> = {};
      for (const f of hit) for (const [n, k] of Object.entries(idx.get(f.path)!.authors)) authors[n] = (authors[n] ?? 0) + k;
      const sorted = Object.entries(authors).sort((a, b) => b[1] - a[1]);
      const total = sorted.reduce((s, [, k]) => s + k, 0);
      let cum = 0, bf = 0;
      for (const [, k] of sorted) { cum += k; bf += 1; if (cum * 2 >= total) break; }
      return text(`Bus factor ${bf} across ${hit.length} file(s).\n${sorted.slice(0, 8).map(([n, k]) => `- ${n}: ${Math.round((k / total) * 100)}%`).join("\n")}`);
    } catch (e) { return fail(e); }
  },
);

server.tool(
  "time_travel",
  "Show what a file or folder looked like as of a date: which files existed and who touched them last.",
  { repo: repoArg, date: z.string().describe("ISO date, e.g. 2021-06-30."), prefix: z.string().default("") },
  async ({ repo, date, prefix }) => {
    try {
      const { commits } = await loadCommits(repo);
      const cutoff = Date.parse(date);
      if (Number.isNaN(cutoff)) return fail(`Could not read the date "${date}".`);
      const past = commits.filter((c) => Date.parse(c.date) <= cutoff);
      if (!past.length) return fail(`The repo has no commits on or before ${date}.`);
      const idx = buildFileIndex(past);
      const files = [...idx.values()].filter((f) => f.alive && f.path.startsWith(prefix));
      return text(`${files.length} file(s) existed on ${date}${prefix ? ` under ${prefix}` : ""}:\n${files.slice(0, 40).map((f) => `- ${f.path} (last touched ${day(f.lastTouched)})`).join("\n")}`);
    } catch (e) { return fail(e); }
  },
);

server.tool(
  "last_words",
  "A dossier for one contributor: first and last commits, favourite files, and their final messages.",
  { repo: repoArg, author: z.string().describe("Author name exactly as git shows it.") },
  async ({ repo, author }) => {
    try {
      const { commits } = await loadCommits(repo);
      const w = lastWords(commits, author);
      if (!w) return fail(`No commits by "${author}".`);
      return text([
        `${w.author}: ${w.commits} commits, ${day(w.first.date)} to ${day(w.last.date)}.`,
        `Favourite files: ${w.favoriteFiles.join(", ")}`,
        `Last words:\n${w.lastSubjects.map((s) => `- "${s}"`).join("\n")}`,
      ].join("\n"));
    } catch (e) { return fail(e); }
  },
);

server.tool(
  "resurrect_bundle",
  "Generate a Kiro spec (requirements, design, tasks) and a steering note for reviving a dead or abandoned module, built from its git history.",
  { repo: repoArg, module: z.string().describe("Folder or file prefix to revive.") },
  async ({ repo, module }) => {
    try {
      const { commits } = await loadCommits(repo);
      const b = resurrectBundle(commits, module);
      if (!b) return fail(`No history under ${module}.`);
      return text(`## requirements.md\n${b.requirements}\n\n## design.md\n${b.design}\n\n## tasks.md\n${b.tasks}\n\n## steering/history.md\n${b.steering}`);
    } catch (e) { return fail(e); }
  },
);

server.tool(
  "curse_list",
  "Rank files by a curse score that combines haunting level, decay, bus factor one, and rewrite frequency. Returns the top N files with a one-line reason for each score.",
  { repo: repoArg, limit: z.number().int().min(1).max(50).default(15).describe("Maximum number of files to return.") },
  async ({ repo, limit }) => {
    try {
      const { commits } = await loadCommits(repo);
      const list = curseList(commits, limit);
      if (!list.length) return text("No files found.");
      const lines = list.map((e) => `- [${e.score}] ${e.path} (${e.haunting}, decay ${e.decay.toFixed(2)}, bus factor ${e.busFactor}): ${e.reason}`);
      return text(`Top ${list.length} cursed file(s):\n${lines.join("\n")}`);
    } catch (e) { return fail(e); }
  },
);

server.tool(
  "obituary",
  "Return a dossier for a departed author: first and last commit dates, commit count, files they still solely own, and their last words.",
  { repo: repoArg, author: z.string().describe("Author name exactly as git shows it.") },
  async ({ repo, author }) => {
    try {
      const { commits } = await loadCommits(repo);
      const obit = obituary(commits, author);
      if (!obit) return fail(`No commits by "${author}".`);
      const parts = [
        `${obit.author}: ${obit.commitCount} commits, ${day(obit.firstCommit)} to ${day(obit.lastCommit)}.`,
        `Silent for ${obit.daysSilent} days.`,
        obit.solelyOwned.length ? `Solely owns: ${obit.solelyOwned.slice(0, 5).join(", ")}` : "No files solely owned.",
        obit.lastSubjects.length ? `Last words:\n${obit.lastSubjects.map((s) => `  - "${s}"`).join("\n")}` : "",
        obit.favoriteFiles.length ? `Favourite files: ${obit.favoriteFiles.join(", ")}` : "",
      ];
      return text(parts.filter(Boolean).join("\n"));
    } catch (e) { return fail(e); }
  },
);

server.tool(
  "who_to_ask",
  "Return living contributors ranked by share of a file, followed by departed authors who matter, marked as departed.",
  { repo: repoArg, path: z.string().describe("File path relative to the repo root.") },
  async ({ repo, path }) => {
    try {
      const { commits } = await loadCommits(repo);
      const contributors = whoToAsk(commits, path);
      if (!contributors.length) return fail(`No history for ${path}.`);
      const lines = contributors.map((c) => {
        const pct = Math.round(c.share * 100);
        const tag = c.departed ? " [departed]" : "";
        return `- ${c.name}${tag}: ${c.commits} commit(s), ${pct}%`;
      });
      return text(`Who to ask about ${path}:\n${lines.join("\n")}`);
    } catch (e) { return fail(e); }
  },
);

server.tool(
  "haunted_report",
  "Produce a HAUNTED.md report with a summary, curse list, and obituaries of the top departed authors.",
  {
    repo: repoArg,
    format: z.enum(["markdown", "html"]).default("markdown").describe('Output format: "markdown" (default) or "html" for a self-contained HTML file.'),
  },
  async ({ repo, format }) => {
    try {
      const { commits } = await loadCommits(repo);
      if (format === "html") {
        const repoName = repo ?? process.env.EXHUME_REPO ?? process.cwd();
        return text(hauntedHtml(commits, repoName));
      }
      return text(hauntedReport(commits));
    } catch (e) { return fail(e); }
  },
);

server.tool(
  "compare_repos",
  "Compare two repos side by side: commits, files, haunted share, average decay, departed authors, bus-factor-one share, and each repo's top three cursed files.",
  {
    repoA: z.string().describe("Path to the first local git repo."),
    repoB: z.string().describe("Path to the second local git repo."),
  },
  async ({ repoA, repoB }) => {
    try {
      const [{ commits: commitsA }, { commits: commitsB }] = await Promise.all([
        loadCommits(repoA),
        loadCommits(repoB),
      ]);
      const result = compareRepos(commitsA, commitsB);
      const pct = (n: number) => `${(n * 100).toFixed(1)} %`;
      const topCursed = (entries: typeof result.a.topCursed) =>
        entries.length
          ? entries.map((e) => `  [${e.score}] ${e.path} – ${e.reason}`).join("\n")
          : "  (none)";
      const lines = [
        `Verdict: ${result.verdict}`,
        "",
        `              Repo A        Repo B`,
        `commits       ${String(result.a.commits).padEnd(14)}${result.b.commits}`,
        `files         ${String(result.a.files).padEnd(14)}${result.b.files}`,
        `haunted       ${pct(result.a.hauntedShare).padEnd(14)}${pct(result.b.hauntedShare)}`,
        `avg decay     ${result.a.avgDecay.toFixed(3).padEnd(14)}${result.b.avgDecay.toFixed(3)}`,
        `departed      ${String(result.a.departed).padEnd(14)}${result.b.departed}`,
        `bus-factor-1  ${pct(result.a.busFactorOneShare).padEnd(14)}${pct(result.b.busFactorOneShare)}`,
        "",
        "Top cursed (A):",
        topCursed(result.a.topCursed),
        "",
        "Top cursed (B):",
        topCursed(result.b.topCursed),
      ];
      return text(lines.join("\n"));
    } catch (e) { return fail(e); }
  },
);

server.tool(
  "last_words_wall",
  "Final commit messages from every departed contributor, ordered most recent departure first.",
  {
    repo: repoArg,
    limit: z.number().int().min(1).max(50).default(20).describe("Maximum number of entries to return."),
  },
  async ({ repo, limit }) => {
    try {
      const { commits } = await loadCommits(repo);
      const wall = lastWordsWall(commits, limit);
      if (!wall.length) return text("No departed contributors found.");
      const lines = wall.map((e) =>
        `- ${e.author} (silent ${e.daysSilent} days, last commit ${day(e.lastCommit)}): "${e.message}"${e.file ? ` [${e.file}]` : ""}`,
      );
      return text(`Last words from ${wall.length} departed author(s):\n${lines.join("\n")}`);
    } catch (e) { return fail(e); }
  },
);

server.tool(
  "if_leaves",
  "Files whose only living owner would be this author (orphaned), files that drop to bus factor 1, and a count summary.",
  {
    repo: repoArg,
    author: z.string().describe("Author name exactly as git shows it."),
  },
  async ({ repo, author }) => {
    try {
      const { commits } = await loadCommits(repo);
      const result = ifLeaves(commits, author);
      const parts = [
        `If ${result.author} leaves:`,
        `  ${result.summary.orphanedCount} file(s) would be orphaned (no other owner):`,
        result.orphaned.slice(0, 20).map((p) => `    - ${p}`).join("\n") || "    (none)",
        `  ${result.summary.dropsToOneCount} file(s) would drop to bus factor 1:`,
        result.dropsToOne.slice(0, 20).map((p) => `    - ${p}`).join("\n") || "    (none)",
        `  Total affected: ${result.summary.totalAffected}`,
      ];
      return text(parts.join("\n"));
    } catch (e) { return fail(e); }
  },
);

server.tool(
  "haunting_series",
  "Evenly spaced snapshots across the repo's life showing haunted share, departed author count, and bus-factor-one share at each point.",
  {
    repo: repoArg,
    points: z.number().int().min(2).max(50).default(12).describe("Number of evenly spaced sample points."),
  },
  async ({ repo, points }) => {
    try {
      const { commits } = await loadCommits(repo);
      const series = hauntingSeries(commits, points);
      if (!series.length) return text("No commits found.");
      const lines = series.map((p) =>
        `${day(p.date)}: haunted ${(p.hauntedShare * 100).toFixed(1)}%, bf-1 ${(p.busFactorOneShare * 100).toFixed(1)}%, departed ${p.departedCount}`,
      );
      const forecast = hauntForecast(series);
      if (forecast) {
        lines.push("");
        for (const p of forecast.points) {
          lines.push(`${day(p.date)} (forecast): haunted ${(p.hauntedShare * 100).toFixed(1)}%, bf-1 ${(p.busFactorOneShare * 100).toFixed(1)}%, departed ${p.departedCount}`);
        }
        lines.push(`Trend: ${forecast.trend}.` + (forecast.halfHauntedAt ? ` Half the repo is projected to be haunted by ${day(forecast.halfHauntedAt)}.` : ""));
      }
      return text(lines.join("\n"));
    } catch (e) { return fail(e); }
  },
);

server.tool(
  "seance",
  "Ask a plain-English question about the repo. A deterministic router (no LLM) recognises: why a file exists, who owns a file, what is cursed, who left, what happens if an author leaves, last words, bus factor. Optional BYO tier: set EXHUME_GEMINI_API_KEY (and optionally EXHUME_GEMINI_MODEL) in the server environment and the question is answered by Gemini grounded in a digest of the repo's history; any failure falls back to the deterministic router.",
  {
    repo: repoArg,
    question: z.string().describe("Plain-English question about the repo's history."),
  },
  async ({ repo, question }) => {
    try {
      const { commits } = await loadCommits(repo);
      const result = await answerSeance(commits, question, {
        apiKey: process.env.EXHUME_GEMINI_API_KEY,
        model: process.env.EXHUME_GEMINI_MODEL,
      });
      const citationLine = result.citations.length
        ? `\nCitations: ${result.citations.slice(0, 10).join(", ")}`
        : "";
      const noteLine = result.note ? `\nNote: ${result.note}` : "";
      const header = result.tier === "gemini"
        ? `[seance:gemini/${process.env.EXHUME_GEMINI_MODEL ?? DEFAULT_GEMINI_MODEL}]`
        : `[seance:deterministic/${result.intent}]`;
      return text(`${header}\n${result.answer}${noteLine}${citationLine}`);
    } catch (e) { return fail(e); }
  },
);

server.tool(
  "write_spec",
  "Write a resurrect bundle into .kiro/specs/<slug>/{requirements,design,tasks}.md under the local repo. Refuses to overwrite existing files. Returns the written paths.",
  {
    repo: z.string().describe("Path to the local git repo (required; must be a local path)."),
    module: z.string().describe("Folder or file prefix to revive (same as resurrect_bundle)."),
  },
  async ({ repo, module }) => {
    try {
      const { root, commits } = await loadCommits(repo);

      // Reject path traversal
      const safeModule = resolve("/", module).slice(1); // strip leading /
      if (safeModule.includes("..")) return fail("module path must not contain '..'");

      const bundle = resurrectBundle(commits, module);
      if (!bundle) return fail(`No history under ${module}.`);

      // Build slug: replace non-alphanum with dashes, lowercase
      const slug = module.replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase();
      const specsDir = join(root, ".kiro", "specs", slug);

      // Safety: reject if the specs dir would escape the repo root
      const relDir = relative(root, specsDir);
      if (relDir.startsWith("..")) return fail("Computed spec path escapes the repo root.");

      await mkdir(specsDir, { recursive: true });

      const files: Array<{ path: string; content: string }> = [
        { path: join(specsDir, "requirements.md"), content: bundle.requirements },
        { path: join(specsDir, "design.md"), content: bundle.design },
        { path: join(specsDir, "tasks.md"), content: bundle.tasks },
      ];

      const written: string[] = [];
      const skipped: string[] = [];

      for (const { path: filePath, content } of files) {
        try {
          await access(filePath);
          skipped.push(filePath);
        } catch {
          // File does not exist — safe to write
          await writeFile(filePath, content, "utf8");
          written.push(filePath);
        }
      }

      const lines = [
        written.length ? `Written:\n${written.map((p) => `  ${p}`).join("\n")}` : "",
        skipped.length ? `Skipped (already exist):\n${skipped.map((p) => `  ${p}`).join("\n")}` : "",
      ].filter(Boolean);

      return text(lines.join("\n") || "Nothing to write.");
    } catch (e) { return fail(e); }
  },
);

await server.connect(new StdioServerTransport());

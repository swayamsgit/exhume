import "./style.css";
import { hierarchy, treemap, treemapSquarify, type HierarchyRectangularNode } from "d3-hierarchy";
import {
  buildFileIndex,
  buildReport,
  fetchGithubHistory,
  chronological,
  resurrectBundle,
  resurrectIssueUrl,
  unpack,
  whyExists,
  curseList,
  hauntedReport,
  hauntedHtml,
  obituary,
  whoToAsk,
  badgeSvg,
  badgeMarkdown,
  compareRepos,
  ifLeaves,
  hauntingSeries,
  type Commit,
  type Packed,
  type RepoReport,
  type Snapshot,
} from "../../src/core/index.js";
import { classifyError, invalidRepoError, emptyRepoError, noHistoryError, emptySearchError, friendlyPanel, type ViewerError } from "./states.js";
import { renderLanding } from "./landing.js";
import { seancePaneHtml, wireSeance } from "./seance.js";
import type { SeanceResult } from "../../src/core/index.js";
import { lastWordsTabHtml, obituariesListHtml, ifLeavesHtml, type DepartedView } from "./card.js";
import { trendPaneHtml, wireTrend } from "./trend.js";
import { orgPaneHtml, listOwnerRepos, fetchRepoVitals, burialScore, type OrgRow } from "./org.js";
import { cardStats, downloadShareCard } from "./sharecard.js";

type FileRow = RepoReport["files"][number];
interface Entry { repo: string; file: string; commits: number; files: number; first: string; last: string }
interface Sel { kind: "file" | "dir"; path: string }
interface TreeNode { name: string; path: string; row?: FileRow; value?: number; children?: TreeNode[] }

const app = document.getElementById("app")!;
const state = {
  entries: [] as Entry[],
  repo: "",
  snap: null as Snapshot | null,
  report: null as RepoReport | null,
  commits: [] as Commit[],
  bySha: new Map<string, Commit>(),
  rows: new Map<string, FileRow>(),
  sel: null as Sel | null,
  showDead: false,
  tab: "dossier" as "dossier" | "departed" | "curse" | "compare" | "seance" | "trend" | "org",
  ghost: "" as string,
  obituaryAuthor: "" as string,
  departedView: "obituaries" as DepartedView,
  // Timeline: index into state.commits (0 = all commits shown)
  timelineIdx: 0 as number,
  // Derived from timeline: commits up to timelineIdx, report and rows from that slice
  viewCommits: [] as Commit[],
  viewReport: null as RepoReport | null,
  viewRows: new Map<string, FileRow>(),
  // Compare tab state
  compareRepo: "" as string,
  compareCommits: null as Commit[] | null,
  compareLoading: false,
  compareError: "" as string,
  // Seance state
  seanceQuestion: "" as string,
  seanceAnswer: null as SeanceResult | null,
  // Graveyard (org scan) state
  orgOwner: "" as string,
  orgRows: null as OrgRow[] | null,
  orgLoading: false,
  orgProgress: "" as string,
  orgError: "" as string,
  // Error state for live-mode load
  loadError: null as ViewerError | null,
  // Retry callback for network errors
  retryRepo: "" as string,
};

const THEMES = ["thermal"] as const;
type Theme = (typeof THEMES)[number];
const RAMPS: Record<string, string[]> = {
  crypt: ["#d8cfb8", "#a89c7a", "#7a6249", "#4a362e", "#261d19"],
  lantern: ["#f0d79c", "#c19a55", "#7c5a34", "#3a3326", "#121c15"],
  ledger: ["#efe6cd", "#b9a883", "#7b6a4c", "#3b3024", "#15100c"],
  phosphor: ["#b6ffd9", "#4fe39c", "#1f9467", "#0c4a36", "#04150f"],
  thermal: ["#fff6c8", "#ffb12e", "#e2335b", "#6b1a8f", "#140b4a"],
  xray: ["#f1faff", "#9fd2f0", "#4f86ad", "#1f4260", "#0b1826"],
  specimen: ["#f8e6b4", "#dca445", "#9a5420", "#552a12", "#22110a"],
};
function theme(): Theme { return (document.documentElement.dataset.theme as Theme) || "crypt"; }
function setTheme(t: Theme) {
  document.documentElement.dataset.theme = t;
  const u = new URL(location.href); u.searchParams.set("theme", t); history.replaceState(null, "", u);
  document.querySelectorAll<HTMLButtonElement>(".themes button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.t === t)));
  if (state.viewReport) { renderMap(); }
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const day = (iso: string) => iso.slice(0, 10);
const year = (iso: string) => iso.slice(0, 4);
const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + "…" : s);
const pretty = (days: number) => (days >= 730 ? `${Math.floor(days / 365)} years` : days >= 60 ? `${Math.floor(days / 30)} months` : `${days} days`);
const ghostSet = () => new Set(state.viewReport!.ghosts.map((g) => g.name));

/* decay ramp */
function ramp(t: number): string {
  const STOPS = RAMPS[theme()] ?? RAMPS.crypt;
  const x = Math.min(0.9999, Math.max(0, t)) * (STOPS.length - 1);
  const i = Math.floor(x), f = x - i;
  const a = STOPS[i], b = STOPS[i + 1];
  const ch = (s: string, k: number) => parseInt(s.slice(1 + k * 2, 3 + k * 2), 16);
  const mix = (k: number) => Math.round(ch(a, k) + (ch(b, k) - ch(a, k)) * f);
  return `rgb(${mix(0)},${mix(1)},${mix(2)})`;
}

/* ── Timeline helpers ─────────────────────────────────────────────────────── */

/** Rebuild viewCommits/viewReport/viewRows from state.timelineIdx. */
function applyTimeline() {
  const all = state.commits;
  const idx = state.timelineIdx;
  const slice = idx === 0 || idx >= all.length ? all : all.slice(0, idx + 1);
  state.viewCommits = slice;
  state.viewReport = buildReport(slice);
  state.viewRows = new Map(state.viewReport.files.map((f) => [f.path, f]));
}

/** Return the ISO date string for the last commit in the current view. */
function viewDate(): string {
  const c = state.viewCommits;
  return c.length ? c[c.length - 1].date : "";
}

/** Sync the scrubber value and label to state.timelineIdx. */
function syncScrubber() {
  const input = document.getElementById("scrubber") as HTMLInputElement | null;
  const label = document.getElementById("scrubber-label") as HTMLElement | null;
  if (!input || !label) return;
  input.max = String(state.commits.length - 1);
  input.value = String(state.timelineIdx === 0 ? state.commits.length - 1 : state.timelineIdx);
  const d = viewDate();
  label.textContent = d ? day(d) : "";
}

/* ── Task 7: GitHub token helpers ─────────────────────────────────────────── */

function getToken(): string {
  return sessionStorage.getItem("exhume:token") ?? "";
}

function setToken(t: string) {
  if (t) sessionStorage.setItem("exhume:token", t);
  else sessionStorage.removeItem("exhume:token");
}

async function boot() {
  const tq = new URLSearchParams(location.search).get("theme") as Theme | null;
  document.documentElement.dataset.theme = tq && (THEMES as readonly string[]).includes(tq) ? tq : "thermal";
  app.innerHTML = `<div class="loading">Opening the crypt…</div>`;
  state.entries = await (await fetch("./data/index.json")).json();
  state.entries.sort((a, b) => a.repo.localeCompare(b.repo));
  const want = new URLSearchParams(location.search).get("repo");
  if (!want) {
    // No repo in URL → show the landing screen
    renderLanding(app, state.entries, (repo) => load(repo));
    return;
  }
  // Crypt entries load from bundled data; anything else goes through live
  // mode, and load() validates the slug first so invalid text gets the
  // friendly panel instead of silently falling back to a default repo.
  await load(want);
}

async function liveHistory(repo: string, token?: string): Promise<Commit[]> {
  const [owner, name] = repo.split("/");
  const key = `exhume:${repo}`;
  const hit = sessionStorage.getItem(key);
  if (hit) return JSON.parse(hit) as Commit[];
  const perPage = token ? 100 : 25;
  let lastStatus = 0;
  let resetAt: number | undefined;
  const list = await fetchGithubHistory(owner, name, {
    perPage,
    maxPages: 1,
    fetchFn: async (u, i) => {
      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;
      const res = await fetch(u, { ...i, headers: { ...(i as RequestInit)?.headers, ...headers } });
      lastStatus = res.status;
      const reset = res.headers.get("x-ratelimit-reset");
      if (reset) resetAt = parseInt(reset, 10);
      return res;
    },
  }).catch((err: unknown) => {
    // Classify HTTP-level errors that fetchGithubHistory throws
    throw classifyError({ err, status: lastStatus || 0, resetAt, repo });
  });
  if (!list.length) {
    throw emptyRepoError(repo);
  }
  try { sessionStorage.setItem(key, JSON.stringify(list)); } catch { /* quota */ }
  return list;
}

async function load(repo: string) {
  const e = state.entries.find((x) => x.repo === repo);
  state.repo = repo;
  state.sel = null;
  state.ghost = "";
  state.obituaryAuthor = "";
  state.departedView = "obituaries";
  state.timelineIdx = 0;
  state.loadError = null;
  state.retryRepo = repo;
  state.seanceQuestion = "";
  state.seanceAnswer = null;
  shell();
  const canvas = document.querySelector(".canvas")!;
  // Validate format before hitting the network
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) {
    canvas.insertAdjacentHTML("beforeend", `<div class="loading" id="ld"></div>`);
    const ldEl = document.getElementById("ld")!;
    ldEl.innerHTML = friendlyPanel(invalidRepoError(repo), { actionLabel: "Back to landing", actionData: "go-landing", actionValue: "1" });
    ldEl.querySelector("[data-go-landing]")?.addEventListener("click", () => boot());
    return;
  }
  canvas.insertAdjacentHTML("beforeend", `<div class="loading" id="ld">Raising ${esc(repo)}…</div>`);
  let list: Commit[];
  if (e) {
    const packed: Packed = await (await fetch(`./data/${e.file}`)).json();
    const snap = unpack(packed);
    state.snap = snap;
    list = snap.commits;
    if (!list.length) {
      const ldEl = document.getElementById("ld");
      if (ldEl) {
        ldEl.innerHTML = friendlyPanel(emptyRepoError(repo), { actionLabel: "Back to landing", actionData: "go-landing", actionValue: "1" });
        ldEl.querySelector("[data-go-landing]")?.addEventListener("click", () => boot());
      }
      return;
    }
  } else {
    try {
      list = await liveHistory(repo, getToken());
    } catch (err) {
      const ve: ViewerError = (err && typeof err === "object" && "kind" in err)
        ? err as ViewerError
        : classifyError({ err, status: 0 });
      state.loadError = ve;
      const ldEl = document.getElementById("ld");
      if (ldEl) {
        ldEl.innerHTML = friendlyPanel(ve, {
          actionLabel: "Back to landing",
          actionData: "go-landing",
          actionValue: "1",
          showTokenAction: ve.kind === "rateLimit",
        });
        ldEl.querySelector("[data-go-landing]")?.addEventListener("click", () => boot());
        ldEl.querySelector("[data-state-retry]")?.addEventListener("click", () => load(state.retryRepo));
        ldEl.querySelector("[data-state-token]")?.addEventListener("click", () => {
          const row = document.getElementById("token-row");
          if (row) { row.hidden = false; (document.getElementById("token-input") as HTMLInputElement | null)?.focus(); }
        });
      }
      return;
    }
  }
  state.commits = chronological(list);
  state.bySha = new Map(state.commits.map((c) => [c.sha, c]));

  // Check ?at= param before building default report
  const qp = new URLSearchParams(location.search);
  const atParam = qp.get("at");
  if (atParam) {
    const atMs = Date.parse(atParam);
    if (!isNaN(atMs)) {
      let best = state.commits.length - 1;
      for (let i = state.commits.length - 1; i >= 0; i--) {
        if (Date.parse(state.commits[i].date) <= atMs) { best = i; break; }
        best = 0;
      }
      state.timelineIdx = best;
    }
  }

  applyTimeline();
  state.report = state.viewReport;
  state.rows = state.viewRows;

  document.getElementById("ld")?.remove();

  // Task 4: sync URL for repo
  syncUrl();

  renderStrip();
  syncScrubber();

  const f = qp.get("file"), d = qp.get("dir");
  if (f && state.viewRows.has(f)) state.sel = { kind: "file", path: f };
  else if (d) state.sel = { kind: "dir", path: d };

  const tabParam = qp.get("tab");
  if (tabParam === "departed") state.tab = "departed";
  else if (tabParam === "curse") state.tab = "curse";
  else if (tabParam === "compare") state.tab = "compare";
  else if (tabParam === "seance") state.tab = "seance";
  else if (tabParam === "trend") state.tab = "trend";
  else if (tabParam === "org") state.tab = "org";
  else state.tab = "dossier";

  renderMap();
  renderBoard();
  if (qp.get("resurrect") && state.sel) resurrect(state.sel.path);
}

/* ── Task 4: URL sync ─────────────────────────────────────────────────────── */

function syncUrl() {
  const u = new URL(location.href);
  u.searchParams.set("repo", state.repo);

  if (state.sel?.kind === "file") {
    u.searchParams.set("file", state.sel.path);
    u.searchParams.delete("dir");
  } else if (state.sel?.kind === "dir") {
    u.searchParams.set("dir", state.sel.path);
    u.searchParams.delete("file");
  } else {
    u.searchParams.delete("file");
    u.searchParams.delete("dir");
  }

  if (state.tab !== "dossier") {
    u.searchParams.set("tab", state.tab);
  } else {
    u.searchParams.delete("tab");
  }

  if (state.timelineIdx > 0 && state.timelineIdx < state.commits.length - 1) {
    u.searchParams.set("at", day(viewDate()));
  } else {
    u.searchParams.delete("at");
  }

  history.replaceState(null, "", u);
}

function shell() {
  app.innerHTML = `
  <div class="bar">
    <button class="mark" id="mark-home" aria-label="Return to landing">Exhume <i>ask the dead why</i></button>
    <nav class="crypt">${state.entries.map((e) => `<button data-repo="${esc(e.repo)}" aria-current="${e.repo === state.repo}">${esc(e.repo)}</button>`).join("")}</nav>
    <form class="summon" id="live"><input id="repoq" placeholder="owner/repo" aria-label="Summon any public GitHub repo" autocomplete="off" spellcheck="false" /><button type="submit">Raise</button></form>
    <div class="search"><input id="q" placeholder="Jump to a file…" autocomplete="off" spellcheck="false" /><ul id="res" hidden></ul></div>
    <button class="btn-token-toggle" id="token-toggle" aria-expanded="false" title="Set GitHub token for higher rate limits">Token</button>
  </div>
  <div class="token-row" id="token-row" hidden>
    <label class="token-label">GitHub token (stays in this browser tab only):</label>
    <input class="token-input" id="token-input" type="password" placeholder="ghp_…" autocomplete="off" spellcheck="false" value="${esc(getToken())}" />
    <button class="btn2 token-save" id="token-save">Save</button>
    <button class="btn2 token-clear" id="token-clear">Clear</button>
    <span class="token-hint" id="token-hint"></span>
  </div>
  <div class="stage">
    <div class="map">
      <div class="strip" id="strip"></div>
      <div class="scrubber-row" id="scrubber-row">
        <span class="scrubber-label-left" id="scrubber-start"></span>
        <input type="range" id="scrubber" class="scrubber" min="0" max="100" step="1" value="100" aria-label="Timeline" />
        <span class="scrubber-date" id="scrubber-label"></span>
        <span class="scrubber-label-right" id="scrubber-end"></span>
      </div>
      <div class="canvas" id="canvas"><svg id="svg"></svg><div class="fx lantern" id="lantern"></div><div class="tip" id="tip"></div></div>
      <div class="legend"><span>alive and tended</span><span class="ramp"></span><span>orphaned, long untouched</span><span style="margin-left:18px"><i class="sw"></i>deleted</span><span style="margin-left:auto">size is how many times a file was rewritten</span></div>
    </div>
    <aside class="board">
      <div class="tabs" role="tablist">
        <button role="tab" data-tab="dossier">Summon</button>
        <button role="tab" data-tab="departed">Departed</button>
        <button role="tab" data-tab="curse">Curse</button>
        <button role="tab" data-tab="seance">Seance</button>
        <button role="tab" data-tab="trend">Trend</button>
        <button role="tab" data-tab="compare">Compare</button>
        <button role="tab" data-tab="org">Graveyard</button>
      </div>
      <div class="pane" id="pane"></div>
    </aside>
  </div>`;

  // Mark returns to landing
  document.getElementById("mark-home")!.addEventListener("click", () => {
    const u = new URL(location.href);
    u.searchParams.delete("repo");
    u.searchParams.delete("file");
    u.searchParams.delete("dir");
    u.searchParams.delete("tab");
    u.searchParams.delete("at");
    history.replaceState(null, "", u);
    renderLanding(app, state.entries, (repo) => load(repo));
  });

  app.querySelectorAll<HTMLButtonElement>(".crypt button").forEach((b) => b.addEventListener("click", () => load(b.dataset.repo!)));
  app.querySelectorAll<HTMLButtonElement>(".tabs button").forEach((b) =>
    b.addEventListener("click", () => {
      state.tab = b.dataset.tab as typeof state.tab;
      syncUrl();
      renderBoard();
    }),
  );
  wireSearch();
  document.getElementById("live")!.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const v = (document.getElementById("repoq") as HTMLInputElement).value.trim().replace(/^https?:\/\/github\.com\//, "").replace(/\.git$/, "").replace(/\/$/, "");
    if (/^[\w.-]+\/[\w.-]+$/.test(v)) load(v);
    else if (v) {
      const pane = document.getElementById("pane");
      if (pane) {
        state.tab = "dossier";
        pane.innerHTML = friendlyPanel(invalidRepoError(v), { actionLabel: "Clear", actionData: "action", actionValue: "clear" });
        pane.querySelector("[data-action='clear']")?.addEventListener("click", () => { (document.getElementById("repoq") as HTMLInputElement).value = ""; renderBoard(); });
      }
    }
  });

  // Task 7: token toggle
  document.getElementById("token-toggle")!.addEventListener("click", () => {
    const row = document.getElementById("token-row")!;
    const btn = document.getElementById("token-toggle")!;
    const hidden = row.hidden;
    row.hidden = !hidden;
    btn.setAttribute("aria-expanded", String(hidden));
    if (hidden) (document.getElementById("token-input") as HTMLInputElement).focus();
  });
  document.getElementById("token-save")!.addEventListener("click", () => {
    const val = (document.getElementById("token-input") as HTMLInputElement).value.trim();
    setToken(val);
    const hint = document.getElementById("token-hint")!;
    hint.textContent = val ? "Saved. Live repos will fetch 100 commits." : "Cleared.";
    setTimeout(() => { hint.textContent = ""; }, 2500);
  });
  document.getElementById("token-clear")!.addEventListener("click", () => {
    setToken("");
    (document.getElementById("token-input") as HTMLInputElement).value = "";
    const hint = document.getElementById("token-hint")!;
    hint.textContent = "Cleared.";
    setTimeout(() => { hint.textContent = ""; }, 2000);
  });

  document.querySelectorAll("body > .fx, body > .themes").forEach((n) => n.remove());
  document.body.insertAdjacentHTML("beforeend", `<div class="fx paper"></div><div class="fx crt"></div>`);
  document.querySelectorAll<HTMLButtonElement>(".themes button").forEach((b) => b.addEventListener("click", () => setTheme(b.dataset.t as Theme)));
  const cv = document.getElementById("canvas")!;
  cv.addEventListener("mousemove", (e) => { const r = cv.getBoundingClientRect(); const l = document.getElementById("lantern")!; l.style.setProperty("--mx", e.clientX - r.left + "px"); l.style.setProperty("--my", e.clientY - r.top + "px"); });
  window.addEventListener("resize", debounce(() => state.viewReport && renderMap(), 150));

  // Wire timeline scrubber (debounced)
  const debouncedScrub = debounce((val: number) => {
    state.timelineIdx = val >= state.commits.length - 1 ? 0 : val;
    applyTimeline();
    state.report = state.viewReport;
    state.rows = state.viewRows;
    syncUrl();
    const lbl = document.getElementById("scrubber-label");
    if (lbl) lbl.textContent = day(viewDate());
    renderStrip();
    renderMap();
    renderBoard();
  }, 120);

  document.getElementById("scrubber")?.addEventListener("input", (ev) => {
    const val = parseInt((ev.target as HTMLInputElement).value, 10);
    const lbl = document.getElementById("scrubber-label");
    if (lbl && state.commits.length) {
      const c = state.commits[Math.min(val, state.commits.length - 1)];
      if (c) lbl.textContent = day(c.date);
    }
    debouncedScrub(val);
  });
}

function debounce<T extends (...a: never[]) => void>(fn: T, ms: number) {
  let t: number | undefined;
  return (...a: Parameters<T>) => { clearTimeout(t); t = window.setTimeout(() => fn(...a), ms); };
}

function renderStrip() {
  const r = state.viewReport!;
  const alive = r.files.filter((f) => f.alive);
  const haunted = alive.filter((f) => f.haunting === "haunted").length;
  const vc = state.viewCommits;
  const a = state.commits[0].date, z = state.commits[state.commits.length - 1].date;
  const isFiltered = state.timelineIdx > 0 && state.timelineIdx < state.commits.length - 1;
  document.getElementById("strip")!.innerHTML = `
    <h1>${esc(state.repo)}</h1>
    <span><b>${vc.length.toLocaleString()}</b>${isFiltered ? `<span class="scrubber-filtered"> of ${state.commits.length.toLocaleString()}</span>` : ""} commits, ${year(a)} to ${year(z)}</span>
    <span><b>${r.ghosts.length}</b> departed authors</span>
    <span><b>${haunted}</b> haunted files</span>
    <span><b>${r.deleted.length.toLocaleString()}</b> buried</span>
    <label><input type="checkbox" id="dead" ${state.showDead ? "checked" : ""}/> show the dead</label>
    <button class="btn-copy-link" id="copy-link" title="Copy shareable link">Copy link</button>`;

  document.getElementById("dead")!.addEventListener("change", (e) => { state.showDead = (e.target as HTMLInputElement).checked; renderMap(); });

  // Task 4: Copy link button
  document.getElementById("copy-link")!.addEventListener("click", async (ev) => {
    syncUrl();
    const url = location.href;
    const btn = ev.currentTarget as HTMLButtonElement;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        // Fallback: select a temporary input
        const inp = document.createElement("input");
        inp.value = url;
        inp.style.position = "fixed"; inp.style.opacity = "0";
        document.body.appendChild(inp);
        inp.select();
        document.execCommand("copy");
        inp.remove();
      }
      const orig = btn.textContent!;
      btn.textContent = "Copied!";
      setTimeout(() => { btn.textContent = orig; }, 1500);
    } catch { /* ignore */ }
  });

  // Set scrubber range endpoints
  const startEl = document.getElementById("scrubber-start");
  const endEl = document.getElementById("scrubber-end");
  if (startEl) startEl.textContent = year(a);
  if (endEl) endEl.textContent = year(z);
}

function buildTree(): TreeNode {
  const root: TreeNode = { name: "", path: "", children: [] };
  for (const f of state.viewReport!.files) {
    if (!f.alive && !state.showDead) continue;
    const parts = f.path.split("/");
    let cur = root;
    for (let i = 0; i < parts.length - 1; i++) {
      const p = parts.slice(0, i + 1).join("/");
      let next = cur.children!.find((c) => c.path === p && c.children);
      if (!next) { next = { name: parts[i], path: p, children: [] }; cur.children!.push(next); }
      cur = next;
    }
    cur.children!.push({ name: parts[parts.length - 1], path: f.path, row: f, value: Math.max(1, f.commits) });
  }
  return root;
}

function renderMap() {
  const box = document.getElementById("canvas")!;
  const svg = document.getElementById("svg")!;
  const W = box.clientWidth, H = box.clientHeight;
  if (!W || !H) return;
  const root = hierarchy(buildTree()).sum((d) => d.value ?? 0).sort((a, b) => (b.value ?? 0) - (a.value ?? 0));
  const laid = treemap<TreeNode>().size([W, H]).tile(treemapSquarify.ratio(1.2)).paddingInner(1).paddingOuter(2).paddingTop((n) => (n.depth === 0 ? 0 : n.children ? 15 : 0))(root);
  const leaves = laid.leaves();
  const dirs = laid.descendants().filter((n) => n.children && n.depth > 0 && n.x1 - n.x0 > 40 && n.y1 - n.y0 > 22);
  const sel = state.sel;
  const sorted = state.viewReport!.files.filter((f) => f.alive).map((f) => f.decay).sort((a, b) => a - b);
  const pct = (d: number) => {
    let lo = 0, hi = sorted.length;
    while (lo < hi) { const m = (lo + hi) >> 1; if (sorted[m] < d) lo = m + 1; else hi = m; }
    return sorted.length ? lo / sorted.length : 0;
  };
  const topHaunted = new Set(state.viewReport!.files.filter((f) => f.alive && f.haunting === "haunted").sort((a, b) => b.commits * b.decay - a.commits * a.decay).slice(0, 25).map((f) => f.path));
  let out = "";
  for (const d of dirs) {
    const on = sel?.kind === "dir" && sel.path === d.data.path;
    out += `<rect class="dirbox" x="${d.x0}" y="${d.y0}" width="${d.x1 - d.x0}" height="${d.y1 - d.y0}"/>`;
    out += `<text class="dirlabel ${on ? "sel" : ""}" data-dir="${esc(d.data.path)}" x="${d.x0 + 5}" y="${d.y0 + 11}">${esc(clip(d.data.name, Math.max(3, Math.floor((d.x1 - d.x0 - 10) / 7))))}</text>`;
  }
  for (const l of leaves as HierarchyRectangularNode<TreeNode>[]) {
    const row = l.data.row!;
    const w = l.x1 - l.x0, h = l.y1 - l.y0;
    if (w < 0.6 || h < 0.6) continue;
    const cls = ["cell", !row.alive ? "dead" : "", row.alive && topHaunted.has(row.path) ? "haunted" : "", sel?.kind === "file" && sel.path === row.path ? "sel" : ""].join(" ");
    const fill = row.alive ? ` fill="${ramp(0.12 + pct(row.decay) * 0.8)}"` : "";
    out += `<rect class="${cls}" data-path="${esc(row.path)}" x="${l.x0}" y="${l.y0}" width="${w}" height="${h}"${fill}/>`;
    if (w > 64 && h > 16 && row.alive) out += `<text class="cell-label" x="${l.x0 + 4}" y="${l.y0 + 11}" style="fill:${pct(row.decay) > 0.5 ? "var(--label-light)" : "var(--label-dark)"}">${esc(clip(l.data.name, Math.floor((w - 8) / 6.2)))}</text>`;
  }
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.innerHTML = out;
  const tip = document.getElementById("tip")!;
  svg.querySelectorAll<SVGRectElement>("rect.cell").forEach((el) => {
    el.addEventListener("mousemove", (ev) => {
      const r = state.viewRows.get(el.dataset.path!)!;
      tip.innerHTML = `<div class="p">${esc(r.path)}</div><div class="m">${r.alive ? `${r.commits} rewrites · last touched ${day(r.lastTouched)}` : `buried · last touched ${day(r.lastTouched)}`}</div>`;
      tip.classList.add("on");
      const b = box.getBoundingClientRect();
      const x = Math.min((ev as MouseEvent).clientX - b.left + 14, W - 330);
      tip.style.left = Math.max(0, x) + "px";
      tip.style.top = Math.min((ev as MouseEvent).clientY - b.top + 16, H - 60) + "px";
    });
    el.addEventListener("mouseleave", () => tip.classList.remove("on"));
    el.addEventListener("click", () => select({ kind: "file", path: el.dataset.path! }));
  });
  svg.querySelectorAll<SVGTextElement>("text.dirlabel").forEach((el) => el.addEventListener("click", () => select({ kind: "dir", path: el.dataset.dir! })));
}

function select(s: Sel) {
  state.sel = s;
  state.tab = "dossier";
  state.obituaryAuthor = "";
  syncUrl();
  renderMap();
  renderBoard();
}

function renderBoard() {
  document.querySelectorAll<HTMLButtonElement>(".tabs button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === state.tab)));
  const pane = document.getElementById("pane")!;
  pane.scrollTop = 0;
  if (state.tab === "curse") {
    pane.innerHTML = curseHtml();
  } else if (state.tab === "departed") {
    pane.innerHTML = departedHtml();
  } else if (state.tab === "compare") {
    pane.innerHTML = compareHtml();
  } else if (state.tab === "org") {
    pane.innerHTML = orgPaneHtml({
      owner: state.orgOwner,
      rows: state.orgRows,
      loading: state.orgLoading,
      progress: state.orgProgress,
      error: state.orgError,
      tokenSet: !!getToken(),
    });
  } else if (state.tab === "seance") {
    const knownPaths = new Set([...state.viewRows.keys()]);
    pane.innerHTML = seancePaneHtml(
      { commits: state.viewCommits, knownPaths, onFilePick: (p) => select({ kind: "file", path: p }), onLoad: load },
      state.seanceQuestion,
      state.seanceAnswer,
    );
    wireSeance(pane, { commits: state.viewCommits, knownPaths, onFilePick: (p) => select({ kind: "file", path: p }), onLoad: load }, (q, result) => {
      state.seanceQuestion = q;
      state.seanceAnswer = result;
      renderBoard();
    });
    wirePane(pane);
    return; // already wired
  } else if (state.tab === "trend") {
    const data = state.viewCommits.length >= 40 ? hauntingSeries(state.viewCommits, 16) : [];
    pane.innerHTML = trendPaneHtml(state.viewCommits);
    wireTrend(pane, data, (isoDate) => {
      // Click on trend point → scrub timeline to that date
      const ms = Date.parse(isoDate);
      if (isNaN(ms)) return;
      let best = state.commits.length - 1;
      for (let i = state.commits.length - 1; i >= 0; i--) {
        if (Date.parse(state.commits[i].date) <= ms) { best = i; break; }
        best = 0;
      }
      state.timelineIdx = best;
      applyTimeline();
      state.report = state.viewReport;
      state.rows = state.viewRows;
      syncUrl();
      const lbl = document.getElementById("scrubber-label");
      if (lbl) lbl.textContent = day(viewDate());
      syncScrubber();
      renderStrip();
      renderMap();
      renderBoard();
    });
    wirePane(pane);
    return;
  } else {
    pane.innerHTML = state.sel ? (state.sel.kind === "file" ? fileHtml(state.sel.path) : dirHtml(state.sel.path)) : emptyHtml();
  }
  wirePane(pane);
}

function emptyHtml() {
  const r = state.viewReport!;
  const worst = r.files.filter((f) => f.alive).sort((a, b) => b.commits * b.decay - a.commits * a.decay)[0];
  return `<div class="empty">
    <p class="eyebrow">The board is quiet</p>
    <p class="verdict">Pick a file on the map and ask it <em>why</em> it is still here.</p>
    <p class="meta">Dark cells are files whose authors left and nobody has touched in years. Cells that breathe red are haunted: rewritten again and again by people who are gone.</p>
    ${worst ? `<div class="actions"><button class="btn1" data-pick="${esc(worst.path)}">Summon the most haunted file</button></div><p class="hint">${esc(worst.path)}</p>` : ""}
    <div class="glyphs"><span>A B C D E F G H I J K L M</span><span>N O P Q R S T U V W X Y Z</span></div>
  </div>`;
}

function spiritsHtml(authors: Record<string, number>, limit = 7) {
  const g = new Map(state.viewReport!.ghosts.map((x) => [x.name, x]));
  const total = Object.values(authors).reduce((s, n) => s + n, 0) || 1;
  return Object.entries(authors).sort((a, b) => b[1] - a[1]).slice(0, limit).map(([n, k]) => {
    const gh = g.get(n);
    return `<div class="spirit btn ${gh ? "gone" : ""}" data-ghost="${esc(n)}"><span class="n">${esc(n)}</span><span class="s">${gh ? `gone ${pretty(gh.daysSilent)}` : "still around"}</span><span class="bar2"><i style="width:${Math.round((k / total) * 100)}%"></i></span></div>`;
  }).join("");
}

function sparkHtml(shas: string[]) {
  const dates = shas.map((s) => state.bySha.get(s)?.date).filter(Boolean) as string[];
  if (!dates.length) return "";
  const t0 = Date.parse(state.commits[0].date), t1 = Date.parse(state.commits[state.commits.length - 1].date);
  const N = 48, bins = new Array(N).fill(0);
  for (const d of dates) bins[Math.min(N - 1, Math.floor(((Date.parse(d) - t0) / (t1 - t0 || 1)) * N))]++;
  const max = Math.max(...bins);
  const bw = 300 / N;
  const bars = bins.map((v, i) => `<rect x="${i * bw + 0.5}" y="${50 - (v / max) * 46}" width="${bw - 1}" height="${Math.max(v ? 1.5 : 0, (v / max) * 46)}" fill="#a39b86"/>`).join("");
  return `<svg class="spark" viewBox="0 0 300 56" preserveAspectRatio="none"><line x1="0" x2="300" y1="50.5" y2="50.5" stroke="#2a2721"/>${bars}</svg>
  <div class="meta" style="display:flex;justify-content:space-between"><span>${year(state.commits[0].date)}</span><span>${year(state.commits[state.commits.length - 1].date)}</span></div>`;
}

function refLinks(refs: Array<{ kind: string; ref: string }>) {
  const seen = [...new Set(refs.filter((r) => r.kind !== "revert").map((r) => r.ref))].slice(0, 10);
  if (!seen.length) return "";
  return `<section><h3>Linked discussions</h3><div class="refs">${seen.map((r) => `<a href="https://github.com/${esc(state.repo)}/issues/${esc(r.slice(1))}" target="_blank" rel="noopener">${esc(r)}</a>`).join("")}</div></section>`;
}

function fileHtml(path: string) {
  const row = state.viewRows.get(path);
  const w = whyExists(state.viewCommits, path);
  if (!row || !w) {
    return friendlyPanel(noHistoryError(path), { actionLabel: "Back to map", actionData: "action", actionValue: "clear" });
  }
  const g = ghostSet();
  const total = Object.values(w.authors).reduce((s, n) => s + n, 0);
  const goneShare = Object.entries(w.authors).filter(([n]) => g.has(n)).reduce((s, [, k]) => s + k, 0) / (total || 1);
  const idx = buildFileIndex(state.viewCommits).get(path);
  const days = Math.floor((Date.parse(state.viewReport!.now) - Date.parse(row.lastTouched)) / 86400000);
  const verdict = !row.alive
    ? `Buried in <em>${year(row.lastTouched)}</em>. It lived ${pretty(Math.floor((Date.parse(row.lastTouched) - Date.parse(row.firstTouched)) / 86400000))}.`
    : row.haunting === "haunted"
      ? `Rewritten <em>${row.commits} times</em>, ${Math.round(goneShare * 100)}% of it by people who left.`
      : goneShare > 0.5
        ? `Mostly written by <em>people who are gone</em>. Untouched for ${pretty(days)}.`
        : `Still tended. Last touched ${pretty(days)} ago.`;
  return `
    <p class="eyebrow">Summoned</p>
    <p class="path">${esc(path)}<span class="badge ${row.alive ? row.haunting : "dead"}">${row.alive ? row.haunting : "buried"}</span></p>
    <p class="verdict">${verdict}</p>
    ${w.born ? `<section><h3>Born ${day(w.born.date)}</h3><p class="quote">"${esc(clip(w.born.subject, 140))}"</p><div class="meta">${esc(w.born.author)} · ${esc(w.born.sha.slice(0, 7))}</div></section>` : ""}
    ${w.lastTouch && w.lastTouch !== w.born ? `<section><h3>${row.alive ? "Last touched" : "Last breath"} ${day(w.lastTouch.date)}</h3><p class="quote">"${esc(clip(w.lastTouch.subject, 140))}"</p><div class="meta">${esc(w.lastTouch.author)} · ${esc(w.lastTouch.sha.slice(0, 7))}</div></section>` : ""}
    <section><h3>Spirits · bus factor ${row.busFactor}</h3>${spiritsHtml(w.authors)}</section>
    ${w.turningPoints.length ? `<section><h3>Turning points</h3>${w.turningPoints.map((c) => `<div class="tp"><span class="d">${day(c.date)}</span> ${esc(c.author)}<br/>${esc(clip(c.subject, 120))}</div>`).join("")}</section>` : ""}
    ${refLinks(w.references)}
    ${idx ? `<section><h3>Rewrites over time</h3>${sparkHtml(idx.shas)}</section>` : ""}
    <div class="actions">
      <button class="btn1" data-resurrect="${esc(path)}">Resurrect</button>
      <button class="btn2" data-copy="Use the exhume MCP server: run why_exists on ${esc(path)} and tell me whether it is safe to change.">Copy Kiro prompt</button>
    </div>`;
}

function dirHtml(prefix: string) {
  const files = state.viewReport!.files.filter((f) => f.path.startsWith(prefix + "/"));
  if (!files.length) return emptyHtml();
  const alive = files.filter((f) => f.alive);
  const idx = buildFileIndex(state.viewCommits);
  const authors: Record<string, number> = {};
  const shas: string[] = [];
  for (const f of files) { const h = idx.get(f.path); if (!h) continue; shas.push(...h.shas); for (const [n, k] of Object.entries(h.authors)) authors[n] = (authors[n] ?? 0) + k; }
  const avg = alive.length ? alive.reduce((s, f) => s + f.decay, 0) / alive.length : 1;
  const worst = [...alive].sort((a, b) => b.decay * b.commits - a.decay * a.commits).slice(0, 5);
  const last = files.map((f) => f.lastTouched).sort().pop()!;
  return `
    <p class="eyebrow">Summoned folder</p>
    <p class="path">${esc(prefix)}/</p>
    <p class="verdict">${alive.length} files standing, <em>${files.length - alive.length} buried</em>. Last touched ${day(last)}.</p>
    <section><h3>Average decay</h3><div class="ramp" style="width:100%;height:6px;position:relative"><i style="position:absolute;left:${Math.round(avg * 100)}%;top:-4px;width:2px;height:14px;background:#e6dfcd"></i></div></section>
    <section><h3>Spirits</h3>${spiritsHtml(authors)}</section>
    ${worst.length ? `<section><h3>Most haunted inside</h3>${worst.map((f) => `<div class="spirit btn" data-pick="${esc(f.path)}"><span class="n">${esc(f.path.slice(prefix.length + 1))}</span><span class="s">${f.commits} rewrites</span></div>`).join("")}</section>` : ""}
    <section><h3>Rewrites over time</h3>${sparkHtml(shas)}</section>
    <div class="actions">
      <button class="btn1" data-resurrect="${esc(prefix)}">Resurrect this folder</button>
      <button class="btn2" data-copy="Use the exhume MCP server: run resurrect_bundle on ${esc(prefix)} and draft a plan to revive it.">Copy Kiro prompt</button>
    </div>`;
}

/* ── Task 5 + 6: Curse tab with badge export ─────────────────────────────── */

function buildBadgeReport() {
  const r = state.viewReport!;
  const alive = r.files.filter((f) => f.alive);
  const haunted = alive.filter((f) => f.haunting === "haunted").length;
  return {
    files: alive.length,
    departed: r.ghosts.length,
    hauntedShare: alive.length > 0 ? haunted / alive.length : 0,
  };
}

function curseHtml(): string {
  const entries = curseList(state.viewCommits, 15);
  const maxScore = entries.length ? entries[0].score : 100;
  const rows = entries.map((e) => {
    const pct = Math.round((e.score / Math.max(1, maxScore)) * 100);
    return `<div class="curse-row btn" data-pick="${esc(e.path)}">
      <div class="curse-path">${esc(e.path)}<span class="badge ${e.haunting}">${e.haunting}</span></div>
      <div class="curse-bar-wrap"><div class="curse-bar" style="width:${pct}%"></div><span class="curse-score">${e.score}</span></div>
      <div class="curse-reason">${esc(e.reason)}</div>
    </div>`;
  }).join("");

  return `
    <p class="eyebrow">Curse list</p>
    <p class="verdict">Top <em>${entries.length} files</em> ranked by risk score.</p>
    <div class="curse-list">${rows || '<p class="meta">No cursed files in this slice.</p>'}</div>
    <div class="actions">
      <button class="btn1" id="dl-badge">Download SVG badge</button>
      <button class="btn2" id="copy-markdown">Copy README snippet</button>
      <button class="btn2" id="export-haunted">Export HAUNTED.md</button>
      <button class="btn2" id="export-haunted-html">Download HTML report</button>
      <button class="btn2" id="dl-card">Download share card</button>
    </div>
    <p class="meta">Download the badge, commit it as haunted-badge.svg next to your README, then paste the snippet.</p>`;
}

/* ── Task 6: Compare tab ─────────────────────────────────────────────────── */

function compareHtml(): string {
  const otherRepos = state.entries.filter((e) => e.repo !== state.repo);

  const repoOptions = otherRepos.map((e) =>
    `<option value="${esc(e.repo)}" ${state.compareRepo === e.repo ? "selected" : ""}>${esc(e.repo)}</option>`
  ).join("");

  if (state.compareLoading) {
    return `
      <p class="eyebrow">Compare</p>
      <p class="verdict" style="font-size:15px">Raising <em>${esc(state.compareRepo)}</em>…</p>`;
  }

  if (state.compareError) {
    return `
      <p class="eyebrow">Compare</p>
      <p class="verdict" style="font-size:15px; color:var(--rust)">Could not raise repo.</p>
      <p class="meta">${esc(state.compareError)}</p>
      <div class="compare-picker">
        <select class="compare-select" id="cmp-select">${repoOptions}</select>
        <form class="compare-live" id="cmp-live"><input id="cmp-repoq" class="compare-input" placeholder="owner/repo" autocomplete="off" spellcheck="false"/><button class="btn2" type="submit">Raise</button></form>
      </div>`;
  }

  const result = state.compareCommits
    ? compareRepos(state.viewCommits, state.compareCommits)
    : null;

  const pickerHtml = `
    <div class="compare-picker">
      <select class="compare-select" id="cmp-select">
        <option value="">— pick a repo from the crypt —</option>
        ${repoOptions}
      </select>
      <form class="compare-live" id="cmp-live">
        <input id="cmp-repoq" class="compare-input" placeholder="owner/repo" autocomplete="off" spellcheck="false"/>
        <button class="btn2" type="submit">Raise</button>
      </form>
    </div>`;

  if (!result) {
    return `
      <p class="eyebrow">Compare</p>
      <p class="verdict" style="font-size:15px">Pick a second repo to compare.</p>
      ${pickerHtml}`;
  }

  const { a, b, verdict } = result;

  const pct = (v: number, max: number) => max > 0 ? Math.round((v / max) * 100) : 0;

  const metricRows = [
    {
      label: "Commits",
      av: a.commits, bv: b.commits,
      fmt: (v: number) => v.toLocaleString(),
      max: Math.max(a.commits, b.commits),
    },
    {
      label: "Alive files",
      av: a.files, bv: b.files,
      fmt: (v: number) => v.toLocaleString(),
      max: Math.max(a.files, b.files),
    },
    {
      label: "Haunted share",
      av: a.hauntedShare, bv: b.hauntedShare,
      fmt: (v: number) => `${(v * 100).toFixed(0)}%`,
      max: 1,
    },
    {
      label: "Avg decay",
      av: a.avgDecay, bv: b.avgDecay,
      fmt: (v: number) => v.toFixed(2),
      max: 1,
    },
    {
      label: "Departed authors",
      av: a.departed, bv: b.departed,
      fmt: (v: number) => v.toLocaleString(),
      max: Math.max(a.departed, b.departed),
    },
    {
      label: "Bus-factor-one share",
      av: a.busFactorOneShare, bv: b.busFactorOneShare,
      fmt: (v: number) => `${(v * 100).toFixed(0)}%`,
      max: 1,
    },
  ];

  const tableHtml = `
    <table class="cmp-table">
      <thead><tr><th>Metric</th><th>${esc(state.repo)}</th><th>${esc(state.compareRepo)}</th></tr></thead>
      <tbody>
        ${metricRows.map((row) => `
          <tr>
            <td class="cmp-metric">${esc(row.label)}</td>
            <td class="cmp-cell">
              <span class="cmp-val">${row.fmt(row.av)}</span>
              <div class="cmp-bar-wrap"><div class="cmp-bar cmp-bar-a" style="width:${pct(row.av, row.max)}%"></div></div>
            </td>
            <td class="cmp-cell">
              <span class="cmp-val">${row.fmt(row.bv)}</span>
              <div class="cmp-bar-wrap"><div class="cmp-bar cmp-bar-b" style="width:${pct(row.bv, row.max)}%"></div></div>
            </td>
          </tr>`).join("")}
      </tbody>
    </table>`;

  const cursedA = a.topCursed.length
    ? `<section><h3>${esc(state.repo)} — most cursed</h3>${a.topCursed.map((e) => `<div class="curse-row"><div class="curse-path">${esc(e.path)}<span class="badge ${e.haunting}">${e.haunting}</span></div><div class="curse-reason">${esc(e.reason)}</div></div>`).join("")}</section>`
    : "";
  const cursedB = b.topCursed.length
    ? `<section><h3>${esc(state.compareRepo)} — most cursed</h3>${b.topCursed.map((e) => `<div class="curse-row"><div class="curse-path">${esc(e.path)}<span class="badge ${e.haunting}">${e.haunting}</span></div><div class="curse-reason">${esc(e.reason)}</div></div>`).join("")}</section>`
    : "";

  return `
    <p class="eyebrow">Compare</p>
    <p class="verdict">${esc(verdict)}</p>
    ${pickerHtml}
    ${tableHtml}
    ${cursedA}
    ${cursedB}`;
}

async function loadCompareRepo(repo: string) {
  if (!repo) return;
  state.compareRepo = repo;
  state.compareLoading = true;
  state.compareError = "";
  state.compareCommits = null;
  renderBoard();

  try {
    const e = state.entries.find((x) => x.repo === repo);
    let list: Commit[];
    if (e) {
      const packed: Packed = await (await fetch(`./data/${e.file}`)).json();
      const snap = unpack(packed);
      list = snap.commits;
    } else {
      list = await liveHistory(repo, getToken());
    }
    state.compareCommits = chronological(list);
  } catch (err) {
    state.compareError = err instanceof Error ? err.message : String(err);
  }

  state.compareLoading = false;
  renderBoard();
}

/* ── Graveyard tab: scan an owner's repos, rank by haunted share ────────── */

async function loadOrg(owner: string) {
  owner = owner.trim().replace(/^https?:\/\/github\.com\//, "").replace(/\/$/, "");
  if (!/^[\w.-]+$/.test(owner)) return;
  state.orgOwner = owner;
  state.orgRows = null;
  state.orgError = "";
  state.orgLoading = true;
  state.orgProgress = "Listing repos…";
  renderBoard();

  const token = getToken();
  const authedFetch = async (url: string): Promise<Response> => {
    const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;
    return fetch(url, { headers });
  };

  let repos: string[];
  try {
    repos = await listOwnerRepos(owner, authedFetch);
  } catch (e) {
    state.orgLoading = false;
    state.orgError = e instanceof Error ? e.message : String(e);
    renderBoard();
    return;
  }

  const rows: OrgRow[] = [];
  state.orgRows = rows;
  for (let i = 0; i < repos.length; i++) {
    const full = repos[i];
    state.orgProgress = `Reading ${full} (${i + 1} of ${repos.length})…`;
    renderBoard();
    try {
      const vitals = await fetchRepoVitals(full, authedFetch);
      rows.push({
        repo: full,
        name: full.split("/")[1] ?? full,
        ...vitals,
        score: burialScore(vitals),
      });
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      rows.push({ repo: full, name: full.split("/")[1] ?? full, commits: 0, lastCommit: "", contributors: 0, carriedBy: 0, score: 0, failed: msg });
      // A fully spent rate budget fails every remaining repo too; stop the walk.
      if ((e as { fatal?: boolean }).fatal) break;
    }
  }

  state.orgLoading = false;
  state.orgProgress = "";
  renderBoard();
}


/* ── Departed tab with obituary pane ─────────────────────────────────────── */

function obituaryHtml(author: string): string {
  const obit = obituary(state.viewCommits, author);
  if (!obit) return departedHtml();

  const soleNote = obit.solelyOwned.length
    ? `<section><h3>Solely owns</h3>${obit.solelyOwned.slice(0, 8).map((p) => `<div class="spirit btn" data-pick="${esc(p)}"><span class="n">${esc(p)}</span></div>`).join("")}</section>`
    : "";

  let whoNote = "";
  if (obit.solelyOwned.length) {
    const path = obit.solelyOwned[0];
    const contributors = whoToAsk(state.viewCommits, path);
    if (contributors.length > 1) {
      const living = contributors.filter((c) => !c.departed).slice(0, 3);
      if (living.length) {
        whoNote = `<section><h3>Who to ask now — ${esc(path)}</h3><p class="meta">${living.map((c) => `${esc(c.name)} (${Math.round(c.share * 100)}%)`).join(", ")}</p></section>`;
      }
    }
  }

  return `
    <button class="btn-back" data-obit-back="1">← All departed</button>
    <p class="eyebrow" style="margin-top:14px">Obituary</p>
    <p class="path">${esc(obit.author)}<span class="badge dead">departed</span></p>
    <p class="verdict">Gone <em>${pretty(obit.daysSilent)}</em>. ${obit.commitCount} commits, ${year(obit.firstCommit)} to ${year(obit.lastCommit)}.</p>
    <section>
      <h3>Last words</h3>
      ${obit.lastSubjects.map((s) => `<p class="quote">"${esc(clip(s, 120))}"</p>`).join("")}
    </section>
    <section>
      <h3>Favourite haunts</h3>
      ${obit.favoriteFiles.map((p) => `<div class="spirit btn" data-pick="${esc(p)}"><span class="n">${esc(p)}</span></div>`).join("")}
    </section>
    ${soleNote}
    ${whoNote}
    ${ifLeavesHtml(ifLeaves(state.viewCommits, author))}`;
}

function departedHtml() {
  if (state.obituaryAuthor) return obituaryHtml(state.obituaryAuthor);

  const r = state.viewReport!;
  if (state.departedView === "lastwords") {
    return lastWordsTabHtml(state.viewCommits, "lastwords");
  }
  return obituariesListHtml(state.viewCommits, "obituaries", r.ghosts);
}

function wirePane(pane: HTMLElement) {
  pane.querySelectorAll<HTMLElement>("[data-pick]").forEach((el) => el.addEventListener("click", () => select({ kind: "file", path: el.dataset.pick! })));
  pane.querySelectorAll<HTMLElement>("[data-raise]").forEach((el) => el.addEventListener("click", () => load(el.dataset.raise!)));
  pane.querySelector<HTMLFormElement>("#org-form")?.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const v = (pane.querySelector("#org-owner") as HTMLInputElement).value.trim();
    if (v && !state.orgLoading) loadOrg(v);
  });
  pane.querySelectorAll<HTMLElement>("[data-ghost]").forEach((el) => el.addEventListener("click", () => { state.ghost = el.dataset.ghost!; state.tab = "departed"; state.obituaryAuthor = ""; renderBoard(); }));
  pane.querySelectorAll<HTMLElement>("[data-obit]").forEach((el) => el.addEventListener("click", () => { state.obituaryAuthor = el.dataset.obit!; state.tab = "departed"; renderBoard(); }));
  pane.querySelectorAll<HTMLElement>("[data-obit-back]").forEach((el) => el.addEventListener("click", () => { state.obituaryAuthor = ""; renderBoard(); }));
  pane.querySelectorAll<HTMLElement>("[data-dep-view]").forEach((el) => el.addEventListener("click", () => { state.departedView = el.dataset.depView as typeof state.departedView; state.obituaryAuthor = ""; renderBoard(); }));
  pane.querySelectorAll<HTMLElement>("[data-resurrect]").forEach((el) => el.addEventListener("click", () => resurrect(el.dataset.resurrect!)));
  pane.querySelectorAll<HTMLElement>("[data-copy]").forEach((el) => el.addEventListener("click", async () => {
    await navigator.clipboard?.writeText(el.dataset.copy!);
    const t = el.textContent; el.textContent = "Copied"; setTimeout(() => (el.textContent = t), 1200);
  }));

  // Task 5: Download SVG badge
  pane.querySelector("#dl-badge")?.addEventListener("click", () => {
    const report = buildBadgeReport();
    const svg = badgeSvg(report);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    a.download = "haunted-badge.svg";
    a.click();
  });

  // Task 5: Copy Markdown
  pane.querySelector("#copy-markdown")?.addEventListener("click", async (ev) => {
    const btn = ev.currentTarget as HTMLButtonElement;
    const report = buildBadgeReport();
    // Relative path: the user downloads the SVG and commits it beside their README.
    const md = badgeMarkdown("./haunted-badge.svg", report);
    await navigator.clipboard?.writeText(md);
    const orig = btn.textContent!;
    btn.textContent = "Copied!";
    setTimeout(() => { btn.textContent = orig; }, 1500);
  });

  // Export HAUNTED.md
  pane.querySelector("#export-haunted")?.addEventListener("click", () => {
    const md = hauntedReport(state.viewCommits);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([md], { type: "text/markdown" }));
    a.download = "HAUNTED.md";
    a.click();
  });

  pane.querySelector("#dl-card")?.addEventListener("click", () => downloadShareCard(cardStats(state.repo, state.viewCommits)));

  // Export HAUNTED.html
  pane.querySelector("#export-haunted-html")?.addEventListener("click", () => {
    const html = hauntedHtml(state.viewCommits, state.repo);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    a.download = "HAUNTED.html";
    a.click();
  });

  // Task 6: Compare tab wiring
  const cmpSelect = pane.querySelector<HTMLSelectElement>("#cmp-select");
  cmpSelect?.addEventListener("change", () => {
    const v = cmpSelect.value;
    if (v) loadCompareRepo(v);
  });
  const cmpLive = pane.querySelector<HTMLFormElement>("#cmp-live");
  cmpLive?.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const v = (pane.querySelector("#cmp-repoq") as HTMLInputElement).value.trim().replace(/^https?:\/\/github\.com\//, "").replace(/\.git$/, "").replace(/\/$/, "");
    if (/^[\w.-]+\/[\w.-]+$/.test(v)) loadCompareRepo(v);
  });
}

function resurrect(prefix: string) {
  const b = resurrectBundle(state.viewCommits, prefix);
  if (!b) return;
  const safe = prefix.replace(/[^\w.-]+/g, "-").replace(/^-+|-+$/g, "") || "module";
  const tabs = [
    { id: "requirements", label: "requirements.md", dest: `.kiro/specs/revive-${safe}/requirements.md`, body: b.requirements },
    { id: "design", label: "design.md", dest: `.kiro/specs/revive-${safe}/design.md`, body: b.design },
    { id: "tasks", label: "tasks.md", dest: `.kiro/specs/revive-${safe}/tasks.md`, body: b.tasks },
    { id: "steering", label: "steering", dest: `.kiro/steering/history-${safe}.md`, body: b.steering },
  ];
  let cur = 0;
  const veil = document.createElement("div");
  veil.className = "veil";
  const paint = () => {
    veil.innerHTML = `<div class="sheet" role="dialog" aria-label="Resurrection bundle">
      <header><h2>Resurrect <span style="color:var(--brass)">${esc(prefix)}</span></h2><button class="x" aria-label="Close">×</button></header>
      <div class="tabs">${tabs.map((t, i) => `<button data-i="${i}" aria-selected="${i === cur}">${t.label}</button>`).join("")}</div>
      <pre>${esc(tabs[cur].body)}</pre>
      <footer><button class="btn1" data-act="copy">Copy</button><button class="btn2" data-act="dl">Download</button><button class="btn2" data-act="all">Copy all four</button>${/^[\w.-]+\/[\w.-]+$/.test(state.repo) ? '<button class="btn2" data-act="issue">Open as GitHub issue</button>' : ""}<span>save as ${esc(tabs[cur].dest)}</span></footer></div>`;
    veil.querySelector(".x")!.addEventListener("click", () => veil.remove());
    veil.querySelectorAll<HTMLButtonElement>(".tabs button").forEach((b) => b.addEventListener("click", () => { cur = +b.dataset.i!; paint(); }));
    veil.querySelector('[data-act="copy"]')!.addEventListener("click", async (e) => { await navigator.clipboard?.writeText(tabs[cur].body); (e.target as HTMLElement).textContent = "Copied"; });
    veil.querySelector('[data-act="all"]')!.addEventListener("click", async (e) => { await navigator.clipboard?.writeText(tabs.map((t) => `<!-- ${t.dest} -->\n${t.body}`).join("\n\n")); (e.target as HTMLElement).textContent = "Copied"; });
    veil.querySelector('[data-act="issue"]')?.addEventListener("click", () => { window.open(resurrectIssueUrl(state.repo, prefix, b), "_blank", "noopener"); });
    veil.querySelector('[data-act="dl"]')!.addEventListener("click", () => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([tabs[cur].body], { type: "text/markdown" }));
      a.download = tabs[cur].dest.split("/").pop()!;
      a.click();
    });
  };
  veil.addEventListener("click", (e) => { if (e.target === veil) veil.remove(); });
  document.addEventListener("keydown", function esc1(e) { if (e.key === "Escape") { veil.remove(); document.removeEventListener("keydown", esc1); } });
  paint();
  document.body.appendChild(veil);
}

function wireSearch() {
  const q = document.getElementById("q") as HTMLInputElement;
  const res = document.getElementById("res") as HTMLUListElement;
  let items: string[] = [], at = 0;
  const draw = () => {
    res.hidden = !items.length;
    res.innerHTML = items.map((p, i) => `<li data-p="${esc(p)}" aria-selected="${i === at}">${esc(p)}</li>`).join("");
    res.querySelectorAll<HTMLLIElement>("li").forEach((li) => li.addEventListener("mousedown", () => { pick(li.dataset.p!); }));
  };
  const pick = (p: string) => { q.value = ""; items = []; draw(); select({ kind: "file", path: p }); };
  q.addEventListener("input", () => {
    const v = q.value.trim().toLowerCase();
    items = v && state.viewReport ? state.viewReport.files.filter((f) => f.path.toLowerCase().includes(v)).sort((a, b) => a.path.length - b.path.length).slice(0, 8).map((f) => f.path) : [];
    at = 0; draw();
  });
  q.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { at = Math.min(items.length - 1, at + 1); draw(); e.preventDefault(); }
    else if (e.key === "ArrowUp") { at = Math.max(0, at - 1); draw(); e.preventDefault(); }
    else if (e.key === "Enter" && items[at]) pick(items[at]);
    else if (e.key === "Escape") { items = []; draw(); }
  });
  q.addEventListener("blur", () => setTimeout(() => { items = []; draw(); }, 120));
}

boot().catch((e) => { app.innerHTML = `<div class="loading">The crypt would not open. ${esc(String(e))}</div>`; });

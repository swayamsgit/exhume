/**
 * org.ts – Graveyard tab: scan every repo of a GitHub user or org and rank
 * them by how deep the grave is.
 *
 * A full exhumation costs one API request per commit, which GitHub's
 * anonymous budget cannot sustain across a whole org. So the graveyard reads
 * only what two cheap calls per repo can tell: the vital signs (last commit
 * and total count from the commits endpoint's Link header) and who carried
 * the weight (the contributors endpoint). Ranking by staleness and
 * concentration tells you which repo to exhume first; clicking through runs
 * the full haunting analysis on that repo.
 */

export interface OrgRow {
  repo: string;          // owner/name
  name: string;          // name only
  commits: number;       // total commit count (from the Link header)
  lastCommit: string;    // ISO date of the newest commit
  contributors: number;  // contributor count (top page)
  carriedBy: number;     // fewest contributors covering half the commits
  score: number;         // 0–1 burial score, higher is deader
  failed?: string;       // set when the repo could not be read
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** How many of an owner's most recently pushed repos a scan reads. */
export const ORG_SCAN_LIMIT = 12;

const pretty = (days: number) =>
  days >= 730 ? `${Math.floor(days / 365)} years` : days >= 60 ? `${Math.floor(days / 30)} months` : `${days} days`;

interface GhRepo {
  full_name: string;
  name: string;
  fork: boolean;
  pushed_at: string | null;
}

interface GhContributor {
  contributions: number;
}

/**
 * List an owner's public repos, most recently pushed first, forks skipped,
 * capped at ORG_SCAN_LIMIT. Tries the org endpoint first, then the user one.
 */
export async function listOwnerRepos(
  owner: string,
  fetchFn: (url: string) => Promise<Response>,
): Promise<string[]> {
  const endpoints = [
    `https://api.github.com/orgs/${encodeURIComponent(owner)}/repos?per_page=100&type=public`,
    `https://api.github.com/users/${encodeURIComponent(owner)}/repos?per_page=100&type=owner`,
  ];
  let lastErr = "";
  for (const url of endpoints) {
    let res: Response;
    try {
      res = await fetchFn(url);
    } catch (e) {
      lastErr = e instanceof Error ? e.message : String(e);
      continue;
    }
    if (res.status === 404) { lastErr = "not found"; continue; }
    if (res.status === 403 || res.status === 429) {
      throw rateLimitError(res);
    }
    if (!res.ok) { lastErr = `GitHub answered ${res.status}`; continue; }
    const repos = (await res.json()) as GhRepo[];
    if (!Array.isArray(repos)) { lastErr = "unexpected reply"; continue; }
    return repos
      .filter((r) => !r.fork)
      .sort((a, b) => Date.parse(b.pushed_at ?? "0") - Date.parse(a.pushed_at ?? "0"))
      .slice(0, ORG_SCAN_LIMIT)
      .map((r) => r.full_name);
  }
  throw new Error(`Could not list repos for ${owner}: ${lastErr || "unknown error"}`);
}

/** Primary-budget exhaustion is fatal to the walk; a secondary throttle is not. */
function rateLimitError(res: Response): Error & { fatal: boolean } {
  const fatal = res.headers.get("x-ratelimit-remaining") === "0";
  const reset = res.headers.get("x-ratelimit-reset");
  const when = reset ? new Date(parseInt(reset, 10) * 1000).toLocaleTimeString() : "later";
  const e = new Error(
    fatal
      ? `GitHub rate limit reached. Try again after ${when}, or paste a token.`
      : "GitHub throttled reading this repo.",
  ) as Error & { fatal: boolean };
  e.fatal = fatal;
  return e;
}

/**
 * Read one repo's vital signs in two requests: total commits and the newest
 * commit date from the commits endpoint (page size 1, total from the Link
 * header), and contributor weights from the contributors endpoint.
 */
export async function fetchRepoVitals(
  fullName: string,
  fetchFn: (url: string) => Promise<Response>,
): Promise<Pick<OrgRow, "commits" | "lastCommit" | "contributors" | "carriedBy">> {
  const [owner, name] = fullName.split("/");
  const base = `https://api.github.com/repos/${encodeURIComponent(owner!)}/${encodeURIComponent(name!)}`;

  const commitsRes = await fetchFn(`${base}/commits?per_page=1`);
  if (commitsRes.status === 403 || commitsRes.status === 429) throw rateLimitError(commitsRes);
  if (commitsRes.status === 409) throw new Error("empty repository");
  if (!commitsRes.ok) throw new Error(`GitHub answered ${commitsRes.status}`);

  const newest = (await commitsRes.json()) as Array<{ commit?: { author?: { date?: string } | null } }>;
  const link = commitsRes.headers.get("link") ?? "";
  const lastPage = /[?&]page=(\d+)>;\s*rel="last"/.exec(link);
  const commits = lastPage ? parseInt(lastPage[1], 10) : newest.length;
  const lastCommit = newest[0]?.commit?.author?.date ?? new Date().toISOString();

  let contributors = 0;
  let carriedBy = 0;
  const contribRes = await fetchFn(`${base}/contributors?per_page=100&anon=true`);
  if (contribRes.status === 403 || contribRes.status === 429) throw rateLimitError(contribRes);
  if (contribRes.ok) {
    const people = (await contribRes.json()) as GhContributor[];
    if (Array.isArray(people)) {
      contributors = people.length;
      const total = people.reduce((s, p) => s + p.contributions, 0);
      let acc = 0;
      const sorted = [...people].sort((a, b) => b.contributions - a.contributions);
      for (const p of sorted) {
        acc += p.contributions;
        carriedBy++;
        if (acc >= total / 2) break;
      }
    }
  }

  return { commits, lastCommit, contributors, carriedBy };
}

/**
 * Burial score: mostly how long the repo has been silent (two years of
 * silence is a full grave), plus how much of it one person carries.
 */
export function burialScore(vitals: Pick<OrgRow, "lastCommit" | "commits" | "carriedBy">, now = Date.now()): number {
  const silentDays = Math.max(0, (now - Date.parse(vitals.lastCommit)) / 86_400_000);
  const staleness = Math.min(1, silentDays / 730);
  const concentration = vitals.commits > 0 && vitals.carriedBy > 0 ? 1 / vitals.carriedBy : 0;
  return Math.min(1, 0.65 * staleness + 0.35 * concentration);
}

function rowHtml(r: OrgRow): string {
  if (r.failed) {
    return `<div class="spirit org-dead"><span class="n">${esc(r.name)}</span><span class="s">could not be read</span></div>`;
  }
  const pct = Math.round(r.score * 100);
  const silentFor = pretty(Math.max(0, Math.floor((Date.now() - Date.parse(r.lastCommit)) / 86_400_000)));
  return `<div class="spirit btn" data-raise="${esc(r.repo)}">
    <span class="n">${esc(r.name)}</span>
    <span class="s">silent ${esc(silentFor)} · ${r.commits.toLocaleString()} commits · carried by ${r.carriedBy || "?"}</span>
    <span class="bar2"><i style="width:${pct}%"></i></span>
  </div>`;
}

export interface OrgView {
  owner: string;
  rows: OrgRow[] | null;
  loading: boolean;
  progress: string;
  error: string;
  tokenSet: boolean;
}

export function orgPaneHtml(v: OrgView): string {
  const form = `<form class="org-form" id="org-form">
    <input id="org-owner" class="compare-input" placeholder="github user or org" autocomplete="off" spellcheck="false" value="${esc(v.owner)}" />
    <button class="btn1" type="submit">Scan</button>
  </form>`;

  if (v.loading) {
    return `<p class="eyebrow">Graveyard</p>
<p class="verdict" style="font-size:15px">Walking the graveyard of <em>${esc(v.owner)}</em>…</p>
${form}
<p class="meta">${esc(v.progress)}</p>
${v.rows?.length ? `<div class="org-list">${v.rows.map(rowHtml).join("")}</div>` : ""}`;
  }

  if (v.error) {
    return `<p class="eyebrow">Graveyard</p>
<p class="verdict" style="font-size:15px; color:var(--rust)">The graveyard stayed shut.</p>
<p class="meta">${esc(v.error)}</p>
${form}`;
  }

  if (!v.rows) {
    return `<p class="eyebrow">Graveyard</p>
<p class="verdict">One owner, every repo, <em>ranked by how deep the grave is</em>.</p>
${form}
<p class="meta">Reads the ${ORG_SCAN_LIMIT} most recently pushed public repos: how long each has been silent and how few people carry it. Click one to exhume it fully.${v.tokenSet ? "" : " Two light requests per repo, so the anonymous budget survives the walk."}</p>`;
  }

  const ranked = [...v.rows].sort((a, b) => (b.failed ? -1 : b.score) - (a.failed ? -1 : a.score));
  const deepest = ranked.find((r) => !r.failed);
  return `<p class="eyebrow">Graveyard</p>
<p class="verdict">${deepest ? `<em>${esc(deepest.name)}</em> is the deepest grave in ${esc(v.owner)}'s yard.` : `Nothing here could be read.`}</p>
${form}
<div class="org-list">${ranked.map(rowHtml).join("")}</div>
<p class="meta">Ranked by silence and how few people carry the repo. Click one to exhume it fully.</p>`;
}

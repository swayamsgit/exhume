import type { Commit, FileHistory, Ghost, Reference } from "./types.js";

const DAY = 86_400_000;

export function daysBetween(fromIso: string, toIso: string): number {
  return Math.max(0, Math.floor((Date.parse(toIso) - Date.parse(fromIso)) / DAY));
}

/** Oldest commit first. Does not mutate the input. */
export function chronological(commits: Commit[]): Commit[] {
  return [...commits].sort((a, b) => Date.parse(a.date) - Date.parse(b.date));
}

/**
 * Replay history oldest to newest, following renames, and return one
 * FileHistory per path that ever existed under its latest name.
 */
export function buildFileIndex(commits: Commit[]): Map<string, FileHistory> {
  const index = new Map<string, FileHistory>();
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
          shas: [],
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

/** Contributors with no commit in `thresholdDays` before `now`. */
export function findGhosts(commits: Commit[], now: string, thresholdDays = 365): Ghost[] {
  const by = new Map<string, Ghost>();
  for (const c of chronological(commits)) {
    const g = by.get(c.author);
    if (!g) {
      by.set(c.author, {
        name: c.author,
        firstCommit: c.date,
        lastCommit: c.date,
        commits: 1,
        daysSilent: 0,
      });
    } else {
      g.lastCommit = c.date;
      g.commits += 1;
    }
  }
  const out: Ghost[] = [];
  for (const g of by.values()) {
    g.daysSilent = daysBetween(g.lastCommit, now);
    if (g.daysSilent >= thresholdDays) out.push(g);
  }
  return out.sort((a, b) => b.commits - a.commits);
}

/**
 * Smallest number of authors whose commits cover at least half of the file's
 * history. Always between 1 and the number of authors (0 for an empty file).
 */
export function busFactor(authors: Record<string, number>): number {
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

/**
 * 0 (fresh, looked after) to 1 (long dead, orphaned). Blends time since the
 * last touch with the share of history written by departed authors.
 */
export function decayScore(file: FileHistory, ghostNames: Set<string>, now: string): number {
  const days = daysBetween(file.lastTouched, now);
  const age = 1 - Math.exp(-days / 540);
  const total = Object.values(file.authors).reduce((s, n) => s + n, 0);
  let gone = 0;
  for (const [name, n] of Object.entries(file.authors)) if (ghostNames.has(name)) gone += n;
  const orphaned = total === 0 ? 0 : gone / total;
  const score = 0.6 * age + 0.4 * orphaned;
  return Math.min(1, Math.max(0, score));
}

export type Haunting = "quiet" | "restless" | "haunted";

/** A file is haunted when it keeps getting rewritten and the writers are gone. */
export function hauntingOf(file: FileHistory, decay: number, medianCommits: number): Haunting {
  const churny = file.commits >= Math.max(4, medianCommits * 2);
  if (churny && decay >= 0.55) return "haunted";
  if (churny || decay >= 0.7) return "restless";
  return "quiet";
}

export function medianCommits(index: Map<string, FileHistory>): number {
  const v = [...index.values()].map((f) => f.commits).sort((a, b) => a - b);
  if (!v.length) return 0;
  return v[Math.floor(v.length / 2)];
}

const ISSUE_RE = /(?:^|[^\w])#(\d{1,6})\b/g;
const PR_RE = /\(#(\d{1,6})\)\s*$/;

/** Pull issue/PR numbers and reverts out of commit subjects. */
export function extractReferences(c: Pick<Commit, "sha" | "subject">): Reference[] {
  const refs: Reference[] = [];
  const pr = PR_RE.exec(c.subject);
  if (pr) refs.push({ kind: "pr", ref: `#${pr[1]}`, sha: c.sha });
  for (const m of c.subject.matchAll(ISSUE_RE)) {
    if (pr && m[1] === pr[1]) continue;
    refs.push({ kind: "issue", ref: `#${m[1]}`, sha: c.sha });
  }
  if (/^revert\b/i.test(c.subject)) refs.push({ kind: "revert", ref: c.subject, sha: c.sha });
  return refs;
}

export interface WhyExists {
  path: string;
  alive: boolean;
  born: Commit | undefined;
  lastTouch: Commit | undefined;
  removedBy: Commit | undefined;
  turningPoints: Commit[];
  references: Reference[];
  authors: Record<string, number>;
}

/** The story of one file: birth, big moments, and death if it has one. */
export function whyExists(commits: Commit[], path: string): WhyExists | undefined {
  const index = buildFileIndex(commits);
  const file = index.get(path);
  if (!file) return undefined;
  const bySha = new Map(commits.map((c) => [c.sha, c]));
  const touching = file.shas.map((s) => bySha.get(s)!).filter(Boolean);
  const born = touching[0];
  const lastTouch = touching[touching.length - 1];
  const removedBy = file.alive ? undefined : lastTouch;
  // A "turning point" is a commit that touched many files at once, or a revert.
  const turningPoints = touching
    .filter((c, i) => i > 0 && (c.changes.length >= 8 || /^revert\b/i.test(c.subject)))
    .slice(0, 5);
  const references = touching.flatMap(extractReferences);
  return { path, alive: file.alive, born, lastTouch, removedBy, turningPoints, references, authors: file.authors };
}

export interface LastWords {
  author: string;
  commits: number;
  first: Commit;
  last: Commit;
  favoriteFiles: string[];
  lastSubjects: string[];
  averageSubjectLength: number;
}

/** A deterministic dossier for one contributor, built only from their commits. */
export function lastWords(commits: Commit[], author: string): LastWords | undefined {
  const mine = chronological(commits).filter((c) => c.author === author);
  if (!mine.length) return undefined;
  const fileCounts = new Map<string, number>();
  for (const c of mine) for (const ch of c.changes) fileCounts.set(ch.path, (fileCounts.get(ch.path) ?? 0) + 1);
  const favoriteFiles = [...fileCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([p]) => p);
  const avg = mine.reduce((s, c) => s + c.subject.length, 0) / mine.length;
  return {
    author,
    commits: mine.length,
    first: mine[0],
    last: mine[mine.length - 1],
    favoriteFiles,
    lastSubjects: mine.slice(-3).map((c) => c.subject),
    averageSubjectLength: Math.round(avg),
  };
}

export interface RepoReport {
  files: Array<{
    path: string;
    alive: boolean;
    commits: number;
    decay: number;
    busFactor: number;
    haunting: Haunting;
    lastTouched: string;
    firstTouched: string;
  }>;
  ghosts: Ghost[];
  deleted: string[];
  now: string;
}

/** One pass over the history that the viewer and the MCP tools both use. */
export function buildReport(commits: Commit[], now?: string): RepoReport {
  const chrono = chronological(commits);
  const ref = now ?? chrono[chrono.length - 1]?.date ?? new Date().toISOString();
  const index = buildFileIndex(chrono);
  const ghosts = findGhosts(chrono, ref);
  const ghostNames = new Set(ghosts.map((g) => g.name));
  const median = medianCommits(index);
  const files = [...index.values()].map((f) => {
    const decay = decayScore(f, ghostNames, ref);
    return {
      path: f.path,
      alive: f.alive,
      commits: f.commits,
      decay,
      busFactor: busFactor(f.authors),
      haunting: hauntingOf(f, decay, median),
      lastTouched: f.lastTouched,
      firstTouched: f.firstTouched,
    };
  });
  return {
    files,
    ghosts,
    deleted: files.filter((f) => !f.alive).map((f) => f.path),
    now: ref,
  };
}
// smoke-test touch: give the Exhume Action a file with history to read

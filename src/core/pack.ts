import type { ChangeKind, Commit, Snapshot } from "./types.js";

/** Compact wire format so a whole repo history ships as a small JSON file. */
export interface Packed {
  repo: string;
  generatedAt: string;
  head: string;
  authors: string[];
  paths: string[];
  /** [sha7, authorIdx, epochSeconds, subject, [kind, pathIdx, fromIdx?][]] */
  commits: Array<[string, number, number, string, Array<[string, number, number?]>]>;
}

export function pack(s: Snapshot): Packed {
  const authors: string[] = [];
  const paths: string[] = [];
  const aIdx = new Map<string, number>();
  const pIdx = new Map<string, number>();
  const a = (n: string) => aIdx.get(n) ?? (aIdx.set(n, authors.push(n) - 1), authors.length - 1);
  const p = (n: string) => pIdx.get(n) ?? (pIdx.set(n, paths.push(n) - 1), paths.length - 1);
  const commits = s.commits.map((c) => [
    c.sha.slice(0, 7),
    a(c.author),
    Math.floor(Date.parse(c.date) / 1000),
    c.subject,
    c.changes.map((ch) => (ch.from ? [ch.kind, p(ch.path), p(ch.from)] : [ch.kind, p(ch.path)])),
  ]) as Packed["commits"];
  return { repo: s.repo, generatedAt: s.generatedAt, head: s.head, authors, paths, commits };
}

export function unpack(x: Packed): Snapshot {
  const commits: Commit[] = x.commits.map(([sha, ai, t, subject, ch]) => ({
    sha,
    author: x.authors[ai],
    email: "",
    date: new Date(t * 1000).toISOString(),
    subject,
    changes: ch.map(([k, pi, fi]) => ({
      kind: k as ChangeKind,
      path: x.paths[pi],
      ...(fi !== undefined ? { from: x.paths[fi] } : {}),
    })),
  }));
  return { repo: x.repo, generatedAt: x.generatedAt, head: x.head, commits };
}

export type ChangeKind = "A" | "M" | "D" | "R";

export interface FileChange {
  path: string;
  kind: ChangeKind;
  /** Previous path when kind is "R". */
  from?: string;
}

export interface Commit {
  sha: string;
  author: string;
  email: string;
  /** ISO-8601 timestamp. */
  date: string;
  subject: string;
  changes: FileChange[];
}

export interface FileHistory {
  path: string;
  alive: boolean;
  firstTouched: string;
  lastTouched: string;
  commits: number;
  /** Commit counts keyed by author name. */
  authors: Record<string, number>;
  /** Shas, oldest first. */
  shas: string[];
}

export interface Snapshot {
  repo: string;
  generatedAt: string;
  head: string;
  commits: Commit[];
}

export interface Ghost {
  name: string;
  firstCommit: string;
  lastCommit: string;
  commits: number;
  daysSilent: number;
}

export interface Reference {
  kind: "issue" | "pr" | "revert";
  ref: string;
  sha: string;
}

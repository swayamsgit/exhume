import type { Commit, FileChange } from "./types.js";

export const RS = "\x1e";
export const US = "\x1f";

/** Arguments for `git log` that produce the format `parseGitLog` reads. */
export const GIT_LOG_ARGS = [
  "log",
  "--no-merges",
  "-M",
  "--name-status",
  `--pretty=format:${RS}%H${US}%an${US}%ae${US}%aI${US}%s`,
];

export function parseGitLog(raw: string): Commit[] {
  const commits: Commit[] = [];
  for (const block of raw.split(RS)) {
    if (!block.trim()) continue;
    const [head, ...rest] = block.split("\n");
    const [sha, author, email, date, ...subjectParts] = head.split(US);
    if (!sha || !date) continue;
    const changes: FileChange[] = [];
    for (const line of rest) {
      if (!line.trim()) continue;
      const parts = line.split("\t");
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
      changes,
    });
  }
  return commits;
}

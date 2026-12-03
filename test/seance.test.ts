/**
 * Unit tests for web/src/seance.ts buildExamples.
 *
 * Regression: the generator used to suggest any path from non-delete changes,
 * including a renamed file's old name. The seance file index follows renames,
 * so "Why does TODO.md exist?" fell through to UNKNOWN. Examples must resolve.
 */
import { describe, expect, it } from "vitest";
import { seance, type Commit } from "../src/core/index.js";
import { buildExamples } from "../web/src/seance.js";

function commit(sha: string, date: string, author: string, changes: Commit["changes"]): Commit {
  return { sha, date, author, subject: `${author} commit`, changes };
}

const commits: Commit[] = [
  commit("a1", "2020-01-01T00:00:00Z", "Ada", [
    { kind: "A", path: "TODO.md" },
    { kind: "A", path: "src/index.ts" },
  ]),
  commit("a2", "2020-02-01T00:00:00Z", "Ada", [{ kind: "M", path: "TODO.md" }]),
  // Renamed: TODO.md lives on as NOTES.md, so TODO.md no longer resolves.
  commit("a3", "2020-03-01T00:00:00Z", "Bob", [{ kind: "R", path: "NOTES.md", from: "TODO.md" }]),
  commit("a4", "2020-04-01T00:00:00Z", "Bob", [{ kind: "M", path: "src/index.ts" }]),
];

describe("buildExamples", () => {
  it("never suggests a renamed file's old name", () => {
    const examples = buildExamples(commits);
    expect(examples.some((q) => q.includes("TODO.md"))).toBe(false);
  });

  it("suggests the file under its current name", () => {
    const examples = buildExamples(commits);
    expect(examples[0]).toBe("Why does NOTES.md exist?");
  });

  it("every built-in example resolves to a known intent", () => {
    for (const q of buildExamples(commits)) {
      const result = seance(commits, q, "2020-12-01T00:00:00Z");
      expect(result.intent, `question: ${q}`).not.toBe("unknown");
    }
  });
});

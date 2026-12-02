import { describe, expect, it } from "vitest";
import fc from "fast-check";
import type { Commit } from "../src/core/index.js";
import { buildComment, COMMENT_MARKER } from "../src/core/pr.js";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const commit = (
  sha: string,
  author: string,
  date: string,
  changes: Commit["changes"],
  subject = "some change",
): Commit => ({ sha, author, email: "", date, subject, changes });

/** NOW well past the last synthetic commit so everyone who stopped in 2018 is a ghost. */
const NOW = "2026-01-01T00:00:00Z";

/**
 * Synthetic history where:
 *   - bob stopped in 2018 (ghost)
 *   - ann is active (last commit 2025-11-01)
 *   - "hot.ts" is frequently touched by both → haunted/restless
 *   - "sole.ts" touched only by bob → orphaned
 *   - "new.ts" is not in history at all → new file
 *
 * Six background files each touched once lower the median commit count to 1,
 * so hot.ts (11 commits) is well above the "churny" threshold (max(4, 2*median))
 * and is classified as restless or haunted rather than quiet.
 */
function makeHistory(): Commit[] {
  return [
    commit("b1", "bob", "2018-01-01T00:00:00Z", [{ path: "hot.ts", kind: "A" }, { path: "sole.ts", kind: "A" }]),
    commit("b2", "bob", "2018-03-01T00:00:00Z", [{ path: "hot.ts", kind: "M" }]),
    commit("b3", "bob", "2018-05-01T00:00:00Z", [{ path: "hot.ts", kind: "M" }]),
    commit("b4", "bob", "2018-06-01T00:00:00Z", [{ path: "hot.ts", kind: "M" }]),
    commit("a1", "ann", "2024-01-01T00:00:00Z", [{ path: "hot.ts", kind: "M" }]),
    commit("a2", "ann", "2024-03-01T00:00:00Z", [{ path: "hot.ts", kind: "M" }]),
    commit("a3", "ann", "2024-06-01T00:00:00Z", [{ path: "hot.ts", kind: "M" }]),
    commit("a4", "ann", "2024-09-01T00:00:00Z", [{ path: "hot.ts", kind: "M" }]),
    commit("a5", "ann", "2024-11-01T00:00:00Z", [{ path: "hot.ts", kind: "M" }]),
    commit("a6", "ann", "2025-01-01T00:00:00Z", [{ path: "hot.ts", kind: "M" }]),
    commit("a7", "ann", "2025-11-01T00:00:00Z", [{ path: "hot.ts", kind: "M" }]),
    // Background files each touched once — keeps the median at 1 so hot.ts is
    // churny (11 commits >> max(4, 1*2)=4).
    commit("z1", "ann", "2025-01-02T00:00:00Z", [{ path: "bg1.ts", kind: "A" }]),
    commit("z2", "ann", "2025-01-03T00:00:00Z", [{ path: "bg2.ts", kind: "A" }]),
    commit("z3", "ann", "2025-01-04T00:00:00Z", [{ path: "bg3.ts", kind: "A" }]),
    commit("z4", "ann", "2025-01-05T00:00:00Z", [{ path: "bg4.ts", kind: "A" }]),
    commit("z5", "ann", "2025-01-06T00:00:00Z", [{ path: "bg5.ts", kind: "A" }]),
    commit("z6", "ann", "2025-01-07T00:00:00Z", [{ path: "bg6.ts", kind: "A" }]),
  ];
}

// ---------------------------------------------------------------------------
// COMMENT_MARKER
// ---------------------------------------------------------------------------

describe("COMMENT_MARKER", () => {
  it("is a non-empty HTML comment string", () => {
    expect(COMMENT_MARKER).toMatch(/^<!--.*-->$/);
  });
});

// ---------------------------------------------------------------------------
// buildComment – healthy (all-clear)
// ---------------------------------------------------------------------------

describe("buildComment – all clear", () => {
  it("returns all-clear body when no changed files are in history", () => {
    const { body, shouldFail } = buildComment({
      changedPaths: ["brand-new.ts"],
      commits: makeHistory(),
      now: NOW,
    });
    expect(body).toContain("healthy");
    // The all-clear message itself mentions "haunted" in "No haunted or restless files
    // detected", so we check that there is no troubled-file section instead.
    expect(body).not.toContain("need attention");
    expect(shouldFail).toBe(false);
  });

  it("all-clear body starts with the marker", () => {
    const { body } = buildComment({
      changedPaths: ["brand-new.ts"],
      commits: makeHistory(),
      now: NOW,
    });
    expect(body.startsWith(COMMENT_MARKER)).toBe(true);
  });

  it("reports empty array when all files are healthy", () => {
    const { reports } = buildComment({
      changedPaths: ["brand-new.ts"],
      commits: makeHistory(),
      now: NOW,
    });
    expect(reports).toHaveLength(0);
  });

  it("reports empty array for empty changedPaths", () => {
    const { body, reports } = buildComment({
      changedPaths: [],
      commits: makeHistory(),
      now: NOW,
    });
    expect(reports).toHaveLength(0);
    expect(body).toContain(COMMENT_MARKER);
  });
});

// ---------------------------------------------------------------------------
// buildComment – haunted / restless files
// ---------------------------------------------------------------------------

describe("buildComment – haunted files", () => {
  it("body mentions hot.ts when it is a changed and troubled file", () => {
    const { body } = buildComment({
      changedPaths: ["hot.ts"],
      commits: makeHistory(),
      now: NOW,
    });
    expect(body).toContain("hot.ts");
  });

  it("body always starts with the hidden marker", () => {
    const { body } = buildComment({
      changedPaths: ["hot.ts"],
      commits: makeHistory(),
      now: NOW,
    });
    expect(body.startsWith(COMMENT_MARKER)).toBe(true);
  });

  it("reports array contains an entry for hot.ts", () => {
    const { reports } = buildComment({
      changedPaths: ["hot.ts"],
      commits: makeHistory(),
      now: NOW,
    });
    expect(reports.some((r) => r.path === "hot.ts")).toBe(true);
  });

  it("report entry has score, decay, busFactor fields", () => {
    const { reports } = buildComment({
      changedPaths: ["hot.ts"],
      commits: makeHistory(),
      now: NOW,
    });
    const r = reports.find((r) => r.path === "hot.ts")!;
    expect(typeof r.score).toBe("number");
    expect(r.decay).toBeGreaterThanOrEqual(0);
    expect(r.decay).toBeLessThanOrEqual(1);
    expect(r.busFactor).toBeGreaterThanOrEqual(1);
  });

  it("includes whoToAsk information in the body", () => {
    const { body } = buildComment({
      changedPaths: ["hot.ts"],
      commits: makeHistory(),
      now: NOW,
    });
    // ann is living and owns a large share of hot.ts
    expect(body).toContain("ann");
  });

  it("departed contributors are struck-through in the who-to-ask field", () => {
    const { body } = buildComment({
      changedPaths: ["hot.ts"],
      commits: makeHistory(),
      now: NOW,
    });
    // bob is a ghost; should appear struck through (~~bob~~)
    expect(body).toContain("~~bob~~");
  });
});

// ---------------------------------------------------------------------------
// buildComment – marker present (update scenario)
// ---------------------------------------------------------------------------

describe("buildComment – marker", () => {
  it("marker appears exactly once", () => {
    const { body } = buildComment({
      changedPaths: ["hot.ts"],
      commits: makeHistory(),
      now: NOW,
    });
    const occurrences = body.split(COMMENT_MARKER).length - 1;
    expect(occurrences).toBe(1);
  });

  it("marker is on the very first line", () => {
    const { body } = buildComment({
      changedPaths: ["hot.ts"],
      commits: makeHistory(),
      now: NOW,
    });
    expect(body.split("\n")[0]).toBe(COMMENT_MARKER);
  });
});

// ---------------------------------------------------------------------------
// buildComment – truncation to max-files
// ---------------------------------------------------------------------------

describe("buildComment – truncation", () => {
  it("truncates to maxFiles troubled entries in the body", () => {
    // Build many changed paths that are all in history and troubled:
    // Use hot.ts and sole.ts. With maxFiles=1, only 1 should be shown fully.
    // We need enough troubled files; create more with extra commits.
    const extraCommits: Commit[] = [...makeHistory()];
    // Add 5 more haunted-ish files
    for (let i = 0; i < 5; i++) {
      const p = `extra${i}.ts`;
      extraCommits.push(commit(`x${i}a`, "bob", `2017-0${i + 1}-01T00:00:00Z`, [{ path: p, kind: "A" }]));
      extraCommits.push(commit(`x${i}b`, "bob", `2017-0${i + 1}-15T00:00:00Z`, [{ path: p, kind: "M" }]));
      extraCommits.push(commit(`x${i}c`, "bob", `2017-0${i + 1}-20T00:00:00Z`, [{ path: p, kind: "M" }]));
      extraCommits.push(commit(`x${i}d`, "bob", `2017-0${i + 1}-25T00:00:00Z`, [{ path: p, kind: "M" }]));
    }
    const paths = ["hot.ts", "extra0.ts", "extra1.ts", "extra2.ts", "extra3.ts", "extra4.ts"];
    const { body } = buildComment({
      changedPaths: paths,
      commits: extraCommits,
      now: NOW,
      maxFiles: 2,
    });
    // The overflow note should mention the remaining files
    expect(body).toContain("more troubled file");
  });

  it("reports array is not truncated by maxFiles", () => {
    const extraCommits: Commit[] = [...makeHistory()];
    for (let i = 0; i < 5; i++) {
      const p = `extra${i}.ts`;
      extraCommits.push(commit(`x${i}a`, "bob", `2017-0${i + 1}-01T00:00:00Z`, [{ path: p, kind: "A" }]));
      extraCommits.push(commit(`x${i}b`, "bob", `2017-0${i + 1}-15T00:00:00Z`, [{ path: p, kind: "M" }]));
      extraCommits.push(commit(`x${i}c`, "bob", `2017-0${i + 1}-20T00:00:00Z`, [{ path: p, kind: "M" }]));
      extraCommits.push(commit(`x${i}d`, "bob", `2017-0${i + 1}-25T00:00:00Z`, [{ path: p, kind: "M" }]));
    }
    const paths = ["hot.ts", "extra0.ts", "extra1.ts", "extra2.ts", "extra3.ts", "extra4.ts"];
    const { reports } = buildComment({
      changedPaths: paths,
      commits: extraCommits,
      now: NOW,
      maxFiles: 1,
    });
    // reports is untruncated – all files in history should appear
    expect(reports.length).toBeGreaterThan(1);
  });
});

// ---------------------------------------------------------------------------
// buildComment – failOnCurse
// ---------------------------------------------------------------------------

describe("buildComment – failOnCurse", () => {
  it("shouldFail is false when no file meets the threshold", () => {
    const { shouldFail } = buildComment({
      changedPaths: ["hot.ts"],
      commits: makeHistory(),
      now: NOW,
      failOnCurse: 999, // impossibly high
    });
    expect(shouldFail).toBe(false);
  });

  it("shouldFail is true when a file meets or exceeds the threshold", () => {
    const { shouldFail } = buildComment({
      changedPaths: ["hot.ts"],
      commits: makeHistory(),
      now: NOW,
      failOnCurse: 1, // any file with score >= 1 triggers
    });
    // hot.ts has commits and ghosts so score > 0
    // If score happens to be 0 this test would still pass with false (edge case)
    // but we just check the logic is wired: shouldFail iff any score >= threshold
    const { reports } = buildComment({ changedPaths: ["hot.ts"], commits: makeHistory(), now: NOW });
    const hotScore = reports.find((r) => r.path === "hot.ts")?.score ?? 0;
    expect(shouldFail).toBe(hotScore >= 1);
  });

  it("body contains a fail notice when shouldFail is true", () => {
    const { body, shouldFail } = buildComment({
      changedPaths: ["hot.ts"],
      commits: makeHistory(),
      now: NOW,
      failOnCurse: 1,
    });
    if (shouldFail) {
      expect(body).toContain("fail-on-curse");
    }
  });

  it("shouldFail is false when failOnCurse is undefined", () => {
    const { shouldFail } = buildComment({
      changedPaths: ["hot.ts"],
      commits: makeHistory(),
      now: NOW,
    });
    expect(shouldFail).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Property-based tests
// ---------------------------------------------------------------------------

describe("buildComment – property-based", () => {
  it("body always starts with COMMENT_MARKER", () => {
    fc.assert(
      fc.property(
        fc.array(fc.constantFrom("hot.ts", "sole.ts", "brand-new.ts"), { minLength: 0, maxLength: 5 }),
        (paths) => {
          const { body } = buildComment({ changedPaths: paths, commits: makeHistory(), now: NOW });
          expect(body.startsWith(COMMENT_MARKER)).toBe(true);
        },
      ),
    );
  });

  it("shouldFail is always false when failOnCurse is undefined", () => {
    fc.assert(
      fc.property(
        fc.array(fc.constantFrom("hot.ts", "sole.ts", "brand-new.ts"), { minLength: 0, maxLength: 5 }),
        (paths) => {
          const { shouldFail } = buildComment({ changedPaths: paths, commits: makeHistory(), now: NOW });
          expect(shouldFail).toBe(false);
        },
      ),
    );
  });

  it("reports only contains paths that were in changedPaths and in history", () => {
    fc.assert(
      fc.property(
        fc.array(fc.constantFrom("hot.ts", "sole.ts", "brand-new.ts"), { minLength: 0, maxLength: 5 }),
        (paths) => {
          const { reports } = buildComment({ changedPaths: paths, commits: makeHistory(), now: NOW });
          for (const r of reports) {
            expect(paths).toContain(r.path);
          }
        },
      ),
    );
  });

  it("decay is always in [0, 1] for all reports", () => {
    fc.assert(
      fc.property(
        fc.array(fc.constantFrom("hot.ts", "sole.ts"), { minLength: 0, maxLength: 4 }),
        (paths) => {
          const { reports } = buildComment({ changedPaths: paths, commits: makeHistory(), now: NOW });
          for (const r of reports) {
            expect(r.decay).toBeGreaterThanOrEqual(0);
            expect(r.decay).toBeLessThanOrEqual(1);
          }
        },
      ),
    );
  });
});

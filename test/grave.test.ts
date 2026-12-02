import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { type Commit } from "../src/core/index.js";
import { curseList, obituary, whoToAsk, hauntedReport } from "../src/core/grave.js";

const commit = (sha: string, author: string, date: string, changes: Commit["changes"], subject = "x"): Commit => ({
  sha,
  author,
  email: "",
  date,
  subject,
  changes,
});

// A small synthetic history used across several tests.
// ann is active (last commit 2025-11-01), bob is a ghost (last commit 2018-01-01).
// file "hot.ts" is touched 10 times (heavily churned), "quiet.ts" only once.
function makeHistory(now = "2026-01-01T00:00:00Z"): Commit[] {
  const cs: Commit[] = [
    commit("b1", "bob", "2018-01-01T00:00:00Z", [{ path: "hot.ts", kind: "A" }, { path: "sole.ts", kind: "A" }]),
    commit("b2", "bob", "2018-03-01T00:00:00Z", [{ path: "hot.ts", kind: "M" }]),
    commit("b3", "bob", "2018-05-01T00:00:00Z", [{ path: "hot.ts", kind: "M" }]),
    commit("a1", "ann", "2024-01-01T00:00:00Z", [{ path: "hot.ts", kind: "M" }, { path: "quiet.ts", kind: "A" }]),
    commit("a2", "ann", "2024-03-01T00:00:00Z", [{ path: "hot.ts", kind: "M" }]),
    commit("a3", "ann", "2024-06-01T00:00:00Z", [{ path: "hot.ts", kind: "M" }]),
    commit("a4", "ann", "2024-09-01T00:00:00Z", [{ path: "hot.ts", kind: "M" }]),
    commit("a5", "ann", "2024-11-01T00:00:00Z", [{ path: "hot.ts", kind: "M" }]),
    commit("a6", "ann", "2025-01-01T00:00:00Z", [{ path: "hot.ts", kind: "M" }]),
    commit("a7", "ann", "2025-11-01T00:00:00Z", [{ path: "hot.ts", kind: "M" }]),
  ];
  return cs;
}

describe("curseList", () => {
  it("returns at most `limit` entries", () => {
    const cs = makeHistory();
    expect(curseList(cs, 2, "2026-01-01T00:00:00Z")).toHaveLength(2);
  });

  it("every score is in 0..100", () => {
    const cs = makeHistory();
    for (const e of curseList(cs, 20, "2026-01-01T00:00:00Z")) {
      expect(e.score).toBeGreaterThanOrEqual(0);
      expect(e.score).toBeLessThanOrEqual(100);
    }
  });

  it("list is sorted descending by score", () => {
    const cs = makeHistory();
    const list = curseList(cs, 20, "2026-01-01T00:00:00Z");
    for (let i = 1; i < list.length; i++) {
      expect(list[i - 1].score).toBeGreaterThanOrEqual(list[i].score);
    }
  });

  it("only includes alive files", () => {
    const cs = [
      ...makeHistory(),
      commit("del", "ann", "2025-12-01T00:00:00Z", [{ path: "quiet.ts", kind: "D" }]),
    ];
    const paths = curseList(cs, 20, "2026-01-01T00:00:00Z").map((e) => e.path);
    expect(paths).not.toContain("quiet.ts");
  });

  it("every entry has a non-empty reason", () => {
    for (const e of curseList(makeHistory(), 20, "2026-01-01T00:00:00Z")) {
      expect(e.reason.length).toBeGreaterThan(0);
    }
  });

  it("property: scores always in 0..100 for arbitrary commit sets", () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            sha: fc.hexaString({ minLength: 7, maxLength: 7 }),
            author: fc.constantFrom("ann", "bob", "carol"),
            email: fc.constant(""),
            date: fc.date({ min: new Date("2015-01-01"), max: new Date("2025-01-01") }).map((d) => d.toISOString()),
            subject: fc.string({ minLength: 1, maxLength: 80 }),
            changes: fc.array(
              fc.record({
                path: fc.constantFrom("a.ts", "b.ts", "c.ts"),
                kind: fc.constantFrom("A" as const, "M" as const),
              }),
              { minLength: 1, maxLength: 3 },
            ),
          }),
          { minLength: 1, maxLength: 20 },
        ),
        (commits) => {
          const list = curseList(commits, 10, "2026-01-01T00:00:00Z");
          for (const e of list) {
            expect(e.score).toBeGreaterThanOrEqual(0);
            expect(e.score).toBeLessThanOrEqual(100);
          }
        },
      ),
    );
  });

  it("property: list is always sorted descending", () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            sha: fc.hexaString({ minLength: 7, maxLength: 7 }),
            author: fc.constantFrom("ann", "bob", "carol"),
            email: fc.constant(""),
            date: fc.date({ min: new Date("2015-01-01"), max: new Date("2025-01-01") }).map((d) => d.toISOString()),
            subject: fc.string({ minLength: 1, maxLength: 80 }),
            changes: fc.array(
              fc.record({
                path: fc.constantFrom("a.ts", "b.ts", "c.ts"),
                kind: fc.constantFrom("A" as const, "M" as const),
              }),
              { minLength: 1, maxLength: 3 },
            ),
          }),
          { minLength: 1, maxLength: 20 },
        ),
        (commits) => {
          const list = curseList(commits, 10, "2026-01-01T00:00:00Z");
          for (let i = 1; i < list.length; i++) {
            expect(list[i - 1].score).toBeGreaterThanOrEqual(list[i].score);
          }
        },
      ),
    );
  });

  it("returns empty list for empty commits", () => {
    expect(curseList([], 10, "2026-01-01T00:00:00Z")).toHaveLength(0);
  });
});

describe("obituary", () => {
  it("returns undefined for unknown author", () => {
    expect(obituary(makeHistory(), "nobody", "2026-01-01T00:00:00Z")).toBeUndefined();
  });

  it("includes correct commit count", () => {
    const obit = obituary(makeHistory(), "bob", "2026-01-01T00:00:00Z");
    expect(obit).toBeDefined();
    expect(obit!.commitCount).toBe(3);
  });

  it("reports daysSilent as days between last commit and now", () => {
    const obit = obituary(makeHistory(), "bob", "2026-01-01T00:00:00Z");
    expect(obit!.daysSilent).toBeGreaterThan(365);
  });

  it("lists files solely owned by the author", () => {
    const obit = obituary(makeHistory(), "bob", "2026-01-01T00:00:00Z");
    // sole.ts was only ever touched by bob
    expect(obit!.solelyOwned).toContain("sole.ts");
    // hot.ts was also touched by ann
    expect(obit!.solelyOwned).not.toContain("hot.ts");
  });

  it("includes lastSubjects", () => {
    const obit = obituary(makeHistory(), "bob", "2026-01-01T00:00:00Z");
    expect(obit!.lastSubjects.length).toBeGreaterThan(0);
  });

  it("firstCommit and lastCommit are ISO strings", () => {
    const obit = obituary(makeHistory(), "bob", "2026-01-01T00:00:00Z")!;
    expect(obit.firstCommit).toBe("2018-01-01T00:00:00Z");
    expect(obit.lastCommit).toBe("2018-05-01T00:00:00Z");
  });
});

describe("whoToAsk", () => {
  it("returns empty for unknown path", () => {
    expect(whoToAsk(makeHistory(), "nope.ts", "2026-01-01T00:00:00Z")).toHaveLength(0);
  });

  it("lists contributors for a known file", () => {
    const contributors = whoToAsk(makeHistory(), "hot.ts", "2026-01-01T00:00:00Z");
    expect(contributors.length).toBeGreaterThanOrEqual(2);
    const names = contributors.map((c) => c.name);
    expect(names).toContain("ann");
    expect(names).toContain("bob");
  });

  it("living contributors appear before departed ones", () => {
    const contributors = whoToAsk(makeHistory(), "hot.ts", "2026-01-01T00:00:00Z");
    const annIdx = contributors.findIndex((c) => c.name === "ann");
    const bobIdx = contributors.findIndex((c) => c.name === "bob");
    expect(annIdx).toBeLessThan(bobIdx);
  });

  it("departed flag matches ghost status", () => {
    const contributors = whoToAsk(makeHistory(), "hot.ts", "2026-01-01T00:00:00Z");
    const bob = contributors.find((c) => c.name === "bob");
    const ann = contributors.find((c) => c.name === "ann");
    expect(bob!.departed).toBe(true);
    expect(ann!.departed).toBe(false);
  });

  it("shares sum to 1 (within floating-point tolerance)", () => {
    const contributors = whoToAsk(makeHistory(), "hot.ts", "2026-01-01T00:00:00Z");
    const total = contributors.reduce((s, c) => s + c.share, 0);
    expect(total).toBeCloseTo(1, 10);
  });
});

describe("hauntedReport", () => {
  it("returns a non-empty markdown string", () => {
    const md = hauntedReport(makeHistory(), "2026-01-01T00:00:00Z");
    expect(typeof md).toBe("string");
    expect(md.length).toBeGreaterThan(0);
  });

  it("starts with # HAUNTED.md", () => {
    const md = hauntedReport(makeHistory(), "2026-01-01T00:00:00Z");
    expect(md.startsWith("# HAUNTED.md")).toBe(true);
  });

  it("contains a Curse List section", () => {
    const md = hauntedReport(makeHistory(), "2026-01-01T00:00:00Z");
    expect(md).toContain("## Curse List");
  });

  it("contains an Obituaries section", () => {
    const md = hauntedReport(makeHistory(), "2026-01-01T00:00:00Z");
    expect(md).toContain("## Obituaries");
  });

  it("mentions departed author bob", () => {
    const md = hauntedReport(makeHistory(), "2026-01-01T00:00:00Z");
    expect(md).toContain("bob");
  });

  it("works on empty commit list", () => {
    const md = hauntedReport([], "2026-01-01T00:00:00Z");
    expect(md.startsWith("# HAUNTED.md")).toBe(true);
  });
});

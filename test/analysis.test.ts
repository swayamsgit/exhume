import { describe, expect, it } from "vitest";
import fc from "fast-check";
import {
  busFactor,
  buildFileIndex,
  buildReport,
  decayScore,
  extractReferences,
  findGhosts,
  parseGitLog,
  RS,
  US,
  type Commit,
  type FileHistory,
} from "../src/core/index.js";

const commit = (sha: string, author: string, date: string, changes: Commit["changes"], subject = "x"): Commit => ({
  sha, author, email: "", date, subject, changes,
});

describe("busFactor", () => {
  it("is between 1 and the number of authors", () => {
    fc.assert(
      fc.property(fc.dictionary(fc.string({ minLength: 1 }), fc.integer({ min: 1, max: 500 }), { minKeys: 1 }), (authors) => {
        const bf = busFactor(authors);
        expect(bf).toBeGreaterThanOrEqual(1);
        expect(bf).toBeLessThanOrEqual(Object.keys(authors).length);
      }),
    );
  });
  it("is 1 when one author wrote at least half", () => {
    expect(busFactor({ a: 6, b: 2, c: 2 })).toBe(1);
  });
  it("is 0 for no history", () => {
    expect(busFactor({})).toBe(0);
  });
});

describe("decayScore", () => {
  const base = (lastTouched: string, authors: Record<string, number>): FileHistory => ({
    path: "a.ts", alive: true, firstTouched: "2020-01-01T00:00:00Z", lastTouched, commits: 1, authors, shas: ["1"],
  });
  it("stays within 0 and 1", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 20000 }), fc.boolean(), (days, gone) => {
        const now = "2026-01-01T00:00:00Z";
        const last = new Date(Date.parse(now) - days * 86_400_000).toISOString();
        const s = decayScore(base(last, { a: 3 }), new Set(gone ? ["a"] : []), now);
        expect(s).toBeGreaterThanOrEqual(0);
        expect(s).toBeLessThanOrEqual(1);
      }),
    );
  });
  it("never goes down as the file ages", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 5000 }), fc.integer({ min: 0, max: 5000 }), (a, b) => {
        const now = "2026-01-01T00:00:00Z";
        const at = (d: number) => new Date(Date.parse(now) - d * 86_400_000).toISOString();
        const lo = Math.min(a, b), hi = Math.max(a, b);
        const ghosts = new Set<string>();
        expect(decayScore(base(at(hi), { a: 1 }), ghosts, now)).toBeGreaterThanOrEqual(decayScore(base(at(lo), { a: 1 }), ghosts, now));
      }),
    );
  });
  it("is higher when the authors are gone", () => {
    const now = "2026-01-01T00:00:00Z";
    const f = base("2025-06-01T00:00:00Z", { a: 4 });
    expect(decayScore(f, new Set(["a"]), now)).toBeGreaterThan(decayScore(f, new Set(), now));
  });
});

describe("buildFileIndex", () => {
  it("follows a rename and keeps the whole history", () => {
    const cs = [
      commit("1", "ann", "2020-01-01T00:00:00Z", [{ path: "old.ts", kind: "A" }]),
      commit("2", "bob", "2020-02-01T00:00:00Z", [{ path: "new.ts", kind: "R", from: "old.ts" }]),
      commit("3", "ann", "2020-03-01T00:00:00Z", [{ path: "new.ts", kind: "M" }]),
    ];
    const idx = buildFileIndex(cs);
    expect(idx.has("old.ts")).toBe(false);
    const f = idx.get("new.ts")!;
    expect(f.commits).toBe(3);
    expect(f.authors).toEqual({ ann: 2, bob: 1 });
    expect(f.firstTouched).toBe("2020-01-01T00:00:00Z");
  });
  it("marks a deleted file as not alive", () => {
    const cs = [
      commit("1", "ann", "2020-01-01T00:00:00Z", [{ path: "a.ts", kind: "A" }]),
      commit("2", "ann", "2020-02-01T00:00:00Z", [{ path: "a.ts", kind: "D" }]),
    ];
    expect(buildFileIndex(cs).get("a.ts")!.alive).toBe(false);
  });
  it("gives the same result whatever order commits arrive in", () => {
    const cs = [
      commit("1", "ann", "2020-01-01T00:00:00Z", [{ path: "a.ts", kind: "A" }]),
      commit("2", "bob", "2020-02-01T00:00:00Z", [{ path: "a.ts", kind: "M" }]),
      commit("3", "ann", "2020-03-01T00:00:00Z", [{ path: "a.ts", kind: "M" }]),
    ];
    fc.assert(
      fc.property(fc.shuffledSubarray(cs, { minLength: 3, maxLength: 3 }), (shuffled) => {
        expect(buildFileIndex(shuffled).get("a.ts")).toEqual(buildFileIndex(cs).get("a.ts"));
      }),
    );
  });
});

describe("findGhosts", () => {
  it("only reports authors silent past the threshold", () => {
    const cs = [
      commit("1", "old", "2018-01-01T00:00:00Z", []),
      commit("2", "new", "2025-12-01T00:00:00Z", []),
    ];
    const g = findGhosts(cs, "2026-01-01T00:00:00Z", 365);
    expect(g.map((x) => x.name)).toEqual(["old"]);
  });
});

describe("extractReferences", () => {
  it("finds PR and issue numbers and reverts", () => {
    const refs = extractReferences({ sha: "1", subject: "Fix crash, closes #12 (#34)" });
    expect(refs.map((r) => r.ref).sort()).toEqual(["#12", "#34"]);
    expect(extractReferences({ sha: "2", subject: "Revert \"x\"" })[0].kind).toBe("revert");
  });
  it("does not invent references", () => {
    expect(extractReferences({ sha: "3", subject: "tidy up the c#sharp bits" })).toEqual([]);
  });
});

describe("parseGitLog", () => {
  it("reads commits with added, modified, deleted and renamed files", () => {
    const raw =
      `${RS}aaa${US}Ann${US}a@x.io${US}2020-01-02T00:00:00+00:00${US}Add thing\nA\tsrc/a.ts\nM\tsrc/b.ts\n` +
      `${RS}bbb${US}Bob${US}b@x.io${US}2020-01-01T00:00:00+00:00${US}Move\nR100\told.ts\tnew.ts\nD\tgone.ts\n`;
    const cs = parseGitLog(raw);
    expect(cs).toHaveLength(2);
    expect(cs[0].changes).toEqual([{ path: "src/a.ts", kind: "A" }, { path: "src/b.ts", kind: "M" }]);
    expect(cs[1].changes[0]).toEqual({ path: "new.ts", kind: "R", from: "old.ts" });
    expect(cs[1].changes[1]).toEqual({ path: "gone.ts", kind: "D" });
  });
});

describe("buildReport", () => {
  it("lists deleted files and keeps every decay in range", () => {
    const cs = [
      commit("1", "ann", "2019-01-01T00:00:00Z", [{ path: "a.ts", kind: "A" }, { path: "b.ts", kind: "A" }]),
      commit("2", "bob", "2025-12-01T00:00:00Z", [{ path: "b.ts", kind: "D" }]),
    ];
    const r = buildReport(cs);
    expect(r.deleted).toEqual(["b.ts"]);
    for (const f of r.files) { expect(f.decay).toBeGreaterThanOrEqual(0); expect(f.decay).toBeLessThanOrEqual(1); }
  });
});

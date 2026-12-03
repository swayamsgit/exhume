import { describe, expect, it } from "vitest";
import fc from "fast-check";
import type { Commit } from "../src/core/index.js";
import {
  lastWordsWall,
  ifLeaves,
  hauntingSeries,
  hauntForecast,
  type HauntingPoint,
  seance,
  hauntedHtml,
  resurrectIssueUrl,
} from "../src/core/product.js";
import { resurrectBundle } from "../src/core/bundle.js";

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

/**
 * A small synthetic history:
 * - bob is a ghost (last commit 2018-05-01, well over 365 days ago from NOW)
 * - ann is active (last commit 2025-11-01)
 * - "hot.ts" touched by both
 * - "sole.ts" touched only by bob
 * - "quiet.ts" touched only by ann
 */
const NOW = "2026-01-01T00:00:00Z";

function makeHistory(): Commit[] {
  return [
    commit("b1", "bob", "2018-01-01T00:00:00Z", [{ path: "hot.ts", kind: "A" }, { path: "sole.ts", kind: "A" }], "init hot and sole"),
    commit("b2", "bob", "2018-03-01T00:00:00Z", [{ path: "hot.ts", kind: "M" }], "bob tweaks hot"),
    commit("b3", "bob", "2018-05-01T00:00:00Z", [{ path: "hot.ts", kind: "M" }], "bob last touch"),
    commit("a1", "ann", "2024-01-01T00:00:00Z", [{ path: "hot.ts", kind: "M" }, { path: "quiet.ts", kind: "A" }], "ann adds quiet"),
    commit("a2", "ann", "2024-03-01T00:00:00Z", [{ path: "hot.ts", kind: "M" }], "ann tweaks hot"),
    commit("a3", "ann", "2024-06-01T00:00:00Z", [{ path: "hot.ts", kind: "M" }], "ann fix hot"),
    commit("a4", "ann", "2024-09-01T00:00:00Z", [{ path: "hot.ts", kind: "M" }], "ann refactor"),
    commit("a5", "ann", "2024-11-01T00:00:00Z", [{ path: "hot.ts", kind: "M" }], "ann cleanup"),
    commit("a6", "ann", "2025-01-01T00:00:00Z", [{ path: "hot.ts", kind: "M" }], "ann polish"),
    commit("a7", "ann", "2025-11-01T00:00:00Z", [{ path: "hot.ts", kind: "M" }], "ann final"),
  ];
}

// ---------------------------------------------------------------------------
// lastWordsWall
// ---------------------------------------------------------------------------

describe("lastWordsWall", () => {
  it("only includes departed authors", () => {
    const wall = lastWordsWall(makeHistory(), 20, NOW);
    const names = wall.map((e) => e.author);
    expect(names).toContain("bob");
    expect(names).not.toContain("ann");
  });

  it("ordered most recent departure first (smallest daysSilent first)", () => {
    const wall = lastWordsWall(makeHistory(), 20, NOW);
    for (let i = 1; i < wall.length; i++) {
      expect(wall[i - 1].daysSilent).toBeLessThanOrEqual(wall[i].daysSilent);
    }
  });

  it("respects the limit", () => {
    const wall = lastWordsWall(makeHistory(), 1, NOW);
    expect(wall).toHaveLength(1);
  });

  it("includes message and lastCommit", () => {
    const wall = lastWordsWall(makeHistory(), 20, NOW);
    const bobEntry = wall.find((e) => e.author === "bob");
    expect(bobEntry).toBeDefined();
    expect(bobEntry!.message).toBe("bob last touch");
    expect(bobEntry!.lastCommit).toBe("2018-05-01T00:00:00Z");
  });

  it("file field is a string", () => {
    const wall = lastWordsWall(makeHistory(), 20, NOW);
    for (const e of wall) {
      expect(typeof e.file).toBe("string");
    }
  });

  it("returns empty for no commits", () => {
    expect(lastWordsWall([], 20, NOW)).toHaveLength(0);
  });

  it("returns empty when nobody has left", () => {
    // only recent commits, nobody is a ghost
    const recent = [commit("r1", "carol", "2025-10-01T00:00:00Z", [{ path: "x.ts", kind: "A" }])];
    const wall = lastWordsWall(recent, 20, "2025-11-01T00:00:00Z");
    expect(wall).toHaveLength(0);
  });

  it("property: daysSilent is always positive and consistent", () => {
    const wall = lastWordsWall(makeHistory(), 20, NOW);
    for (const e of wall) {
      expect(e.daysSilent).toBeGreaterThan(0);
    }
  });
});

// ---------------------------------------------------------------------------
// ifLeaves
// ---------------------------------------------------------------------------

describe("ifLeaves", () => {
  it("orphaned list includes files solely owned by author", () => {
    const result = ifLeaves(makeHistory(), "bob", NOW);
    expect(result.orphaned).toContain("sole.ts");
  });

  it("orphaned list excludes files co-owned by others", () => {
    const result = ifLeaves(makeHistory(), "bob", NOW);
    expect(result.orphaned).not.toContain("hot.ts");
  });

  it("dropsToOne detects bus-factor decrease", () => {
    // Need equal commit counts so initial bf=2 (both needed to cover 50%)
    // bob: 2 commits, ann: 2 commits → total=4, need covered*2>=4
    // sorted [2,2]: first author: 2*2=4>=4 → bf=1... still 1.
    // Need 3 authors to get bf>1: bob=1, ann=1, carol=1 → sorted [1,1,1], first: 1*2=2<3, first+second: 2*2=4>=3 → bf=2
    // After removing bob: ann=1,carol=1 → bf=2 still. Doesn't drop to 1.
    // For drops-to-one: need before>1 AND after==1.
    // 3 equal authors → bf=2. Remove one → 2 equal authors → bf=1? 
    // ann=1,carol=1 → total=2, 1*2=2>=2 → bf=1. Yes!
    const cs = [
      commit("b1", "bob", "2018-01-01T00:00:00Z", [{ path: "shared.ts", kind: "A" }]),
      commit("a1", "ann", "2024-01-01T00:00:00Z", [{ path: "shared.ts", kind: "M" }]),
      commit("c1", "carol", "2024-06-01T00:00:00Z", [{ path: "shared.ts", kind: "M" }]),
    ];
    const result = ifLeaves(cs, "bob", NOW);
    // shared.ts had bf=2 (bob+ann+carol, 3 equal → need 2 to cover), removing bob leaves ann+carol (2 equal → bf=1)
    expect(result.dropsToOne).toContain("shared.ts");
  });

  it("summary counts are correct", () => {
    const result = ifLeaves(makeHistory(), "bob", NOW);
    expect(result.summary.orphanedCount).toBe(result.orphaned.length);
    expect(result.summary.dropsToOneCount).toBe(result.dropsToOne.length);
    expect(result.summary.totalAffected).toBe(result.orphaned.length + result.dropsToOne.length);
  });

  it("returns author field matching input", () => {
    const result = ifLeaves(makeHistory(), "ann", NOW);
    expect(result.author).toBe("ann");
  });

  it("returns empty arrays for unknown author", () => {
    const result = ifLeaves(makeHistory(), "nobody", NOW);
    expect(result.orphaned).toHaveLength(0);
    expect(result.dropsToOne).toHaveLength(0);
    expect(result.summary.totalAffected).toBe(0);
  });

  it("deleted files are not included", () => {
    const cs = [
      ...makeHistory(),
      commit("del", "bob", "2018-06-01T00:00:00Z", [{ path: "sole.ts", kind: "D" }]),
    ];
    const result = ifLeaves(cs, "bob", NOW);
    expect(result.orphaned).not.toContain("sole.ts");
  });

  it("property: totalAffected = orphanedCount + dropsToOneCount", () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            sha: fc.hexaString({ minLength: 7, maxLength: 7 }),
            author: fc.constantFrom("ann", "bob", "carol"),
            email: fc.constant(""),
            date: fc.date({ min: new Date("2015-01-01"), max: new Date("2025-01-01") }).map((d) => d.toISOString()),
            subject: fc.string({ minLength: 1, maxLength: 40 }),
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
          const r = ifLeaves(commits, "bob", NOW);
          expect(r.summary.totalAffected).toBe(r.summary.orphanedCount + r.summary.dropsToOneCount);
        },
      ),
    );
  });
});

// ---------------------------------------------------------------------------
// hauntingSeries
// ---------------------------------------------------------------------------

describe("hauntingSeries", () => {
  it("returns exactly the requested number of points", () => {
    const series = hauntingSeries(makeHistory(), 12);
    expect(series).toHaveLength(12);
  });

  it("all hauntedShare values are in [0, 1]", () => {
    for (const p of hauntingSeries(makeHistory(), 8)) {
      expect(p.hauntedShare).toBeGreaterThanOrEqual(0);
      expect(p.hauntedShare).toBeLessThanOrEqual(1);
    }
  });

  it("all busFactorOneShare values are in [0, 1]", () => {
    for (const p of hauntingSeries(makeHistory(), 8)) {
      expect(p.busFactorOneShare).toBeGreaterThanOrEqual(0);
      expect(p.busFactorOneShare).toBeLessThanOrEqual(1);
    }
  });

  it("departedCount is non-negative", () => {
    for (const p of hauntingSeries(makeHistory(), 8)) {
      expect(p.departedCount).toBeGreaterThanOrEqual(0);
    }
  });

  it("dates are ISO strings", () => {
    for (const p of hauntingSeries(makeHistory(), 4)) {
      expect(typeof p.date).toBe("string");
      expect(() => new Date(p.date)).not.toThrow();
    }
  });

  it("first point date <= last point date", () => {
    const series = hauntingSeries(makeHistory(), 6);
    expect(Date.parse(series[0].date)).toBeLessThanOrEqual(Date.parse(series[series.length - 1].date));
  });

  it("returns empty for empty commits", () => {
    expect(hauntingSeries([], 12)).toHaveLength(0);
  });

  it("property: all share values in [0, 1] for arbitrary inputs", () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            sha: fc.hexaString({ minLength: 7, maxLength: 7 }),
            author: fc.constantFrom("ann", "bob", "carol"),
            email: fc.constant(""),
            date: fc.date({ min: new Date("2015-01-01"), max: new Date("2025-01-01") }).map((d) => d.toISOString()),
            subject: fc.string({ minLength: 1, maxLength: 40 }),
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
          for (const p of hauntingSeries(commits, 6)) {
            expect(p.hauntedShare).toBeGreaterThanOrEqual(0);
            expect(p.hauntedShare).toBeLessThanOrEqual(1);
            expect(p.busFactorOneShare).toBeGreaterThanOrEqual(0);
            expect(p.busFactorOneShare).toBeLessThanOrEqual(1);
            expect(p.departedCount).toBeGreaterThanOrEqual(0);
          }
        },
      ),
    );
  });
});

// ---------------------------------------------------------------------------
// seance
// ---------------------------------------------------------------------------

describe("seance", () => {
  it("routes 'cursed' to curseList intent", () => {
    const { intent } = seance(makeHistory(), "what is the most cursed file?", NOW);
    expect(intent).toBe("curseList");
  });

  it("routes 'haunted' to curseList intent", () => {
    const { intent } = seance(makeHistory(), "show me haunted files", NOW);
    expect(intent).toBe("curseList");
  });

  it("routes 'why' + file to whyExists", () => {
    const { intent, answer } = seance(makeHistory(), "why does hot.ts exist?", NOW);
    expect(intent).toBe("whyExists");
    expect(answer).toContain("hot.ts");
  });

  it("routes 'who owns' + file to whoToAsk", () => {
    const { intent, answer } = seance(makeHistory(), "who owns quiet.ts?", NOW);
    expect(intent).toBe("whoToAsk");
    expect(answer).toContain("quiet.ts");
  });

  it("routes 'who should i ask' to whoToAsk", () => {
    const { intent } = seance(makeHistory(), "who should i ask about hot.ts?", NOW);
    expect(intent).toBe("whoToAsk");
  });

  it("routes 'last words' to lastWords (with author)", () => {
    const { intent, answer } = seance(makeHistory(), "what are bob's last words?", NOW);
    expect(intent).toBe("lastWords");
    expect(answer).toContain("bob");
  });

  it("routes 'last words' without author to lastWords wall", () => {
    const { intent } = seance(makeHistory(), "show me the last words of departed contributors", NOW);
    expect(intent).toBe("lastWords");
  });

  it("routes 'who left' to departed", () => {
    const { intent, answer } = seance(makeHistory(), "who has left the project?", NOW);
    expect(intent).toBe("departed");
    expect(answer).toContain("bob");
  });

  it("routes 'ghosts' to departed", () => {
    const { intent } = seance(makeHistory(), "show me the ghosts", NOW);
    expect(intent).toBe("departed");
  });

  it("routes 'bus factor' (repo-wide) to busFactor", () => {
    const { intent } = seance(makeHistory(), "what is the bus factor?", NOW);
    expect(intent).toBe("busFactor");
  });

  it("routes 'bus factor' + file to busFactor", () => {
    const { intent, answer } = seance(makeHistory(), "bus factor for hot.ts", NOW);
    expect(intent).toBe("busFactor");
    expect(answer).toContain("hot.ts");
  });

  it("routes 'if bob leaves' to ifLeaves", () => {
    const { intent, answer } = seance(makeHistory(), "what if bob leaves?", NOW);
    expect(intent).toBe("ifLeaves");
    expect(answer).toContain("bob");
  });

  it("routes 'if bob quits' to ifLeaves", () => {
    const { intent } = seance(makeHistory(), "what happens if bob quits?", NOW);
    expect(intent).toBe("ifLeaves");
  });

  it("unknown question returns intent=unknown", () => {
    const { intent, answer } = seance(makeHistory(), "what is the meaning of life?", NOW);
    expect(intent).toBe("unknown");
    expect(answer).toContain("questions I can answer");
  });

  it("citations array is always defined", () => {
    const { citations } = seance(makeHistory(), "random nonsense xyz", NOW);
    expect(Array.isArray(citations)).toBe(true);
  });

  it("citations for curseList are file paths", () => {
    const { citations } = seance(makeHistory(), "most cursed files?", NOW);
    for (const c of citations) {
      expect(typeof c).toBe("string");
    }
  });

  it("citations for whoToAsk include the file path", () => {
    const { citations } = seance(makeHistory(), "who owns hot.ts", NOW);
    expect(citations).toContain("hot.ts");
  });

  it("basename file matching works (no directory prefix in question)", () => {
    // Add a file with a directory path
    const cs = [
      ...makeHistory(),
      commit("x1", "ann", "2025-06-01T00:00:00Z", [{ path: "src/utils/helper.ts", kind: "A" }]),
    ];
    const { intent, answer } = seance(cs, "why does helper.ts exist?", NOW);
    expect(intent).toBe("whyExists");
    expect(answer).toContain("src/utils/helper.ts");
  });

  it("unknown question lists understood questions", () => {
    const { answer } = seance(makeHistory(), "tell me a joke", NOW);
    expect(answer).toContain("Why does");
  });
});

// ---------------------------------------------------------------------------
// hauntedHtml
// ---------------------------------------------------------------------------

describe("hauntedHtml", () => {
  it("returns a string starting with <!DOCTYPE html>", () => {
    const html = hauntedHtml(makeHistory(), "my-repo", NOW);
    expect(html.startsWith("<!DOCTYPE html>")).toBe(true);
  });

  it("contains the repo name in the title", () => {
    const html = hauntedHtml(makeHistory(), "my-repo", NOW);
    expect(html).toContain("my-repo");
  });

  it("contains a Curse List section header", () => {
    const html = hauntedHtml(makeHistory(), "test", NOW);
    expect(html).toContain("Curse List");
  });

  it("contains an Obituaries section header", () => {
    const html = hauntedHtml(makeHistory(), "test", NOW);
    expect(html).toContain("Obituaries");
  });

  it("escapes special HTML characters in repo name", () => {
    const html = hauntedHtml(makeHistory(), '<script>alert("xss")</script>', NOW);
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
  });

  it("escapes special HTML characters in commit subjects (file paths)", () => {
    const evilSubject = '<img src=x onerror="evil()">';
    const cs = [
      commit("e1", "ann", "2024-01-01T00:00:00Z", [{ path: "safe.ts", kind: "A" }], evilSubject),
      commit("e2", "bob", "2018-01-01T00:00:00Z", [{ path: "safe.ts", kind: "M" }], "normal"),
    ];
    const html = hauntedHtml(cs, "test", NOW);
    // The evil subject might appear in obituary last words
    expect(html).not.toContain('<img src=x onerror="evil()">');
  });

  it("escapes angle brackets in author names", () => {
    const cs = [commit("x1", "<evil>", "2018-01-01T00:00:00Z", [{ path: "f.ts", kind: "A" }])];
    const html = hauntedHtml(cs, "test", NOW);
    expect(html).not.toContain("<evil>");
    expect(html).toContain("&lt;evil&gt;");
  });

  it("contains thermal palette background color", () => {
    const html = hauntedHtml(makeHistory(), "test", NOW);
    expect(html).toContain("#07041c");
  });

  it("produces valid HTML (has <html>, <head>, <body>)", () => {
    const html = hauntedHtml(makeHistory(), "test", NOW);
    expect(html).toContain("<html");
    expect(html).toContain("<head>");
    expect(html).toContain("<body>");
    expect(html).toContain("</html>");
  });

  it("works on empty commit list", () => {
    const html = hauntedHtml([], "empty-repo", NOW);
    expect(html.startsWith("<!DOCTYPE html>")).toBe(true);
    expect(html).toContain("No cursed files");
  });
});

// ---------------------------------------------------------------------------
// resurrectIssueUrl
// ---------------------------------------------------------------------------

describe("resurrectIssueUrl", () => {
  function makeBundle() {
    const cs = makeHistory();
    return resurrectBundle(cs, "hot.ts", NOW)!;
  }

  it("returns a URL starting with https://github.com/", () => {
    const bundle = makeBundle();
    const url = resurrectIssueUrl("owner/repo", "hot.ts", bundle);
    expect(url.startsWith("https://github.com/owner/repo/issues/new")).toBe(true);
  });

  it("includes title parameter", () => {
    const bundle = makeBundle();
    const url = resurrectIssueUrl("owner/repo", "hot.ts", bundle);
    expect(url).toContain("title=");
    expect(url).toContain(encodeURIComponent("hot.ts"));
  });

  it("includes body parameter", () => {
    const bundle = makeBundle();
    const url = resurrectIssueUrl("owner/repo", "hot.ts", bundle);
    expect(url).toContain("body=");
  });

  it("URL length stays at or under 6000 characters", () => {
    const bundle = makeBundle();
    const url = resurrectIssueUrl("owner/repo", "hot.ts", bundle);
    expect(url.length).toBeLessThanOrEqual(6000);
  });

  it("appends a truncation notice when body is long", () => {
    // Build a bundle with a very long requirements string
    const longBundle = makeBundle();
    longBundle.requirements = "A".repeat(10_000);
    const url = resurrectIssueUrl("owner/repo", "hot.ts", longBundle);
    expect(url.length).toBeLessThanOrEqual(6000);
    expect(decodeURIComponent(url)).toContain("truncated");
  });

  it("strips .git suffix and https:// prefix from repo", () => {
    const bundle = makeBundle();
    const url = resurrectIssueUrl("https://github.com/owner/repo.git", "hot.ts", bundle);
    expect(url.startsWith("https://github.com/owner/repo/issues/new")).toBe(true);
  });

  it("property: URL is always <= 6000 chars regardless of bundle size", () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 0, maxLength: 20_000 }),
        (bigReq) => {
          const bundle = makeBundle();
          bundle.requirements = bigReq;
          const url = resurrectIssueUrl("owner/repo", "file.ts", bundle);
          expect(url.length).toBeLessThanOrEqual(6000);
        },
      ),
    );
  });
});

// ---------------------------------------------------------------------------
// hauntForecast
// ---------------------------------------------------------------------------

describe("hauntForecast", () => {
  const point = (date: string, hauntedShare: number, busFactorOneShare = 0, departedCount = 0): HauntingPoint =>
    ({ date, hauntedShare, busFactorOneShare, departedCount });

  it("returns null for fewer than 4 points", () => {
    expect(hauntForecast([point("2020-01-01T00:00:00Z", 0.1), point("2021-01-01T00:00:00Z", 0.2), point("2022-01-01T00:00:00Z", 0.3)])).toBeNull();
  });

  it("a rising series forecasts higher haunted shares and a crossing date", () => {
    const series = [
      point("2020-01-01T00:00:00Z", 0.05),
      point("2020-07-01T00:00:00Z", 0.10),
      point("2021-01-01T00:00:00Z", 0.15),
      point("2021-07-01T00:00:00Z", 0.20),
      point("2022-01-01T00:00:00Z", 0.25),
      point("2022-07-01T00:00:00Z", 0.30),
    ];
    const f = hauntForecast(series)!;
    expect(f).not.toBeNull();
    expect(f.trend).toBe("rising");
    expect(f.points).toHaveLength(4);
    // Anchored at the last sample, then rising
    expect(f.points[0].hauntedShare).toBeGreaterThanOrEqual(0.30);
    expect(f.points[3].hauntedShare).toBeGreaterThan(f.points[0].hauntedShare);
    // Dates are in the future of the last sample and strictly increasing
    expect(Date.parse(f.points[0].date)).toBeGreaterThan(Date.parse(series[5].date));
    for (let i = 1; i < f.points.length; i++) {
      expect(Date.parse(f.points[i].date)).toBeGreaterThan(Date.parse(f.points[i - 1].date));
    }
    expect(f.halfHauntedAt).toBeDefined();
    expect(Date.parse(f.halfHauntedAt!)).toBeGreaterThan(Date.parse(series[5].date));
  });

  it("a falling series has no crossing date", () => {
    const series = [
      point("2020-01-01T00:00:00Z", 0.40),
      point("2020-07-01T00:00:00Z", 0.35),
      point("2021-01-01T00:00:00Z", 0.30),
      point("2021-07-01T00:00:00Z", 0.25),
      point("2022-01-01T00:00:00Z", 0.20),
      point("2022-07-01T00:00:00Z", 0.15),
    ];
    const f = hauntForecast(series)!;
    expect(f.trend).toBe("falling");
    expect(f.halfHauntedAt).toBeUndefined();
  });

  it("a flat series is steady", () => {
    const series = [0, 1, 2, 3, 4, 5].map((i) => point(new Date(Date.parse("2020-01-01T00:00:00Z") + i * 90 * 86400000).toISOString(), 0.3));
    const f = hauntForecast(series)!;
    expect(f.trend).toBe("steady");
  });

  it("projections never leave [0, 1] and departed never goes negative", () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            hauntedShare: fc.double({ min: 0, max: 1, noNaN: true }),
            busFactorOneShare: fc.double({ min: 0, max: 1, noNaN: true }),
            departedCount: fc.nat({ max: 200 }),
          }),
          { minLength: 4, maxLength: 30 },
        ),
        (rows) => {
          const t0 = Date.parse("2015-01-01T00:00:00Z");
          const series: HauntingPoint[] = rows.map((r, i) => ({
            date: new Date(t0 + i * 30 * 86400000).toISOString(),
            ...r,
          }));
          const f = hauntForecast(series);
          if (!f) return;
          for (const p of f.points) {
            expect(p.hauntedShare).toBeGreaterThanOrEqual(0);
            expect(p.hauntedShare).toBeLessThanOrEqual(1);
            expect(p.busFactorOneShare).toBeGreaterThanOrEqual(0);
            expect(p.busFactorOneShare).toBeLessThanOrEqual(1);
            expect(p.departedCount).toBeGreaterThanOrEqual(0);
          }
        },
      ),
    );
  });

  it("forecasts from a real synthetic history", () => {
    const series = hauntingSeries(makeHistory(), 12);
    const f = hauntForecast(series);
    expect(f).not.toBeNull();
    expect(f!.points).toHaveLength(4);
  });
});

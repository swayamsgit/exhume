import { describe, expect, it } from "vitest";
import fc from "fast-check";
import type { Commit } from "../src/core/index.js";
import {
  badgeSvg,
  badgeMarkdown,
  compareRepos,
  type BadgeReport,
} from "../src/core/share.js";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const commit = (
  sha: string,
  author: string,
  date: string,
  changes: Commit["changes"],
  subject = "x",
): Commit => ({ sha, author, email: "", date, subject, changes });

/** Two synthetic repos:
 *  - Repo A: heavily haunted (many ghost commits, churn).
 *  - Repo B: fresh (recent author, low churn).
 */
function makeRepoA(): Commit[] {
  return [
    commit("a1", "ghost", "2016-01-01T00:00:00Z", [{ path: "old.ts", kind: "A" }]),
    commit("a2", "ghost", "2016-03-01T00:00:00Z", [{ path: "old.ts", kind: "M" }]),
    commit("a3", "ghost", "2016-06-01T00:00:00Z", [{ path: "old.ts", kind: "M" }]),
    commit("a4", "ghost", "2017-01-01T00:00:00Z", [{ path: "old.ts", kind: "M" }]),
    commit("a5", "ghost", "2017-06-01T00:00:00Z", [{ path: "old.ts", kind: "M" }]),
    commit("a6", "ghost", "2018-01-01T00:00:00Z", [{ path: "old.ts", kind: "M" }]),
  ];
}

function makeRepoB(): Commit[] {
  return [
    commit("b1", "alice", "2024-01-01T00:00:00Z", [{ path: "new.ts", kind: "A" }]),
    commit("b2", "alice", "2024-06-01T00:00:00Z", [{ path: "new.ts", kind: "M" }]),
    commit("b3", "alice", "2025-01-01T00:00:00Z", [{ path: "new.ts", kind: "M" }]),
  ];
}

function makeReport(overrides?: Partial<BadgeReport>): BadgeReport {
  return { files: 73, departed: 12, hauntedShare: 0.3, ...overrides };
}

// ---------------------------------------------------------------------------
// badgeSvg
// ---------------------------------------------------------------------------

describe("badgeSvg", () => {
  it("returns a string that starts with <svg", () => {
    const svg = badgeSvg(makeReport());
    expect(svg.trimStart()).toMatch(/^<svg /);
  });

  it("contains the default label text", () => {
    const svg = badgeSvg(makeReport());
    expect(svg).toContain("haunted");
  });

  it("contains the file count and departed count", () => {
    const svg = badgeSvg(makeReport({ files: 99, departed: 7 }));
    expect(svg).toContain("99");
    expect(svg).toContain("7");
  });

  it("honours a custom label", () => {
    const svg = badgeSvg(makeReport(), { label: "cursed" });
    expect(svg).toContain("cursed");
  });

  it("honours a custom color", () => {
    const svg = badgeSvg(makeReport(), { color: "#cafeba" });
    expect(svg).toContain("#cafeba");
  });

  it("escapes < > & \" ' in author-controlled text (label)", () => {
    const svg = badgeSvg(makeReport(), { label: '<script>alert("xss")</script>' });
    expect(svg).not.toContain("<script>");
    expect(svg).toContain("&lt;script&gt;");
  });

  it("is valid XML: has matching <svg ... /></svg>", () => {
    const svg = badgeSvg(makeReport());
    expect(svg).toMatch(/<svg[^>]*>/);
    expect(svg).toContain("</svg>");
  });

  it("low hauntedShare produces cool colour", () => {
    const svg = badgeSvg(makeReport({ hauntedShare: 0.05 }));
    expect(svg).toContain("#3a5068");
  });

  it("high hauntedShare produces crimson colour", () => {
    const svg = badgeSvg(makeReport({ hauntedShare: 0.8 }));
    expect(svg).toContain("#7a1a1a");
  });

  it("property: SVG always contains the file count for any valid report", () => {
    fc.assert(
      fc.property(
        fc.nat({ max: 10_000 }),
        fc.nat({ max: 500 }),
        fc.double({ min: 0, max: 1, noNaN: true }),
        (files, departed, hauntedShare) => {
          const svg = badgeSvg({ files, departed, hauntedShare });
          expect(svg).toContain(String(files));
          expect(svg).toContain(String(departed));
        },
      ),
    );
  });

  it("property: SVG always escapes angle brackets in label", () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 40 }),
        (label) => {
          const svg = badgeSvg(makeReport(), { label });
          // The raw unescaped < or > must not appear in XML tags that come from the label.
          // We verify by checking the escaped form is present when the input contains those chars.
          const hasAngles = label.includes("<") || label.includes(">");
          if (hasAngles) {
            // A short label like "<" is a substring of the SVG's own tags, so check the
            // escaped form is present and the svg stays well-formed instead.
            const aria = svg.match(/aria-label="([^"]*)"/)?.[1] ?? "";
            expect(aria).not.toMatch(/[<>]/);
            expect(aria).toMatch(/&lt;|&gt;/);
          }
        },
      ),
    );
  });

  it("property: width is positive and consistent", () => {
    fc.assert(
      fc.property(
        fc.nat({ max: 999 }),
        fc.nat({ max: 999 }),
        fc.double({ min: 0, max: 1, noNaN: true }),
        (files, departed, hauntedShare) => {
          const svg = badgeSvg({ files, departed, hauntedShare });
          const m = /width="(\d+(?:\.\d+)?)"/.exec(svg);
          expect(m).not.toBeNull();
          expect(Number(m![1])).toBeGreaterThan(0);
        },
      ),
    );
  });
});

// ---------------------------------------------------------------------------
// badgeMarkdown
// ---------------------------------------------------------------------------

describe("badgeMarkdown", () => {
  it("returns a markdown image link", () => {
    const md = badgeMarkdown("https://example.com/badge.svg", makeReport());
    expect(md).toMatch(/^!\[/);
    expect(md).toContain("https://example.com/badge.svg");
  });

  it("includes file count and departed count in alt text", () => {
    const md = badgeMarkdown("https://example.com/badge.svg", makeReport({ files: 42, departed: 3 }));
    expect(md).toContain("42");
    expect(md).toContain("3");
  });

  it("honours a custom label in alt text", () => {
    const md = badgeMarkdown("https://example.com/badge.svg", makeReport(), "exhumed");
    expect(md).toContain("exhumed");
  });
});

// ---------------------------------------------------------------------------
// compareRepos
// ---------------------------------------------------------------------------

describe("compareRepos", () => {
  const NOW = "2026-01-01T00:00:00Z";

  it("returns a and b sides with positive commit counts", () => {
    const result = compareRepos(makeRepoA(), makeRepoB(), NOW);
    expect(result.a.commits).toBe(makeRepoA().length);
    expect(result.b.commits).toBe(makeRepoB().length);
  });

  it("both sides have files count ≥ 0", () => {
    const { a, b } = compareRepos(makeRepoA(), makeRepoB(), NOW);
    expect(a.files).toBeGreaterThanOrEqual(0);
    expect(b.files).toBeGreaterThanOrEqual(0);
  });

  it("hauntedShare is in [0, 1] for both sides", () => {
    const { a, b } = compareRepos(makeRepoA(), makeRepoB(), NOW);
    expect(a.hauntedShare).toBeGreaterThanOrEqual(0);
    expect(a.hauntedShare).toBeLessThanOrEqual(1);
    expect(b.hauntedShare).toBeGreaterThanOrEqual(0);
    expect(b.hauntedShare).toBeLessThanOrEqual(1);
  });

  it("avgDecay is in [0, 1] for both sides", () => {
    const { a, b } = compareRepos(makeRepoA(), makeRepoB(), NOW);
    expect(a.avgDecay).toBeGreaterThanOrEqual(0);
    expect(a.avgDecay).toBeLessThanOrEqual(1);
    expect(b.avgDecay).toBeGreaterThanOrEqual(0);
    expect(b.avgDecay).toBeLessThanOrEqual(1);
  });

  it("busFactorOneShare is in [0, 1] for both sides", () => {
    const { a, b } = compareRepos(makeRepoA(), makeRepoB(), NOW);
    expect(a.busFactorOneShare).toBeGreaterThanOrEqual(0);
    expect(a.busFactorOneShare).toBeLessThanOrEqual(1);
    expect(b.busFactorOneShare).toBeGreaterThanOrEqual(0);
    expect(b.busFactorOneShare).toBeLessThanOrEqual(1);
  });

  it("topCursed has at most 3 entries", () => {
    const { a, b } = compareRepos(makeRepoA(), makeRepoB(), NOW);
    expect(a.topCursed.length).toBeLessThanOrEqual(3);
    expect(b.topCursed.length).toBeLessThanOrEqual(3);
  });

  it("verdict is a non-empty string", () => {
    const { verdict } = compareRepos(makeRepoA(), makeRepoB(), NOW);
    expect(typeof verdict).toBe("string");
    expect(verdict.length).toBeGreaterThan(0);
  });

  it("verdict mentions Repo A when A is more haunted", () => {
    // Repo A has all commits by a ghost author → highly haunted.
    const { verdict } = compareRepos(makeRepoA(), makeRepoB(), NOW);
    expect(verdict).toMatch(/Repo A/i);
  });

  it("comparing a repo with itself yields equal sides and 'equally haunted' verdict", () => {
    const history = makeRepoA();
    const { a, b, verdict } = compareRepos(history, history, NOW);
    expect(a.commits).toBe(b.commits);
    expect(a.hauntedShare).toBe(b.hauntedShare);
    expect(a.avgDecay).toBeCloseTo(b.avgDecay, 10);
    expect(verdict).toMatch(/equally haunted/i);
  });

  it("swapping inputs is antisymmetric on commit counts", () => {
    const ab = compareRepos(makeRepoA(), makeRepoB(), NOW);
    const ba = compareRepos(makeRepoB(), makeRepoA(), NOW);
    expect(ab.a.commits).toBe(ba.b.commits);
    expect(ab.b.commits).toBe(ba.a.commits);
  });

  it("empty repos produce valid result", () => {
    const { a, b } = compareRepos([], [], NOW);
    expect(a.files).toBe(0);
    expect(b.files).toBe(0);
  });

  it("property: hauntedShare always in [0, 1] for arbitrary inputs", () => {
    const arbCommits = fc.array(
      fc.record({
        sha: fc.hexaString({ minLength: 7, maxLength: 7 }),
        author: fc.constantFrom("alice", "bob", "carol"),
        email: fc.constant(""),
        date: fc
          .date({ min: new Date("2015-01-01"), max: new Date("2025-01-01") })
          .map((d) => d.toISOString()),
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
    );

    fc.assert(
      fc.property(arbCommits, arbCommits, (a, b) => {
        const result = compareRepos(a, b, "2026-01-01T00:00:00Z");
        expect(result.a.hauntedShare).toBeGreaterThanOrEqual(0);
        expect(result.a.hauntedShare).toBeLessThanOrEqual(1);
        expect(result.b.hauntedShare).toBeGreaterThanOrEqual(0);
        expect(result.b.hauntedShare).toBeLessThanOrEqual(1);
      }),
    );
  });

  it("property: comparing repo with itself always yields equal hauntedShare", () => {
    const arbCommits = fc.array(
      fc.record({
        sha: fc.hexaString({ minLength: 7, maxLength: 7 }),
        author: fc.constantFrom("alice", "bob"),
        email: fc.constant(""),
        date: fc
          .date({ min: new Date("2015-01-01"), max: new Date("2025-01-01") })
          .map((d) => d.toISOString()),
        subject: fc.string({ minLength: 1, maxLength: 80 }),
        changes: fc.array(
          fc.record({
            path: fc.constantFrom("x.ts", "y.ts"),
            kind: fc.constantFrom("A" as const, "M" as const),
          }),
          { minLength: 1, maxLength: 3 },
        ),
      }),
      { minLength: 1, maxLength: 20 },
    );

    fc.assert(
      fc.property(arbCommits, (commits) => {
        const { a, b } = compareRepos(commits, commits, "2026-01-01T00:00:00Z");
        expect(a.hauntedShare).toBe(b.hauntedShare);
        expect(a.avgDecay).toBeCloseTo(b.avgDecay, 10);
        expect(a.commits).toBe(b.commits);
      }),
    );
  });
});

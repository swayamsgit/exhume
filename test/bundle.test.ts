import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { resurrectBundle, type Commit } from "../src/core/index.js";

const arbCommit = fc.record({
  sha: fc.hexaString({ minLength: 7, maxLength: 7 }),
  author: fc.constantFrom("ann", "bob", "cy"),
  email: fc.constant(""),
  date: fc.date({ min: new Date("2015-01-01"), max: new Date("2024-01-01") }).map((d) => d.toISOString()),
  subject: fc.string({ minLength: 3, maxLength: 200 }),
  changes: fc.array(
    fc.record({ path: fc.constantFrom("lib/a.ts", "lib/b.ts", "lib/sub/c.ts", "other/x.ts"), kind: fc.constantFrom("A", "M", "D") as fc.Arbitrary<"A" | "M" | "D"> }),
    { minLength: 1, maxLength: 3 },
  ),
}) as fc.Arbitrary<Commit>;

describe("resurrectBundle", () => {
  it("cites only commits that exist in the input", () => {
    fc.assert(
      fc.property(fc.array(arbCommit, { minLength: 1, maxLength: 30 }), (commits) => {
        const b = resurrectBundle(commits, "lib");
        if (!b) return;
        const shas = new Set(commits.map((c) => c.sha.slice(0, 7)));
        const cited = [...b.requirements.matchAll(/commit ([0-9a-f]{7}) introduced/g)].map((m) => m[1]);
        for (const s of cited) expect(shas.has(s)).toBe(true);
      }),
    );
  });
  it("returns nothing for a folder with no history", () => {
    expect(resurrectBundle([], "lib")).toBeUndefined();
  });
  it("only counts commits under the module", () => {
    const c: Commit = { sha: "abcdef1", author: "ann", email: "", date: "2020-01-01T00:00:00Z", subject: "unrelated", changes: [{ path: "other/x.ts", kind: "A" }] };
    expect(resurrectBundle([c], "lib")).toBeUndefined();
  });
});

import { describe, expect, it } from "vitest";
import { fetchGithubHistory } from "../src/core/index.js";
import type { Commit } from "../src/core/index.js";

// ---------------------------------------------------------------------------
// Minimal GitHub REST API response shapes used by the fake.
// ---------------------------------------------------------------------------

/** Shape returned by GET /repos/{owner}/{repo}/commits (list). */
const listItem = (sha: string) => ({ sha, commit: { author: null, message: "" } });

/** Shape returned by GET /repos/{owner}/{repo}/commits/{sha} (detail). */
const detailItem = (
  sha: string,
  author: { name: string; email: string; date: string },
  message: string,
  files: Array<{ filename: string; status: string; previous_filename?: string }>,
) => ({ sha, commit: { author, message }, files });

// ---------------------------------------------------------------------------
// Two synthetic commits:
//   commit1 – adds src/foo.ts
//   commit2 – renames src/foo.ts → src/bar.ts, then modifies src/index.ts
// ---------------------------------------------------------------------------

const AUTHOR_1 = { name: "Alice", email: "alice@example.com", date: "2024-01-10T12:00:00Z" };
const AUTHOR_2 = { name: "Bob",   email: "bob@example.com",   date: "2024-02-20T09:00:00Z" };

const SHA_1 = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa1";
const SHA_2 = "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb2";

const DETAIL_1 = detailItem(SHA_1, AUTHOR_1, "feat: add foo", [
  { filename: "src/foo.ts", status: "added" },
]);

const DETAIL_2 = detailItem(SHA_2, AUTHOR_2, "refactor: rename foo → bar\n\nLonger body is ignored.", [
  { filename: "src/bar.ts", status: "renamed", previous_filename: "src/foo.ts" },
  { filename: "src/index.ts", status: "modified" },
]);

// ---------------------------------------------------------------------------
// Fake fetch: returns the list on the first call, then per-sha detail calls.
// ---------------------------------------------------------------------------

function makeFakeFetch(): typeof fetch {
  return async (input: RequestInfo | URL, _init?: RequestInit): Promise<Response> => {
    const url = input.toString();

    // List endpoint – returns both shas.
    if (url.includes("/commits?")) {
      return jsonResponse([listItem(SHA_1), listItem(SHA_2)]);
    }

    // Detail endpoints.
    if (url.endsWith(`/commits/${SHA_1}`)) return jsonResponse(DETAIL_1);
    if (url.endsWith(`/commits/${SHA_2}`)) return jsonResponse(DETAIL_2);

    return new Response("not found", { status: 404 });
  };
}

function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("fetchGithubHistory", () => {
  it("returns two Commit objects in the order returned by the API", async () => {
    const commits = await fetchGithubHistory("owner", "repo", { fetchFn: makeFakeFetch() });
    expect(commits).toHaveLength(2);
  });

  it("maps author fields correctly", async () => {
    const [c1, c2] = await fetchGithubHistory("owner", "repo", { fetchFn: makeFakeFetch() });

    expect(c1.sha).toBe(SHA_1);
    expect(c1.author).toBe("Alice");
    expect(c1.email).toBe("alice@example.com");
    expect(c1.date).toBe("2024-01-10T12:00:00Z");

    expect(c2.sha).toBe(SHA_2);
    expect(c2.author).toBe("Bob");
    expect(c2.email).toBe("bob@example.com");
    expect(c2.date).toBe("2024-02-20T09:00:00Z");
  });

  it("uses only the first line of the commit message as subject", async () => {
    const [, c2] = await fetchGithubHistory("owner", "repo", { fetchFn: makeFakeFetch() });
    expect(c2.subject).toBe("refactor: rename foo → bar");
  });

  it("maps an 'added' file to kind A", async () => {
    const [c1] = await fetchGithubHistory("owner", "repo", { fetchFn: makeFakeFetch() });
    expect(c1.changes).toHaveLength(1);
    expect(c1.changes[0]).toEqual({ path: "src/foo.ts", kind: "A" });
  });

  it("maps a 'renamed' file to kind R with from set to the old path", async () => {
    const [, c2] = await fetchGithubHistory("owner", "repo", { fetchFn: makeFakeFetch() });
    const rename = c2.changes.find((ch) => ch.kind === "R");
    expect(rename).toEqual({ path: "src/bar.ts", kind: "R", from: "src/foo.ts" });
  });

  it("maps a 'modified' file to kind M", async () => {
    const [, c2] = await fetchGithubHistory("owner", "repo", { fetchFn: makeFakeFetch() });
    const mod = c2.changes.find((ch) => ch.path === "src/index.ts");
    expect(mod).toEqual({ path: "src/index.ts", kind: "M" });
  });

  it("produces a Commit[] that works with buildFileIndex (rename followed)", async () => {
    // Lazy import to avoid a circular check at module load time.
    const { buildFileIndex, chronological } = await import("../src/core/index.js");
    const commits = await fetchGithubHistory("owner", "repo", { fetchFn: makeFakeFetch() });
    const index = buildFileIndex(chronological(commits));

    // After rename src/foo.ts → src/bar.ts, the history should live under bar.
    expect(index.has("src/bar.ts")).toBe(true);
    // The old name should no longer appear as a live entry.
    expect(index.has("src/foo.ts")).toBe(false);
    // src/index.ts should be alive.
    expect(index.get("src/index.ts")?.alive).toBe(true);
  });

  it("throws when the API returns a non-OK status", async () => {
    const badFetch: typeof fetch = async () => new Response("rate limited", { status: 429 });
    await expect(fetchGithubHistory("owner", "repo", { fetchFn: badFetch })).rejects.toThrow("429");
  });

  it("includes the Authorization header when a token is provided", async () => {
    const seen: string[] = [];
    const tokenFetch: typeof fetch = async (input, init) => {
      seen.push((init?.headers as Record<string, string>)?.["Authorization"] ?? "");
      // Return an empty list to short-circuit.
      return jsonResponse([]);
    };
    await fetchGithubHistory("owner", "repo", { token: "ghp_test", fetchFn: tokenFetch });
    expect(seen[0]).toBe("Bearer ghp_test");
  });
});

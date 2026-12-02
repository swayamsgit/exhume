import { describe, expect, it } from "vitest";
import type { Commit } from "../src/core/index.js";
import {
  answerSeance,
  askGemini,
  buildSeanceDigest,
  DEFAULT_GEMINI_MODEL,
} from "../src/mcp/gemini.js";

const commit = (
  sha: string,
  author: string,
  date: string,
  changes: Commit["changes"],
  subject = "some change",
): Commit => ({ sha, author, email: "", date, subject, changes });

const history: Commit[] = [
  commit("a1", "bob", "2017-01-01T00:00:00Z", [{ path: "hot.ts", added: 10, removed: 0 }]),
  commit("a2", "ann", "2018-03-01T00:00:00Z", [{ path: "hot.ts", added: 5, removed: 1 }]),
  commit("a3", "ann", "2025-11-01T00:00:00Z", [{ path: "cold.ts", added: 3, removed: 0 }]),
];

const geminiOk = (text: string): typeof fetch =>
  (async () =>
    new Response(
      JSON.stringify({
        candidates: [{ content: { parts: [{ text }] } }],
      }),
      { status: 200, headers: { "content-type": "application/json" } },
    )) as typeof fetch;

describe("buildSeanceDigest", () => {
  it("summarises commits, authors and cursed files from the data", () => {
    const digest = buildSeanceDigest(history, "2025-12-01T00:00:00Z");
    expect(digest).toContain("3 commits");
    expect(digest).toContain("2 authors");
    expect(digest).toContain("ann (2 commits)");
    expect(digest).toContain("bob"); // departed author
    expect(digest).toContain("hot.ts"); // cursed file
  });

  it("handles an empty history", () => {
    expect(buildSeanceDigest([], "2025-12-01T00:00:00Z")).toContain("no commits");
  });
});

describe("askGemini", () => {
  it("posts the digest and question with the key header and parses the answer", async () => {
    let seen: { url: string; key: string; body: string } | undefined;
    const fetchImpl = (async (url: unknown, init: { headers: Record<string, string>; body: string }) => {
      seen = {
        url: String(url),
        key: init.headers["x-goog-api-key"],
        body: init.body,
      };
      return new Response(
        JSON.stringify({ candidates: [{ content: { parts: [{ text: "the ghost says hi" }] } }] }),
        { status: 200 },
      );
    }) as unknown as typeof fetch;

    const res = await askGemini({
      apiKey: "test-key",
      question: "who wrote hot.ts?",
      digest: "DIGEST",
      fetchImpl,
    });
    expect(res.answer).toBe("the ghost says hi");
    expect(res.model).toBe(DEFAULT_GEMINI_MODEL);
    expect(seen!.url).toContain(`${DEFAULT_GEMINI_MODEL}:generateContent`);
    expect(seen!.key).toBe("test-key");
    expect(seen!.body).toContain("who wrote hot.ts?");
    expect(seen!.body).toContain("DIGEST");
  });

  it("throws on a non-2xx response", async () => {
    const fetchImpl = (async () => new Response("quota", { status: 429 })) as typeof fetch;
    await expect(
      askGemini({ apiKey: "k", question: "q", digest: "d", fetchImpl }),
    ).rejects.toThrow("429");
  });

  it("throws when Gemini returns no text", async () => {
    const fetchImpl = geminiOk("   ");
    await expect(
      askGemini({ apiKey: "k", question: "q", digest: "d", fetchImpl }),
    ).rejects.toThrow("no text");
  });
});

describe("answerSeance", () => {
  it("is deterministic when no key is set and never calls fetch", async () => {
    let called = false;
    const fetchImpl = (async () => {
      called = true;
      return new Response("{}", { status: 200 });
    }) as typeof fetch;

    const res = await answerSeance(history, "why does hot.ts exist?", { fetchImpl });
    expect(res.tier).toBe("deterministic");
    expect(res.intent).toBe("whyExists");
    expect(called).toBe(false);
  });

  it("uses Gemini when a key is set and the API answers", async () => {
    const res = await answerSeance(history, "who should I ask about hot.ts?", {
      apiKey: "test-key",
      fetchImpl: geminiOk("ask bob's ghost, he wrote hot.ts"),
    });
    expect(res.tier).toBe("gemini");
    expect(res.answer).toBe("ask bob's ghost, he wrote hot.ts");
    expect(res.citations.length).toBeGreaterThan(0); // deterministic citations still attached
  });

  it("falls back to deterministic with a note when Gemini fails", async () => {
    const fetchImpl = (async () => new Response("nope", { status: 500 })) as typeof fetch;
    const res = await answerSeance(history, "why does hot.ts exist?", {
      apiKey: "test-key",
      fetchImpl,
    });
    expect(res.tier).toBe("deterministic");
    expect(res.answer).toContain("hot.ts");
    expect(res.note).toContain("Gemini tier failed");
    expect(res.note).toContain("500");
  });
});

/**
 * Optional bring-your-own-Gemini-key seance tier.
 *
 * Off unless EXHUME_GEMINI_API_KEY is set in the MCP server's environment.
 * When it is set, the seance tool sends a compact, deterministic digest of the
 * repo's git history plus the user's question to Gemini and returns the
 * model's answer, grounded in that digest. Any failure (bad key, quota,
 * network) falls back to the deterministic router and says so.
 *
 * Network calls live here in src/mcp, never in src/core (see the
 * core-stays-pure agent hook).
 */
import type { Commit } from "../core/index.js";
import { chronological, findGhosts } from "../core/analysis.js";
import { curseList } from "../core/grave.js";
import { seance } from "../core/product.js";

// Verified live against the free tier on 2026-12-02: gemini-2.5-flash 404s for
// new keys and the API itself recommends the 3.5 family.
export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash";

/**
 * A compact, deterministic text digest of the repo's history. This - not the
 * raw commit list - is what Gemini sees, so answers stay grounded in the same
 * data the deterministic tools use.
 */
export function buildSeanceDigest(commits: Commit[], now?: string): string {
  const chrono = chronological(commits);
  if (!chrono.length) return "This repository has no commits.";

  const ref = now ?? chrono.at(-1)!.date;
  const authors = new Map<string, number>();
  for (const c of chrono) authors.set(c.author, (authors.get(c.author) ?? 0) + 1);
  const topAuthors = [...authors.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);
  const ghosts = findGhosts(chrono, ref);
  const cursed = curseList(commits, 10, ref);

  const lines = [
    "Repository history digest (computed from git log only):",
    `- ${chrono.length} commits, ${authors.size} authors, spanning ${chrono[0].date.slice(0, 10)} to ${chrono.at(-1)!.date.slice(0, 10)}.`,
    `- Most active authors: ${topAuthors.map(([n, c]) => `${n} (${c} commits)`).join(", ")}.`,
    ghosts.length
      ? `- Departed authors (no commit in 365+ days): ${ghosts.map((g) => `${g.name} (last commit ${g.lastCommit.slice(0, 10)})`).join(", ")}.`
      : "- No departed authors.",
    cursed.length
      ? `- Most cursed files: ${cursed.map((c) => `${c.path} (curse score ${c.score}, ${c.reason})`).join("; ")}.`
      : "- No cursed files.",
  ];
  return lines.join("\n");
}

export interface GeminiAnswer {
  model: string;
  answer: string;
}

/** One generateContent call. Throws on any non-2xx or empty response. */
export async function askGemini(opts: {
  apiKey: string;
  question: string;
  digest: string;
  model?: string;
  fetchImpl?: typeof fetch;
}): Promise<GeminiAnswer> {
  const model = opts.model ?? DEFAULT_GEMINI_MODEL;
  const doFetch = opts.fetchImpl ?? fetch;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

  const prompt = [
    "You are Exhume, a séance for a codebase. Answer the question using ONLY the",
    "repository history digest below - never invent files, authors, commits or dates.",
    "Cite the exact file paths and author names from the digest that support the answer.",
    "If the digest does not contain the answer, say so in one sentence and suggest",
    "which Exhume tool (why_exists, who_to_ask, curse_list, obituary, bus_factor)",
    "would dig deeper. Keep it under 120 words, plain and a little spooky.",
    "",
    "DIGEST:",
    opts.digest,
    "",
    "QUESTION:",
    opts.question,
  ].join("\n");

  const res = await doFetch(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-goog-api-key": opts.apiKey,
    },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.2, maxOutputTokens: 600 },
    }),
  });

  if (!res.ok) {
    const body = (await res.text()).slice(0, 200);
    throw new Error(`Gemini API ${res.status}: ${body}`);
  }

  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const answer = (data.candidates?.[0]?.content?.parts ?? [])
    .map((p) => p.text ?? "")
    .join("")
    .trim();
  if (!answer) throw new Error("Gemini returned no text.");
  return { model, answer };
}

export type SeanceTier = "gemini" | "deterministic";

export interface SeanceAnswer {
  tier: SeanceTier;
  /** Intent the deterministic router recognised (kept for display and tests). */
  intent: string;
  answer: string;
  citations: string[];
  /** Present when the Gemini tier was attempted but failed. */
  note?: string;
}

/**
 * The seance tool's brain: deterministic by default, Gemini when a key is
 * configured, deterministic with a note when Gemini fails. The deterministic
 * router always runs too, so citations come from the data either way.
 */
export async function answerSeance(
  commits: Commit[],
  question: string,
  opts: { apiKey?: string; model?: string; fetchImpl?: typeof fetch } = {},
): Promise<SeanceAnswer> {
  const det = seance(commits, question);

  if (!opts.apiKey) {
    return { tier: "deterministic", intent: det.intent, answer: det.answer, citations: det.citations };
  }

  try {
    const g = await askGemini({
      apiKey: opts.apiKey,
      model: opts.model,
      question,
      digest: buildSeanceDigest(commits),
      fetchImpl: opts.fetchImpl,
    });
    return { tier: "gemini", intent: det.intent, answer: g.answer, citations: det.citations };
  } catch (e) {
    return {
      tier: "deterministic",
      intent: det.intent,
      answer: det.answer,
      citations: det.citations,
      note: `Gemini tier failed, answered deterministically: ${e instanceof Error ? e.message : String(e)}`,
    };
  }
}

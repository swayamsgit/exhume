/**
 * Unit tests for web/src/states.ts
 *
 * Covers every classification function and the friendlyPanel HTML renderer.
 * All tests run in Node (no DOM). friendlyPanel tests verify HTML output
 * as strings without an actual DOM.
 */
import { describe, expect, it } from "vitest";
import {
  classifyError,
  invalidRepoError,
  emptyRepoError,
  noHistoryError,
  emptySearchError,
  friendlyPanel,
  type ViewerError,
} from "../web/src/states.js";

// ---------------------------------------------------------------------------
// classifyError
// ---------------------------------------------------------------------------

describe("classifyError – 404", () => {
  it("produces kind=notFound for status 404", () => {
    const e = classifyError({ status: 404, repo: "owner/repo" });
    expect(e.kind).toBe("notFound");
    expect(e.status).toBe(404);
  });

  it("headline includes the repo slug when provided", () => {
    const e = classifyError({ status: 404, repo: "my-org/my-repo" });
    expect(e.headline).toContain("my-org/my-repo");
  });

  it("generic headline when no repo provided", () => {
    const e = classifyError({ status: 404 });
    expect(e.kind).toBe("notFound");
    expect(e.headline).toBeTruthy();
  });
});

describe("classifyError – 403 / 429 rate limit", () => {
  it("produces kind=rateLimit for status 403", () => {
    const e = classifyError({ status: 403 });
    expect(e.kind).toBe("rateLimit");
  });

  it("produces kind=rateLimit for status 429", () => {
    const e = classifyError({ status: 429 });
    expect(e.kind).toBe("rateLimit");
  });

  it("includes status code on result", () => {
    const e = classifyError({ status: 429 });
    expect(e.status).toBe(429);
  });

  it("includes resetAt when provided", () => {
    const reset = Math.floor(Date.now() / 1000) + 3600;
    const e = classifyError({ status: 403, resetAt: reset });
    expect(e.resetAt).toBe(reset);
  });

  it("keeps detail generic when resetAt present (panel renders reset separately)", () => {
    // Pick a fixed epoch so the formatted HH:MM is predictable
    const fixedDate = new Date("2024-06-01T14:30:00Z");
    const resetAt = Math.floor(fixedDate.getTime() / 1000);
    const e = classifyError({ status: 403, resetAt });
    // Detail stays generic; the reset time is rendered once by friendlyPanel
    // from resetAt, not duplicated in the detail text.
    expect(e.detail).toBe("You have hit the anonymous API limit (60 requests/hour).");
  });

  it("detail does not contain reset time when no resetAt", () => {
    const e = classifyError({ status: 403 });
    expect(e.detail).not.toContain("Resets at");
  });
});

describe("classifyError – network", () => {
  it("produces kind=network for status 0", () => {
    const e = classifyError({ status: 0 });
    expect(e.kind).toBe("network");
  });

  it("produces kind=network when status is undefined", () => {
    const e = classifyError({ err: new Error("offline") });
    expect(e.kind).toBe("network");
  });

  it("includes err.message in detail when err is an Error", () => {
    const err = new Error("DNS lookup failed");
    const e = classifyError({ status: 0, err });
    expect(e.detail).toContain("DNS lookup failed");
  });

  it("falls back to generic detail for non-Error thrown values", () => {
    const e = classifyError({ status: 0, err: "some string" });
    expect(e.detail).toBeTruthy();
  });
});

describe("classifyError – unexpected HTTP status", () => {
  it("produces kind=network for 500", () => {
    const e = classifyError({ status: 500 });
    expect(e.kind).toBe("network");
    expect(e.headline).toContain("500");
  });

  it("includes status code for other 4xx", () => {
    const e = classifyError({ status: 418 });
    expect(e.status).toBe(418);
  });
});

// ---------------------------------------------------------------------------
// invalidRepoError
// ---------------------------------------------------------------------------

describe("invalidRepoError", () => {
  it("produces kind=invalid", () => {
    const e = invalidRepoError("not-valid");
    expect(e.kind).toBe("invalid");
  });

  it("headline contains the slug", () => {
    const e = invalidRepoError("bad slug");
    expect(e.headline).toContain("bad slug");
  });

  it("detail contains format example", () => {
    const e = invalidRepoError("x");
    expect(e.detail).toContain("owner/repo");
  });
});

// ---------------------------------------------------------------------------
// emptyRepoError
// ---------------------------------------------------------------------------

describe("emptyRepoError", () => {
  it("produces kind=empty", () => {
    const e = emptyRepoError("owner/repo");
    expect(e.kind).toBe("empty");
  });

  it("headline contains the repo name", () => {
    const e = emptyRepoError("owner/my-repo");
    expect(e.headline).toContain("owner/my-repo");
  });

  it("includes a detail string", () => {
    const e = emptyRepoError("x/y");
    expect(e.detail).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// noHistoryError
// ---------------------------------------------------------------------------

describe("noHistoryError", () => {
  it("produces kind=noHistory", () => {
    const e = noHistoryError("src/index.ts");
    expect(e.kind).toBe("noHistory");
  });

  it("headline contains the file path", () => {
    const e = noHistoryError("src/util/helper.ts");
    expect(e.headline).toContain("src/util/helper.ts");
  });

  it("includes a detail string", () => {
    const e = noHistoryError("any/file.ts");
    expect(e.detail).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// emptySearchError
// ---------------------------------------------------------------------------

describe("emptySearchError", () => {
  it("produces kind=emptySearch", () => {
    const e = emptySearchError("foobar");
    expect(e.kind).toBe("emptySearch");
  });

  it("headline contains the query", () => {
    const e = emptySearchError("my query");
    expect(e.headline).toContain("my query");
  });

  it("includes a detail string", () => {
    const e = emptySearchError("xyz");
    expect(e.detail).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// friendlyPanel – HTML output
// ---------------------------------------------------------------------------

describe("friendlyPanel – general structure", () => {
  it("returns a string containing state-panel", () => {
    const e: ViewerError = { kind: "empty", headline: "No commits." };
    const html = friendlyPanel(e);
    expect(html).toContain("state-panel");
  });

  it("contains the escaped headline", () => {
    const e: ViewerError = { kind: "empty", headline: "No commits found." };
    const html = friendlyPanel(e);
    expect(html).toContain("No commits found.");
  });

  it("renders detail when present", () => {
    const e: ViewerError = { kind: "empty", headline: "h", detail: "Some detail text." };
    const html = friendlyPanel(e);
    expect(html).toContain("Some detail text.");
  });

  it("omits detail element when detail is absent", () => {
    const e: ViewerError = { kind: "empty", headline: "h" };
    const html = friendlyPanel(e);
    expect(html).not.toContain("state-detail");
  });

  it("contains a state-icon element", () => {
    const e: ViewerError = { kind: "invalid", headline: "Bad." };
    const html = friendlyPanel(e);
    expect(html).toContain("state-icon");
  });
});

describe("friendlyPanel – escaping", () => {
  it("escapes < and > in headline", () => {
    const e: ViewerError = { kind: "empty", headline: "<b>oops</b>" };
    const html = friendlyPanel(e);
    expect(html).not.toContain("<b>");
    expect(html).toContain("&lt;b&gt;");
  });

  it("escapes & in headline", () => {
    const e: ViewerError = { kind: "empty", headline: "a & b" };
    const html = friendlyPanel(e);
    expect(html).toContain("a &amp; b");
  });

  it("escapes quotes in headline", () => {
    const e: ViewerError = { kind: "empty", headline: 'say "hello"' };
    const html = friendlyPanel(e);
    expect(html).toContain("&quot;");
  });

  it("escapes < in detail", () => {
    const e: ViewerError = { kind: "empty", headline: "h", detail: "<script>bad</script>" };
    const html = friendlyPanel(e);
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
  });

  it("escapes repo name in notFound headline", () => {
    const e = classifyError({ status: 404, repo: '<evil repo="xss">' });
    const html = friendlyPanel(e);
    expect(html).not.toContain("<evil");
    expect(html).toContain("&lt;evil");
  });
});

describe("friendlyPanel – action buttons", () => {
  it("renders a primary button when actionLabel provided", () => {
    const e: ViewerError = { kind: "empty", headline: "h" };
    const html = friendlyPanel(e, { actionLabel: "Go back", actionData: "go-home", actionValue: "1" });
    expect(html).toContain("Go back");
    expect(html).toContain('data-go-home="1"');
  });

  it("omits primary button when no actionLabel", () => {
    const e: ViewerError = { kind: "empty", headline: "h" };
    const html = friendlyPanel(e);
    expect(html).not.toContain("btn1");
  });

  it("renders retry button for network errors", () => {
    const e = classifyError({ status: 0, err: new Error("offline") });
    const html = friendlyPanel(e);
    expect(html).toContain("data-state-retry");
  });

  it("does not render retry button for non-network errors", () => {
    const e: ViewerError = { kind: "empty", headline: "h" };
    const html = friendlyPanel(e);
    expect(html).not.toContain("data-state-retry");
  });

  it("renders token button for rateLimit kind", () => {
    const e = classifyError({ status: 403 });
    const html = friendlyPanel(e);
    expect(html).toContain("data-state-token");
  });

  it("renders token button when showTokenAction is true", () => {
    const e: ViewerError = { kind: "network", headline: "h" };
    const html = friendlyPanel(e, { showTokenAction: true });
    expect(html).toContain("data-state-token");
  });

  it("does not render token button for non-rateLimit without showTokenAction", () => {
    const e: ViewerError = { kind: "notFound", headline: "h" };
    const html = friendlyPanel(e);
    expect(html).not.toContain("data-state-token");
  });

  it("escapes actionData and actionValue", () => {
    const e: ViewerError = { kind: "empty", headline: "h" };
    const html = friendlyPanel(e, { actionLabel: "X", actionData: 'act', actionValue: '<evil>' });
    expect(html).not.toContain("<evil>");
    expect(html).toContain("&lt;evil&gt;");
  });
});

describe("friendlyPanel – rateLimit reset time", () => {
  it("shows rate-limit reset section when kind=rateLimit and resetAt present", () => {
    const reset = Math.floor(Date.now() / 1000) + 3600;
    const e: ViewerError = { kind: "rateLimit", headline: "Rate limited.", resetAt: reset };
    const html = friendlyPanel(e);
    expect(html).toContain("state-reset");
  });

  it("omits reset section when resetAt not present", () => {
    const e: ViewerError = { kind: "rateLimit", headline: "Rate limited." };
    const html = friendlyPanel(e);
    expect(html).not.toContain("state-reset");
  });

  it("omits reset section for non-rateLimit errors even with resetAt", () => {
    const e: ViewerError = { kind: "network", headline: "h", resetAt: 9999999 };
    const html = friendlyPanel(e);
    expect(html).not.toContain("state-reset");
  });
});

// ---------------------------------------------------------------------------
// ViewerErrorKind exhaustiveness check
// ---------------------------------------------------------------------------

describe("all ViewerErrorKind values produce a panel without throwing", () => {
  const kinds = ["invalid", "notFound", "rateLimit", "network", "empty", "noHistory", "emptySearch"] as const;
  for (const kind of kinds) {
    it(`kind="${kind}" renders without error`, () => {
      const e: ViewerError = { kind, headline: `Headline for ${kind}` };
      expect(() => friendlyPanel(e)).not.toThrow();
    });
  }
});

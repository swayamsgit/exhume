/**
 * states.ts – typed error classification and friendly message panels.
 *
 * No I/O, no DOM imports at module level. All HTML is returned as strings so
 * the caller can inject it safely (the caller owns innerHTML, all user data is
 * escaped before reaching here).
 */

export type ViewerErrorKind =
  | "invalid"      // owner/repo text fails the basic regex
  | "notFound"     // HTTP 404 from GitHub API
  | "rateLimit"    // HTTP 403 or 429 from GitHub API
  | "network"      // fetch threw (offline / CORS / DNS)
  | "empty"        // repo found but zero commits returned
  | "noHistory"    // file exists but no git history (should not happen in practice)
  | "emptySearch"; // search box has no results

export interface ViewerError {
  kind: ViewerErrorKind;
  /** Human-readable headline, one sentence max. */
  headline: string;
  /** Optional detail: rate-limit reset time, missing repo name, etc. */
  detail?: string;
  /** Raw HTTP status code, when available. */
  status?: number;
  /** Unix epoch seconds of rate-limit reset, when present in x-ratelimit-reset. */
  resetAt?: number;
}

// ---------------------------------------------------------------------------
// Classification
// ---------------------------------------------------------------------------

/**
 * Classify a fetch error into a `ViewerError`.
 *
 * Pass `status` and `resetAt` when you have them from the response headers;
 * otherwise pass the raw `Error` object so we can distinguish network
 * failures from API errors.
 */
export function classifyError(opts: {
  err?: unknown;
  status?: number;
  resetAt?: number;
  repo?: string;
}): ViewerError {
  const { err, status, resetAt, repo } = opts;

  if (status === 404) {
    return {
      kind: "notFound",
      headline: repo
        ? `"${repo}" was not found on GitHub.`
        : "Repository not found.",
      detail: "Check the owner/repo spelling. Private repos require a token.",
      status,
    };
  }

  if (status === 403 || status === 429) {
    const base: ViewerError = {
      kind: "rateLimit",
      headline: "GitHub rate limit reached.",
      detail: "You have hit the anonymous API limit (60 requests/hour).",
      status,
      resetAt,
    };
    if (resetAt) {
      const resetDate = new Date(resetAt * 1000);
      const hh = resetDate.getHours().toString().padStart(2, "0");
      const mm = resetDate.getMinutes().toString().padStart(2, "0");
      base.detail = `Anonymous limit reached. Resets at ${hh}:${mm} local time.`;
    }
    return base;
  }

  // Network / offline
  if (!status || status === 0) {
    return {
      kind: "network",
      headline: "Network request failed.",
      detail:
        err instanceof Error
          ? err.message
          : "Check your connection and try again.",
    };
  }

  // Any other HTTP error
  return {
    kind: "network",
    headline: `Unexpected error (HTTP ${status}).`,
    detail:
      err instanceof Error ? err.message : String(err ?? "Unknown error"),
    status,
  };
}

/** Classify a repo slug that failed the basic format check. */
export function invalidRepoError(slug: string): ViewerError {
  return {
    kind: "invalid",
    headline: `"${slug}" is not a valid owner/repo.`,
    detail: 'Use the format "owner/repo", e.g. "request/request".',
  };
}

/** Classify a repo that loaded with zero commits. */
export function emptyRepoError(repo: string): ViewerError {
  return {
    kind: "empty",
    headline: `No commits found in "${repo}".`,
    detail: "The repository may be empty or its history may be unavailable.",
  };
}

export function noHistoryError(path: string): ViewerError {
  return {
    kind: "noHistory",
    headline: `No history found for "${path}".`,
    detail: "The file may have been renamed or added in an untracked commit.",
  };
}

export function emptySearchError(query: string): ViewerError {
  return {
    kind: "emptySearch",
    headline: `No files match "${query}".`,
    detail: "Try a shorter fragment or check the spelling.",
  };
}

// ---------------------------------------------------------------------------
// HTML rendering helpers (all user-derived strings are escaped)
// ---------------------------------------------------------------------------

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]!);
}

export interface FriendlyPanelOpts {
  /** Label for the primary action button. */
  actionLabel?: string;
  /** data-* attribute name set on the action button. */
  actionData?: string;
  /** Value of the data-* attribute. */
  actionValue?: string;
  /** Label for a secondary "Show token" action (rateLimit only). */
  showTokenAction?: boolean;
}

/**
 * Returns an HTML string for a friendly error panel.
 * The caller inserts it into a `pane` element.
 * No inline event handlers – the caller wires buttons via wirePane or its own listener.
 */
export function friendlyPanel(error: ViewerError, opts: FriendlyPanelOpts = {}): string {
  const icon = kindIcon(error.kind);
  const { actionLabel, actionData = "action", actionValue = "", showTokenAction } = opts;

  const detailHtml = error.detail
    ? `<p class="meta state-detail">${esc(error.detail)}</p>`
    : "";

  const resetHtml =
    error.kind === "rateLimit" && error.resetAt
      ? `<p class="meta state-reset">Rate limit resets at ${esc(resetTimeStr(error.resetAt))}.</p>`
      : "";

  const tokenBtn =
    showTokenAction || error.kind === "rateLimit"
      ? `<button class="btn2" data-state-token="1">Set GitHub token →</button>`
      : "";

  const primaryBtn = actionLabel
    ? `<button class="btn1" data-${esc(actionData)}="${esc(actionValue)}">${esc(actionLabel)}</button>`
    : "";

  const retryBtn =
    error.kind === "network"
      ? `<button class="btn2" data-state-retry="1">Retry</button>`
      : "";

  return `<div class="state-panel">
  <div class="state-icon">${icon}</div>
  <p class="state-headline">${esc(error.headline)}</p>
  ${detailHtml}
  ${resetHtml}
  <div class="actions">${primaryBtn}${retryBtn}${tokenBtn}</div>
</div>`;
}

function kindIcon(kind: ViewerErrorKind): string {
  switch (kind) {
    case "invalid":    return "⊘";
    case "notFound":   return "∅";
    case "rateLimit":  return "◎";
    case "network":    return "⚡";
    case "empty":      return "□";
    case "noHistory":  return "?";
    case "emptySearch": return "○";
  }
}

function resetTimeStr(epochSeconds: number): string {
  const d = new Date(epochSeconds * 1000);
  const hh = d.getHours().toString().padStart(2, "0");
  const mm = d.getMinutes().toString().padStart(2, "0");
  return `${hh}:${mm}`;
}

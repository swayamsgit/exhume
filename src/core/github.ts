import type { Commit, FileChange } from "./types.js";

export interface FetchGithubOptions {
  /** Number of commits to fetch per page (1–100, default 100). */
  perPage?: number;
  /** Maximum number of pages to fetch (default 1). */
  maxPages?: number;
  /** Personal access token – extends rate limit from 60 to 5000 req/h. */
  token?: string;
  /**
   * Fetch implementation. Must be supplied by the caller — core has no I/O.
   * Pass the global `fetch` from your MCP or browser entry point.
   */
  fetchFn: typeof fetch;
}

/** GitHub REST `GET /repos/{owner}/{repo}/commits` item shape (partial). */
interface GHCommit {
  sha: string;
  commit: {
    author: { name: string; email: string; date: string } | null;
    message: string;
  };
  files?: GHFile[];
}

/** GitHub REST `GET /repos/{owner}/{repo}/commits/{ref}` file entry. */
interface GHFile {
  filename: string;
  previous_filename?: string;
  status: "added" | "modified" | "removed" | "renamed" | "copied" | "changed" | "unchanged";
}

function ghFileToChange(f: GHFile): FileChange | null {
  switch (f.status) {
    case "added":
    case "copied":
      return { path: f.filename, kind: "A" };
    case "modified":
    case "changed":
      return { path: f.filename, kind: "M" };
    case "removed":
      return { path: f.filename, kind: "D" };
    case "renamed":
      return { path: f.filename, kind: "R", from: f.previous_filename };
    default:
      return null;
  }
}

/**
 * Fetch a partial commit history for a public GitHub repository using the
 * GitHub REST API. No git binary required. Returns a `Commit[]` with the same
 * shape as `parseGitLog` so the existing analysis and `buildReport` work on it.
 *
 * The list endpoint (`/commits`) does not include per-file changes, so for
 * each commit a second request is made to the single-commit endpoint. The two
 * are fetched concurrently within each page to stay inside rate limits while
 * minimising wall time.
 *
 * @param owner  GitHub organisation or user name.
 * @param repo   Repository name.
 * @param opts   Optional tuning and authentication.
 */
export async function fetchGithubHistory(
  owner: string,
  repo: string,
  opts: FetchGithubOptions = {},
): Promise<Commit[]> {
  const { perPage = 100, maxPages = 1, token, fetchFn } = opts;

  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const base = "https://api.github.com";

  async function getJson<T>(url: string): Promise<T> {
    const res = await fetchFn(url, { headers });
    if (!res.ok) {
      throw new Error(`GitHub API error ${res.status} for ${url}`);
    }
    return res.json() as Promise<T>;
  }

  const commits: Commit[] = [];

  for (let page = 1; page <= maxPages; page++) {
    const listUrl =
      `${base}/repos/${owner}/${repo}/commits` +
      `?per_page=${perPage}&page=${page}`;

    const items = await getJson<GHCommit[]>(listUrl);
    if (!Array.isArray(items) || items.length === 0) break;

    // Fetch each commit's file list concurrently.
    const detailed = await Promise.all(
      items.map((item) =>
        getJson<GHCommit>(`${base}/repos/${owner}/${repo}/commits/${item.sha}`),
      ),
    );

    for (const c of detailed) {
      const a = c.commit.author;
      const changes: FileChange[] = (c.files ?? [])
        .map(ghFileToChange)
        .filter((ch): ch is FileChange => ch !== null);

      // The commit message may contain body text after the first line.
      const subject = c.commit.message.split("\n")[0] ?? "";

      commits.push({
        sha: c.sha,
        author: a?.name ?? "unknown",
        email: a?.email ?? "",
        date: a?.date ?? new Date(0).toISOString(),
        subject,
        changes,
      });
    }

    // If the page was not full we have reached the end.
    if (items.length < perPage) break;
  }

  return commits;
}

/**
 * landing.ts – landing screen: Exhume mark, tagline, crypt repo grid, Raise form.
 *
 * No I/O at module level.  The host (main.ts) calls `renderLanding(app, entries, onLoad)`
 * and the landing calls `onLoad(repo)` when the user picks one.
 */

export interface LandingEntry {
  repo: string;
  file: string;
  commits: number;
  files: number;
  first: string;
  last: string;
}

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]!);
}

function year(iso: string): string { return iso.slice(0, 4); }

function card(e: LandingEntry): string {
  const span = `${year(e.first)}–${year(e.last)}`;
  const [owner, name] = e.repo.split("/");
  return `<button class="landing-card" data-repo="${esc(e.repo)}" aria-label="${esc(e.repo)}">
    <span class="lc-owner">${esc(owner)}/</span><span class="lc-name">${esc(name)}</span>
    <span class="lc-meta">${e.commits.toLocaleString()} commits &middot; ${span}</span>
  </button>`;
}

export function renderLanding(
  app: HTMLElement,
  entries: LandingEntry[],
  onLoad: (repo: string) => void,
): void {
  app.innerHTML = `
<div class="landing">
  <header class="landing-header">
    <div class="landing-mark">EXHUME</div>
    <p class="landing-tagline">Ask the dead why any file is still here.</p>
    <p class="landing-sub">Reads git history. No model, no guessing. Every answer cites a commit.</p>
  </header>

  <section class="landing-crypt">
    <h2 class="landing-section-label">The Crypt</h2>
    <div class="landing-grid">
      ${entries.map(card).join("")}
    </div>
  </section>

  <section class="landing-raise">
    <h2 class="landing-section-label">Raise any public repo</h2>
    <form class="landing-form" id="landing-summon">
      <input id="landing-repoq" class="landing-input" placeholder="owner/repo"
             autocomplete="off" spellcheck="false" aria-label="owner/repo" />
      <button type="submit" class="btn1">Raise</button>
    </form>
    <p class="landing-hint">GitHub API &middot; first 25 commits &middot; set a token for 100</p>
  </section>
</div>`;

  app.querySelectorAll<HTMLButtonElement>(".landing-card").forEach((btn) => {
    btn.addEventListener("click", () => onLoad(btn.dataset.repo!));
  });

  const form = document.getElementById("landing-summon")!;
  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const raw = (document.getElementById("landing-repoq") as HTMLInputElement).value
      .trim()
      .replace(/^https?:\/\/github\.com\//, "")
      .replace(/\.git$/, "")
      .replace(/\/$/, "");
    if (/^[\w.-]+\/[\w.-]+$/.test(raw)) onLoad(raw);
  });
}

/**
 * card.ts – enhanced Departed tab: "Obituaries | Last words" toggle,
 *           and obituary "If they leave" section from ifLeaves().
 *
 * All strings from git history are esc()-escaped before touching innerHTML.
 */
import {
  lastWordsWall,
  ifLeaves,
  type Commit,
  type LastWordsEntry,
  type IfLeavesResult,
} from "../../src/core/index.js";

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]!);
}

function year(iso: string): string { return iso.slice(0, 4); }
function day(iso: string): string { return iso.slice(0, 10); }

function pretty(days: number): string {
  if (days >= 730) return `${Math.floor(days / 365)} years`;
  if (days >= 60)  return `${Math.floor(days / 30)} months`;
  return `${days} days`;
}

// ---------------------------------------------------------------------------
// Last words wall
// ---------------------------------------------------------------------------

export function lastWordsWallHtml(entries: LastWordsEntry[]): string {
  if (!entries.length) {
    return `<p class="meta">No departed authors found.</p>`;
  }
  const rows = entries.map((e) => {
    const fileHint = e.file
      ? `<span class="lw-file">${esc(e.file)}</span>`
      : "";
    return `<div class="lw-row">
      <button class="lw-author btn" data-obit="${esc(e.author)}">
        <span class="n">${esc(e.author)}</span>
        <span class="s">silent ${esc(pretty(e.daysSilent))}</span>
      </button>
      <p class="quote lw-msg">"${esc(e.message)}"</p>
      ${fileHint ? `<p class="meta lw-file-line">last touched ${fileHint}</p>` : ""}
    </div>`;
  }).join("");
  return `<div class="lw-list">${rows}</div>`;
}

// ---------------------------------------------------------------------------
// If-leaves section for the obituary pane
// ---------------------------------------------------------------------------

export function ifLeavesHtml(result: IfLeavesResult): string {
  if (!result.summary.totalAffected) {
    return `<section><h3>If they leave</h3><p class="meta">No files would be orphaned or drop to bus factor 1.</p></section>`;
  }

  const orphanedItems = result.orphaned
    .slice(0, 10)
    .map((p) => `<div class="spirit btn" data-pick="${esc(p)}"><span class="n">${esc(p)}</span><span class="s">orphaned</span></div>`)
    .join("");

  const dropsItems = result.dropsToOne
    .slice(0, 10)
    .map((p) => `<div class="spirit btn" data-pick="${esc(p)}"><span class="n">${esc(p)}</span><span class="s">bus factor → 1</span></div>`)
    .join("");

  const orphanedSection = result.orphaned.length
    ? `<div class="ifl-group">
        <p class="ifl-label">${result.orphaned.length} file${result.orphaned.length !== 1 ? "s" : ""} orphaned (no other owner)</p>
        ${orphanedItems}
      </div>`
    : "";

  const dropsSection = result.dropsToOne.length
    ? `<div class="ifl-group">
        <p class="ifl-label">${result.dropsToOne.length} file${result.dropsToOne.length !== 1 ? "s" : ""} drop to bus factor 1</p>
        ${dropsItems}
      </div>`
    : "";

  return `<section class="ifl-section">
    <h3>If they leave</h3>
    <p class="meta">${result.summary.totalAffected} file${result.summary.totalAffected !== 1 ? "s" : ""} at risk.</p>
    ${orphanedSection}
    ${dropsSection}
  </section>`;
}

// ---------------------------------------------------------------------------
// Departed tab rendering
// ---------------------------------------------------------------------------

export type DepartedView = "obituaries" | "lastwords";

export interface DepartedTabState {
  view: DepartedView;
  obituaryAuthor: string;
}

/** Render the departed pane for the "last words" view. */
export function lastWordsTabHtml(commits: Commit[], view: DepartedView): string {
  const entries = lastWordsWall(commits, 30);
  return `
    <p class="eyebrow">The departed</p>
    ${toggleHtml(view)}
    ${lastWordsWallHtml(entries)}`;
}

/** Render the departed pane for the "obituaries" list view. */
export function obituariesListHtml(commits: Commit[], view: DepartedView, ghosts: Array<{ name: string; commits: number; lastCommit: string }>): string {
  const list = ghosts.slice(0, 40)
    .map((g) => `<div class="spirit btn gone" data-obit="${esc(g.name)}"><span class="n">${esc(g.name)}</span><span class="s">${g.commits} commits · ${year(g.lastCommit)}</span></div>`)
    .join("");
  return `
    <p class="eyebrow">The departed</p>
    ${toggleHtml(view)}
    <section style="margin-top:0"><h3>${ghosts.length} authors who never came back</h3>
      ${list || '<p class="meta">Everyone is still around.</p>'}
    </section>`;
}

function toggleHtml(active: DepartedView): string {
  return `<div class="departed-toggle">
    <button class="dep-toggle-btn${active === "obituaries" ? " active" : ""}" data-dep-view="obituaries">Obituaries</button>
    <span class="dep-toggle-sep">|</span>
    <button class="dep-toggle-btn${active === "lastwords" ? " active" : ""}" data-dep-view="lastwords">Last words</button>
  </div>`;
}

/** Render an obituary pane including the "If they leave" section. */
export function fullObituaryHtml(
  author: string,
  obitBody: string, // the existing obituaryHtml() output from main.ts (sans back-button)
  ifLeavesResult: IfLeavesResult,
): string {
  return `${obitBody}${ifLeavesHtml(ifLeavesResult)}`;
}

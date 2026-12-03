/**
 * seance.ts – Seance tab: text input, example questions, answer display.
 *
 * Uses `seance(viewCommits, question)` from core.  Pure HTML builder + wiring.
 */
import { buildFileIndex, seance, type Commit, type SeanceResult } from "../../src/core/index.js";

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]!);
}

const SUPPORTED_QUESTIONS = [
  "Why does <file> exist?",
  "Who owns / should I ask about <file>?",
  "What is most cursed or haunted?",
  "Who has left or is departed?",
  "What happens if <author> leaves?",
  "What are the last words of departed contributors?",
  "What is the bus factor for <file>?",
];

/** Build 4 example questions from real file and author names in the commits. */
export function buildExamples(commits: Commit[]): string[] {
  // Collect unique authors and a sample of file paths
  const authorSet = new Set<string>();
  const pathSet = new Set<string>();
  for (const c of commits) {
    authorSet.add(c.author);
    for (const ch of c.changes) {
      if (ch.kind !== "D") pathSet.add(ch.path);
    }
  }

  const authors = [...authorSet].slice(0, 4);
  // Only suggest paths the seance can still resolve: the file index follows
  // renames, so a renamed file's old name (TODO.md -> NOTES.md) is gone from
  // it and would fall through to UNKNOWN.
  const index = buildFileIndex(commits);
  const paths = [...index.keys()]
    .filter((p) => p.includes(".") && pathSet.has(p))
    .sort((a, b) => a.length - b.length)
    .slice(0, 6);

  const examples: string[] = [];

  if (paths[0]) examples.push(`Why does ${paths[0]} exist?`);
  if (paths[1]) examples.push(`Who owns ${paths[1]}?`);
  if (authors[0]) examples.push(`What happens if ${authors[0]} leaves?`);
  if (authors[1]) {
    examples.push(`What are the last words of ${authors[1]}?`);
  } else {
    examples.push("Who has left?");
  }
  // Pad with generic questions if needed
  while (examples.length < 4) {
    examples.push(SUPPORTED_QUESTIONS[examples.length] ?? "What is most haunted?");
  }

  return examples.slice(0, 4);
}

function citationHtml(
  citations: string[],
  onFilePick: (path: string) => void,
  onload_: (repo: string) => void,
  knownPaths: Set<string>,
): string {
  if (!citations.length) return "";
  const items = citations.map((c) => {
    // 7-char hex looks like a commit SHA
    if (/^[0-9a-f]{7,40}$/i.test(c)) {
      return `<span class="seance-sha">${esc(c.slice(0, 7))}</span>`;
    }
    // Known file path → clickable
    if (knownPaths.has(c)) {
      return `<button class="seance-file-link" data-path="${esc(c)}">${esc(c)}</button>`;
    }
    // Author name or other citation
    return `<span class="seance-author">${esc(c)}</span>`;
  });
  return `<div class="seance-citations">${items.join(" · ")}</div>`;
}

function intentLabel(intent: SeanceResult["intent"]): string {
  const map: Record<string, string> = {
    ifLeaves: "If leaves",
    lastWords: "Last words",
    whoToAsk: "Who to ask",
    whyExists: "Why exists",
    curseList: "Curse list",
    departed: "Departed",
    busFactor: "Bus factor",
    unknown: "Unknown",
  };
  return map[intent] ?? intent;
}

export interface SeancePanelOpts {
  commits: Commit[];
  /** Currently known alive file paths for clickable citations. */
  knownPaths: Set<string>;
  onFilePick: (path: string) => void;
  onLoad: (repo: string) => void;
}

/**
 * Render the full seance pane HTML.
 * `lastAnswer` is optional — when present it shows the previous answer inline.
 */
export function seancePaneHtml(
  opts: SeancePanelOpts,
  lastQuestion = "",
  lastAnswer: SeanceResult | null = null,
): string {
  const examples = buildExamples(opts.commits);

  const exampleBtns = examples
    .map((q) => `<button class="seance-example" data-q="${esc(q)}">${esc(q)}</button>`)
    .join("");

  const answerHtml = lastAnswer
    ? `<div class="seance-answer">
        <div class="seance-intent-label">${esc(intentLabel(lastAnswer.intent))}</div>
        <pre class="seance-text">${esc(lastAnswer.answer)}</pre>
        ${lastAnswer.intent === "unknown"
          ? `<ul class="seance-supported">${SUPPORTED_QUESTIONS.map((q) => `<li>${esc(q)}</li>`).join("")}</ul>`
          : ""}
      </div>`
    : "";

  const citHtml = lastAnswer
    ? citationHtml(lastAnswer.citations, opts.onFilePick, opts.onLoad, opts.knownPaths)
    : "";

  return `<p class="eyebrow">Seance</p>
<p class="verdict">Ask the history a question.</p>
<div class="seance-input-row">
  <input id="seance-q" class="seance-input" placeholder="Why does src/index.ts exist?" autocomplete="off" spellcheck="false" value="${esc(lastQuestion)}" aria-label="Question for the seance" />
  <button class="btn1" id="seance-ask">Ask</button>
</div>
<div class="seance-examples">${exampleBtns}</div>
${answerHtml}
${citHtml}
<p class="seance-provenance">Answered from git history. No AI, no network.</p>`;
}

/** Wire all interactive elements in a rendered seance pane. */
export function wireSeance(
  pane: HTMLElement,
  opts: SeancePanelOpts,
  onAnswer: (q: string, result: SeanceResult) => void,
): void {
  const ask = (q: string) => {
    if (!q.trim()) return;
    const result = seance(opts.commits, q);
    onAnswer(q, result);
  };

  const input = pane.querySelector<HTMLInputElement>("#seance-q");
  pane.querySelector("#seance-ask")?.addEventListener("click", () => {
    ask(input?.value.trim() ?? "");
  });
  input?.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter") ask(input.value.trim());
  });

  pane.querySelectorAll<HTMLButtonElement>(".seance-example").forEach((btn) => {
    btn.addEventListener("click", () => {
      const q = btn.dataset.q ?? "";
      if (input) input.value = q;
      ask(q);
    });
  });

  pane.querySelectorAll<HTMLButtonElement>(".seance-file-link").forEach((btn) => {
    btn.addEventListener("click", () => opts.onFilePick(btn.dataset.path!));
  });
}

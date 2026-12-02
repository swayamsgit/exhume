/** Share card: a 1200x630 PNG for any loaded repo, drawn on a canvas. */
import { compareRepos, type Commit } from "../../src/core/index.js";

const STOPS: Array<[number, number, number]> = [[255, 246, 200], [255, 177, 46], [226, 51, 91], [107, 26, 143], [30, 16, 70]];
function grad(t: number): string {
  const x = Math.max(0, Math.min(1, t)) * (STOPS.length - 1);
  const i = Math.min(Math.floor(x), STOPS.length - 2);
  const u = x - i;
  const c = STOPS[i].map((v, k) => Math.round(v + (STOPS[i + 1][k] - v) * u));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

export interface CardStats { repo: string; from: string; to: string; commits: number; hauntedPct: number; departed: number }

export function cardStats(repo: string, commits: Commit[]): CardStats {
  const dates = commits.map((c) => c.date).sort();
  const s = compareRepos(commits, commits).a;
  return { repo, from: (dates[0] ?? "").slice(0, 4), to: (dates[dates.length - 1] ?? "").slice(0, 4), commits: s.commits, hauntedPct: Math.round(s.hauntedShare * 100), departed: s.departed };
}

export function drawShareCard(s: CardStats): HTMLCanvasElement {
  const W = 1200, H = 630;
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const g = cv.getContext("2d")!;
  const mono = `"Share Tech Mono", "DejaVu Sans Mono", ui-monospace, monospace`;
  g.fillStyle = "#07041c"; g.fillRect(0, 0, W, H);
  g.strokeStyle = "#ffb12e"; g.lineWidth = 4;
  for (const [x, y, dx, dy] of [[40, 40, 1, 1], [W - 40, 40, -1, 1], [40, H - 40, 1, -1], [W - 40, H - 40, -1, -1]] as const) {
    g.beginPath(); g.moveTo(x + dx * 60, y); g.lineTo(x, y); g.lineTo(x, y + dy * 60); g.stroke();
  }
  g.textBaseline = "alphabetic";
  g.fillStyle = "#ffb12e"; g.font = `bold 30px ${mono}`; g.fillText("EXHUME", 90, 110);
  g.fillStyle = "#d08ab4"; g.font = `20px ${mono}`; g.fillText("ask the dead why", 260, 110);
  g.fillStyle = "#ffe9b8"; g.font = `bold ${s.repo.length < 22 ? 64 : 48}px ${mono}`; g.fillText(s.repo, 90, 235);
  g.fillStyle = "#d08ab4"; g.font = `26px ${mono}`; g.fillText(`${s.from} to ${s.to}  |  from git history`, 90, 295);
  const stats: Array<[string, string]> = [[s.commits.toLocaleString("en-US"), "commits"], [`${s.hauntedPct}%`, "files haunted"], [s.departed.toLocaleString("en-US"), "authors departed"]];
  stats.forEach(([big, label], i) => {
    g.fillStyle = "#ffb12e"; g.font = `bold 52px ${mono}`; g.fillText(big, 90 + i * 280, 400);
    g.fillStyle = "#ffe9b8"; g.font = `20px ${mono}`; g.fillText(label, 90 + i * 280, 435);
  });
  for (let x = 0; x < 600; x++) { g.fillStyle = grad(x / 600); g.fillRect(90 + x, 520, 1, 16); }
  g.fillStyle = "#d08ab4"; g.font = `18px ${mono}`;
  g.textAlign = "left"; g.fillText("alive and tended", 90, 566);
  g.textAlign = "right"; g.fillText("orphaned, long untouched", 690, 566);
  g.fillText("swayamsgit.github.io/exhume", W - 90, H - 60);
  return cv;
}

export function downloadShareCard(s: CardStats): void {
  drawShareCard(s).toBlob((b) => {
    if (!b) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(b);
    a.download = `exhume-${s.repo.replace("/", "-")}.png`;
    a.click();
  }, "image/png");
}

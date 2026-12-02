"""Generate share cards (1200x630) and per-repo preview pages. Run: npx tsx scripts/og-stats.ts && python3 scripts/og.py"""
import json, os
from PIL import Image, ImageDraw, ImageFont
W, H = 1200, 630
M = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"; MB = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"
f = lambda s, b=False: ImageFont.truetype(MB if b else M, s)
BG = (7, 4, 28); AMB = (255, 177, 46); CR = (255, 233, 184); PINK = (208, 138, 180)
STOPS = [(255, 246, 200), (255, 177, 46), (226, 51, 91), (107, 26, 143), (30, 16, 70)]
def grad(t):
    t = max(0, min(1, t)) * (len(STOPS) - 1); i = min(int(t), len(STOPS) - 2); u = t - i
    return tuple(int(STOPS[i][k] + (STOPS[i + 1][k] - STOPS[i][k]) * u) for k in range(3))
def frame(d):
    for (x, y, dx, dy) in [(40, 40, 1, 1), (W - 40, 40, -1, 1), (40, H - 40, 1, -1), (W - 40, H - 40, -1, -1)]:
        d.line([(x, y), (x + dx * 60, y)], fill=AMB, width=4); d.line([(x, y), (x, y + dy * 60)], fill=AMB, width=4)
def legend(d, y):
    x0, x1 = 90, 690
    for x in range(x0, x1): d.line([(x, y), (x, y + 16)], fill=grad((x - x0) / (x1 - x0)))
    d.text((x0, y + 30), "alive and tended", font=f(18), fill=PINK); d.text((x1, y + 30), "orphaned, long untouched", font=f(18), fill=PINK, anchor="ra")
def card(path, title, sub, stats):
    im = Image.new("RGB", (W, H), BG); d = ImageDraw.Draw(im); frame(d)
    d.text((90, 90), "EXHUME", font=f(30, True), fill=AMB); d.text((260, 98), "ask the dead why", font=f(20), fill=PINK)
    d.text((90, 190), title, font=f(64 if len(title) < 22 else 48, True), fill=CR)
    d.text((90, 280), sub, font=f(26), fill=PINK)
    x = 90
    for big, label in stats:
        d.text((x, 360), big, font=f(52, True), fill=AMB); d.text((x, 428), label, font=f(20), fill=CR); x += 280
    legend(d, 520)
    d.text((W - 90, H - 80), "swayamsgit.github.io/exhume", font=f(20), fill=PINK, anchor="ra")
    im.save(path, optimize=True)
os.makedirs("web/public/cards", exist_ok=True)
card("web/public/og.png", "Why does this file still exist?", "A Kiro MCP server and spirit board for git history", [("17", "MCP tools"), ("Free", "no AI, no server"), ("MIT", "open source")])
stats = json.load(open("/tmp/og-stats.json"))
BASE = "https://swayamsgit.github.io/exhume/"
for s in stats:
    slug = s["repo"].replace("/", "__")
    card(f"web/public/cards/{slug}.png", s["repo"], f"{s['from']} to {s['to']}  |  from git history",
         [(f"{s['commits']:,}", "commits"), (f"{round(s['hauntedShare']*100)}%", "files haunted"), (f"{s['departed']:,}", "authors departed")])
    owner, name = s["repo"].split("/")
    d = f"web/public/r/{owner}/{name}"; os.makedirs(d, exist_ok=True)
    url = f"{BASE}?repo={owner}%2F{name}"
    desc = f"{name}: {s['commits']:,} commits, {round(s['hauntedShare']*100)}% of files haunted, {s['departed']:,} authors departed. Ask the dead why."
    open(d + "/index.html", "w").write(f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><title>{s['repo']} on Exhume</title>
<meta name="description" content="{desc}"><meta property="og:type" content="website"><meta property="og:title" content="{s['repo']} on Exhume"><meta property="og:description" content="{desc}">
<meta property="og:image" content="{BASE}cards/{slug}.png"><meta property="og:url" content="{BASE}r/{s['repo']}/"><meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="{BASE}cards/{slug}.png"><meta http-equiv="refresh" content="0; url={url}"><link rel="canonical" href="{url}"></head>
<body><p>Opening <a href="{url}">{s['repo']}</a> in Exhume.</p><script>location.replace("{url}")</script></body></html>
""")
print("ok", len(stats))

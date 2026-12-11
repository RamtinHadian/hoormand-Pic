#!/usr/bin/env python3
"""Hoormand carousel engine: one fixed template for every post.
Usage: python3 render.py post.json OUT_DIR
post.json fills the template; the look never changes between posts."""
import json, sys, os, subprocess, tempfile, html, re
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
W, H = 1080, 1350
FA = str.maketrans("0123456789", "۰۱۲۳۴۵۶۷۸۹")

def fa(n): return str(n).translate(FA)

def rich(t):
    """escape text, then <g>..</g> = green accent"""
    t = html.escape(t)
    return t.replace("&lt;g&gt;", '<span class="g">').replace("&lt;/g&gt;", "</span>").replace("&lt;br&gt;", "<br>")

ICONS = {
 "bell": '<path d="M60 18c-17 0-28 13-28 30v18l-8 12h72l-8-12V48c0-17-11-30-28-30z"/><path d="M50 86a10 10 0 0 0 20 0"/>',
 "phone": '<path d="M34 20h14l6 18-9 7c5 11 13 19 24 24l7-9 18 6v14c0 5-4 9-9 9C56 89 31 64 31 29c0-5 4-9 9-9z"/>',
 "chart": '<path d="M22 96h76"/><rect x="30" y="58" width="12" height="34" rx="3"/><rect x="54" y="40" width="12" height="52" rx="3"/><rect x="78" y="24" width="12" height="68" rx="3"/>',
 "funnel": '<path d="M20 24h80L70 62v26l-20 10V62z"/>',
 "users": '<circle cx="46" cy="42" r="14"/><path d="M20 92c0-16 12-26 26-26s26 10 26 26"/><circle cx="80" cy="46" r="11"/><path d="M78 68c12 0 22 9 22 22"/>',
 "box": '<path d="M60 16l38 18v44L60 98 22 78V34z"/><path d="M22 34l38 20 38-20M60 54v44"/>',
 "doc": '<path d="M32 16h40l18 18v66H32z"/><path d="M72 16v18h18M44 56h32M44 70h32M44 84h20"/>',
 "calendar": '<rect x="20" y="26" width="80" height="70" rx="10"/><path d="M20 46h80M42 16v18M78 16v18"/><circle cx="46" cy="66" r="5"/><circle cx="74" cy="66" r="5"/>',
 "gift": '<rect x="22" y="48" width="76" height="48" rx="6"/><path d="M18 36h84v14H18zM60 36v60"/><path d="M60 36c-8-16-26-14-22-2 2 5 14 4 22 2zM60 36c8-16 26-14 22-2-2 5-14 4-22 2z"/>',
 "shield": '<path d="M60 14l36 14v26c0 24-16 40-36 48-20-8-36-24-36-48V28z"/><path d="M44 58l11 11 22-24"/>',
 "money": '<rect x="16" y="32" width="88" height="56" rx="10"/><circle cx="60" cy="60" r="14"/><path d="M28 46v28M92 46v28"/>',
 "chat": '<path d="M20 26h80v52H52L32 96V78H20z"/><path d="M38 46h44M38 60h28"/>',
 "ai": '<rect x="32" y="32" width="56" height="56" rx="12"/><path d="M48 16v16M72 16v16M48 88v16M72 88v16M16 48h16M16 72h16M88 48h16M88 72h16"/><path d="M48 72l8-24h8l8 24M52 64h16"/>',
 "target": '<circle cx="60" cy="60" r="40"/><circle cx="60" cy="60" r="24"/><circle cx="60" cy="60" r="8"/>',
 "lock": '<rect x="28" y="52" width="64" height="48" rx="10"/><path d="M40 52V40a20 20 0 0 1 40 0v12"/><circle cx="60" cy="76" r="6"/>',
 "mic": '<rect x="44" y="14" width="32" height="56" rx="16"/><path d="M30 56a30 30 0 0 0 60 0M60 86v18M44 104h32"/>',
}

def icon(name, size=300):
    p = ICONS.get(name, ICONS["target"])
    return (f'<svg class="ico" width="{size}" height="{size}" viewBox="0 0 120 120" fill="none" '
            f'stroke="url(#ig)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">'
            '<defs><linearGradient id="ig" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7ef5c0"/>'
            f'<stop offset="1" stop-color="#6aa0ff"/></linearGradient></defs>{p}</svg>')

def shot(src, crop=None):
    path = os.path.join(REPO, src)
    im = Image.open(path).convert("RGB")
    if crop: im = im.crop(tuple(crop))
    out = os.path.join(tempfile.gettempdir(), "hm_" + re.sub(r"\W", "_", src) + ("_" + "_".join(map(str, crop)) if crop else "") + ".jpg")
    im.save(out, quality=92)
    return "file://" + out

ARROW = '<svg width="58" height="26" viewBox="0 0 52 26" fill="none" stroke="#3ddc97" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M2 13H48M38 3L50 13L38 23"/></svg>'

def chrome_bits(k, n, swipe=True):
    s = f'<img class="logo" src="file://{REPO}/logo/hoormand-logo-white.png">'
    s += f'<div class="count glass">{fa(k)} / {fa(n)}</div>'
    if swipe and k < n:
        s += f'<div class="swipe glass"><span>ورق بزنید</span>{ARROW}</div>'
    return s

def build(post):
    S = post["slides"]; n = 6
    kind = "هوش مصنوعی" if post["type"] == "ai" else "قانون فروش"
    num = fa(post["number"])
    sl = []
    # 1 hook
    h = S["hook"]
    sl.append(f'''<div class="pill">{kind} · شمارهٔ {num}</div>
      <h1 class="big">{rich(h["title"])}</h1>
      <p class="sub">{rich(h["sub"])}</p>
      <div class="orb">{icon(post.get("icon","target"))}</div>''')
    # 2 rule
    r = S["rule"]
    cards = "".join(f'<div class="card glass"><div class="badge">{fa(i+1)}</div><div><b>{rich(c["h"])}</b><p>{rich(c["t"])}</p></div></div>' for i, c in enumerate(r["cards"]))
    sl.append(f'''<div class="pill">{"قانون" if post["type"] != "ai" else "آموزش"} {num}</div>
      <h1 class="mid">{rich(r["title"])}</h1>
      <div class="cards">{cards}</div>''')
    # 3 turn to hoormand
    t = S["turn"]
    sl.append(f'''<div class="pill">حالا نوبت هورمنده</div>
      <h1 class="mid">{rich(t["title"])}</h1>
      <p class="sub">{rich(t["sub"])}</p>
      <div class="shotwrap"><img class="shot" src="{shot(t["shot"], t.get("crop"))}"></div>''')
    # 4 how
    w = S["how"]
    steps = "".join(f'<div class="step glass"><div class="badge">{fa(i+1)}</div><p>{rich(x)}</p></div>' for i, x in enumerate(w["steps"]))
    sl.append(f'''<div class="pill">هورمند چطور انجامش می‌ده</div>
      <h1 class="mid">{rich(w["title"])}</h1>
      <div class="shotwrap small"><img class="shot" src="{shot(w["shot"], w.get("crop"))}"></div>
      <div class="cards">{steps}</div>''')
    # 5 result
    z = S["result"]
    pts = "".join(f'<div class="card glass"><div class="tick">✓</div><p>{rich(x)}</p></div>' for x in z["points"])
    sl.append(f'''<div class="pill">نتیجه</div>
      <h1 class="big2">{rich(z["title"])}</h1>
      <div class="cards">{pts}</div>''')
    # 6 cta
    c = S["cta"]
    sl.append(f'''<div class="pill">پست بعدی</div>
      <div class="teaser glass"><b>{rich(c["teaser"])}</b><p>فالو کن که قانون بعدی از دستت نره</p></div>
      <div class="acts">
        <div class="act glass"><svg viewBox="0 0 24 24"><path d="M6 3h12v18l-6-5-6 5z"/></svg><span>ذخیره کنید</span></div>
        <div class="act glass"><svg viewBox="0 0 24 24"><path d="M3 11l18-8-8 18-2-8z"/></svg><span>بفرستید</span></div>
        <div class="act glass"><svg viewBox="0 0 24 24"><circle cx="10" cy="8" r="4"/><path d="M3 20c0-4 3-6 7-6s7 2 7 6M19 7v6M16 10h6"/></svg><span>فالو کنید</span></div>
      </div>
      <p class="ask">{rich(c.get("line", "هر روز یه قانون تازه. فردا هم همین‌جا."))}</p>
      <div class="contact glass">
        <div class="row"><b>@hoormandcrm</b><span>hoormandapp.ir</span></div>
        <img class="mark" src="file://{HERE}/contact-mark.png">
        <div class="ext">داخلی ۵۰۰</div>
      </div>''')
    body = ""
    for k, inner in enumerate(sl, 1):
        glow = "top" if k % 2 else "bot"
        body += f'<section class="s {glow}" style="left:{(k-1)*W}px">{chrome_bits(k, n)}<div class="content">{inner}</div></section>'
    # one continuous wave across all slides
    TW = W * n
    pts1, pts2 = [], []
    import math
    for x in range(0, TW + 1, 20):
        pts1.append(f"{x},{1215 + 38*math.sin(x/260) + 14*math.sin(x/97)}")
        pts2.append(f"{x},{1245 + 30*math.sin(x/300 + 1.3)}")
    wave = f'''<svg class="wave" width="{TW}" height="{H}" viewBox="0 0 {TW} {H}">
      <defs><linearGradient id="wg" x1="0" x2="1"><stop offset="0" stop-color="#3ddc97"/><stop offset="1" stop-color="#5b8def"/></linearGradient>
      <filter id="gl" x="-5%" y="-50%" width="110%" height="200%"><feGaussianBlur stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
      <polyline points="{' '.join(pts1)}" fill="none" stroke="url(#wg)" stroke-width="6" filter="url(#gl)"/>
      <polyline points="{' '.join(pts2)}" fill="none" stroke="url(#wg)" stroke-width="2" opacity=".45"/></svg>'''
    css = open(os.path.join(HERE, "style.css"), encoding="utf-8").read().replace("{{HERE}}", HERE)
    return f'<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><style>{css}</style></head><body style="width:{TW}px;height:{H}px">{body}{wave}</body></html>', n

def main():
    post = json.load(open(sys.argv[1], encoding="utf-8")); out = os.path.abspath(sys.argv[2])
    os.makedirs(out, exist_ok=True)
    doc, n = build(post)
    hp = os.path.join(out, "_canvas.html"); open(hp, "w", encoding="utf-8").write(doc)
    png = os.path.join(out, "_canvas.png")
    subprocess.run(["google-chrome", "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars",
                    "--force-device-scale-factor=1", f"--window-size={W*n},{H+300}", "--virtual-time-budget=4000",
                    f"--screenshot={png}", "file://" + hp], check=True, capture_output=True)
    im = Image.open(png).convert("RGB").crop((0, 0, W*n, H))
    for k in range(n):
        im.crop((k*W, 0, (k+1)*W, H)).save(os.path.join(out, f"slide-{k+1:02d}.jpg"), quality=90)
    for f in ("_canvas.html", "_canvas.png"):
        try: os.remove(os.path.join(out, f))
        except OSError: pass
    print("ok", n)

if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Hoormand carousel engine: one fixed template for every post (blue brand, poster style).
Usage: python3 render.py post.json OUT_DIR
post.json only fills the template; the look never changes between posts."""
import json, sys, os, subprocess, tempfile, html, re, math
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
W, H = 1080, 1350
N = 6
FA = str.maketrans("0123456789", "۰۱۲۳۴۵۶۷۸۹")

def fa(n): return str(n).translate(FA)

def rich(t):
    """escape, then <g>..</g> = blue accent, <o>..</o> = word inside the hand-drawn oval, <br> = line break"""
    t = html.escape(t)
    for a, b in (("&lt;g&gt;", '<span class="g">'), ("&lt;/g&gt;", "</span>"),
                 ("&lt;o&gt;", '<span class="oval">'), ("&lt;/o&gt;", '<svg class="ov" viewBox="0 0 200 80" preserveAspectRatio="none"><path d="M12 44C10 18 70 6 112 8c48 2 82 14 80 34-2 24-58 34-104 32C40 72 6 62 14 40"/></svg></span>'),
                 ("&lt;br&gt;", "<br>")):
        t = t.replace(a, b)
    return t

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

def icon(name, size=250, color="#fff"):
    p = ICONS.get(name, ICONS["target"])
    return (f'<svg width="{size}" height="{size}" viewBox="0 0 120 120" fill="none" stroke="{color}" '
            f'stroke-width="6" stroke-linecap="round" stroke-linejoin="round">{p}</svg>')

def shot(src, crop=None):
    im = Image.open(os.path.join(REPO, src)).convert("RGB")
    if crop: im = im.crop(tuple(crop))
    out = os.path.join(tempfile.gettempdir(), "hm_" + re.sub(r"\W", "_", src) + ("_" + "_".join(map(str, crop)) if crop else "") + ".jpg")
    im.save(out, quality=92)
    return "file://" + out

# glossy 3D arrow (the poster-style pointer)
ARROW3D = '''<svg class="arr3d" viewBox="0 0 220 220"><defs>
<linearGradient id="a1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9cc8ff"/><stop offset=".45" stop-color="#2f7cf0"/><stop offset="1" stop-color="#0b2f74"/></linearGradient>
<linearGradient id="a2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
<path d="M30 30L190 96l-62 20 52 52-26 26-52-52-20 62z" fill="url(#a1)"/>
<path d="M30 30L190 96l-62 20-8-10 44-12L40 40z" fill="url(#a2)" opacity=".7"/></svg>'''

SWIPE = '<svg width="54" height="24" viewBox="0 0 52 26" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M2 13H48M38 3L50 13L38 23"/></svg>'

def frame(k, dark):
    logo = "hoormand-logo-white.png" if dark else "hoormand-logo.png"
    s = f'<img class="logo" src="file://{REPO}/logo/{logo}">'
    s += f'<div class="count">{fa(k)} / {fa(N)}</div>'
    if k < N:
        s += f'<div class="swipe"><span>ورق بزنید</span>{SWIPE}</div>'
    return s

def build(post):
    S = post["slides"]
    ai = post["type"] == "ai"
    kind = "آموزش هوش مصنوعی هورمند" if ai else "قانون فروش"
    num = fa(post["number"])
    slides = []  # (dark?, html)

    h = S["hook"]
    slides.append((True, f'''
      <div class="kicker">{kind} · شمارهٔ {num}</div>
      <h1 class="hero">{rich(h["title"])}</h1>
      <p class="lead">{rich(h["sub"])}</p>
      <div class="medal">{icon(post.get("icon","target"))}</div>
      {ARROW3D}'''))

    r = S["rule"]
    items = "".join(f'<li><b>{rich(c["h"])}</b><span>{rich(c["t"])}</span></li>' for c in r["cards"])
    slides.append((False, f'''
      <div class="script">{"چطور؟" if ai else "قانون"}</div>
      <h2 class="title">{rich(r["title"])}</h2>
      <div class="bluecard"><ul>{items}</ul></div>'''))

    t = S["turn"]
    slides.append((False, f'''
      <div class="script">راه‌حل</div>
      <h2 class="title">{rich(t["title"])}</h2>
      <p class="body">{rich(t["sub"])}</p>
      <div class="frame"><img src="{shot(t["shot"], t.get("crop"))}"></div>'''))

    w = S["how"]
    steps = "".join(f'<li><i>{fa(i+1)}</i><span>{rich(x)}</span></li>' for i, x in enumerate(w["steps"]))
    slides.append((False, f'''
      <div class="script">هورمند</div>
      <h2 class="title">{rich(w["title"])}</h2>
      <div class="frame small"><img src="{shot(w["shot"], w.get("crop"))}"></div>
      <div class="bluecard steps"><ul>{steps}</ul></div>'''))

    z = S["result"]
    lines = "".join(f'<div class="rline"><span class="tick">✓</span>{rich(x)}</div>' for x in z["points"])
    slides.append((False, f'''
      <div class="script">نتیجه</div>
      <h2 class="title big">{rich(z["title"])}</h2>
      <div class="rlines">{lines}</div>'''))

    c = S["cta"]
    slides.append((True, f'''
      <div class="kicker">پست بعدی</div>
      <h2 class="next">{rich(c["teaser"])}</h2>
      <div class="pillbtn">فالو کن که از دستت نره</div>
      <div class="acts"><span>ذخیره کن</span><span>بفرست برای همکارت</span></div>
      <div class="contact">
        <div class="row"><b>@hoormandcrm</b><b>hoormandapp.ir</b></div>
        <img class="mark" src="file://{HERE}/contact-mark.png">
        <div class="ext">داخلی ۵۰۰</div>
      </div>'''))

    body = ""
    for k, (dark, inner) in enumerate(slides, 1):
        cls = "s dark" if dark else "s light"
        body += f'<section class="{cls}" style="left:{(k-1)*W}px">{frame(k, dark)}<div class="content">{inner}</div></section>'

    # one filled wave band running across all slides (links them when swiping)
    TW = W * N
    top = [f"{x},{1180 + 34*math.sin(x/300) + 16*math.sin(x/110)}" for x in range(0, TW + 1, 20)]
    top2 = [f"{x},{1215 + 26*math.sin(x/260 + 1.7)}" for x in range(0, TW + 1, 20)]
    wave = f'''<svg class="wave" width="{TW}" height="{H}" viewBox="0 0 {TW} {H}">
      <defs><linearGradient id="wb" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2f7cf0"/><stop offset="1" stop-color="#0d3d86"/></linearGradient></defs>
      <polygon points="0,{H} {' '.join(top)} {TW},{H}" fill="#7fb2ff" opacity=".55"/>
      <polygon points="0,{H} {' '.join(top2)} {TW},{H}" fill="url(#wb)"/></svg>'''
    css = open(os.path.join(HERE, "style.css"), encoding="utf-8").read().replace("{{HERE}}", HERE)
    return f'<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><style>{css}</style></head><body style="width:{TW}px;height:{H}px">{body}{wave}</body></html>'

def main():
    post = json.load(open(sys.argv[1], encoding="utf-8"))
    out = os.path.abspath(sys.argv[2]); os.makedirs(out, exist_ok=True)
    hp = os.path.join(out, "_canvas.html"); open(hp, "w", encoding="utf-8").write(build(post))
    png = os.path.join(out, "_canvas.png")
    subprocess.run(["google-chrome", "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars",
                    "--force-device-scale-factor=1", f"--window-size={W*N},{H+300}", "--virtual-time-budget=4000",
                    f"--screenshot={png}", "file://" + hp], check=True, capture_output=True)
    im = Image.open(png).convert("RGB").crop((0, 0, W*N, H))
    for k in range(N):
        im.crop((k*W, 0, (k+1)*W, H)).save(os.path.join(out, f"slide-{k+1:02d}.jpg"), quality=90)
    for f in (hp, png):
        try: os.remove(f)
        except OSError: pass
    print("ok", N)

if __name__ == "__main__":
    main()

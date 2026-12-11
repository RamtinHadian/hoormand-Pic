#!/usr/bin/env python3
"""Hoormand story engine: 3 stories (1080x1920) per carousel post, same brand look as render.py.
Usage: python3 render_story.py post.json OUT_DIR   -> story-01.jpg … story-03.jpg
Reads the same post.json as the carousel; nothing extra to write.
Instagram covers about 250px at the top and bottom of a story, so content stays inside 260..1660."""
import json, sys, os, subprocess, math
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from render import rich, icon, shot, fa, HERE, REPO, ARROW3D

W, H, N = 1080, 1920, 3

EXTRA = """
.st{position:absolute;top:0;width:1080px;height:1920px;overflow:hidden}
.st.light{background:radial-gradient(1000px 900px at 85% 10%,#ffffff 0%,#eef4fd 60%,#e3edfb 100%);color:#0b1b33}
.st.light::before{content:"";position:absolute;left:-300px;top:-200px;width:900px;height:900px;border-radius:50%;
 background:radial-gradient(circle at 60% 60%,#2f7cf0,#1454a3);opacity:.10}
.st.dark{background:radial-gradient(1000px 1100px at 80% 15%,#3d8bff 0%,#1b63c6 40%,#0d3d86 100%);color:#fff}
.st.dark::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(115deg,rgba(255,255,255,.06) 0 2px,transparent 2px 70px)}
.st .logo{top:250px;left:70px;height:120px}
.st .count{top:270px;right:70px}
.st .content{top:440px;left:80px;right:80px;bottom:470px}
.st .hero{font-size:108px}
.st .lead{font-size:42px}
.st .medal{position:relative;left:auto;bottom:auto;align-self:center;margin-top:90px;width:340px;height:340px}
.st .title{font-size:84px}
.st .bluecard li b{font-size:42px}
.st .bluecard li span{font-size:37px}
.st .frame{margin-top:26px}
.st .frame img{width:860px;max-height:440px}
.st .rlines{margin-top:34px;gap:16px}
.st .rline{font-size:38px}
.go{position:absolute;left:80px;right:80px;bottom:250px;z-index:9;display:flex;align-items:center;justify-content:center;gap:18px;
 padding:30px 36px;border-radius:999px;font-size:42px;font-weight:900;background:#fff;color:#1454a3;box-shadow:0 18px 40px rgba(5,30,80,.35)}
.light .go{background:linear-gradient(160deg,#2f7cf0,#1454a3);color:#fff}
.go small{font-size:34px;font-weight:700;opacity:.85;direction:ltr}
"""

def frame(k, dark):
    logo = "hoormand-logo-white.png" if dark else "hoormand-logo.png"
    return (f'<img class="logo" src="file://{REPO}/logo/{logo}">'
            f'<div class="count">{fa(k)} / {fa(N)}</div>')

def build(post):
    S = post["slides"]
    ai = post["type"] == "ai"
    kind = "هوش مصنوعی هورمند" if ai else "قانون فروش"
    num = fa(post["number"])
    go = '<div class="go">پست کاملش توی پیجه <small>@hoormandcrm</small></div>'
    h, r, t, z = S["hook"], S["rule"], S["turn"], S["result"]
    items = "".join(f'<li><b>{rich(c["h"])}</b><span>{rich(c["t"])}</span></li>' for c in r["cards"])
    lines = "".join(f'<div class="rline"><span class="tick">✓</span>{rich(x)}</div>' for x in z["points"][:2])
    stories = [
        (True, f'''<div class="kicker">پست جدید · {kind} {num}</div>
          <h1 class="hero">{rich(h["title"])}</h1>
          <p class="lead">{rich(h["sub"])}</p>
          <div class="medal">{icon(post.get("icon","target"))}</div>''', go),
        (False, f'''<div class="script">{"چطور؟" if ai else "قانون"}</div>
          <h2 class="title">{rich(r["title"])}</h2>
          <div class="bluecard"><ul>{items}</ul></div>''', go),
        (False, f'''<div class="script">راه‌حل</div>
          <h2 class="title">{rich(t["title"])}</h2>
          <div class="frame"><img src="{shot(t["shot"], t.get("crop"))}"></div>
          <div class="rlines">{lines}</div>''', go),
    ]
    body = ""
    for k, (dark, inner, foot) in enumerate(stories, 1):
        body += f'<section class="st {"dark" if dark else "light"}" style="left:{(k-1)*W}px">{frame(k, dark)}<div class="content">{inner}</div>{foot}</section>'
    TW = W * N
    top = [f"{x},{1790 + 30*math.sin(x/300) + 14*math.sin(x/110)}" for x in range(0, TW + 1, 20)]
    top2 = [f"{x},{1822 + 24*math.sin(x/260 + 1.7)}" for x in range(0, TW + 1, 20)]
    wave = f'''<svg class="wave" width="{TW}" height="{H}" viewBox="0 0 {TW} {H}">
      <defs><linearGradient id="wb" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2f7cf0"/><stop offset="1" stop-color="#0d3d86"/></linearGradient></defs>
      <polygon points="0,{H} {' '.join(top)} {TW},{H}" fill="#7fb2ff" opacity=".55"/>
      <polygon points="0,{H} {' '.join(top2)} {TW},{H}" fill="url(#wb)"/></svg>'''
    css = open(os.path.join(HERE, "style.css"), encoding="utf-8").read().replace("{{HERE}}", HERE) + EXTRA
    return f'<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><style>{css}</style></head><body style="width:{TW}px;height:{H}px">{body}{wave}</body></html>'

def main():
    post = json.load(open(sys.argv[1], encoding="utf-8"))
    out = os.path.abspath(sys.argv[2]); os.makedirs(out, exist_ok=True)
    hp = os.path.join(out, "_story.html"); open(hp, "w", encoding="utf-8").write(build(post))
    png = os.path.join(out, "_story.png")
    subprocess.run(["google-chrome", "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars",
                    "--force-device-scale-factor=1", f"--window-size={W*N},{H+300}", "--virtual-time-budget=4000",
                    f"--screenshot={png}", "file://" + hp], check=True, capture_output=True)
    im = Image.open(png).convert("RGB").crop((0, 0, W*N, H))
    for k in range(N):
        im.crop((k*W, 0, (k+1)*W, H)).save(os.path.join(out, f"story-{k+1:02d}.jpg"), quality=90)
    for f in (hp, png):
        try: os.remove(f)
        except OSError: pass
    print("ok", N)

if __name__ == "__main__":
    main()

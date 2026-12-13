#!/usr/bin/env python3
"""Hoormand story engine: 3 stories (1080x1920) per carousel post, same «hook» look as render.py.
Usage: python3 render_story.py post.json OUT_DIR   -> story-01.jpg … story-03.jpg
Reads the same post.json as the carousel; nothing extra to write.
Instagram covers about 250px at the top and bottom of a story, so content stays inside 260..1660."""
import json, sys, os, subprocess
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from render import slides_html, theme, top, HERE, fa, PLAY, ROBOT_JS, robot

W, H, N = 1080, 1920, 3

EXTRA = """
.s{height:1920px}
.s .top{top:250px}
.s .content{top:390px;bottom:430px}
.s .hero{font-size:118px}
.s .lead{font-size:40px}
.s .title{font-size:86px}
.s .lesson p{font-size:37px}
.s .shot img{max-height:640px}
.r-story{left:10px;bottom:calc(100% - 18px);height:380px}
.go{position:absolute;left:70px;right:70px;bottom:260px;z-index:9;display:flex;align-items:center;justify-content:space-between;
 padding:22px 26px 22px 40px;border-radius:999px;background:var(--card);border:1.5px solid var(--line);box-shadow:0 24px 50px var(--shadow)}
.go b{font:900 40px V}
.go small{font:700 30px V;color:var(--mute);direction:ltr}
.go i{width:80px;height:80px;border-radius:50%;background:var(--lime);display:flex;align-items:center;justify-content:center}
"""

def build(post):
    meta, inner = slides_html(post)
    body = ""
    for k, html_ in enumerate(inner[:N], 1):
        rb = robot(post, f"story{k}", "r-story") if k > 1 else ""
        go = f'<div class="go has-robot">{rb}<b>پست کاملش توی پیجه</b><small>@hoormandcrm</small><i>{PLAY}</i></div>'
        body += (f'<section class="s" style="left:{(k-1)*W}px"><div class="dots"></div>'
                 f'<div class="glow" style="top:1500px"></div>{top("پست جدید · " + meta)}<div class="content">{html_}</div>{go}</section>')
    css = open(os.path.join(HERE, "style.css"), encoding="utf-8").read().replace("{{HERE}}", HERE) + EXTRA
    return (f'<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><style>{css}</style></head>'
            f'<body class="{theme(post)}" style="width:{W*N}px;height:{H}px">{body}{ROBOT_JS}</body></html>')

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

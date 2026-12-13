#!/usr/bin/env python3
"""Hoormand carousel engine: one fixed template for every post («hook» look of the reels covers: black or off-white + lime).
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
    """escape, then: <g>..</g> = lime accent, <o>..</o> = the big lime word, <s>..</s> = grey struck-out word,
    <b>..</b> = bold, <em>..</em> = lime marker (stamps), <br> = line break"""
    t = html.escape(t)
    for a, b in (("g", '<span class="g">'), ("/g", "</span>"), ("o", '<span class="big">'), ("/o", "</span>"),
                 ("s", '<span class="strike">'), ("/s", "</span>"), ("b", "<b>"), ("/b", "</b>"),
                 ("em", "<em>"), ("/em", "</em>"), ("br", "<br>")):
        t = t.replace(f"&lt;{a}&gt;", b)
    return t

def plain(t):
    return re.sub(r"<[^>]+>", " ", t).replace("  ", " ").strip()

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

# Hoormand robot: composed from parts (mascot/parts) so every post can use a different body pose, head tilt and face.
ROBOT_POSES = {  # (left arm, right arm) rotation in degrees around the shoulders
    "stand": (0, 0), "cheer": (-125, 125), "wave": (0, 130), "wave-left": (-130, 0), "point": (0, 90),
    "point-left": (-90, 0), "open": (-30, 30), "wide": (-90, 90), "up-out": (-60, 130), "half-up": (-40, 100)}
ROBOT_POOL = {  # what each spot may pick from, by post number, so the robot changes every day
    "cover": (["point", "up-out", "half-up", "wave", "stand"], ["surprised", "happy", "star", "determined", "thinking", "normal"], False),
    "result": (["cheer", "wide", "up-out", "open", "half-up"], ["love", "happy", "star", "wink"], True),
    "cta": (["wave", "wave-left", "open", "cheer", "point"], ["wink", "happy", "love", "normal"], True),
    "story": (["wave", "point", "cheer", "half-up", "up-out", "open"], ["happy", "wink", "star", "surprised", "love"], True)}

def _robot_spec(post, spot):
    import random
    want = (post.get("robot") or {}).get(spot) if not spot.startswith("story") else None
    rnd = random.Random(int(post.get("number", 1)) * 31 + (["cover", "result", "cta"].index(spot) if spot in ("cover", "result", "cta") else 7 + int(spot[5:] or 0)))
    poses, faces, can_flip = ROBOT_POOL["story" if spot.startswith("story") else spot]
    spec = {"pose": rnd.choice(poses), "face": rnd.choice(faces), "tilt": rnd.choice([-9, -5, 0, 5, 9]),
            "lean": rnd.choice([-3, 0, 3]), "flip": can_flip and rnd.random() < 0.4}
    if isinstance(want, dict): spec.update(want)
    elif isinstance(want, str):  # "pose-face" or "face"
        for f in sorted(json.load(open(os.path.join(REPO, "mascot", "parts", "parts.json")))["faces"], key=len, reverse=True):
            if want == f or want.endswith("-" + f):
                spec["face"] = f; rest = want[: -len(f)].rstrip("-")
                if rest in ROBOT_POSES: spec["pose"] = rest
                break
    return spec

def compose_robot(spec):
    P = os.path.join(REPO, "mascot", "parts"); meta = json.load(open(os.path.join(P, "parts.json")))
    face = spec["face"] if spec["face"] in meta["faces"] else "normal"
    la, ra = ROBOT_POSES.get(spec["pose"], (0, 0))
    key = f'{spec["pose"]}_{face}_{spec["tilt"]}_{spec["lean"]}_{int(bool(spec["flip"]))}'
    out = os.path.join(tempfile.gettempdir(), f"hm_robot2_{key}.png")
    if os.path.exists(out): return out
    k = meta["scale"]; w, h = meta["size"]; pad = int(w * 0.75)
    cv = lambda: Image.new("RGBA", (w + 2 * pad, h + pad), (0, 0, 0, 0))
    def put(name):
        c = cv(); c.alpha_composite(Image.open(os.path.join(P, name)).convert("RGBA"), (pad, pad)); return c
    piv = lambda p: (p[0] * k + pad, p[1] * k + pad)
    img = cv()
    img.alpha_composite(put("arm-left.png").rotate(la, resample=Image.BICUBIC, center=piv(meta["left_pivot"])))
    img.alpha_composite(put("arm-right.png").rotate(ra, resample=Image.BICUBIC, center=piv(meta["right_pivot"])))
    img.alpha_composite(put("body.png"))
    img.alpha_composite(put(f"head-{face}.png").rotate(spec["tilt"], resample=Image.BICUBIC, center=piv(meta["neck_pivot"])))
    if spec["lean"]: img = img.rotate(spec["lean"], resample=Image.BICUBIC, center=(img.width / 2, img.height))
    if spec["flip"]: img = img.transpose(Image.FLIP_LEFT_RIGHT)
    import numpy as np, cv2
    a = np.array(img)
    al = cv2.erode(a[..., 3], np.ones((3, 3), np.uint8))          # trim the light fringe left by the old background
    n, lab, st, _ = cv2.connectedComponentsWithStats((al > 40).astype(np.uint8), 8)
    if n > 1:
        keep = (lab == 1 + int(np.argmax(st[1:, 4]))).astype(np.uint8)
        al = (al * cv2.dilate(keep, np.ones((3, 3), np.uint8))).astype(np.uint8)
    rgb = a[..., :3].astype(np.int16)
    light = (rgb.min(axis=2) > 200) & (al < 230)                   # darken near-white edge pixels a little
    a[..., :3][light] = (rgb[light] * 0.85).astype(np.uint8)
    a[..., 3] = al
    img = Image.fromarray(a); img = img.crop(img.getbbox()); img.save(out)
    return out

def robot(post, spot, cls):
    return f'<img class="robot {cls}" src="file://{compose_robot(_robot_spec(post, spot))}">'

ROBOT_JS = """<script>
/* fit each robot into the free space on the left so it never covers text */
function fitRobots(){ document.querySelectorAll('.robot').forEach(function(rb){
  var host = rb.parentElement, sec = rb.closest('section'), hb = host.getBoundingClientRect();
  var maxH = parseFloat(getComputedStyle(rb).height), w = maxH * (rb.naturalWidth / rb.naturalHeight || 0.53), left = hb.left + 6, right = left + w;
  var low = sec.getBoundingClientRect().top + 150;
  sec.querySelectorAll('.content > *').forEach(function(el){
    if (el.contains(rb) || el === host) return;
    var rg = document.createRange(); rg.selectNodeContents(el);
    Array.prototype.forEach.call(rg.getClientRects(), function(r){
      if (r.width && r.bottom < hb.top + 5 && r.left < right && r.right > left) low = Math.max(low, el.classList.contains('hero') || el.classList.contains('title') || el.classList.contains('next') ? el.getBoundingClientRect().bottom + 30 : r.bottom);
    });
  });
  var room = rb.getBoundingClientRect().bottom - low - 45;
  if (room < (sec.getBoundingClientRect().height > 1500 ? 150 : 200)) rb.style.display = 'none'; else if (room < maxH) rb.style.height = room + 'px';
}); }
window.addEventListener('load', function(){ document.fonts.ready.then(fitRobots); });
</script>"""

ARROW3D = ""  # kept for old imports; the hook look has no 3D arrow

PLAY = '<svg width="30" height="30" viewBox="0 0 24 24"><path d="M9 5l8 7-8 7" fill="none" stroke="#111" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'

def theme(post):
    """dark (black) or light (off-white); default: sales posts light, AI posts dark, so the grid alternates"""
    return post.get("theme") or ("dark" if post["type"] == "ai" else "light")

def kind_of(post):
    return "هوش مصنوعی هورمند" if post["type"] == "ai" else "قانون فروش"

def top(meta):
    return (f'<div class="top"><div class="logo"><i><img src="file://{REPO}/video-engine/assets/logo-mark.png"></i>'
            f'<b>HOORMAND</b></div><div class="meta">{meta}</div></div>')

def evidence(post):
    """the glass card with bars on the cover: hook.card, or built from result.points"""
    S = post["slides"]
    c = S["hook"].get("card")
    if not c:
        pts = S["result"]["points"]
        c = {"title": plain(S["result"]["title"]),
             "bars": [[f"{fa(i+1)}.", i + 2, i == len(pts) - 1, p] for i, p in enumerate(pts)]}
    bars = c["bars"]; mx = max(b[1] for b in bars) or 1
    rows = "".join(
        f'<div class="row{" w" if b[2] else ""}"><div class="l">{rich(b[0])}</div>'
        f'<div class="b" style="width:{int(45 + 55 * b[1] / mx)}%">{rich(b[3]) if len(b) > 3 and b[3] else fa(b[1])}</div></div>'
        for b in bars)
    stamp = f'<div class="stamp">{rich(c["stamp"])}</div>' if c.get("stamp") else ""
    return f'<div class="card">{stamp}<h3>{rich(c["title"])}</h3>{rows}</div>'

def slides_html(post):
    S = post["slides"]
    ai = post["type"] == "ai"
    num = fa(post["number"])
    meta = f"{kind_of(post)} · شمارهٔ {num}"
    out = []

    h = S["hook"]
    kick = f'<div class="kicker"><span></span>{rich(h["kicker"])}</div>' if h.get("kicker") else ""
    out.append(f'''{kick}
      <h1 class="hero">{rich(h["title"])}</h1>
      <p class="lead">{rich(h["sub"])}</p>
      {evidence(post).replace('<div class="card">', '<div class="card has-robot">' + robot(post, "cover", "r-cover"), 1)}''')

    r = S["rule"]
    cls = ["bad", "good", "ex"]
    items = "".join(f'<div class="lesson {cls[i] if i < 3 else ""}"><b>{rich(c["h"])}</b><p>{rich(c["t"])}</p></div>'
                    for i, c in enumerate(r["cards"]))
    out.append(f'''<div class="label"><span></span>{"چطور بخونیش؟" if ai else "قانون"}</div>
      <h2 class="title">{rich(r["title"])}</h2>
      <div class="lessons">{items}</div>''')

    t = S["turn"]
    out.append(f'''<div class="label"><span></span>توی هورمند</div>
      <h2 class="title">{rich(t["title"])}</h2>
      <p class="sub">{rich(t["sub"])}</p>
      <div class="shot"><div class="stamp"><em>هورمند</em></div><img src="{shot(t["shot"], t.get("crop"))}"></div>''')

    w = S["how"]
    steps = "".join(f'<div class="step"><i>{fa(i+1)}</i><span>{rich(x)}</span></div>' for i, x in enumerate(w["steps"]))
    out.append(f'''<div class="label"><span></span>چطور کار می‌کنه</div>
      <h2 class="title">{rich(w["title"])}</h2>
      <div class="shot small"><img src="{shot(w["shot"], w.get("crop"))}"></div>
      <div class="steps">{steps}</div>''')

    z = S["result"]
    pts = "".join(f'<div class="win{" w" if i == len(z["points"])-1 else ""}"><i>✓</i><span>{rich(p)}</span></div>'
                  for i, p in enumerate(z["points"]))
    out.append(f'''<div class="label"><span></span>نتیجه</div>
      <h2 class="title big2">{rich(z["title"])}</h2>
      <div class="wins has-robot">{robot(post, "result", "r-result")}{pts}</div>''')

    c = S["cta"]
    out.append(f'''<div class="kicker"><span></span>پست بعدی…</div>
      <h2 class="next">{rich(c["teaser"])}</h2>
      <div class="pill">فالو کن که از دستت نره</div>
      <div class="acts"><span>ذخیره کن</span><span>بفرست برای همکارت</span></div>
      <div class="contact has-robot">{robot(post, "cta", "r-cta")}
        <div class="rw"><b>@hoormandcrm</b><b>hoormandapp.ir</b></div>
        <img class="mark" src="file://{HERE}/contact-mark.png">
        <div class="ext">داخلی ۵۰۰</div>
      </div>''')
    return meta, out

def build(post):
    meta, inner = slides_html(post)
    body = ""
    for k, html_ in enumerate(inner, 1):
        glow_y = 1080 if k in (1, 5) else 1150
        foot = ('<div class="foot">'
                + (f'<div class="nx"><i>{PLAY}</i>ورق بزن</div>' if k < N else f'<div class="count">{fa(k)} / {fa(N)}</div>')
                + '<div class="ig">@hoormandcrm</div></div>')
        body += (f'<section class="s" style="left:{(k-1)*W}px"><div class="dots"></div>'
                 f'<div class="glow" style="top:{glow_y}px"></div>{top(meta)}<div class="content">{html_}</div>{foot}</section>')
    css = open(os.path.join(HERE, "style.css"), encoding="utf-8").read().replace("{{HERE}}", HERE)
    return (f'<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><style>{css}</style></head>'
            f'<body class="{theme(post)}" style="width:{W*N}px;height:{H}px">{body}{ROBOT_JS}</body></html>')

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

#!/usr/bin/env python3
"""Reels cover in the «hook» style WITH Hoormand's robot (Ramtin's rule: the robot goes everywhere).
Usage: python3 cover_robot.py scripts/<name>.json [OUT.jpg]
Reads the script's "cover" block (style hook) plus an optional "robot": {"pose","face","tilt","lean","flip"}.
The robot stands on the evidence card at the left and shrinks so it never covers text."""
import json, sys, os, subprocess, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "carousel-engine"))
from render import compose_robot, ROBOT_JS
from PIL import Image

def main():
    sp = sys.argv[1]; script = json.load(open(sp, encoding="utf-8")); c = dict(script["cover"])
    name = os.path.splitext(os.path.basename(sp))[0]
    out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, "..", "clips", name + "-cover.jpg")
    spec = {"pose": "point", "face": "happy", "tilt": 5, "lean": 0, "flip": False}
    spec.update(c.pop("robot", {}) or {})
    rb = compose_robot(spec)
    html = open(os.path.join(HERE, "cover-hook.html"), encoding="utf-8").read()
    left = c.pop("cardLeft", 300); c.pop("robotH", None); stamp_left = c.pop("stampLeft", left + 30)
    extra = f"""<style>.card{{left:{left}px;padding-top:70px;padding-bottom:36px}} .card .row{{margin:15px 0}} .card h3{{margin-bottom:22px}} .stamp{{left:{stamp_left}px;top:1046px}} .cta{{top:1600px}}
#rb{{position:absolute;left:24px;z-index:6;filter:drop-shadow(0 22px 26px rgba(0,0,0,.35))}}</style>
<script>buildCover({json.dumps(c, ensure_ascii=False)});
window.addEventListener('load', function(){{ document.fonts.ready.then(function(){{
  var card = document.querySelector('.card').getBoundingClientRect(), rb = document.getElementById('rb');
  var maxW = {left} - 40, h = card.height + 120, w = h * rb.naturalWidth / rb.naturalHeight;
  if (w > maxW) {{ w = maxW; h = w * rb.naturalHeight / rb.naturalWidth; }}
  rb.style.width = w + 'px'; rb.style.top = (card.bottom - h) + 'px';
}}); }});
</script><img id="rb" src="file://{rb}">"""
    doc = html.replace("</body>", extra + "</body>")
    tmp = os.path.join(HERE, "_cover_robot.html"); open(tmp, "w", encoding="utf-8").write(doc)
    png = os.path.join(tempfile.gettempdir(), "_cover_robot.png")
    subprocess.run(["google-chrome", "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars",
                    "--force-device-scale-factor=1", "--window-size=1080,2220", "--virtual-time-budget=5000",
                    f"--screenshot={png}", "file://" + tmp], check=True, capture_output=True)
    Image.open(png).convert("RGB").crop((0, 0, 1080, 1920)).save(out, quality=93)
    os.remove(tmp); print("cover ->", out)

if __name__ == "__main__":
    main()

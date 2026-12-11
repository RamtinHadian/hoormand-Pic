// "Atlas" scenes: a chaptered, diagram-style tour of every Hoormand feature (after the
// "How to write a project plan" infographic Ramtin shared). Made for Instagram stories 9:16,
// with no captions so Ramtin can record his own voice-over on top.
// Scene types: intro, atlas (tree map of all sections), section (divider), chapter, recap, outro.
// Everything important sits inside y 250–1690 (Instagram story safe area).
(() => {
const css = `
.at-bg{position:absolute;inset:0}
.at-dots{position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.16) 2px,transparent 2.5px);background-size:44px 44px}
.at-orb{position:absolute;border-radius:50%;filter:blur(2px)}
.at-kick{position:absolute;left:0;right:0;text-align:center;font:800 44px V;color:var(--muted)}
.at-h1{position:absolute;left:30px;right:30px;text-align:center;font:900 150px/1.1 V;color:var(--navy);letter-spacing:-2px}
.at-h1 .mk{position:relative;display:inline-block;z-index:0}
.at-h1 .mk i{position:absolute;left:-14px;right:-14px;bottom:14px;height:44px;background:var(--yellow);z-index:-1;border-radius:10px;transform-origin:right}
.at-nast{position:absolute;left:0;right:0;text-align:center;font:700 96px/1.9 'N',serif;color:var(--blue)}
.at-stats{position:absolute;left:60px;right:60px;display:flex;justify-content:center;gap:22px}
.at-stat{background:#fff;border-radius:30px;padding:22px 34px;text-align:center;box-shadow:0 18px 40px rgba(5,25,70,.3);min-width:270px}
.at-stat b{display:block;font:900 92px/1 V;color:var(--blue)}
.at-stat span{font:800 36px V;color:var(--navy2)}

.at-title{position:absolute;left:0;right:0;text-align:center;font:900 76px V;color:var(--navy)}
.at-title em{font-style:normal;color:var(--blue)}
.at-logo{position:absolute;left:50%;width:330px;margin-left:-165px;height:180px;border-radius:36px;background:#fff;display:flex;align-items:center;justify-content:center;
  box-shadow:0 20px 50px rgba(10,40,100,.28)}
.at-logo img{height:150px;width:auto}
.at-node{position:absolute;width:470px;height:296px;border-radius:30px;background:#fff;overflow:hidden;box-shadow:0 22px 50px rgba(5,25,70,.32)}
.at-node .hd{height:86px;display:flex;align-items:center;gap:14px;padding:0 20px;color:#fff;font:900 31px V;white-space:nowrap}
.at-node .hd .n{width:62px;height:62px;border-radius:18px;background:rgba(255,255,255,.25);display:flex;align-items:center;justify-content:center;font:900 40px V;flex:none}
.at-node .bd{padding:14px 16px;display:flex;flex-wrap:wrap;gap:8px}
.at-node .bd span{font:700 20px V;color:var(--navy2);background:#f0f4fb;border-radius:999px;padding:4px 12px;white-space:nowrap}
.at-svg{position:absolute;left:0;top:0;width:1080px;height:1920px;overflow:visible}

.sx-big{position:absolute;left:0;right:0;text-align:center;font:900 330px/1 V;color:#fff;text-shadow:0 30px 80px rgba(0,0,0,.35)}
.sx-lbl{position:absolute;left:0;right:0;text-align:center;font:800 56px V;color:rgba(255,255,255,.85)}
.sx-ttl{position:absolute;left:30px;right:30px;text-align:center;font:900 84px/1.25 V;color:#fff}
.sx-rays{position:absolute;left:540px;top:0;width:0;height:0}
.sx-rays i{position:absolute;left:-6px;top:-480px;width:12px;height:480px;border-radius:6px;background:linear-gradient(0deg,rgba(255,255,255,.45),transparent);transform-origin:6px 480px}
.sx-grid{position:absolute;left:60px;right:60px;display:flex;flex-wrap:wrap;justify-content:center;gap:24px}
.sx-th{width:300px;border-radius:22px;background:#fff;overflow:hidden;box-shadow:0 20px 44px rgba(0,0,0,.3)}
.sx-th .im{height:170px;background-size:cover;background-position:center top}
.sx-th div.t{font:800 23px/1.3 V;color:var(--navy);padding:10px 12px;display:flex;gap:9px;align-items:center;height:64px}
.sx-th div.t b{flex:none;min-width:40px;height:40px;border-radius:12px;color:#fff;display:flex;align-items:center;justify-content:center;font:900 26px V}

.ch-pill{position:absolute;left:0;right:0;display:flex;justify-content:center}
.ch-pill>div{display:flex;align-items:center;gap:14px;border-radius:999px;padding:10px 30px;font:800 32px V;color:#fff}
.ch-prog{position:absolute;left:190px;width:700px;height:10px;border-radius:5px;background:#d6e1f3;overflow:hidden}
.ch-prog i{position:absolute;right:0;top:0;bottom:0;border-radius:5px}
.ch-cnt{position:absolute;left:190px;width:700px;text-align:center;font:700 26px V;color:var(--muted)}
.ch-badge{position:absolute;right:56px;width:150px;height:150px;border-radius:40px;display:flex;align-items:center;justify-content:center;color:#fff;
  font:900 96px V;box-shadow:0 18px 40px rgba(5,25,70,.3)}
.ch-ttl{position:absolute;right:236px;left:190px;font:900 68px/1.15 V;color:var(--navy)}
.ch-sub{position:absolute;right:238px;left:190px;font:700 33px/1.4 V;color:var(--muted)}
.ch-ico{position:absolute;left:52px;width:120px;height:120px;border-radius:50%;display:flex;align-items:center;justify-content:center}
.ch-ico svg{width:62px;height:62px;stroke:#fff;stroke-width:2;fill:none;stroke-linecap:round;stroke-linejoin:round}
.ch-ring{position:absolute;inset:-12px;border-radius:50%;border:4px dashed}
.ch-card{position:absolute;width:458px;height:104px;border-radius:26px;background:#fff;display:flex;align-items:center;gap:16px;padding:0 22px;
  box-shadow:0 12px 30px rgba(20,50,110,.16)}
.ch-card .ck{width:52px;height:52px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;color:#fff;font:900 30px V}
.ch-card .tx{font:800 34px/1.2 V;color:var(--navy)}
.ch-card .tx.s{font-size:29px}
.ch-card .ix{position:absolute;top:-14px;left:18px;font:900 22px V;color:#fff;border-radius:999px;padding:2px 12px}
.ch-shot{position:absolute;left:140px;width:800px;border-radius:26px;background:#fff;overflow:hidden;box-shadow:0 30px 70px rgba(5,25,70,.45);border:5px solid #fff}
.ch-shot .bar{height:40px;background:#eef2f9;display:flex;align-items:center;gap:9px;padding:0 18px;direction:ltr}
.ch-shot .bar i{width:13px;height:13px;border-radius:50%;display:block}
.ch-shot .bar span{margin-left:14px;flex:1;height:24px;border-radius:12px;background:#fff;font:600 16px V;color:#7d8bab;display:flex;align-items:center;padding:0 12px}
.ch-shot .vp{position:relative;width:790px;height:494px;overflow:hidden}
.ch-shot .vp img{position:absolute;left:0;top:0;width:790px;height:494px;transform-origin:0 0}
.ch-tag{position:absolute;right:160px;background:var(--yellow);color:var(--navy);font:900 32px V;border-radius:999px;padding:6px 26px;box-shadow:0 10px 24px rgba(0,0,0,.25)}

.rc-grid{position:absolute;left:40px;right:40px;display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
.rc-t{height:196px;border-radius:26px;background:#fff;padding:16px 18px;display:flex;flex-direction:column;justify-content:space-between;box-shadow:0 14px 30px rgba(5,25,70,.28);position:relative;overflow:hidden}
.rc-t .top{display:flex;justify-content:space-between;align-items:center}
.rc-t .n{width:54px;height:54px;border-radius:16px;color:#fff;font:900 32px V;display:flex;align-items:center;justify-content:center}
.rc-t svg{width:46px;height:46px;stroke-width:2;fill:none;stroke-linecap:round;stroke-linejoin:round}
.rc-t .nm{font:800 31px/1.25 V;color:var(--navy)}
.rc-t .bar{position:absolute;left:0;right:0;bottom:0;height:8px}
`;
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css + `@font-face{font-family:N;src:url(fonts/NotoNastaliq-700.woff2);font-weight:700}` }));

Object.assign(ICONS, {
  star: '<path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  kanban: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 7v7M12 7v4M16 7v10"/>',
  server: '<rect x="2" y="3" width="20" height="8" rx="2"/><rect x="2" y="13" width="20" height="8" rx="2"/><path d="M6 7h.01M6 17h.01"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
  id: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="11" r="2.5"/><path d="M5.5 17a3.5 3.5 0 0 1 7 0M15 10h3M15 14h3"/>'
});

const SFX = () => (window.SFX = window.SFX || []);
const fx = (t, type, g = 1) => SFX().push({ t, type, g });
const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
const NS = 'http://www.w3.org/2000/svg';
const ICO = (n, color, sw = 2) => `<svg viewBox="0 0 24 24" style="stroke:${color};stroke-width:${sw};fill:none;stroke-linecap:round;stroke-linejoin:round">${ICONS[n] || ICONS.sparkle}</svg>`;
// a line that draws on, with a glow and a bright head
function drawLine(sv, d, color, a, dur, w = 6) {
  const g = document.createElementNS(NS, 'g'); sv.appendChild(g);
  const mk = (sw, c, o, blur) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('fill', 'none'); p.setAttribute('stroke', c);
    p.setAttribute('stroke-width', sw); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('opacity', o); if (blur) p.setAttribute('filter', 'url(#atglow)'); g.appendChild(p); return p; };
  const glow = mk(w * 2.6, color, .35, true), base = mk(w, color, 1);
  const head = document.createElementNS(NS, 'circle'); head.setAttribute('r', w * 2.2); head.setAttribute('fill', '#fff'); head.setAttribute('filter', 'url(#atglow)'); g.appendChild(head);
  const len = base.getTotalLength();
  hook(t => {
    const u = EASE.io(clamp((t - a) / dur, 0, 1));
    for (const p of [glow, base]) { p.setAttribute('stroke-dasharray', len); p.setAttribute('stroke-dashoffset', len * (1 - u)); }
    const hp = base.getPointAtLength(len * u); head.setAttribute('cx', hp.x); head.setAttribute('cy', hp.y);
    head.style.opacity = t < a ? 0 : u < 1 ? .95 : clamp(1 - (t - a - dur) / .25, 0, 1);
  });
}
function svgLayer(root) {
  const sv = document.createElementNS(NS, 'svg'); sv.setAttribute('class', 'at-svg'); sv.setAttribute('viewBox', '0 0 1080 1920');
  sv.innerHTML = '<defs><filter id="atglow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter></defs>';
  root.appendChild(sv); return sv;
}
// soft floating orbs in the blue area: keeps every frame moving
function orbs(root, t0, colors, n = 7, top = 1100) {
  for (let i = 0; i < n; i++) {
    const r = 40 + (i * 37) % 90, x = (i * 173) % 1000, y = top + (i * 211) % 760;
    const o = h(`<div class="at-orb" style="width:${r * 2}px;height:${r * 2}px;left:${x}px;top:${y}px;background:${colors[i % colors.length]};opacity:.18"></div>`);
    root.appendChild(o);
    hook(t => { o.style.transform = `translate(${Math.sin((t - t0) * .5 + i) * 30}px,${Math.cos((t - t0) * .4 + i * 2) * 26}px)`; });
  }
}
function blurRise(el, t, d = .55, dy = 40) { anim(el, [{ t, o: 0, y: dy, b: 14 }, { t: t + d, o: 1, y: 0, b: 0, e: 'out' }]); }
const SECTIONS = () => DATA.atlas.sections;

// ---------------- intro ----------------
B.intro = (sc, root, t0, t1) => {
  const kick = h(`<div class="at-kick" style="top:300px">${sc.kicker || ''}</div>`); root.appendChild(kick); blurRise(kick, t0 + .1);
  const h1 = h(`<div class="at-h1" style="top:380px">${sc.line1}<br><span class="mk"><i></i>${sc.line2}</span></div>`); root.appendChild(h1);
  anim(h1, [{ t: t0 + .2, o: 0, s: .75, b: 16 }, { t: t0 + .75, o: 1, s: 1, b: 0, e: 'back' }, { t: t1, s: 1.04, e: 'lin' }]);
  fx(t0 + .2, 'whip', .8); fx(t0 + .7, 'impact', .7);
  const mk = h1.querySelector('.mk i'); hook(t => { mk.style.transform = `scaleX(${EASE.out(clamp((t - t0 - .9) / .45, 0, 1))})`; });
  fx(t0 + .9, 'swish', .5);
  const n = h(`<div class="at-nast" style="top:700px">${sc.nastaliq || ''}</div>`); root.appendChild(n); blurRise(n, t0 + 1.2, .7);
  fx(t0 + 1.2, 'shimmer', .5);
  const st = h(`<div class="at-stats" style="top:1240px"></div>`); root.appendChild(st);
  (sc.stats || []).forEach((s, i) => {
    const el = h(`<div class="at-stat"><b>۰</b><span>${s.label}</span></div>`); st.appendChild(el);
    const at = t0 + 1.6 + i * .3; pop(el, at, .4); fx(at, 'pop', .6);
    const b = el.querySelector('b'); hook(t => { b.textContent = fa(Math.round(s.value * EASE.out(clamp((t - at) / .9, 0, 1)))); });
    fx(at + .9, 'tick', .5);
  });
  orbs(root, t0, ['#fff', '#ffd23f'], 6, 1150);
};

// ---------------- atlas: the tree map ----------------
B.atlas = (sc, root, t0, t1) => {
  const ttl = h(`<div class="at-title" style="top:270px">${richSub(sc.title)}</div>`); root.appendChild(ttl); blurRise(ttl, t0);
  const logo = h(`<div class="at-logo" style="top:380px"><img src="${DATA.logoColor}"></div>`); root.appendChild(logo);
  pop(logo, t0 + .3, .45); fx(t0 + .3, 'hit', .7);
  const sv = svgLayer(root);
  const secs = SECTIONS(), cols = [800, 280], rows = [660, 975, 1290];
  // trunk then bus then drops
  drawLine(sv, 'M540 560 L540 625', '#2f7fe0', t0 + .7, .25);
  drawLine(sv, 'M540 625 L800 625 L800 680', '#2f7fe0', t0 + .95, .4);
  drawLine(sv, 'M540 625 L280 625 L280 680', '#2f7fe0', t0 + .95, .4);
  fx(t0 + .7, 'swish', .5);
  secs.forEach((s, i) => {
    const cx = cols[i % 2], y = rows[Math.floor(i / 2)], at = t0 + 1.3 + i * .55;
    if (i >= 2) drawLine(sv, `M${cx} ${rows[Math.floor(i / 2) - 1] + 296} L${cx} ${y}`, s.color, at - .3, .3, 5);
    const node = h(`<div class="at-node" style="left:${cx - 235}px;top:${y}px"><div class="hd" style="background:${s.color}"><div class="n">${fa(i + 1)}</div><div>${s.title}</div></div><div class="bd"></div></div>`);
    root.appendChild(node);
    anim(node, [{ t: at, o: 0, y: 50, s: .88, b: 10 }, { t: at + .45, o: 1, y: 0, s: 1, b: 0, e: 'back' }]); fx(at, 'pop', .7);
    const bd = node.querySelector('.bd');
    s.chapters.forEach((c, k) => { const sp = h(`<span>${c}</span>`); bd.appendChild(sp); anim(sp, [{ t: at + .3 + k * .08, o: 0, x: -20 }, { t: at + .55 + k * .08, o: 1, x: 0 }]); });
    fx(at + .35, 'tick', .4);
  });
  hook(t => { root.style.transform = `scale(${1 + (t - t0) * .004})`; });
};

// ---------------- section divider ----------------
B.section = (sc, root, t0, t1) => {
  const s = SECTIONS()[sc.section - 1];
  const bg = h(`<div class="at-bg" style="background:radial-gradient(110% 70% at 50% 30%,${s.color} 0%,${s.dark || '#0f1f3d'} 85%)"></div>`); root.appendChild(bg);
  root.appendChild(h(`<div class="at-dots"></div>`));
  const rays = h(`<div class="sx-rays" style="top:560px"></div>`); root.appendChild(rays);
  for (let i = 0; i < 18; i++) rays.appendChild(h(`<i style="transform:rotate(${i * 20}deg)"></i>`));
  hook(t => { const u = EASE.out(clamp((t - t0 - .35) / .5, 0, 1)); rays.style.opacity = u * .9; rays.style.transform = `rotate(${(t - t0) * 14}deg) scale(${.4 + u * .7})`; });
  const lbl = h(`<div class="sx-lbl" style="top:290px">فصل</div>`); root.appendChild(lbl); blurRise(lbl, t0 + .1);
  const big = h(`<div class="sx-big" style="top:390px">${fa(sc.section)}</div>`); root.appendChild(big);
  anim(big, [{ t: t0 + .25, o: 0, s: 2.4, b: 18 }, { t: t0 + .55, o: 1, s: 1, b: 0, e: 'out' }, { t: t0 + .65, s: 1.06 }, { t: t0 + .8, s: 1 }, { t: t1, s: 1.05, e: 'lin' }]);
  fx(t0 - .6, 'riser', .5); fx(t0 + .52, 'impact', .9);
  const ttl = h(`<div class="sx-ttl" style="top:780px">${s.title}</div>`); root.appendChild(ttl); blurRise(ttl, t0 + .7);
  fx(t0 + .7, 'whoosh', .5);
  const grid = h(`<div class="sx-grid" style="top:${s.chapters.length > 4 ? 1010 : 1080}px"></div>`); root.appendChild(grid);
  (sc.thumbs || []).forEach((th, i) => {
    const el = h(`<div class="sx-th"><div class="im" style="background-image:url('${DATA.imgRoot + th.file}')"></div><div class="t"><b style="background:${s.color}">${fa(th.n)}</b>${th.title}</div></div>`);
    grid.appendChild(el); const at = t0 + 1.0 + i * .14;
    anim(el, [{ t: at, o: 0, y: 90, r: (i % 2 ? 4 : -4), s: .85 }, { t: at + .45, o: 1, y: 0, r: 0, s: 1, e: 'back' }]); fx(at, 'pop', .45);
  });
};

// ---------------- chapter ----------------
B.chapter = (sc, root, t0, t1) => {
  const s = SECTIONS()[sc.section - 1], col = s.color, total = DATA.atlas.chapterCount;
  orbs(root, t0, [col, '#ffffff'], 6, 1120);
  // section pill + progress
  const pill = h(`<div class="ch-pill" style="top:262px"><div style="background:${col}">فصل ${fa(sc.section)} · ${s.title}</div></div>`); root.appendChild(pill); enter(pill, t0, .4, -30);
  const prog = h(`<div class="ch-prog" style="top:346px"><i style="background:${col}"></i></div>`); root.appendChild(prog);
  const bar = prog.querySelector('i');
  hook(t => { const u = EASE.out(clamp((t - t0 - .2) / .7, 0, 1)); bar.style.width = ((sc.n - 1 + u) / total * 100) + '%'; });
  const cnt = h(`<div class="ch-cnt" style="top:362px">سرفصل ${fa(sc.n)} از ${fa(total)}</div>`); root.appendChild(cnt); enter(cnt, t0 + .2, .4, 10);
  // header
  const badge = h(`<div class="ch-badge" style="top:420px;background:linear-gradient(140deg,${col},${s.dark || '#0f1f3d'})">${fa(sc.n)}</div>`); root.appendChild(badge);
  anim(badge, [{ t: t0 + .1, o: 0, s: 1.9, r: -12, b: 12 }, { t: t0 + .42, o: 1, s: 1, r: 0, b: 0, e: 'out' }, { t: t0 + .5, s: 1.08 }, { t: t0 + .62, s: 1 }]);
  fx(t0 + .4, 'hit', .9);
  const ttl = h(`<div class="ch-ttl" style="top:${sc.sub ? 418 : 450}px;${sc.title.length > 15 ? 'font-size:56px;padding-top:8px' : ''}">${sc.title}</div>`); root.appendChild(ttl);
  anim(ttl, [{ t: t0 + .3, o: 0, x: 80, b: 12 }, { t: t0 + .8, o: 1, x: 0, b: 0, e: 'out' }]); fx(t0 + .3, 'whip', .6);
  if (sc.sub) { const sub = h(`<div class="ch-sub" style="top:${sc.title.length > 16 ? 520 : 508}px">${sc.sub}</div>`); root.appendChild(sub); blurRise(sub, t0 + .55, .5, 20); }
  const ico = h(`<div class="ch-ico" style="top:435px;background:${col}"><i class="ch-ring" style="border-color:${col}"></i>${ICO(sc.icon, '#fff')}</div>`); root.appendChild(ico);
  pop(ico, t0 + .45, .45);
  const ring = ico.querySelector('.ch-ring'); hook(t => { ring.style.transform = `rotate(${(t - t0) * 40}deg)`; ico.style.translate = `0 ${Math.sin((t - t0) * 2) * 5}px`; });
  // diagram: spine + alternating cards
  const items = sc.items, n = items.length, top = 592, step = Math.min(112, 420 / Math.max(1, n - 1)), spineEnd = top + step * (n - 1) + 52;
  const sv = svgLayer(root);
  drawLine(sv, `M540 ${top - 30} L540 ${spineEnd}`, col, t0 + .7, .7, 5); fx(t0 + .7, 'swish', .45);
  const gap = (t1 - t0 - 2.8) / n;
  items.forEach((txt, i) => {
    const right = i % 2 === 0, y = top + i * step, at = t0 + 1.0 + i * gap, cy = y + 52;
    const x = right ? 578 : 44;
    const dot = document.createElementNS(NS, 'circle'); dot.setAttribute('cx', 540); dot.setAttribute('cy', cy); dot.setAttribute('r', 13); dot.setAttribute('fill', '#fff');
    dot.setAttribute('stroke', col); dot.setAttribute('stroke-width', 6); sv.appendChild(dot);
    hook(t => { const u = EASE.back(clamp((t - at) / .3, 0, 1)); dot.setAttribute('r', 13 * u); dot.style.opacity = u > 0 ? 1 : 0; });
    drawLine(sv, right ? `M550 ${cy} L${x} ${cy}` : `M530 ${cy} L${x + 458} ${cy}`, col, at + .08, .22, 4);
    const card = h(`<div class="ch-card" style="left:${x}px;top:${y}px;border-${right ? 'right' : 'left'}:8px solid ${col}">
      <div class="ck" style="background:${col}">✓</div><div class="tx ${txt.length > 19 ? 's' : ''}">${txt}</div></div>`);
    root.appendChild(card);
    anim(card, [{ t: at + .18, o: 0, x: right ? -70 : 70, s: .9, b: 10 }, { t: at + .58, o: 1, x: 0, s: 1, b: 0, e: 'back' }]);
    const ck = card.querySelector('.ck'); pop(ck, at + .55, .3);
    fx(at, 'pop', .55); fx(at + .2, 'swish', .3); fx(at + .58, 'tick', .55);
    // a soft highlight pulse while this item is "being talked about"
    hook(t => { const on = t >= at + .5 && t < at + gap + .4; card.style.boxShadow = on ? `0 14px 34px rgba(20,50,110,.2),0 0 0 4px ${col}55` : ''; });
  });
  // real app screen(s): slow pan from the whole screen to the focus point
  const shot = h(`<div class="ch-shot" style="top:1150px"><div class="bar"><i style="background:#ff5f57"></i><i style="background:#febc2e"></i><i style="background:#28c840"></i><span>hoormandapp.ir</span></div><div class="vp"></div></div>`);
  root.appendChild(shot);
  anim(shot, [{ t: t0 + .35, o: 0, y: 160, s: .9, r: -2 }, { t: t0 + 1.0, o: 1, y: 0, s: 1, r: 0, e: 'out' }]); fx(t0 + .35, 'whoosh', .55);
  const tag = h(`<div class="ch-tag" style="top:1122px">از داخل برنامه</div>`); root.appendChild(tag); pop(tag, t0 + 1.0, .35);
  const scr = sc.screens.map(x => typeof x === 'string' ? { file: x } : x), seg = (t1 - t0) / scr.length, vp = shot.querySelector('.vp');
  scr.forEach((s2, i) => {
    const f = s2.focus || (DATA.features[sc.feature]?.screens.find(z => z.file === s2.file) || {}).focus || { x: .5, y: .5, s: 1.35 };
    const img = h(`<img src="${DATA.imgRoot + s2.file}">`); const holder = h(`<div class="abs" style="inset:0;background:#fff"></div>`); holder.appendChild(img); vp.appendChild(holder);
    const a = t0 + i * seg, b = a + seg, W = 790, H = 494, k1 = Math.min(f.s || 1.35, 1.6);
    hook(t => {
      const u = EASE.io(clamp((t - a - .8) / (seg - 1.0), 0, 1)), k = lerp(1, k1, u);
      let tx = W / 2 - f.x * W * k, ty = H / 2 - f.y * H * k; tx = clamp(tx, W - W * k, 0); ty = clamp(ty, H - H * k, 0);
      img.style.transform = `translate(${tx}px,${ty}px) scale(${k})`;
    });
    if (i > 0) { anim(holder, [{ t: a - .01, o: 0, x: -120 }, { t: a + .4, o: 1, x: 0 }]); fx(a, 'swish', .4); }
  });
};

// ---------------- recap: every chapter as a tile, like the poster ----------------
B.recap = (sc, root, t0, t1) => {
  const ttl = h(`<div class="at-title" style="top:262px">${richSub(sc.title)}</div>`); root.appendChild(ttl); blurRise(ttl, t0);
  const grid = h(`<div class="rc-grid" style="top:390px"></div>`); root.appendChild(grid);
  let k = 0;
  SECTIONS().forEach(s => s.items.forEach(c => {
    const el = h(`<div class="rc-t"><div class="top"><div class="n" style="background:${s.color}">${fa(c.n)}</div>${ICO(c.icon, s.color)}</div><div class="nm">${c.title}</div><i class="bar" style="background:${s.color}"></i></div>`);
    grid.appendChild(el); const at = t0 + .4 + k * .11; k++;
    anim(el, [{ t: at, o: 0, s: .5, r: (k % 2 ? 6 : -6) }, { t: at + .35, o: 1, s: 1, r: 0, e: 'back' }]); fx(at, 'tick', .45);
  }));
  const done = t0 + .4 + k * .11 + .3; fx(done, 'shimmer', .6);
  hook(t => { const u = clamp((t - done) / .8, 0, 1); grid.style.transform = `scale(${1 - .02 * Math.sin(u * Math.PI)})`; });
};

// ---------------- outro: brand card + phone ----------------
B.outro = (sc, root, t0, t1) => {
  B.end(sc, root, t0, t1);
  const ph = h(`<div style="position:absolute;left:0;right:0;top:1520px;text-align:center"><img src="assets/phone-white.png" style="width:560px"><div style="font:800 40px V;color:#cfe0ff;margin-top:6px">داخلی ۵۰۰</div></div>`);
  root.appendChild(ph); pop(ph, t0 + 1.3, .45); fx(t0 + 1.3, 'pop', .6);
  fx(t0 + .1, 'impact', .6);
};
})();

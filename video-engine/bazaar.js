// Illustrated "old bazaar" scenes (type: "old") and the mascot / contact scenes.
(() => {
const S = (w, hh, body) => `<svg viewBox="0 0 ${w} ${hh}" width="${w}" height="${hh}">${body}</svg>`;
const sprite = (root, x, y, w, hh, body) => { const d = h(`<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${hh}px;transform-origin:50% 100%">${S(w, hh, body)}</div>`); root.appendChild(d); return d; };

// ---- scenery ----
function bricks(c1, c2) {
  let s = `<rect width="1080" height="1920" fill="${c1}"/>`;
  for (let r = 0; r < 50; r++) for (let c = -1; c < 9; c++)
    s += `<rect x="${c * 130 + (r % 2) * 65}" y="${r * 40}" width="124" height="34" rx="4" fill="${c2}" opacity="${.25 + ((r * 7 + c * 13 + 91) % 9) / 22}"/>`;
  return s;
}
const arch = (x, y, w, hh, fill) => `<path d="M${x} ${y + hh}V${y + w * .55}Q${x} ${y + w * .12} ${x + w / 2} ${y}Q${x + w} ${y + w * .12} ${x + w} ${y + w * .55}V${y + hh}Z" fill="${fill}"/>`;
function carpet(x, y, w, hh, c) {
  return `<g><rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="${c}"/><rect x="${x + 14}" y="${y + 14}" width="${w - 28}" height="${hh - 28}" fill="none" stroke="#f3d9a4" stroke-width="7"/>
  <path d="M${x + w / 2} ${y + 40}L${x + w - 40} ${y + hh / 2}L${x + w / 2} ${y + hh - 40}L${x + 40} ${y + hh / 2}Z" fill="#f3d9a4" opacity=".85"/><circle cx="${x + w / 2}" cy="${y + hh / 2}" r="${w * .13}" fill="${c}"/>
  ${Array.from({ length: Math.floor(w / 18) }, (_, i) => `<rect x="${x + 6 + i * 18}" y="${y + hh}" width="5" height="22" fill="#f3d9a4"/>`).join('')}</g>`;
}
function scenery(root, t0, t1, night) {
  const bg = sprite(root, 0, 0, 1080, 1920, bricks('#8a4b2a', '#c98552') +
    arch(70, 390, 940, 1260, '#e4b277') + arch(120, 450, 840, 1200, '#3a2118') + arch(180, 520, 720, 1130, '#5c3420') +
    `<rect y="1420" width="1080" height="500" fill="#6b4630"/>` + Array.from({ length: 12 }, (_, i) => `<rect x="0" y="${1420 + i * 44}" width="1080" height="3" fill="#4d3122"/>`).join('') +
    carpet(185, 620, 190, 430, '#8e1f2b') + carpet(705, 620, 190, 430, '#1f4f6b') +
    `<rect x="534" y="520" width="8" height="120" fill="#2a1a10"/><circle cx="538" cy="668" r="120" fill="#ffd36b" opacity=".18"/><path d="M500 640H576L560 708H516Z" fill="#ffcf5c" stroke="#7a4a12" stroke-width="7"/>`);
  anim(bg, [{ t: t0, s: 1.06 }, { t: t1, s: 1, e: 'lin' }]);
  const ray = sprite(root, 0, 0, 1080, 1500, `<path d="M480 0H600L900 1500H260Z" fill="#fff3cf" opacity=".13"/>`);
  hook(t => { ray.style.opacity = .75 + .25 * Math.sin(t * 2); });
  if (night) sprite(root, 0, 0, 1080, 1920, `<rect width="1080" height="1920" fill="#1b1030" opacity=".22"/>`);
}

// ---- people ----
function man(o = {}) { // 300 x 560
  const { robe = '#7a4a2b', sash = '#2f7a5c', cap = '#f4efe2', beard = '#e9e5dd', skin = '#e8b48a', old = true } = o;
  return `<ellipse cx="150" cy="545" rx="120" ry="14" fill="#000" opacity=".25"/>
  <rect x="100" y="470" width="42" height="70" rx="12" fill="#3b2a20"/><rect x="158" y="470" width="42" height="70" rx="12" fill="#3b2a20"/>
  <path d="M70 240Q150 185 230 240L262 500H38Z" fill="${robe}"/><path d="M128 225L150 500L172 225Z" fill="#efe2c4"/>
  <rect x="62" y="355" width="176" height="34" rx="12" fill="${sash}"/>
  <path d="M82 250Q35 320 50 390L88 392Q85 330 112 290Z" fill="${robe}"/><path d="M218 250Q265 320 250 390L212 392Q215 330 188 290Z" fill="${robe}"/>
  <circle cx="68" cy="398" r="22" fill="${skin}"/><circle cx="232" cy="398" r="22" fill="${skin}"/>
  <circle cx="150" cy="140" r="78" fill="${skin}"/>
  ${beard ? `<path d="M80 150Q90 265 150 270Q210 265 220 150Q190 195 150 185Q110 195 80 150Z" fill="${beard}"/>` : ''}
  <path d="M112 178Q150 ${beard ? 160 : 198} 188 178Q150 ${beard ? 196 : 212} 112 178Z" fill="${beard ? '#cfc8bb' : '#9a4b38'}"/>
  <circle cx="122" cy="130" r="9" fill="#2b1b12"/><circle cx="178" cy="130" r="9" fill="#2b1b12"/>
  <path d="M105 110Q122 ${old ? 98 : 103} 139 110M161 110Q178 ${old ? 98 : 103} 195 110" stroke="${old ? '#bdb6a8' : '#2b1b12'}" stroke-width="8" fill="none" stroke-linecap="round"/>
  <path d="M72 108Q75 30 150 28Q225 30 228 108Q150 75 72 108Z" fill="${cap}"/><path d="M78 92Q150 62 222 92" stroke="#c9b98f" stroke-width="7" fill="none"/>`;
}
const person = (root, x, y, sc, o) => { const d = sprite(root, x, y, 300, 560, man(o)); d.dataset.sc = sc; const w = h('<div class="abs" style="left:0;top:0"></div>'); root.appendChild(w); d.style.transformOrigin = '50% 100%'; return { el: d, sc }; };
const place = (p, keys) => anim(p.el, keys.map(k => ({ ...k, s: p.sc * (k.s ?? 1) })));
const counter = root => sprite(root, 140, 1240, 800, 250, `<rect y="30" width="800" height="220" rx="14" fill="#7b4a26"/><rect x="-0" width="800" height="48" rx="12" fill="#a86b3a"/>${[0, 1, 2, 3].map(i => `<rect x="${30 + i * 190}" y="78" width="170" height="140" rx="10" fill="none" stroke="#5a3318" stroke-width="10"/>`).join('')}`);
const bubble = (root, x, y, text) => { const d = h(`<div class="abs bz-bub" style="left:${x}px;top:${y}px">${text}</div>`); root.appendChild(d); return d; };

const ART = {
  open(sc, root, t0, t1) {
    const p = person(root, 390, 860, 1.25, {}); place(p, [{ t: t0, o: 0, x: -200 }, { t: t0 + .9, o: 1, x: 0 }]);
    counter(root);
    const sh = sprite(root, 180, 520, 720, 760, Array.from({ length: 19 }, (_, i) => `<rect y="${i * 40}" width="720" height="38" fill="#9b6a3c" stroke="#5a3318" stroke-width="3"/>`).join(''));
    anim(sh, [{ t: t0 + .4, y: 0 }, { t: t0 + 1.7, y: -780, o: 1, e: 'io' }, { t: t0 + 1.8, o: 0 }]);
    fx(t0 + .4, 'whoosh', .8); fx(t0 + 1.7, 'thud', .6);
  },
  memory(sc, root, t0, t1) {
    const haj = person(root, 170, 860, 1.15, {}); place(haj, [{ t: t0, o: 1 }]);
    const v = person(root, 620, 880, 1.05, { robe: '#3d5a80', sash: '#c97b32', beard: null, cap: '#6b3d2e', old: false });
    place(v, [{ t: t0, o: 0, x: 300 }, { t: t0 + .8, o: 1, x: 0 }]);
    counter(root);
    [['اسمش: آقا کریم', 230, 490], ['دو تا بچه داره', 580, 610], ['فرش قرمز دوست داره', 170, 730]].forEach(([tx, x, y], i) => {
      const b = bubble(root, x, y, tx); pop(b, t0 + 1.1 + i * .9); fx(t0 + 1.1 + i * .9, 'pop');
    });
  },
  ledger(sc, root, t0, t1) {
    const k = Math.min(1, (t1 - t0) / 4.6);
    const book = sprite(root, 110, 600, 660, 520, `<rect width="660" height="520" rx="22" fill="#5b2c1d"/><rect x="24" y="22" width="300" height="476" rx="8" fill="#f6e8c6"/><rect x="336" y="22" width="300" height="476" rx="8" fill="#f2e2bb"/>
      ${[0, 1].map(c => Array.from({ length: 9 }, (_, i) => `<path d="M${52 + c * 312} ${82 + i * 46}q30 -14 60 0t60 0t60 0t${40 - (i * 13) % 50} 0" stroke="#4a3524" stroke-width="6" fill="none" stroke-linecap="round"/>`).join('')).join('')}`);
    enter(book, t0 + (.1) * k, .6, 120); fx(t0 + (.2) * k, 'whoosh', .7);
    for (let i = 0; i < 9; i++) fx(t0 + (.9 + i * .25) * k, 'type', .5);
    const stick = sprite(root, 830, 560, 120, 640, `<circle cx="60" cy="20" r="12" fill="#2a1a10"/><path d="M60 20V70" stroke="#2a1a10" stroke-width="6"/><rect x="30" y="60" width="60" height="560" rx="26" fill="#d9a15f" stroke="#7a4a1f" stroke-width="7"/>`);
    enter(stick, t0 + (.5) * k);
    for (let i = 0; i < 7; i++) { const n = sprite(root, 836, 700 + i * 62, 108, 20, `<path d="M6 4L102 16" stroke="#5a3318" stroke-width="12" stroke-linecap="round"/>`); pop(n, t0 + (1.5 + i * .4) * k, .2); fx(t0 + (1.5 + i * .4) * k, 'click', .8); }
    const l = bubble(root, 800, 1215, 'چوب‌خط'); pop(l, t0 + (1.4) * k);
    const l2 = bubble(root, 340, 1150, 'دفتر حساب'); pop(l2, t0 + (1) * k);
  },
  errand(sc, root, t0, t1) {
    const haj = person(root, 690, 900, 1.05, {}); place(haj, [{ t: t0, o: 1 }]);
    const boy = sprite(root, 0, 960, 300, 560, man({ robe: '#2f7a5c', sash: '#c97b32', beard: null, cap: '#b9472f', old: false }));
    boy.style.transformOrigin = '50% 100%';
    hook(t => { const u = clamp((t - t0 - .9) / (t1 - t0 - 1.1), 0, 1); const hop = Math.abs(Math.sin(t * 11)) * 40 * (u > 0 && u < 1 ? 1 : 0);
      boy.style.transform = `translate(${lerp(500, -40, EASE.io(u))}px,${-hop}px) scale(.82) rotate(${u > 0 && u < 1 ? -9 : 0}deg)`; });
    const b = bubble(root, 420, 620, 'برو بگو فرشت رسیده!'); pop(b, t0 + .4); fx(t0 + .4, 'pop'); fx(t0 + .9, 'swish');
    for (let i = 0; i < 6; i++) fx(t0 + 1.1 + i * .45, 'soft', .8);
  },
  mirza(sc, root, t0, t1) {
    const haj = person(root, 130, 860, 1.1, {}); place(haj, [{ t: t0, o: 1 }]);
    const m = person(root, 640, 880, 1.08, { robe: '#3d4f6b', sash: '#a8432f', cap: '#2f2a26', beard: '#5a4636', old: false }); place(m, [{ t: t0, o: 0, x: 300 }, { t: t0 + 1.1, o: 1, x: 0 }]);
    counter(root);
    const paper = sprite(root, 590, 1150, 270, 150, `<rect x="4" y="4" width="262" height="142" rx="8" fill="#f8ebc9" stroke="#b89a66" stroke-width="6"/>`); enter(paper, t0 + 1.5);
    for (let i = 0; i < 4; i++) { const l = sprite(root, 620, 1176 + i * 28, 210, 14, `<path d="M205 7q-18 -8 -36 0t-36 0t-36 0t-36 0t-36 0t-20 0" stroke="#4a3524" stroke-width="5" fill="none"/>`); anim(l, [{ t: t0 + 5 + i * .7, o: 0, x: 40 }, { t: t0 + 5.6 + i * .7, o: 1, x: 0 }]); fx(t0 + 5 + i * .7, 'scratch', .5); }
    const q = sprite(root, 790, 1040, 90, 170, `<path d="M10 165Q20 60 82 6Q84 80 22 130Z" fill="#fff" stroke="#8a7a60" stroke-width="4"/>`); enter(q, t0 + 1.6);
    hook(t => { if (t > t0 + 5) q.style.transform = `translate(${-90 + Math.sin(t * 9) * 60}px,${60 + Math.sin(t * 17) * 8}px)`; });
    const b = bubble(root, 90, 640, 'میرزا، قربون دستت!'); pop(b, t0 + 3); fx(t0 + 3, 'pop');
    const b2 = bubble(root, 250, 760, 'بنویس بارش رسیده'); pop(b2, t0 + 5.2); fx(t0 + 5.2, 'pop');
  },
  elder(sc, root, t0, t1) {
    const haj = person(root, 110, 860, 1.1, {}); place(haj, [{ t: t0, o: 0, x: -250 }, { t: t0 + 1.2, o: 1, x: 0 }]);
    const e = person(root, 660, 860, 1.15, { robe: '#355e4a', sash: '#c99a3b', cap: '#dfe8d8' }); place(e, [{ t: t0, o: 1 }]);
    counter(root);
    const sam = sprite(root, 440, 1010, 200, 250, `<path d="M70 20h60v30H70Z" fill="#d9a441"/><path d="M45 50h110q25 70-5 140H50q-30-70-5-140Z" fill="#e8bb55" stroke="#8a5f17" stroke-width="6"/><path d="M70 190h60l20 45H50Z" fill="#c8912f"/><path d="M45 130H10v22h28M155 90h30v40h-28" stroke="#8a5f17" stroke-width="10" fill="none"/>`); enter(sam, t0 + .4);
    [320, 690].forEach((x, i) => { const c = sprite(root, x, 1180, 70, 90, `<path d="M15 20h40q-12 22 0 45H15q12-23 0-45Z" fill="#c0611f" stroke="#fff" stroke-width="5"/><ellipse cx="35" cy="75" rx="32" ry="9" fill="#f3efe6"/>`); pop(c, t0 + 4 + i * .2); });
    fx(t0 + 4, 'click');
    const b = bubble(root, 420, 640, 'زمستون سردی تو راهه'); pop(b, t0 + 6.1); fx(t0 + 6.1, 'pop');
    const b2 = bubble(root, 500, 760, 'پشمی زیاد بیار!'); pop(b2, t0 + 7.7); fx(t0 + 7.7, 'pop');
    for (let i = 0; i < 26; i++) { const f = sprite(root, 40 + (i * 241) % 1000, 380, 22, 22, `<circle cx="11" cy="11" r="9" fill="#fff" opacity=".85"/>`); const a = t0 + 6 + (i % 9) * .25; anim(f, [{ t: a - .01, o: 0, y: 0 }, { t: a + .2, o: 1 }, { t: a + 3, o: .8, y: 900, x: (i % 2 ? 70 : -70), e: 'lin' }]); }
  },
  night(sc, root, t0, t1) {
    sprite(root, 800, 380, 180, 180, `<path d="M120 20a75 75 0 1 0 40 120a62 62 0 0 1-40-120Z" fill="#ffe9a8"/>`);
    const haj = person(root, 640, 880, 1.15, {}); place(haj, [{ t: t0, o: 1 }]);
    const boy = person(root, 150, 940, .95, { robe: '#2f7a5c', sash: '#c97b32', beard: null, cap: '#b9472f', old: false }); place(boy, [{ t: t0, o: 0, x: -300 }, { t: t0 + 1.4, o: 1, x: 0 }]);
    const b = bubble(root, 380, 640, 'پسر، زیادی هولش کردی'); pop(b, t0 + 4.4); fx(t0 + 4.4, 'pop');
    const b2 = bubble(root, 300, 760, 'فردا اول حالشو بپرس'); pop(b2, t0 + 7); fx(t0 + 7, 'ding', .5);
  },
  busy(sc, root, t0, t1) {
    const haj = person(root, 390, 860, 1.2, {});
    hook(t => { haj.el.style.transform = `translate(${t > t0 + 2 ? Math.sin(t * 22) * 7 : 0}px,0) scale(1.2)`; });
    const cols = ['#3d5a80', '#6d597a', '#457b6a', '#9c4f3b', '#806b2a'];
    for (let i = 0; i < 9; i++) {
      const left = i % 2 === 0, x = left ? -40 + (i % 4) * 55 : 800 - (i % 3) * 55, y = 800 + (i % 5) * 85;
      const p = person(root, x, y, .7, { robe: cols[i % 5], sash: '#e0b15a', beard: i % 3 ? null : '#4a3528', cap: cols[(i + 2) % 5], old: false });
      place(p, [{ t: t0 + .3 + i * .28, o: 0, x: left ? -350 : 350 }, { t: t0 + .8 + i * .28, o: 1, x: 0 }]); fx(t0 + .3 + i * .28, 'pop', .6);
    }
    counter(root);
    for (let i = 0; i < 12; i++) {
      const pg = sprite(root, 80 + (i * 173) % 880, 450, 90, 112, `<rect x="3" y="3" width="84" height="106" rx="6" fill="#f6e8c6" stroke="#b89a66" stroke-width="4"/>${[26, 48, 70].map(y => `<path d="M18 ${y}H72" stroke="#6b5438" stroke-width="5"/>`).join('')}`);
      const a = t0 + 2 + i * .17; anim(pg, [{ t: a - .01, o: 0, y: 0 }, { t: a + .1, o: 1 }, { t: a + 1.9, o: 1, y: 880, r: (i % 2 ? 260 : -220), e: 'in' }, { t: a + 2.1, o: 0 }]);
    }
    fx(t0 + 2, 'whooshOut'); fx(t0 + 3, 'down');
  }
};

B.old = (sc, root, t0, t1) => {
  scenery(root, t0, t1, sc.art === 'busy' || sc.art === 'night');
  ART[sc.art](sc, root, t0, t1);
  const hd = h(`<div class="abs bz-head">${richSub(sc.head)}</div>`); root.appendChild(hd); enter(hd, t0 + .15, .45, -50); fx(t0 + .1, 'swoosh' , .7);
};

const bot = (root, pose, x, y, hh) => { const im = h(`<img class="abs" src="../mascot/hoormand-robot-${pose}.png" style="left:${x}px;top:${y}px;height:${hh}px">`); root.appendChild(im); return im; };
const float = (el, t0, extra = '') => hook(t => { const u = EASE.back(clamp((t - t0) / .6, 0, 1)); el.style.opacity = clamp((t - t0) / .25, 0, 1); el.style.transform = `translateY(${(1 - u) * 300 + Math.sin(t * 2.4) * 12}px) ${extra}`; });

B.today = (sc, root, t0, t1) => {
  const hd = h(`<div class="abs bz-head">${richSub(sc.head)}</div>`); root.appendChild(hd); enter(hd, t0 + .15, .45, -50);
  [['users', 'حافظه‌ی حاجی', 'پرونده‌ی هر نفر'], ['letter', 'دفتر حساب', 'سابقه و پیش‌فاکتور'], ['calendar', 'دویدن شاگرد', 'یادآوری پیگیری']].forEach(([ic, a, b], i) => {
    const c = h(`<div class="abs bz-row" style="top:${430 + i * 190}px">${svg(ic)}<span class="o">${a}</span><span class="ar">←</span><span class="n">${b}</span></div>`);
    root.appendChild(c); enter(c, t0 + .8 + i * 1.1, .45, 60); fx(t0 + .8 + i * 1.1, 'pop');
  });
  const r = bot(root, 'wave-happy', 330, 1100, 700); float(r, t0 + .2); fx(t0 + .2, 'shimmer', .7);
};

B.finale = (sc, root, t0, t1) => {
  root.appendChild(h(`<div class="endbg"></div>`));
  const logo = h(`<img class="abs" src="${DATA.logoFullWhite}" style="left:340px;top:90px;width:400px">`); root.appendChild(logo); enter(logo, t0 + .2);
  const hd = h(`<div class="abs bz-end">${richSub(sc.head)}</div>`); root.appendChild(hd); enter(hd, t0 + .5);
  const haj = person(root, 150, 850, 1.1, {}); place(haj, [{ t: t0 + .2, o: 0, x: -200 }, { t: t0 + .9, o: 1, x: 0 }]);
  const r = bot(root, 'point-happy', 560, 850, 590); float(r, t0 + .4);
  const ph = h(`<img class="abs" src="assets/phone-white.png" style="left:190px;top:1490px;width:700px">`); root.appendChild(ph); pop(ph, t0 + 1.1);
  const st = h(`<div class="endsite" style="top:1730px"><span>${svg('globe')}${DATA.brand.website}</span></div>`); root.appendChild(st); pop(st, t0 + 1.4);
  const ex = h(`<div class="abs" style="left:0;right:0;top:1640px;text-align:center;color:#fff;font:800 44px V">داخلی ۵۰۰</div>`); root.appendChild(ex); enter(ex, t0 + 1.25);
  fx(t0 + .2, 'riser', .6); fx(t0 + 1.1, 'impact', .6);
};

const SFX = window.SFX = window.SFX || [];
function fx(t, type, g = 1) { SFX.push({ t, type, g }); }
})();

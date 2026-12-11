#!/usr/bin/env node
// Hoormand clip renderer.
// usage: node render.mjs scripts/<name>.json [--out out.mp4] [--fps 30] [--stills 1,5,9] [--audio voice_or_music.mp3] [--no-music]
// Two kinds of script:
//   scenes mode    : { "scenes": [...] }                      graphics-only clip
//   presenter mode : { "presenter": {"prep": "<dir from presenter_prep.py>"}, "captions": [...], "overlays": [...], "endCard": {...} }
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true); };
const scriptPath = args.find(a => a.endsWith('.json'));
if (!scriptPath) { console.error('give a script .json'); process.exit(1); }
const script = JSON.parse(fs.readFileSync(scriptPath, 'utf8'));
const catalog = JSON.parse(fs.readFileSync(path.join(HERE, 'catalog.json'), 'utf8'));
const brand = JSON.parse(fs.readFileSync(path.join(HERE, 'brand.json'), 'utf8'));
const fps = +opt('fps', 30);
const name = path.basename(scriptPath, '.json');
const out = path.resolve(opt('out', path.join(HERE, '..', 'clips', name + '.mp4')));
const PRESENTER = !!script.presenter;

const base = {
  features: catalog.features,
  brand: { ...brand, ...(script.brand || {}) },
  imgRoot: catalog.imageRoot.replace(/\/?$/, '/'),
  logoColor: '../logo/hoormand-logo.png',
  logoFullWhite: '../logo/hoormand-logo-full-white.png',
  logoMark: 'assets/logo-mark.png',
};
for (const f of Object.values(catalog.features)) for (const s of f.screens)
  if (!fs.existsSync(path.join(HERE, base.imgRoot, s.file))) console.warn('missing image', s.file);

// ---- rule check: talking about what Hoormand does => app screens must be on screen ----
const problems = [];
let data, prep, cutTimes = [], voice = null, whooshes = [];
if (!PRESENTER) {
  const SHOWS_SCREENS = new Set(['feature', 'modules', 'connect', 'chapter', 'section']);
  script.scenes.forEach((sc, i) => {
    if (sc.type === 'feature' && !catalog.features[sc.feature]) problems.push(`scene ${i + 1}: unknown feature "${sc.feature}"`);
    if (sc.type === 'chapter' && !(sc.screens || []).length) problems.push(`scene ${i + 1}: chapter needs app screens`);
    for (const s of (sc.screens || [])) { const f = typeof s === 'string' ? s : s.file; if (f && !fs.existsSync(path.join(HERE, catalog.imageRoot, f))) problems.push(`scene ${i + 1}: missing screen ${f}`); }
    if (sc.type === 'modules') sc.items.forEach(k => { if (!catalog.features[k]) problems.push(`scene ${i + 1}: unknown module "${k}"`); });
    if (SHOWS_SCREENS.has(sc.type) || sc.type === 'end' || sc.noScreensOk) return;
    const text = (sc.captions || []).map(c => typeof c === 'string' ? c : c.text).join(' ') + ' ' + (sc.big || '') + ' ' + (sc.sub || '');
    for (const [k, f] of Object.entries(catalog.features))
      for (const kw of f.keywords) if (text.includes(kw)) problems.push(`scene ${i + 1} (${sc.type}) talks about "${kw}" (${k}) but shows no app screens -> use a "feature" scene with feature "${k}"`);
  });
  data = { ...base, scenes: script.scenes, atlas: script.atlas };
  let acc = 0; for (const s of script.scenes.slice(0, -1)) { acc += s.dur; whooshes.push(acc); }
} else {
  const dir = path.resolve(path.dirname(scriptPath), script.presenter.prep);
  prep = { dir, ...JSON.parse(fs.readFileSync(path.join(dir, 'cuts.json'), 'utf8')) };
  voice = path.join(dir, 'voice.wav');
  // original recording time -> time after pause removal
  const map = script.presenter.times === 'cut' ? (t => t) : t => { let acc = 0; for (const [a, b] of prep.keep) { if (t < a) return acc; if (t <= b) return acc + t - a; acc += b - a; } return acc; };
  { let acc = 0; for (const [a, b] of prep.keep.slice(0, -1)) { acc += b - a; cutTimes.push(acc); } }
  // karaoke chunks: [[t, "word"], ...] per chunk (original times); *word* = yellow keyword
  if (script.chunks) script.captions = script.chunks.map(ch => [ch[0][0], ch.map(w => w[1]).join(' '), undefined, ch]);
  const caps = script.captions.map((c, i) => {
    const [t, text, end, words] = c; const nxt = script.captions[i + 1];
    const out = { at: map(t), end: map(end ?? (nxt ? nxt[0] : prep.original)), text };
    if (words) out.words = words.map(([wt, w]) => ({ at: map(wt), w }));
    return out;
  });
  const overlays = script.overlays.map(o => {
    const m = { ...o };
    for (const k of Object.keys(o)) if (/^(t0|t1|.*At)$/.test(k) && typeof o[k] === 'number') m[k] = map(o[k]);
    if (o.cards) m.cards = o.cards.map(c => ({ ...c, at: map(c.at) }));
    if (o.focus) m.focus = o.focus.map(f => ({ ...f, at: map(f.at) }));
    if (o.chips) m.chips = o.chips.map(c => ({ ...c, at: map(c.at) }));
    if (o.type === 'feature' && !catalog.features[o.feature]) problems.push(`overlay: unknown feature "${o.feature}"`);
    return m;
  });
  // every sentence that says what Hoormand does must sit under a feature overlay (real app screens)
  caps.forEach(c => {
    const hit = Object.entries(catalog.features).find(([, f]) => f.keywords.some(k => c.text.replace(/\*/g, '').includes(k)));
    const mentionsHoormand = c.text.includes('هورمند');
    if (!hit && !mentionsHoormand) return;
    const covered = overlays.some(o => o.type === 'feature' && o.t0 <= c.at + .3 && o.t1 >= c.at);
    if (mentionsHoormand && !covered && !script.fullFrame) problems.push(`caption "${c.text}" (${c.at.toFixed(1)}s) talks about Hoormand but no feature overlay shows app screens there`);
  });
  // every number Ramtin says is written on screen: a caption with digits that no graphic covers gets an auto `num` overlay
  if (script.autoNumbers !== false) {
    const DIG = /[0-9۰-۹]/;
    caps.forEach(c => {
      const plain = c.text.replace(/\*/g, '');
      if (!DIG.test(plain)) {
        if (/(^|\s)(صد|هزار|میلیون|میلیارد|درصد|نصف|دو برابر)(\s|$)/.test(plain)) console.warn(`number word in "${c.text}" — write it as digits so it shows on screen`);
        return;
      }
      if (overlays.some(o => o.t0 <= c.at + .2 && o.t1 >= c.at + .3)) return;
      const m = plain.match(/^(.*?)([0-9۰-۹][0-9۰-۹٫٬.,\/]*)\s*(.*)$/);
      const lead = m[1].trim().split(/\s+/).filter(Boolean).slice(-3).join(' ');
      const unit = m[3].trim().split(/\s+/).filter(Boolean).slice(0, 2).join(' ');
      const nextT0 = Math.min(...overlays.filter(o => o.t0 > c.at).map(o => o.t0), Infinity);
      const t0 = Math.max(0, c.at - .15), t1 = Math.min(Math.max(c.end + .5, c.at + 2.4), nextT0 - .1);
      if (t1 - t0 < 1.2) return;
      overlays.push({ type: 'num', t0, t1, value: m[2], lead: lead || undefined, unit: unit || undefined, auto: true });
      console.log(`auto number overlay: ${m[2]} at ${t0.toFixed(2)}s`);
    });
    overlays.sort((a, b) => a.t0 - b.t0);
  }
  const end = script.endCard ? { ...script.endCard, t0: prep.duration } : null;
  const total = prep.duration + (end ? end.dur : 0);
  data = { ...base, captions: caps, overlays, cutTimes, endCard: end, total, fullFrame: !!script.fullFrame, capStyle: script.capStyle, capTop: script.capTop };
  if (prep.audioOnly) {
    // voice-only episode: no picture of Ramtin; a per-frame loudness envelope drives the on-screen voice visual
    const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', voice, '-ac', '1', '-ar', '4800', '-f', 'f32le', '-'], { maxBuffer: 1 << 28 });
    const smp = new Float32Array(raw.buffer, raw.byteOffset, raw.length / 4), per = 4800 / fps, env = [];
    let lvl = 0;
    for (let i = 0; i * per < smp.length; i++) {
      let q = 0; const a = Math.floor(i * per), b = Math.min(smp.length, Math.floor((i + 1) * per));
      for (let j = a; j < b; j++) q += smp[j] * smp[j];
      const db = 10 * Math.log10(q / Math.max(1, b - a) + 1e-10), v = Math.max(0, Math.min(1, (db + 45) / 33));
      lvl = v > lvl ? lvl + (v - lvl) * .7 : lvl + (v - lvl) * .25; env.push(+lvl.toFixed(3));
    }
    Object.assign(data, { voiceOnly: true, env, fps, host: script.presenter.host || {} });
  }
  whooshes = overlays.map(o => o.t0);
}
if (problems.length) { console.error('Script check failed:\n - ' + problems.join('\n - ')); process.exit(2); }

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
page.on('pageerror', e => console.error('page error:', e.message));
await page.goto(pathToFileURL(path.join(HERE, 'template.html')).href);
const total = await page.evaluate(([d, p]) => p ? window.buildPresenter(d) : window.build(d), [data, PRESENTER]);
await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); });
const sfxEvents = await page.evaluate(() => window.SFX || []);
console.log(`timeline ${total.toFixed(2)}s, ${Math.round(total * fps)} frames`);

const frameSrc = f => PRESENTER ? pathToFileURL(path.join(prep.dir, 'frames', String(Math.min(prep.frames, f + 1)).padStart(5, '0') + '.jpg')).href : null;
async function draw(t) {
  if (PRESENTER && !prep.audioOnly) await page.evaluate(s => window.setFrame(s), frameSrc(Math.floor(t * fps + 1e-6)));
  await page.evaluate(t => window.renderAt(t), t);
}

const stills = opt('stills');
if (stills) {
  const dir = path.join(HERE, '..', 'clips', 'stills'); fs.mkdirSync(dir, { recursive: true });
  for (const s of String(stills).split(',')) {
    await draw(+s);
    await page.screenshot({ path: path.join(dir, `${name}-${s}.jpg`), type: 'jpeg', quality: 85 });
  }
  await browser.close(); console.log('stills in', dir); process.exit(0);
}

fs.mkdirSync(path.dirname(out), { recursive: true });
const silent = out.replace(/\.mp4$/, '.video.mp4');
const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
  '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', silent], { stdio: ['pipe', 'inherit', 'inherit'] });
const N = Math.round(total * fps);
for (let f = 0; f < N; f++) {
  await draw(f / fps);
  const buf = await page.screenshot({ type: 'jpeg', quality: 92 });
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if (f % 300 === 0) console.log(`frame ${f}/${N}`);
}
ff.stdin.end(); await new Promise(r => ff.on('close', r)); await browser.close();

// ---- audio: generated music bed (+ whooshes); voice on top in presenter mode ----
const bed = out.replace(/\.mp4$/, '.music.wav');
const userAudio = opt('audio') || voice;
if (opt('no-music') && !userAudio && !sfxEvents.length) { fs.renameSync(silent, out); }
else {
  if (!opt('no-music')) execFileSync('python3', [path.join(HERE, 'music.py'), bed, String(total), whooshes.join(',')], { stdio: 'inherit' });
  const inputs = ['-i', silent]; const parts = []; let k = 1;
  if (!opt('no-music')) {
    inputs.push('-i', bed);
    const endT = PRESENTER && data.endCard ? data.endCard.t0 : total;
    const vol = userAudio ? `volume='if(lt(t,${endT.toFixed(2)}),0.14,0.55)':eval=frame` : 'volume=1';
    parts.push(`[${k}:a]${vol}[m${k}]`); k++;
  }
  if (userAudio) { inputs.push('-i', userAudio); parts.push(`[${k}:a]volume=1[m${k}]`); k++; }
  if (sfxEvents.length && !opt('no-sfx')) {
    const ev = out.replace(/\.mp4$/, '.sfx.json'), wav = out.replace(/\.mp4$/, '.sfx.wav');
    fs.writeFileSync(ev, JSON.stringify(sfxEvents));
    execFileSync('python3', [path.join(HERE, 'sfx.py'), ev, wav, String(total)], { stdio: 'inherit' });
    inputs.push('-i', wav); parts.push(`[${k}:a]volume=${userAudio ? 0.55 : 0.75}[m${k}]`); k++;
    if (!opt('stems')) process.on('exit', () => { fs.rmSync(ev, { force: true }); fs.rmSync(wav, { force: true }); });
  }
  const labels = parts.map((_, i) => `[m${i + 1}]`).join('');
  const fc = parts.join(';') + `;${labels}amix=inputs=${parts.length}:normalize=0:duration=longest,afade=t=out:st=${(total - 1.2).toFixed(2)}:d=1.2,alimiter=limit=0.95[a]`;
  execFileSync('ffmpeg', ['-y', '-v', 'error', ...inputs, '-filter_complex', fc, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-t', String(total), out], { stdio: 'inherit' });
  if (opt('stems')) console.log('stems kept:', silent, bed); else { fs.rmSync(silent); fs.rmSync(bed, { force: true }); }
}
console.log('done ->', out);

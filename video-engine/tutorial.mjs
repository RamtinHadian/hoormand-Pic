#!/usr/bin/env node
// Screen-tutorial renderer: app screenshots in a phone frame with step header, hand taps, arrows, labels and captions.
// usage: node tutorial.mjs scripts/<name>.json [--stills 2,8,15] [--out out.mp4]
// Script: { total, voice, brand:{logo,site}, steps:[...], scenes:[{t0,t1,img,header,zoom,marks,card,...}], captions:[[t,"text"]], captionsEnd }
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
const script = JSON.parse(fs.readFileSync(scriptPath, 'utf8'));
const name = path.basename(scriptPath, '.json');
const fps = +opt('fps', 30);
const out = path.resolve(opt('out', path.join(HERE, '..', 'clips', name + '.mp4')));
const total = script.total;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await page.goto(pathToFileURL(path.join(HERE, 'tutorial.html')).href);
await page.evaluate(s => window.init(s), script);

const stills = opt('stills');
if (stills) {
  const dir = path.join(HERE, '..', 'clips', 'stills'); fs.mkdirSync(dir, { recursive: true });
  for (const t of String(stills).split(',').map(Number)) {
    await page.evaluate(t => window.render(t), t);
    await page.screenshot({ path: path.join(dir, `${name}-${t}.jpg`), type: 'jpeg', quality: 85 });
  }
  console.log('stills ->', dir); await browser.close(); process.exit(0);
}

const silent = out.replace(/\.mp4$/, '.silent.mp4');
const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
  '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(fps), silent], { stdio: ['pipe', 'inherit', 'inherit'] });
const N = Math.round(total * fps);
for (let f = 0; f < N; f++) {
  await page.evaluate(t => window.render(t), f / fps);
  const buf = await page.screenshot({ type: 'jpeg', quality: 92 });
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if (f % 150 === 0) console.log(`frame ${f}/${N}`);
}
ff.stdin.end(); await new Promise(r => ff.on('close', r)); await browser.close();

// audio: cleaned voice on top of the generated music bed (whooshes on scene changes)
const bed = out.replace(/\.mp4$/, '.music.wav');
const cuts = script.scenes.slice(1).map(s => s.t0.toFixed(2)).join(',');
execFileSync('python3', [path.join(HERE, 'music.py'), bed, String(total), cuts], { stdio: 'inherit' });
const voice = path.resolve(path.dirname(scriptPath), script.voice);
const vd = (script.voiceDelay || 0) * 1000;
const fc = `[1:a]highpass=f=80,afftdn=nf=-30,acompressor=threshold=-20dB:ratio=3:attack=5:release=120,loudnorm=I=-15:TP=-1.5:LRA=9,adelay=${vd}|${vd}[v];` +
  `[2:a]volume=${script.musicVol ?? 0.22}[m];[v][m]amix=inputs=2:normalize=0:duration=longest,afade=t=out:st=${(total - 1.5).toFixed(2)}:d=1.5,alimiter=limit=0.95[a]`;
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', silent, '-i', voice, '-i', bed, '-filter_complex', fc, '-map', '0:v', '-map', '[a]',
  '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '44100', '-t', String(total), '-movflags', '+faststart', out], { stdio: 'inherit' });
fs.rmSync(silent); fs.rmSync(bed);
console.log('->', out);

// Renders the promo film from video.html, frame by frame, into marketing/out/.
//   node marketing/render-video.js tall|wide            full film (needs ffmpeg, and out/score.wav from score.py for sound)
//   node marketing/render-video.js sheet tall|wide 1,4,8  contact sheet of single frames, to check timing and layout
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const { chromium } = require('playwright');
const SIZES = { tall: [1080, 1920], wide: [1920, 1080] };
const FPS = 30;
const dir = __dirname, out = path.join(dir, 'out');

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const sheet = process.argv[2] === 'sheet';
  const fmt = sheet ? process.argv[3] : process.argv[2];
  const [w, h] = SIZES[fmt] || SIZES.tall;
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(dir, 'video.html') + '?t=0');
  await page.waitForSelector('body[data-ready]');
  await page.waitForTimeout(500);
  const dur = await page.evaluate(() => window.DUR);

  if (sheet) {
    const times = (process.argv[4] || '1,4.5,6.4,8,12,15.8,16.8,21').split(',').map(Number);
    for (const t of times) {
      await page.evaluate(t => window.render(t), t);
      await page.screenshot({ path: path.join(out, `frame-${fmt}-${t}.jpg`), type: 'jpeg', quality: 80 });
    }
    console.log('frames saved');
    await browser.close();
    return;
  }

  const silent = path.join(out, `video-${fmt}-silent.mp4`);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', silent], { stdio: ['pipe', 'inherit', 'inherit'] });
  const frames = Math.round(dur * FPS);
  for (let i = 0; i < frames; i++) {
    await page.evaluate(t => window.render(t), i / FPS);
    const buf = await page.screenshot({ type: 'jpeg', quality: 93 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 60 === 0) console.log(`${fmt}: frame ${i}/${frames}`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await browser.close();

  const score = path.join(out, 'score.wav'), final = path.join(out, `pip-look-up-${fmt}.mp4`);
  if (fs.existsSync(score)) {
    await new Promise(r => spawn('ffmpeg', ['-y', '-loglevel', 'error', '-i', silent, '-i', score, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', final], { stdio: 'inherit' }).on('close', r));
    fs.unlinkSync(silent);
    console.log('saved', final);
  } else console.log('saved', silent, '(no score.wav yet, so no sound)');
})();

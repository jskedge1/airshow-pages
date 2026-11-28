// Makes the tall (phone) trailer from the wide one: the wide video sits in the middle of tall-frame.html.
//   node mascot/film/meet-pip-trailer/tall.js   (after render.js has made final/meet-pip-trailer-wide.mp4)
const path = require('path'), { execFileSync } = require('child_process'), { chromium } = require('playwright');
const dir = __dirname, fin = path.join(dir, 'final');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.route('http://film.test/**', (r) => r.fulfill({ path: path.join(dir, decodeURIComponent(new URL(r.request().url()).pathname)) }));
  await p.goto('http://film.test/tall-frame.html'); await p.evaluate(() => document.fonts.ready);
  const frame = path.join(fin, '.tall-frame.png'); await p.screenshot({ path: frame }); await b.close();
  const out = path.join(fin, 'meet-pip-trailer-tall.mp4');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-loop', '1', '-framerate', '30', '-i', frame, '-i', path.join(fin, 'meet-pip-trailer-wide.mp4'),
    '-filter_complex', '[1:v]scale=1080:608[v];[0:v][v]overlay=0:656:shortest=1,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18',
    '-c:a', 'copy', '-movflags', '+faststart', '-shortest', out]);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', '36.5', '-i', out, '-frames:v', '1', path.join(fin, 'meet-pip-trailer-tall-cover.png')]);
  require('fs').unlinkSync(frame); console.log('written', out);
})();

/* The 2027 airshow calendar as one picture for social media: May to October together, in three columns, with
   the same highlights as the calendar sheets (purple: a full guide on the site, teal: free to watch, both: a
   purple to teal fade). The show list comes from the calendar sheets (posters-src/planning.js), so it always
   matches them.

     node social-src/calendar-post.js

   Writes social/calendar/2027-airshow-calendar-post.jpg   1080 x 1350, for Instagram and Facebook posts
          social/calendar/2027-airshow-calendar-story.jpg  1080 x 1920, for Instagram and Facebook stories
   Needs Playwright, Pillow and fonts.googleapis.com. */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'social', 'calendar');
const PHOTO = 'home-img/v2/hero-arrows-riat23.jpg';

const plan = require(path.join(ROOT, 'posters-src', 'planning.js'))({ C: {}, W: 1000, H: 1414, HF: '', BF: '', r1: x => x, esc: x => x, fs, path, ROOT, MIME: {}, copy: () => '' });
const { M, rows } = plan.calendar(), WASH = plan.wash;
const r1 = n => Math.round(n * 10) / 10;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

/* three columns: try every pair of split points and keep the most even one. Splitting inside a month costs a
   "continued" heading, and leaving fewer than three of a month's shows on either side of a split is avoided. */
function columns() {
  const dated = rows.filter(r => r.date !== 'tbc'), items = []; let last = -1;
  dated.forEach(r => { if (r.m !== last) { items.push({ head: M[r.m], u: 1.4, m: r.m }); last = r.m; } items.push(Object.assign({ u: 1 }, r)); });
  const N = items.length;
  const build = (a, b) => [items.slice(0, a), items.slice(a, b), items.slice(b)].map(col => {
    if (col.length && !col[0].head) col = [{ head: M[col[0].m], cont: true, u: 1.4 }].concat(col);
    return col;
  });
  const left = i => { let n = 0; for (let k = i - 1; k >= 0 && !items[k].head; k--) n++; return n; };
  const right = i => { let n = 0; for (let k = i; k < N && !items[k].head; k++) n++; return n; };
  const pen = i => { if (items[i].head) return 0; if (items[i - 1].head) return 99; const l = left(i), r = right(i); return 0.6 + (l < 3 || r < 3 ? 8 : 0); };
  let best = null;
  for (let a = 2; a < N - 2; a++) for (let b = a + 2; b < N - 1; b++) {
    const cols = build(a, b), size = Math.max.apply(null, cols.map(c => c.reduce((x, y) => x + y.u, 0)));
    const cost = size + pen(a) + pen(b);
    if (!best || cost < best.cost) best = { cost, cols };
  }
  return best.cols;
}

function page(w, h, story) {
  const cols = columns(), later = rows.filter(r => r.date === 'tbc');
  const units = Math.max.apply(null, cols.map(c => c.reduce((a, b) => a + b.u, 0)));
  const photoH = story ? 380 : 230, head = story ? 230 : 150, foot = story ? 210 : 140, gap = story ? 30 : 14;
  const laterH = later.length ? (story ? 110 : 62) : 0, top = photoH + head + gap;
  /* the list runs from under the title to just above the dates still to come box */
  const listH = h - top - foot - gap - laterH - (laterH ? gap : 0);
  const lh = Math.floor(listH / units * 10) / 10, fz = Math.min(story ? 19 : 18, lh * 0.6);
  const row = r => {
    const bg = r.feat && r.free ? `linear-gradient(90deg,${WASH.purple} 25%,${WASH.teal} 95%)` : r.feat ? WASH.purple : r.free ? WASH.teal : 'transparent';
    return `<div class="r" style="height:${r1(lh - 2)}px;background:${bg}"><b>${esc(r.date)}</b><span class="n">${esc(r.name)}</span></div>`;
  };
  const colHtml = cols.map(c => '<div class="col">' + c.map(it => it.head ? `<div class="m" style="height:${lh * 1.4}px">${esc(it.head)}${it.cont ? ' <i>continued</i>' : ''}</div>` : row(it)).join('') + '</div>').join('');
  const img = fs.readFileSync(path.join(ROOT, PHOTO)).toString('base64');
  const pip = fs.readFileSync(path.join(ROOT, 'social', 'pip-hello.png')).toString('base64');
  return `<!DOCTYPE html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow:wght@500;600;700&family=Barlow+Condensed:wght@700;800&display=swap">
<style>
*{box-sizing:border-box;margin:0}
body{width:${w}px;height:${h}px;overflow:hidden;background:#fff;font-family:Barlow,Arial,sans-serif;color:#1A2731;position:relative}
.ph{position:absolute;left:0;top:0;width:${w}px;height:${photoH}px;background:url(data:image/jpeg;base64,${img}) center 40%/cover}
.ph:after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(14,33,49,0) 30%,#0E2131)}
.hd{position:absolute;left:0;top:${photoH - 2}px;width:${w}px;height:${head}px;background:#0E2131;padding:0 48px}
.hd h1{font-family:'Barlow Condensed';font-weight:800;color:#F8F4EA;font-size:${story ? 118 : 84}px;line-height:.95;text-transform:uppercase;margin-top:${story ? -40 : -34}px;white-space:nowrap}
.hd p{color:#FFC23A;font-weight:700;font-size:${story ? 34 : 26}px;margin-top:${story ? 18 : 10}px}
.body{position:absolute;left:36px;right:36px;top:${top}px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 18px}
.m{display:flex;align-items:center;padding:0 12px;background:#ECEFF2;border-radius:8px;font-family:'Barlow Condensed';font-weight:800;color:#13293C;font-size:${fz * 1.2}px;letter-spacing:.04em;text-transform:uppercase}
.m i{font-style:normal;font-family:Barlow;font-weight:600;font-size:.62em;letter-spacing:0;text-transform:none;color:#5A6873;margin-left:8px}
.r{display:flex;align-items:center;gap:8px;padding:0 8px;border-radius:6px;font-size:${fz}px;white-space:nowrap;margin:1px 0}
.r b{flex:none;width:${fz * 4.3}px;color:#13293C;font-weight:700;white-space:nowrap;overflow:hidden}
.r .n{flex:1;min-width:0;font-weight:500}
.later{position:absolute;left:36px;right:36px;bottom:${foot + gap}px;height:${laterH}px;display:flex;align-items:center;background:#F1F4F6;border-radius:12px;padding:${story ? '18px 22px' : '10px 16px'};font-size:${story ? 22 : 15}px;line-height:1.35}
.later b{flex:none;white-space:nowrap;margin-right:12px !important;font-family:'Barlow Condensed';font-weight:700;color:#13293C;font-size:1.2em;margin-right:6px}
.ft{position:absolute;left:0;bottom:0;width:${w}px;height:${foot}px;background:#F8F4EA;display:flex;align-items:center;gap:${story ? 22 : 16}px;padding:0 ${story ? 56 : 40}px}
.ft img{width:${story ? 150 : 104}px;height:${story ? 150 : 104}px}
.ft .t b{display:block;font-family:'Barlow Condensed';font-weight:700;color:#13293C;font-size:${story ? 46 : 34}px;line-height:1}
.ft .t span{display:block;font-weight:600;color:#13293C;font-size:${story ? 28 : 21}px;margin-top:4px}
.key{margin-left:auto;display:grid;gap:${story ? 10 : 5}px;font-weight:600;font-size:${story ? 22 : 16}px;color:#13293C}
.key div{display:flex;align-items:center;gap:10px}
.key i{display:inline-block;width:${story ? 40 : 30}px;height:${story ? 24 : 18}px;border-radius:5px}
</style></head><body>
<div class="ph"></div>
<div class="hd"><h1>2027 UK airshows</h1><p>Every show in my calendar, May to October. Save it for later.</p></div>
<div class="body">${colHtml}</div>
${later.length ? `<div class="later"><b>Dates still to come</b><span>${esc(later.map(r => r.name).join(', '))}</span></div>` : ''}
<div class="ft"><img src="data:image/png;base64,${pip}" alt=""><div class="t"><b>Pip’s airshow tips</b><span>ukairshowguide.co.uk</span></div>
<div class="key"><div><i style="background:${WASH.purple}"></i>Full guide on my site</div><div><i style="background:${WASH.teal}"></i>Free to watch</div><div><i style="background:linear-gradient(90deg,${WASH.purple} 25%,${WASH.teal} 95%)"></i>Both</div></div></div>
<script>
/* shrink any show name that is too long for its column, so nothing is cut off */
document.fonts.ready.then(function () {
  document.querySelectorAll('.r .n, .r b, .hd h1').forEach(function (el) {
    var fs = parseFloat(getComputedStyle(el).fontSize);
    while (el.scrollWidth > el.clientWidth + 0.5 && fs > 8) { fs -= 0.5; el.style.fontSize = fs + 'px'; }
  });
  document.body.dataset.ready = 1;
});
</script></body></html>`;
}

(async () => {
  const { chromium } = require('playwright');
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  for (const [name, w, h, story] of [['2027-airshow-calendar-post', 1080, 1350, false], ['2027-airshow-calendar-story', 1080, 1920, true]]) {
    const pg = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    await pg.setContent(page(w, h, story), { waitUntil: 'networkidle' });
    await pg.waitForFunction(() => document.body.dataset.ready === '1');
    const big = path.join(OUT, name + '@2x.png');
    await pg.screenshot({ path: big });
    await pg.close();
    /* render at double size, then scale down, so the small text stays crisp */
    const file = path.join(OUT, name + '.jpg');
    const r = spawnSync('python3', ['-c', `from PIL import Image\nim=Image.open(${JSON.stringify(big)}).convert('RGB')\nim.resize((${w},${h}),Image.LANCZOS).save(${JSON.stringify(file)},quality=93,optimize=True)`], { encoding: 'utf8' });
    if (r.status) throw new Error(r.stderr);
    fs.unlinkSync(big);
    console.log('wrote', path.relative(ROOT, file), Math.round(fs.statSync(file).size / 1024) + ' KB');
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });

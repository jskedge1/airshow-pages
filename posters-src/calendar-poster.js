/* The 2027 UK airshow calendar as one wall poster: every show from May to October, each month under one of
   Jack's photos, with the show, its county and the same highlights as the calendar sheets (purple: a full guide
   on the site, teal: free to watch, both: a purple to teal fade). The show list comes from the calendar sheets
   (posters-src/planning.js), so it always matches them.

     node posters-src/calendar-poster.js

   Writes posters/calendar/2027-airshow-calendar-poster.pdf   A3 portrait for printing (also scales to A2)
          posters/calendar/2027-airshow-calendar-poster.jpg   3508 x 4961, A3 at 300 dots per inch
          posters/calendar/thumb/2027-airshow-calendar-poster.jpg   a small copy for the gallery page
   Needs Playwright, Pillow and fonts.googleapis.com. */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'posters', 'calendar');
const W = 1240, H = 1754;   /* the A paper shape, in page pixels */

const plan = require(path.join(ROOT, 'posters-src', 'planning.js'))({ C: {}, W: 1000, H: 1414, HF: '', BF: '', r1: x => x, esc: x => x, fs, path, ROOT, MIME: {}, copy: () => '' });
const { M, rows } = plan.calendar(), WASH = plan.wash;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const r1 = n => Math.round(n * 10) / 10;
const data = f => 'data:' + ({ '.jpg': 'image/jpeg', '.webp': 'image/webp', '.png': 'image/png' })[path.extname(f).toLowerCase()] + ';base64,' + fs.readFileSync(path.join(ROOT, f)).toString('base64');

/* the photo over each month: all Jack's own, none used twice. [file, which part of the photo to show] */
const MONTH_PHOTO = [
  ['camping-layout/img/ee7fdc69f7cce9d7.webp', 'center 55%'],     /* May: the Beech 18 at Old Warden */
  ['camping-layout/img/p-5cb447674bcb25.webp', 'center 45%'],     /* June: the Wildcat at Duxford */
  ['home-img/v2/hero-arrows-riat18.jpg', 'center 40%'],           /* July: the Red Arrows at RIAT */
  ['camping-layout/img/19d94005ffd0de48.webp', 'center 45%'],     /* August: the Memorial Flight */
  ['camping-layout/img/efcf15b014547919.webp', 'center 45%'],     /* September: the Spitfire in invasion stripes */
  ['camping-layout/img/29db0b2a05f4c004.webp', 'center 35%']      /* October: the crowd and Hurricanes at Little Gransden */
];
const HERO = 'home-img/v2/hero-arrows-riat23.jpg';

function page() {
  const dated = rows.filter(r => r.date !== 'tbc'), later = rows.filter(r => r.date === 'tbc');
  const months = M.map((name, m) => ({ m, name, list: dated.filter(r => r.m === m) })).filter(x => x.list.length);
  /* two columns of months, split where the number of lines is most even */
  let best = null;
  for (let k = 1; k < months.length; k++) {
    const a = months.slice(0, k), b = months.slice(k), size = c => c.reduce((n, x) => n + x.list.length + 3.4, 0);
    const d = Math.abs(size(a) - size(b));
    if (!best || d < best.d) best = { d, cols: [a, b] };
  }
  const cols = best.cols, units = Math.max.apply(null, cols.map(c => c.reduce((n, x) => n + x.list.length, 0)));
  const bands = Math.max.apply(null, cols.map(c => c.length));
  const top = 392, bottom = H - 150 - (later.length ? 74 : 0) - 26, bandH = 84, gap = 20;
  const lh = r1((bottom - top - bands * (bandH + 10) - (bands - 1) * gap) / units), fz = r1(Math.min(19, lh * 0.6));
  const tint = r => r.feat && r.free ? `linear-gradient(90deg,${WASH.purple} 30%,${WASH.teal} 95%)` : r.feat ? WASH.purple : r.free ? WASH.teal : 'transparent';
  const colHtml = cols.map(c => '<div class="col">' + c.map(mo => {
    const [img, pos] = MONTH_PHOTO[mo.m];
    return `<section class="mo"><div class="band" style="background-image:url(${data(img)});background-position:${pos}"><h2>${esc(mo.name)}</h2><span>${mo.list.length} ${mo.list.length === 1 ? 'show' : 'shows'}</span></div>` +
      mo.list.map(r => `<div class="r" style="height:${r1(lh - 2)}px;background:${tint(r)}"><b>${esc(r.date)}</b><span class="n">${esc(r.name)}</span><span class="w">${esc(r.where)}</span></div>`).join('') + '</section>';
  }).join('') + '</div>').join('');
  return `<!DOCTYPE html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow:wght@500;600;700&family=Barlow+Condensed:wght@700;800&display=swap">
<style>
@page{size:A3 portrait;margin:0}
*{box-sizing:border-box;margin:0}
html,body{width:${W}px;height:${H}px}
body{overflow:hidden;background:#fff;font-family:Barlow,Arial,sans-serif;color:#1A2731;position:relative;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.hero{position:absolute;left:0;top:0;width:${W}px;height:270px;background:url(${data(HERO)}) center 45%/cover}
.hero:after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(14,33,49,0) 25%,#0E2131)}
.hd{position:absolute;left:0;top:268px;width:${W}px;height:106px;background:#0E2131;padding:0 60px}
.hd h1{position:absolute;left:60px;right:60px;overflow:hidden;bottom:66px;font-family:'Barlow Condensed';font-weight:800;color:#F8F4EA;font-size:128px;line-height:.9;text-transform:uppercase;white-space:nowrap}
.hd h1 em{font-style:normal;color:#A9E3E0}
.hd p{position:absolute;left:60px;bottom:24px;color:#FFC23A;font-weight:700;font-size:30px}
.body{position:absolute;left:50px;right:50px;top:${top}px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 34px}
.mo{margin-bottom:${gap}px}
.band{position:relative;height:${bandH}px;border-radius:12px;background-size:cover;overflow:hidden;display:flex;align-items:flex-end;justify-content:space-between;padding:0 18px 10px;margin-bottom:10px}
.band:before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(14,33,49,.82) 0%,rgba(14,33,49,.35) 55%,rgba(14,33,49,.1) 100%)}
.band h2{position:relative;font-family:'Barlow Condensed';font-weight:800;font-size:54px;line-height:.9;color:#fff;text-transform:uppercase;letter-spacing:.02em}
.band span{position:relative;font-weight:700;font-size:17px;color:#fff;background:rgba(14,33,49,.55);padding:3px 10px;border-radius:20px}
.r{display:flex;align-items:center;gap:10px;padding:0 10px;border-radius:7px;font-size:${fz}px;white-space:nowrap;margin:1px 0}
.r b{flex:none;width:${r1(fz * 4.6)}px;color:#13293C;font-weight:700;overflow:hidden}
.r .n{flex:1;min-width:0;font-weight:600;overflow:hidden}
.r .w{flex:none;width:${r1(fz * 7.4)}px;text-align:right;color:#5A6873;font-weight:500;font-size:.86em;overflow:hidden}
.later{position:absolute;left:50px;right:50px;bottom:176px;height:64px;background:#F1F4F6;border-radius:12px;display:flex;align-items:center;gap:14px;padding:0 20px;font-size:18px}
.later b{flex:none;font-family:'Barlow Condensed';font-weight:700;color:#13293C;font-size:24px}
.ft{position:absolute;left:0;bottom:0;width:${W}px;height:150px;background:#F8F4EA;display:flex;align-items:center;gap:20px;padding:0 56px}
.ft img{width:124px;height:124px}
.ft .t b{display:block;font-family:'Barlow Condensed';font-weight:700;color:#13293C;font-size:42px;line-height:1}
.ft .t span{display:block;font-weight:600;color:#13293C;font-size:24px;margin-top:4px}
.ft .t{flex:1;min-width:0}
.ft .t small{display:block;font-weight:500;color:#5A6873;font-size:15px;margin-top:6px}
.key{margin-left:auto;flex:none;white-space:nowrap;display:grid;gap:7px;font-weight:600;font-size:19px;color:#13293C}
.key div{display:flex;align-items:center;gap:12px}
.key i{display:inline-block;width:40px;height:22px;border-radius:6px}
</style></head><body>
<div class="hero"></div>
<div class="hd"><h1>2027 UK airshow <em>calendar</em></h1><p>Every show in my calendar, May to October. Circle the ones you want.</p></div>
<div class="body">${colHtml}</div>
${later.length ? `<div class="later"><b>Dates still to come</b><span>${esc(later.map(r => r.name + ' (' + M[r.m] + ')').join(', '))}</span></div>` : ''}
<div class="ft"><img src="${data('social/pip-hello.png')}" alt=""><div class="t"><b>Pip’s airshow tips</b><span>ukairshowguide.co.uk</span><small>Checked December 2026. Dates can change, so check each show’s own website. Not running in 2027: Old Buckenham, Hampshire Air Festival.</small></div>
<div class="key"><div><i style="background:${WASH.purple}"></i>Full guide on my site</div><div><i style="background:${WASH.teal}"></i>Free to watch</div><div><i style="background:linear-gradient(90deg,${WASH.purple} 30%,${WASH.teal} 95%)"></i>Both</div></div></div>
<script>
/* shrink anything too long for its space, so nothing is cut off */
document.fonts.ready.then(function () {
  document.querySelectorAll('.r .n, .r b, .r .w, .hd h1, .later span, .ft small').forEach(function (el) {
    var fs = parseFloat(getComputedStyle(el).fontSize);
    while (el.scrollWidth > el.clientWidth + 0.5 && fs > 7) { fs -= 0.5; el.style.fontSize = fs + 'px'; }
  });
  document.body.dataset.ready = 1;
});
</script></body></html>`;
}

(async () => {
  const { chromium } = require('playwright');
  fs.mkdirSync(path.join(OUT, 'thumb'), { recursive: true });
  const html = page(), browser = await chromium.launch();
  /* the picture: drawn at A3, 300 dots per inch */
  const pg = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 3508 / W });
  await pg.setContent(html, { waitUntil: 'networkidle' });
  await pg.waitForFunction(() => document.body.dataset.ready === '1');
  const png = path.join(OUT, 'poster.png'), jpg = path.join(OUT, '2027-airshow-calendar-poster.jpg');
  await pg.screenshot({ path: png });
  /* the PDF: text stays sharp at any size; the page is scaled to fill A3 exactly */
  const pdf = path.join(OUT, '2027-airshow-calendar-poster.pdf');
  await pg.emulateMedia({ media: 'print' });
  await pg.pdf({ path: pdf, width: '297mm', height: '420mm', printBackground: true, scale: (297 / 25.4 * 96) / W, pageRanges: '1' });
  await browser.close();
  const py = `from PIL import Image\nim=Image.open(${JSON.stringify(png)}).convert('RGB')\nim=im.resize((3508,4961),Image.LANCZOS)\nim.save(${JSON.stringify(jpg)},quality=92,optimize=True)\nim.resize((620,877),Image.LANCZOS).save(${JSON.stringify(path.join(OUT, 'thumb', '2027-airshow-calendar-poster.jpg'))},quality=84,optimize=True)`;
  const r = spawnSync('python3', ['-c', py], { encoding: 'utf8' });
  if (r.status) throw new Error(r.stderr);
  fs.unlinkSync(png);
  [jpg, pdf].forEach(f => console.log('wrote', path.relative(ROOT, f), Math.round(fs.statSync(f).size / 1024) + ' KB'));
})().catch(e => { console.error(e); process.exit(1); });

// Builds the aircraft fact posters as JPEGs (A4 portrait at 300 dpi) and one combined PDF.
// Run from the repo root: node posters/build.js
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const aircraft = require('./aircraft');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(__dirname, 'jpg');
const W = 1240, H = 1754; // CSS px, A4 ratio; rendered at 2x = 2480 x 3508
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const logo = 'data:image/png;base64,' + fs.readFileSync(path.join(ROOT, 'brand/ukag-header-logo.png')).toString('base64');

const css = `
:root{--navy:#13293C;--deep:#0B1B29;--teal:#32B4AF;--red:#D74949;--paper:#F4F6F8}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:var(--deep)}
body{font-family:'Barlow',Arial,sans-serif;color:#fff;display:flex;flex-direction:column}
.hero{position:relative;height:930px;flex:none}
.hero img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.hero:after{content:'';position:absolute;inset:0;background:
  linear-gradient(180deg,rgba(11,27,41,.55) 0,rgba(11,27,41,0) 190px),
  linear-gradient(180deg,rgba(11,27,41,0) 50%,rgba(11,27,41,.8) 72%,rgba(11,27,41,.94) 86%,var(--deep) 100%)}
.top{position:absolute;z-index:2;top:46px;left:64px;right:64px;display:flex;justify-content:space-between;align-items:center}
.tag{font:700 22px 'Barlow Condensed';letter-spacing:.2em;text-transform:uppercase;background:var(--teal);color:var(--deep);padding:10px 20px 9px}
.num{font:700 24px 'Barlow Condensed';letter-spacing:.12em;background:rgba(11,27,41,.82);padding:9px 18px 8px}
.num b{color:var(--teal)}
.title{position:absolute;z-index:2;left:64px;right:64px;bottom:8px}
.kicker{text-shadow:0 2px 12px rgba(0,0,0,.6);font:700 28px 'Barlow Condensed';letter-spacing:.16em;text-transform:uppercase;color:var(--teal)}
.kicker span{color:#fff;opacity:.55;margin:0 12px}
h1{font:800 200px/0.9 'Barlow Condensed';text-transform:uppercase;letter-spacing:-.01em;margin-top:10px;white-space:nowrap;text-shadow:0 4px 30px rgba(0,0,0,.35)}
.bar{display:flex;gap:10px;margin-top:22px}.bar i{height:8px;width:150px;background:var(--teal)}.bar i+i{width:50px;background:var(--red)}
.main{flex:1;padding:34px 64px 0;display:flex;flex-direction:column}
.stats{display:grid;grid-template-columns:repeat(4,1fr);border-top:2px solid rgba(255,255,255,.14);border-bottom:2px solid rgba(255,255,255,.14)}
.stat{padding:20px 22px 20px 0}.stat+.stat{padding-left:24px;border-left:2px solid rgba(255,255,255,.14)}
.stat small{display:block;font:700 19px 'Barlow Condensed';letter-spacing:.16em;text-transform:uppercase;color:var(--teal)}
.stat strong{display:block;font:700 37px/1.1 'Barlow Condensed';margin-top:6px}
h2{font:800 40px 'Barlow Condensed';letter-spacing:.06em;text-transform:uppercase;margin:34px 0 16px}
h2 em{font-style:normal;color:var(--red)}
ol{list-style:none;display:flex;flex-direction:column;gap:17px}
li{display:grid;grid-template-columns:62px 1fr;align-items:baseline;font:500 26px/1.36 'Barlow';color:#E3EBF1}
li b{font:800 30px 'Barlow Condensed';color:var(--teal)}
footer{flex:none;margin:0 64px;padding:22px 0 30px;border-top:2px solid rgba(255,255,255,.14);display:flex;justify-content:space-between;align-items:center}
footer img{height:64px}
footer span{font:700 24px 'Barlow Condensed';letter-spacing:.14em;text-transform:uppercase;opacity:.8}
`;

function page(a, i) {
  const photo = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(ROOT, a.photo)).toString('base64');
  return `<!doctype html><html><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow:wght@500;600&family=Barlow+Condensed:wght@700;800&display=block" rel="stylesheet">
<style>${css}</style></head><body>
<div class="hero"><img src="${photo}" style="object-position:${a.pos}" alt="">
  <div class="top"><div class="tag">Aircraft fact file</div><div class="num"><b>${String(i + 1).padStart(2, '0')}</b> / ${String(aircraft.length).padStart(2, '0')}</div></div>
  <div class="title"><div class="kicker">${esc(a.maker)}<span>/</span>${esc(a.role)}</div><h1>${esc(a.name)}</h1><div class="bar"><i></i><i></i></div></div>
</div>
<div class="main">
  <div class="stats">${a.stats.map(([k, v]) => `<div class="stat"><small>${esc(k)}</small><strong>${esc(v)}</strong></div>`).join('')}</div>
  <h2>Did you know<em>?</em></h2>
  <ol>${a.facts.map((f, n) => `<li><b>${String(n + 1).padStart(2, '0')}</b><span>${esc(f)}</span></li>`).join('')}</ol>
</div>
<footer><img src="${logo}" alt="UK Airshow Guide"><span>ukairshowguide.co.uk</span></footer>
</body></html>`;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  const pg = await ctx.newPage();
  const pngs = [];
  for (const [i, a] of aircraft.entries()) {
    await pg.setContent(page(a, i), { waitUntil: 'networkidle' });
    await pg.evaluate(() => document.fonts.ready);
    // Shrink the title until it fits the width, and report any content that overflows the poster.
    const info = await pg.evaluate(() => {
      const h = document.querySelector('h1'), max = h.parentElement.clientWidth;
      let s = 200; while (h.scrollWidth > max && s > 80) { s -= 4; h.style.fontSize = s + 'px'; }
      const ol = document.querySelector('ol').getBoundingClientRect(), ft = document.querySelector('footer').getBoundingClientRect();
      // Spread the facts out to use any spare space above the footer.
      const list = document.querySelector('ol'), spare = ft.top - ol.bottom - 24;
      if (spare > 0) list.style.gap = Math.min(17 + spare / 4, 48) + 'px';
      const ol2 = list.getBoundingClientRect();
      return { size: s, gap: Math.round(ft.top - ol2.bottom), fonts: document.fonts.check('800 20px "Barlow Condensed"') };
    });
    const file = path.join(OUT, `${String(i + 1).padStart(2, '0')}-${a.id}.jpg`);
    await pg.screenshot({ path: file, type: 'jpeg', quality: 90 });
    pngs.push(file);
    console.log(path.basename(file), info);
  }
  // Combined PDF, one poster per A4 page.
  const html = `<!doctype html><html><head><style>@page{size:A4;margin:0}body{margin:0}img{display:block;width:210mm;height:297mm;page-break-after:always}</style></head><body>${
    pngs.map(f => `<img src="data:image/jpeg;base64,${fs.readFileSync(f).toString('base64')}">`).join('')}</body></html>`;
  await pg.setContent(html, { waitUntil: 'load' });
  await pg.pdf({ path: path.join(__dirname, 'aircraft-fact-posters.pdf'), format: 'A4', printBackground: true });
  await browser.close();
})();

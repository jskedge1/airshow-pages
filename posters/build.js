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
const pad = n => String(n).padStart(2, '0');
const logo = 'data:image/png;base64,' + fs.readFileSync(path.join(ROOT, 'brand/ukag-header-logo.png')).toString('base64');

// Simple line icons for the four stats, in the same order as each aircraft's stats.
const icons = [
  '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  '<path d="M3.5 18a8.5 8.5 0 1 1 17 0"/><path d="M12 18l4.5-6.5"/><circle cx="12" cy="18" r="1.2"/>',
  '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M12 10c0-4 2.5-6 5-5.2M14 12c4 0 6 2.5 5.2 5M12 14c0 4-2.5 6-5 5.2M10 12c-4 0-6-2.5-5.2-5"/>',
  '<circle cx="12" cy="7.5" r="3.8"/><path d="M4.5 21c0-4.4 3.4-7.2 7.5-7.2s7.5 2.8 7.5 7.2"/>',
].map(d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`);

const css = `
:root{--navy:#13293C;--deep:#0A1926;--teal:#32B4AF;--red:#D74949;--fs:22px}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:var(--deep)}
body{font-family:'Barlow',Arial,sans-serif;color:#fff;display:flex;flex-direction:column;position:relative;
  background:radial-gradient(900px 500px at 100% 100%,rgba(50,180,175,.13),transparent 70%),
  linear-gradient(rgba(255,255,255,.028) 1px,transparent 1px) 0 0/40px 40px,
  linear-gradient(90deg,rgba(255,255,255,.028) 1px,transparent 1px) 0 0/40px 40px,var(--deep)}

/* Photo with a camera viewfinder frame */
.hero{position:relative;height:850px;flex:none;overflow:hidden}
.hero>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:contrast(1.06) saturate(1.08)}
.hero:after{content:'';position:absolute;inset:0;background:
  radial-gradient(120% 80% at 50% 35%,transparent 55%,rgba(10,25,38,.45) 100%),
  linear-gradient(180deg,rgba(10,25,38,.6) 0,rgba(10,25,38,0) 200px),
  linear-gradient(180deg,rgba(10,25,38,0) 46%,rgba(10,25,38,.78) 68%,rgba(10,25,38,.95) 84%,var(--deep) 100%)}
.vf{position:absolute;z-index:2;inset:116px 40px 350px;pointer-events:none}
.vf i{position:absolute;width:54px;height:54px;border:0 solid rgba(255,255,255,.85)}
.vf i:nth-child(1){top:0;left:0;border-width:3px 0 0 3px}.vf i:nth-child(2){top:0;right:0;border-width:3px 3px 0 0}
.vf i:nth-child(3){bottom:0;left:0;border-width:0 0 3px 3px}.vf i:nth-child(4){bottom:0;right:0;border-width:0 3px 3px 0}
.top{position:absolute;z-index:3;top:42px;left:40px;right:40px;display:flex;justify-content:space-between;align-items:center}
.tag{display:flex;align-items:center;gap:14px;font:700 21px 'Barlow Condensed';letter-spacing:.22em;text-transform:uppercase}
.tag b{background:var(--teal);color:var(--deep);padding:10px 18px 9px}
.tag span{opacity:.9;text-shadow:0 1px 8px rgba(0,0,0,.6)}
.num{font:800 22px 'Barlow Condensed';letter-spacing:.14em;background:rgba(10,25,38,.85);padding:10px 18px 9px;border-left:4px solid var(--red)}
.num b{color:var(--teal)}

/* Logo style swoosh */
.swoosh{position:absolute;z-index:1;left:0;bottom:0;width:100%;height:290px}

.title{position:absolute;z-index:3;left:64px;right:64px;bottom:16px}
.role{display:flex;align-items:center;gap:16px;font:700 22px 'Barlow Condensed';letter-spacing:.18em;text-transform:uppercase;margin-bottom:14px}
.role b{background:var(--red);padding:7px 14px 6px}
.role span{color:var(--teal);text-shadow:0 1px 10px rgba(0,0,0,.7)}
.t1{font:800 96px/0.86 'Barlow Condensed';text-transform:uppercase;color:transparent;-webkit-text-stroke:3px #fff;white-space:nowrap;letter-spacing:.01em}
.t2{font:800 184px/0.86 'Barlow Condensed';text-transform:uppercase;white-space:nowrap;letter-spacing:-.005em;text-shadow:0 6px 40px rgba(0,0,0,.45)}

/* Stats */
.main{flex:1;min-height:0;padding:26px 64px 0;display:flex;flex-direction:column}
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
.stat{display:flex;gap:14px;align-items:flex-start;padding:16px 14px 16px 16px;background:rgba(255,255,255,.045);border-top:4px solid var(--teal)}
.stat svg{width:38px;height:38px;flex:none;color:var(--teal);margin-top:2px}
.stat small{display:block;font:700 17px 'Barlow Condensed';letter-spacing:.16em;text-transform:uppercase;color:#9FB3C2}
.stat strong{display:block;font:700 30px/1.08 'Barlow Condensed';margin-top:5px}

/* Facts */
h2{display:flex;align-items:center;gap:20px;font:800 36px 'Barlow Condensed';letter-spacing:.08em;text-transform:uppercase;margin:24px 0 14px}
h2 em{font-style:normal;color:var(--red)}
h2:after{content:'';flex:1;height:2px;background:linear-gradient(90deg,rgba(255,255,255,.25),transparent)}
.lead{position:relative;padding:18px 28px 18px 30px;background:linear-gradient(90deg,rgba(50,180,175,.2),rgba(50,180,175,.03));border-left:6px solid var(--teal)}
.lead small{display:block;font:800 17px 'Barlow Condensed';letter-spacing:.2em;color:var(--teal);margin-bottom:4px}
.lead p{font:600 calc(var(--fs) + 4px)/1.3 'Barlow';color:#fff}
.grid{flex:1;display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:1fr;gap:14px;margin:14px 0 24px}
.card{position:relative;padding:16px 22px 16px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.09)}
.card b{display:block;font:800 44px/1 'Barlow Condensed';color:transparent;-webkit-text-stroke:1.6px var(--teal);margin-bottom:6px}
.card p{font:500 var(--fs)/1.36 'Barlow';color:#DCE6EE}
.card:after{content:'';position:absolute;right:-1px;top:-1px;width:26px;height:26px;border-top:3px solid var(--red);border-right:3px solid var(--red)}

footer{flex:none;margin:0 64px;padding:18px 0 26px;border-top:2px solid rgba(255,255,255,.12);display:flex;justify-content:space-between;align-items:center}
footer img{height:62px}
footer span{text-align:right;font:700 23px 'Barlow Condensed';letter-spacing:.14em;text-transform:uppercase}
footer span small{display:block;font:600 16px 'Barlow Condensed';letter-spacing:.2em;color:var(--teal);margin-bottom:3px}
.base{position:absolute;left:0;right:0;bottom:0;height:8px;background:linear-gradient(90deg,var(--teal) 0 70%,var(--red) 70% 100%)}
`;

function page(a, i) {
  const photo = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(ROOT, a.photo)).toString('base64');
  const [lead, ...rest] = a.facts;
  return `<!doctype html><html><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow:wght@500;600&family=Barlow+Condensed:wght@600;700;800&display=block" rel="stylesheet">
<style>${css}</style></head><body>
<div class="hero"><img src="${photo}" style="object-position:${a.pos}" alt="${esc(a.name)}">
  <div class="vf"><i></i><i></i><i></i><i></i></div>
  <svg class="swoosh" viewBox="0 0 1240 330" preserveAspectRatio="none">
    <path d="M-20 330 C 380 300 820 240 1260 70 L1260 96 C 820 262 380 318 -20 342 Z" fill="#32B4AF" opacity=".9"/>
    <path d="M-20 300 C 400 272 840 206 1260 30 L1260 44 C 840 222 400 284 -20 308 Z" fill="#D74949" opacity=".85"/>
  </svg>
  <div class="top"><div class="tag"><b>Aircraft fact file</b><span>UK Airshow Guide</span></div><div class="num"><b>${pad(i + 1)}</b> / ${pad(aircraft.length)}</div></div>
  <div class="title"><div class="role"><b>${esc(a.role)}</b><span>${esc(a.maker)}</span></div><div class="t1">${esc(a.top)}</div><div class="t2">${esc(a.big)}</div></div>
</div>
<div class="main">
  <div class="stats">${a.stats.map(([k, v], n) => `<div class="stat">${icons[n]}<div><small>${esc(k)}</small><strong>${esc(v)}</strong></div></div>`).join('')}</div>
  <h2><span>Did you know<em>?</em></span></h2>
  <div class="lead"><small>TOP FACT</small><p>${esc(lead)}</p></div>
  <div class="grid">${rest.map((f, n) => `<div class="card"><b>${pad(n + 2)}</b><p>${esc(f)}</p></div>`).join('')}</div>
</div>
<footer><img src="${logo}" alt="UK Airshow Guide"><span><small>Spot it at a UK airshow</small>ukairshowguide.co.uk</span></footer>
<div class="base"></div>
</body></html>`;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  const pg = await ctx.newPage();
  const files = [];
  for (const [i, a] of aircraft.entries()) {
    await pg.setContent(page(a, i), { waitUntil: 'networkidle' });
    await pg.evaluate(() => document.fonts.ready);
    const info = await pg.evaluate(() => {
      // Shrink title lines until they fit the width.
      const fit = (el, s) => { const max = el.parentElement.clientWidth; while (el.scrollWidth > max && s > 60) { s -= 4; el.style.fontSize = s + 'px'; } return s; };
      const t2 = fit(document.querySelector('.t2'), 184), t1 = fit(document.querySelector('.t1'), 96);
      // Shrink the fact text if the cards overflow.
      const cards = [...document.querySelectorAll('.card')], root = document.documentElement;
      const over = () => cards.some(c => c.scrollHeight > c.clientHeight + 1) || document.querySelector('.main').scrollHeight > document.querySelector('.main').clientHeight + 1;
      let fs = 22; while (over() && fs > 18) { fs -= 1; root.style.setProperty('--fs', fs + 'px'); }
      return { t1, t2, fs, overflow: over(), fonts: document.fonts.check('800 20px "Barlow Condensed"') };
    });
    const file = path.join(OUT, `${pad(i + 1)}-${a.id}.jpg`);
    await pg.screenshot({ path: file, type: 'jpeg', quality: 90 });
    files.push(file);
    console.log(path.basename(file), info);
  }
  // Combined PDF, one poster per A4 page.
  const html = `<!doctype html><html><head><style>@page{size:A4;margin:0}body{margin:0}img{display:block;width:210mm;height:297mm;page-break-after:always}</style></head><body>${
    files.map(f => `<img src="data:image/jpeg;base64,${fs.readFileSync(f).toString('base64')}">`).join('')}</body></html>`;
  await pg.setContent(html, { waitUntil: 'load' });
  await pg.pdf({ path: path.join(__dirname, 'aircraft-fact-posters.pdf'), format: 'A4', printBackground: true });
  await browser.close();
})();

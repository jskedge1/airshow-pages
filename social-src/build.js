/* Phone lock screen cards and short show videos.

     node social-src/build.js            maker page, all lock screen cards and all videos
     node social-src/build.js --cards    maker page and cards only
     node social-src/build.js --videos   videos only
     node social-src/build.js --only=<slug>  one show (card and video)

   Writes:
     lock-screen-maker.html            the page visitors use to make their own card (pick a show, add where they
                                       parked, the meeting point, gate and flying times, the last train and a phone
                                       number, then save the picture). Self contained; the show list is built in.
     social/cards/<slug>.jpg           a ready made card for each show (1080 x 1920), with the show's own tips
     social/videos/<slug>.mp4          a 15 to 20 second vertical video for each show (1080 x 1920, 30 fps, silent,
                                       so you can add music on Instagram, TikTok or YouTube Shorts)
     social/videos/<slug>-10-days-to-go.mp4   a countdown version for the feature shows
     social/videos/<slug>.jpg          the cover frame of each video
   The show names, places, dates, tips and photos come from posters-src/shows.js and posters-src/guides.js,
   so a change there flows through here on the next build. Needs Playwright, ffmpeg and fonts.googleapis.com. */
const fs = require('fs');
const path = require('path');
const http = require('http');
const { spawn } = require('child_process');
const ROOT = path.join(__dirname, '..');

const C = {
  navy: '#13293C', deep: '#0E2131', navy2: '#1C3850', ink: '#10202F', blue: '#1F4E8C', blueLt: '#2C63AB', teal: '#32B4AF',
  tealDk: '#0E5F5B', tealPale: '#A9E3E0', red: '#D74949', redDk: '#B23535', cream: '#F8F4EA', yellow: '#FFC23A', amber: '#E39A1F',
  glass: '#BFE6F2', purple: '#6950A1', grey: '#8FA3B0', white: '#FFFFFF'
};
const GROUP_NAMES = { feature: 'Shows with a full guide on this site', sea: 'Seaside shows', air: 'Airfields and museums', estate: 'Country houses, fairs and festivals' };

/* ---------- the shows ---------- */
function loadShows() {
  const stub = () => '';
  const r1 = n => Math.round(n * 10) / 10, rng = () => () => 0.5;
  const raw = require(path.join(ROOT, 'posters-src', 'shows.js'))({ C, r1, rng, bands: stub, plane: stub, aircraft: () => ({ parts: [] }), person: stub });
  const DETAILS = require(path.join(ROOT, 'posters-src', 'guides.js')).DETAILS;
  const title = name => name.join(' ').split(' ').map((w, n) => /^(RAF|LAA|&)$/.test(w) || /\d/.test(w) ? w : n && /^(OF|THE|AND|TO|IN|ON|A)$/.test(w) ? w.toLowerCase() : w[0] + w.slice(1).toLowerCase()).join(' ');
  return raw.map(sh => {
    const d = DETAILS[sh.slug];
    return {
      slug: sh.slug, group: sh.group, title: title(sh.name), name: sh.name, sub: sh.sub.replace(/\.$/, ''), tips: sh.tips,
      photo: sh.photo || 'social/img/' + sh.slug + '.jpg', align: sh.align || 'xMidYMid',
      web: d ? d[3] : '', running: sh.slug !== 'old-buckenham'
    };
  });
}

/* the drawn scene stands in for a photo where there is none yet (Bristol): cut from its show poster */
function sceneStandIns(shows) {
  fs.mkdirSync(path.join(ROOT, 'social', 'img'), { recursive: true });
  shows.filter(s => s.photo.startsWith('social/img/')).forEach(s => {
    const src = path.join(ROOT, 'posters', 'shows', s.slug + '.png'), out = path.join(ROOT, s.photo);
    const py = `from PIL import Image\nim=Image.open(${JSON.stringify(src)}).convert('RGB')\nk=im.width/1000\nim.crop((int(46*k),int(46*k),int(954*k),int(774*k))).resize((1600,1283)).save(${JSON.stringify(out)},quality=90)`;
    const r = require('child_process').spawnSync('python3', ['-c', py], { encoding: 'utf8' });
    if (r.status) throw new Error('could not cut the scene for ' + s.slug + ': ' + r.stderr);
  });
}

/* ---------- the card drawing, shared by the maker page and the ready made cards ---------- */
const CARD_JS = String.raw`
(function () {
  var W = 1080, H = 1920, C = __C__;
  var JET = new Path2D('M0-50L6-30 8-10 40 20 40 28 8 22 6 36 18 46 18 50 0 46-18 50-18 46-6 36-8 22-40 28-40 20-8-10-6-30Z');
  var cache = {};
  function load(src) {
    if (!cache[src]) cache[src] = new Promise(function (ok, no) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = no; im.src = src; });
    return cache[src];
  }
  function cover(ctx, im, x, y, w, h, align) {
    var r = w / h, sr = im.naturalWidth / im.naturalHeight, sw, sh, sx = 0, sy = 0;
    if (sr > r) { sh = im.naturalHeight; sw = sh * r; sx = /xMin/.test(align) ? 0 : /xMax/.test(align) ? im.naturalWidth - sw : (im.naturalWidth - sw) / 2; }
    else { sw = im.naturalWidth; sh = sw / r; sy = /YMin/.test(align) ? 0 : /YMax/.test(align) ? im.naturalHeight - sh : (im.naturalHeight - sh) / 2; }
    ctx.drawImage(im, sx, sy, sw, sh, x, y, w, h);
  }
  function wrap(ctx, text, w) {
    var words = String(text).split(' '), lines = [], line = '';
    words.forEach(function (wd) { var t = line ? line + ' ' + wd : wd; if (ctx.measureText(t).width > w && line) { lines.push(line); line = wd; } else line = t; });
    if (line) lines.push(line);
    return lines;
  }
  function round(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  var FIELDS = [['park', 'Where we parked'], ['meet', 'Meeting point'], ['gates', 'Gates open'], ['flying', 'Flying starts'], ['train', 'Last train home'], ['phone', 'If lost, call']];

  /* show: { name: [lines], sub, tips, photo, align }   fields: { park, meet, gates, flying, train, phone } */
  async function draw(canvas, show, fields, base) {
    base = base || '';
    canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext('2d');
    await Promise.all(['800 100px "Barlow Condensed"', '500 40px Barlow', '600 40px Barlow', '700 40px Barlow'].map(function (f) { return document.fonts.load(f); }));
    var photo = await load(base + show.photo), pip = await load(base + 'social/pip-hello.png');
    ctx.fillStyle = C.deep; ctx.fillRect(0, 0, W, H);
    var PH = 860;
    cover(ctx, photo, 0, 0, W, PH, show.align || 'xMidYMid');
    var g = ctx.createLinearGradient(0, PH - 260, 0, PH + 2); g.addColorStop(0, 'rgba(14,33,49,0)'); g.addColorStop(1, C.deep);
    ctx.fillStyle = g; ctx.fillRect(0, PH - 260, W, 262);
    var filled = FIELDS.filter(function (f) { return fields && String(fields[f[0]] || '').trim(); });
    /* lay out, then shrink everything a little at a time until it sits above the phone's own buttons */
    for (var k = 1; k > 0.6; k -= 0.04) {
      var ops = [], y = PH - 40, X = 70, TW = 940;
      ctx.font = '800 100px "Barlow Condensed"';
      var size = Math.min(150 * k, Math.min.apply(null, show.name.map(function (l) { return 100 * TW / ctx.measureText(l).width; })));
      show.name.forEach(function (l, i) { y += (i ? 12 : 0) + size * 0.74; ops.push(['name', l, y, size]); });
      y += 30 * k; ctx.font = '700 ' + (40 * k) + 'px Barlow';
      wrap(ctx, show.sub, TW).forEach(function (l) { y += 50 * k; ops.push(['sub', l, y, 40 * k]); });
      y += 44 * k;
      if (filled.length) {
        var bh = 150 * k;
        filled.forEach(function (f, i) { var col = i % 2, row = Math.floor(i / 2); ops.push(['box', f, X + col * 480, y + row * (bh + 20), 460, bh, k]); });
        y += Math.ceil(filled.length / 2) * (bh + 20);
      } else {
        ctx.font = '500 ' + (42 * k) + 'px Barlow';
        (show.tips || []).forEach(function (t) { var ls = wrap(ctx, t, TW - 70); ops.push(['tip', ls, y, 42 * k]); y += ls.length * 54 * k + 26 * k; });
      }
      if (y < 1600 || k <= 0.64) break;
    }
    ops.forEach(function (o) {
      if (o[0] === 'name') { ctx.font = '800 ' + o[3] + 'px "Barlow Condensed"'; ctx.fillStyle = C.cream; ctx.fillText(o[1], 70, o[2]); }
      if (o[0] === 'sub') { ctx.font = '700 ' + o[3] + 'px Barlow'; ctx.fillStyle = C.yellow; ctx.fillText(o[1], 70, o[2]); }
      if (o[0] === 'tip') {
        ctx.save(); ctx.translate(92, o[2] + o[3] * 0.38); ctx.rotate(Math.PI / 2); ctx.scale(o[3] / 80, o[3] / 80); ctx.fillStyle = C.teal; ctx.fill(JET); ctx.restore();
        ctx.font = '500 ' + o[3] + 'px Barlow'; ctx.fillStyle = C.cream;
        o[1].forEach(function (l, i) { ctx.fillText(l, 140, o[2] + o[3] * 0.82 + i * o[3] * 1.29); });
      }
      if (o[0] === 'box') {
        var f = o[1], x = o[2], yy = o[3], w = o[4], h = o[5], kk = o[6];
        round(ctx, x, yy, w, h, 22); ctx.fillStyle = C.navy2; ctx.fill();
        ctx.font = '600 ' + (30 * kk) + 'px Barlow'; ctx.fillStyle = C.tealPale; ctx.fillText(f[1], x + 26, yy + 50 * kk);
        var v = String(fields[f[0]]).trim(), vs = 50 * kk; ctx.font = '700 ' + vs + 'px Barlow';
        while (ctx.measureText(v).width > w - 52 && vs > 24) { vs -= 2; ctx.font = '700 ' + vs + 'px Barlow'; }
        ctx.fillStyle = C.cream; ctx.fillText(v, x + 26, yy + 112 * kk);
      }
    });
    /* who made it, kept clear of the torch and camera buttons in the bottom corners */
    ctx.font = '600 36px Barlow'; var label = 'ukairshowguide.co.uk', lw = ctx.measureText(label).width, ps = 130, bx = (W - (ps + 14 + lw)) / 2;
    ctx.drawImage(pip, bx, 1608, ps, ps); ctx.fillStyle = C.cream; ctx.fillText(label, bx + ps + 14, 1686);
    return canvas;
  }
  window.ukagCard = { draw: draw, FIELDS: FIELDS };
})();
`.replace('__C__', JSON.stringify(C));

/* ---------- the maker page ---------- */
function makerPage(shows) {
  const sec = fs.readFileSync(path.join(ROOT, 'airshow-security.html'), 'utf8');
  const a = sec.indexOf('<!-- mobile-fit'), b = sec.indexOf('<!-- /mobile-fit -->');
  const mobileFit = a > 0 && b > a ? sec.slice(a, b + '<!-- /mobile-fit -->'.length) : '';
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const data = shows.filter(s => s.running).map(s => ({ slug: s.slug, group: s.group, title: s.title, name: s.name, sub: s.sub, tips: s.tips, photo: s.photo, align: s.align }));
  const options = Object.keys(GROUP_NAMES).map(g => '<optgroup label="' + esc(GROUP_NAMES[g]) + '">' + data.filter(s => s.group === g).map(s => '<option value="' + s.slug + '">' + esc(s.title) + '</option>').join('') + '</optgroup>').join('');
  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Airshow Lock Screen Maker | The Big Guide to UK Airshows</title>
<meta name="description" content="Make a lock screen picture for your airshow day: the show, where you parked, your meeting point, gate and flying times and the last train home, all on your phone even with no signal.">
<!-- seo: matches the Wix page on ukairshowguide.co.uk -->
<link rel="canonical" href="https://www.ukairshowguide.co.uk/airshow-lock-screen">
<meta property="og:url" content="https://www.ukairshowguide.co.uk/airshow-lock-screen">
<meta property="og:title" content="Airshow Lock Screen Maker | The Big Guide to UK Airshows">
<meta property="og:description" content="Make a lock screen picture for your airshow day: the show, where you parked, your meeting point, gate and flying times and the last train home, all on your phone even with no signal.">
<meta property="og:site_name" content="The Big Guide to UK Airshows">
<meta property="og:type" content="website">
<meta property="og:image" content="https://jskedge1.github.io/airshow-pages/social/cards/shuttleworth.jpg">
<meta name="twitter:card" content="summary_large_image">
<!-- /seo -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700;800&family=Barlow+Condensed:wght@700;800&display=swap">
<style>
:root{--navy:#13293C;--deep:#0E2131;--navy-2:#1C3850;--teal:#32B4AF;--teal-dark:#0E5F5B;--teal-pale:#A9E3E0;--red:#D74949;--cream:#F8F4EA;--ink:#1A2731;--muted:#5A6873;--mist:#F1F4F6;--soft:#E8EDF1;
--f:'Barlow',system-ui,-apple-system,'Segoe UI',Arial,sans-serif;--hf:'Barlow Condensed','Arial Narrow',sans-serif;color-scheme:light}
*{box-sizing:border-box}
html,body{scrollbar-width:none;-ms-overflow-style:none}
html::-webkit-scrollbar,body::-webkit-scrollbar{display:none;width:0;height:0}
body{margin:0;background:var(--mist);color:var(--ink);font-family:var(--f);font-size:17px;line-height:1.6;overflow-x:hidden}
h1,h2,p{margin:0}
:focus-visible{outline:3px solid var(--teal);outline-offset:3px}
.wrap{max-width:1180px;margin:0 auto;padding-left:max(18px,env(safe-area-inset-left,0px));padding-right:max(18px,env(safe-area-inset-right,0px))}
.top{background:var(--navy);color:#fff;padding:56px 0 48px}
.top h1{font-family:var(--hf);font-weight:800;text-transform:uppercase;font-size:clamp(38px,6.6vw,78px);line-height:.95}
.top h1 span{color:var(--teal-pale)}
.top p{font-size:clamp(18px,2vw,21px);font-weight:500;max-width:44em;margin-top:16px;color:#DCE6EE}
.top p b{color:#fff}
.maker{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,420px);gap:40px;padding:40px 0 56px;align-items:start}
.form{background:#fff;border-radius:14px;padding:28px;box-shadow:0 1px 2px rgba(14,33,49,.12),0 10px 26px rgba(14,33,49,.08)}
.form h2{font-family:var(--hf);font-weight:700;font-size:30px;color:var(--navy);line-height:1.1}
.form .hint{color:var(--muted);font-size:16px;margin:6px 0 18px}
label{display:block;font-weight:600;font-size:16px;color:var(--navy);margin:16px 0 6px}
select,input{width:100%;min-height:48px;border:0;border-radius:8px;background:var(--soft);padding:10px 14px;font:500 17px var(--f);color:var(--ink);transition:background .25s ease,box-shadow .25s ease}
select:hover,input:hover{background:#fff;box-shadow:0 0 0 1px var(--navy)}
select:focus,input:focus{background:#fff;box-shadow:0 0 0 2px var(--navy);outline:0}
.two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 16px}
.btns{display:flex;flex-wrap:wrap;gap:12px;margin-top:26px}
button,.save{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:10px 22px;border:0;border-radius:8px;font:700 17px var(--f);cursor:pointer;text-decoration:none;transition:transform .25s ease,background .25s ease,box-shadow .25s ease}
.save{background:var(--red);color:#fff}
.save:hover{transform:translateY(-2px);background:#C23E3E}
.clear{background:var(--soft);color:var(--navy)}
.clear:hover{transform:translateY(-2px);background:#fff;box-shadow:0 0 0 1px var(--navy)}
.phone{position:sticky;top:20px;background:#0B1824;border-radius:46px;padding:14px;box-shadow:0 18px 40px rgba(14,33,49,.28)}
.phone img{display:block;width:100%;height:auto;border-radius:34px;background:var(--deep);aspect-ratio:1080/1920}
.steps{margin-top:18px;font-size:16px;color:var(--ink)}
.steps b{color:var(--navy)}
.note{margin-top:10px;font-size:15px;color:var(--muted)}
.end{background:var(--deep);color:#DCE6EE;padding:30px 0;font-size:16px}
@media (max-width:860px){.maker{grid-template-columns:minmax(0,1fr)}.phone{position:static;max-width:380px;margin:0 auto}}
@media (max-width:520px){.two{grid-template-columns:minmax(0,1fr)}.form{padding:20px}}
@media (prefers-reduced-motion:reduce){button,.save,select,input{transition:none}button:hover,.save:hover{transform:none}}
</style>
</head>
<body>
<header class="top"><div class="wrap">
<h1>Airshow <span>lock screen</span> maker</h1>
<p>Pick your show, add your own details, and save the picture as your phone’s lock screen. <b>Everything you need on the day, even when there is no signal.</b></p>
</div></header>
<main class="wrap maker">
<form class="form" id="f" onsubmit="return false">
<h2>Your show day</h2>
<p class="hint">Fill in what you know. A box left empty won’t show on the card, and if you leave them all empty you get the show’s own tips.</p>
<label for="show">Show</label>
<select id="show">${options}</select>
<div class="two">
<div><label for="park">Where we parked</label><input id="park" maxlength="28" placeholder="Car park B, row 7" autocomplete="off"></div>
<div><label for="meet">Meeting point</label><input id="meet" maxlength="28" placeholder="The control tower" autocomplete="off"></div>
<div><label for="gates">Gates open</label><input id="gates" maxlength="22" placeholder="08:00" autocomplete="off"></div>
<div><label for="flying">Flying starts</label><input id="flying" maxlength="22" placeholder="13:00" autocomplete="off"></div>
<div><label for="train">Last train home</label><input id="train" maxlength="28" placeholder="19:42 from the town station" autocomplete="off"></div>
<div><label for="phone">If lost, call</label><input id="phone" maxlength="22" inputmode="tel" placeholder="07123456789" autocomplete="off"></div>
</div>
<div class="btns"><a class="save" id="save" href="#" download="airshow-lock-screen.jpg">Save the picture</a><button type="button" class="clear" id="clear">Clear my details</button></div>
<p class="steps"><b>On a phone:</b> press and hold the picture and choose to save it, or use the button. Then set it as your lock screen in your phone’s wallpaper settings.</p>
<p class="note">Your details stay on this device. Nothing is sent anywhere.</p>
</form>
<div class="phone"><img id="out" alt="Your lock screen card" width="1080" height="1920"></div>
</main>
<footer class="end"><div class="wrap">Made by The Big Guide to UK Airshows, ukairshowguide.co.uk. Show details were checked in November 2026. Always check the official show website before you travel.</div></footer>
<canvas id="cv" hidden></canvas>
<script>${CARD_JS}</script>
<script>
(function () {
  var SHOWS = ${JSON.stringify(data)};
  var bySlug = {}; SHOWS.forEach(function (s) { bySlug[s.slug] = s; });
  var ids = ['park', 'meet', 'gates', 'flying', 'train', 'phone'], sel = document.getElementById('show'), out = document.getElementById('out'), save = document.getElementById('save'), cv = document.getElementById('cv');
  var KEY = 'ukag-lockscreen';
  try { var kept = JSON.parse(localStorage.getItem(KEY) || '{}'); ids.forEach(function (id) { if (kept[id]) document.getElementById(id).value = kept[id]; }); if (kept.show && bySlug[kept.show]) sel.value = kept.show; } catch (e) {}
  var q = new URLSearchParams(location.search).get('show'); if (q && bySlug[q]) sel.value = q;
  var busy = 0, again = false;
  function fields() { var o = {}; ids.forEach(function (id) { o[id] = document.getElementById(id).value; }); return o; }
  async function render() {
    if (busy) { again = true; return; }
    busy = 1;
    try {
      var f = fields(), s = bySlug[sel.value];
      try { localStorage.setItem(KEY, JSON.stringify(Object.assign({ show: sel.value }, f))); } catch (e) {}
      await window.ukagCard.draw(cv, s, f);
      var url = cv.toDataURL('image/jpeg', 0.92);
      out.src = url; out.alt = 'Lock screen card for ' + s.title; save.href = url; save.download = 'airshow-lock-screen-' + s.slug + '.jpg';
    } catch (e) { console.error(e); }
    busy = 0; if (again) { again = false; render(); }
  }
  var t; function soon() { clearTimeout(t); t = setTimeout(render, 250); }
  sel.addEventListener('change', render); ids.forEach(function (id) { document.getElementById(id).addEventListener('input', soon); });
  document.getElementById('clear').addEventListener('click', function () { ids.forEach(function (id) { document.getElementById(id).value = ''; }); render(); });
  save.addEventListener('click', function (e) { if (!save.href || save.getAttribute('href') === '#') e.preventDefault(); });
  window.ukagRender = render;
  render();
})();
</script>
${mobileFit}
<script src="https://jskedge1.github.io/airshow-pages/trail.js" defer></script>
<script src="https://jskedge1.github.io/airshow-pages/back-tab.js" defer></script>
</body>
</html>
`;
}

/* ---------- the video stage: one show at a time, drawn frame by frame ---------- */
function stagePage(shows) {
  const mascot = fs.readFileSync(path.join(ROOT, 'pip', 'mascot.js'), 'utf8');
  return `<!DOCTYPE html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow:wght@500;600;700&family=Barlow+Condensed:wght@700;800&display=swap">
<style>
html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:${C.deep};font-family:Barlow,Arial,sans-serif}
#band{position:absolute;left:0;top:0;width:1080px;height:1080px;overflow:hidden}
#band img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform-origin:50% 50%;will-change:transform}
#fade{position:absolute;left:0;top:760px;width:1080px;height:322px;background:linear-gradient(rgba(14,33,49,0),${C.deep})}
#title{position:absolute;left:70px;top:1010px;width:940px}
#title .n{font-family:'Barlow Condensed';font-weight:800;color:${C.cream};line-height:.92;white-space:nowrap;text-transform:uppercase}
#title .s{font-weight:700;color:${C.yellow};font-size:42px;line-height:1.25;margin-top:20px}
#badge{position:absolute;left:70px;top:900px;background:${C.red};color:#fff;font-family:'Barlow Condensed';font-weight:800;font-size:64px;padding:6px 26px 4px;border-radius:14px;letter-spacing:.01em}
.tip{position:absolute;left:70px;width:900px;top:1390px;display:flex;gap:28px;align-items:flex-start;background:${C.navy2};border-radius:24px;padding:34px 36px;color:${C.cream};font-weight:600;font-size:52px;line-height:1.22}
.tip svg{flex:none;width:56px;height:56px;margin-top:6px}
#end{position:absolute;inset:0;background:${C.deep};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:26px}
#end .pip{width:420px;height:400px}
#end .pip svg{width:100%;height:100%}
#end .l1{font-family:'Barlow Condensed';font-weight:800;font-size:86px;color:${C.cream};line-height:1;text-transform:uppercase;max-width:940px}
#end .l2{font-weight:700;font-size:46px;color:${C.yellow}}
#end .l3{font-weight:600;font-size:50px;color:${C.tealPale}}
#bar{position:absolute;left:0;bottom:0;height:10px;background:${C.teal}}
</style></head><body>
<div id="band"><img id="ph" alt=""></div><div id="fade"></div>
<div id="badge" hidden>10 DAYS TO GO</div>
<div id="title"></div>
<div id="tips"></div>
<div id="end"></div>
<div id="bar"></div>
<script>${mascot}</script>
<script>
var SHOWS = ${JSON.stringify(shows)};
var JET = '<svg viewBox="-50 -55 100 110"><path transform="rotate(90)" d="M0-50L6-30 8-10 40 20 40 28 8 22 6 36 18 46 18 50 0 46-18 50-18 46-6 36-8 22-40 28-40 20-8-10-6-30Z" fill="${C.teal}"/></svg>';
var S, T, count;
var ease = function (x) { x = Math.max(0, Math.min(1, x)); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
async function setup(slug, countdown) {
  S = SHOWS.find(function (s) { return s.slug === slug; }); count = !!countdown;
  var ph = document.getElementById('ph'); ph.src = '/' + S.photo; ph.style.objectPosition = /xMin/.test(S.align) ? 'left center' : /xMax/.test(S.align) ? 'right center' : /YMax/.test(S.align) ? 'center bottom' : 'center';
  await new Promise(function (r) { if (ph.complete && ph.naturalWidth) r(); else { ph.onload = r; ph.onerror = r; } });
  document.getElementById('badge').hidden = !count;
  var t = document.getElementById('title');
  t.innerHTML = S.name.map(function (l) { return '<div class="n">' + l + '</div>'; }).join('') + '<div class="s">' + S.sub + '</div>';
  await document.fonts.ready;
  [].forEach.call(t.querySelectorAll('.n'), function (n) { n.style.fontSize = '100px'; var w = n.scrollWidth; n.style.fontSize = Math.min(S.name.length > 1 ? 150 : 176, 100 * 940 / w) + 'px'; });
  document.getElementById('tips').innerHTML = S.tips.map(function (x) { return '<div class="tip">' + JET + '<div>' + x + '</div></div>'; }).join('');
  /* tips sit under the title, which may be one or two lines */
  var bottom = t.offsetTop + t.offsetHeight + 60;
  [].forEach.call(document.querySelectorAll('.tip'), function (d) { d.style.top = Math.max(1330, bottom) + 'px'; });
  document.getElementById('end').innerHTML = '<div class="pip">' + UKAGMascot.svg({ pose: 'hello', title: '' }) + '</div><div class="l1">' + (count ? '10 days to go' : 'Plan your day') + '</div><div class="l2">' + S.title + '</div><div class="l3">ukairshowguide.co.uk</div>';
  T = { intro: 3.6, tip: 2.9, end: 3.2 };
  T.total = T.intro + S.tips.length * T.tip + T.end;
  return T.total;
}
function frame(t) {
  var p = t / T.total;
  document.getElementById('ph').style.transform = 'scale(' + (1.04 + 0.1 * p) + ') translate(' + (-1.2 * p) + '%,' + (-0.8 * p) + '%)';
  var ti = document.getElementById('title'), a = ease((t - 0.2) / 0.9);
  ti.style.opacity = a; ti.style.transform = 'translateY(' + (60 * (1 - a)) + 'px)';
  var b = document.getElementById('badge'), bb = ease((t - 0.6) / 0.6); b.style.opacity = bb; b.style.transform = 'scale(' + (0.7 + 0.3 * bb) + ')';
  [].forEach.call(document.querySelectorAll('.tip'), function (d, i) {
    var s0 = T.intro + i * T.tip, inn = ease((t - s0) / 0.55), out = ease((t - (s0 + T.tip - 0.45)) / 0.45);
    var last = i === S.tips.length - 1;
    if (last) out = 0;
    d.style.opacity = t < s0 ? 0 : (1 - out);
    d.style.transform = 'translateX(' + ((1 - inn) * 1000 - out * 1000) + 'px)';
  });
  var e = document.getElementById('end'), es = T.total - T.end, ea = ease((t - es) / 0.6);
  e.style.opacity = ea; e.style.visibility = ea > 0 ? 'visible' : 'hidden';
  var pip = e.querySelector('.pip'); if (pip) pip.style.transform = 'translateY(' + (80 * (1 - ea)) + 'px) rotate(' + (Math.sin(t * 3) * 3) + 'deg)';
  document.getElementById('bar').style.width = (100 * p) + '%';
}
</script></body></html>`;
}

/* ---------- a tiny local web server, so the canvas can read the photos ---------- */
function serve() {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.png': 'image/png', '.css': 'text/css', '.json': 'application/json' };
  const srv = http.createServer((req, res) => {
    const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
    if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': types[path.extname(p).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(p).pipe(res);
  });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r(srv)));
}

(async () => {
  const { chromium } = require('playwright');
  const args = process.argv.slice(2), only = (args.find(a => a.startsWith('--only=')) || '').slice(7);
  const doCards = !args.includes('--videos'), doVideos = !args.includes('--cards');
  const shows = loadShows();
  sceneStandIns(shows);
  fs.mkdirSync(path.join(ROOT, 'social', 'cards'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'social', 'videos'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'lock-screen-maker.html'), makerPage(shows));
  console.log('wrote lock-screen-maker.html');
  fs.writeFileSync(path.join(ROOT, 'social-src', 'stage.html'), stagePage(shows));
  const srv = await serve(), base = 'http://127.0.0.1:' + srv.address().port + '/';
  const browser = await chromium.launch();

  /* Pip for the cards */
  const pp = await browser.newPage({ viewport: { width: 300, height: 300 } });
  await pp.setContent('<html><body style="margin:0;background:transparent"><div id="p" style="width:300px;height:300px"></div><script>' + fs.readFileSync(path.join(ROOT, 'pip', 'mascot.js'), 'utf8') + '</script><script>document.getElementById("p").innerHTML=UKAGMascot.svg({pose:"hello",size:300,title:""})</script></body></html>');
  await pp.locator('#p').screenshot({ path: path.join(ROOT, 'social', 'pip-hello.png'), omitBackground: true });
  await pp.close();

  if (doCards) {
    const pg = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    pg.on('pageerror', e => console.log('page error:', e.message));
    await pg.goto(base + 'lock-screen-maker.html', { waitUntil: 'networkidle' });
    for (const s of shows.filter(s => s.running && (!only || s.slug === only))) {
      /* draw straight from the shared drawing code with the show's tips */
      const data = await pg.evaluate(async show => { const cv = document.createElement('canvas'); await window.ukagCard.draw(cv, show, {}); return cv.toDataURL('image/jpeg', 0.9); }, s);
      const file = path.join(ROOT, 'social', 'cards', s.slug + '.jpg');
      fs.writeFileSync(file, Buffer.from(data.split(',')[1], 'base64'));
      console.log('wrote', path.relative(ROOT, file), Math.round(fs.statSync(file).size / 1024) + ' KB');
    }
    await pg.close();
  }

  if (doVideos) {
    const pg = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
    pg.on('pageerror', e => console.log('page error:', e.message));
    await pg.goto(base + 'social-src/stage.html', { waitUntil: 'networkidle' });
    const FPS = 30;
    const jobs = [];
    shows.filter(s => s.running && (!only || s.slug === only)).forEach(s => {
      jobs.push([s, false]);
      if (s.group === 'feature') jobs.push([s, true]);
    });
    for (const [s, countdown] of jobs) {
      const total = await pg.evaluate(([slug, c]) => setup(slug, c), [s.slug, countdown]);
      const name = s.slug + (countdown ? '-10-days-to-go' : ''), file = path.join(ROOT, 'social', 'videos', name + '.mp4');
      const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '25', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', file]);
      const done = new Promise((ok, no) => ff.on('close', c => c ? no(new Error('ffmpeg failed for ' + name)) : ok()));
      const frames = Math.round(total * FPS);
      for (let i = 0; i < frames; i++) {
        await pg.evaluate(t => frame(t), i / FPS);
        const buf = await pg.screenshot({ type: 'jpeg', quality: 90 });
        if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
        if (i === Math.round(2.6 * FPS)) fs.writeFileSync(path.join(ROOT, 'social', 'videos', name + '.jpg'), buf);
      }
      ff.stdin.end(); await done;
      console.log('wrote', path.relative(ROOT, file), (total).toFixed(1) + ' s', Math.round(fs.statSync(file).size / 1024) + ' KB');
    }
    await pg.close();
  }
  await browser.close(); srv.close();
  /* small copies of the cards for the gallery page */
  if (doCards) {
    const py = "import os\nfrom PIL import Image\nd=" + JSON.stringify(path.join(ROOT, 'social', 'cards')) + "\nos.makedirs(os.path.join(d,'thumb'),exist_ok=True)\nfor f in sorted(os.listdir(d)):\n  if f.endswith('.jpg'):\n    im=Image.open(os.path.join(d,f)).convert('RGB'); im.resize((360,640),Image.LANCZOS).save(os.path.join(d,'thumb',f),quality=84,optimize=True)";
    const r = require('child_process').spawnSync('python3', ['-c', py], { encoding: 'utf8' });
    console.log(r.status ? 'card thumbnails failed: ' + r.stderr : 'wrote card thumbnails');
  }
})().catch(e => { console.error(e); process.exit(1); });

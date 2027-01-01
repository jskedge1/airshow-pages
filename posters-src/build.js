/* Airshow tip posters.
   Builds airshow-posters.html (the gallery page, every poster drawn into the page as SVG)
   and posters/<nn>-<slug>.png (A4 portrait at 300 dots per inch, for printing and sharing).

     node posters-src/build.js            page and PNGs
     node posters-src/build.js --no-png   page only
     node posters-src/build.js --planning only the planning sheets and their PDF
     node posters-src/build.js --guides   only the one page show guides
     node posters-src/build.js --shows    skips the tip pictures

   Each poster is drawn on a 1000 x 1414 canvas (the A paper shape). The aircraft are Jack's own photos,
   traced to flat graphics by posters-src/trace.py (run that first when a photo changes). Headline lines are fitted to
   the poster width in a real browser (Playwright), so the saved SVG needs no script on the page.
   Edit the words in POSTERS below, then run the build again. */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const Pip = require(path.join(ROOT, 'pip', 'mascot.js'));

const C = {
  navy: '#13293C', deep: '#0E2131', navy2: '#1C3850', ink: '#10202F',
  blue: '#1F4E8C', blueLt: '#2C63AB', teal: '#32B4AF', tealDk: '#0E5F5B', tealPale: '#A9E3E0',
  red: '#D74949', redDk: '#B23535', cream: '#F8F4EA', yellow: '#FFC23A', amber: '#E39A1F',
  glass: '#BFE6F2', purple: '#6950A1', grey: '#8FA3B0', white: '#FFFFFF'
};
const W = 1000, H = 1414, FOOT = 1284;
const HF = "'Barlow Condensed','Arial Narrow',sans-serif";
const BF = "'Barlow',Arial,sans-serif";
const HAND = "'Caveat','Comic Sans MS',cursive";

/* ---------- small drawing helpers ---------- */
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const r1 = n => Math.round(n * 10) / 10;
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

/* aircraft silhouettes, drawn around 0,0 */
const JET_TOP = 'M0-50L6-30 8-10 40 20 40 28 8 22 6 36 18 46 18 50 0 46-18 50-18 46-6 36-8 22-40 28-40 20-8-10-6-30Z';
/* Jack's own photos, traced to flat graphics by trace.py (posters-src/aircraft/<name>.json).
   o: x, y (centre on the poster), w (width on the poster), rot (degrees), outline (colour) and ow (its width),
   ramp (a list of colours, dark to light, used in place of the photo's own colours), before / after (extra drawing
   in the aircraft's own 1000 wide units, under or over it) */
const AC = {};
function aircraft(name) { return AC[name] || (AC[name] = JSON.parse(fs.readFileSync(path.join(__dirname, 'aircraft', name + '.json'), 'utf8'))); }
function mix(a, b, t) { const h = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); const A = h(a), B = h(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('').toUpperCase(); }
function plane(name, o) {
  const a = aircraft(name), k = o.w / 1000, lums = a.layers.map(l => l.lum), lo = Math.min.apply(null, lums), hi = Math.max.apply(null, lums);
  const fill = l => { if (!o.ramp) return l.fill; const t = (l.lum - lo) / ((hi - lo) || 1) * (o.ramp.length - 1), i = Math.min(o.ramp.length - 2, Math.floor(t)); return mix(o.ramp[i], o.ramp[i + 1], t - i); };
  return '<g transform="translate(' + o.x + ' ' + o.y + ') rotate(' + (o.rot || 0) + ') scale(' + r1(k * 1000) / 1000 + ') translate(-500 ' + r1(-a.h / 2) + ')">' + (o.before || '') +
    '<path d="' + a.sil + '" fill="' + fill(a.layers[0]) + '"' + (o.outline ? ' stroke="' + o.outline + '" stroke-width="' + r1((o.ow || 7) / k) + '" stroke-linejoin="round"' : '') + '/>' +
    a.layers.map(l => '<path d="' + l.d + '" fill="' + fill(l) + '" fill-rule="evenodd"/>').join('') + (o.after || '') + '</g>';
}

/* headline: every line is fitted to the width w in the browser, then stacked */
function stack(id, lines, o) {
  return '<g id="' + id + '" data-stack data-x="' + (o.x == null ? 60 : o.x) + '" data-y="' + (o.y || 0) + '" data-w="' + (o.w || 880) +
    '" data-max="' + (o.max || 210) + '" data-gap="' + (o.gap || 24) + '" font-family="' + HF + '" font-weight="800" fill="' + o.fill + '">' +
    lines.map(l => '<text font-size="100">' + l + '</text>').join('') + '</g>';
}
/* the supporting line and the three tips; returns the drawing and its height */
function block(o) {
  const x = o.x == null ? 60 : o.x, ss = o.subSize || 38, ts = o.tipSize || 31;
  const slh = ss * 1.22, tlh = ts * 1.3, tgap = o.tipGap == null ? 15 : o.tipGap;
  let y = 0, s = '';
  if (o.sub) {
    o.sub.forEach((l, i) => { y += i ? slh : ss * 0.74; s += '<text x="' + x + '" y="' + r1(y) + '" font-family="' + BF + '" font-weight="700" font-size="' + ss + '" fill="' + (o.subFill || o.fill) + '">' + esc(l) + '</text>'; });
    y += o.subGap == null ? 34 : o.subGap;
  }
  (o.tips || []).forEach((tip, n) => {
    if (n) y += tgap;
    tip.forEach((l, i) => {
      y += i ? tlh : ts * 0.74;
      if (!i) s += '<path d="' + JET_TOP + '" transform="translate(' + (x + 15) + ' ' + r1(y - ts * 0.36) + ') rotate(90) scale(' + r1(ts / 105) + ')" fill="' + o.accent + '"/>';
      s += '<text x="' + (x + 46) + '" y="' + r1(y) + '" font-family="' + BF + '" font-weight="500" font-size="' + ts + '" fill="' + o.fill + '">' + esc(l) + '</text>';
    });
  });
  return { svg: s, h: y + 4 };
}
/* headline plus block, placed from the top (top) or sat on a bottom line (bottom) */
function copy(id, o) {
  const b = o.block ? block(o.block) : { svg: '', h: 0 };
  return '<g data-copy="' + id + '"' + (o.top != null ? ' data-top="' + o.top + '"' : ' data-bottom="' + (o.bottom || 1236) + '"') + ' data-h="' + r1(b.h) + '" data-gap="' + (o.gap || 40) + '">' +
    stack(id, o.lines, o.head) + '<g data-block>' + b.svg + '</g></g>';
}
function footer(pose) {
  let pip = Pip.svg({ pose: pose, title: '' }).replace('<svg ', '<svg x="34" y="1262" width="168" height="150" ');
  return '<rect x="0" y="' + FOOT + '" width="' + W + '" height="' + (H - FOOT) + '" fill="' + C.cream + '"/>' + pip +
    '<text x="214" y="1346" font-family="' + HF + '" font-weight="700" font-size="40" fill="' + C.navy + '">Pip’s airshow tips</text>' +
    '<text x="214" y="1383" font-family="' + BF + '" font-weight="600" font-size="24" fill="' + C.navy + '">ukairshowguide.co.uk</text>';
}
function bands(list) { /* [y, colour] flat bands down the sky */
  return list.map((b, i) => '<rect x="0" y="' + b[0] + '" width="' + W + '" height="' + ((list[i + 1] ? list[i + 1][0] : H) - b[0] + 1) + '" fill="' + b[1] + '"/>').join('');
}
function stars(seed, n, maxY, fill) {
  const R = rng(seed); let s = '';
  for (let i = 0; i < n; i++) s += '<circle cx="' + r1(R() * W) + '" cy="' + r1(R() * maxY) + '" r="' + r1(1.5 + R() * 2.5) + '" fill="' + fill + '" opacity="' + r1(0.35 + R() * 0.5) + '"/>';
  return s;
}

/* ---------- posters 1 to 10 ---------- */
const POSTERS = [];

/* 1. Arrive early */
POSTERS.push({
  slug: 'arrive-early', title: 'Arrive earlier than feels sensible', pose: 'marshal',
  text: 'The last few miles are always the slowest. Check when the car parks open and plan around that. Aim to arrive about an hour before the gates open. Use the car park postcode, not the airfield address.',
  draw() {
    let s = bands([[0, C.deep], [600, C.navy2], [680, '#4A3D7A'], [745, C.red], [800, C.amber], [840, C.yellow]]);
    s += stars(7, 46, 560, C.cream);
    /* sun coming up where the road ends */
    s += '<circle cx="700" cy="872" r="150" fill="' + C.cream + '"/>';
    for (let i = 0; i < 9; i++) { const a = Math.PI * (1 + (i + 0.5) / 9); s += '<path d="M' + r1(700 + Math.cos(a) * 178) + ' ' + r1(872 + Math.sin(a) * 178) + 'L' + r1(700 + Math.cos(a) * 232) + ' ' + r1(872 + Math.sin(a) * 232) + '" stroke="' + C.cream + '" stroke-width="12" stroke-linecap="round" opacity=".85"/>'; }
    /* an early departure across the dawn */
    s += plane('b17', { x: 268, y: 722, w: 480, rot: -7, ramp: [C.deep, '#22344E', '#56678A'] });
    /* land, hills and the road in */
    s += '<path d="M0 872Q160 820 330 866T640 862 1000 850V1284H0Z" fill="' + C.navy + '"/>';
    s += '<rect x="0" y="880" width="' + W + '" height="404" fill="' + C.deep + '"/>';
    s += '<path d="M0 884Q200 852 420 884Z" fill="' + C.deep + '"/>';
    s += '<path d="M693 880L707 880 1090 1284 590 1284Z" fill="' + C.navy2 + '"/>';
    for (let i = 0; i < 7; i++) { const t0 = 0.06 + i * 0.14, t1 = t0 + 0.07, cx = t => 700 + 140 * t, y = t => 880 + 404 * t, w = t => 2 + 9 * t; s += '<path d="M' + r1(cx(t0) - w(t0)) + ' ' + r1(y(t0)) + 'L' + r1(cx(t0) + w(t0)) + ' ' + r1(y(t0)) + ' ' + r1(cx(t1) + w(t1)) + ' ' + r1(y(t1)) + ' ' + r1(cx(t1) - w(t1)) + ' ' + r1(y(t1)) + 'Z" fill="' + C.cream + '" opacity=".8"/>'; }
    /* one car, on its own, on the left as we drive it */
    s += '<g transform="translate(676 1090)"><rect x="-58" y="-8" width="116" height="62" rx="16" fill="' + C.teal + '"/><path d="M-44-8L-34-46Q-32-52-24-52H24Q32-52 34-46L44-8Z" fill="' + C.tealPale + '"/><path d="M-32-12L-25-40H25L32-12Z" fill="' + C.deep + '"/><rect x="-52" y="8" width="26" height="14" rx="5" fill="' + C.red + '"/><rect x="26" y="8" width="26" height="14" rx="5" fill="' + C.red + '"/><rect x="-18" y="26" width="36" height="14" rx="3" fill="' + C.yellow + '"/><rect x="-52" y="48" width="22" height="18" rx="5" fill="' + C.ink + '"/><rect x="30" y="48" width="22" height="18" rx="5" fill="' + C.ink + '"/></g>';
    /* car park sign */
    s += '<g transform="translate(540 918)"><rect x="-4" y="0" width="8" height="64" fill="' + C.cream + '"/><rect x="-62" y="-44" width="124" height="52" rx="8" fill="' + C.blue + '" stroke="' + C.cream + '" stroke-width="5"/><text x="-40" y="-6" font-family="' + HF + '" font-weight="800" font-size="40" fill="' + C.cream + '">P</text><path d="M-4-18H34M20-30l14 12-14 12" fill="none" stroke="' + C.cream + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>';
    s += copy('h1', { top: 84, lines: ['ARRIVE EARLIER', 'THAN FEELS', 'SENSIBLE.'], head: { fill: C.cream, max: 200, gap: 22 }, gap: 34, block: { sub: ['The last few miles are always the slowest.'], fill: C.yellow, subSize: 40 } });
    const b = block({ tips: [['Check when the car parks open', 'and plan around that.'], ['Aim to arrive about an hour', 'before the gates open.'], ['Use the car park postcode,', 'not the airfield address.']], fill: C.cream, accent: C.yellow, tipSize: 32, tipGap: 20 });
    s += '<g transform="translate(0 ' + (1244 - b.h) + ')">' + b.svg + '</g>';
    return s;
  }
});

/* 2. Ear defenders */
POSTERS.push({
  slug: 'protect-your-ears', title: 'Loud is half the fun', pose: 'loud',
  text: 'Fast jets are loud enough to hurt small ears. Ear defenders for children. Ear plugs for you. Put them on before the jet arrives, not after. Keep a spare pair of plugs in your camera bag.',
  draw() {
    let s = '<rect width="' + W + '" height="' + H + '" fill="' + C.navy + '"/>';
    for (let i = 0; i < 9; i++) s += '<circle cx="500" cy="420" r="' + (110 + i * 66) + '" fill="none" stroke="' + C.teal + '" stroke-width="' + (16 - i) + '" opacity="' + r1(0.62 - i * 0.065) + '"/>';
    /* headband and cups */
    s += '<path d="M262 452A238 238 0 0 1 738 452" fill="none" stroke="' + C.ink + '" stroke-width="54" stroke-linecap="round"/>';
    s += '<path d="M262 452A238 238 0 0 1 738 452" fill="none" stroke="' + C.cream + '" stroke-width="36" stroke-linecap="round"/>';
    [[196, 1], [804, -1]].forEach(p => {
      s += '<g transform="translate(' + p[0] + ' 0) scale(' + p[1] + ' 1)"><rect x="-22" y="368" width="150" height="270" rx="62" fill="' + C.yellow + '" stroke="' + C.ink + '" stroke-width="9"/><rect x="-22" y="368" width="62" height="270" rx="31" fill="' + C.amber + '" stroke="' + C.ink + '" stroke-width="9"/><rect x="66" y="430" width="34" height="146" rx="17" fill="' + C.cream + '" opacity=".55"/></g>';
    });
    /* the jet, reheat lit */
    s += plane('typhoon', { x: 500, y: 478, w: 520, rot: 3, outline: C.ink, ow: 9 });
    s += copy('h2', { bottom: 1236, lines: ['LOUD IS HALF', 'THE FUN.'], head: { fill: C.yellow, max: 215 }, block: { sub: ['Fast jets are loud enough to hurt small ears.'], tips: [['Ear defenders for children. Ear plugs for you.'], ['Put them on before the jet arrives, not after.'], ['Keep a spare pair of plugs in your camera bag.']], fill: C.cream, accent: C.teal } });
    return s;
  }
});

/* 3. Sun and rain */
POSTERS.push({
  slug: 'sun-and-rain', title: 'Pack for sun. Pack for rain.', pose: 'sun',
  text: 'An airfield has no shade and nowhere to shelter. Sun cream and a hat, even when it looks cloudy. A waterproof layer, because the flying carries on in showers. More water than you think you will need.',
  draw() {
    let s = '<rect width="' + W + '" height="' + H + '" fill="' + C.cream + '"/>';
    s += '<path d="M0 0H720L300 770H0Z" fill="' + C.yellow + '"/><path d="M720 0H1000V770H300Z" fill="' + C.blue + '"/>';
    /* sun */
    for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7, a1 = a - 0.1, a2 = a + 0.1, cx = 268, cy = 318; s += '<path d="M' + r1(cx + Math.cos(a1) * 168) + ' ' + r1(cy + Math.sin(a1) * 168) + 'L' + r1(cx + Math.cos(a) * 236) + ' ' + r1(cy + Math.sin(a) * 236) + ' ' + r1(cx + Math.cos(a2) * 168) + ' ' + r1(cy + Math.sin(a2) * 168) + 'Z" fill="' + C.amber + '"/>'; }
    s += '<circle cx="268" cy="318" r="140" fill="' + C.cream + '"/><circle cx="268" cy="318" r="112" fill="' + C.amber + '" opacity=".28"/>';
    /* cloud and rain */
    const R = rng(11);
    for (let i = 0; i < 16; i++) { const x = 560 + (i % 6) * 66 + (i > 5 ? 22 : 0) + (i > 11 ? -30 : 0), y = 500 + Math.floor(i / 6) * 76 + R() * 14; s += '<path d="M' + r1(x) + ' ' + r1(y) + 'l-22 46" stroke="' + C.tealPale + '" stroke-width="13" stroke-linecap="round"/>'; }
    s += '<g fill="' + C.cream + '"><circle cx="610" cy="388" r="74"/><circle cx="716" cy="328" r="104"/><circle cx="832" cy="382" r="82"/><rect x="560" y="380" width="350" height="86" rx="43"/></g>';
    s += '<path d="M566 452h330" stroke="' + C.tealPale + '" stroke-width="12" stroke-linecap="round" opacity=".7"/>';
    /* one aircraft, flying through both */
    s += plane('hurricane', { x: 470, y: 628, w: 390, rot: -5, outline: C.ink, ow: 8 });
    s += copy('h3', { top: 826, lines: ['PACK FOR <tspan fill="' + C.amber + '">SUN.</tspan>', 'PACK FOR <tspan fill="' + C.blue + '">RAIN.</tspan>'], head: { fill: C.navy, max: 170, gap: 20 }, gap: 32, block: { sub: ['An airfield has no shade and nowhere to shelter.'], tips: [['Sun cream and a hat, even when it looks cloudy.'], ['A waterproof layer. The flying carries on in showers.'], ['More water than you think you will need.']], fill: C.navy, accent: C.red, subSize: 36, subGap: 26, tipGap: 12 } });
    return s;
  }
});

/* 4. Pitch first */
POSTERS.push({
  slug: 'pitch-first', title: 'Pitch first. Explore second.', pose: 'point',
  text: 'For a front row view, head to the crowd line first. Put your chairs down and save your pitch. Then see the static aircraft, the stalls and the food. Be back in your seat before the flying starts.',
  draw() {
    let s = '<rect width="' + W + '" height="' + H + '" fill="' + C.cream + '"/>';
    s += '<rect y="470" width="' + W + '" height="240" fill="' + C.glass + '" opacity=".55"/>';
    /* far side of the airfield */
    s += '<g fill="' + C.teal + '" opacity=".55"><path d="M40 706V672Q110 640 180 672V706Z"/><rect x="214" y="684" width="60" height="22"/><path d="M700 706V680L740 660 780 680V706Z"/><rect x="820" y="676" width="130" height="30"/><rect x="872" y="640" width="14" height="40"/><rect x="858" y="628" width="42" height="16" rx="4"/></g>';
    /* the pass */
    s += '<path d="M-20 640Q210 628 424 590" fill="none" stroke="' + C.red + '" stroke-width="12" stroke-linecap="round" stroke-dasharray="2 26" opacity=".85"/>';
    s += plane('thunderbolt', { x: 690, y: 556, w: 540, rot: -6, outline: C.ink, ow: 8 });
    /* grass with mown stripes */
    s += '<rect y="706" width="' + W + '" height="600" fill="' + C.tealDk + '"/>';
    for (let i = 0; i < 6; i++) { const x0 = 500 + (i * 2 - 6) * 30, x1 = 500 + (i * 2 - 6) * 190; s += '<path d="M' + x0 + ' 706L' + (x0 + 30) + ' 706 ' + (x1 + 190) + ' 1284 ' + x1 + ' 1284Z" fill="' + C.teal + '" opacity=".13"/>'; }
    /* crowd line */
    for (let i = 0; i < 6; i++) s += '<rect x="' + (40 + i * 184 - 7) + '" y="716" width="14" height="74" rx="4" fill="' + C.cream + '"/>';
    s += '<path d="M-10 736H1010M-10 764H1010" stroke="' + C.cream + '" stroke-width="6"/>';
    /* your chairs, already down */
    function chair(x, y, k, col, dk) {
      return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')" stroke-linecap="round"><path d="M-84 0L84 150M84 0L-84 150" stroke="' + C.ink + '" stroke-width="13"/><path d="M-96-178V8M96-178V8" stroke="' + C.ink + '" stroke-width="13"/><rect x="-96" y="-166" width="192" height="104" rx="10" fill="' + col + '"/><path d="M-96-128H96M-96-98H96" stroke="' + dk + '" stroke-width="10" stroke-linecap="butt"/><path d="M-116-40H-70M70-40H116" stroke="' + C.ink + '" stroke-width="14"/><rect x="-104" y="-8" width="208" height="28" rx="10" fill="' + dk + '"/></g>';
    }
    s += '<ellipse cx="640" cy="1004" rx="270" ry="20" fill="' + C.ink + '" opacity=".22"/>';
    s += chair(560, 850, 1, C.red, C.redDk) + chair(778, 898, 0.68, C.yellow, C.amber);
    /* day bag */
    s += '<g transform="translate(392 946)"><path d="M-30-50Q0-86 30-50" fill="none" stroke="' + C.ink + '" stroke-width="10"/><rect x="-46" y="-52" width="92" height="106" rx="24" fill="' + C.blue + '"/><rect x="-30" y="-6" width="60" height="42" rx="10" fill="' + C.blueLt + '"/><rect x="-46" y="-26" width="92" height="10" fill="' + C.ink + '" opacity=".3"/></g>';
    s += copy('h4', { top: 80, lines: ['PITCH FIRST.', 'EXPLORE SECOND.'], head: { fill: C.navy, max: 190, gap: 22 }, gap: 34, block: { sub: ['For a front row view, head to the crowd line first.'], fill: C.redDk, subSize: 38 } });
    const b = block({ tips: [['Put your chairs down and save your pitch.'], ['Then see the static aircraft, the stalls and the food.'], ['Be back in your seat before the flying starts.']], fill: C.cream, accent: C.yellow, tipSize: 32, tipGap: 18 });
    s += '<g transform="translate(0 ' + (1240 - b.h) + ')">' + b.svg + '</g>';
    return s;
  }
});

/* 5. Toilets */
POSTERS.push({
  slug: 'go-before-the-reds', title: 'Go before the Reds do', pose: 'oops',
  text: 'Visit the toilet before the flying starts. The queues are longest just before the big displays. Use a display you are not waiting for as your break. Carry tissues and hand gel, just in case.',
  draw() {
    let s = '<rect width="' + W + '" height="' + H + '" fill="#9AD4EC"/>';
    s += '<g fill="' + C.white + '" opacity=".7"><rect x="60" y="250" width="230" height="46" rx="23"/><rect x="120" y="222" width="130" height="50" rx="25"/><rect x="740" y="440" width="220" height="42" rx="21"/><rect x="800" y="414" width="110" height="46" rx="23"/></g>';
    /* nine in a diamond, smoke on */
    const reds = aircraft('reds'), cols = [C.red, C.white, C.blue, C.white, C.red];
    let smoke = '';
    reds.parts.slice().sort((a, b) => a[1] - b[1]).forEach((b, i) => { const x = b[2] - 40, y = b[1] + (b[3] - b[1]) * 0.36; smoke += '<path d="M0-13L2600-46V46L0 13Z" transform="translate(' + r1(x) + ' ' + r1(y) + ') rotate(-17)" fill="' + cols[i % 5] + '"/>'; });
    s += plane('reds', { x: 322, y: 200, w: 410, rot: 11, outline: C.ink, ow: 6, before: smoke });
    /* grass and the cabins */
    s += '<path d="M0 668Q500 640 1000 668V1300H0Z" fill="' + C.tealDk + '"/>';
    function loo(x, engaged) {
      let g = '<g transform="translate(' + x + ' 694) scale(.84) translate(0 -694)"><ellipse cx="0" cy="694" rx="112" ry="12" fill="' + C.ink + '" opacity=".25"/>';
      g += '<path d="M-98 372Q0 318 98 372V392H-98Z" fill="' + C.cream + '" stroke="' + C.ink + '" stroke-width="8" stroke-linejoin="round"/>';
      g += '<rect x="-88" y="388" width="176" height="306" rx="6" fill="' + C.blue + '" stroke="' + C.ink + '" stroke-width="8"/>';
      g += '<rect x="-64" y="416" width="128" height="262" rx="6" fill="' + C.blueLt + '" stroke="' + C.ink + '" stroke-width="6"/>';
      g += '<path d="M-40 440H40M-40 456H40M-40 472H40" stroke="' + C.ink + '" stroke-width="6" stroke-linecap="round" opacity=".55"/>';
      g += '<rect x="22" y="540" width="26" height="46" rx="8" fill="' + C.cream + '" stroke="' + C.ink + '" stroke-width="5"/><circle cx="35" cy="554" r="8" fill="' + (engaged ? C.red : C.teal) + '"/>';
      return g + '</g>';
    }
    s += loo(318, true) + loo(500, false) + loo(682, true);
    s += copy('h5', { bottom: 1238, lines: ['GO BEFORE', 'THE REDS DO.'], head: { fill: C.cream, max: 172, gap: 20 }, gap: 34, block: { sub: ['Visit the toilet before the flying starts.'], tips: [['The queues are longest just before the big displays.'], ['Use a display you are not waiting for as your break.'], ['Carry tissues and hand gel, just in case.']], fill: C.cream, accent: C.yellow, subFill: C.yellow, subGap: 28, tipGap: 12 } });
    return s;
  }
});

/* 6. Where you parked */
POSTERS.push({
  slug: 'which-row-was-it', title: 'Which row was it?', pose: 'map',
  text: 'By home time, every row of cars looks the same. Take a photo of the nearest row marker or landmark. Drop a pin on your phone map before you walk away. Remember which gate you came in through.',
  draw() {
    let s = '<rect width="' + W + '" height="' + H + '" fill="' + C.tealDk + '"/>';
    const R = rng(5), pal = [C.cream, C.navy2, C.grey, C.blueLt, C.navy, C.tealPale, C.cream, C.grey, C.navy2, C.amber];
    const ang = -13 * Math.PI / 180, ox = 500, oy = 360, hero = [1, 0];
    function car(col) { return '<rect x="-31" y="-58" width="62" height="116" rx="15" fill="' + col + '"/><rect x="-24" y="-30" width="48" height="24" rx="6" fill="' + C.ink + '" opacity=".72"/><rect x="-23" y="26" width="46" height="16" rx="5" fill="' + C.ink + '" opacity=".6"/><rect x="-27" y="-56" width="12" height="6" rx="3" fill="' + C.white + '" opacity=".8"/><rect x="15" y="-56" width="12" height="6" rx="3" fill="' + C.white + '" opacity=".8"/>'; }
    s += '<g transform="translate(' + ox + ' ' + oy + ') rotate(-13)">';
    for (let r = -3; r <= 3; r++) {
      s += '<rect x="-900" y="' + (r * 176 + 72) + '" width="1800" height="34" fill="' + C.teal + '" opacity=".1"/>';
      for (let c = -8; c <= 8; c++) {
        const isHero = r === hero[1] && c === hero[0], q = R(), col = pal[Math.floor(R() * pal.length)], jx = (R() - 0.5) * 8, jr = (R() - 0.5) * 5;
        if (!isHero && q < 0.07) continue;
        s += '<g transform="translate(' + r1(c * 82 + jx) + ' ' + (r * 176) + ') rotate(' + r1(isHero ? 0 : jr) + ')">' + car(isHero ? C.red : col) + '</g>';
      }
    }
    s += '</g>';
    /* the pin over the one that is yours */
    const hx = ox + hero[0] * 82 * Math.cos(ang) - hero[1] * 176 * Math.sin(ang), hy = oy + hero[0] * 82 * Math.sin(ang) + hero[1] * 176 * Math.cos(ang);
    s += '<g transform="translate(' + r1(hx) + ' ' + r1(hy - 30) + ')"><ellipse cx="0" cy="6" rx="34" ry="10" fill="' + C.ink + '" opacity=".35"/><path d="M0 0C-16-44-92-92-92-164A92 92 0 0 1 92-164C92-92 16-44 0 0Z" fill="' + C.yellow + '" stroke="' + C.ink + '" stroke-width="9" stroke-linejoin="round"/><circle cx="0" cy="-166" r="40" fill="' + C.ink + '"/><text x="0" y="-146" text-anchor="middle" font-family="' + HF + '" font-weight="800" font-size="58" fill="' + C.yellow + '">?</text></g>';
    /* row marker */
    s += '<g transform="translate(818 392)"><rect x="-5" y="0" width="10" height="150" fill="' + C.cream + '"/><rect x="-66" y="-78" width="132" height="92" rx="10" fill="' + C.cream + '" stroke="' + C.ink + '" stroke-width="8"/><text x="0" y="-34" text-anchor="middle" font-family="' + BF + '" font-weight="700" font-size="24" fill="' + C.navy + '">Row</text><text x="0" y="4" text-anchor="middle" font-family="' + HF + '" font-weight="800" font-size="46" fill="' + C.red + '">G7</text></g>';
    s += '<path d="M0 742L1000 690V1300H0Z" fill="' + C.deep + '"/>';
    s += copy('h6', { bottom: 1238, lines: ['WHICH ROW', 'WAS IT?'], head: { fill: C.cream, max: 178, gap: 20 }, gap: 34, block: { sub: ['By home time, every row of cars looks the same.'], tips: [['Take a photo of the nearest row marker or landmark.'], ['Drop a pin on your phone map before you walk away.'], ['Remember which gate you came in through.']], fill: C.cream, accent: C.yellow, subFill: C.yellow, subGap: 28, tipGap: 12 } });
    return s;
  }
});

/* 7. Screenshot your ticket */
POSTERS.push({
  slug: 'screenshot-your-ticket', title: 'Screenshot your ticket', pose: 'tip',
  text: 'Signal is poor once thousands of phones share one field. Save your tickets and parking pass to your photos. Screenshot your last train or bus home. Pack a power bank and keep 30% for the trip home.',
  draw() {
    let s = '<rect width="' + W + '" height="' + H + '" fill="' + C.red + '"/>';
    s += '<path d="M0 1010L1000 880V1300H0Z" fill="' + C.redDk + '"/>';
    /* power bank and lead */
    s += '<path d="M690 1150C690 1240 520 1250 470 1206S380 1128 318 1150" fill="none" stroke="' + C.ink + '" stroke-width="13" stroke-linecap="round"/>';
    s += '<g transform="translate(196 1150) rotate(-8)"><rect x="-134" y="-58" width="268" height="116" rx="26" fill="' + C.cream + '" stroke="' + C.ink + '" stroke-width="9"/><rect x="118" y="-18" width="26" height="36" rx="6" fill="' + C.ink + '"/>' + [0, 1, 2, 3].map(i => '<circle cx="' + (-88 + i * 34) + '" cy="22" r="10" fill="' + (i < 3 ? C.teal : C.grey) + '"/>').join('') + '<path d="M40-34L14 2H40L22 34 70-6H42Z" fill="' + C.amber + '" stroke="' + C.ink + '" stroke-width="5" stroke-linejoin="round"/></g>';
    /* the phone */
    const R = rng(21); let qr = '';
    const finder = (x, y) => '<rect x="' + x + '" y="' + y + '" width="70" height="70" fill="' + C.navy + '"/><rect x="' + (x + 10) + '" y="' + (y + 10) + '" width="50" height="50" fill="' + C.cream + '"/><rect x="' + (x + 20) + '" y="' + (y + 20) + '" width="30" height="30" fill="' + C.navy + '"/>';
    for (let i = 0; i < 21; i++) for (let j = 0; j < 21; j++) { if ((i < 8 && j < 8) || (i < 8 && j > 12) || (i > 12 && j < 8)) continue; if (R() < 0.47) qr += '<rect x="' + (j * 10) + '" y="' + (i * 10) + '" width="10.4" height="10.4" fill="' + C.navy + '"/>'; }
    qr += finder(0, 0) + finder(140, 0) + finder(0, 140);
    s += '<g transform="translate(724 800) rotate(7)">';
    s += '<rect x="-196" y="-372" width="392" height="744" rx="54" fill="' + C.ink + '" opacity=".28" transform="translate(16 18)"/>';
    s += '<rect x="-196" y="-372" width="392" height="744" rx="54" fill="' + C.deep + '" stroke="' + C.ink + '" stroke-width="8"/><rect x="-174" y="-350" width="348" height="700" rx="36" fill="' + C.navy2 + '"/><rect x="-46" y="-338" width="92" height="22" rx="11" fill="' + C.deep + '"/>';
    /* status bar: no bars, low battery */
    [0, 1, 2, 3].forEach(i => { s += '<rect x="' + (-150 + i * 13) + '" y="' + (-292 - i * 6) + '" width="8" height="' + (8 + i * 6) + '" rx="2" fill="none" stroke="' + C.cream + '" stroke-width="2.5" opacity=".7"/>'; });
    s += '<text x="-92" y="-284" font-family="' + BF + '" font-weight="600" font-size="21" fill="' + C.cream + '">No service</text>';
    s += '<rect x="96" y="-302" width="46" height="22" rx="6" fill="none" stroke="' + C.cream + '" stroke-width="3"/><rect x="144" y="-296" width="5" height="10" rx="2" fill="' + C.cream + '"/><rect x="100" y="-298" width="13" height="14" rx="3" fill="' + C.amber + '"/>';
    /* the ticket */
    s += '<path d="M-150-250H150V-10A20 20 0 0 0 150 30V276H-150V30A20 20 0 0 0-150-10Z" fill="' + C.cream + '"/>';
    s += '<path d="M-124 10H124" stroke="' + C.navy + '" stroke-width="4" stroke-dasharray="10 9" opacity=".5"/>';
    s += '<text x="-124" y="-196" font-family="' + HF + '" font-weight="800" font-size="50" fill="' + C.navy + '">Airshow ticket</text>';
    s += '<text x="-124" y="-152" font-family="' + BF + '" font-weight="600" font-size="24" fill="' + C.navy + '">Saturday, one adult</text>';
    s += '<text x="-124" y="-112" font-family="' + BF + '" font-weight="600" font-size="24" fill="' + C.redDk + '">Car park B, gate 3</text>';
    s += '<path d="' + JET_TOP + '" transform="translate(96 -66) rotate(50) scale(.62)" fill="' + C.teal + '"/>';
    s += '<g transform="translate(-105 44)">' + qr + '</g>';
    s += '<rect x="-150" y="296" width="300" height="40" rx="20" fill="' + C.teal + '"/><path d="M-116 316l9 9 17-18" fill="none" stroke="' + C.deep + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><text x="-80" y="324" font-family="' + BF + '" font-weight="700" font-size="22" fill="' + C.deep + '">Saved to your photos</text>';
    s += '</g>';
    s += copy('h7', { top: 84, lines: ['SCREENSHOT', 'YOUR TICKET.'], head: { fill: C.cream, max: 215, gap: 22 }, gap: 44, block: { sub: ['Signal is poor once', 'thousands of phones', 'share one field.'], tips: [['Save your tickets and', 'parking pass to', 'your photos.'], ['Screenshot your last', 'train or bus home.'], ['Pack a power bank', 'and keep 30% for', 'the trip home.']], fill: C.cream, accent: C.yellow, subFill: C.yellow, subSize: 44, tipSize: 36, subGap: 38, tipGap: 22 } });
    return s;
  }
});

/* 8. Slow shutter for propellers */
POSTERS.push({
  slug: 'slow-down-for-propellers', title: 'Slow down for propellers', pose: 'photo',
  text: 'A fast shutter freezes the blades, so the aircraft looks parked in the sky. Propellers and rotors: 1/160 to 1/250 second. Fast jets: 1/1000 second or faster. Change your settings before each display, not during it.',
  draw() {
    let s = '<rect width="' + W + '" height="' + H + '" fill="' + C.blue + '"/>';
    s += '<circle cx="500" cy="372" r="330" fill="' + C.blueLt + '" opacity=".55"/>';
    /* the propeller, turning: a soft disc over the nose with the yellow tips drawn into a ring */
    const disc = '<g transform="translate(47 396) rotate(6)"><ellipse rx="34" ry="170" fill="' + C.white + '" opacity=".5"/><ellipse rx="34" ry="170" fill="none" stroke="' + C.yellow + '" stroke-width="13"/><ellipse rx="20" ry="112" fill="none" stroke="' + C.white + '" stroke-width="5" opacity=".7" stroke-dasharray="90 50"/></g>';
    s += plane('spitfire', { x: 500, y: 384, w: 670, rot: -7, outline: C.ink, ow: 9, after: disc });
    /* shutter speed tag */
    s += '<g transform="translate(812 150) rotate(8)"><rect x="-120" y="-56" width="240" height="112" rx="18" fill="' + C.yellow + '" stroke="' + C.ink + '" stroke-width="8"/><text x="0" y="-12" text-anchor="middle" font-family="' + BF + '" font-weight="700" font-size="26" fill="' + C.ink + '">Shutter speed</text><text x="0" y="38" text-anchor="middle" font-family="' + HF + '" font-weight="800" font-size="56" fill="' + C.ink + '">1/200</text></g>';
    s += copy('h8', { bottom: 1238, lines: ['SLOW DOWN FOR', 'PROPELLERS.'], head: { fill: C.cream, max: 190, gap: 20 }, gap: 32, block: { sub: ['A fast shutter freezes the blades, so the', 'aircraft looks parked in the sky.'], tips: [['Propellers and rotors: 1/160 to 1/250 second.'], ['Fast jets: 1/1000 second or faster.'], ['Change your settings before each display, not during it.']], fill: C.cream, accent: C.yellow, subFill: C.yellow, subSize: 36, subGap: 26, tipGap: 12 } });
    return s;
  }
});

/* 9. Number on the wrist */
POSTERS.push({
  slug: 'your-number-on-their-wrist', title: 'Your number on their wrist', pose: 'hello',
  text: 'Children wander when everyone is looking up. Write your mobile number on a wristband. Agree a meeting point as soon as you arrive. Take a photo of them that morning, outfit and all.',
  draw() {
    let s = '<rect width="' + W + '" height="' + H + '" fill="' + C.teal + '"/>';
    s += '<circle cx="250" cy="330" r="250" fill="' + C.tealPale + '" opacity=".45"/>';
    /* the aircraft everyone is watching */
    s += '<path d="M468 322Q570 268 648 224" fill="none" stroke="' + C.cream + '" stroke-width="9" stroke-linecap="round" stroke-dasharray="2 22"/>';
    s += plane('swordfish', { x: 806, y: 150, w: 330, rot: -9, outline: C.ink, ow: 7 });
    /* ground */
    s += '<path d="M0 470Q500 440 1000 470V1300H0Z" fill="' + C.tealDk + '"/>';
    /* grown up and child, hand in hand, child pointing */
    s += '<g fill="' + C.deep + '" stroke="' + C.deep + '" stroke-linecap="round">';
    s += '<circle cx="232" cy="212" r="33" stroke="none"/><rect x="188" y="254" width="88" height="124" rx="26" stroke="none"/><rect x="194" y="352" width="34" height="112" rx="14" stroke="none"/><rect x="236" y="352" width="34" height="112" rx="14" stroke="none"/><path d="M198 276L180 356" stroke-width="24" fill="none"/><path d="M268 276L322 352" stroke-width="24" fill="none"/>';
    s += '<circle cx="368" cy="318" r="26" stroke="none"/><rect x="338" y="350" width="60" height="70" rx="18" stroke="none"/><rect x="341" y="402" width="24" height="62" rx="10" stroke="none"/><rect x="371" y="402" width="24" height="62" rx="10" stroke="none"/><path d="M344 364L322 352" stroke-width="18" fill="none"/><path d="M392 364L452 322" stroke-width="18" fill="none"/>';
    s += '</g>';
    s += '<circle cx="322" cy="352" r="9" fill="' + C.yellow + '"/>';
    /* the wristband */
    s += '<g transform="translate(500 632) rotate(-5)">';
    s += '<rect x="-452" y="-84" width="904" height="168" rx="30" fill="' + C.ink + '" opacity=".28" transform="translate(10 14)"/>';
    s += '<rect x="-452" y="-84" width="904" height="168" rx="30" fill="' + C.yellow + '" stroke="' + C.ink + '" stroke-width="9"/>';
    s += '<rect x="-452" y="-84" width="112" height="168" rx="30" fill="' + C.amber + '" stroke="' + C.ink + '" stroke-width="9"/><circle cx="-396" cy="0" r="24" fill="' + C.cream + '" stroke="' + C.ink + '" stroke-width="8"/>';
    for (let i = 0; i < 5; i++) s += '<circle cx="' + (286 + i * 30) + '" cy="-50" r="7" fill="' + C.ink + '" opacity=".75"/>';
    s += '<text x="-312" y="-36" font-family="' + BF + '" font-weight="700" font-size="27" fill="' + C.ink + '">If I am lost, please call</text>';
    s += '<text x="-316" y="54" font-family="' + HAND + '" font-weight="700" font-size="100" fill="' + C.blue + '">Mum 07123456789</text>';
    s += '</g>';
    s += copy('h9', { bottom: 1238, lines: ['YOUR NUMBER', 'ON THEIR WRIST.'], head: { fill: C.cream, max: 190, gap: 20 }, gap: 34, block: { sub: ['Children wander when everyone is looking up.'], tips: [['Write your mobile number on a wristband.'], ['Agree a meeting point as soon as you arrive.'], ['Take a photo of them that morning, outfit and all.']], fill: C.cream, accent: C.yellow, subFill: C.yellow, subGap: 28, tipGap: 12 } });
    return s;
  }
});

/* 10. Getting home */
POSTERS.push({
  slug: 'let-the-queue-go-first', title: 'Let the queue go first', pose: 'cheer',
  text: 'Everyone leaves at once. You do not have to. Keep a flask and a snack back for the car park. Watch the aircraft depart while the traffic clears. Know your last train or bus before you settle in.',
  draw() {
    let s = bands([[0, '#2A2350'], [470, '#4A3D7A'], [560, C.purple], [630, C.red], [690, C.amber], [735, C.yellow]]);
    s += stars(3, 26, 300, C.cream);
    s += '<circle cx="290" cy="760" r="118" fill="' + C.cream + '"/>';
    s += plane('c17', { x: 646, y: 604, w: 470, rot: 5, ramp: ['#141029', '#2A2350', '#4A3D7A', '#8C7DB8'] });
    /* land and the road out */
    s += '<path d="M0 772Q240 742 470 770T1000 756V1300H0Z" fill="' + C.deep + '"/>';
    const P = [[1120, 1030], [380, 1070], [900, 850], [322, 776]];
    const bez = t => { const u = 1 - t; return [0, 1].map(k => u * u * u * P[0][k] + 3 * u * u * t * P[1][k] + 3 * u * t * t * P[2][k] + t * t * t * P[3][k]); };
    const wid = t => 6 + 250 * Math.pow(1 - t, 1.6);
    let L = [], Rr = [], pts = [];
    for (let i = 0; i <= 60; i++) { const t = i / 60, p = bez(t), q = bez(Math.min(1, t + 0.01)), q0 = bez(Math.max(0, t - 0.01)); let dx = q[0] - q0[0], dy = q[1] - q0[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d; const w = wid(t) / 2; L.push([p[0] - dy * w, p[1] + dx * w * 0.42]); Rr.push([p[0] + dy * w, p[1] - dx * w * 0.42]); pts.push({ p, w: wid(t), nx: -dy, ny: dx * 0.42 }); }
    s += '<path d="M' + L.concat(Rr.reverse()).map(p => r1(p[0]) + ' ' + r1(p[1])).join('L') + 'Z" fill="#27486A"/>';
    /* tail lights, nose to tail, in the left lane */
    let t = 0.02;
    while (t < 0.985) { const p = bez(t), w = wid(t), n = pts[Math.min(60, Math.round(t * 60))], x = r1(p[0] - n.nx * w * 0.2), y = r1(p[1] - n.ny * w * 0.2), r = Math.max(2, w * 0.045); s += '<circle cx="' + x + '" cy="' + y + '" r="' + r1(r * 2.3) + '" fill="' + C.red + '" opacity=".28"/><circle cx="' + x + '" cy="' + y + '" r="' + r1(r) + '" fill="' + C.red + '"/>'; t += 0.011 + 0.036 * Math.pow(1 - t, 1.3); }
    /* you, not in it: chair, flask and a mug */
    s += '<g transform="translate(160 930) scale(.74)" stroke-linecap="round"><path d="M-84 0L84 150M84 0L-84 150" stroke="' + C.cream + '" stroke-width="13"/><path d="M-96-178V8M96-178V8" stroke="' + C.cream + '" stroke-width="13"/><rect x="-96" y="-166" width="192" height="104" rx="10" fill="' + C.teal + '"/><path d="M-116-40H-70M70-40H116" stroke="' + C.cream + '" stroke-width="14"/><rect x="-104" y="-8" width="208" height="28" rx="10" fill="' + C.teal + '"/></g>';
    s += '<g transform="translate(296 1040) scale(1.15)"><rect x="-16" y="-70" width="32" height="74" rx="8" fill="' + C.yellow + '"/><rect x="-12" y="-88" width="24" height="22" rx="6" fill="' + C.cream + '"/><rect x="-16" y="-44" width="32" height="10" fill="' + C.amber + '"/><rect x="34" y="-26" width="30" height="30" rx="6" fill="' + C.cream + '"/><path d="M64-18h8a7 7 0 0 1 0 14h-8" fill="none" stroke="' + C.cream + '" stroke-width="5"/><path d="M42-36q-6-10 0-18t0-18M56-36q-6-10 0-18" fill="none" stroke="' + C.cream + '" stroke-width="4" stroke-linecap="round" opacity=".6"/></g>';
    s += copy('h10', { top: 84, lines: ['LET THE QUEUE', 'GO FIRST.'], head: { fill: C.cream, max: 205, gap: 22 }, gap: 34, block: { sub: ['Everyone leaves at once. You do not have to.'], fill: C.yellow, subSize: 40 } });
    const b = block({ tips: [['Keep a flask and a snack back for the car park.'], ['Watch the aircraft depart while the traffic clears.'], ['Know your last train or bus before you settle in.']], fill: C.cream, accent: C.yellow, tipSize: 32, tipGap: 18 });
    s += '<g transform="translate(0 ' + (1244 - b.h) + ')">' + b.svg + '</g>';
    return s;
  }
});

/* ---------- posters 11 to 20 ---------- */

/* a simple figure, drawn from the feet at x, y. k 1 is a grown up about 250 tall. arm: 'right', 'left' or 'both' raised */
function person(x, y, k, fill, arm) {
  const up = s => 'M' + (s * 32) + '-166L' + (s * 96) + '-232', down = s => 'M' + (s * 34) + '-164L' + (s * 50) + '-88';
  return `<g transform="translate(${x} ${y}) scale(${k})" fill="${fill}" stroke="${fill}" stroke-linecap="round"><circle cx="0" cy="-222" r="31" stroke="none"/><rect x="-43" y="-184" width="86" height="118" rx="26" stroke="none"/><rect x="-37" y="-96" width="33" height="96" rx="13" stroke="none"/><rect x="4" y="-96" width="33" height="96" rx="13" stroke="none"/><path d="${arm === 'right' || arm === 'both' ? up(1) : down(1)}" stroke-width="23" fill="none"/><path d="${arm === 'left' || arm === 'both' ? up(-1) : down(-1)}" stroke-width="23" fill="none"/></g>`;
}
function tipsAt(bottom, tips, o) {
  const b = block(Object.assign({ tips: tips, fill: C.cream, accent: C.yellow, tipSize: 32, tipGap: 18 }, o || {}));
  return '<g transform="translate(0 ' + r1(bottom - b.h) + ')">' + b.svg + '</g>';
}

/* 11. Pack the night before */
POSTERS.push({
  slug: 'pack-the-night-before', title: 'Pack the night before', pose: 'rest',
  text: 'Show mornings start early and go fast. Charge phones, cameras and the power bank. Tickets saved, bags packed and by the door. Fuel in the car and the alarm set.',
  draw() {
    let s = `<rect width="${W}" height="${H}" fill="${C.deep}"/>` + stars(13, 70, 900, C.cream);
    /* moon */
    s += `<circle cx="150" cy="560" r="62" fill="${C.cream}"/><circle cx="176" cy="542" r="54" fill="${C.deep}"/>`;
    /* dreaming of tomorrow */
    s += `<g transform="translate(14 52)" fill="${C.cream}"><circle cx="596" cy="676" r="12"/><circle cx="628" cy="644" r="18"/><ellipse cx="760" cy="548" rx="196" ry="108"/><circle cx="620" cy="560" r="62"/><circle cx="900" cy="560" r="58"/><circle cx="700" cy="476" r="60"/><circle cx="820" cy="474" r="64"/></g>`;
    s += plane('rafale', { x: 774, y: 598, w: 290, rot: -6, outline: C.ink, ow: 6 });
    /* floor */
    s += `<rect y="960" width="${W}" height="340" fill="${C.navy}"/><rect y="960" width="${W}" height="8" fill="${C.navy2}"/>`;
    /* water bottle and sun cream */
    s += `<g transform="translate(118 960)"><rect x="-30" y="-176" width="60" height="176" rx="16" fill="${C.teal}" stroke="${C.ink}" stroke-width="7"/><rect x="-18" y="-204" width="36" height="34" rx="8" fill="${C.cream}" stroke="${C.ink}" stroke-width="7"/><rect x="-30" y="-120" width="60" height="44" fill="${C.tealPale}" opacity=".6"/></g>`;
    s += `<g transform="translate(222 960)"><path d="M-34 0V-110Q-34-140 0-140T34-110V0Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/><rect x="-16" y="-166" width="32" height="30" rx="6" fill="${C.cream}" stroke="${C.ink}" stroke-width="7"/><circle cx="0" cy="-66" r="20" fill="${C.amber}"/><path d="M0-98V-88M0-44V-34M-32-66H-22M22-66H32" stroke="${C.amber}" stroke-width="6" stroke-linecap="round"/></g>`;
    /* the bag */
    s += `<g transform="translate(470 960)"><path d="M-56-340Q0-420 56-340" fill="none" stroke="${C.ink}" stroke-width="20" stroke-linecap="round"/><rect x="-150" y="-346" width="300" height="346" rx="74" fill="${C.blue}" stroke="${C.ink}" stroke-width="9"/><path d="M-150-250H150" stroke="${C.ink}" stroke-width="8" opacity=".45"/><rect x="-100" y="-190" width="200" height="140" rx="26" fill="${C.blueLt}" stroke="${C.ink}" stroke-width="8"/><path d="M-70-148H70" stroke="${C.ink}" stroke-width="7" stroke-linecap="round" opacity=".5"/><rect x="-12" y="-158" width="24" height="34" rx="8" fill="${C.yellow}" stroke="${C.ink}" stroke-width="5"/><path d="M-110-346V-300M110-346V-300" stroke="${C.ink}" stroke-width="14" stroke-linecap="round" opacity=".5"/></g>`;
    /* ear defenders, camera and tickets */
    s += `<g transform="translate(700 960)"><path d="M-44-62A46 50 0 0 1 44-62" fill="none" stroke="${C.ink}" stroke-width="22" stroke-linecap="round"/><path d="M-44-62A46 50 0 0 1 44-62" fill="none" stroke="${C.cream}" stroke-width="10" stroke-linecap="round"/><rect x="-70" y="-78" width="40" height="78" rx="18" fill="${C.yellow}" stroke="${C.ink}" stroke-width="7"/><rect x="30" y="-78" width="40" height="78" rx="18" fill="${C.yellow}" stroke="${C.ink}" stroke-width="7"/></g>`;
    s += `<g transform="translate(860 960)"><rect x="-34" y="-112" width="50" height="24" rx="6" fill="${C.grey}" stroke="${C.ink}" stroke-width="7"/><rect x="-78" y="-96" width="156" height="96" rx="14" fill="${C.cream}" stroke="${C.ink}" stroke-width="8"/><circle cx="6" cy="-48" r="34" fill="${C.navy2}" stroke="${C.ink}" stroke-width="8"/><circle cx="6" cy="-48" r="16" fill="${C.teal}"/><circle cx="0" cy="-54" r="5" fill="${C.white}"/><rect x="48" y="-84" width="18" height="10" rx="3" fill="${C.red}"/></g>`;
    s += `<g transform="translate(330 1010) rotate(-12)"><rect x="-70" y="-26" width="140" height="52" rx="8" fill="${C.cream}" stroke="${C.ink}" stroke-width="6"/><path d="M26-26V26" stroke="${C.ink}" stroke-width="4" stroke-dasharray="6 6"/><path d="M-52-6H8M-52 10H-12" stroke="${C.navy}" stroke-width="6" stroke-linecap="round"/></g>`;
    s += copy('h11', { top: 84, lines: ['PACK THE', 'NIGHT BEFORE.'], head: { fill: C.cream, max: 200, gap: 22 }, gap: 34, block: { sub: ['Show mornings start early and go fast.'], fill: C.yellow, subSize: 40 } });
    s += tipsAt(1244, [['Charge phones, cameras and the power bank.'], ['Tickets saved, bags packed and by the door.'], ['Fuel in the car and the alarm set.']]);
    return s;
  }
});

/* 12. Check before you set off */
POSTERS.push({
  slug: 'check-before-you-set-off', title: 'Check before you set off', pose: 'rain',
  text: 'Weather can change the flying on the day. Look at the show website and socials that morning. Check your trains, roads and car park too. Showers pass. The flying often carries on.',
  draw() {
    let s = `<rect width="${W}" height="${H}" fill="#B5CBD9"/>`;
    s += `<circle cx="318" cy="150" r="78" fill="${C.yellow}"/>`;
    const cloud = (x, y, k, f, o) => `<g transform="translate(${x} ${y}) scale(${k})" fill="${f}" opacity="${o}"><circle cx="-90" cy="10" r="62"/><circle cx="0" cy="-40" r="92"/><circle cx="104" cy="0" r="72"/><rect x="-150" y="0" width="324" height="74" rx="37"/></g>`;
    s += cloud(240, 230, 1.15, '#EEF3F6', 1) + cloud(820, 150, 0.9, '#8FA3B0', 0.75) + cloud(640, 610, 1.3, '#8FA3B0', 0.6) + cloud(900, 520, 0.8, '#EEF3F6', 0.95);
    for (let i = 0; i < 9; i++) s += `<path d="M${548 + i * 44} ${690 + (i % 2) * 20}l-14 34" stroke="${C.blue}" stroke-width="10" stroke-linecap="round" opacity=".55"/>`;
    s += plane('a400m', { x: 668, y: 350, w: 400, rot: 0, outline: C.ink, ow: 8 });
    /* windsock, well filled */
    s += `<rect x="142" y="352" width="18" height="470" rx="6" fill="${C.cream}" stroke="${C.ink}" stroke-width="7"/>`;
    s += `<g transform="translate(160 372) rotate(9)">` + [0, 1, 2, 3, 4].map(i => { const x0 = i * 62, x1 = x0 + 62, h0 = 46 - i * 6, h1 = 46 - (i + 1) * 6; return `<path d="M${x0} ${-h0}L${x1} ${-h1}V${h1}L${x0} ${h0}Z" fill="${i % 2 ? C.cream : C.red}" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/>`; }).join('') + `</g>`;
    s += `<path d="M0 772Q500 728 1000 772V1300H0Z" fill="${C.navy}"/>`;
    s += copy('h12', { bottom: 1238, lines: ['CHECK BEFORE', 'YOU SET OFF.'], head: { fill: C.cream, max: 172, gap: 20 }, gap: 32, block: { sub: ['Weather can change the flying on the day.'], tips: [['Look at the show website and socials that morning.'], ['Check your trains, roads and car park too.'], ['Showers pass. The flying often carries on.']], fill: C.cream, accent: C.yellow, subFill: C.yellow, subGap: 28, tipGap: 12 } });
    return s;
  }
});

/* 13. Bring some cash */
POSTERS.push({
  slug: 'bring-some-cash', title: 'Bring some cash', pose: 'tip',
  text: 'Card machines stop when the signal does. Most stalls take cards, until the signal goes. Small notes and coins are the most useful. Keep it somewhere separate from your cards.',
  draw() {
    let s = `<rect width="${W}" height="${H}" fill="${C.yellow}"/><path d="M0 930L1000 820V1300H0Z" fill="${C.amber}"/>`;
    /* a note worth having */
    s += `<g transform="translate(590 760) rotate(-7)"><rect x="-330" y="-176" width="660" height="352" rx="16" fill="${C.ink}" opacity=".25" transform="translate(12 16)"/><rect x="-330" y="-176" width="660" height="352" rx="16" fill="${C.cream}" stroke="${C.ink}" stroke-width="9"/><rect x="-306" y="-152" width="612" height="304" rx="8" fill="none" stroke="${C.tealDk}" stroke-width="5"/><circle cx="212" cy="76" r="62" fill="${C.teal}" stroke="${C.ink}" stroke-width="7"/><text x="212" y="100" text-anchor="middle" font-family="${HF}" font-weight="800" font-size="70" fill="${C.cream}">10</text><text x="-60" y="-96" font-family="${HF}" font-weight="800" font-size="50" fill="${C.navy}">Ice cream money</text><path d="M-60-72H290" stroke="${C.tealDk}" stroke-width="5"/>`;
    s += plane('blenheim', { x: 30, y: 44, w: 250, rot: 0, outline: C.ink, ow: 5 }) + `</g>`;
    /* the card machine, sulking */
    s += `<g transform="translate(232 792) rotate(8)"><rect x="-74" y="176" width="148" height="124" rx="12" fill="${C.red}" stroke="${C.ink}" stroke-width="8"/><rect x="-74" y="246" width="148" height="20" fill="${C.ink}" opacity=".5"/><rect x="-140" y="-240" width="280" height="470" rx="34" fill="${C.navy}" stroke="${C.ink}" stroke-width="9"/><rect x="-108" y="-206" width="216" height="136" rx="12" fill="${C.tealPale}" stroke="${C.ink}" stroke-width="7"/>`;
    [0, 1, 2, 3].forEach(i => { s += `<rect x="${-84 + i * 15}" y="${-168 - i * 7}" width="10" height="${10 + i * 7}" rx="2" fill="none" stroke="${C.navy}" stroke-width="3"/>`; });
    s += `<path d="M-30-196l22 22m0-22l-22 22" stroke="${C.red}" stroke-width="5" stroke-linecap="round"/><text x="0" y="-104" text-anchor="middle" font-family="${BF}" font-weight="700" font-size="32" fill="${C.navy}">No signal</text>`;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) s += `<rect x="${-100 + c * 72}" y="${-36 + r * 58}" width="56" height="42" rx="10" fill="${r === 3 ? [C.red, C.yellow, C.teal][c] : C.cream}" stroke="${C.ink}" stroke-width="5"/>`;
    s += `</g>`;
    /* coins */
    const coin = (x, y) => `<ellipse cx="${x}" cy="${y + 12}" rx="58" ry="20" fill="${C.redDk}" stroke="${C.ink}" stroke-width="7"/><ellipse cx="${x}" cy="${y}" rx="58" ry="20" fill="${C.cream}" stroke="${C.ink}" stroke-width="7"/><ellipse cx="${x}" cy="${y}" rx="36" ry="11" fill="none" stroke="${C.amber}" stroke-width="5"/>`;
    s += coin(820, 1010) + coin(828, 984) + coin(816, 958) + coin(930, 1016);
    s += copy('h13', { top: 84, lines: ['BRING SOME', 'CASH.'], head: { fill: C.navy, max: 205, gap: 22 }, gap: 34, block: { sub: ['Card machines stop when the signal does.'], fill: C.redDk, subSize: 40 } });
    s += tipsAt(1244, [['Most stalls take cards, until the signal goes.'], ['Small notes and coins are the most useful.'], ['Keep it somewhere separate from your cards.']], { fill: C.navy, accent: C.redDk });
    return s;
  }
});

/* 14. Eat early or eat late */
POSTERS.push({
  slug: 'eat-early-or-eat-late', title: 'Eat early or eat late', pose: 'hello',
  text: 'The food queues are longest at lunchtime. Eat before midday or after two. A packed lunch saves money and queueing. Check the rules on bringing your own food and drink.',
  draw() {
    let s = `<rect width="${W}" height="${H}" fill="${C.cream}"/><rect width="${W}" height="300" fill="${C.glass}" opacity=".6"/>`;
    s += plane('pair', { x: 520, y: 152, w: 560, rot: -3, outline: C.ink, ow: 7 });
    const cx = 500, cy = 528, R = 226, pt = (a, r) => r1(cx + Math.cos(a * Math.PI / 180) * r) + ' ' + r1(cy + Math.sin(a * Math.PI / 180) * r);
    /* knife and fork */
    s += `<g fill="${C.navy}"><rect x="120" y="470" width="26" height="290" rx="13"/><path d="M92 320V430Q92 476 133 476T174 430V320H156V420H142V320H124V420H110V320Z"/><rect x="852" y="500" width="26" height="260" rx="13"/><path d="M852 520V320Q902 350 902 440T878 520Z"/></g>`;
    /* the clock, with the busy two hours marked */
    s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${C.white}" stroke="${C.ink}" stroke-width="16"/>`;
    s += `<path d="M${cx} ${cy}L${pt(-90, R - 16)}A${R - 16} ${R - 16} 0 0 1 ${pt(-30, R - 16)}Z" fill="${C.red}"/>`;
    for (let i = 0; i < 12; i++) s += `<path d="M${pt(i * 30, R - 34)}L${pt(i * 30, R - 14)}" stroke="${i === 9 || i === 10 ? C.cream : C.ink}" stroke-width="${i % 3 ? 6 : 11}" stroke-linecap="round"/>`;
    s += `<text x="${cx + 62}" y="${cy - 96}" font-family="${BF}" font-weight="700" font-size="30" fill="${C.cream}" transform="rotate(30 ${cx + 62} ${cy - 96})">Busy</text>`;
    [[12, -90], [3, 0], [6, 90], [9, 180]].forEach(n => { const a = n[1] * Math.PI / 180, x = cx + Math.cos(a) * (R - 74) + (n[0] === 12 ? -34 : 0), y = cy + Math.sin(a) * (R - 74) + 20; s += `<text x="${r1(x)}" y="${r1(y)}" text-anchor="middle" font-family="${HF}" font-weight="800" font-size="60" fill="${C.navy}">${n[0]}</text>`; });
    s += `<path d="M${cx} ${cy}L${pt(250, 112)}" stroke="${C.navy}" stroke-width="18" stroke-linecap="round"/><path d="M${cx} ${cy}L${pt(30, 150)}" stroke="${C.navy}" stroke-width="11" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="17" fill="${C.teal}" stroke="${C.ink}" stroke-width="7"/>`;
    s += copy('h14', { bottom: 1238, lines: ['EAT <tspan fill="' + C.tealDk + '">EARLY</tspan>', 'OR EAT <tspan fill="' + C.tealDk + '">LATE.</tspan>'], head: { fill: C.navy, max: 172, gap: 20 }, gap: 30, block: { sub: ['The food queues are longest at lunchtime.'], tips: [['Eat before midday or after two.'], ['A packed lunch saves money and queueing.'], ['Check the rules on bringing your own food and drink.']], fill: C.navy, accent: C.red, subFill: C.redDk, subSize: 36, subGap: 26, tipGap: 12 } });
    return s;
  }
});

/* 15. Pick a meeting point */
POSTERS.push({
  slug: 'pick-a-meeting-point', title: 'Pick a meeting point', pose: 'map',
  text: 'Phones fail in a crowd. A landmark does not. Choose something tall that you can see from anywhere. Say it out loud and point at it when you arrive. Show children where the lost children point is.',
  draw() {
    let s = `<rect width="${W}" height="${H}" fill="${C.tealPale}"/>`;
    s += `<g fill="${C.white}" opacity=".65"><rect x="560" y="120" width="250" height="50" rx="25"/><rect x="620" y="90" width="140" height="56" rx="28"/><rect x="40" y="470" width="240" height="46" rx="23"/><rect x="96" y="444" width="120" height="50" rx="25"/></g>`;
    s += plane('chinook', { x: 262, y: 236, w: 380, rot: -3, outline: C.ink, ow: 7 });
    /* the tower, with a flag nobody can miss */
    s += `<rect x="694" y="96" width="12" height="190" fill="${C.ink}"/><path d="M706 100Q760 82 810 104T914 100V178Q864 198 810 178T706 174Z" fill="${C.red}" stroke="${C.ink}" stroke-width="8" stroke-linejoin="round"/><circle cx="810" cy="140" r="24" fill="${C.cream}"/>`;
    s += `<rect x="636" y="372" width="128" height="352" fill="${C.cream}" stroke="${C.ink}" stroke-width="9"/><path d="M636 470H764M636 570H764" stroke="${C.ink}" stroke-width="6" opacity=".25"/><rect x="676" y="640" width="48" height="84" rx="6" fill="${C.navy}"/>`;
    s += `<path d="M584 286H816L776 376H624Z" fill="${C.navy}" stroke="${C.ink}" stroke-width="9" stroke-linejoin="round"/><path d="M606 300H794L770 360H630Z" fill="${C.glass}"/><path d="M660 300L668 360M700 300V360M740 300L732 360" stroke="${C.navy}" stroke-width="7"/><rect x="568" y="268" width="264" height="24" rx="8" fill="${C.cream}" stroke="${C.ink}" stroke-width="8"/>`;
    s += `<path d="M0 716Q500 690 1000 716V1300H0Z" fill="${C.navy}"/>`;
    /* everyone finding their way back to it */
    s += `<g fill="none" stroke="${C.yellow}" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 18"><path d="M150 742Q380 790 660 736"/><path d="M930 744Q840 780 742 738"/><path d="M430 760Q560 780 664 742"/></g>`;
    s += person(110, 760, 0.5, C.cream, 'right') + person(912, 762, 0.5, C.cream, 'left') + person(404, 772, 0.5, C.cream) + person(458, 774, 0.32, C.yellow, 'right');
    s += copy('h15', { bottom: 1238, lines: ['PICK A', 'MEETING POINT.'], head: { fill: C.cream, max: 150, gap: 18 }, gap: 30, block: { sub: ['Phones fail in a crowd. A landmark does not.'], tips: [['Choose something tall that you can see from anywhere.'], ['Say it out loud and point at it when you arrive.'], ['Show children where the lost children point is.']], fill: C.cream, accent: C.yellow, subFill: C.yellow, subGap: 26, tipGap: 12 } });
    return s;
  }
});

/* 16. It's behind you */
POSTERS.push({
  slug: 'its-behind-you', title: 'It’s behind you', pose: 'headsup',
  text: 'Fast jets like to arrive from behind the crowd. Listen to the commentary. It tells you where to look. Pitch within earshot of a speaker. Use the first pass to learn the route.',
  draw() {
    let s = bands([[0, '#2A2350'], [640, '#4A3D7A'], [800, C.purple], [900, '#8C7DB8']]) + stars(9, 24, 420, C.cream);
    /* the one they are all watching, already leaving */
    s += `<path d="M560 800Q760 640 900 500" fill="none" stroke="${C.cream}" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 20" opacity=".8"/>`;
    s += plane('danishf16', { x: 912, y: 480, w: 130, rot: -42, outline: C.ink, ow: 4 });
    /* the one arriving behind them */
    for (let i = 0; i < 4; i++) s += `<path d="M${-20} ${626 + i * 26}H${70 - i * 16}" stroke="${C.cream}" stroke-width="8" stroke-linecap="round" opacity="${0.75 - i * 0.12}"/>`;
    s += plane('f35', { x: 322, y: 640, w: 470, rot: -5, outline: C.ink, ow: 8 });
    /* speakers, doing their best */
    s += `<rect x="930" y="600" width="14" height="420" fill="#141029"/><g transform="translate(928 640)"><path d="M0-22L-70-48V48L0 22Z" fill="${C.cream}" stroke="#141029" stroke-width="7" stroke-linejoin="round"/><rect x="-6" y="-26" width="26" height="52" rx="6" fill="#141029"/></g>`;
    [0, 1, 2].forEach(i => { s += `<path d="M${838 - i * 30} ${640 - 34 - i * 16}Q${816 - i * 30} 640 ${838 - i * 30} ${640 + 34 + i * 16}" fill="none" stroke="${C.yellow}" stroke-width="8" stroke-linecap="round" opacity="${1 - i * 0.25}"/>`; });
    /* the crowd, pointing the wrong way */
    s += `<rect y="1010" width="${W}" height="300" fill="#141029"/>`;
    [[430, 0.62, 'right'], [520, 0.72, 'right'], [608, 0.5, 'right'], [690, 0.76, 'right'], [778, 0.6, 'right'], [856, 0.7, 'right'], [360, 0.4, 'right']].forEach(p => { s += person(p[0], 1024, p[1], '#141029', p[2]); });
    s += copy('h16', { top: 84, lines: ['IT’S', 'BEHIND YOU.'], head: { fill: C.cream, max: 190, gap: 22 }, gap: 34, block: { sub: ['Fast jets like to arrive from behind the crowd.'], fill: C.yellow, subSize: 39 } });
    s += tipsAt(1244, [['Listen to the commentary. It tells you where to look.'], ['Pitch within earshot of a speaker.'], ['Use the first pass to learn the route.']]);
    return s;
  }
});

/* 17. Talk to the crew */
POSTERS.push({
  slug: 'talk-to-the-crew', title: 'Talk to the crew', pose: 'point',
  text: 'Most people rush past the static display. Pilots and crews enjoy questions. Ask away. Go early, before the flying starts. Children can sometimes sit in a cockpit. Ask first.',
  draw() {
    let s = `<rect width="${W}" height="${H}" fill="${C.glass}"/>`;
    s += `<g fill="${C.teal}" opacity=".45"><path d="M-20 790V690Q160 610 340 690V790Z"/><rect x="800" y="716" width="220" height="74"/></g>`;
    s += `<rect y="786" width="${W}" height="520" fill="#33404D"/>`;
    for (let i = 0; i < 6; i++) s += `<rect x="${40 + i * 180}" y="1000" width="96" height="12" fill="${C.yellow}" opacity=".8"/>`;
    s += `<ellipse cx="580" cy="852" rx="290" ry="22" fill="${C.ink}" opacity=".35"/>`;
    s += plane('tornado', { x: 580, y: 664, w: 560, rot: 0, outline: C.ink, ow: 8 });
    /* rope line */
    [330, 560, 790, 990].forEach(x => { s += `<rect x="${x - 8}" y="872" width="16" height="92" rx="5" fill="${C.amber}" stroke="${C.ink}" stroke-width="6"/><circle cx="${x}" cy="868" r="13" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6"/>`; });
    s += `<path d="M330 886Q445 926 560 886Q675 926 790 886Q890 926 990 886" fill="none" stroke="${C.red}" stroke-width="10" stroke-linecap="round"/>`;
    /* the question, and the answer */
    s += person(128, 968, 0.86, C.tealDk, 'right') + person(238, 968, 0.5, C.navy, 'right');
    s += `<g><path d="M240 700L262 742 300 700Z" fill="${C.cream}"/><rect x="150" y="618" width="250" height="88" rx="30" fill="${C.cream}"/><text x="275" y="676" text-anchor="middle" font-family="${BF}" font-weight="700" font-size="36" fill="${C.navy}">How fast?</text></g>`;
    s += `<g><path d="M96 590L112 634 150 590Z" fill="${C.yellow}"/><rect x="40" y="510" width="170" height="86" rx="30" fill="${C.yellow}"/><text x="125" y="568" text-anchor="middle" font-family="${BF}" font-weight="700" font-size="38" fill="${C.navy}">Very.</text></g>`;
    s += copy('h17', { top: 84, lines: ['TALK TO', 'THE CREW.'], head: { fill: C.navy, max: 190, gap: 22 }, gap: 34, block: { sub: ['Most people rush past the static display.'], fill: C.redDk, subSize: 40 } });
    s += tipsAt(1244, [['Pilots and crews enjoy questions. Ask away.'], ['Go early, before the flying starts.'], ['Children can sometimes sit in a cockpit. Ask first.']]);
    return s;
  }
});

/* 18. Skip the car park */
POSTERS.push({
  slug: 'skip-the-car-park', title: 'Skip the car park', pose: 'fly',
  text: 'Many shows have a station close by. Look for a shuttle bus from the station to the gate. Book train tickets early. They are often cheaper. Screenshot your last train home before you travel.',
  draw() {
    let s = `<rect width="${W}" height="${H}" fill="${C.tealDk}"/><circle cx="760" cy="640" r="250" fill="${C.teal}" opacity=".3"/>`;
    s += plane('redarrow', { x: 800, y: 600, w: 250, rot: 14, outline: C.ink, ow: 6, before: `<path d="M40 470L-1700 440V520Z" fill="${C.cream}" opacity=".9"/>` });
    /* station sign */
    s += `<rect x="150" y="640" width="14" height="150" fill="${C.cream}"/><rect x="60" y="560" width="330" height="96" rx="12" fill="${C.cream}" stroke="${C.ink}" stroke-width="8"/><text x="84" y="604" font-family="${BF}" font-weight="700" font-size="30" fill="${C.navy}">Airshow shuttle bus</text><path d="M84 630H190M172 618l18 12-18 12" fill="none" stroke="${C.red}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
    /* the train */
    s += `<rect x="-40" y="1004" width="1080" height="14" fill="${C.cream}"/>` + Array.from({ length: 13 }, (_, i) => `<rect x="${i * 84 - 10}" y="1018" width="40" height="12" fill="${C.ink}" opacity=".5"/>`).join('');
    s += `<path d="M-40 760H700Q790 760 850 850L890 920Q900 960 860 972H-40Z" fill="${C.blue}" stroke="${C.ink}" stroke-width="9" stroke-linejoin="round"/>`;
    s += `<path d="M720 764Q790 768 846 852L886 922Q896 958 858 968H720Z" fill="${C.yellow}"/><path d="M-40 900H890" stroke="${C.cream}" stroke-width="12"/><path d="M-40 760H700Q790 760 850 850L890 920Q900 960 860 972H-40Z" fill="none" stroke="${C.ink}" stroke-width="9" stroke-linejoin="round"/>`;
    s += `<path d="M744 796Q784 806 822 860H744Z" fill="${C.glass}" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/>`;
    [0, 1, 2, 3].forEach(i => { s += `<rect x="${20 + i * 170}" y="796" width="${i === 3 ? 110 : 130}" height="70" rx="10" fill="${C.glass}" stroke="${C.ink}" stroke-width="7"/>`; });
    s += `<rect x="556" y="790" width="6" height="170" fill="${C.ink}" opacity=".4"/><circle cx="862" cy="936" r="12" fill="${C.cream}" stroke="${C.ink}" stroke-width="5"/>`;
    [90, 200, 560, 670].forEach(x => { s += `<circle cx="${x}" cy="978" r="28" fill="${C.ink}"/><circle cx="${x}" cy="978" r="11" fill="${C.grey}"/>`; });
    s += copy('h18', { top: 84, lines: ['SKIP THE', 'CAR PARK.'], head: { fill: C.cream, max: 190, gap: 22 }, gap: 34, block: { sub: ['Many shows have a station close by.'], fill: C.yellow, subSize: 40 } });
    s += tipsAt(1244, [['Look for a shuttle bus from the station to the gate.'], ['Book train tickets early. They are often cheaper.'], ['Screenshot your last train home before you travel.']]);
    return s;
  }
});

/* 19. Litter */
POSTERS.push({
  slug: 'litter-grounds-aircraft', title: 'Litter grounds aircraft', pose: 'oops',
  text: 'Loose rubbish can blow onto the runway and into an engine. Bag your rubbish as you go. Hold on to wrappers and hats when it is windy. Take it home if the bins are full.',
  draw() {
    let s = `<rect width="${W}" height="${H}" fill="#9AD4EC"/>`;
    s += `<g fill="${C.white}" opacity=".6"><rect x="640" y="470" width="300" height="50" rx="25"/><rect x="720" y="440" width="150" height="56" rx="28"/></g>`;
    /* the wind */
    s += `<g fill="none" stroke="${C.white}" stroke-width="9" stroke-linecap="round" opacity=".9"><path d="M30 560Q160 520 250 560T430 540"/><path d="M60 660Q200 630 300 664T470 650"/><path d="M40 770Q150 740 240 770"/></g>`;
    s += plane('hornet', { x: 690, y: 690, w: 430, rot: 4, outline: C.ink, ow: 8 });
    /* what got away */
    s += `<g transform="translate(250 600) rotate(-24)"><path d="M-44-58L44-58 38 58-38 58Z" fill="${C.red}" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/><path d="M-44-58l10-12 12 12 11-12 11 12 12-12 12 12 10-12 10 12" fill="${C.red}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/><circle cx="0" cy="4" r="22" fill="${C.yellow}" stroke="${C.ink}" stroke-width="5"/></g>`;
    s += `<g transform="translate(396 716) rotate(38)"><path d="M-30-44H30L22 44H-22Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/><path d="M-27-14H27L25 10H-25Z" fill="${C.teal}"/><ellipse cx="0" cy="-44" rx="30" ry="8" fill="${C.white}" stroke="${C.ink}" stroke-width="6"/></g>`;
    s += `<g transform="translate(150 730) rotate(12)"><path d="M-28-20Q0-44 28-20Q34 20 0 30T-28-20Z" fill="${C.white}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round" opacity=".92"/></g>`;
    /* grass, runway and a bin that is trying */
    s += `<rect y="900" width="${W}" height="60" fill="${C.tealDk}"/><rect y="952" width="${W}" height="360" fill="${C.navy}"/>`;
    for (let i = 0; i < 6; i++) s += `<rect x="${250 + i * 150}" y="1004" width="84" height="12" fill="${C.cream}" opacity=".8"/>`;
    s += `<g transform="translate(120 952)"><path d="M-66-150L-110-196" stroke="${C.ink}" stroke-width="16" stroke-linecap="round"/><path d="M-70-150L-108-190" stroke="${C.teal}" stroke-width="8" stroke-linecap="round"/><path d="M-62-150H62L50 0H-50Z" fill="${C.teal}" stroke="${C.ink}" stroke-width="8" stroke-linejoin="round"/><path d="M-24-112V-30M0-112V-30M24-112V-30" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" opacity=".4"/><circle cx="-44" cy="6" r="14" fill="${C.ink}"/><circle cx="44" cy="6" r="14" fill="${C.ink}"/></g>`;
    s += copy('h19', { top: 84, lines: ['LITTER GROUNDS', 'AIRCRAFT.'], head: { fill: C.navy, max: 200, gap: 22 }, gap: 32, block: { sub: ['Loose rubbish can blow onto the runway', 'and into an engine.'], fill: C.redDk, subSize: 38 } });
    s += tipsAt(1244, [['Bag your rubbish as you go.'], ['Hold on to wrappers and hats when it is windy.'], ['Take it home if the bins are full.']]);
    return s;
  }
});

/* 20. Sun behind you */
POSTERS.push({
  slug: 'keep-the-sun-behind-you', title: 'Keep the sun behind you', pose: 'photo',
  text: 'Lit from the front, aircraft show their colours. Lit from behind, they turn to shadow. Check the sun guide on each show page before you go. Pick your spot on the crowd line to suit the time of day. Under grey cloud, add two thirds of a stop.',
  draw() {
    let s = `<rect width="${W}" height="${H}" fill="${C.navy}"/>`;
    const frame = (x, fill, label, lf, lt, ok) => {
      let g = `<clipPath id="fr${x}"><rect x="${x}" y="84" width="430" height="540" rx="26"/></clipPath><g clip-path="url(#fr${x})"><rect x="${x}" y="84" width="430" height="540" fill="${fill}"/>`;
      if (!ok) g += `<circle cx="${x + 215}" cy="330" r="238" fill="${C.yellow}" opacity=".7"/><circle cx="${x + 215}" cy="330" r="150" fill="${C.cream}"/>`;
      else g += `<g fill="${C.white}" opacity=".35"><rect x="${x + 30}" y="150" width="200" height="40" rx="20"/><rect x="${x + 230}" y="470" width="220" height="40" rx="20"/></g>`;
      g += plane('danishf16', ok ? { x: x + 215, y: 336, w: 380, rot: -8, outline: C.ink, ow: 7 } : { x: x + 215, y: 336, w: 380, rot: -8, ramp: [C.ink, '#1B2B3D', '#2B3E55'] });
      g += `<rect x="${x}" y="548" width="430" height="76" fill="${lf}"/></g>`;
      /* viewfinder corners */
      [[x + 26, 110, 1, 1], [x + 404, 110, -1, 1], [x + 26, 522, 1, -1], [x + 404, 522, -1, -1]].forEach(c => { g += `<path d="M${c[0]} ${c[1] + c[3] * 44}V${c[1]}H${c[0] + c[2] * 44}" fill="none" stroke="${C.cream}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>`; });
      g += `<circle cx="${x + 48}" cy="586" r="20" fill="${lt}"/>` + (ok ? `<path d="M${x + 38} 586l8 8 14-16" fill="none" stroke="${lf}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` : `<path d="M${x + 40} 578l16 16m0-16l-16 16" stroke="${lf}" stroke-width="6" stroke-linecap="round"/>`);
      g += `<text x="${x + 82}" y="597" font-family="${BF}" font-weight="700" font-size="31" fill="${lt}">${label}</text>`;
      return g;
    };
    s += frame(60, C.blueLt, 'Sun behind you', C.teal, C.deep, true) + frame(510, C.amber, 'Sun in front of you', C.red, C.cream, false);
    s += copy('h20', { bottom: 1238, lines: ['KEEP THE SUN', 'BEHIND YOU.'], head: { fill: C.yellow, max: 172, gap: 20 }, gap: 30, block: { sub: ['Lit from the front, aircraft show their colours.', 'Lit from behind, they turn to shadow.'], tips: [['Check the sun guide on each show page before you go.'], ['Pick your spot on the crowd line to suit the time of day.'], ['Under grey cloud, add two thirds of a stop.']], fill: C.cream, accent: C.teal, subSize: 35, subGap: 26, tipGap: 12 } });
    return s;
  }
});

/* ---------- show posters: one per airshow, with that show's own advice ----------
   The shows are listed in shows.js and their scenery is drawn by scenery.js. Each poster is a framed scene
   of the place, the show's name, where and when, and three or four things worth knowing there. */
function showCopy(id, lines, sub, tips, max) {
  const one = lines.length === 1;   /* a one line name leaves room for bigger tips */
  const ss = Math.floor((one ? 37 : 33) * (one ? 50 : 54) / Math.max(one ? 50 : 54, sub.length) * 10) / 10;
  return copy(id, { top: 818, lines: lines, head: { fill: C.navy, max: max || (one ? 190 : 124), gap: 16 }, gap: 24, block: { sub: [sub], tips: tips.map(t => [t]), fill: C.navy, accent: C.teal, subFill: C.redDk, subSize: ss, subGap: one ? 32 : 22, tipSize: one ? 35 : 31, tipGap: one ? 20 : 12 } });
}
function framed(n, scene) {
  return `<rect width="${W}" height="${H}" fill="${C.cream}"/><clipPath id="sc-${n}"><rect x="38" y="38" width="924" height="744" rx="20"/></clipPath><g clip-path="url(#sc-${n})">${scene}</g><rect x="38" y="38" width="924" height="744" rx="20" fill="none" stroke="${C.navy}" stroke-width="8"/>`;
}
const SHOWS = require('./shows.js')({ C, W, H, HF, BF, r1, rng, bands, plane, aircraft, person }).map(sh => ({
  slug: sh.slug, title: sh.name.join(' ').split(' ').map((w, n) => /^(RAF|LAA|&)$/.test(w) || /\d/.test(w) ? w : n && /^(OF|THE|AND|TO|IN|ON|A)$/.test(w) ? w.toLowerCase() : w[0] + w.slice(1).toLowerCase()).join(' '),
  pose: sh.pose, kind: 'show', show: sh, group: sh.group, text: sh.sub + ' ' + sh.tips.join(' '), ext: sh.photo ? 'jpg' : 'png',
  draw() {
    if (sh.photo) return photoPoster('s-' + sh.slug, sh.photo, sh.align, sh.name, sh.sub, sh.tips);
    const a = Object.assign({ outline: C.ink, ow: 8 }, sh.ac || {});
    if (typeof a.before === 'function') a.before = a.before();
    return framed(sh.slug, sh.scene() + (sh.ac ? plane(a.name, a) : '')) + showCopy('s-' + sh.slug, sh.name, sh.sub, sh.tips, sh.max);
  }
}));

/* ---------- posters on Jack's real photographs ----------
   The photo fills the top of the sheet and fades into a navy panel with the words. These are saved as JPEGs
   (a photo would be spoiled by the 256 colour step the drawn posters go through). */
const MIME = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.png': 'image/png' };
function photoPoster(id, photo, align, lines, sub, tips) {
  /* the whole photo is shown, full width, at its own shape; the words take the space underneath.
     The browser step (fitInPage) reads the photo's size, then sets its height, the fade and the text sizes. */
  const data = fs.readFileSync(path.join(ROOT, photo)).toString('base64'), one = lines.length === 1;
  const b = block({ sub: [sub], tips: tips.map(t => [t]), fill: C.cream, accent: C.yellow, subFill: C.yellow, subSize: Math.floor(37 * 50 / Math.max(50, sub.length) * 10) / 10, subGap: 28, tipSize: 33, tipGap: 16 });
  return `<rect width="${W}" height="${H}" fill="${C.deep}"/><g data-photo data-zone="1236"><image href="data:${MIME[path.extname(photo).toLowerCase()]};base64,${data}" x="0" y="0" width="${W}" height="620" preserveAspectRatio="${align || 'xMidYMid'} slice"/>` +
    `<linearGradient id="pg-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.deep}" stop-opacity="0"/><stop offset="1" stop-color="${C.deep}"/></linearGradient><rect data-fade y="500" width="${W}" height="122" fill="url(#pg-${id})"/>` +
    `<g data-pcopy data-h="${r1(b.h)}">` + stack('p-' + id, lines, { fill: C.cream, max: one ? 236 : 168, gap: 18 }) + `<g data-block>${b.svg}</g></g></g>`;
}
/* three tip posters on photographs */
const PHOTOS = [
  { slug: 'loud-is-half-the-fun', title: 'Loud is half the fun', photo: 'home-img/v2/ac-typhoon-pull.jpg', align: 'xMinYMid', pose: 'loud', lines: ['LOUD IS HALF', 'THE FUN.'], sub: 'Fast jets are loud enough to hurt small ears.',
    tips: ['Ear defenders for children. Ear plugs for you.', 'Put them on before the jet arrives, not after.', 'Keep a spare pair of plugs in your camera bag.'] },
  { slug: 'pitch-first', title: 'Pitch first. Explore second.', photo: 'camping-layout/img/29db0b2a05f4c004.webp', pose: 'point', lines: ['PITCH FIRST.', 'EXPLORE SECOND.'], sub: 'For a front row view, head to the crowd line first.',
    tips: ['Put your chairs down and save your pitch.', 'Then see the static aircraft, the stalls and the food.', 'Be back in your seat before the flying starts.'] },
  { slug: 'talk-to-the-crew', title: 'Talk to the crew', photo: 'youtube-img/wildcat.jpg', pose: 'point', lines: ['TALK TO', 'THE CREW.'], sub: 'Most people rush past the static display.',
    tips: ['Pilots and crews enjoy questions. Ask away.', 'Go early, before the flying starts.', 'Children can sometimes sit in a cockpit. Ask first.'] }
].map(ph => ({ slug: 'photo-' + ph.slug, file: ph.slug, title: ph.title, pose: ph.pose, kind: 'photo', text: ph.sub + ' ' + ph.tips.join(' '), draw: () => photoPoster(ph.slug, ph.photo, ph.align, ph.lines, ph.sub, ph.tips) }));

/* ---------- build ---------- */
function rawSvg(p, i) {
  const n = i + 1;
  return '<svg xmlns="http://www.w3.org/2000/svg" class="poster" id="poster-' + p.slug + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' +
    esc((p.kind === 'show' ? 'Airshow guide poster. ' : p.kind === 'photo' ? 'Airshow photo poster. ' : p.kind === 'plan' ? 'Airshow planning sheet. ' : p.kind === 'guide' ? 'Airshow show guide. ' : 'Airshow tip poster. ') + p.title + '. ' + p.text).replace(/"/g, '&quot;') + '">' +
    '<clipPath id="cp-' + (p.kind || 't') + n + '"><rect width="' + W + '" height="' + H + '"/></clipPath><g clip-path="url(#cp-' + (p.kind || 't') + n + ')">' + p.draw() + footer(p.pose) + '</g></svg>';
}
/* printable planning sheets (posters-src/planning.js) */
const PLAN_RAW = require('./planning.js')({ C, W, H, HF, BF, r1, esc, fs, path, ROOT, MIME, copy });
const PLANNING = PLAN_RAW.map(p => ({
  slug: 'plan-' + p.slug, file: p.slug, title: p.title, pose: p.pose, kind: 'plan', text: p.text, draw: () => p.draw.call(p)
}));
/* one page show guides for the shows without a feature page (posters-src/guides.js) */
const GUIDES = require('./guides.js')({ C, W, r1, esc, copy, shows: SHOWS.map(s => s.show), kit: PLAN_RAW.kit, fs, path, ROOT, MIME }).map(g => ({
  slug: 'guide-' + g.slug, file: g.slug, title: SHOWS.find(s => s.slug === g.slug).title, pose: g.pose, kind: 'guide', group: g.group, text: g.text, draw: () => g.draw()
}));

const FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n' +
  '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700;800&family=Barlow+Condensed:wght@700;800&family=Caveat:wght@700&display=swap">';

/* runs in the browser: fit each headline line to its width, stack the lines, then place the copy */
function fitInPage() {
  document.querySelectorAll('text[data-fitw]').forEach(function (t) {
    var w = +t.dataset.fitw, l = t.getComputedTextLength(), fs = parseFloat(t.getAttribute('font-size'));
    if (l > w) t.setAttribute('font-size', Math.floor(fs * w / l * 10) / 10);
    if (t.dataset.after === '1') {
      var tag = t.nextElementSibling, end = +t.getAttribute('x') + t.getComputedTextLength() + 10;
      tag.querySelector('rect').setAttribute('x', Math.round(end)); tag.querySelector('text').setAttribute('x', Math.round(end + 21));
      tag.removeAttribute('data-tag');
    }
    t.removeAttribute('data-fitw'); t.removeAttribute('data-after');
  });
  document.querySelectorAll('g[data-copy]').forEach(function (g) {
    var st = g.querySelector('g[data-stack]'), d = st.dataset, x = +d.x, w = +d.w, max = +d.max, gap = +d.gap, y = 0;
    [].forEach.call(st.children, function (t, i) {
      t.setAttribute('font-size', 100);
      var fs = Math.min(max, 100 * w / t.getComputedTextLength());
      fs = Math.round(fs * 10) / 10;
      if (i) y += gap;
      y += fs * 0.7;
      t.setAttribute('font-size', fs); t.setAttribute('x', x); t.setAttribute('y', Math.round(y * 10) / 10);
    });
    var blk = g.querySelector('g[data-block]'), bh = +g.dataset.h, cg = bh ? +g.dataset.gap : 0;
    blk.setAttribute('transform', 'translate(0 ' + Math.round(y + cg) + ')');
    var total = y + cg + bh, top = g.dataset.top != null ? +g.dataset.top : +g.dataset.bottom - total;
    g.setAttribute('transform', 'translate(0 ' + Math.round(top) + ')');
    ['data-copy', 'data-top', 'data-bottom', 'data-h', 'data-gap'].forEach(function (a) { g.removeAttribute(a); });
    ['data-stack', 'data-x', 'data-y', 'data-w', 'data-max', 'data-gap', 'id'].forEach(function (a) { st.removeAttribute(a); });
    blk.removeAttribute('data-block');
  });
  /* photo posters: show the whole photo, then fill the space under it with the words */
  var jobs = [].map.call(document.querySelectorAll('g[data-photo]'), function (g) {
    var im = g.querySelector('image'), probe = new Image();
    return new Promise(function (done) { probe.onload = probe.onerror = done; probe.src = im.getAttribute('href'); }).then(function () {
      /* natural: the height that shows the whole photo. It may grow by up to 15 percent (trimming the sides a
         little) when the words leave room, so the poster has no empty band. */
      var natural = Math.min(700, Math.max(480, 1000 * (probe.naturalHeight || 9) / (probe.naturalWidth || 16)));
      var cp = g.querySelector('g[data-pcopy]'), st = cp.querySelector('g[data-stack]'), blk = cp.querySelector('g[data-block]');
      var bottom = +g.dataset.zone, bh = +cp.dataset.h, bw = blk.getBBox().width, gap = 30, max = +st.dataset.max, y, f, tries = 0;
      do {
        y = 0;
        [].forEach.call(st.children, function (t, i) {
          t.setAttribute('font-size', 100);
          var fs = Math.round(Math.min(max, 100 * 880 / t.getComputedTextLength()) * 10) / 10;
          if (i) y += +st.dataset.gap;
          y += fs * 0.7; t.setAttribute('font-size', fs); t.setAttribute('x', 60); t.setAttribute('y', Math.round(y * 10) / 10);
        });
        f = Math.min(1.3, 872 / bw, (bottom - natural - 28 - y - gap) / bh);
        max *= 0.9;
      } while (f < 1 && ++tries < 8);
      f = Math.round(f * 1000) / 1000;
      var words = y + gap + bh * f, ph = Math.round(Math.max(natural, Math.min(natural * 1.15, bottom - 28 - words - 24)));
      im.setAttribute('height', ph);
      var fade = g.querySelector('rect[data-fade]'); fade.setAttribute('y', ph - 120); fade.setAttribute('height', 122);
      var top = ph + 28, spare = bottom - top - words, down = Math.max(0, Math.min(70, spare / 2));
      blk.setAttribute('transform', 'translate(' + Math.round(60 * (1 - f) * 10) / 10 + ' ' + Math.round(y + gap) + ') scale(' + f + ')');
      cp.setAttribute('transform', 'translate(0 ' + Math.round(top + down) + ')');
      ['data-stack', 'data-x', 'data-y', 'data-w', 'data-max', 'data-gap', 'id'].forEach(function (a) { st.removeAttribute(a); });
      ['data-photo', 'data-zone'].forEach(function (a) { g.removeAttribute(a); });
      cp.removeAttribute('data-pcopy'); cp.removeAttribute('data-h'); blk.removeAttribute('data-block'); fade.removeAttribute('data-fade');
    });
  });
  return Promise.all(jobs).then(function () { return [].map.call(document.querySelectorAll('svg.poster'), function (s) { return s.outerHTML; }); });
}

function page(svgs) {
  const sec = fs.readFileSync(path.join(ROOT, 'airshow-security.html'), 'utf8');
  const a = sec.indexOf('<!-- mobile-fit'), b = sec.indexOf('<!-- /mobile-fit -->');
  const mobileFit = a > 0 && b > a ? sec.slice(a, b + '<!-- /mobile-fit -->'.length) : '';
  const cards = POSTERS.map((p, i) => {
    const n = String(i + 1).padStart(2, '0'), file = 'posters/' + n + '-' + p.slug + '.png';
    return '<article class="card" id="' + p.slug + '">\n<div class="sheet">' + svgs[i] + '</div>\n<div class="meta"><h3>' + esc(p.title) + '</h3><p>' + esc(p.text) + '</p>' +
      '<a class="dl" href="https://jskedge1.github.io/airshow-pages/' + file + '" download="airshow-tip-' + n + '-' + p.slug + '.png">Download this poster</a></div>\n</article>';
  }).join('\n');
  const pic = (folder, file, ext, title, text, alt) => '<article class="card">\n<div class="sheet"><img src="posters/' + folder + '/thumb/' + file + '.jpg" width="620" height="877" loading="lazy" alt="' + esc(alt).replace(/"/g, '&quot;') + '"></div>\n<div class="meta"><h3>' + esc(title) + '</h3><p>' + esc(text) + '</p>' +
    '<a class="dl" href="https://jskedge1.github.io/airshow-pages/posters/' + folder + '/' + file + '.' + ext + '" download="airshow-' + (folder === 'planning' ? 'sheet-' : folder === 'guides' ? 'guide-' : 'poster-') + file + '.' + ext + '">Download this ' + (folder === 'planning' ? 'sheet' : folder === 'guides' ? 'guide' : 'poster') + '</a></div>\n</article>';
  const GROUPS = [['feature', 'Shows with a full guide on this site'], ['sea', 'Seaside shows'], ['air', 'Airfields and museums'], ['estate', 'Country houses, fairs and festivals']];
  const showSections = GROUPS.map(g => '<h3 class="grp">' + g[1] + '</h3>\n<div class="grid pics">\n' + SHOWS.filter(s => s.group === g[0]).map(s => pic('shows', s.slug, s.ext, s.title, s.text, 'Poster for ' + s.title + '. ' + s.text)).join('\n') + '\n</div>').join('\n');
  const guideSections = GROUPS.filter(g => g[0] !== 'feature').map(g => '<h3 class="grp">' + g[1] + '</h3>\n<div class="grid pics">\n' + GUIDES.filter(s => s.group === g[0]).map(s => pic('guides', s.file, 'jpg', s.title + ' guide', s.text, 'Show guide for ' + s.title + '. ' + s.text)).join('\n') + '\n</div>').join('\n');
  const SOCIAL = path.join(ROOT, 'social'), has = f => fs.existsSync(path.join(SOCIAL, f));
  const phoneCard = (s, img, media, href, dl, title, text) => '<article class="card">\n<div class="sheet phone">' + media + '</div>\n<div class="meta"><h3>' + esc(title) + '</h3><p>' + esc(text) + '</p>' +
    '<a class="dl" href="https://jskedge1.github.io/airshow-pages/' + href + '" download="' + dl + '">Download</a></div>\n</article>';
  const cardSections = GROUPS.map(g => {
    const list = SHOWS.filter(s => s.group === g[0] && has('cards/' + s.slug + '.jpg'));
    return list.length ? '<h3 class="grp">' + g[1] + '</h3>\n<div class="grid phones">\n' + list.map(s => phoneCard(s, '', '<img src="social/cards/thumb/' + s.slug + '.jpg" width="360" height="640" loading="lazy" alt="' + esc('Lock screen card for ' + s.title).replace(/"/g, '&quot;') + '">', 'social/cards/' + s.slug + '.jpg', 'airshow-lock-screen-' + s.slug + '.jpg', s.title, s.show.sub)).join('\n') + '\n</div>' : '';
  }).join('\n');
  const vid = (name, title, label) => '<video controls preload="none" playsinline width="1080" height="1920" poster="social/videos/' + name + '.jpg" aria-label="' + esc(title + ' video').replace(/"/g, '&quot;') + '"><source src="social/videos/' + name + '.mp4" type="video/mp4"></video>';
  const videoSections = GROUPS.map(g => {
    const list = [];
    SHOWS.filter(s => s.group === g[0]).forEach(s => {
      if (has('videos/' + s.slug + '.mp4')) list.push([s.slug, s.title, s.show.sub]);
      if (has('videos/' + s.slug + '-10-days-to-go.mp4')) list.push([s.slug + '-10-days-to-go', s.title + ': 10 days to go', 'The countdown version, to post ten days before the show.']);
    });
    return list.length ? '<h3 class="grp">' + g[1] + '</h3>\n<div class="grid phones">\n' + list.map(v => phoneCard(null, '', vid(v[0], v[1]), 'social/videos/' + v[0] + '.mp4', 'airshow-video-' + v[0] + '.mp4', v[1], v[2])).join('\n') + '\n</div>' : '';
  }).join('\n');
  const planCards = PLANNING.map(p => pic('planning', p.file, 'jpg', p.title, p.text, 'Planning sheet. ' + p.title + '. ' + p.text)).join('\n');
  const photoCards = PHOTOS.map(p => pic('photo', p.file, 'jpg', p.title, p.text, 'Photo poster. ' + p.title + '. ' + p.text)).join('\n');
  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Airshow Tip Posters | The Big Guide to UK Airshows</title>
<meta name="description" content="Free airshow posters to print or share: twenty tip posters, a poster for every UK airshow in the 2027 calendar with that show's own advice, and three photo posters.">
${FONTS}
<style>
:root{--navy:#13293C;--navy-deep:#0E2131;--navy-2:#1C3850;--teal:#32B4AF;--teal-dark:#0E5F5B;--teal-pale:#A9E3E0;--red:#D74949;--cream:#F8F4EA;--white:#FFFFFF;--ink:#1A2731;--muted:#5A6873;--mist:#F1F4F6;
--f:'Barlow',system-ui,-apple-system,'Segoe UI',Arial,sans-serif;--hf:'Barlow Condensed','Arial Narrow',sans-serif;color-scheme:light}
*{box-sizing:border-box}
html,body{scrollbar-width:none;-ms-overflow-style:none}
html::-webkit-scrollbar,body::-webkit-scrollbar{display:none;width:0;height:0}
html{scroll-behavior:smooth;background:var(--white)}
body{margin:0;background:var(--mist);color:var(--ink);font-family:var(--f);font-size:17px;line-height:1.6;overflow-x:hidden}
h1,h2,h3,p{margin:0}
a{color:inherit}
:focus-visible{outline:3px solid var(--teal);outline-offset:3px}
.wrap{max-width:1240px;margin:0 auto;padding-left:max(18px,env(safe-area-inset-left,0px));padding-right:max(18px,env(safe-area-inset-right,0px))}
.top{background:var(--navy);color:#fff;padding:64px 0 56px}
.top h1{font-family:var(--hf);font-weight:800;text-transform:uppercase;font-size:clamp(40px,7vw,84px);line-height:.95;letter-spacing:.005em;text-wrap:balance}
.top h1 span{color:var(--teal-pale)}
.top .lead{font-size:clamp(18px,2vw,22px);font-weight:500;max-width:46em;margin-top:18px;color:#DCE6EE}
.top .lead b{color:#fff;font-weight:700}
.how{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-top:30px}
.how div{background:var(--navy-2);border-radius:10px;padding:16px 18px;font-size:16px;color:#DCE6EE}
.how strong{display:block;color:#fff;font-size:18px;font-weight:700;margin-bottom:2px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,330px),1fr));gap:34px 28px;padding:24px 0 56px}
.grid.pics{grid-template-columns:repeat(auto-fill,minmax(min(100%,270px),1fr))}
.grid.phones{grid-template-columns:repeat(auto-fill,minmax(min(100%,200px),1fr));gap:30px 22px}
.sheet.phone{border-radius:22px;background:#0E2131}
.sheet video{display:block;width:100%;height:auto;background:#0E2131}
.sheet img{display:block;width:100%;height:auto;pointer-events:none;user-select:none}
.sec{font-family:var(--hf);font-weight:800;text-transform:uppercase;font-size:clamp(32px,5vw,54px);line-height:1;color:var(--navy);padding-top:44px;scroll-margin-top:12px}
.secp{max-width:52em;margin-top:10px;color:var(--ink)}
.grp{font-family:var(--hf);font-weight:700;font-size:30px;line-height:1.1;color:var(--navy);margin:30px 0 0}
.meta h3{font-family:var(--hf);font-weight:700;font-size:25px;line-height:1.1;color:var(--navy);margin:0}
.jump{display:flex;flex-wrap:wrap;gap:10px;margin-top:22px}
.jump a{display:inline-flex;align-items:center;min-height:44px;padding:8px 18px;border-radius:8px;background:var(--teal);color:var(--navy-deep);font-weight:700;text-decoration:none;transition:transform .25s ease,background .25s ease}
.jump a:hover{background:#fff;transform:translateY(-2px)}
.card{display:flex;flex-direction:column;min-width:0}
.sheet{border-radius:6px;overflow:hidden;background:var(--cream);box-shadow:0 1px 2px rgba(14,33,49,.18),0 14px 30px rgba(14,33,49,.16);transition:transform .35s ease,box-shadow .35s ease}
.sheet svg{display:block;width:100%;height:auto;pointer-events:none;user-select:none}
.card:hover .sheet{transform:translateY(-4px);box-shadow:0 2px 4px rgba(14,33,49,.2),0 22px 40px rgba(14,33,49,.2)}
.meta{padding:18px 4px 0;display:flex;flex-direction:column;gap:8px;flex:1}
.meta h2{font-family:var(--hf);font-weight:700;font-size:28px;line-height:1.1;color:var(--navy)}
.meta p{font-size:16px;color:var(--muted);line-height:1.5}
.dl{align-self:flex-start;margin-top:auto;display:inline-flex;align-items:center;min-height:44px;padding:8px 18px;border-radius:8px;background:var(--navy);color:#fff;font-weight:600;font-size:16px;text-decoration:none;transition:background .25s ease,transform .25s ease}
.dl:hover{background:var(--teal-dark);transform:translateY(-2px)}
.secp .dl{margin:0 10px 10px 0}
.end{background:var(--navy-deep);color:#DCE6EE;padding:34px 0;font-size:16px}
.end b{color:#fff}
@media (max-width:760px){.how{grid-template-columns:minmax(0,1fr)}.top{padding:44px 0 40px}}
@media (prefers-reduced-motion:reduce){.sheet,.dl{transition:none}.card:hover .sheet,.dl:hover{transform:none}}
@media print{
  @page{size:A4 portrait;margin:0}
  html,body{background:#fff}
  .top,.meta,.end,.sec,.secp,.grp,.grid.pics{display:none}
  .wrap{max-width:none;padding:0}
  .grid{display:block;padding:0}
  .card{display:block;break-after:page;page-break-after:always}
  .sheet{border-radius:0;box-shadow:none}
  .sheet svg{width:210mm;height:297mm}
}
</style>
</head>
<body>
<header class="top"><div class="wrap">
<h1>Airshow tip <span>posters</span></h1>
<p class="lead">Twenty tip posters, nine planning sheets to fill in, a one page guide, a poster, a lock screen card and a short video for every show in the 2027 calendar, and three posters on my own photographs. <b>Print them, pin them up or share them before show day.</b></p>
<nav class="jump" aria-label="Poster sets"><a href="#tips">Tip posters</a><a href="#planning">Planning sheets</a><a href="#guides">Show guides</a><a href="#lockscreens">Lock screen cards</a><a href="#videos">Show videos</a><a href="#shows">Show posters</a><a href="#photos">Photo posters</a></nav>
<div class="how">
<div><strong>Print the tips</strong>Use Print in your browser. Each tip poster fills one A4 page.</div>
<div><strong>Save one</strong>Every poster has its own download button for a full size picture.</div>
<div><strong>Share one</strong>Send a poster to whoever you are going with, the week before the show.</div>
</div>
</div></header>
<main class="wrap">
<h2 class="sec" id="tips">Tip posters</h2>
<p class="secp">Twenty pieces of advice that work at any airshow.</p>
<div class="grid">
${cards}
</div>
<h2 class="sec" id="planning">Planning sheets</h2>
<p class="secp">Nine A4 sheets to print and fill in: the 2027 calendar on two pages, a pack list, your show day plan, your journey there and home, a budget, a first airshow checklist, a photographer’s settings card and a camping weekend planner.</p>
<p class="secp"><a class="dl" href="https://jskedge1.github.io/airshow-pages/posters/planning/airshow-planning-sheets.pdf" download="airshow-planning-sheets.pdf">Download all nine as one PDF</a> <a class="dl" href="https://jskedge1.github.io/airshow-pages/posters/calendar/2027-airshow-calendar-poster.pdf" download="2027-airshow-calendar-poster.pdf">2027 calendar wall poster (A3 PDF)</a></p>
<div class="grid pics">
${planCards}
</div>
<h2 class="sec" id="guides">Show guides</h2>
<p class="secp">A one page guide for every show without a full guide on this site: where and when, how to get in, the show’s own tips, and space to plan your day. Checked December 2026, so look at the official website before you travel.</p>
${guideSections}
<h2 class="sec" id="lockscreens">Lock screen cards</h2>
<p class="secp">Phone sized cards to save as a lock screen, so the show’s details are there even with no signal. Make your own with where you parked, your meeting point, gate and flying times and the last train home.</p>
<p class="secp"><a class="dl" href="https://jskedge1.github.io/airshow-pages/lock-screen-maker.html">Make my lock screen</a></p>
${cardSections}
<h2 class="sec" id="videos">Show videos</h2>
<p class="secp">Short vertical videos for Instagram, TikTok and YouTube Shorts, one for each show, plus a ten days to go version for each show with a full guide on this site. They are silent, so you can add music in the app.</p>
${videoSections}
<h2 class="sec" id="shows">Show posters</h2>
<p class="secp">One for every show in the 2027 calendar, each on one of my own photographs with that show’s own advice. Show details were checked in December 2026 and can change, so look at the official show website before you travel. The photo is not always from that show, and it does not mean that aircraft is booked to appear.</p>
${showSections}
<h2 class="sec" id="photos">Photo posters</h2>
<p class="secp">Three of the tips on my own photographs.</p>
<div class="grid pics">
${photoCards}
</div>
</main>
<footer class="end"><div class="wrap">Posters by <b>The Big Guide to UK Airshows</b>, ukairshowguide.co.uk. Always check the official show website for times, rules and what you can bring.</div></footer>
${mobileFit}
</body>
</html>
`;
}

(async () => {
  const { chromium } = require('playwright');
  const noPng = process.argv.includes('--no-png'), GUIDE_ONLY = process.argv.includes('--guides'), PLAN_ONLY = process.argv.includes('--planning') || GUIDE_ONLY;
  const only = (process.argv.find(a => a.startsWith('--only=')) || '').slice(7);
  const raw = POSTERS.map(rawSvg).concat(SHOWS.map(rawSvg), PHOTOS.map(rawSvg), GUIDES.map(rawSvg), PLANNING.map(rawSvg));
  const stage = '<!DOCTYPE html><html><head><meta charset="utf-8">' + FONTS + '<style>body{margin:0;background:#fff}svg.poster{display:block;width:1240px;height:1754px}</style></head><body>' + raw.join('') + '</body></html>';
  const browser = await chromium.launch();
  const pg = await browser.newPage({ viewport: { width: 1240, height: 1754 }, deviceScaleFactor: 2 });
  pg.on('pageerror', e => console.log('page error:', e.message));
  await pg.setContent(stage, { waitUntil: 'networkidle' });
  for (const f of ["800 100px 'Barlow Condensed'", "700 40px 'Barlow Condensed'", "500 30px Barlow", "600 30px Barlow", "700 30px Barlow", "700 100px Caveat"]) {
    const ok = await pg.evaluate(async f => { await document.fonts.load(f, 'Mum 07700'); return document.fonts.check(f, 'Mum 07700'); }, f);
    if (!ok) throw new Error('Font did not load: ' + f + '. The build needs fonts.googleapis.com.');
  }
  await pg.evaluate(() => document.fonts.ready);
  const svgs = await pg.evaluate(fitInPage);
  fs.writeFileSync(path.join(ROOT, 'airshow-posters.html'), page(svgs.slice(0, POSTERS.length)));
  console.log('wrote airshow-posters.html');
  if (!noPng) {
    const out = path.join(ROOT, 'posters');
    fs.mkdirSync(out, { recursive: true });
    for (let i = 0; i < POSTERS.length; i++) {
      if ((only && POSTERS[i].slug !== only) || process.argv.includes('--shows') || PLAN_ONLY) continue;
      const file = path.join(out, String(i + 1).padStart(2, '0') + '-' + POSTERS[i].slug + '.png');
      await pg.locator('#poster-' + POSTERS[i].slug).screenshot({ path: file });
      console.log('wrote', path.relative(ROOT, file), Math.round(fs.statSync(file).size / 1024) + ' KB');
    }
    /* show guides: one JPEG each */
    fs.mkdirSync(path.join(out, 'guides'), { recursive: true });
    for (const p of GUIDES) {
      if ((only && p.slug !== only) || (PLAN_ONLY && !GUIDE_ONLY)) continue;
      const file = path.join(out, 'guides', p.file + '.jpg');
      await pg.locator('#poster-' + p.slug).screenshot({ path: file, type: 'jpeg', quality: 86 });
      console.log('wrote', path.relative(ROOT, file), Math.round(fs.statSync(file).size / 1024) + ' KB');
    }
    /* planning sheets: one JPEG each, and all of them in one PDF for printing */
    fs.mkdirSync(path.join(out, 'planning'), { recursive: true });
    for (const p of PLANNING) {
      if ((only && p.slug !== only) || GUIDE_ONLY) continue;
      const file = path.join(out, 'planning', p.file + '.jpg');
      await pg.locator('#poster-' + p.slug).screenshot({ path: file, type: 'jpeg', quality: 92 });
      console.log('wrote', path.relative(ROOT, file), Math.round(fs.statSync(file).size / 1024) + ' KB');
    }
    if (!only && !GUIDE_ONLY) {
      const sheets = svgs.slice(svgs.length - PLANNING.length), pdfPage = await browser.newPage();
      await pdfPage.setContent('<!DOCTYPE html><html><head><meta charset="utf-8">' + FONTS + '<style>@page{size:A4 portrait;margin:0}html,body{margin:0}svg.poster{display:block;width:210mm;height:297mm;break-after:page}</style></head><body>' + sheets.join('') + '</body></html>', { waitUntil: 'networkidle' });
      await pdfPage.evaluate(() => document.fonts.ready);
      const pdf = path.join(out, 'planning', 'airshow-planning-sheets.pdf');
      await pdfPage.pdf({ path: pdf, preferCSSPageSize: true, printBackground: true });
      console.log('wrote', path.relative(ROOT, pdf), Math.round(fs.statSync(pdf).size / 1024) + ' KB');
      await pdfPage.close();
    }
    fs.mkdirSync(path.join(out, 'photo'), { recursive: true });
    for (const p of PHOTOS) {
      if ((only && p.slug !== only) || PLAN_ONLY) continue;
      const file = path.join(out, 'photo', p.file + '.jpg');
      await pg.locator('#poster-' + p.slug).screenshot({ path: file, type: 'jpeg', quality: 88 });
      console.log('wrote', path.relative(ROOT, file), Math.round(fs.statSync(file).size / 1024) + ' KB');
    }
    fs.mkdirSync(path.join(out, 'shows'), { recursive: true });
    for (const p of SHOWS) {
      if ((only && p.slug !== only) || PLAN_ONLY) continue;
      const file = path.join(out, 'shows', p.slug + '.' + p.ext), other = path.join(out, 'shows', p.slug + (p.ext === 'jpg' ? '.png' : '.jpg'));
      if (fs.existsSync(other)) fs.unlinkSync(other);
      await pg.locator('#poster-' + p.slug).screenshot(p.ext === 'jpg' ? { path: file, type: 'jpeg', quality: 86 } : { path: file });
      console.log('wrote', path.relative(ROOT, file), Math.round(fs.statSync(file).size / 1024) + ' KB');
    }
  }
  await browser.close();
  if (!noPng) { const r = require('child_process').spawnSync('python3', [path.join(__dirname, 'shrink.py')], { encoding: 'utf8' }); console.log((r.stdout || '').trim() || 'shrink step did not run: ' + (r.stderr || r.error)); }
})().catch(e => { console.error(e); process.exit(1); });

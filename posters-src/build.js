/* Airshow tip posters.
   Builds airshow-posters.html (the gallery page, every poster drawn into the page as SVG)
   and posters/<nn>-<slug>.png (A4 portrait at 300 dots per inch, for printing and sharing).

     node posters-src/build.js            page and PNGs
     node posters-src/build.js --no-png   page only

   Each poster is drawn on a 1000 x 1414 canvas (the A paper shape). Headline lines are fitted to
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
const JET_SIDE = 'M150 3L104-7Q86-27 54-27L18-22-66-20-108-72-136-72-126-18-150-16-150 10-108 14-22 16-84 54-50 54 42 14 104 10Z';
function jetSide(fill, extra) {
  return '<path d="' + JET_SIDE + '" fill="' + fill + '"' + (extra || '') + '/>' +
    '<path d="M-118 4L-160 26-140 26-92 6Z" fill="' + fill + '"' + (extra || '') + '/>';
}
function propSide(fill, extra, prop) {
  return '<path d="M118 0Q116-17 88-21L44-25Q24-46-8-42-24-33-32-23L-120-10-142-54-160-54-151-6-162 1-150 9-40 23 60 23Q110 20 118 0Z" fill="' + fill + '"' + (extra || '') + '/>' +
    '<ellipse cx="6" cy="18" rx="64" ry="9" fill="' + fill + '"' + (extra || '') + '/>' +
    '<path d="M-150 0L-186 10-150 8Z" fill="' + fill + '"' + (extra || '') + '/>' +
    '<ellipse cx="122" cy="0" rx="5" ry="42" fill="' + (prop || fill) + '" opacity=".5"/>';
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
function footer(n, pose) {
  let pip = Pip.svg({ pose: pose, title: '' }).replace('<svg ', '<svg x="34" y="1262" width="168" height="150" ');
  return '<rect x="0" y="' + FOOT + '" width="' + W + '" height="' + (H - FOOT) + '" fill="' + C.cream + '"/>' + pip +
    '<text x="214" y="1346" font-family="' + HF + '" font-weight="700" font-size="40" fill="' + C.navy + '">Pip’s airshow tips</text>' +
    '<text x="214" y="1383" font-family="' + BF + '" font-weight="600" font-size="24" fill="' + C.navy + '">ukairshowguide.co.uk</text>' +
    '<text x="940" y="1362" text-anchor="end" font-family="' + HF + '" font-weight="700" font-size="34" fill="' + C.navy + '">Tip ' + n + ' of 10</text>';
}
function bands(list) { /* [y, colour] flat bands down the sky */
  return list.map((b, i) => '<rect x="0" y="' + b[0] + '" width="' + W + '" height="' + ((list[i + 1] ? list[i + 1][0] : H) - b[0] + 1) + '" fill="' + b[1] + '"/>').join('');
}
function stars(seed, n, maxY, fill) {
  const R = rng(seed); let s = '';
  for (let i = 0; i < n; i++) s += '<circle cx="' + r1(R() * W) + '" cy="' + r1(R() * maxY) + '" r="' + r1(1.5 + R() * 2.5) + '" fill="' + fill + '" opacity="' + r1(0.35 + R() * 0.5) + '"/>';
  return s;
}

/* ---------- the ten posters ---------- */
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
    s += '<g transform="translate(250 742) rotate(-14) scale(.95)">' + propSide(C.deep) + '</g>';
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
    s += '<g transform="translate(512 470) rotate(-8) scale(.98)"><path d="M-150-12L-268-2-150 8Z" fill="' + C.red + '"/><path d="M-150-8L-226-2-150 5Z" fill="' + C.yellow + '"/>' + jetSide(C.cream) + '<path d="M96-8Q82-22 58-22L34-19 48-8Z" fill="' + C.navy + '"/></g>';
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
    s += '<g transform="translate(446 648) rotate(-6) scale(1.02)">' + propSide(C.cream, ' stroke="' + C.ink + '" stroke-width="7" stroke-linejoin="round"', C.ink) + '</g>';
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
    s += '<path d="M-20 596Q260 566 560 520" fill="none" stroke="' + C.red + '" stroke-width="12" stroke-linecap="round" stroke-dasharray="2 26" opacity=".85"/>';
    s += '<g transform="translate(700 500) rotate(-9) scale(1.12)">' + propSide(C.navy, '', C.navy) + '</g>';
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
    const cols = [C.red, C.white, C.blue, C.white, C.red];
    s += '<g transform="translate(662 118) rotate(36)">';
    [-2, -1, 0, 1, 2].forEach((c, i) => { const y0 = (4 - Math.abs(c)) * 62 + 30; s += '<path d="M' + (c * 62 - 10) + ' ' + y0 + 'L' + (c * 62 + 10) + ' ' + y0 + ' ' + (c * 62 + 30) + ' 1400 ' + (c * 62 - 30) + ' 1400Z" fill="' + cols[i] + '"/>'; });
    [[0, 0], [-1, 1], [1, 1], [-2, 2], [0, 2], [2, 2], [-1, 3], [1, 3], [0, 4]].forEach(p => { s += '<path d="' + JET_TOP + '" transform="translate(' + (p[0] * 62) + ' ' + (p[1] * 62) + ') scale(.78)" fill="' + C.red + '" stroke="' + C.ink + '" stroke-width="5" stroke-linejoin="round"/>'; });
    s += '</g>';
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
    s += '<g transform="translate(500 372)">';
    /* tailplane and fin behind */
    s += '<rect x="-9" y="-196" width="18" height="150" rx="9" fill="' + C.cream + '" stroke="' + C.ink + '" stroke-width="7"/><path d="M-176-34Q0-56 176-34Q0-18-176-34Z" fill="' + C.cream + '" stroke="' + C.ink + '" stroke-width="7" stroke-linejoin="round"/>';
    /* wings, with a little dihedral */
    s += '<path d="M-56 22Q-250 14-446-36Q-462-28-446-14Q-250 62-56 66Z" fill="' + C.cream + '" stroke="' + C.ink + '" stroke-width="8" stroke-linejoin="round"/><path d="M56 22Q250 14 446-36Q462-28 446-14Q250 62 56 66Z" fill="' + C.cream + '" stroke="' + C.ink + '" stroke-width="8" stroke-linejoin="round"/>';
    s += '<path d="M-150 60V96M150 60V96" stroke="' + C.ink + '" stroke-width="9" stroke-linecap="round"/><ellipse cx="-150" cy="116" rx="13" ry="26" fill="' + C.ink + '"/><ellipse cx="150" cy="116" rx="13" ry="26" fill="' + C.ink + '"/>';
    /* nose and canopy */
    s += '<path d="M-36-70Q0-128 36-70Z" fill="' + C.glass + '" stroke="' + C.ink + '" stroke-width="7" stroke-linejoin="round"/>';
    s += '<circle r="84" fill="' + C.cream + '" stroke="' + C.ink + '" stroke-width="8"/><circle r="58" fill="none" stroke="' + C.ink + '" stroke-width="5" opacity=".25"/>';
    /* the propeller, turning: a soft disc, three smeared blades and the yellow tips drawn into a ring */
    s += '<circle r="232" fill="' + C.white + '" opacity=".16"/>';
    [20, 140, 260].forEach(a => { s += '<path d="M0 0L' + r1(Math.cos((a - 26) * Math.PI / 180) * 226) + ' ' + r1(Math.sin((a - 26) * Math.PI / 180) * 226) + 'A226 226 0 0 1 ' + r1(Math.cos((a + 26) * Math.PI / 180) * 226) + ' ' + r1(Math.sin((a + 26) * Math.PI / 180) * 226) + 'Z" fill="' + C.ink + '" opacity=".2"/><path d="M0 0L' + r1(Math.cos((a - 9) * Math.PI / 180) * 226) + ' ' + r1(Math.sin((a - 9) * Math.PI / 180) * 226) + 'A226 226 0 0 1 ' + r1(Math.cos((a + 9) * Math.PI / 180) * 226) + ' ' + r1(Math.sin((a + 9) * Math.PI / 180) * 226) + 'Z" fill="' + C.ink + '" opacity=".28"/>'; });
    s += '<circle r="226" fill="none" stroke="' + C.yellow + '" stroke-width="15" opacity=".95"/>';
    s += '<circle r="168" fill="none" stroke="' + C.white + '" stroke-width="3" opacity=".4" stroke-dasharray="120 60"/><circle r="110" fill="none" stroke="' + C.white + '" stroke-width="3" opacity=".4" stroke-dasharray="70 44"/>';
    s += '<circle r="30" fill="' + C.red + '" stroke="' + C.ink + '" stroke-width="7"/><circle cx="-8" cy="-9" r="7" fill="' + C.white + '" opacity=".7"/>';
    s += '</g>';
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
    s += '<path d="M468 322Q600 250 742 176" fill="none" stroke="' + C.cream + '" stroke-width="9" stroke-linecap="round" stroke-dasharray="2 22"/>';
    s += '<g transform="translate(826 138) rotate(-27) scale(.78)">' + propSide(C.cream, ' stroke="' + C.ink + '" stroke-width="8" stroke-linejoin="round"', C.ink) + '</g>';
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
    s += '<text x="-316" y="54" font-family="' + HAND + '" font-weight="700" font-size="100" fill="' + C.blue + '">Mum 07700 900123</text>';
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
    s += '<g transform="translate(640 606) rotate(-13) scale(.92)">' + jetSide('#1B1638') + '</g>';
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

/* ---------- build ---------- */
function rawSvg(p, i) {
  const n = i + 1;
  return '<svg xmlns="http://www.w3.org/2000/svg" class="poster" id="poster-' + p.slug + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' +
    esc('Airshow tip ' + n + ' of 10. ' + p.title + '. ' + p.text).replace(/"/g, '&quot;') + '">' +
    '<clipPath id="cp-' + n + '"><rect width="' + W + '" height="' + H + '"/></clipPath><g clip-path="url(#cp-' + n + ')">' + p.draw() + footer(n, p.pose) + '</g></svg>';
}
const FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n' +
  '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700;800&family=Barlow+Condensed:wght@700;800&family=Caveat:wght@700&display=swap">';

/* runs in the browser: fit each headline line to its width, stack the lines, then place the copy */
function fitInPage() {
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
  return [].map.call(document.querySelectorAll('svg.poster'), function (s) { return s.outerHTML; });
}

function page(svgs) {
  const sec = fs.readFileSync(path.join(ROOT, 'airshow-security.html'), 'utf8');
  const a = sec.indexOf('<!-- mobile-fit'), b = sec.indexOf('<!-- /mobile-fit -->');
  const mobileFit = a > 0 && b > a ? sec.slice(a, b + '<!-- /mobile-fit -->'.length) : '';
  const cards = POSTERS.map((p, i) => {
    const n = String(i + 1).padStart(2, '0'), file = 'posters/' + n + '-' + p.slug + '.png';
    return '<article class="card" id="' + p.slug + '">\n<div class="sheet">' + svgs[i] + '</div>\n<div class="meta"><h2>' + esc(p.title) + '</h2><p>' + esc(p.text) + '</p>' +
      '<a class="dl" href="https://jskedge1.github.io/airshow-pages/' + file + '" download="airshow-tip-' + n + '-' + p.slug + '.png">Download this poster</a></div>\n</article>';
  }).join('\n');
  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Airshow Tip Posters | The Big Guide to UK Airshows</title>
<meta name="description" content="Ten free airshow tip posters to print or share. Arriving early, ear defenders, sun and rain, saving your pitch, toilets, parking, tickets, photography, children and getting home.">
${FONTS}
<style>
:root{--navy:#13293C;--navy-deep:#0E2131;--navy-2:#1C3850;--teal:#32B4AF;--teal-dark:#0E5F5B;--teal-pale:#A9E3E0;--red:#D74949;--cream:#F8F4EA;--white:#FFFFFF;--ink:#1A2731;--muted:#5A6873;--mist:#F1F4F6;
--f:'Barlow',system-ui,-apple-system,'Segoe UI',Arial,sans-serif;--hf:'Barlow Condensed','Arial Narrow',sans-serif;color-scheme:light}
*{box-sizing:border-box}
html,body{scrollbar-width:none;-ms-overflow-style:none}
html::-webkit-scrollbar,body::-webkit-scrollbar{display:none;width:0;height:0}
html{scroll-behavior:smooth;background:var(--white)}
body{margin:0;background:var(--mist);color:var(--ink);font-family:var(--f);font-size:17px;line-height:1.6;overflow-x:hidden}
h1,h2,p{margin:0}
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
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,330px),1fr));gap:34px 28px;padding:44px 0 64px}
.card{display:flex;flex-direction:column;min-width:0}
.sheet{border-radius:6px;overflow:hidden;background:var(--cream);box-shadow:0 1px 2px rgba(14,33,49,.18),0 14px 30px rgba(14,33,49,.16);transition:transform .35s ease,box-shadow .35s ease}
.sheet svg{display:block;width:100%;height:auto;pointer-events:none;user-select:none}
.card:hover .sheet{transform:translateY(-4px);box-shadow:0 2px 4px rgba(14,33,49,.2),0 22px 40px rgba(14,33,49,.2)}
.meta{padding:18px 4px 0;display:flex;flex-direction:column;gap:8px;flex:1}
.meta h2{font-family:var(--hf);font-weight:700;font-size:28px;line-height:1.1;color:var(--navy)}
.meta p{font-size:16px;color:var(--muted);line-height:1.5}
.dl{align-self:flex-start;margin-top:auto;display:inline-flex;align-items:center;min-height:44px;padding:8px 18px;border-radius:8px;background:var(--navy);color:#fff;font-weight:600;font-size:16px;text-decoration:none;transition:background .25s ease,transform .25s ease}
.dl:hover{background:var(--teal-dark);transform:translateY(-2px)}
.end{background:var(--navy-deep);color:#DCE6EE;padding:34px 0;font-size:16px}
.end b{color:#fff}
@media (max-width:760px){.how{grid-template-columns:minmax(0,1fr)}.top{padding:44px 0 40px}}
@media (prefers-reduced-motion:reduce){.sheet,.dl{transition:none}.card:hover .sheet,.dl:hover{transform:none}}
@media print{
  @page{size:A4 portrait;margin:0}
  html,body{background:#fff}
  .top,.meta,.end{display:none}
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
<p class="lead">Ten posters, each with one piece of advice I would give anyone heading to an airshow. <b>Print them, pin them up or share them before show day.</b></p>
<div class="how">
<div><strong>Print the set</strong>Use Print in your browser. Each poster fills one A4 page.</div>
<div><strong>Save one</strong>Every poster has its own download button for a full size picture.</div>
<div><strong>Share one</strong>Send a poster to whoever you are going with, the week before the show.</div>
</div>
</div></header>
<main class="wrap"><div class="grid">
${cards}
</div></main>
<footer class="end"><div class="wrap">Posters by <b>The Big Guide to UK Airshows</b>, ukairshowguide.co.uk. Always check the official show website for times, rules and what you can bring.</div></footer>
${mobileFit}
</body>
</html>
`;
}

(async () => {
  const { chromium } = require('playwright');
  const noPng = process.argv.includes('--no-png');
  const only = (process.argv.find(a => a.startsWith('--only=')) || '').slice(7);
  const raw = POSTERS.map(rawSvg);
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
  fs.writeFileSync(path.join(ROOT, 'airshow-posters.html'), page(svgs));
  console.log('wrote airshow-posters.html');
  if (!noPng) {
    const out = path.join(ROOT, 'posters');
    fs.mkdirSync(out, { recursive: true });
    for (let i = 0; i < POSTERS.length; i++) {
      if (only && POSTERS[i].slug !== only) continue;
      const file = path.join(out, String(i + 1).padStart(2, '0') + '-' + POSTERS[i].slug + '.png');
      await pg.locator('#poster-' + POSTERS[i].slug).screenshot({ path: file });
      console.log('wrote', path.relative(ROOT, file), Math.round(fs.statSync(file).size / 1024) + ' KB');
    }
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });

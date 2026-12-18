// The Big Guide to UK Airshows: cinematic YouTube advert. Pure function of time: window.seek(t) paints frame t.
// Timing is in beats (u) on the measured 96 BPM grid; docs/shotlist.md is the plan this file follows.
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, clamp, springU, SPRING, font, layout, glyph, text, fill, cover, rrect, shake, mulberry32 } = M;

// Brand tokens from assets/brand.json (the site's CSS variables). One accent: teal.
const C = { navy: '#13293C', deep: '#0E2131', teal: '#32B4AF', light: '#F4F7F9', body: '#4A5A66', white: '#FFFFFF', amber: '#F5B942' };
const DISPLAY = 'Display', UI = 'UI';
const BAR = Math.round((H - W / 2.39) / 2);   // 2.39:1 matte
const SX = 150;                               // left margin for supers

const HITS = [
  [1, 'EVERY SUMMER', 'tick', { gain: 0.12 }],
  [4, 'cut: photographers', 'whoosh', { len: 0.7, from: 200, to: 900, gain: 0.12 }],
  [8, 'cut: seafront', 'whoosh', { len: 0.7, from: 200, to: 900, gain: 0.14 }],
  [12, 'EVERY', 'thud', { gain: 0.5 }],
  [12.5, 'UK', 'thud', { gain: 0.6 }],
  [13, 'AIRSHOW', 'impact', { gain: 0.45 }],
  [16, 'cut: typhoon', 'whoosh', { len: 0.45, from: 400, to: 3000, gain: 0.2 }],
  [18, 'cut: seaside', 'whoosh', { len: 0.45, from: 3000, to: 500, pan: 0.3, gain: 0.18 }],
  [20, 'cut: spitfire', 'whoosh', { len: 0.45, from: 400, to: 2600, pan: -0.3, gain: 0.18 }],
  [22, 'cut: pitts', 'whoosh', { len: 0.45, from: 2600, to: 500, gain: 0.18 }],
  [24, 'departures board', 'click', { gain: 0.2 }],
  [28, 'cut: train', 'whoosh', { len: 0.6, from: 300, to: 1800, gain: 0.18 }],
  [32, 'countdown', 'click', { gain: 0.2 }],
  [36, 'ONE', 'thud', { gain: 0.5 }],
  [36.5, 'EASY', 'thud', { gain: 0.6 }],
  [37, 'GUIDE', 'impact', { gain: 0.45 }],
  [40, 'bars open', 'whoosh', { len: 0.8, from: 250, to: 2200, gain: 0.2 }],
  [42, 'url', 'click', { gain: 0.18 }],
];

// ---------------------------------------------------------------- helpers

// A photo plate filling the frame, log-space push from z0 to z1 and a pan, over beats [a, b).
function plate(ctx, img, u, a, b, { z0 = 1, z1 = 1.08, fx0 = 0.5, fx1 = 0.5, fy0 = 0.5, fy1 = 0.5, ease = E.linear } = {}) {
  const p = ease(prog(u, a, b));
  const z = z0 * (z1 / z0) ** p;
  cover(ctx, img, 0, 0, W, H, { fx: lerp(fx0, fx1, p), fy: lerp(fy0, fy1, p), zoom: z });
}

// Grade: shadows pushed to navy, a little contrast, darker toward the bottom-left for type.
function grade(ctx, { dark = 0.35, warm = 0, bottom = 0.55, left = 0.0 } = {}) {
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = `rgba(14,33,49,${dark})`; ctx.fillRect(0, 0, W, H);
  if (warm > 0) {
    ctx.globalCompositeOperation = 'soft-light';
    ctx.fillStyle = `rgba(245,185,66,${warm})`; ctx.fillRect(0, 0, W, H);
  }
  ctx.globalCompositeOperation = 'source-over';
  if (bottom > 0) {
    const g = ctx.createLinearGradient(0, H * 0.4, 0, H);
    g.addColorStop(0, 'rgba(14,33,49,0)'); g.addColorStop(1, `rgba(14,33,49,${bottom})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  if (left > 0) {
    const g = ctx.createLinearGradient(0, 0, W * 0.6, 0);
    g.addColorStop(0, `rgba(14,33,49,${left})`); g.addColorStop(1, 'rgba(14,33,49,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

// Per-glyph reveal rising out of a mask at the baseline. Returns the layout width.
function rise(ctx, str, x, base, size, weight, color, u, u0, { track = 0.04, stagger = 0.035, cfg = SPRING.gentle, dist = 1.0 } = {}) {
  const f = font(size, weight, DISPLAY);
  const L = layout(ctx, str, f, track * size);
  ctx.save();
  ctx.beginPath(); ctx.rect(x - 20, base - size * 1.1, L.width + 60, size * 1.1 + size * 0.25); ctx.clip();
  L.glyphs.forEach((g, j) => {
    const k = springU(u, u0 + j * stagger, cfg);
    if (k <= 0) return;
    glyph(ctx, g.ch, x + g.cx, base + (1 - k) * size * dist, f, color);
  });
  ctx.restore();
  return L.width;
}

// A super: teal rule that draws, then the words rise. Lines stack upward from base.
function superText(ctx, lines, u, u0, { size = 104, x = SX, base = H - BAR - 70, gap = 0.98 } = {}) {
  const top = base - (lines.length - 1) * size * gap - size * 0.86;
  const r = E.outQuint(prog(u, u0, u0 + 0.7));
  ctx.fillStyle = C.teal; ctx.fillRect(x, top - 34, 110 * r, 6);
  lines.forEach((ln, i) => rise(ctx, ln, x, base - (lines.length - 1 - i) * size * gap, size, 700, C.white, u, u0 + 0.12 + i * 0.18));
}

// A stamped title: each word slams in on its beat (scale from big, settles), with a little shake.
function stamp(ctx, words, beats, u, { color = C.white, colors = null, base = H / 2 + 110, maxW = W - 2 * SX } = {}) {
  const str = words.join(' ');
  let size = 100;
  {
    const w100 = layout(ctx, str, font(100, 700, DISPLAY), 2).width;
    size = Math.floor((100 * maxW) / w100);
  }
  const f = font(size, 700, DISPLAY);
  const space = layout(ctx, ' ', f, size * 0.02).width;
  let x = SX;
  words.forEach((w, i) => {
    const L = layout(ctx, w, f, size * 0.02);
    const k = springU(u, beats[i], { stiffness: 520, damping: 34 });
    if (k > 0) {
      const s = lerp(1.18, 1, k);                     // slam about the word's left edge, so it never
      const cx = x, cy = base - size * 0.35;            // grows back into the word before it
      ctx.save();
      ctx.globalAlpha = clamp(k * 3);
      ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy);
      text(ctx, w, x, base, f, colors ? colors[i] : color, 'left', size * 0.02);
      ctx.restore();
    }
    x += L.width + space;
  });
  return size;
}

function bars(ctx, h) {
  if (h <= 0.5) return;
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, h); ctx.fillRect(0, H - h, W, h);
}

// ---------------------------------------------------------------- scenes

function dawn(ctx, u, IMG) {
  // S1-3: three plates, quiet titles in a wide-tracked lighter cut
  const shots = [
    [0, 4, IMG.camp, { z0: 1.02, z1: 1.1, fx0: 0.35, fx1: 0.6, fy0: 0.6, fy1: 0.55 }, 'EVERY SUMMER,'],
    [4, 8, IMG.lenses, { z0: 1.06, z1: 1.16, fx0: 0.3, fx1: 0.2, fy0: 0.45, fy1: 0.3 }, 'THE SKIES OVER BRITAIN'],
    [8, 12, IMG.seafront, { z0: 1.04, z1: 1.3, fx0: 0.55, fx1: 0.6, fy0: 0.5, fy1: 0.4, ease: E.inCubic }, 'COME ALIVE.'],
  ];
  const s = shots.find(([a, b]) => u >= a && u < b) || shots[0];
  const [a, b, img, cam, line] = s;
  plate(ctx, img, u, a, b, cam);
  grade(ctx, { dark: 0.22, warm: a === 0 ? 0.3 : 0.12, bottom: 0.72 });
  rise(ctx, line, SX, H - BAR - 80, 76, 600, C.white, u, a + 1, { track: 0.22, stagger: 0.05, dist: 0.9 });
}

function drop(ctx, u, IMG) {
  // S4: Red Arrows, the title stamps
  ctx.save();
  shake(ctx, u, 12, 22, 5, 0.35);
  plate(ctx, IMG.arrows, u, 12, 16, { z0: 1.12, z1: 1.2, fx0: 0.5, fx1: 0.45, fy0: 0.45, fy1: 0.5, ease: E.outCubic });
  ctx.restore();
  grade(ctx, { dark: 0.42, bottom: 0.4 });
  stamp(ctx, ['EVERY', 'UK', 'AIRSHOW'], [11.9, 12.4, 12.9], u, { base: H / 2 + 120 });
}

const KINDS = [
  [16, 'jet', ['MILITARY AIRBASES'], { z0: 1.05, z1: 1.22, fx0: 0.6, fx1: 0.4, fy0: 0.5, fy1: 0.45 }],
  [18, 'seaside', ['SEASIDE SHOWS'], { z0: 1.1, z1: 1.2, fx0: 0.3, fx1: 0.55, fy0: 0.4, fy1: 0.5 }],
  [20, 'spitfire', ['HISTORIC AND VINTAGE'], { z0: 1.08, z1: 1.18, fx0: 0.65, fx1: 0.35, fy0: 0.45, fy1: 0.5 }],
  [22, 'pitts', ['GRASS FIELD FLY-INS'], { z0: 1.05, z1: 1.2, fx0: 0.45, fx1: 0.55, fy0: 0.4, fy1: 0.35 }],
];
function montage(ctx, u, IMG) {
  const [a, key, lines, cam] = KINDS.filter((k) => u >= k[0]).pop();
  plate(ctx, IMG[key], u, a, a + 2, cam);
  grade(ctx, { dark: 0.12, bottom: 0.72, left: 0.4 });
  superText(ctx, lines, u, a + 0.1);
}

function board(ctx, u, IMG) {
  // S9: the site's real 2027 "Departures" board, floating on navy, scrolling down the rows
  fill(ctx, C.deep);
  const g = ctx.createRadialGradient(W * 0.68, H * 0.45, 50, W * 0.68, H * 0.45, W * 0.6);
  g.addColorStop(0, 'rgba(50,180,175,0.16)'); g.addColorStop(1, 'rgba(50,180,175,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const p = prog(u, 24, 28);
  const k = springU(u, 23.8, SPRING.gentle);
  const px = 820, pw = 1000, py = BAR + 40, ph = H - 2 * BAR - 80;
  // source window: the board is x 288..2592, y 707..2981 in the 2x screenshot
  const sw = 2304 * (1450 / 2304) ** E.inOutSine(p);            // log push from full width to 1450
  const sh = sw * (ph / pw);
  const sx = 288;
  const sy = lerp(707, 2981 - sh, E.inOutSine(p) * 0.85);
  const yOff = (1 - k) * 120;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 24;
  rrect(ctx, px, py + yOff, pw, ph, 10); ctx.fillStyle = C.navy; ctx.fill();
  ctx.restore();
  ctx.save();
  rrect(ctx, px, py + yOff, pw, ph, 10); ctx.clip();
  ctx.drawImage(IMG.board, sx, sy, sw, sh, px, py + yOff, pw, ph);
  ctx.restore();
  superText(ctx, ['WHERE', 'TO GO'], u, 24.1, { size: 150, base: H / 2 + 150 });
  text(ctx, 'Every featured UK airshow for 2027', SX, H / 2 + 230, font(38, 500, UI), '#C9D6E0');
}

function train(ctx, u, IMG) {
  plate(ctx, IMG.train, u, 28, 32, { z0: 1.04, z1: 1.18, fx0: 0.55, fx1: 0.7, fy0: 0.5, fy1: 0.45 });
  grade(ctx, { dark: 0.18, bottom: 0.75, left: 0.45 });
  superText(ctx, ['HOW TO', 'GET THERE'], u, 28.1, { size: 130 });
}

function countdown(ctx, u, IMG) {
  // S11: the real home page countdown panel, lifted out of the hero screenshot and floated over
  // the Red Arrows plate, pushing in
  const p = E.inOutSine(prog(u, 32, 36));
  cover(ctx, IMG.arrows, 0, 0, W, H, { fx: lerp(0.6, 0.5, p), fy: 0.5, zoom: 1.5 * (1.65 / 1.5) ** p });
  grade(ctx, { dark: 0.72, bottom: 0.6, left: 0.6 });
  const k = springU(u, 31.8, SPRING.gentle);
  const z = 1 * (1.08 / 1) ** p;
  const pw = 650 * z, ph = pw * (703 / 740);
  const px = W - 170 - pw, py = (H - ph) / 2 + (1 - k) * 120;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 70; ctx.shadowOffsetY = 26;
  ctx.fillStyle = C.deep; ctx.fillRect(px, py, pw, ph);
  ctx.restore();
  ctx.drawImage(IMG.hero, 1852, 400, 740, 703, px, py, pw, ph);
  superText(ctx, ['AND HOW TO GET', 'THE MOST FROM', 'YOUR DAY'], u, 32.1, { size: 112, base: H / 2 + 175 });
}

function anthem(ctx, u, IMG) {
  ctx.save();
  shake(ctx, u, 36, 22, 11, 0.35);
  plate(ctx, IMG.smoke, u, 36, 40, { z0: 1.1, z1: 1.22, fx0: 0.5, fx1: 0.5, fy0: 0.5, fy1: 0.45, ease: E.outCubic });
  ctx.restore();
  grade(ctx, { dark: 0.6, bottom: 0.4 });
  stamp(ctx, ['ONE', 'EASY', 'GUIDE'], [35.9, 36.4, 36.9], u, { colors: [C.white, C.white, C.teal], base: H / 2 + 120 });
}

function endCard(ctx, u, IMG) {
  fill(ctx, C.light);
  // the logo wipes in along its swoosh, left to right, while it settles from slightly large
  const lw = 980, lh = lw * (IMG.logo.height / IMG.logo.width);
  const lx = (W - lw) / 2, ly = 190;
  const wipe = E.outQuint(prog(u, 39.75, 40.9));
  const k = springU(u, 39.75, SPRING.gentle);
  const s = lerp(1.06, 1, k) * (1 + 0.025 * prog(u, 40, 48));
  ctx.save();
  ctx.beginPath(); ctx.rect(lx - 40, 0, (lw + 80) * wipe, H); ctx.clip();
  ctx.translate(W / 2, ly + lh / 2); ctx.scale(s, s); ctx.translate(-W / 2, -(ly + lh / 2));
  ctx.drawImage(IMG.logo, lx, ly, lw, lh);
  ctx.restore();
  // tagline + address rise
  const tf = font(54, 500, UI);
  const tk = springU(u, 41, SPRING.gentle);
  if (tk > 0) {
    ctx.save(); ctx.beginPath(); ctx.rect(0, ly + lh + 20, W, 90); ctx.clip();
    text(ctx, 'The free guide to every major UK airshow', W / 2, ly + lh + 85 + (1 - tk) * 70, tf, C.body, 'center');
    ctx.restore();
  }
  const uf = font(104, 700, DISPLAY);
  const L = layout(ctx, 'ukairshowguide.co.uk', uf, 1.5);
  const ux = (W - L.width) / 2, ub = ly + lh + 225;
  const uk = springU(u, 42, SPRING.gentle);
  if (uk > 0) {
    ctx.save(); ctx.beginPath(); ctx.rect(0, ub - 115, W, 140); ctx.clip();
    text(ctx, 'ukairshowguide.co.uk', ux, ub + (1 - uk) * 110, uf, C.navy, 'left', 1.5);
    ctx.restore();
    const r = E.outQuint(prog(u, 42.3, 43.2));
    ctx.fillStyle = C.teal; ctx.fillRect(ux, ub + 22, L.width * r, 7);
  }
  const pk = springU(u, 43.5, SPRING.gentle);
  if (pk > 0) {
    ctx.save(); ctx.globalAlpha = clamp(pk);
    text(ctx, 'PLAN YOUR 2027 SEASON', W / 2, ub + 115 + (1 - pk) * 30, font(42, 600, DISPLAY), C.teal, 'center', 42 * 0.24);
    ctx.restore();
  }
}

// ---------------------------------------------------------------- grain (seeded tiles, picked per frame)
const GRAIN = [];
function makeGrain() {
  for (let s = 0; s < 6; s++) {
    const cv = document.createElement('canvas'); cv.width = 384; cv.height = 384;
    const c = cv.getContext('2d'); const id = c.createImageData(384, 384); const r = mulberry32(1000 + s);
    for (let i = 0; i < id.data.length; i += 4) { const v = 128 + (r() + r() + r() - 1.5) * 120; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
    c.putImageData(id, 0, 0); GRAIN.push(cv);
  }
}

M.film({
  fonts: [font(100, 700, DISPLAY), font(100, 600, DISPLAY), font(40, 500, UI), font(40, 700, UI)],
  images: {
    camp: 'assets/img/camping-setup.jpg', lenses: 'assets/img/photographers-crowd-line.jpg', seafront: 'assets/img/seafront-crowd.jpg',
    arrows: 'assets/img/hero-arrows-riat23.jpg', jet: 'assets/img/ac-typhoon-pull.jpg', seaside: 'assets/img/type-seaside.jpg',
    spitfire: 'assets/img/type-historic.jpg', pitts: 'assets/img/wall-biplane.jpg', train: 'assets/img/fact-train.jpg',
    smoke: 'assets/img/wall-smoke.jpg', logo: 'assets/img/UK-Airshow-Guide-logo-transparent.png',
    board: 'assets/shots/section_08_every-featured-uk-airshow-for-2027.png', hero: 'assets/shots/desktop_viewport.png',
  },
  hits: HITS,
  init() { makeGrain(); },
  draw(ctx, u, t, IMG) {
    if (u < 12) dawn(ctx, u, IMG);
    else if (u < 16) drop(ctx, u, IMG);
    else if (u < 24) montage(ctx, u, IMG);
    else if (u < 28) board(ctx, u, IMG);
    else if (u < 32) train(ctx, u, IMG);
    else if (u < 36) countdown(ctx, u, IMG);
    else if (u < 40) anthem(ctx, u, IMG);
    else endCard(ctx, u, IMG);
    // matte bars: set for the story, open on the end card
    const open = springU(u, 40, { stiffness: 140, damping: 22 });
    bars(ctx, BAR * (1 - clamp(open)));
  },
  post(ctx, u, t) {
    // vignette (story only) + film grain, after the motion-blur average so it isn't smoothed away
    const story = u < 40 ? 1 : 0;
    if (story > 0.01) {
      const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.62);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${0.32 * story})`);
      ctx.fillStyle = g; ctx.fillRect(0, BAR * story, W, H - 2 * BAR * story);
    }
    const tile = GRAIN[Math.floor(t * 24) % GRAIN.length];
    const ox = Math.floor(M.hash01(Math.floor(t * 24), 7) * 384), oy = Math.floor(M.hash01(Math.floor(t * 24), 13) * 384);
    ctx.save();
    ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.07 + 0.05 * story;
    ctx.translate(-ox, -oy);
    ctx.fillStyle = ctx.createPattern(tile, 'repeat'); ctx.fillRect(0, 0, W + 384, H + 384);
    ctx.restore();
  },
});

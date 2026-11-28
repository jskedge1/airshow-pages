// Meet Pip: a 35-second cinematic trailer, with the details from the "Meet Pip" poster (who she's for, how she helps,
// where you'll see her), slow enough to read. Letterbox bars, a sunset, big slams, then the swoosh badge end card.
//   0-8      "We've been working on something new... to help you plan your airshow day." (from the release trailer)
//   8-12     sunset: Pip's silhouette crosses the sun. "This airshow season..."
//   12-17.5  Pip zooms past the camera, then MEET PIP: the new face of the UK Airshow Guide
//   17.5-24  WHO SHE'S FOR: families with young children, first timers, regulars and enthusiasts
//   24-31    HOW SHE HELPS: Plan it with Pip, Pip explains, Pack it, Pip!
//   31-37.5  WHERE YOU'LL SEE HER: five places, and a note for parents
//   37.5-41.3 hero: the Red Arrows climb, Pip rises, "SEE PIP? It must be airshow season."
//   41.3-46.7 end card: three jets, the swoosh badge, navy web address with no box (CLAUDE.md), where to find Pip
// 46.7 beats at 80 bpm = 35 s. Lays out natively for wide (16x9) and tall (9x16). Square edges only; Pip is the round thing.
import * as K from './shared/kit.js';
const { M, C, F } = K;
const { W, H, TAU, clamp, lerp, prog, E, SPRING, hash01, FORMAT } = M;
const TALL = FORMAT.portrait, BAR = TALL ? 170 : 130, END = 41.333;
const PLAN = '#23908C', INFORM = '#1F4E8C', PREPARE = '#D74949', NAVY = '#13293C';
const T = { sun: 8, meet: 12, who: 17.5, how: 24, where: 31, hero: 37.5 };

const HITS = [
  [0.4, 'working on', 'bell', { pitch: 'D5', gain: 0.08 }], [1.8, 'something new', 'bell', { pitch: 'A5', gain: 0.07 }],
  [4.2, 'plan your day', 'bell', { pitch: 'D5', gain: 0.08 }], [5.6, 'mystery shadow', 'whoosh', { len: 2.4, gain: 0.07 }],
  [T.sun, 'sunset', 'boom', { gain: 0.45 }], [T.sun + 0.4, 'Pip crosses the sun', 'whoosh', { len: 3, gain: 0.07 }],
  [T.meet - 1, 'build', 'riser', { len: 1, gain: 0.12 }],
  [T.meet, 'zoom past', 'whoosh', { len: 1.1, gain: 0.14 }], [T.meet + 1, 'MEET PIP', 'braam', { gain: 0.5 }],
  [T.who, 'who', 'whoosh', { len: 0.6, gain: 0.1 }], ...[0.8, 1.8, 2.8].map((d, i) => [T.who + d, 'who ' + (i + 1), 'boom', { gain: 0.32 }]),
  [T.how, 'how', 'whoosh', { len: 0.6, gain: 0.1 }], ...[0.3, 1.5, 2.7].map((d, i) => [T.how + d, 'how ' + (i + 1), 'boom', { gain: 0.45 }]),
  [T.where, 'where', 'whoosh', { len: 0.6, gain: 0.1 }], ...[0.7, 1.3, 1.9, 2.5, 3.1].map((d, i) => [T.where + d, 'where ' + (i + 1), 'bell', { pitch: ['D5', 'A5', 'D5', 'A5', 'D6'][i], gain: 0.05 }]),
  [T.hero - 1, 'build', 'riser', { len: 1, gain: 0.12 }],
  [T.hero, 'Red Arrows', 'whoosh', { len: 2.6, gain: 0.12 }], [T.hero + 0.8, 'SEE PIP?', 'braam', { gain: 0.6 }],
  [END, 'end card', 'whoosh', { len: 1, gain: 0.06 }], [END + 1.2, 'badge lands', 'bell', { pitch: 'A5', gain: 0.12 }], [END + 1.8, 'Pip waves', 'bell', { pitch: 'D6', gain: 0.1 }],
];

// ---------------------------------------------------------------- helpers
let IMGS = {};
function pip(ctx, pose, x, y, size, u, o = {}) {          // (x, y) = where Pip's wheels touch the ground
  let im = IMGS['pip_' + pose];
  if (pose === 'hello') im = IMGS['pip_hello' + (Math.floor(((u * 1.2) % 1) * 6) % 6)];
  if (!im) return;
  const s = size / 0.62, bob = Math.sin(u * 1.6) * size * 0.015;
  ctx.save(); ctx.translate(x, y + bob); if (o.rot) ctx.rotate(o.rot);
  ctx.drawImage(im, -s / 2, -s * 0.936, s, s); ctx.restore();
}
function pipFly(ctx, x, y, w, rot, filter) {
  const im = IMGS.pip_fly; if (!im) return;
  ctx.save(); if (filter) ctx.filter = filter; ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(im, -w / 2, -w / 2, w, w); ctx.restore();
}
const fade = (u, a, b, fi = 0.5, fo = 0.5) => Math.min(prog(u, a, a + fi), 1 - prog(u, b - fo, b));
function shake(ctx, u, hits, amp) {   // a short jolt on each slam
  let k = 0; for (const h of hits) if (u >= h) k = Math.max(k, 1 - prog(u, h, h + 0.35));
  if (k > 0) ctx.translate(Math.sin(u * 90) * amp * k, Math.cos(u * 77) * amp * k);
}
function flash(ctx, u, at, a = 0.7, len = 0.25) { const k = 1 - prog(u, at, at + len); if (u >= at && k > 0) { ctx.save(); ctx.globalAlpha = a * k; M.fill(ctx, '#FFFFFF'); ctx.restore(); } }
function vignette(ctx, a = 0.4) {
  const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.hypot(W, H) * 0.6);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(10,12,30,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function grad(ctx, stops) { const g = ctx.createLinearGradient(0, 0, 0, H); stops.forEach(([o, c]) => g.addColorStop(o, c)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
const centerText = (ctx, str, y, f, col, track = 0) => M.text(ctx, str, W / 2, y, f, col, 'center', track);

function shotBlack(ctx, u) {
  M.fill(ctx, '#05070D');
  const a = fade(u, 0.3, 2.4, 0.7, 0.4);
  ctx.save(); ctx.globalAlpha = a; centerText(ctx, 'THIS AIRSHOW SEASON', H / 2 + 18, F(TALL ? 50 : 56, 700), '#F3EEE2', TALL ? 12 : 18); ctx.restore();
}

function shotSunset(ctx, u) {
  const k = prog(u, T.sun, T.meet), gy = H * (TALL ? 0.78 : 0.8);
  ctx.save(); M.zoomAbout(ctx, 1 + 0.07 * E.inOutSine(k), W / 2, gy);
  grad(ctx, [[0, '#1C2546'], [0.42, '#9C4868'], [0.66, '#F0854B'], [0.8, '#FFCF86']]);
  const sx = W / 2, sy = gy - (TALL ? 380 : 290), R = TALL ? 760 : 640;
  const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, R);
  g.addColorStop(0, '#FFF7E0'); g.addColorStop(0.09, '#FFE7B0'); g.addColorStop(0.12, 'rgba(255,200,120,0.85)'); g.addColorStop(0.4, 'rgba(255,150,90,0.3)'); g.addColorStop(1, 'rgba(255,140,90,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // an anamorphic streak through the sun (straight lines, no flare circles)
  const sg = ctx.createLinearGradient(0, 0, W, 0); sg.addColorStop(0, 'rgba(255,230,190,0)'); sg.addColorStop(0.5, 'rgba(255,240,210,0.85)'); sg.addColorStop(1, 'rgba(255,230,190,0)');
  ctx.fillStyle = sg; ctx.fillRect(0, sy - 3, W, 6); ctx.globalAlpha = 0.35; ctx.fillRect(0, sy - 12, W, 24); ctx.globalAlpha = 1;
  // drifting dusk clouds
  for (let i = 0; i < 4; i++) K.cloud(ctx, ((i * 620 + 120 + u * 30) % (W + 600)) - 300, H * (0.14 + 0.1 * (i % 3)), 1.1 + 0.3 * (i % 2), '#7A3E62', 0.55);
  // Pip, a dark shape against the sun, with a pale trail
  const p = prog(u, T.sun + 0.3, T.meet - 0.2), path = (q) => [lerp(-260, W + 260, q), sy - 40 - Math.sin(q * Math.PI) * (TALL ? 260 : 150) + q * 40];
  if (p > 0) {
    ctx.beginPath(); for (let i = 0; i <= 40; i++) { const [x, y] = path(Math.max(0, p - 0.35) + (Math.min(0.35, p) * i) / 40); i ? ctx.lineTo(x, y + 30) : ctx.moveTo(x, y + 30); }
    ctx.strokeStyle = 'rgba(255,236,210,0.55)'; ctx.lineWidth = 7; ctx.stroke();
    if (p < 1) { const [x, y] = path(p), [x2, y2] = path(Math.min(1, p + 0.01)); pipFly(ctx, x, y, TALL ? 280 : 300, Math.atan2(y2 - y, x2 - x) * 0.6, 'brightness(0.08)'); }
  }
  // the land, the fence and the crowd, all in shadow
  ctx.fillStyle = '#1A1528'; ctx.fillRect(-200, gy, W + 400, H - gy + 200);
  K.fence(ctx, gy + 4, -200, W + 200, '#1A1528');
  ctx.save(); ctx.filter = 'brightness(0.12) saturate(0)'; K.crowd(ctx, -60, W + 60, gy + 50, TALL ? 12 : 24, 0.62, 4, 1, u); ctx.restore();
  ctx.restore();
  ctx.save(); ctx.globalAlpha = fade(u, T.sun + 0.5, T.meet, 0.5, 0.3);
  centerText(ctx, 'This airshow season...', TALL ? 520 : BAR + 150, F(TALL ? 64 : 70, 700), '#FFF4E2');
  ctx.restore();
}

function shotHero(ctx, u) {
  ctx.save(); shake(ctx, u, [T.hero + 0.8], 20);
  const k = prog(u, T.hero, END); M.zoomAbout(ctx, 1.06 - 0.06 * E.outCubic(k), W / 2, H / 2);
  grad(ctx, [[0, '#3C86C9'], [0.6, '#BFE0F2'], [0.85, '#FCE3B8']]);
  K.cloud(ctx, W * 0.2 + u * 10, H * 0.22, 1.4, '#FFFFFF', 0.8); K.cloud(ctx, W * 0.85 - u * 8, H * 0.3, 1.1, '#FFFFFF', 0.7);
  // the Red Arrows climb through, trailing red, white and blue
  const jp = E.inOutSine(prog(u, T.hero - 0.2, T.hero + 2.4));
  ['#D7263D', '#FFFFFF', '#1D63B7'].forEach((col, j) => {
    if (jp <= 0 || jp >= 1) return;
    const x = lerp(-400, W + 500, jp) - j * 150, y = lerp(H * 0.62, H * 0.06, jp) + j * 70;
    K.redJet(ctx, x, y, TALL ? 0.8 : 1.0, -Math.atan2(H * 0.56, W + 900), col, TALL ? 1100 : 1400);
  });
  const gy = H * (TALL ? 0.86 : 0.88);
  ctx.fillStyle = '#7DB36F'; ctx.fillRect(-100, gy, W + 200, H);
  K.fence(ctx, gy + 6, -100, W + 100);
  // Pip rises into the shot
  const pk = K.pop(u, T.hero + 0.2, SPRING.bouncy);
  const size = TALL ? 520 : 400, py = (TALL ? H * 0.74 : H * 0.8) + (1 - pk) * 700;
  pip(ctx, u < T.hero + 0.8 ? 'rest' : 'cheer', W / 2, py, size, u);
  K.crowd(ctx, -80, W + 80, gy + 100, TALL ? 9 : 18, TALL ? 1.0 : 0.85, 9, 1, u * 6);
  ctx.restore();
  vignette(ctx, 0.25);
  // MEET PIP slams in
  if (u >= T.hero + 0.8) {
    const s = 1 + 0.5 * (1 - E.outCubic(prog(u, T.hero + 0.8, T.hero + 1.05))), ty = TALL ? 560 : 330;
    ctx.save(); ctx.globalAlpha = prog(u, T.hero + 0.8, T.hero + 0.88); ctx.translate(W / 2, ty); ctx.scale(s, s);
    M.text(ctx, 'SEE PIP?', 0, 0, F(TALL ? 170 : 190, 800), NAVY, 'center', TALL ? 14 : 24);
    ctx.restore();
    const sk = K.pop(u, T.hero + 1.3, SPRING.gentle);
    if (sk > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, sk); M.text(ctx, 'It must be airshow season.', W / 2, ty + (TALL ? 100 : 95) + (1 - sk) * 30, F(TALL ? 64 : 70, 800), NAVY, 'center'); ctx.restore(); }
  }
  flash(ctx, u, T.hero + 0.8, 0.8, 0.3);
}

function endCard(ctx, u, IMG) {
  const p = E.inOutCubic(prog(u, END - 0.6, END + 0.2));
  if (p <= 0) return;
  ctx.save(); const sl = 300, x = p * (W + sl); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(x, 0); ctx.lineTo(x - sl, H); ctx.lineTo(0, H); ctx.closePath(); ctx.clip();
  M.fill(ctx, C.paper);
  const cols = ['#E8202A', '#FFFFFF', '#1D4FB7'], top = TALL ? 300 : 110;
  const path = (q, k) => [lerp(-200, W + 300, q), top + k * 26 - Math.sin(q * Math.PI) * 70];
  cols.forEach((col, k) => {
    const q = E.inOutSine(prog(u, END - 0.2 + k * 0.1, END + 2.6 + k * 0.1));
    if (q <= 0) return;
    ctx.beginPath(); for (let s = 0; s <= 60; s++) { const pp = path((s / 60) * q, k); s ? ctx.lineTo(pp[0], pp[1]) : ctx.moveTo(pp[0], pp[1]); }
    ctx.lineCap = 'round'; if (k === 1) { ctx.strokeStyle = '#C9D6E0'; ctx.lineWidth = 24; ctx.stroke(); } ctx.strokeStyle = col; ctx.lineWidth = 18; ctx.stroke();
    if (q < 1) { const pp = path(q, k), p2 = path(Math.min(1, q + 0.01), k); K.redJet(ctx, pp[0] + 60, pp[1], 0.5, Math.atan2(p2[1] - pp[1], p2[0] - pp[0])); }
  });
  const lk = K.pop(u, END + 1.2, SPRING.bouncy);
  if (lk > 0 && IMG.logo) { const lw = TALL ? 760 : 560, lh = lw * IMG.logo.height / IMG.logo.width; ctx.save(); ctx.translate(W / 2, TALL ? 580 : 380); ctx.scale(lk, lk); ctx.rotate((1 - lk) * 0.2); ctx.drawImage(IMG.logo, -lw / 2, -lh / 2, lw, lh); ctx.restore(); }
  const tk = K.pop(u, END + 1.8, SPRING.gentle), ty = TALL ? 960 : 700;
  if (tk > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, tk); centerText(ctx, 'Meet Pip', ty + (1 - tk) * 40, F(TALL ? 112 : 96, 800), C.ink); ctx.restore(); }
  const sk = K.pop(u, END + 2.2, SPRING.gentle);
  if (sk > 0) {
    const f = F(TALL ? 58 : 52, 800), parts = [['Plan. ', PLAN], ['Inform. ', INFORM], ['Prepare.', PREPARE]];
    ctx.font = f; let x0 = W / 2 - parts.reduce((s, [w]) => s + ctx.measureText(w).width, 0) / 2;
    ctx.save(); ctx.globalAlpha = Math.min(1, sk);
    parts.forEach(([w, c]) => { M.text(ctx, w, x0, ty + (TALL ? 95 : 82) + (1 - sk) * 30, f, c); ctx.font = f; x0 += ctx.measureText(w).width; });
    ctx.restore();
  }
  const pk = K.pop(u, END + 2.6, SPRING.bouncy);
  if (pk > 0) centerText(ctx, 'ukairshowguide.co.uk', ty + (TALL ? 200 : 172) + (1 - Math.min(1, pk)) * 30, F(TALL ? 60 : 56, 800), NAVY);   // navy, no box (Jack)
  const fk = K.pop(u, END + 3.0, SPRING.gentle);
  if (fk > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, fk); centerText(ctx, 'Find Pip on Instagram, Facebook and YouTube', ty + (TALL ? 275 : 240), F(TALL ? 38 : 36, 700), C.ink); ctx.restore(); }
  const qk = K.pop(u, END + 1.8, SPRING.bouncy);
  if (qk > 0) {
    if (TALL) pip(ctx, 'hello', W / 2, 1480, 200 * Math.min(1, qk), u);
    else { pip(ctx, 'hello', W * 0.84, 960, 300 * Math.min(1, qk), u); }
  }
  ctx.restore();
}



// ---------------------------------------------------------------- 0-8: the opening from the release trailer
function words(ctx, u, a, b, str, y, size, col) {
  if (u < a - 0.1 || u > b) return;
  const ws = str.split(' '), f = F(size, 800), out = E.inCubic(prog(u, b - 0.5, b));
  ctx.font = f; const sp = ctx.measureText(' ').width, tot = ws.reduce((s, w) => s + ctx.measureText(w).width, 0) + sp * (ws.length - 1);
  let x = (W - tot) / 2;
  ws.forEach((w, i) => {
    const k = K.pop(u, a + i * 0.32, SPRING.gentle), wd = ctx.measureText(w).width;
    ctx.font = f;
    if (k > 0) { ctx.save(); ctx.globalAlpha *= Math.min(1, k) * (1 - out); M.text(ctx, w, x, y + (1 - k) * 40 - out * 30, f, col); ctx.restore(); }
    x += wd + sp;
  });
}
function shotOpening(ctx, u) {
  K.sky(ctx, '#D9EAF2', '#F7F1E6'); K.clouds(ctx, u, TALL ? 420 : 150, 9);
  const s = TALL ? 88 : 104, y1 = TALL ? H / 2 - 40 : 470, y2 = y1 + (TALL ? 120 : 140);
  words(ctx, u, 0.4, 4, "We've been working on", y1, s, C.ink);
  words(ctx, u, 1.8, 4, 'something new...', y2, s, '#D74949');
  words(ctx, u, 4.2, 8, '...to help you plan', y1, s, C.ink);
  words(ctx, u, 5.4, 8, 'your airshow day.', y2, s, '#23908C');
  // a mystery shadow zips across the sky: Pip, not yet seen
  const sp = prog(u, 5.6, 7.9);
  if (sp > 0 && sp < 1) pipFly(ctx, lerp(-300, W + 300, E.inOutSine(sp)), (TALL ? 520 : 230) + Math.sin(sp * Math.PI * 2) * 40, 260, Math.sin(sp * Math.PI * 2) * 0.15, 'brightness(0) opacity(0.22)');
}
// ---------------------------------------------------------------- shared backgrounds
function skySpeed(ctx, u, speed = 1) {
  grad(ctx, [[0, '#2F7FC4'], [0.7, '#A9D8F2'], [1, '#E3F2F8']]);
  for (let i = 0; i < 3; i++) K.cloud(ctx, ((i * 900 + 400 - u * 900 * speed) % (W + 900) + W + 900) % (W + 900) - 450, H * (0.2 + 0.25 * i), 1.6, '#FFFFFF', 0.7);
  for (let i = 0; i < 30; i++) {
    const len = 180 + hash01(i, 2) * 420, y = hash01(i, 3) * H, sp = (2200 + hash01(i, 4) * 2200) * speed;
    const x = (((hash01(i, 5) * (W + 900) - u * sp) % (W + 900)) + W + 900) % (W + 900) - 450;
    ctx.fillStyle = `rgba(255,255,255,${0.2 + hash01(i, 6) * 0.3})`; ctx.fillRect(x, y, len, 3 + hash01(i, 7) * 4);
  }
}
// a heading that slams in: white type on a navy slanted band
function heading(ctx, u, a, str, x, y, align = 'left') {
  if (u < a) return;
  const k = E.outCubic(prog(u, a, a + 0.25)), f = F(TALL ? 64 : 66, 800);
  ctx.font = f; ctx.letterSpacing = '6px'; const tw = ctx.measureText(str).width; ctx.letterSpacing = '0px';
  const bw = tw + 90, bh = TALL ? 100 : 104, sl = 26, x0 = align === 'center' ? x - bw / 2 : x;
  ctx.save(); ctx.globalAlpha = prog(u, a, a + 0.1); ctx.translate((1 - k) * -120, 0);
  ctx.beginPath(); ctx.moveTo(x0 + sl, y); ctx.lineTo(x0 + bw + sl, y); ctx.lineTo(x0 + bw - sl, y + bh); ctx.lineTo(x0 - sl, y + bh); ctx.closePath(); ctx.fillStyle = NAVY; ctx.fill();
  M.text(ctx, str, x0 + bw / 2, y + bh * 0.7, f, '#FFFFFF', 'center', 6);
  ctx.restore();
}
const slamS = (u, a) => 1 + 0.35 * (1 - E.outCubic(prog(u, a, a + 0.2)));

// ---------------------------------------------------------------- 5.6-9.6: Pip zooms past, then MEET PIP
function shotMeet(ctx, u) {
  const a = T.meet;
  ctx.save(); shake(ctx, u, [a + 1], 16);
  skySpeed(ctx, u);
  const z = prog(u, a, a + 0.9);
  if (z > 0 && z < 1) { const q = E.inCubic(z); pipFly(ctx, lerp(W * 0.8, -W * 0.4, q), lerp(H * 0.45, H * 0.6, q), lerp(120, TALL ? 1500 : 1700, q), -0.15 * q); }
  const pk = K.pop(u, a + 0.8, SPRING.bouncy);
  if (pk > 0) pip(ctx, u < a + 1.5 ? 'rest' : 'hello', TALL ? W / 2 : W * 0.27, TALL ? H * 0.82 : H * 0.84, (TALL ? 500 : 460) * Math.min(1, pk), u);
  ctx.restore();
  if (u >= a + 1) {
    const cx = TALL ? W / 2 : W * 0.64, ty = TALL ? 470 : 380, s = 1 + 0.5 * (1 - E.outCubic(prog(u, a + 1, a + 1.25)));
    ctx.save(); ctx.globalAlpha = prog(u, a + 1, a + 1.08); ctx.translate(cx, ty); ctx.scale(s, s);
    M.text(ctx, 'MEET PIP', 0, 0, F(TALL ? 170 : 180, 800), NAVY, 'center', TALL ? 12 : 20); ctx.restore();
    const k1 = K.pop(u, a + 1.5, SPRING.gentle);
    if (k1 > 0) {   // a red slanted strip, like the poster's "new face" label
      const f = F(TALL ? 44 : 46, 800), str = 'The new face of the UK Airshow Guide'; ctx.font = f; const w = ctx.measureText(str).width + 70, h = 74, y = ty + 50;
      ctx.save(); ctx.globalAlpha = Math.min(1, k1); ctx.translate(0, (1 - k1) * 30);
      ctx.beginPath(); ctx.moveTo(cx - w / 2 + 18, y); ctx.lineTo(cx + w / 2 + 18, y); ctx.lineTo(cx + w / 2 - 18, y + h); ctx.lineTo(cx - w / 2 - 18, y + h); ctx.closePath(); ctx.fillStyle = PREPARE; ctx.fill();
      M.text(ctx, str, cx, y + 50, f, '#FFFFFF', 'center'); ctx.restore();
    }
    const k2 = K.pop(u, a + 2.1, SPRING.gentle);
    if (k2 > 0) {
      const f = F(TALL ? 46 : 44, 700), lines = K.wrap(ctx, 'The little propeller plane who helps families and first timers get the most out of a UK airshow.', f, TALL ? 900 : 860);
      ctx.save(); ctx.globalAlpha = Math.min(1, k2);
      lines.forEach((l, i) => M.text(ctx, l, cx, ty + 190 + i * (TALL ? 58 : 56) + (1 - k2) * 30, f, NAVY, 'center'));
      ctx.restore();
    }
  }
  flash(ctx, u, a + 1, 0.6, 0.25);
}

// ---------------------------------------------------------------- 9.6-14.2: who she's for
const WHO = [['01', 'Families with young children', 'She makes a long, loud day feel friendly.', PREPARE],
  ['02', 'First timers', 'She walks you through your first show.', INFORM],
  ['03', 'Regulars and enthusiasts', 'She stays in the corner, so the facts stay up front.', PLAN]];
function shotWho(ctx, u) {
  const a = T.who;
  ctx.save(); shake(ctx, u, [a + 0.8, a + 1.8, a + 2.8], 10);
  grad(ctx, [[0, '#3C86C9'], [0.65, '#BFE0F2'], [1, '#FCE3B8']]);
  K.cloud(ctx, W * 0.15 + u * 14, H * 0.2, 1.3, '#FFFFFF', 0.75); K.cloud(ctx, W * 0.8 - u * 10, H * 0.7, 1.1, '#FFFFFF', 0.6);
  const px = TALL ? W / 2 : W * 0.8, py = TALL ? 1480 : H * 0.84, pk = K.pop(u, a + 0.3, SPRING.bouncy);
  if (pk > 0) pip(ctx, 'hello', px, py, (TALL ? 300 : 420) * Math.min(1, pk), u);
  ctx.restore();
  heading(ctx, u, a + 0.2, "WHO SHE'S FOR", TALL ? 90 : 150, TALL ? 330 : BAR + 70);
  WHO.forEach(([n, title, sub, col], i) => {
    const b = a + 0.8 + i * 1.0; if (u < b) return;
    const x = TALL ? 70 : 150, w = TALL ? 940 : 1080, h = TALL ? 190 : 168, y = (TALL ? 470 : BAR + 210) + i * (h + (TALL ? 26 : 22));
    const k = E.outCubic(prog(u, b, b + 0.3)), s = slamS(u, b);
    ctx.save(); ctx.globalAlpha = prog(u, b, b + 0.1); ctx.translate(x + w / 2 + (1 - k) * 200, y + h / 2); ctx.scale(s, s); ctx.translate(-w / 2, -h / 2);
    ctx.save(); ctx.globalAlpha *= 0.18; ctx.fillStyle = '#000'; ctx.fillRect(8, 12, w, h); ctx.restore();
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = col; ctx.fillRect(0, 0, TALL ? 150 : 150, h);
    M.text(ctx, n, 75, h / 2 + 30, F(84, 800), '#FFFFFF', 'center');
    const tx = 185, f2 = F(TALL ? 34 : 36, 600), subL = K.wrap(ctx, sub, f2, w - tx - 30);
    M.text(ctx, title, tx, TALL ? 74 : 72, F(TALL ? 50 : 54, 800), NAVY);
    subL.forEach((l, j) => M.text(ctx, l, tx, (TALL ? 124 : 122) + j * 42, f2, '#2E3B4E'));
    ctx.restore();
  });
}

// ---------------------------------------------------------------- 14.2-19.6: how she helps (Plan / Inform / Prepare)
const HOW = [['P', 'Plan it with Pip', 'Picking your show, booking tickets and parking, and working out your day.', PLAN, 'map'],
  ['I', 'Pip explains', 'Short cartoons, each explaining one airshow thing in under a minute.', INFORM, 'point'],
  ['P', 'Pack it, Pip!', 'What to pack, protecting little ears, the weather and getting home.', PREPARE, 'cheer']];
function shotHow(ctx, u) {
  const a = T.how, hs = HOW.map((_, i) => a + 0.3 + i * 1.2);
  ctx.save(); shake(ctx, u, hs, 14);
  skySpeed(ctx, u, 0.5);
  const wi = clamp(hs.filter((h) => u >= h).length - 1, 0, 2);
  const pk = K.pop(u, a + 0.1, SPRING.bouncy);
  if (pk > 0 && !TALL) pip(ctx, u < hs[0] ? 'rest' : HOW[wi][4], W * 0.17, H * 0.82, 400 * Math.min(1, pk), u);
  if (pk > 0 && TALL) pip(ctx, u < hs[0] ? 'rest' : HOW[wi][4], W / 2, 1480, 250 * Math.min(1, pk), u);
  ctx.restore();
  heading(ctx, u, a + 0.05, 'HOW SHE HELPS', TALL ? 90 : 560, TALL ? 300 : BAR + 40);
  HOW.forEach(([L, title, sub, col], i) => {
    const b = hs[i]; if (u < b) return;
    const x = TALL ? 70 : 520, w = TALL ? 940 : 1280, h = TALL ? 230 : 190, y = (TALL ? 400 : BAR + 150) + i * (h + (TALL ? 20 : 16)), sl = TALL ? 0 : 40;
    const k = E.outCubic(prog(u, b, b + 0.3)), s = slamS(u, b);
    ctx.save(); ctx.globalAlpha = prog(u, b, b + 0.1); ctx.translate(x + w / 2 + (1 - k) * 260, y + h / 2); ctx.scale(s, s); ctx.translate(-w / 2, -h / 2);
    ctx.beginPath(); ctx.moveTo(sl, 0); ctx.lineTo(w + sl, 0); ctx.lineTo(w - sl, h); ctx.lineTo(-sl, h); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
    const tile = TALL ? 120 : 120, tx0 = TALL ? 30 : 40;
    ctx.fillStyle = '#FBF6EC'; ctx.fillRect(tx0, (h - tile) / 2 - (TALL ? 40 : 0), tile, tile);
    M.text(ctx, L, tx0 + tile / 2, (h - tile) / 2 - (TALL ? 40 : 0) + tile * 0.76, F(92, 800), col, 'center');
    const tx = tx0 + tile + 34, f2 = F(TALL ? 36 : 34, 700), subL = K.wrap(ctx, sub, f2, w - tx - 70);
    M.text(ctx, title, tx, TALL ? 82 : 74, F(TALL ? 64 : 60, 800), '#FFFFFF');
    subL.forEach((l, j) => M.text(ctx, l, TALL ? tx0 : tx, (TALL ? 150 + 44 * j : 122 + 42 * j) + (TALL ? 24 : 0), f2, '#FFFFFF'));
    ctx.restore();
  });
}

// ---------------------------------------------------------------- 19.6-24.2: where you'll see her
function icon(ctx, k, x, y, s, u) {   // simple straight-line icons, white on a coloured square
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = '#FFFFFF'; ctx.fillStyle = '#FFFFFF'; ctx.lineWidth = 6 * s; ctx.lineJoin = 'miter';
  const r = 26 * s;
  if (k === 0) { ctx.strokeRect(-r, -r * 0.75, 2 * r, 1.5 * r); ctx.beginPath(); ctx.moveTo(-r * 0.3, -r * 0.4); ctx.lineTo(r * 0.45, 0); ctx.lineTo(-r * 0.3, r * 0.4); ctx.closePath(); ctx.fill(); }
  if (k === 1) { ctx.beginPath(); ctx.moveTo(-r, -r * 0.8); ctx.lineTo(r, -r * 0.8); ctx.lineTo(r, r * 0.5); ctx.lineTo(-r * 0.2, r * 0.5); ctx.lineTo(-r * 0.7, r); ctx.lineTo(-r * 0.6, r * 0.5); ctx.lineTo(-r, r * 0.5); ctx.closePath(); ctx.stroke(); }
  if (k === 2) { ctx.strokeRect(-r, -r * 0.3, r * 0.85, r * 0.9); ctx.strokeRect(r * 0.15, -r * 0.3, r * 0.85, r * 0.9); ctx.beginPath(); ctx.moveTo(-r * 0.15, -r * 0.05); ctx.lineTo(r * 0.15, -r * 0.05); ctx.moveTo(-r * 0.7, -r * 0.3); ctx.lineTo(-r * 0.55, -r * 0.8); ctx.moveTo(r * 0.7, -r * 0.3); ctx.lineTo(r * 0.55, -r * 0.8); ctx.stroke(); }
  if (k === 3) { ctx.strokeRect(-r * 0.8, -r, 1.6 * r, 2 * r); ctx.beginPath(); for (let i = 0; i < 3; i++) { const yy = -r * 0.5 + i * r * 0.5; ctx.moveTo(-r * 0.5, yy); ctx.lineTo(-r * 0.35, yy + r * 0.15); ctx.lineTo(-r * 0.1, yy - r * 0.15); ctx.moveTo(r * 0.05, yy); ctx.lineTo(r * 0.55, yy); } ctx.stroke(); }
  if (k === 4) { ctx.rotate(u * 4); for (let i = 0; i < 4; i++) { ctx.rotate(TAU / 4); ctx.fillRect(-r * 0.14, -r, r * 0.28, r * 0.8); } ctx.fillRect(-r * 0.2, -r * 0.2, r * 0.4, r * 0.4); }
  ctx.restore();
}
const WHERE = [['Videos and trailers', 'Waving at the end of every show trailer.'], ['Social posts', 'In the Plan it with Pip and Pack it, Pip! posts.'],
  ["Kids' Corner", 'Spotter missions to print for the 2027 season.'], ['Printables and checklists', 'On packing checklists and colouring sheets.'],
  ['While a page loads', 'Keeping you company with the propeller turning.']];
const WCOL = [PREPARE, INFORM, PLAN, '#F08A4B', '#6E5AA8'];
function shotWhere(ctx, u) {
  const a = T.where;
  grad(ctx, [[0, '#13293C'], [1, '#1F4E8C']]);
  for (let i = 0; i < 26; i++) { const x = hash01(i, 11) * W, y = hash01(i, 12) * H; ctx.fillStyle = `rgba(255,255,255,${0.05 + 0.08 * hash01(i, 13)})`; ctx.fillRect(x - u * 20 * (1 + hash01(i, 14)), y, 300, 3); }
  const pk = K.pop(u, a + 0.2, SPRING.bouncy);
  if (pk > 0) pip(ctx, 'point', TALL ? W / 2 : W * 0.15, TALL ? 1490 : H * 0.8, (TALL ? 170 : 380) * Math.min(1, pk), u);
  heading(ctx, u, a + 0.1, "WHERE YOU'LL SEE HER", TALL ? 90 : 560, TALL ? 300 : BAR + 40);
  WHERE.forEach(([title, sub], i) => {
    const b = a + 0.7 + i * 0.6; if (u < b) return;
    const x = TALL ? 80 : 560, y = (TALL ? 520 : BAR + 165) + i * (TALL ? 150 : 112), sq = TALL ? 104 : 92;
    const k = E.outCubic(prog(u, b, b + 0.3));
    ctx.save(); ctx.globalAlpha = prog(u, b, b + 0.12); ctx.translate((1 - k) * 160, 0);
    ctx.fillStyle = WCOL[i]; ctx.fillRect(x, y, sq, sq); icon(ctx, i, x + sq / 2, y + sq / 2, TALL ? 1.1 : 1, u);
    M.text(ctx, title, x + sq + 30, y + (TALL ? 46 : 42), F(TALL ? 48 : 48, 800), '#FFFFFF');
    M.text(ctx, sub, x + sq + 30, y + (TALL ? 92 : 82), F(TALL ? 32 : 32, 600), '#CFE4EE');
    ctx.restore();
  });
  const nk = K.pop(u, a + 3.7, SPRING.gentle);
  if (nk > 0) {
    const f = F(TALL ? 34 : 32, 600), str = 'A note for parents: Pip never asks children to message, sign up or share.';
    const lines = K.wrap(ctx, str, f, TALL ? 920 : 1300);
    ctx.save(); ctx.globalAlpha = Math.min(1, nk);
    lines.forEach((l, i) => M.text(ctx, l, TALL ? 80 : 560, (TALL ? 1280 : H - BAR - 28) + i * 44, f, '#F6C453'));
    ctx.restore();
  }
}

// ---------------------------------------------------------------- the cut, plus letterbox bars
const SHOTS = [[0, shotOpening], [T.sun, shotSunset], [T.meet, shotMeet], [T.who, shotWho], [T.how, shotHow], [T.where, shotWhere], [T.hero, shotHero]];
const WHIP = 0.3;
M.film({
  fonts: K.FONTS,
  images: Object.assign({ logo: 'assets/logo.png' },
    Object.fromEntries(['rest', 'point', 'map', 'cheer', 'fly', 'hello0', 'hello1', 'hello2', 'hello3', 'hello4', 'hello5'].map((k) => ['pip_' + k, 'assets/pip/' + k + '.png']))),
  hits: HITS,
  samples: 6,
  draw(ctx, u, t, IMG) {
    IMGS = IMG;
    let i = 0; while (i + 1 < SHOTS.length && u >= SHOTS[i + 1][0]) i++;
    const [a, fn] = SHOTS[i];
    // whip pans between the info shots (a fast slide; the render's motion blur smears it)
    if (i >= 3 && i <= 6 && u < a + WHIP) {
      const p = E.inOutCubic(prog(u, a, a + WHIP));
      ctx.save(); ctx.translate(-p * W, 0); SHOTS[i - 1][1](ctx, a - 0.001); ctx.restore();
      ctx.save(); ctx.translate((1 - p) * W, 0); fn(ctx, u); ctx.restore();
    } else fn(ctx, u);
    if (u >= T.sun && u < T.sun + 0.5) { ctx.save(); ctx.globalAlpha = 1 - prog(u, T.sun, T.sun + 0.5); M.fill(ctx, '#05070D'); ctx.restore(); }
    if (u >= T.sun - 0.4 && u < T.sun) { ctx.save(); ctx.globalAlpha = prog(u, T.sun - 0.4, T.sun); M.fill(ctx, '#05070D'); ctx.restore(); }
    flash(ctx, u, T.meet, 0.9, 0.25);
    if (u >= T.sun && u < T.meet) vignette(ctx, 0.45); else if (u < END) vignette(ctx, 0.18);
    endCard(ctx, u, IMG);
    const b = BAR * (1 - E.inOutCubic(prog(u, END + 0.1, END + 0.9)));
    if (b > 0) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, b); ctx.fillRect(0, H - b, W, b); }
  },
});

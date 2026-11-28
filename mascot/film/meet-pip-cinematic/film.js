// Meet Pip: a 15-second cinematic trailer to show Pip off. Letterbox bars, a sunset, big slams, then the end card.
//   0-3    black: "THIS AIRSHOW SEASON"
//   3-7.5  sunset: Pip's silhouette flies across the sun. "Something new is flying in..."
//   7.5-11.5 blue sky at speed: Pip zooms past, then PLAN. / INFORM. / PREPARE. slam in, one a beat
//   11.5-15 hero: the Red Arrows climb behind, Pip rises up, "MEET PIP"
//   15-20  end card: three jets draw red, white and blue trails, the swoosh badge lands, navy web address (CLAUDE.md)
// 20 beats at 80 bpm = 15 s. Lays out natively for wide (16x9) and tall (9x16). Square edges only; Pip is the round thing.
import * as K from './shared/kit.js';
const { M, C, F } = K;
const { W, H, TAU, clamp, lerp, prog, E, SPRING, hash01, FORMAT } = M;
const TALL = FORMAT.portrait, BAR = TALL ? 170 : 130, END = 15;
const PLAN = '#23908C', INFORM = '#1F4E8C', PREPARE = '#D74949', NAVY = '#13293C';

const HITS = [
  [0.5, 'title', 'bell', { pitch: 'D5', gain: 0.08 }],
  [3, 'sunset', 'boom', { gain: 0.45 }], [3.9, 'Pip crosses the sun', 'whoosh', { len: 3.2, gain: 0.07 }],
  [6.4, 'build', 'riser', { len: 1.1, gain: 0.12 }],
  [7.5, 'zoom past', 'whoosh', { len: 1.1, gain: 0.14 }],
  [8.5, 'PLAN', 'boom', { gain: 0.6 }], [9.5, 'INFORM', 'boom', { gain: 0.6 }], [10.5, 'PREPARE', 'boom', { gain: 0.6 }],
  [11.5, 'Red Arrows', 'whoosh', { len: 2.6, gain: 0.12 }],
  [12.5, 'MEET PIP', 'braam', { gain: 0.6 }],
  [END, 'end card', 'whoosh', { len: 1, gain: 0.06 }], [END + 1.6, 'badge lands', 'bell', { pitch: 'A5', gain: 0.12 }], [END + 2.4, 'Pip waves', 'bell', { pitch: 'D6', gain: 0.1 }],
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

// ---------------------------------------------------------------- 0-3: black, a line of white type
function shotBlack(ctx, u) {
  M.fill(ctx, '#05070D');
  const a = fade(u, 0.4, 3, 0.8, 0.5);
  ctx.save(); ctx.globalAlpha = a; centerText(ctx, 'THIS AIRSHOW SEASON', H / 2 + 18, F(TALL ? 50 : 56, 700), '#F3EEE2', TALL ? 12 : 18); ctx.restore();
}

// ---------------------------------------------------------------- 3-7.5: sunset, Pip's silhouette crosses the sun
function shotSunset(ctx, u) {
  const k = prog(u, 3, 7.5), gy = H * (TALL ? 0.78 : 0.8);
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
  const p = prog(u, 3.6, 7.3), path = (q) => [lerp(-260, W + 260, q), sy - 40 - Math.sin(q * Math.PI) * (TALL ? 260 : 150) + q * 40];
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
  ctx.save(); ctx.globalAlpha = fade(u, 4.6, 7.4, 0.6, 0.4);
  centerText(ctx, 'Something new is flying in...', TALL ? 520 : BAR + 150, F(TALL ? 64 : 70, 700), '#FFF4E2');
  ctx.restore();
}

// ---------------------------------------------------------------- 7.5-11.5: speed, then Plan / Inform / Prepare
const WORDS = [['PLAN.', PLAN, 'map', 'Your perfect airshow day'], ['INFORM.', INFORM, 'point', 'Know before you go'], ['PREPARE.', PREPARE, 'cheer', 'Ready for take-off']];
function shotSpeed(ctx, u) {
  ctx.save(); shake(ctx, u, [8.5, 9.5, 10.5], 16);
  grad(ctx, [[0, '#2F7FC4'], [0.7, '#A9D8F2'], [1, '#E3F2F8']]);
  for (let i = 0; i < 3; i++) K.cloud(ctx, ((i * 900 + 400 - u * 900) % (W + 900) + W + 900) % (W + 900) - 450, H * (0.2 + 0.25 * i), 1.6, '#FFFFFF', 0.7);
  for (let i = 0; i < 34; i++) {   // speed streaks
    const len = 180 + hash01(i, 2) * 420, y = hash01(i, 3) * H, sp = 2200 + hash01(i, 4) * 2200;
    const x = (((hash01(i, 5) * (W + 900) - u * sp) % (W + 900)) + W + 900) % (W + 900) - 450;
    ctx.fillStyle = `rgba(255,255,255,${0.25 + hash01(i, 6) * 0.35})`; ctx.fillRect(x, y, len, 3 + hash01(i, 7) * 4);
  }
  // Pip zooms past the camera
  const z = prog(u, 7.5, 8.45);
  if (z > 0 && z < 1) { const q = E.inCubic(z); pipFly(ctx, lerp(W * 0.8, -W * 0.4, q), lerp(H * 0.45, H * 0.6, q), lerp(120, TALL ? 1500 : 1700, q), -0.15 * q); }
  // then hovers, changing pose with each word
  const pk = K.pop(u, 8.3, SPRING.bouncy);
  const wi = clamp(Math.floor(u - 8.5), 0, 2);
  if (pk > 0) {
    const pulse = 1 + 0.06 * Math.max(0, 1 - prog(u, 8.5 + wi, 8.85 + wi));
    const px = TALL ? W / 2 : W * 0.3, py = TALL ? H * 0.8 : H * 0.84, size = (TALL ? 520 : 470) * Math.min(1, pk) * pulse;
    pip(ctx, u < 8.5 ? 'rest' : WORDS[wi][2], px, py, size, u);
  }
  WORDS.forEach(([w, col, , sub], i) => {
    const a = 8.5 + i; if (u < a || u >= a + 1) return;
    const s = 1 + 0.6 * (1 - E.outCubic(prog(u, a, a + 0.22))), al = prog(u, a, a + 0.08);
    const bx = TALL ? W / 2 : W * 0.66, by = TALL ? H * 0.33 : H * 0.44, f = F(TALL ? 150 : 170, 800);
    ctx.font = f; ctx.letterSpacing = '6px'; const tw = ctx.measureText(w).width; ctx.letterSpacing = '0px';
    ctx.save(); ctx.globalAlpha = al; ctx.translate(bx, by); ctx.scale(s, s);
    const bw = tw + 120, bh = TALL ? 210 : 230, sl = 50;   // a slanted band, square corners
    ctx.beginPath(); ctx.moveTo(-bw / 2 + sl, -bh / 2); ctx.lineTo(bw / 2 + sl, -bh / 2); ctx.lineTo(bw / 2 - sl, bh / 2); ctx.lineTo(-bw / 2 - sl, bh / 2); ctx.closePath();
    ctx.fillStyle = col; ctx.fill();
    M.text(ctx, w, 0, bh * 0.25, f, '#FFFFFF', 'center', 6);
    M.text(ctx, sub, 0, bh / 2 + 80, F(TALL ? 54 : 58, 700), NAVY, 'center');
    ctx.restore();
  });
  ctx.restore();
  [8.5, 9.5, 10.5].forEach((t) => flash(ctx, u, t, 0.55, 0.2));
}

// ---------------------------------------------------------------- 11.5-15: the hero shot
function shotHero(ctx, u) {
  ctx.save(); shake(ctx, u, [12.5], 20);
  const k = prog(u, 11.5, 15); M.zoomAbout(ctx, 1.06 - 0.06 * E.outCubic(k), W / 2, H / 2);
  grad(ctx, [[0, '#3C86C9'], [0.6, '#BFE0F2'], [0.85, '#FCE3B8']]);
  K.cloud(ctx, W * 0.2 + u * 10, H * 0.22, 1.4, '#FFFFFF', 0.8); K.cloud(ctx, W * 0.85 - u * 8, H * 0.3, 1.1, '#FFFFFF', 0.7);
  // the Red Arrows climb through, trailing red, white and blue
  const jp = E.inOutSine(prog(u, 11.3, 13.7));
  ['#D7263D', '#FFFFFF', '#1D63B7'].forEach((col, j) => {
    if (jp <= 0 || jp >= 1) return;
    const x = lerp(-400, W + 500, jp) - j * 150, y = lerp(H * 0.62, H * 0.06, jp) + j * 70;
    K.redJet(ctx, x, y, TALL ? 0.8 : 1.0, -Math.atan2(H * 0.56, W + 900), col, TALL ? 1100 : 1400);
  });
  const gy = H * (TALL ? 0.86 : 0.88);
  ctx.fillStyle = '#7DB36F'; ctx.fillRect(-100, gy, W + 200, H);
  K.fence(ctx, gy + 6, -100, W + 100);
  // Pip rises into the shot
  const pk = K.pop(u, 11.7, SPRING.bouncy);
  const size = TALL ? 520 : 400, py = (TALL ? H * 0.74 : H * 0.8) + (1 - pk) * 700;
  pip(ctx, u < 12.5 ? 'rest' : 'cheer', W / 2, py, size, u);
  K.crowd(ctx, -80, W + 80, gy + 100, TALL ? 9 : 18, TALL ? 1.0 : 0.85, 9, 1, u * 6);
  ctx.restore();
  vignette(ctx, 0.25);
  // MEET PIP slams in
  if (u >= 12.5) {
    const s = 1 + 0.5 * (1 - E.outCubic(prog(u, 12.5, 12.75))), ty = TALL ? 560 : 330;
    ctx.save(); ctx.globalAlpha = prog(u, 12.5, 12.58); ctx.translate(W / 2, ty); ctx.scale(s, s);
    M.text(ctx, 'MEET PIP', 0, 0, F(TALL ? 170 : 190, 800), NAVY, 'center', TALL ? 14 : 24);
    ctx.restore();
    const sk = K.pop(u, 13.1, SPRING.gentle);
    if (sk > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, sk); M.text(ctx, 'See Pip? It must be airshow season.', W / 2, ty + (TALL ? 100 : 95) + (1 - sk) * 30, F(TALL ? 50 : 58, 700), NAVY, 'center'); ctx.restore(); }
  }
  flash(ctx, u, 12.5, 0.8, 0.3);
}

// ---------------------------------------------------------------- 15-20: the end card (swoosh badge, CLAUDE.md)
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
  const lk = K.pop(u, END + 1.6, SPRING.bouncy);
  if (lk > 0 && IMG.logo) { const lw = TALL ? 760 : 560, lh = lw * IMG.logo.height / IMG.logo.width; ctx.save(); ctx.translate(W / 2, TALL ? 580 : 380); ctx.scale(lk, lk); ctx.rotate((1 - lk) * 0.2); ctx.drawImage(IMG.logo, -lw / 2, -lh / 2, lw, lh); ctx.restore(); }
  const tk = K.pop(u, END + 2.3, SPRING.gentle), ty = TALL ? 960 : 700;
  if (tk > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, tk); centerText(ctx, 'Meet Pip', ty + (1 - tk) * 40, F(TALL ? 112 : 96, 800), C.ink); ctx.restore(); }
  const sk = K.pop(u, END + 2.8, SPRING.gentle);
  if (sk > 0) {
    const f = F(TALL ? 58 : 52, 800), parts = [['Plan. ', PLAN], ['Inform. ', INFORM], ['Prepare.', PREPARE]];
    ctx.font = f; let x0 = W / 2 - parts.reduce((s, [w]) => s + ctx.measureText(w).width, 0) / 2;
    ctx.save(); ctx.globalAlpha = Math.min(1, sk);
    parts.forEach(([w, c]) => { M.text(ctx, w, x0, ty + (TALL ? 95 : 82) + (1 - sk) * 30, f, c); ctx.font = f; x0 += ctx.measureText(w).width; });
    ctx.restore();
  }
  const pk = K.pop(u, END + 3.3, SPRING.bouncy);
  if (pk > 0) centerText(ctx, 'ukairshowguide.co.uk', ty + (TALL ? 200 : 172) + (1 - Math.min(1, pk)) * 30, F(TALL ? 60 : 56, 800), NAVY);   // navy, no box (Jack)
  const qk = K.pop(u, END + 2.4, SPRING.bouncy);
  if (qk > 0) {
    if (TALL) pip(ctx, 'hello', W / 2, 1460, 220 * Math.min(1, qk), u);
    else { pip(ctx, 'hello', W * 0.84, 960, 300 * Math.min(1, qk), u); }
  }
  ctx.restore();
}

// ---------------------------------------------------------------- the cut, plus letterbox bars
M.film({
  fonts: K.FONTS,
  images: Object.assign({ logo: 'assets/logo.png' },
    Object.fromEntries(['rest', 'point', 'map', 'cheer', 'fly', 'hello0', 'hello1', 'hello2', 'hello3', 'hello4', 'hello5'].map((k) => ['pip_' + k, 'assets/pip/' + k + '.png']))),
  hits: HITS,
  samples: 6,
  draw(ctx, u, t, IMG) {
    IMGS = IMG;
    if (u < 3) shotBlack(ctx, u);
    else if (u < 7.5) shotSunset(ctx, u);
    else if (u < 11.5) shotSpeed(ctx, u);
    else shotHero(ctx, u);
    if (u >= 3 && u < 3.5) { ctx.save(); ctx.globalAlpha = 1 - prog(u, 3, 3.5); M.fill(ctx, '#05070D'); ctx.restore(); }
    flash(ctx, u, 7.5, 0.9, 0.25); flash(ctx, u, 11.5, 0.6, 0.25);
    if (u < 7.5) vignette(ctx, 0.45);
    endCard(ctx, u, IMG);
    const b = BAR * (1 - E.inOutCubic(prog(u, END + 0.1, END + 0.9)));
    if (b > 0) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, b); ctx.fillRect(0, H - b, W, b); }
  },
});

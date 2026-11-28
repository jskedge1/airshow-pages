// Meet Pip: release trailer. "We've been working on something new... to help you plan your airshow day", then quick
// clips of Pip helping a family (Plan, Inform, Prepare), Pip herself, "Coming soon" and the swoosh badge end card.
// The scenes are the ones from ../meet-pip-family/film.js (copied here so each film folder stands on its own).
// Meet Pip: how Pip helps families. One family's airshow day, start to finish, with Pip (she) flying alongside:
// who she is, then picking a show, packing, getting there, the show itself and the happy trip home. Pip speaks in
// square speech bubbles. Look: the calm cartoon kit from "The Captain's Checklist" (videos/ on
// claude/quirky-fermi-uygguc). Square corners; the swoosh badge end card; navy web address, no box (CLAUDE.md).
// 132 beats at 80 bpm (99 s), 16x9. Pure function of time: window.seek(t) paints frame t.
import * as K from './shared/kit.js';
const { M, C, F } = K;
const { W, H, TAU, clamp, lerp, prog, E, springU, SPRING, hash01 } = M;

const GY = 560, FEET = 750;
const WALL = '#EFE6D6', FLOOR = '#E3D6C0';
const PLAN = '#23908C', INFORM = '#1F4E8C', PREPARE = '#D74949';
// scene starts, in beats
const T = { hello: 0, who: 12, pick: 28, pack: 48, road: 64, show: 80, home: 100, END: 118 };
const PAY = T.home, END = 64.6;   // the trailer's end card
const MUM = { adult: true, skin: '#E8B48C', hair: '#5A2E1F', hairStyle: 'bun', top: '#3F9B8F', bottom: '#2E3B4E', shoe: '#2B2B33' };
const mum = (ctx, x, y, s, o = {}) => K.person(ctx, x, y, s, { ...MUM, ...o });

const HITS = [
  [0.4, 'opening', 'bell', { pitch: 'D5', gain: 0.1 }], [1.8, 'something new', 'blip', { pitch: 'A5', gain: 0.08 }],
  [7.2, 'plan your day', 'bell', { pitch: 'G5', gain: 0.1 }], [9.6, 'mystery shadow', 'whoosh', { len: 2.2, from: 300, to: 900, gain: 0.07 }],
  [14, 'Plan', 'tok', { pitch: 'G4', gain: 0.22 }], [14.5, 'Plan label', 'pop', { pitch: 'D5', gain: 0.14 }],
  [22, 'Inform', 'tok', { pitch: 'A4', gain: 0.22 }], [22.5, 'Inform label', 'pop', { pitch: 'E5', gain: 0.14 }],
  [29.6, 'Prepare', 'tok', { pitch: 'B4', gain: 0.22 }], [30.1, 'Prepare label', 'pop', { pitch: 'F#5', gain: 0.14 }],
  [31.15, 'ear defenders on', 'pop', { pitch: 'D5', to: 'G4', gain: 0.16 }],
  [36.6, 'families', 'tok', { pitch: 'G4', gain: 0.22 }], [36.75, 'red arrows', 'whoosh', { len: 3.4, from: 200, to: 700, gain: 0.12 }],
  [42.6, 'meet Pip', 'bell', { pitch: 'D6', gain: 0.12 }], [42.8, 'Pip flies in', 'whoosh', { len: 2.4, from: 300, to: 900, gain: 0.08 }],
  [45.6, 'loop', 'blip', { pitch: 'D5', gain: 0.1 }], [49.1, 'lands', 'pop', { pitch: 'D5', to: 'G4', gain: 0.16 }],
  [55, 'coming soon', 'tok', { pitch: 'G4', gain: 0.22 }], [55.4, 'airshow season', 'bell', { pitch: 'G5', gain: 0.1 }],
  [END, 'end card', 'bell', { pitch: 'D6', gain: 0.12 }], [END + 2.4, 'Pip waves', 'pop', { pitch: 'D5', gain: 0.12 }],
];

// ---------------------------------------------------------------- helpers
const rr = (ctx, x, y, w, h, r, col) => K.rr(ctx, x, y, w, h, 0, col);   // house rule: square corners
const armMix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const popAt = (ctx, x, y, k, fn, rot = 0) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(k, k); fn(); ctx.restore(); };
const pillPop = (ctx, u, a, x, y, str, o = {}) => popAt(ctx, x, y, K.pop(u, a), () => K.pill(ctx, 0, 0, str, { align: 'center', size: 36, ...o }));
function room(ctx, wall = WALL, floorY = 800) { M.fill(ctx, wall); ctx.fillStyle = FLOOR; ctx.fillRect(0, floorY, W, H - floorY); ctx.fillStyle = 'rgba(0,0,0,0.05)'; ctx.fillRect(0, floorY, W, 10); }
function showground(ctx, u) { K.sky(ctx); K.clouds(ctx, u, 150, 5); K.horizon(ctx, GY); K.ground(ctx, GY); K.fence(ctx, GY + 54); }
function along(pts, p) {
  let total = 0; const seg = [];
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); total += d; }
  let left = total * clamp(p);
  for (let i = 1; i < pts.length; i++) {
    if (left <= seg[i - 1] || i === pts.length - 1) { const k = clamp(left / seg[i - 1]); return [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)]; }
    left -= seg[i - 1];
  }
  return pts[0];
}
const noCap = () => {};
const charlie = (ctx, x, y, s, o = {}) => K.kid(ctx, x, y, s, o);

// ---------------------------------------------------------------- Pip (the site's mascot, from mascot/mascot.js)
let IMGS = {};
// size = Pip's height from tail to wheels; (x, y) = where the wheels touch the ground
function pip(ctx, pose, x, y, size, u, o = {}) {
  let im = IMGS['pip_' + pose];
  if (pose === 'hello') im = IMGS['pip_hello' + (Math.floor(((u * 1.2) % 1) * 6) % 6)];
  if (pose === 'rest' && ((u + (o.seed || 0)) % 3.6) > 3.45) im = IMGS.pip_blink;
  if (!im) return;
  const s = size / 0.62, bob = o.still ? 0 : Math.sin(u * 1.6) * size * 0.015;
  ctx.save(); ctx.translate(x, y + bob);
  if (o.flip) ctx.scale(-1, 1);
  if (o.squash) ctx.scale(1 + o.squash, 1 - o.squash);
  ctx.drawImage(im, -s / 2, -s * 0.936, s, s);
  ctx.restore();
}
function pipFly(ctx, x, y, w, rot) { const im = IMGS.pip_fly; if (!im) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(im, -w / 2, -w / 2, w, w); ctx.restore(); }

// Pip's speech bubble: a square box with a straight tail. (x, y) = top left; (tx, ty) = the tip of the tail, by Pip.
function say(ctx, u, a, b, str, x, y, tx, ty, o = {}) {
  if (u < a || u > b) return;
  const k = K.pop(u, a, SPRING.bouncy), out = E.inCubic(prog(u, b - 0.35, b));
  const sc = Math.max(0.01, k * (1 - out));
  const size = o.size || 52, f = F(size, 700), w = o.w || 560, pad = 30;
  const lines = K.wrap(ctx, str, f, w - pad * 2);
  const h = pad * 2 + 30 + lines.length * size * 1.18;
  const cx = clamp(tx, x + 60, x + w - 60);
  ctx.save(); ctx.translate(tx, ty); ctx.scale(sc, sc); ctx.translate(-tx, -ty);
  ctx.save(); ctx.globalAlpha *= 0.14; rr(ctx, x + 6, y + 10, w, h, 0, '#000'); ctx.restore();
  ctx.beginPath(); ctx.moveTo(cx - 34, y + h - 2); ctx.lineTo(tx, ty); ctx.lineTo(cx + 34, y + h - 2); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill();
  rr(ctx, x, y, w, h, 0, C.white); rr(ctx, x, y, w, 10, 0, '#23908C');
  M.text(ctx, 'Pip', x + pad, y + pad + 22, F(30, 800), '#23908C');
  lines.forEach((l, i) => M.text(ctx, l, x + pad, y + pad + 30 + (i + 0.85) * size * 1.18, f, C.ink));
  ctx.restore();
}

// ---------------------------------------------------------------- 0-12: Pip flies in, loops the loop and lands
function sceneHello(ctx, u) {
  K.sky(ctx); K.clouds(ctx, u, 150, 5); K.horizon(ctx, GY); K.ground(ctx, GY); K.fence(ctx, GY + 54);
  K.crowd(ctx, 1250, 1900, GY + 120, 8, 0.85, 3, 1, u);
  const R = 170, cx = 620, cy = 330 - R;
  if (u < 3) { const q = E.outCubic(prog(u, -0.6, 3)); pipFly(ctx, lerp(-300, cx, q), 330 + Math.sin(u * 2) * 10, 300, 0); }
  else if (u < 5.2) { const th = TAU * E.inOutSine(prog(u, 3, 5.2)); pipFly(ctx, cx + R * Math.sin(th), cy + R * Math.cos(th), 300, -th); }
  else if (u < 6.5) { const q = E.inOutCubic(prog(u, 5.2, 6.5)); pipFly(ctx, lerp(cx, 900, q), lerp(330, FEET - 140, q), 300, q * 0.15); }
  else pip(ctx, 'hello', 900, FEET + 20, 360, u, { squash: Math.exp(-6 * (u - 6.5)) * Math.cos((u - 6.5) * 9) * 0.12 });
  // a little loop trail
  if (u > 3 && u < 7) { ctx.save(); ctx.globalAlpha = 0.6 * (1 - prog(u, 5.5, 7)); ctx.setLineDash([6, 18]); ctx.strokeStyle = C.white; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI / 2, Math.PI / 2 - TAU * clamp(prog(u, 3, 5.2)), true); ctx.stroke(); ctx.restore(); }
  say(ctx, u, 7, 9.4, "Hi! I'm Pip!", 1060, 200, 960, 470, { w: 520, size: 60 });
  say(ctx, u, 9.6, 12.3, "I'm a little plane with a big job.", 1060, 200, 960, 470, { w: 600, size: 56 });
  noCap(ctx, u, -0.6, 11.6, 'Meet Pip.', { w: 600, size: 80, x: 120 });
}

// ---------------------------------------------------------------- 12-28: who she is
function sceneWho(ctx, u) {
  const a = T.who;
  K.sky(ctx, '#BFDCEB', '#F3EEE2'); K.clouds(ctx, u, 160, 6);
  K.horizon(ctx, GY + 80); K.ground(ctx, GY + 80);
  pip(ctx, u < a + 9 ? 'point' : 'cheer', 420, FEET + 120, 460, u);
  // the three letters fly out of Pip and land on a board
  const bk = K.pop(u, a + 3.4, SPRING.gentle);
  popAt(ctx, 1390, 380, bk, () => { ctx.save(); ctx.globalAlpha *= 0.14; rr(ctx, -400 + 10, -230 + 14, 800, 470, 0, '#000'); ctx.restore(); rr(ctx, -400, -230, 800, 470, 0, C.white); });
  [['P', 'Plan', PLAN], ['I', 'Inform', INFORM], ['P', 'Prepare', PREPARE]].forEach(([L, word, col], i) => {
    const b = a + 4 + i * 0.8, q = E.outBack(prog(u, b, b + 0.9));
    if (u < b) return;
    const tx = 1140 + i * 250, ty = 330, x = lerp(420, tx, q), y = lerp(560, ty, q) - Math.sin(q * Math.PI) * 120;
    ctx.save(); ctx.translate(x, y); ctx.rotate((1 - q) * -0.6); rr(ctx, -100, -120, 200, 230, 0, col); M.text(ctx, L, 0, 60, F(190, 800), C.white, 'center'); ctx.restore();
    const wk = K.pop(u, b + 1.6, SPRING.gentle);
    if (wk > 0) M.text(ctx, word, tx, 540 + (1 - wk) * 30, F(54, 800), col, 'center');
  });
  say(ctx, u, a + 0.8, a + 7.6, "I'm the mascot of The Big Guide to UK Airshows.", 400, 40, 470, 400, { w: 520 });
  say(ctx, u, a + 7.9, a + 15.6, 'And my name stands for Plan, Inform, Prepare!', 400, 40, 470, 400, { w: 520 });
  noCap(ctx, u, a + 0.4, a + 15.4, 'Pip helps families get the most from an airshow day.', { w: 1150, x: 690, size: 56 });
}

// ---------------------------------------------------------------- 28-48: picking a show, on the sofa
function scenePick(ctx, u) {
  const a = T.pick;
  room(ctx);
  // a window and a wall of 2027 dates
  rr(ctx, 120, 120, 340, 260, 0, C.white); rr(ctx, 140, 140, 300, 220, 0, C.skyTop); K.cloud(ctx, 280, 270, 0.5); ctx.fillStyle = C.white; ctx.fillRect(284, 140, 12, 220);
  K.sofa(ctx, 560, 800, 1.05);
  mum(ctx, 300, 716, 1.12, { sit: 1, mood: u > a + 9.6 ? 'happy' : 'neutral', look: [1, -0.4], blinkU: u, armL: K.POSE.relaxed, armR: K.POSE.hug });
  K.dad(ctx, 780, 716, 1.12, { sit: 1, mood: u > a + 9.6 ? 'happy' : 'neutral', look: [1, -0.4], blinkU: u, blinkOff: 2, armL: K.POSE.relaxed, armR: K.POSE.relaxed });
  charlie(ctx, 540, 712, 1.25, { sit: 1, mood: u > a + 9.6 ? 'grin' : u > a + 2 ? 'wow' : 'happy', look: [1, -0.4], blinkU: u, armL: K.POSE.relaxed, armR: u > a + 10 ? [2.5 + Math.sin(u * 5) * 0.2, -0.25] : K.POSE.relaxed });
  // the tablet: lots of shows, then one circled for the family
  const tk = K.pop(u, a + 1, SPRING.gentle);
  K.tablet(ctx, 1200, 540 + (1 - tk) * 60, 0.95, -0.02, () => {
    ctx.fillStyle = C.paper; ctx.fillRect(-240, -150, 480, 300);
    M.text(ctx, 'Airshows 2027', -210, -104, F(36, 800), C.ink);
    for (let i = 0; i < 12; i++) { const x = -210 + (i % 4) * 110, y = -70 + Math.floor(i / 4) * 70; rr(ctx, x, y, 96, 54, 0, i === 6 ? '#FFE7A8' : '#E3E8ED'); rr(ctx, x + 10, y + 12, 60, 10, 0, '#B9C4CE'); rr(ctx, x + 10, y + 30, 40, 10, 0, '#CDD5DC'); }
    const rk = K.pop(u, a + 9, SPRING.bouncy); if (rk > 0) { ctx.save(); ctx.translate(-210 + 2 * 110 + 48, -70 + 70 + 27); ctx.scale(rk, rk); ctx.strokeStyle = C.red; ctx.lineWidth = 8; ctx.strokeRect(-60, -38, 120, 76); ctx.restore(); }
  });
  pillPop(ctx, u, a + 9.4, 1200, 760, 'Great for families', { bg: PLAN, size: 38 });
  // Pip flies in and perches on the end of the sofa
  const fl = prog(u, a + 0.6, a + 3);
  if (fl < 1) { const q = E.outCubic(fl); pipFly(ctx, lerp(2100, 1610, q), lerp(200, 620, q) - Math.sin(q * Math.PI) * 120, 260, (1 - q) * -0.3); }
  else pip(ctx, u < a + 9 ? 'map' : 'tip', 1610, 800, 240, u);
  say(ctx, u, a + 3.2, a + 8.8, 'So many shows! Which one is right for your family?', 1240, 60, 1580, 560, { w: 600 });
  say(ctx, u, a + 9, a + 19.6, "I'll help you plan: the right show, the tickets and your day.", 1240, 60, 1580, 560, { w: 600 });
  noCap(ctx, u, a + 0.4, a + 19.4, 'Plan: Pip helps you pick the right show.', { w: 1100, x: 120, size: 58 });
}

// ---------------------------------------------------------------- 48-64: packing the bag
const KIT = [
  ['Water', (c) => K.bottle(c, 0, 20, 0.86)],
  ['Snacks', (c) => K.snack(c, 0, 6, 1.0)],
  ['Sunglasses', (c) => K.sunglasses(c, 0, 0, 1.2)],
  ['Sun cream', (c) => { rr(c, -26, -60, 52, 110, 0, '#F38B2A'); rr(c, -16, -80, 32, 24, 0, C.ink); M.text(c, 'SPF', 0, 6, F(26, 800), C.white, 'center'); }],
];
function scenePack(ctx, u) {
  const a = T.pack;
  room(ctx, '#E4EDE6', 800);
  const PX = 1000;
  KIT.forEach(([label, draw], i) => {
    const b = a + 2.4 + i * 1.3, p = K.ease(u, b, b + 1, E.inOutCubic), x0 = 380 + i * 200, y0 = 260;
    const k = K.pop(u, a + 0.6 + i * 0.15, SPRING.gentle);
    if (p >= 1) { K.circ(ctx, x0, y0, 40 * K.pop(u, b + 1), C.tealSoft); K.tick(ctx, x0, y0, 1.0, prog(u, b + 1, b + 1.4), C.teal, 10); M.text(ctx, label, x0, y0 + 90, F(34, 700), C.teal, 'center'); return; }
    if (k <= 0) return;
    M.text(ctx, label, x0, y0 + 90, F(34, 700), C.ink, 'center');
    const x = lerp(x0, PX, p), y = lerp(y0, 560, p) - Math.sin(p * Math.PI) * 140;
    ctx.save(); ctx.translate(x, y); ctx.scale(lerp(1, 0.6, p) * Math.min(1, k), lerp(1, 0.6, p) * Math.min(1, k)); draw(ctx); ctx.restore();
  });
  let sq = 0; for (let i = 0; i < 4; i++) sq += M.bump(u, a + 3.4 + i * 1.3, 0.35);
  ctx.save(); ctx.translate(PX, 790); ctx.scale(1 + 0.04 * sq, 1 - 0.05 * sq); K.backpack(ctx, 0, 0, 1.3, C.red); ctx.restore();
  // Pip carries the ear defenders over and pops them onto Charlie
  const CX = 1420, s = 1.45, head = FEET - s * 207;
  const dp = K.ease(u, a + 7.2, a + 8.6, E.inOutCubic), on = u >= a + 8.6;
  const px = lerp(1720, CX + 40, dp), py = lerp(260, head - 110, dp) - Math.sin(dp * Math.PI) * 90;
  if (u < a + 7.2) pip(ctx, 'tip', 1720, FEET, 220, u);
  else if (!on) { pipFly(ctx, px, py, 220, -0.1); K.defendersIcon(ctx, px - 10, py + 70, 0.8); }
  else pip(ctx, 'cheer', 1720, FEET, 220, u);
  charlie(ctx, CX, FEET, s, { mood: on ? 'grin' : 'happy', defenders: on ? K.DEF : null, blinkU: u, look: on ? [0, -0.2] : [1, -0.6], armL: K.POSE.relaxed, armR: on ? [2.5 + Math.sin(u * 5) * 0.2, -0.25] : K.POSE.relaxed, bob: on ? -10 * M.bump(u, a + 8.8, 0.3) : 0 });
  say(ctx, u, a + 1.2, a + 7, "Let's get ready: water, snacks, sun cream...", 1300, 90, 1700, 480, { w: 560 });
  say(ctx, u, a + 7.4, a + 15.6, '...and ear defenders, because little ears need looking after!', 1300, 90, 1700, 480, { w: 560 });
  noCap(ctx, u, a + 0.4, a + 15.4, 'Prepare: Pip helps you pack.', { w: 900, x: 120, size: 58 });
}

// ---------------------------------------------------------------- 64-80: on the road, Pip flying alongside
function sceneRoad(ctx, u) {
  const a = T.road, L = u - a;
  K.sky(ctx); K.clouds(ctx, u * 4, 150, 30);
  // hills and trees scroll past (straight-sided trees)
  ctx.fillStyle = '#B9D6B0'; ctx.fillRect(0, 520, W, 120);
  for (let i = 0; i < 14; i++) { const x = ((i * 190 - L * 260) % 2660 + 2660) % 2660 - 300, h = 120 + hash01(i, 3) * 80; ctx.beginPath(); ctx.moveTo(x, 640); ctx.lineTo(x + 50, 640 - h); ctx.lineTo(x + 100, 640); ctx.closePath(); ctx.fillStyle = '#7FB07A'; ctx.fill(); rr(ctx, x + 44, 640, 12, 24, 0, C.wood); }
  ctx.fillStyle = '#8D9CA8'; ctx.fillRect(0, 660, W, 150); ctx.fillStyle = C.grass; ctx.fillRect(0, 810, W, H - 810);
  for (let x = -((L * 900) % 240); x < W; x += 240) rr(ctx, x, 728, 120, 12, 0, C.white);
  // the brown airshow sign rushes past
  const sx = 2200 - (L - 6) * 700;
  if (sx > -400 && sx < 2300) { rr(ctx, sx - 6, 360, 12, 300, 0, C.greyDark); rr(ctx, sx - 210, 250, 420, 130, 0, '#7A4A2A'); ctx.strokeStyle = C.white; ctx.lineWidth = 5; ctx.strokeRect(sx - 200, 260, 400, 110); M.text(ctx, 'Airshow  →', sx, 336, F(56, 800), C.white, 'center'); }
  // the family car, bobbing along
  const cx = 700, cy = 770 + Math.sin(L * 9) * 3;
  K.car(ctx, cx, cy, 1.25, C.blue);
  for (const [hx, col] of [[-75, MUM.hair], [55, KID_HAIR]]) { K.circ(ctx, cx + hx * 1.25, cy - 155, 30, '#EDBE96'); K.circ(ctx, cx + hx * 1.25, cy - 172, 26, col); }
  // Pip flies alongside, waving through the window
  pipFly(ctx, cx + 420 + Math.sin(L * 1.3) * 40, 420 + Math.sin(L * 2.2) * 30, 280, Math.sin(L * 2.2) * 0.12);
  say(ctx, u, a + 1, a + 8.2, 'Car, train or shuttle bus? I know the best ways in.', 1180, 90, 1160, 330, { w: 600 });
  say(ctx, u, a + 8.6, a + 15.6, 'Follow the airshow signs. Nearly there!', 1180, 90, 1160, 330, { w: 600 });
  noCap(ctx, u, a + 0.4, a + 15.4, 'Inform: Pip helps you get there.', { w: 900, x: 120, y: H - 20, size: 58 });
}
const KID_HAIR = '#7A4F2E';

// ---------------------------------------------------------------- 80-100: at the airshow
function sceneShow(ctx, u) {
  const a = T.show, L = u - a;
  K.sky(ctx); K.clouds(ctx, u, 150, 5); K.horizon(ctx, GY); K.ground(ctx, GY); K.fence(ctx, GY + 54);
  K.crowd(ctx, 20, 520, GY + 120, 7, 0.85, 5, 1, u);
  K.crowd(ctx, 1500, 1900, GY + 120, 5, 0.85, 7, 1, u);
  // the Red Arrows pass with red, white and blue smoke
  const jp = prog(u, a + 5.4, a + 10.4);
  if (jp > 0 && jp < 1) {
    const cols = ['#D7263D', '#FFFFFF', '#1D63B7'];
    [0, 1, 2].forEach((k) => { const x = lerp(-600, 2500, jp) - k * 170, y = 190 + k * 60; K.redJet(ctx, x, y, 1.1, -0.03, cols[k], 700); });
  }
  const look = jp > 0 && jp < 1 ? [clamp((lerp(-500, 2400, jp) - 1000) / 700, -1, 1), -1] : [0.6, -0.3];
  const cheer = u > a + 11.6;
  mum(ctx, 800, FEET + 40, 1.15, { mood: cheer ? 'happy' : 'wow', blinkU: u, look, armL: K.POSE.relaxed, armR: cheer ? K.POSE.wave : K.POSE.relaxed });
  K.dad(ctx, 1250, FEET + 40, 1.15, { mood: cheer ? 'happy' : 'wow', blinkU: u, blinkOff: 2, look, armL: K.POSE.relaxed, armR: K.POSE.relaxed });
  charlie(ctx, 1030, FEET + 50 + (cheer ? Math.abs(Math.sin(u * TAU * 1.5)) * -14 : 0), 1.4, { mood: cheer ? 'grin' : 'wow', defenders: K.DEF, blinkU: u, look, armL: cheer ? K.POSE.up : K.POSE.relaxed, armR: cheer ? K.POSE.up : [2.5, -0.25] });
  pip(ctx, jp > 0 && jp < 1 ? 'loud' : cheer ? 'cheer' : 'point', 1640, FEET + 30, 280, u);
  say(ctx, u, a + 1, a + 5.2, "Here's a good spot. Ear defenders on!", 1280, 90, 1640, 460, { w: 560 });
  say(ctx, u, a + 5.4, a + 11.2, 'Look! The Red Arrows!', 1280, 90, 1640, 460, { w: 560, size: 60 });
  say(ctx, u, a + 11.6, a + 19.6, "I'll be with you all day, from the gates to the grand finale.", 1280, 90, 1640, 460, { w: 560 });
  noCap(ctx, u, a + 0.4, a + 19.4, 'Pip keeps your family company all day.', { w: 1050, x: 120, size: 58 });
}

// ---------------------------------------------------------------- 100-118: a happy trip home, and the payoff
function sceneHome(ctx, u) {
  const a = T.home, L = u - a;
  K.sky(ctx, '#F2A97E', '#FBE3C4'); K.circ(ctx, 1480, 470, 120, '#FFD98A');
  K.horizon(ctx, GY, '#C9A9A0'); K.ground(ctx, GY, '#9CC19A', '#86AF86'); K.fence(ctx, GY + 54);
  // the family walks off happy, Charlie between Mum and Dad
  const wx = 700 - L * 18, wb = Math.sin(L * 6);
  mum(ctx, wx - 220, FEET, 1.15, { mood: 'happy', blinkU: u, look: [0.4, 0], armL: K.POSE.relaxed, armR: K.POSE.hold, walk: true, bob: Math.abs(wb) * -6 });
  charlie(ctx, wx, FEET, 1.35, { mood: 'grin', blinkU: u, look: [1, -0.2], armL: K.POSE.hold, armR: u > a + 8 ? [2.5 + Math.sin(u * 5) * 0.2, -0.25] : K.POSE.hold, bob: Math.abs(wb) * -6 });
  K.dad(ctx, wx + 220, FEET, 1.15, { mood: 'happy', blinkU: u, blinkOff: 2, look: [-0.4, 0], armL: K.POSE.hold, armR: K.POSE.relaxed, bob: Math.abs(wb) * -6 });
  pip(ctx, 'hello', 1500, FEET + 20, 300, u);
  say(ctx, u, a + 1, a + 8, 'What a day! See you at the next airshow.', 1150, 90, 1490, 470, { w: 600 });
  say(ctx, u, a + 8.4, a + 17.6, 'See Pip? It must be airshow season!', 1150, 90, 1490, 470, { w: 600, size: 58 });
  noCap(ctx, u, a + 0.4, a + 17.4, 'Plan. Inform. Prepare. Have a brilliant airshow day.', { w: 1100, x: 120, size: 56 });
}

// ---------------------------------------------------------------- end card: the swoosh badge logo (the video end logo)
function endCard(ctx, u, IMG) {
  const p = E.inOutCubic(prog(u, END - 0.9, END));
  if (p <= 0) return;
  // a slanted straight edge sweeps the card in (no circles: square edges only)
  ctx.save(); const sl = 300, x = p * (W + sl); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(x, 0); ctx.lineTo(x - sl, H); ctx.lineTo(0, H); ctx.closePath(); ctx.clip();
  M.fill(ctx, C.paper);
  // three jets draw red, white and blue trails, as on the TikTok videos, then the badge lands
  const cols = ['#E8202A', '#FFFFFF', '#1D4FB7'];
  const path = (q, k) => [lerp(-200, W + 300, q), 120 + k * 26 - Math.sin(q * Math.PI) * 70];
  cols.forEach((col, k) => {
    const q = E.inOutSine(prog(u, END - 0.4 + k * 0.1, END + 2.6 + k * 0.1));
    if (q <= 0) return;
    ctx.beginPath(); for (let s = 0; s <= 60; s++) { const pp = path((s / 60) * q, k); s ? ctx.lineTo(pp[0], pp[1]) : ctx.moveTo(pp[0], pp[1]); }
    ctx.lineCap = 'round'; if (k === 1) { ctx.strokeStyle = '#C9D6E0'; ctx.lineWidth = 24; ctx.stroke(); } ctx.strokeStyle = col; ctx.lineWidth = 18; ctx.stroke();
    if (q < 1) { const pp = path(q, k), p2 = path(Math.min(1, q + 0.01), k); K.redJet(ctx, pp[0] + 60, pp[1], 0.5, Math.atan2(p2[1] - pp[1], p2[0] - pp[0])); }
  });
  const lk = K.pop(u, END + 1.6, SPRING.bouncy);
  if (lk > 0 && IMG.logo) { const lw = 600, lh = lw * IMG.logo.height / IMG.logo.width; ctx.save(); ctx.translate(450, 380); ctx.scale(lk, lk); ctx.rotate((1 - lk) * 0.2); ctx.drawImage(IMG.logo, -lw / 2, -lh / 2, lw, lh); ctx.restore(); }
  const tk = K.pop(u, END + 2.4, SPRING.gentle);
  if (tk > 0) M.text(ctx, 'Meet Pip', 150 - (1 - tk) * 80, 720, F(104, 800), C.ink);
  const ok = K.pop(u, END + 4.2, SPRING.gentle);
  if (ok > 0) M.text(ctx, 'Coming soon', 154 - (1 - ok) * 80, 990, F(50, 800), '#D74949');
  const sk = K.pop(u, END + 3, SPRING.gentle);
  if (sk > 0) { ctx.font = F(56, 800); let x = 154 - (1 - sk) * 80; [['Plan. ', '#23908C'], ['Inform. ', '#1F4E8C'], ['Prepare.', '#D74949']].forEach(([w, c]) => { M.text(ctx, w, x, 800, F(56, 800), c); x += ctx.measureText(w).width; }); }
  const pk = K.pop(u, END + 3.6, SPRING.bouncy);
  if (pk > 0) M.text(ctx, 'ukairshowguide.co.uk', 154 - (1 - pk) * 80, 900, F(60, 800), '#13293C');   // the web address: navy, no box (Jack)
  const ck = K.pop(u, END + 1.0, SPRING.gentle), wv = Math.sin(u * TAU * 0.75) * 0.25;
  K.dad(ctx, 1730, 980 + (1 - ck) * 500, 1.5, { mood: 'happy', blinkU: u, armL: K.POSE.relaxed, armR: K.POSE.relaxed });
  mum(ctx, 1480, 980 + (1 - ck) * 500, 1.5, { mood: 'happy', blinkU: u, blinkOff: 1, armL: K.POSE.relaxed, armR: K.POSE.relaxed });
  charlie(ctx, 1230, 990 + (1 - ck) * 500, 1.75, { mood: 'happy', blinkU: u, blinkOff: 2, armR: [2.5 + wv, -0.25], armL: K.POSE.relaxed });
  const pq = K.pop(u, END + 2.4, SPRING.bouncy);
  if (pq > 0) pip(ctx, 'hello', 960, 990, 280 * Math.min(1, pq), u);
  ctx.restore();
}

// ---------------------------------------------------------------- the trailer: a teaser opening, then quick clips
// from "Meet Pip: how Pip helps families" (../meet-pip-family), then Pip herself, "coming soon" and the end card.
// Each clip plays a stretch of the family film: [trailer start, trailer end, scene, source start] in beats.
const CLIPS = [
  [14, 22, scenePick, T.pick + 8.85],
  [22, 29.6, sceneRoad, T.road + 0.8],
  [29.6, 36.6, scenePack, T.pack + 7.05],
  [36.6, 42.6, sceneShow, T.show + 5.25],
  [42.6, 55, sceneHello, 0],
  [55, END, sceneHome, T.home + 8],
];
// the big Plan / Inform / Prepare labels: a coloured block with a plain line under it (square corners)
function tag(ctx, u, a, b, word, col, sub, y) {
  if (u < a || u > b) return;
  const k = K.pop(u, a, SPRING.gentle), out = E.inCubic(prog(u, b - 0.4, b));
  const x = 90 - (1 - k) * 900 - out * 1100;
  ctx.font = F(120, 800); const ww = ctx.measureText(word).width + 80;
  ctx.font = F(48, 700); const sw = ctx.measureText(sub).width + 72;
  ctx.save(); ctx.globalAlpha *= 0.16; rr(ctx, x + 8, y + 12, ww, 150, 0, '#000'); rr(ctx, x + 8, y + 162, sw, 86, 0, '#000'); ctx.restore();
  rr(ctx, x, y + 150, sw, 86, 0, C.paper); M.text(ctx, sub, x + 36, y + 208, F(48, 700), C.ink);
  rr(ctx, x, y, ww, 150, 0, col); M.text(ctx, word, x + 40, y + 120, F(120, 800), C.white);
}
// the opening: words pop in one by one over a calm sky
function words(ctx, u, a, b, str, y, size, col) {
  if (u < a - 0.1 || u > b) return;
  const ws = str.split(' '), f = F(size, 800), out = E.inCubic(prog(u, b - 0.5, b));
  ctx.font = f; const sp = ctx.measureText(' ').width, tot = ws.reduce((s, w) => s + ctx.measureText(w).width, 0) + sp * (ws.length - 1);
  let x = (W - tot) / 2;
  ws.forEach((w, i) => {
    const k = K.pop(u, a + i * 0.32, SPRING.gentle), wd = ctx.measureText(w).width;
    if (k > 0) { ctx.save(); ctx.globalAlpha *= Math.min(1, k) * (1 - out); M.text(ctx, w, x, y + (1 - k) * 40 - out * 30, f, col); ctx.restore(); }
    x += wd + sp;
  });
}
function opening(ctx, u) {
  K.sky(ctx, '#D9EAF2', '#F7F1E6'); K.clouds(ctx, u, 150, 9);
  words(ctx, u, 0.4, 7, "We've been working on", 470, 104, C.ink);
  words(ctx, u, 1.8, 7, 'something new...', 610, 104, '#D74949');
  words(ctx, u, 7.2, 14, '...to help you plan', 470, 104, C.ink);
  words(ctx, u, 8.4, 14, 'your airshow day.', 610, 104, '#23908C');
  // a mystery shadow zips across the sky: Pip, not yet seen
  const sp = prog(u, 9.6, 12.4);
  if (sp > 0 && sp < 1) { const im = IMGS.pip_fly; if (im) { ctx.save(); ctx.globalAlpha *= 0.22; ctx.filter = 'brightness(0)'; const x = lerp(-300, W + 300, E.inOutSine(sp)), y = 200 + Math.sin(sp * Math.PI * 2) * 40; ctx.translate(x, y); ctx.rotate(Math.sin(sp * Math.PI * 2) * 0.15); ctx.drawImage(im, -130, -130, 260, 260); ctx.restore(); } }
}
function trailerOverlays(ctx, u) {
  tag(ctx, u, 14.5, 21.8, 'Plan.', PLAN, 'Find the right show for your family.', 90);
  tag(ctx, u, 22.5, 29.4, 'Inform.', INFORM, 'Know how to get there.', 90);
  tag(ctx, u, 30.1, 36.4, 'Prepare.', PREPARE, 'Pack the right things, like ear defenders.', H - 330);
  tag(ctx, u, 37.1, 42.4, 'For families.', C.ink, 'A brilliant day out, start to finish.', H - 330);
  K.caption(ctx, u, 43.4, 54.8, 'Meet Pip.', { w: 600, size: 80, x: 120 });
  K.caption(ctx, u, 55.4, END - 0.2, 'Coming soon.', { w: 640, size: 80, x: 120 });
}
const FLASH = [14, 22, 29.6, 36.6, 42.6, 55];
M.film({
  fonts: K.FONTS,
  images: Object.assign({ logo: 'assets/logo.png' },
    Object.fromEntries(['rest', 'blink', 'point', 'tip', 'map', 'sun', 'loud', 'cheer', 'fly', 'photo', 'hello0', 'hello1', 'hello2', 'hello3', 'hello4', 'hello5'].map((k) => ['pip_' + k, 'assets/pip/' + k + '.png']))),
  hits: HITS,
  samples: 6,
  draw(ctx, u, t, IMG) {
    IMGS = IMG;
    const c = CLIPS.find(([a, b]) => u >= a && u < b);
    if (c) c[2](ctx, c[3] + (u - c[0])); else if (u < CLIPS[0][0]) opening(ctx, u); else sceneHome(ctx, CLIPS[5][3] + (u - CLIPS[5][0]));
    trailerOverlays(ctx, u);
    // a quick white flash on each cut
    for (const f of FLASH) { const k = 1 - prog(u, f, f + 0.35); if (u >= f && k > 0) { ctx.save(); ctx.globalAlpha = 0.55 * k; M.fill(ctx, C.white); ctx.restore(); } }
    endCard(ctx, u, IMG);
  },
});

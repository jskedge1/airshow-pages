/* Scene pieces for the "Pip: Look Up" campaign (poster, flyer and video share them).
   Every function returns an SVG string drawn in a W x H box, so the same scene works at any size,
   and the video can redraw it for each frame (pass t in seconds where a piece can move).
     UKAGScene.defs(id)                    gradients and the film grain filter (put once, inside <defs>)
     UKAGScene.sky(W, H, id)               golden hour sky
     UKAGScene.sun(W, H, sx, sy, t)        low sun with glow, rays and lens flare ghosts towards the centre
     UKAGScene.cloud(cx, cy, s, id, far)   one puffy cloud, lit warm from above
     UKAGScene.crowd(W, H, y, scale, seed, row)   crowd in silhouette looking up, row 0 at the back
     UKAGScene.grain(W, H, id)             film grain over everything */
(function (root) {
  function rng(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function f(n) { return Math.round(n * 10) / 10; }

  function defs(id) {
    return '' +
      '<linearGradient id="' + id + 'sky" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#0B2147"/><stop offset=".28" stop-color="#1F4E8C"/><stop offset=".55" stop-color="#5C8FC6"/>' +
        '<stop offset=".74" stop-color="#E9B572"/><stop offset=".86" stop-color="#F6CF8E"/><stop offset="1" stop-color="#FBE6B8"/></linearGradient>' +
      '<linearGradient id="' + id + 'cl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF8EC"/><stop offset=".55" stop-color="#F7DFC0"/><stop offset="1" stop-color="#9FB3D1"/></linearGradient>' +
      '<linearGradient id="' + id + 'clf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F9E6CC" stop-opacity=".9"/><stop offset="1" stop-color="#8EA6C9" stop-opacity=".75"/></linearGradient>' +
      '<radialGradient id="' + id + 'sun"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".12" stop-color="#FFF4D2"/><stop offset=".35" stop-color="#FFC23A" stop-opacity=".55"/><stop offset="1" stop-color="#FFC23A" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + id + 'ghost"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0"/><stop offset=".75" stop-color="#FFFFFF" stop-opacity=".08"/><stop offset=".95" stop-color="#FFE7A8" stop-opacity=".35"/><stop offset="1" stop-color="#FFE7A8" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + id + 'vig" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#0B2147" stop-opacity="0"/><stop offset="1" stop-color="#0B2147" stop-opacity=".55"/></radialGradient>' +
      '<linearGradient id="' + id + 'ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#10202F" stop-opacity="0"/><stop offset=".35" stop-color="#10202F" stop-opacity=".85"/><stop offset="1" stop-color="#0A1626"/></linearGradient>' +
      '<filter id="' + id + 'grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7" stitchTiles="stitch"/>' +
        '<feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 1.6 -.55"/></filter>' +
      '<filter id="' + id + 'soft"><feGaussianBlur stdDeviation="6"/></filter>' +
      '<filter id="' + id + 'glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18"/></filter>';
  }

  function sky(W, H, id) {
    return '<rect width="' + W + '" height="' + H + '" fill="url(#' + id + 'sky)"/>';
  }

  function sun(W, H, sx, sy, t, id) {
    t = t || 0;
    var r = Math.max(W, H), s = '', i;
    // soft rays, turning very slowly
    s += '<g opacity=".22" transform="rotate(' + f(t * 2) + ' ' + f(sx) + ' ' + f(sy) + ')">';
    for (i = 0; i < 14; i++) {
      var a = i / 14 * Math.PI * 2, b = a + 0.07;
      s += '<path d="M' + f(sx) + ' ' + f(sy) + 'L' + f(sx + Math.cos(a) * r) + ' ' + f(sy + Math.sin(a) * r) + 'L' + f(sx + Math.cos(b) * r) + ' ' + f(sy + Math.sin(b) * r) + 'Z" fill="#FFF4D2"/>';
    }
    s += '</g>';
    s += '<circle cx="' + f(sx) + '" cy="' + f(sy) + '" r="' + f(W * 0.42) + '" fill="url(#' + id + 'sun)"/>';
    s += '<circle cx="' + f(sx) + '" cy="' + f(sy) + '" r="' + f(W * 0.035) + '" fill="#FFFDF4"/>';
    // lens flare ghosts on the line from the sun through the middle of the frame
    var cx = W / 2, cy = H * 0.5, ghosts = [[0.35, 0.05, '#FFFFFF', .25], [0.62, 0.025, '#32B4AF', .35], [0.85, 0.09, '#FFE7A8', 1], [1.25, 0.04, '#D74949', .3], [1.5, 0.14, '#FFE7A8', 1]];
    ghosts.forEach(function (g) {
      var gx = sx + (cx - sx) * g[0] * 2, gy = sy + (cy - sy) * g[0] * 2, gr = W * g[1];
      s += g[3] === 1 ? '<circle cx="' + f(gx) + '" cy="' + f(gy) + '" r="' + f(gr) + '" fill="url(#' + id + 'ghost)"/>'
        : '<circle cx="' + f(gx) + '" cy="' + f(gy) + '" r="' + f(gr) + '" fill="' + g[2] + '" fill-opacity="' + g[3] * 0.4 + '"/>';
    });
    // a streak across the sun
    s += '<ellipse cx="' + f(sx) + '" cy="' + f(sy) + '" rx="' + f(W * 0.38) + '" ry="' + f(W * 0.004) + '" fill="#FFF8E0" fill-opacity=".7"/>';
    return s;
  }

  function cloud(cx, cy, s, id, far) {
    var R = rng(Math.round(cx * 7 + cy * 13)), out = '', i, n = 7;
    var fill = far ? 'url(#' + id + 'clf)' : 'url(#' + id + 'cl)';
    out += '<g' + (far ? ' filter="url(#' + id + 'soft)"' : '') + '>';
    // flat underside, rounded puffs on top
    out += '<rect x="' + f(cx - s * 1.1) + '" y="' + f(cy - s * 0.1) + '" width="' + f(s * 2.2) + '" height="' + f(s * 0.36) + '" rx="' + f(s * 0.18) + '" fill="' + fill + '"/>';
    for (i = 0; i < n; i++) {
      var u = i / (n - 1), px = cx - s * 0.9 + u * s * 1.8, rr = s * (0.25 + 0.32 * Math.sin(Math.PI * u) + R() * 0.12);
      out += '<circle cx="' + f(px) + '" cy="' + f(cy + s * 0.12 - rr * 0.8) + '" r="' + f(rr) + '" fill="' + fill + '"/>';
    }
    return out + '</g>';
  }

  // one person seen from behind, looking up. kind: 0 plain, 1 arm up pointing, 2 child on shoulders, 3 phone or camera up, 4 cap
  function person(x, base, h, kind, col) {
    var hr = h * 0.13, sh = h * 0.27, hy = base - h + hr, s = '';
    var bw = sh * 1.05;
    s += '<path d="M' + f(x - bw) + ' ' + f(base + 2) + 'C' + f(x - bw) + ' ' + f(hy + hr * 2.2) + ' ' + f(x - bw * 0.6) + ' ' + f(hy + hr * 1.3) + ' ' + f(x) + ' ' + f(hy + hr * 1.3) +
      'C' + f(x + bw * 0.6) + ' ' + f(hy + hr * 1.3) + ' ' + f(x + bw) + ' ' + f(hy + hr * 2.2) + ' ' + f(x + bw) + ' ' + f(base + 2) + 'Z" fill="' + col + '"/>';
    s += '<circle cx="' + f(x) + '" cy="' + f(hy) + '" r="' + f(hr) + '" fill="' + col + '"/>';
    if (kind === 4) s += '<path d="M' + f(x - hr * 1.05) + ' ' + f(hy - hr * 0.1) + 'a' + f(hr * 1.05) + ' ' + f(hr * 1.05) + ' 0 0 1 ' + f(hr * 2.1) + ' 0l' + f(hr * 0.7) + ' ' + f(hr * 0.2) + 'z" fill="' + col + '"/>';
    if (kind === 1) s += '<path d="M' + f(x + bw * 0.7) + ' ' + f(hy + hr * 1.9) + 'L' + f(x + bw * 1.3) + ' ' + f(hy - h * 0.32) + '" stroke="' + col + '" stroke-width="' + f(hr * 1.1) + '" stroke-linecap="round"/>' +
      '<circle cx="' + f(x + bw * 1.3) + '" cy="' + f(hy - h * 0.32) + '" r="' + f(hr * 0.62) + '" fill="' + col + '"/>';
    if (kind === 3) s += '<path d="M' + f(x - bw * 0.6) + ' ' + f(hy + hr * 1.8) + 'L' + f(x - hr * 0.4) + ' ' + f(hy - hr * 1.6) + 'M' + f(x + bw * 0.6) + ' ' + f(hy + hr * 1.8) + 'L' + f(x + hr * 0.4) + ' ' + f(hy - hr * 1.6) + '" stroke="' + col + '" stroke-width="' + f(hr * 0.6) + '" stroke-linecap="round"/>' +
      '<rect x="' + f(x - hr * 0.55) + '" y="' + f(hy - hr * 2.2) + '" width="' + f(hr * 1.1) + '" height="' + f(hr * 0.75) + '" fill="' + col + '"/>';
    if (kind === 2) {
      var ch = h * 0.5, cx = x, cb = hy + hr * 0.4;
      s += person(cx, cb, ch, 1, col).replace(/^/, '');
    }
    return s;
  }

  function crowd(W, H, y, scale, seed, row) {
    var R = rng(seed), x = -20 * scale, s = '', col = row ? '#0A1626' : '#173A6B';
    while (x < W + 40 * scale) {
      var h = (row ? 150 : 110) * scale * (0.85 + R() * 0.3), k = R(), kind = k < 0.18 ? 1 : k < 0.3 ? 2 : k < 0.42 ? 3 : k < 0.55 ? 4 : 0;
      s += person(x, y + R() * 8 * scale, h, kind, col);
      x += h * (0.3 + R() * 0.16);
    }
    return s;
  }

  function grain(W, H, id, op) {
    return '<rect width="' + W + '" height="' + H + '" filter="url(#' + id + 'grain)" opacity="' + (op == null ? 0.16 : op) + '" style="mix-blend-mode:overlay"/>';
  }

  root.UKAGScene = { defs: defs, sky: sky, sun: sun, cloud: cloud, crowd: crowd, grain: grain, rng: rng };
})(this);

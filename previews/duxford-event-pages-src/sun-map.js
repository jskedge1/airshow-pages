/* 3D airfield cutout with a sun dial. One copy works for every show: give it window.SUNMAP[show] and an element
   <div class="smap" data-sunmap="duxford">. The picture, the camera and the sun sums are the ones in Jack's Airshows in 3D light planner,
   so the two always agree. Times are British Summer Time. */
(function () {
  var D = document, R = Math.PI / 180, NS = 'http://www.w3.org/2000/svg';
  var KN = ['Into the sun', 'Side light', 'Sun behind you', 'After sunset'], KC = ['#FF8A7A', '#FFFFFF', '#5FD6D0', '#9FB3C1'];
  var SAY = ['You would be looking into the sun, so think silhouettes and backlit smoke.', 'The sun is off to one side, which is good for shape and detail.',
    'The aircraft are lit from the front. This is the best time for the long lens.', 'The sun has gone down, so look for lights and engine glow.'];
  function hm(m) { m = Math.round(m); return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + m % 60).slice(-2); }
  function sun(la, lo, min, d) {
    var n = (Date.UTC(d[0], d[1] - 1, d[2]) + (min - 60) * 6e4) / 864e5 + 2440587.5 - 2451545, L = (280.46 + .9856474 * n) % 360, g = ((357.528 + .9856003 * n) % 360) * R,
      l = (L + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * R, e = (23.439 - 4e-7 * n) * R, ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)), dc = Math.asin(Math.sin(e) * Math.sin(l)),
      h = ((280.46061837 + 360.98564736629 * n) % 360 + lo - ra / R) * R, a = la * R;
    return { alt: Math.asin(Math.sin(a) * Math.sin(dc) + Math.cos(a) * Math.cos(dc) * Math.cos(h)) / R, az: (Math.atan2(-Math.sin(h), Math.tan(dc) * Math.cos(a) - Math.sin(a) * Math.cos(h)) / R + 360) % 360 };
  }
  function kind(s, f) { if (s.alt < -.833) return 3; var o = Math.abs((s.az - f + 540) % 360 - 180); return o <= 45 ? 0 : o <= 90 ? 1 : 2; }
  window.SunMap = { sun: sun, kind: kind, make: make };

  function make(box, P) {
    if (box.smReady) return; box.smReady = true;
    var m = P.m, st = { d: P.start || 0, s: 0, t: 0 }, uid = 'sm' + Math.random().toString(36).slice(2, 8);
    function pr(x, y, z) { var w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [800 + 800 * (m[0] * x + m[4] * y + m[8] * z + m[12]) / w, 450 - 450 * (m[1] * x + m[5] * y + m[9] * z + m[13]) / w]; }
    function un(p) {  /* from the picture back to metres on the ground */
      var u = (p[0] - 800) / 800, v = (450 - p[1]) / 450, a = m[0] - u * m[3], b = m[8] - u * m[11], c = u * m[15] - m[12], d = m[1] - v * m[3], e = m[9] - v * m[11], f = v * m[15] - m[13], q = a * e - b * d;
      return [(c * e - b * f) / q, (a * f - c * d) / q];
    }
    function el(n, a, to, t) { var e = D.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (t != null) e.textContent = t; if (to) to.appendChild(e); return e; }
    function path(l) { return l.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(''); }
    function $(s) { return box.querySelector(s); }

    var pinEls = [], chosen = P.pins ? P.pins[0].n : null;
    if (P.pins) P.sp = P.pins.filter(function (q) { return !q.out; }).map(function (q) { return { n: q.name, f: q.f, x: q.x, z: q.z, num: q.n }; });
    box.innerHTML = '<div class="sm-pic"></div><p class="sm-sr" role="status"></p><div class="sm-c"><div class="sm-now" aria-live="off"><b></b><span><strong></strong><small></small></span></div>'
      + '<div class="sm-f"><label>' + (P.pick || 'Show') + '<select class="sm-d"></select></label><div class="sm-s" role="group" aria-label="Where you stand"></div></div>'
      + '<div class="sm-tl"><div class="sm-band" aria-hidden="true"></div><input type="range" step="5" aria-label="Time of day"><div class="sm-h" aria-hidden="true"></div></div>'
      + '<div class="sm-go"><button type="button" class="sm-play">Play the day</button><a class="sm-a"></a></div></div>';
    var cut = P.cut, V = P.view, r = P.dial, bandW = 0, svg = el('svg', { viewBox: V.join(' '), role: P.pins ? 'group' : 'img', 'aria-label': (P.view3d || 'The airfield at ') + P.name + ' in 3D with a sundial on the crowd line.' });
    $('.sm-pic').appendChild(svg);
    if (P.pins) box.classList.add('sm-pinned');
    var defs = el('defs', {}, svg), cp = el('clipPath', { id: uid }, defs); el('path', { d: path(cut) + 'Z' }, cp);
    /* the block: each side of the shape is dropped straight down in the same 3D view */
    var g3 = cut.map(un), walls = el('g', { class: 'sm-w' }, svg);
    [[0, .16, 'a'], [.16, .62, 'b'], [.62, 1, 'c']].forEach(function (b) {
      cut.forEach(function (p, i) {
        var j = (i + 1) % cut.length, A = g3[i], B = g3[j], h = P.deep;
        if (cut[j][0] > p[0]) return;  /* facing away */
        var steep = Math.abs(cut[j][1] - p[1]) > Math.abs(cut[j][0] - p[0]) * .5;
        el('path', { d: path([pr(A[0], -h * b[0], A[1]), pr(B[0], -h * b[0], B[1]), pr(B[0], -h * b[1], B[1]), pr(A[0], -h * b[1], A[1])]) + 'Z', class: b[2] + (steep ? ' d' : '') }, walls);
      });
    });
    var top = el('g', { 'clip-path': 'url(#' + uid + ')' }, svg), pics = P.ts.map(function (t, i) { return el('image', { width: 1600, height: 900, class: 'sm-i' }, top); });
    var ground = el('g', { 'clip-path': 'url(#' + uid + ')' }, svg), edge = el('path', { d: path(cut) + 'Z', class: 'sm-e' }, svg), sky = el('g', {}, svg), pinG = el('g', {}, svg);
    /* numbered photo points: tap one and the dial moves there. The ones outside the fence sit at the edge, as they are beyond the picture */
    (P.pins || []).forEach(function (q) {
      var a = q.out ? q.p : pr(q.x, 0, q.z), y = a[1] - (q.out ? 0 : 58), g = el('g', { class: 'sm-pin', tabindex: 0, role: 'button', 'aria-label': 'Spot ' + q.n + ', ' + q.name }, pinG);
      if (!q.out) { el('path', { d: path([a, [a[0], y]]), class: 'sm-pl' }, g); el('circle', { cx: a[0].toFixed(1), cy: a[1].toFixed(1), r: 6, class: 'sm-pf' }, g); }
      var b = el('g', { class: 'sm-pb', 'data-c': a[0].toFixed(1) + ' ' + y.toFixed(1) }, g);  /* drawn bigger on a phone, see fit() */
      el('circle', { cx: a[0].toFixed(1), cy: y.toFixed(1), r: 25, class: 'sm-pc', fill: q.out || '#32B4AF' }, b);
      el('text', { x: a[0].toFixed(1), y: (y + 9).toFixed(1), class: 'sm-pt' + (q.out ? ' w' : '') }, b, q.n);
      g.addEventListener('click', function () { pick(q.n, true); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(q.n, true); } });
      pinEls.push(g);
    });
    function pick(n, tell) {
      var q = P.pins.filter(function (x) { return x.n === n; })[0]; if (!q || (chosen === n && !tell)) return;
      if (q.out) stop();
      chosen = n; if (!q.out) P.sp.forEach(function (s, i) { if (s.num === n) st.s = i; });
      draw(); if (tell) { say(); if (P.onpick) P.onpick(n); }
    }

    var sel = $('.sm-d'), rng = $('input'), S = $('.sm-s'), timer = null;
    P.days.forEach(function (d, i) { var o = D.createElement('option'); o.value = i; o.textContent = d.name; sel.appendChild(o); }); sel.value = st.d;
    sel.parentNode.hidden = P.days.length < 2;
    P.sp.forEach(function (s, i) { var b = D.createElement('button'); b.type = 'button'; b.textContent = s.n; b.addEventListener('click', function () { st.s = i; draw(); say(); }); S.appendChild(b); });
    var a = $('.sm-a'); if (!P.url) a.hidden = true; a.href = P.url; a.target = '_blank'; a.rel = 'noopener'; a.innerHTML = 'Stand here in 3D <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>';
    a.setAttribute('aria-label', 'Stand here in 3D. Opens Airshows in 3D in a new tab');

    function day() { return P.days[st.d]; }
    /* the dial shrinks near the edge of the picture, so the sun's whole path always fits */
    function size() {
      var d = day(), s = P.sp[st.s], ok = false; r = P.dial;
      while (!ok && r > P.dial * .3) {
        ok = true;
        for (var t = d.from; t <= d.to && ok; t += 20) {
          var x = sun(P.la, P.lo, t, d.date); if (x.alt < 0) continue;
          var p = pr(s.x + Math.sin(x.az * R) * r * Math.cos(x.alt * R), r * Math.sin(x.alt * R), s.z - Math.cos(x.az * R) * r * Math.cos(x.alt * R));
          ok = p[0] > V[0] + 40 && p[0] < V[0] + V[2] - 40 && p[1] > V[1] + 45 && p[1] < V[1] + V[3] - 30;
        }
        if (!ok) r *= .92;
      }
    }
    var WAY = ['north', 'north east', 'east', 'south east', 'south', 'south west', 'west', 'north west'];
    function way(a) { return WAY[Math.round(((a % 360) + 360) % 360 / 45) % 8]; }
    function say() {  /* for screen readers, after a choice, never while the day is playing */
      var aw = P.pins && P.pins.filter(function (z) { return z.n === chosen && z.out; })[0]; if (aw) { $('.sm-sr').textContent = aw.name + ' picked. Its details are below the map.'; return; }
      var q = sun(P.la, P.lo, st.t, day().date), k = kind(q, P.sp[st.s].f);
      $('.sm-sr').textContent = P.sp[st.s].n + ' at ' + hm(st.t) + '. ' + KN[k] + '. ' + (q.alt > 0 ? 'The sun is in the ' + way(q.az) + ', ' + Math.round(q.alt) + ' degrees up, and shadows fall to the ' + way(q.az + 180) + '.' : '');
    }
    function best() {  /* the middle of the longest good light while there is flying */
      var d = day(), f = P.sp[st.s].f, b = null;
      [2, 1].some(function (k) { var a0 = null; for (var t = d.fly[0]; t <= d.fly[1] + 5; t += 5) { var ok = t <= d.fly[1] && kind(sun(P.la, P.lo, t, d.date), f) === k; if (ok && a0 == null) a0 = t; if (!ok && a0 != null) { if (!b || t - a0 > b[1] - b[0]) b = [a0, t]; a0 = null; } } return b; });
      return b ? Math.round((b[0] + b[1]) / 10) * 5 : d.fly[0];
    }
    function bandDraw() {
      var d = day(), w = d.to - d.from, h = '', run = null, f = P.sp[st.s].f, px = $('.sm-band').clientWidth || 900; bandW = px;
      for (var t = d.from; t < d.to; t += 5) { var k = kind(sun(P.la, P.lo, t, d.date), f); if (run && run.k === k) run.b = t + 5; else { if (run) h += piece(run); run = { k: k, a: t, b: t + 5 }; } }
      h += piece(run);
      function piece(q) { return '<i class="k' + q.k + '" style="width:' + (q.b - q.a) / w * 100 + '%"><em>' + ((q.b - q.a) / w * px > KN[q.k].length * 8 + 12 ? KN[q.k] : '') + '</em></i>'; }
      $('.sm-band').innerHTML = h;
      h = ''; var gap = [60, 120, 180, 240].filter(function (g) { return g / w * px >= 50; })[0] || 240;
      for (t = Math.ceil(d.from / 60) * 60; t <= d.to; t += gap) if (!((t - d.from) / w > .97 && gap / w * px < 74)) h += '<i class="' + ((t - d.from) / w < .03 ? 'l' : (t - d.from) / w > .97 ? 'r' : '') + '" style="left:' + (t - d.from) / w * 100 + '%">' + hm(t) + '</i>';
      $('.sm-h').innerHTML = h;
    }
    function draw() {
      var d = day(), s = P.sp[st.s], q = sun(P.la, P.lo, st.t, d.date), k = kind(q, s.f), i, x, p;
      function at(az, dist, y) { return pr(s.x + Math.sin(az * R) * dist, y || 1, s.z - Math.cos(az * R) * dist); }
      function dome(v) { return at(v.az, r * Math.cos(v.alt * R), Math.max(1, r * Math.sin(v.alt * R))); }
      /* the picture taken nearest this time */
      var n = 0, gap = 1e9; P.ts.forEach(function (t, j) { if (Math.abs(t - st.t) < gap) { gap = Math.abs(t - st.t); n = j; } });
      pics.forEach(function (im, j) { if (j === n && !im.getAttribute('href')) im.setAttribute('href', P.img + j + '.webp'); im.classList.toggle('on', j === n); });
      size(); ground.textContent = ''; sky.textContent = '';
      var away = P.pins && P.pins.filter(function (q) { return q.n === chosen && q.out; })[0];
      box.classList.toggle('sm-away', !!away);
      var ring = []; for (i = 0; i <= 360; i += 5) ring.push(at(i, r));
      el('path', { d: path(ring) + 'Z', class: 'sm-disc' }, ground);
      var fan = [at(0, 0)]; for (i = -24; i <= 24; i += 6) fan.push(at(s.f + i, r * .96)); el('path', { d: path(fan) + 'Z', class: 'sm-fan' }, ground);
      el('path', { d: path(ring) + 'Z', class: 'sm-ring' }, ground);
      var arch = [], t;
      for (t = d.from; t <= d.to; t += 10) { x = sun(P.la, P.lo, t, d.date); if (x.alt > 0) arch.push(dome(x)); }
      for (t = Math.ceil(d.from / 60) * 60; t <= d.to; t += 60) {
        x = sun(P.la, P.lo, t, d.date); if (x.alt < 0) continue;
        el('path', { d: path([at(x.az, r * .9), at(x.az, r * 1.08)]), class: 'sm-tick' }, ground);
        p = dome(x); el('circle', { cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: 5, class: 'sm-hr' }, sky);
        if ((t / 60) % 2 === 0) el('text', { x: p[0].toFixed(1), y: (p[1] - 16).toFixed(1), class: 'sm-t' }, sky, t / 60);
      }
      el('path', { d: path(arch), class: 'sm-arch' }, sky);
      /* the pole in the middle, and the shadow it throws */
      var H = r * .3, foot = at(0, 0), tip = pr(s.x, H, s.z);
      if (q.alt > 1) {
        var len = Math.min(r * .97, H / Math.tan(q.alt * R)); el('path', { d: path([foot, at(q.az + 180, len)]), class: 'sm-sh' }, ground);
        var o = dome(q), under = at(q.az, r * Math.cos(q.alt * R));
        el('path', { d: path([o, under]), class: 'sm-drop' }, sky); el('path', { d: path([o, tip]), class: 'sm-ray', stroke: KC[k] }, sky);
        el('circle', { cx: o[0].toFixed(1), cy: o[1].toFixed(1), r: 24, class: 'sm-sun' }, sky);
      }
      el('path', { d: path([foot, tip]), class: 'sm-pole' }, sky); el('circle', { cx: tip[0].toFixed(1), cy: tip[1].toFixed(1), r: 8, class: 'sm-tip' }, sky);
      box.setAttribute('data-k', k);
      $('.sm-now b').textContent = hm(st.t); $('.sm-now strong').textContent = KN[k]; $('.sm-now small').textContent = SAY[k];
      if (away) { $('.sm-now strong').textContent = away.name; $('.sm-now small').textContent = away.say || 'This one is outside the fence, so the dial does not work out its light. Tap a teal number to bring the dial back.'; }
      rng.min = d.from; rng.max = d.to; rng.value = st.t; rng.setAttribute('aria-valuetext', hm(st.t) + ', ' + KN[k]);
      [].forEach.call(S.children, function (b, j) { b.setAttribute('aria-pressed', String(j === st.s)); });
      pinEls.forEach(function (g, i) { var on = P.pins[i].n === chosen; g.classList.toggle('on', on); g.setAttribute('aria-pressed', String(on)); });
      bandDraw(); fit();
    }
    var fitted = '';
    /* on a phone the airfield is shown larger, moved so your spot stays in view */
    function fit() {
      var W = $('.sm-pic').clientWidth; if (!W) return;
      if ($('.sm-band').clientWidth !== bandW) bandDraw();
      var big = W < 620 ? 1.7 : 1, s = P.sp[st.s], out = P.pins && P.pins.filter(function (q) { return q.n === chosen && q.out; })[0], x = ((out ? out.p[0] : pr(s.x, 0, s.z)[0]) - V[0]) / V[2] * W * big;
      var z = Math.max(1, Math.min(1.75, 34 / (50 * W * big / V[2]))); [].forEach.call(box.querySelectorAll('.sm-pb'), function (g) { var c = g.getAttribute('data-c').split(' '); g.setAttribute('transform', 'translate(' + c[0] + ' ' + c[1] + ') scale(' + z.toFixed(2) + ') translate(' + -c[0] + ' ' + -c[1] + ')'); });
      svg.style.width = big * 100 + '%'; if (fitted !== chosen + '|' + st.s + '|' + W) { fitted = chosen + '|' + st.s + '|' + W; $('.sm-pic').scrollLeft = big > 1 ? Math.max(0, x - W / 2) : 0; }  /* people can swipe it too */
    }
    if (window.ResizeObserver) new ResizeObserver(fit).observe($('.sm-pic'));
    function stop() { clearInterval(timer); timer = null; $('.sm-play').textContent = 'Play the day'; }
    rng.addEventListener('change', say);
    rng.addEventListener('input', function () { stop(); st.t = +rng.value; draw(); });
    sel.addEventListener('change', function () { stop(); st.d = +sel.value; st.t = best(); draw(); say(); });
    $('.sm-play').addEventListener('click', function () {
      if (timer) { stop(); return; }
      if (st.t >= day().to - 5) st.t = day().from; this.textContent = 'Pause';
      timer = setInterval(function () { st.t += 5; if (st.t >= day().to || !box.offsetHeight) { st.t = Math.min(st.t, day().to); stop(); } draw(); }, 90);
    });
    st.t = best(); draw();
    box.sm = { st: st, draw: draw, P: P, pick: pick };
  }
  function all() {
    [].forEach.call(D.querySelectorAll('[data-sunmap]'), function (b) { var P = (window.SUNMAP || {})[b.getAttribute('data-sunmap')]; if (P) make(b, P); });
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', all); else all();
})();

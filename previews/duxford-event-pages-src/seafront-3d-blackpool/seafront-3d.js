/* Blackpool seafront model viewer. Needs a global THREE (three-lite.js). See NOTES.md. */
(function () {
  'use strict';
  var RAD = Math.PI / 180, NAVY = 0x13293C;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sm(a, b, v) { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }
  function lin(v) { return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
  function css(n, o) { for (var k in o) n.style[k] = o[k]; return n; }
  function mix3(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }

  /* sun height and bearing at Blackpool, 7 August 2027, minutes after midnight BST */
  function sunAt(min) {
    var lat = 53.816 * RAD, lon = -3.055, day = (Date.UTC(2027, 7, 7) - Date.UTC(2000, 0, 1, 12)) / 864e5 + (min - 60) / 1440;
    var g = (357.529 + 0.98560028 * day) * RAD, q = 280.459 + 0.98564736 * day;
    var l = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD, e = 23.439 * RAD;
    var ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)), dec = Math.asin(Math.sin(e) * Math.sin(l));
    var h = (280.46062 + 360.98564737 * day + lon) * RAD - ra;
    var alt = Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(h));
    var az = Math.atan2(-Math.sin(h), Math.tan(dec) * Math.cos(lat) - Math.sin(lat) * Math.cos(h));
    return { alt: alt / RAD, az: ((az / RAD) % 360 + 360) % 360 };
  }

  /* unpacks model.bin (plain deflate) */
  function inflate(src, size) {
    var out = new Uint8Array(size), op = 0, ip = 0, hold = 0, bits = 0, i;
    var LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
    var DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DE = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
    var ORD = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
    function get(n) { while (bits < n) { hold |= src[ip++] << bits; bits += 8; } var v = hold & ((1 << n) - 1); hold >>>= n; bits -= n; return v; }
    function table(len) { var c = new Uint16Array(16), o = new Uint16Array(16), y = new Uint16Array(len.length), k; for (k = 0; k < len.length; k++) c[len[k]]++; c[0] = 0; for (k = 1; k < 16; k++) o[k] = o[k - 1] + c[k - 1]; for (k = 0; k < len.length; k++) if (len[k]) y[o[len[k]]++] = k; return { c: c, y: y }; }
    function sym(t) { var code = 0, first = 0, idx = 0, l; for (l = 1; l < 16; l++) { if (!bits) { hold = src[ip++]; bits = 8; } code |= hold & 1; hold >>>= 1; bits--; var c = t.c[l]; if (code - c < first) return t.y[idx + code - first]; idx += c; first = (first + c) << 1; code <<= 1; } throw new Error('model.bin is damaged'); }
    var last = 0;
    while (!last) {
      last = get(1); var type = get(2), lt, dt, L, n;
      if (type === 0) { hold = bits = 0; n = src[ip] | src[ip + 1] << 8; ip += 4; out.set(src.subarray(ip, ip + n), op); op += n; ip += n; continue; }
      if (type === 1) { L = []; for (i = 0; i < 288; i++) L.push(i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8); lt = table(L); L = []; for (i = 0; i < 30; i++) L.push(5); dt = table(L); }
      else { var a = get(5) + 257, b = get(5) + 1, c = get(4) + 4; L = new Uint8Array(19); for (i = 0; i < c; i++) L[ORD[i]] = get(3); var ct = table(L); L = []; while (L.length < a + b) { var q = sym(ct); if (q < 16) L.push(q); else { var p = q === 16 ? L[L.length - 1] : 0; n = q === 16 ? 3 + get(2) : q === 17 ? 3 + get(3) : 11 + get(7); while (n--) L.push(p); } } lt = table(L.slice(0, a)); dt = table(L.slice(a)); }
      for (;;) { var v = sym(lt); if (v < 256) out[op++] = v; else if (v === 256) break; else { v -= 257; n = LB[v] + get(LE[v]); var e = sym(dt), f = op - DB[e] - get(DE[e]); while (n--) out[op++] = out[f++]; } }
    }
    return out;
  }

  var LABEL = { north: 'The prom by North Pier', npier: 'On North Pier', centre: 'The Tower and the Festival Headland', central: 'The prom between the Tower and Central Pier', cpier: 'On Central Pier', beach: 'The beach between the piers', south: 'The beach south of Central Pier' };

  function make(el, opt) {
    opt = opt || {};
    var T = window.THREE, doc = el.ownerDocument, win = doc.defaultView || window, base = opt.base || '';
    var dead = false, ready = false, raf = 0, seen = true, M = null;
    var still = win.matchMedia ? win.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
    var phone = win.matchMedia && win.matchMedia('(pointer: coarse)').matches && Math.min(win.screen.width, win.screen.height) < 700;
    var offs = [], trash = [], cells = [], listeners = function (t, k, f, o) { t.addEventListener(k, f, o); offs.push(function () { t.removeEventListener(k, f, o); }); };
    var want = { tide: 5.2, mist: 0, time: 870 }, now = { tide: 5.2, mist: 0, time: 870 }, spotId = null, viewName = 'whole', first = null, dirtyLight = true;
    var api = { tide: function (h) { h = +h; if (h === h) { want.tide = clamp(h, 0, 9.6); kick(); } }, mist: function (v) { v = +v; if (v === v) { want.mist = clamp(v, 0, 1); kick(); } },
      shut: function (v) { isShut = !!v; kick(); }, time: function (m) { m = +m; if (m === m) { want.time = clamp(m, 540, 1260); kick(); } }, spot: pickSpot, view: setView, resize: resize, stop: stop, ready: false };

    var wrap = css(doc.createElement('div'), { position: 'relative', width: '100%', height: '100%', overflow: 'hidden', background: '#13293C' });
    var isShut = false, renderer, scene, cam, sun, hemi, fill, U = {}, marks = [], counts = [];
    function fail(e) { if (dead) return; stop(); if (opt.onfail) opt.onfail(e); }

    try {
      if (!T) throw new Error('three-lite.js is missing');
      renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'default' });
    } catch (e) { setTimeout(function () { fail(e); }, 0); return api; }
    var cv = renderer.domElement;
    css(cv, { display: 'block', width: '100%', height: '100%', touchAction: 'pan-y', cursor: 'grab', outlineOffset: '-4px' });
    cv.tabIndex = 0; cv.setAttribute('role', 'img');
    cv.setAttribute('aria-label', opt.label || 'Model of Blackpool seafront from North Pier to Central Pier, with the Tower. Use the arrow keys to turn it, shift and the arrow keys to move along the shore, and plus and minus to zoom.');
    wrap.appendChild(cv); el.appendChild(wrap);
    renderer.setClearColor(NAVY, 1); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
    renderer.toneMapping = T.NoToneMapping;
    scene = new T.Scene(); cam = new T.PerspectiveCamera(27, 1.6, 10, 6000);
    hemi = new T.HemisphereLight(0xdfeaf5, 0xb8a888, 1.5); scene.add(hemi);
    sun = new T.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(phone ? 1536 : 2560, phone ? 1536 : 2560); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.25; sun.shadow.radius = 2.2;
    var sc = sun.shadow.camera; sc.near = 50; sc.far = 2200; scene.add(sun); scene.add(sun.target);
    fill = new T.DirectionalLight(0xcfe0ee, 0.45); fill.position.set(-120, 160, 320); scene.add(fill);

    /* ------------------------------------------------ load */
    var img = [new win.Image(), new win.Image()], left = 3, buf = null;
    function part() { if (--left || dead) return; try { build(buf); } catch (e) { fail(e); } }
    img.forEach(function (m, i) { m.crossOrigin = 'anonymous'; m.onload = part; m.onerror = function () { fail(new Error('ground' + i + '.webp did not load')); }; m.src = base + 'ground' + i + '.webp'; });
    win.fetch(base + 'model.bin').then(function (r) { if (!r.ok) throw new Error('model.bin did not load'); return r.arrayBuffer(); }).then(function (b) { buf = b; part(); }).catch(fail);

    function keep(o) { trash.push(o); return o; }
    var FOOT = 'uniform float uL,uT,uMist;uniform sampler2D uN;varying vec3 vW;';

    function build(b) {
      var dv = new DataView(b), n = dv.getUint32(4, true); M = JSON.parse(new win.TextDecoder().decode(new Uint8Array(b, 8, n)));
      var K = { i2: Int16Array, i1: Int8Array, u1: Uint8Array, u2: Uint16Array, u4: Uint32Array }, raw = inflate(new Uint8Array(b, 8 + n), M.size);
      function A(k) {                /* undo the packing: differences, low bytes first */
        var h = M.a[k], N = h[2], w = +h[0].charAt(1), st = h[3], o = h[1], i, s, y; if (!st) return new K[h[0]](raw.slice(o, o + N * w).buffer);
        var v = new (w === 1 ? Uint8Array : w === 2 ? Uint16Array : Uint32Array)(N);
        for (y = 0; y < w; y++) for (s = 0; s < st; s++) for (i = s; i < N; i += st) v[i] += raw[o++] * Math.pow(256, y);
        for (i = st; i < N; i++) v[i] += v[i - st]; return new K[h[0]](v.buffer);
      }
      function f32(k, s) { var a = A(k), f = new Float32Array(a.length); for (var i = 0; i < f.length; i++) f[i] = a[i] * s; return f; }
      function colr(k, d) { var a = A(k), f = new Float32Array(a.length), t = []; for (var i = 0; i < 256; i++) t[i] = lin(i / d); for (i = 0; i < f.length; i++) f[i] = t[a[i]]; return f; }
      M.HF = f32('hf', 0.01); M.OC = A('oc'); M.ZB = f32('zb', 1 / M.q); M.f = function (x) { return M.fa + M.fb * x; }; M.zmax = M.f(M.hx); M.step = 2 * M.hx / (M.gw - 1); M.js = 0; while (M.rows[M.js][0] === 1 || M.rows[M.js][1] < -3.5) M.js++;

      /* small repeating grain, made here so nothing extra has to download */
      var nc = doc.createElement('canvas'); nc.width = nc.height = 256; var cx = nc.getContext('2d'), id = cx.createImageData(256, 256), seed = 5;
      function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
      function layer(c, amp) { var g = [], i; for (i = 0; i < c * c; i++) g[i] = rnd(); return function (x, y) { var u = x * c / 256, v = y * c / 256, a = u | 0, d = v | 0, f = u - a, h = v - d; f = f * f * (3 - 2 * f); h = h * h * (3 - 2 * h); var p = (a + 1) % c, q = (d + 1) % c; return amp * ((g[d * c + a] * (1 - f) + g[d * c + p] * f) * (1 - h) + (g[q * c + a] * (1 - f) + g[q * c + p] * f) * h); }; }
      var r1 = [layer(8, .5), layer(16, .3), layer(32, .2)], g1 = [layer(32, .5), layer(64, .5)], b1 = [layer(8, .45), layer(20, .35), layer(48, .2)], a, x, y, p = 0;
      function sum(l) { for (var s = 0, i = 0; i < l.length; i++) s += l[i](x, y); return s * 255; }
      for (y = 0; y < 256; y++) for (x = 0; x < 256; x++) { id.data[p++] = sum(r1); id.data[p++] = sum(g1); id.data[p++] = sum(b1); id.data[p++] = 255; }
      cx.putImageData(id, 0, 0);
      var nt = keep(new T.Texture(nc)); nt.wrapS = nt.wrapT = T.RepeatWrapping; nt.minFilter = T.LinearMipmapLinearFilter; nt.magFilter = T.LinearFilter; nt.needsUpdate = true;
      U = { uL: { value: now.tide * M.vf }, uT: { value: 0 }, uMist: { value: 0 }, uN: { value: nt }, uSun: { value: new T.Vector3(0, 1, 0) }, uSunC: { value: new T.Vector3(1, 1, 1) }, uSky: { value: new T.Vector3(1, 1, 1) }, uDusk: { value: 0 }, uB: { value: new T.Vector4(M.hx, M.back, M.fa, M.fb) }, uDeck: { value: new T.Vector2(M.deck[0], M.deck[1]) }, uWall: { value: M.wall * M.vf } };

      function std(o, vert, frag) {
        o.metalness = 0; if (o.roughness === undefined) o.roughness = 0.9; var m = keep(new T.MeshStandardMaterial(o));
        m.onBeforeCompile = function (s) {
          for (var k in U) s.uniforms[k] = U[k];
          s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying float vI;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvI=0.;vW=transformed;\n#ifdef USE_INSTANCING\nvW=(instanceMatrix*vec4(transformed,1.)).xyz;vI=fract(sin(dot(instanceMatrix[3].xz,vec2(12.98,78.23)))*43758.5);\n#endif\n' + (vert || ''));
          s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FOOT + 'uniform float uDusk,uWall;uniform vec2 uDeck;uniform vec4 uB;varying float vI;').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (frag || ''));
        };
        m.customProgramCacheKey = function () { return (frag || '') + (vert || ''); };
        return m;
      }
      function add(g, m, cast, recv) { var q = new T.Mesh(g, m); q.castShadow = !!cast; q.receiveShadow = recv !== false; q.frustumCulled = false; scene.add(q); return q; }
      function geo() { return keep(new T.BufferGeometry()); }

      /* ground: a net that follows the shore, painted in two halves */
      var GW = M.gw, GH = M.gh, P = new Float32Array(GW * GH * 3), UV = new Float32Array(GW * GH * 2), i, j, k = 0, half = (GW - 1) / 2, g;
      for (j = 0; j < GH; j++) for (i = 0; i < GW; i++, k++) { P[k * 3] = i * M.step - M.hx; P[k * 3 + 1] = M.HF[k]; P[k * 3 + 2] = rowZ(j, i); }
      function mapV(x, z) { return (z - M.back) / (shore(x) + M.reach - M.back); }
      function texOf(m) { var t = keep(new T.Texture(m)); t.colorSpace = T.SRGBColorSpace; t.flipY = false; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); t.needsUpdate = true; return t; }
      var sd = [1, 3, 5].map(function (i) { return lin(parseInt(M.sand.substr(i, 2), 16) / 255).toFixed(4); }).join(',');
      var GROUND = 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(' + sd + '),smoothstep(.935,.985,vMapUv.y));float bh=1.-smoothstep(uWall-.4,uWall+.3,vW.y);vec3 n1=texture2D(uN,vW.xz/7.3).rgb,n2=texture2D(uN,vW.zx/2.9+.37).rgb,n3=texture2D(uN,vW.xz/41.).rgb;' +
        'diffuseColor.rgb*=1.+(n2.g-.5)*mix(.30,.34,bh)+(n1.g-.5)*mix(.14,.22,bh)+bh*(n3.b-.5)*.22;' +
        'float st=texture2D(uN,vec2(vW.x/260.,vW.z/33.)).r*.62+texture2D(uN,vec2(vW.x/88.,vW.z/13.)).b*.38;float lw=bh*(1.-smoothstep(uWall-6.2,uWall-2.6,vW.y));float up=vW.y-uL-(n3.r-.5)*.9-(n1.r-.5)*.16;float wet=bh*(1.-smoothstep(.10,1.05,up));wet=max(wet,lw*smoothstep(.50,.68,st)*.45);diffuseColor.rgb*=mix(vec3(1.),vec3(.67,.655,.655),wet);diffuseColor.rgb*=1.-.07*lw;float pool=lw*smoothstep(.635,.675,st+(n1.g-.5)*.05+(n2.g-.5)*.03)*step(uL,vW.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.42,.42),pool*.55);roughnessFactor=mix(roughnessFactor,.42,wet*step(uL,vW.y));';
      var gm = img.map(function (m) { return std({ map: texOf(m), roughness: .96 }, '', GROUND); });
      g = geo(); g.setAttribute('position', new T.BufferAttribute(P, 3)); var I = [];
      for (j = 0; j < GH - 1; j++) for (i = 0; i < GW - 1; i++) { a = j * GW + i; I.push(a, a + GW, a + 1, a + 1, a + GW, a + GW + 1); }
      g.setIndex(new T.BufferAttribute(new Uint16Array(I), 1)); g.computeVertexNormals(); var GN = g.getAttribute('normal');
      [0, 1].forEach(function (h) {
        var I = [], uv = new Float32Array(GW * GH * 2), q = geo(); for (k = 0; k < GW * GH; k++) { uv[k * 2] = P[k * 3] / M.hx + (h ? 0 : 1); uv[k * 2 + 1] = mapV(P[k * 3], P[k * 3 + 2]); }
        for (j = 0; j < GH - 1; j++) for (i = h * half; i < half + h * half; i++) { a = j * GW + i; I.push(a, a + GW, a + 1, a + 1, a + GW, a + GW + 1); }
        q.setAttribute('position', g.getAttribute('position')); q.setAttribute('normal', GN); q.setAttribute('uv', new T.BufferAttribute(uv, 2)); q.setIndex(new T.BufferAttribute(new Uint16Array(I), 1)); add(q, gm[h], true);
      });
      var pp = f32('pp', 1 / M.q), pi = A('pi'), PI = [[], []];
      for (i = 0; i < pi.length; i += 3) { var mx = pp[pi[i] * 3] + pp[pi[i + 1] * 3] + pp[pi[i + 2] * 3]; PI[mx > 0 ? 1 : 0].push(pi[i], pi[i + 1], pi[i + 2]); }
      PI.forEach(function (l, h) { var u = new Float32Array(pp.length / 3 * 2), q = geo(); for (i = 0; i < u.length / 2; i++) { u[i * 2] = pp[i * 3] / M.hx + (h ? 0 : 1); u[i * 2 + 1] = mapV(pp[i * 3], pp[i * 3 + 2]); } q.setAttribute('position', new T.BufferAttribute(pp, 3)); q.setAttribute('uv', new T.BufferAttribute(u, 2)); q.setIndex(new T.BufferAttribute(new Uint16Array(l), 1)); q.computeVertexNormals(); add(q, gm[h], true); });

      /* buildings, walls, cut sides */
      g = geo(); g.setAttribute('position', new T.BufferAttribute(f32('sp', 1 / M.q), 3)); g.setAttribute('normal', new T.BufferAttribute(A('sn'), 3, true)); g.setAttribute('color', new T.BufferAttribute(colr('sc', 255), 3)); g.setIndex(new T.BufferAttribute(A('si'), 1));
      add(g, std({ vertexColors: true }, '', 'float n4=texture2D(uN,vec2(vW.x+vW.z,vW.y*1.3)/5.).g;diffuseColor.rgb*=.94+.12*n4;float wt=(1.-smoothstep(.2,1.2,vW.y-uL))*step(vW.y,uWall+3.)*step(abs(vW.x),uB.x-.05)*step(vW.z,uB.z+uB.w*vW.x-.05);diffuseColor.rgb*=1.-.38*wt;float dk=step(min(abs(vW.y-uDeck.x),abs(vW.y-uDeck.y)),.03)*step(-150.,vW.z)*step(.55,vColor.r-vColor.b+.5);float ln=abs(fract(vW.z*2.2)-.5),fw=fwidth(vW.z*2.2);diffuseColor.rgb*=1.-dk*(.30*smoothstep(.42-fw,.47,ln)*(1.-smoothstep(.3,.9,fw))-.12*(texture2D(uN,vec2(vW.x/9.,floor(vW.z*2.2)/37.)).r-.5));'), true);

      /* repeated parts */
      var m4 = new T.Matrix4(), CELLS = 7;
      function shape(name) { var g = geo(); g.setAttribute('position', new T.BufferAttribute(f32(name + '.p', 1 / M.proto[name]), 3)); g.setAttribute('normal', new T.BufferAttribute(A(name + '.n'), 3, true)); g.setAttribute('color', new T.BufferAttribute(colr(name + '.c', 255 / 1.4), 3)); g.setIndex(new T.BufferAttribute(A(name + '.i'), 1)); return g; }
      Object.keys(M.proto).forEach(function (name) {
        if (name.indexOf('~') > 0) return;
        var ip = f32(name + '.ip', 1 / M.q), ir = A(name + '.ir'), is = f32(name + '.is', 0.02), ic = colr(name + '.ic', 180), N = ir.length, tidal = name === 'person' || name === 'donkey' || name === 'deck' || name === 'break' || name === 'parasol', glass = name === 'window' || name === 'tall' || name === 'arch', iron = name === 'leg' || name === 'brace', c, i;
        var frag = glass ? 'float pane=1.-smoothstep(.10,.16,vColor.g);diffuseColor.rgb*=1.+pane*(vI-.5)*.7;' : name === 'groyne' ? 'diffuseColor.rgb*=1.-.35*(1.-smoothstep(.2,1.2,vW.y-uL));' : iron ? 'float wd=1.-smoothstep(11.2,12.8,vW.y+vI*.8);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.055,.035),wd*.85);diffuseColor.rgb*=1.-.3*(1.-smoothstep(.2,1.4,vW.y-uL));' : '';
        var lit = glass ? 'totalEmissiveRadiance+=pane*step(.52,vI)*uDusk*vec3(1.,.66,.30)*(.35+.5*vI);' : name === 'lamp' ? 'totalEmissiveRadiance+=smoothstep(.6,.8,vColor.r)*uDusk*vec3(1.,.86,.62);' : '';
        var mt = std({ vertexColors: true, roughness: glass ? .55 : .9, side: name === 'break' ? T.DoubleSide : 0 }, '', frag + lit), hi = shape(name), lo = M.proto[name + '~'] ? shape(name + '~') : null;
        var sand = tidal;   /* what stands on the sand between the piers goes in sets of its own, so shut() can clear it */
        for (var cc = 0; cc < (sand ? 2 : 1) * CELLS; cc++) {
          c = cc % CELLS; var closed = cc >= CELLS, ord = []; for (i = 0; i < N; i++) if (clamp(Math.floor((ip[i * 3] / M.hx + 1) / 2 * CELLS), 0, CELLS - 1) === c && (!sand || closed === (ip[i * 3 + 1] < M.wall * M.vf - .1 && ip[i * 3] > -455 && ip[i * 3] < 415))) ord.push(i);
          if (!ord.length) continue; if (tidal) ord.sort(function (p, q) { return ip[q * 3 + 1] - ip[p * 3 + 1]; });
          var n = ord.length, a = new T.InstancedMesh(hi, mt, n), co = new Float32Array(n * 3), ys = [], ms = [a];
          for (i = 0; i < n; i++) {
            var q = ord[i], an = ir[q] / 256 * Math.PI * 2, cs = Math.cos(an), s = Math.sin(an), sx = is[q * 3], sy = is[q * 3 + 1], sz = is[q * 3 + 2];
            m4.set(cs * sx, 0, s * sz, ip[q * 3], 0, sy, 0, ip[q * 3 + 1], -s * sx, 0, cs * sz, ip[q * 3 + 2], 0, 0, 0, 1); a.setMatrixAt(i, m4);
            co[i * 3] = ic[q * 3]; co[i * 3 + 1] = ic[q * 3 + 1]; co[i * 3 + 2] = ic[q * 3 + 2]; ys.push(ip[q * 3 + 1]);
          }
          a.instanceColor = new T.InstancedBufferAttribute(co, 3); a.computeBoundingSphere();
          if (lo) { var b = new T.InstancedMesh(lo, mt, n); b.instanceMatrix = a.instanceMatrix; b.instanceColor = a.instanceColor; b.boundingSphere = a.boundingSphere; b.visible = false; ms.push(b); }
          ms.forEach(function (m, k) { m.castShadow = !glass && name !== 'flint' && name !== 'bloom' && !(k && name === 'railing'); m.receiveShadow = true; scene.add(m); keep(m); });
          if (lo) cells.push({ a: a, b: b, c: a.boundingSphere.center, r: Math.min(a.boundingSphere.radius, 105), x0: (c / CELLS * 2 - 1) * M.hx, x1: ((c + 1) / CELLS * 2 - 1) * M.hx, k: name === 'window' || name === 'dormer' || name === 'chimney' || name === 'tall' ? 1 : name === 'groyne' || name === 'leg' || name === 'brace' ? 1.5 : .85 });
          if (tidal) counts.push({ m: ms, y: ys, shut: closed });
        }
      });

      water(); mistBank(); shadowUnder();
      first = VIEWS[opt.start] ? opt.start : wrap.clientWidth && wrap.clientWidth < 600 ? 'tower' : 'whole'; if (!asked) viewName = first; raw = null;
      markers(); observe(); ready = api.ready = true; now.tide = want.tide; now.mist = want.mist; now.time = want.time; goal(home(), true); resize();
      renderer.compile(scene, cam); frame(0, true); if (opt.onready) opt.onready();
    }

    function rowZ(j, i) { var b = M.ZB[i], v = M.rows[j]; return v[0] === 0 ? b + v[1] : v[0] === 1 ? b - 44 + (M.back - b + 44) * v[1] : b + 75 + (M.f(i * M.step - M.hx) - b - 75) * v[1]; }
    function shore(x) { var c = clamp((x + M.hx) / M.step, 0, M.gw - 1.001), i = c | 0; return M.ZB[i] + (M.ZB[i + 1] - M.ZB[i]) * (c - i); }
    function hAt(x, z) {
      var c = clamp((x + M.hx) / M.step, 0, M.gw - 1.001), i = c | 0, f = c - i, lo = 0, hi = M.gh - 1, zr = function (j) { return rowZ(j, i) * (1 - f) + rowZ(j, i + 1) * f; };
      while (hi - lo > 1) { var m = (lo + hi) >> 1; if (zr(m) <= z) lo = m; else hi = m; }
      var a = zr(lo), g = clamp((z - a) / (zr(hi) - a), 0, 1), o = lo * M.gw + i, q = hi * M.gw + i, H = M.HF; return (H[o] * (1 - f) + H[o + 1] * f) * (1 - g) + (H[q] * (1 - f) + H[q + 1] * f) * g;
    }

    /* ------------------------------------------------ sea */
    var SEA = 'uniform float uL,uT,uMist;uniform sampler2D uN;uniform vec3 uSun,uSunC,uSky;uniform vec4 uB;varying vec3 vW;varying float vG;';
    function water() {
      var GW = M.gw, GH = M.gh, J = M.js, P = [], I = [], i, j, a;
      for (j = J; j < GH; j++) for (i = 0; i < GW; i++) P.push(i * M.step - M.hx, M.HF[j * GW + i], rowZ(j, i));
      for (j = 0; j < GH - J - 1; j++) for (i = 0; i < GW - 1; i++) { a = j * GW + i; I.push(a, a + GW, a + 1, a + 1, a + GW, a + GW + 1); }
      var g = keep(new T.BufferGeometry()); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setIndex(new T.BufferAttribute(new Uint16Array(I), 1));
      var LIGHT = 'vec3 li=uSky*.62+uSunC*max(uSun.y,0.)*.62;';
      var m = keep(new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: true,
        vertexShader: 'uniform float uL;varying vec3 vW;varying float vG;void main(){vG=position.y;vW=vec3(position.x,uL,position.z);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}',
        fragmentShader: SEA + 'void main(){vec2 p=vW.xz;vec3 a=texture2D(uN,p/47.+vec2(uT*.006,-uT*.011)).rgb,b=texture2D(uN,p.yx/19.+vec2(-uT*.013,uT*.009)).rgb,c=texture2D(uN,p/8.3+vec2(uT*.02,-uT*.03)).rgb;' +
          'float sw=.045*sin(uT*.75+a.r*7.)+(b.r-.5)*.13+(a.g-.5)*.10;float d=uL-vG,e=d+sw;if(e<0.)discard;d*=3.6;e*=3.6;' + LIGHT +
          'vec3 V=normalize(cameraPosition-vW);float fr=clamp(length(cameraPosition-vW)/260.,.6,2.2);vec3 N=normalize(vec3((a.r-.5)*.34+(b.b-.5)*.28+(c.g-.5)*.16/fr,1.,(a.b-.5)*.40+(b.r-.5)*.30+(c.r-.5)*.16/fr));' +
          'vec3 sh=vec3(.330,.430,.370),de=vec3(.045,.165,.205);float k=1.-exp(-e*.10);vec3 col=mix(sh,de,k)*(.86+.28*a.r)*li;' +
          'float F=.03+.60*pow(1.-max(dot(N,V),0.),4.);vec3 R=reflect(-V,N);vec3 sky=mix(vec3(.80,.87,.92),vec3(.34,.54,.72),clamp(R.y*1.3,0.,1.))*uSky;col=mix(col,sky,F);' +
          'float sp=pow(max(dot(R,uSun),0.),140.)*step(0.,uSun.y);col+=uSunC*sp*.55;' +
          /* lines of small waves following the shape of the beach, then the wash at the edge */
          'float w=sin(d*3.1+uT*.55+a.b*5.+b.r*1.6);float br=smoothstep(.80,.99,w)*smoothstep(.35,.62,b.g*.5+a.r*.55)*smoothstep(3.4,.9,d)*smoothstep(.1,.5,d);' +
          'float fo=(1.-smoothstep(.04,.30+.35*b.b,e))*smoothstep(.18,.5,c.g*.55+b.g*.45)+.55*(1.-smoothstep(0.,.10,abs(e-.62-.25*a.b)))*smoothstep(.42,.6,b.g);' +
          'float foam=clamp(fo+br*.75,0.,1.);col=mix(col,vec3(.93,.95,.94)*li*1.05,foam*.92);' +
          'float al=mix(.34,.975,1.-exp(-e*.42));al=max(al,foam*.95)*smoothstep(0.,.06,e);gl_FragColor=vec4(col,al);\n#include <colorspace_fragment>\n}' }));
      var q = new T.Mesh(g, m); q.renderOrder = 1; q.frustumCulled = false; scene.add(q);

      /* the cut face of the water */
      P = []; I = []; var K = [];
      function strip(list) { for (var t = 0; t < list.length; t++) { var c = list[t]; P.push(c[0], c[1], c[2], c[0], c[1], c[2]); K.push(0, 1); if (t) { var o = P.length / 3 - 4; I.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); } } }
      var L = []; for (i = 0; i < GW; i++) L.push([i * M.step - M.hx, M.HF[(GH - 1) * GW + i], rowZ(GH - 1, i)]); strip(L);
      [0, GW - 1].forEach(function (i) { L = []; for (j = GH - 1; j >= 0; j--) { if (j <= J) break; L.push([i * M.step - M.hx, M.HF[j * GW + i], rowZ(j, i)]); } if (!i) L.reverse(); strip(L); });
      g = keep(new T.BufferGeometry()); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('k', new T.BufferAttribute(new Float32Array(K), 1)); g.setIndex(I);
      m = keep(new T.ShaderMaterial({ uniforms: U, transparent: true, side: T.DoubleSide,
        vertexShader: 'uniform float uL;attribute float k;varying vec3 vW;varying float vG;void main(){vG=position.y;vW=vec3(position.x,position.y+k*max(0.,uL-position.y),position.z);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}',
        fragmentShader: SEA + 'void main(){float d=uL-vW.y;if(uL-vG<.02)discard;' + LIGHT + 'float n=texture2D(uN,vec2((vW.x+vW.z)/60.+uT*.004,vW.y/14.)).r;vec3 c=mix(vec3(.13,.40,.42),vec3(.025,.15,.21),1.-exp(-d*.20))*(.88+.24*n)*mix(vec3(1.),li,.8);float t=1.-smoothstep(.10,.34,d);c=mix(c,vec3(.55,.76,.74)*li,t*.7);gl_FragColor=vec4(c,mix(.90,.97,t));\n#include <colorspace_fragment>\n}' }));
      q = new T.Mesh(g, m); q.renderOrder = 2; q.frustumCulled = false; scene.add(q);
    }
    /* ------------------------------------------------ mist: a soft bank built from thin sheets */
    var mistMesh, SHEETS = phone ? 14 : 20;
    function mistBank() {
      var st = 6, w = Math.ceil((M.gw - 1) / st) + 1, R = [-18, -8, 2, 14, 26, 40, 56, 75], h = R.length + 12, P = [], I = [], i, j, a;
      for (j = 0; j < h; j++) for (i = 0; i < w; i++) { var x = Math.min(i * st, M.gw - 1) * M.step - M.hx, b = shore(x), z = j < R.length ? b + R[j] : b + 75 + (M.f(x) - b - 75) * (j - R.length + 1) / 12; P.push(x, hAt(x, z), z); }
      for (j = 0; j < h - 1; j++) for (i = 0; i < w - 1; i++) { a = j * w + i; I.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); }
      var g = keep(new T.InstancedBufferGeometry()); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I);
      var f = new Float32Array(SHEETS); for (i = 0; i < SHEETS; i++) f[i] = (i + .5) / SHEETS; g.setAttribute('f', new T.InstancedBufferAttribute(f, 1)); g.instanceCount = SHEETS;
      var m = keep(new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, defines: { NS: SHEETS.toFixed(1) },
        vertexShader: 'uniform float uL,uMist;attribute float f;varying vec3 vW;varying float vG,vF;void main(){vG=position.y;vF=f;vW=vec3(position.x,uL+.5+f*(9.+9.*uMist),position.z);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}',
        fragmentShader: SEA + 'varying float vF;void main(){vec2 p=vW.xz;float a=texture2D(uN,p/190.+vec2(uT*.0016,uT*.0028)+vF*.05).r,b=texture2D(uN,p.yx/83.+vec2(-uT*.004,uT*.002)-vF*.11).b,c=texture2D(uN,p/31.+vec2(uT*.006,0.)+vF*.23).g;' +
          'float n=a*.55+b*.33+c*.12;float t=smoothstep(0.,1.,(n-.5)*2.6+.5);' +
          'float shore=1.-smoothstep(9.,20.,vG+(n-.5)*8.);vec2 e=vec2(uB.x-abs(p.x),uB.z+uB.w*p.x-p.y);float ed=smoothstep(0.,7.,min(e.x,e.y)+(n-.5)*6.);' +
          'float topf=1.-smoothstep(.30,1.,vF+(.5-t)*.65);float al=uMist*(.5+.5*t)*shore*ed*topf*(.35+.65*uMist)*4.6/NS;' +
          'vec3 li=uSky*.72+uSunC*max(uSun.y,.08)*.42;vec3 col=vec3(.86,.89,.91)*li*(.80+.24*vF);gl_FragColor=vec4(col,clamp(al,0.,.6));\n#include <colorspace_fragment>\n}' }));
      mistMesh = new T.Mesh(g, m); mistMesh.renderOrder = 5; mistMesh.frustumCulled = false; mistMesh.visible = false; scene.add(mistMesh);
    }
    function shadowUnder() {
      var g = keep(new T.PlaneGeometry(1500, 1000)); g.rotateX(-Math.PI / 2); var m = keep(new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
        vertexShader: 'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: 'varying vec2 p;uniform vec4 uB;void main(){vec2 q=max(vec2(abs(p.x)-uB.x+8.,max(uB.y+8.-p.y,p.y-uB.z-uB.w*p.x+8.)),0.);float d=length(q);gl_FragColor=vec4(.018,.045,.075,.60*exp(-d/15.)*(1.-smoothstep(30.,62.,d)));}' }));
      var q = new T.Mesh(g, m); q.position.y = M.base - .6; q.renderOrder = -1; q.frustumCulled = false; scene.add(q);
    }

    /* ------------------------------------------------ light for the time of day */
    function light(min) {
      var s = sunAt(min), al = s.alt * RAD, az = s.az * RAD, e = Math.sin(az) * Math.cos(al), so = -Math.cos(az) * Math.cos(al);
      var x = e * M.U[0] + so * M.U[1], z = e * M.N[0] + so * M.N[1], y = Math.sin(al), day = sm(-1.5, 9, s.alt), low = 1 - sm(5, 30, s.alt), dusk = 1 - sm(-5, 7, s.alt);
      var c = mix3([1, .955, .87], [1, .60, .32], low * low), sky = mix3(mix3([.965, .975, .985], [1., .90, .86], low * .75), [.36, .43, .62], dusk * .86);
      var v = Math.max(y, .045), q = Math.sqrt(x * x + v * v + z * z); SD = [x / q, v / q, z / q]; SR = 0; sun.color.setRGB(c[0], c[1], c[2]); sun.intensity = 2.75 * day * (1 - .30 * now.mist);
      hemi.color.setRGB(sky[0], sky[1], sky[2]); hemi.groundColor.setRGB(sky[0] * .62, sky[1] * .56, sky[2] * .47); hemi.intensity = 1.72 + .15 * now.mist; fill.intensity = .52 * (.35 + .65 * day);
      U.uSun.value.set(x, y, z).normalize(); U.uSunC.value.set(c[0] * day, c[1] * day, c[2] * day); U.uSky.value.set(sky[0], sky[1], sky[2]); U.uDusk.value = dusk;
    }
    var SD = [0, 1, 0], SR = 0, SX = 0, SZ = 0;
    function shade() {
      var a = Math.max(1, aspect()), r = C.d < 300 ? 235 : C.d < 560 ? 340 : C.d * .27 * a > 520 ? 672 : 480, x = r > 600 ? 0 : clamp(Math.round(C.x / 60) * 60, r - M.hx - 40, M.hx + 40 - r), z = r > 600 ? 0 : Math.round(C.z / 40) * 40; if (r > 600) x = 0;
      if (r === SR && x === SX && z === SZ) return; SR = r; SX = x; SZ = z;
      sun.target.position.set(x, 0, z); sun.target.updateMatrixWorld(); sun.position.set(x + SD[0] * 900, SD[1] * 900, z + SD[2] * 900); var h = Math.min(r, 430); sc.left = -r; sc.right = r; sc.top = h; sc.bottom = -h; sc.near = 200; sc.far = 1700; sc.updateProjectionMatrix(); sun.shadow.normalBias = .1 + r * .0007; renderer.shadowMap.needsUpdate = true;
    }

    /* ------------------------------------------------ cameras */
    var C = { x: 0, y: 0, z: 0, az: 0, el: .5, d: 800 }, G = null, F0 = null, gt = 0, zoom = 1;
    var VIEWS = { whole: { p: [0, 0, 0], az: 27, el: 25, x0: -1, x1: 1 }, tower: { p: [-118, 72, -190], az: 30, el: 13, d: 520, k: .92 }, north: { p: [-455, 14, 30], az: 44, el: 17, d: 640, k: 1.35 }, central: { p: [418, 16, -8], az: 52, el: 14, d: 500, k: 1.3 }, above: { p: [0, 0, 0], az: 0, el: 76, x0: -1, x1: 1 } };
    var SPOTS = { north: { az: 38, el: 20, d: 270, o: [6, -6, 4] }, npier: { az: 58, el: 17, d: 330, o: [0, -8, 10] }, centre: { az: 24, el: 15, d: 440, o: [-6, 48, -40] }, central: { az: 36, el: 19, d: 250, o: [-10, -5, 0] }, cpier: { az: 58, el: 17, d: 300, o: [0, -6, -40] }, beach: { az: -28, el: 16, d: 270, o: [0, 2, -14] }, south: { az: 40, el: 18, d: 260, o: [-30, 0, -10] } };
    function aspect() { return Math.max(.3, (wrap.clientWidth || 1) / (wrap.clientHeight || 1)); }
    function viewCam(n) {
      var v = VIEWS[n] || VIEWS.whole, as = aspect(); if (n === 'tower' && as < 1.25) v = { p: [-112, 38, -128], az: 30, el: 20, d: 640, k: 1 };  /* a phone: further back, so the sea is in it as well */
      var c = { x: v.p[0], y: v.p[1], z: v.p[2], az: v.az * RAD, el: v.el * RAD, d: v.d ? v.d * Math.max(1, (v.k || 1.45) / as) : 0 };
      if (!v.d) { if (as < 1.25 && n !== 'above') { c.el = 44 * RAD; } for (var k = 0; k < 6; k++) c.d = fit(c, as, v.x0 * M.hx, v.x1 * M.hx); }
      return c;
    }
    function fit(c, as, X0, X1) {            /* distance at which the whole block, Tower and all, just fits */
      var lo = 200, hi = 6200, th = Math.tan(cam.fov * RAD / 2), k, i, ca = Math.cos(c.az), sa = Math.sin(c.az), ce = Math.cos(c.el), se = Math.sin(c.el), Q = [], x, y, z, dep, rx, uy;
      [X0, X1].forEach(function (x) { Q.push([x, M.base, M.back], [x, 40, M.back], [x, M.base, M.f(x)], [x, 12, M.f(x)]); }); Q.push([M.tower[0], M.tower[1] + 158, M.tower[2]]);
      function see(q, d) { x = q[0] - c.x; y = q[1] - c.y; z = q[2] - c.z; dep = d - (x * sa * ce + y * se + z * ca * ce); rx = (x * ca - z * sa) / dep; uy = (-x * sa * se + y * ce - z * ca * se) / dep; }
      for (k = 0; k < 28; k++) {
        var d = (lo + hi) / 2, ok = true;
        for (i = 0; i < Q.length; i++) { see(Q[i], d); if (dep < 1 || Math.abs(rx) > th * as * .965 || Math.abs(uy) > th * .94) { ok = false; break; } }
        if (ok) hi = d; else lo = d;
      }
      /* slide the aim so the space round the block is even */
      var l = 9, r = -9, b = 9, t = -9; d = hi;
      for (i = 0; i < Q.length; i++) { see(Q[i], d); l = Math.min(l, rx); r = Math.max(r, rx); b = Math.min(b, uy); t = Math.max(t, uy); }
      var mx = (l + r) / 2 * d, my = (b + t) / 2 * d; c.x += ca * mx - sa * se * my; c.z += -sa * mx - ca * se * my; c.y += ce * my;
      return hi;
    }
    function spotCam(id) { var s = SPOTS[id], p = M.marks[id]; if (!s || !p) return null; return { x: p[0] + s.o[0], y: p[1] + s.o[1], z: p[2] + s.o[2], az: s.az * RAD, el: s.el * RAD, d: s.d * Math.max(1, 1.3 / aspect()) }; }
    function goal(c, cut) { if (!c) return; zoom = 1; if (cut || still.matches) { C = c; G = null; } else { F0 = { x: C.x, y: C.y, z: C.z, az: C.az, el: C.el, d: C.d }; G = c; gt = 0; } kick(); }
    var asked = false; function setView(n) { if (!VIEWS[n]) return; asked = true; viewName = n; spotId = null; if (ready) { ring(); goal(viewCam(n)); } }
    function pickSpot(id) { if (id && !SPOTS[id]) return; spotId = id || null; if (!id) viewName = first || 'whole'; if (ready) { ring(); goal(home()); } }
    function home() { return spotId ? spotCam(spotId) : viewCam(viewName); }
    function turn(da, de) { G = null; C.az = clamp(C.az + da, -3, 3); C.el = clamp(C.el + de, 9 * RAD, 80 * RAD); moved = true; kick(); }
    function slide(px) {             /* move along the shore, keeping the same distance from it */
      G = null; var k = 2 * C.d * Math.tan(cam.fov * RAD / 2) / (wrap.clientHeight || 1), c = Math.cos(C.az), x = clamp(C.x - px * k * (Math.abs(c) < .3 ? (c < 0 ? -.3 : .3) : c), -M.hx + 40, M.hx - 40); C.z += shore(x) - shore(C.x); C.x = x; moved = true; kick();
    }
    function zoomBy(f) { G = null; C.d = clamp(C.d * f, 90, maxD()); moved = true; kick(); }
    var moved = false; function maxD() { return viewCam('whole').d * 1.15; }
    function place() {
      var ce = Math.cos(C.el), x = C.x + C.d * Math.sin(C.az) * ce, y = C.y + C.d * Math.sin(C.el), z = C.z + C.d * Math.cos(C.az) * ce, i, g;
      if (Math.abs(x) < M.hx && z > M.back && z < M.f(x)) { g = Math.max(over(x, z), now.tide * M.vf) + 6; if (y < g) y = g; } /* never under the ground */
      cam.position.set(x, y, z); cam.lookAt(C.x, C.y, C.z); cam.near = Math.max(4, C.d * .08); cam.far = C.d + 1700; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    }

    /* ------------------------------------------------ numbered markers */
    function markers() {
      (opt.spots || []).forEach(function (s) {
        if (!M.marks[s.id]) return;
        var b = css(doc.createElement('button'), { position: 'absolute', left: '0', top: '0', width: '46px', height: '46px', margin: '0', padding: '0', border: '0', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: still.matches ? 'none' : 'opacity .25s', touchAction: 'pan-y', WebkitTapHighlightColor: 'transparent', willChange: 'transform' });
        var d = css(doc.createElement('span'), { display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box', width: '34px', height: '34px', borderRadius: '50%', border: '3px solid #fff', background: '#32B4AF', color: '#0E2131', font: '700 17px/1 Barlow, "Helvetica Neue", Arial, sans-serif', pointerEvents: 'none' });
        b.type = 'button'; b.setAttribute('aria-label', s.label || (s.n + ', ' + LABEL[s.id])); b.setAttribute('aria-pressed', 'false'); d.textContent = s.n; b.appendChild(d); wrap.appendChild(b);
        b.addEventListener('click', function () { if (opt.onpick) opt.onpick(s.id); });
        marks.push({ id: s.id, b: b, d: d, on: 1 });
      });
      ring();
    }
    function ring() { marks.forEach(function (m) { var on = m.id === spotId; m.d.style.boxShadow = on ? '0 0 0 4px #F2B233' : 'none'; m.b.style.zIndex = on ? 2 : 1; m.b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
    function over(x, z) { var i = ((x + M.hx) / (2 * M.hx) * M.ow) | 0, j = Math.floor((z - M.back) / (M.zmax - M.back) * M.oh); return i < 0 || j < 0 || i >= M.ow || j >= M.oh ? -99 : M.OC[j * M.ow + i] / 4; }
    var v3 = null;
    function putMarks() {
      v3 = v3 || new T.Vector3(); var W = wrap.clientWidth, H = wrap.clientHeight;
      marks.forEach(function (m) {
        var p = M.marks[m.id], c = cam.position, hide = false, k; v3.set(p[0], p[1], p[2]).project(cam); var x = (v3.x * .5 + .5) * W, y = (.5 - v3.y * .5) * H;
        if (v3.z > 1 || x < 20 || y < 20 || x > W - 20 || y > H - 20) hide = true;
        for (k = 1; k < 90 && !hide; k++) { var t = k * 2.5, dx = c.x - p[0], dy = c.y - p[1], dz = c.z - p[2], l = Math.sqrt(dx * dx + dy * dy + dz * dz); if (t > l) break; if (t > 8 && over(p[0] + dx / l * t, p[2] + dz / l * t) > p[1] + dy / l * t + .5) hide = true; }
        m.b.style.transform = 'translate(' + (x - 23).toFixed(1) + 'px,' + (y - 23).toFixed(1) + 'px)';
        if (m.on !== !hide) { m.on = !hide; m.b.style.opacity = hide ? '0' : '1'; m.b.style.pointerEvents = hide ? 'none' : 'auto'; m.b.tabIndex = hide ? -1 : 0; if (hide) { m.b.setAttribute('aria-hidden', 'true'); if (m.b.matches(':focus')) { var cv = wrap.querySelector('canvas'); if (cv) cv.focus({ preventScroll: true }); } } else m.b.removeAttribute('aria-hidden'); }
      });
    }

    /* ------------------------------------------------ hands */
    function observe() {
      var pt = {}, n = 0, pinch = 0;
      function gap() { var k = Object.keys(pt); return Math.hypot(pt[k[0]].x - pt[k[1]].x, pt[k[0]].y - pt[k[1]].y); }
      listeners(cv, 'pointerdown', function (e) { if (e.pointerType === 'mouse' && e.button) return; pt[e.pointerId] = { x: e.clientX, y: e.clientY }; n = Object.keys(pt).length; try { cv.setPointerCapture(e.pointerId); } catch (x) {} if (n === 2) pinch = gap(); cv.style.cursor = 'grabbing'; });
      listeners(cv, 'pointermove', function (e) {
        var p = pt[e.pointerId]; if (!p) return; var dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
        if (n === 1) { if (e.shiftKey) slide(dx); else turn(-dx * .0052, dy * .0038); } else if (n === 2) { var g = gap(); if (pinch && g) zoomBy(pinch / g); pinch = g; slide(dx / 2); }
      });
      function up(e) { delete pt[e.pointerId]; n = Object.keys(pt).length; pinch = n === 2 ? gap() : 0; if (!n) cv.style.cursor = 'grab'; }
      listeners(cv, 'pointerup', up); listeners(cv, 'pointercancel', up); listeners(cv, 'lostpointercapture', up);
      listeners(wrap, 'wheel', function (e) { if (!e.ctrlKey) return; e.preventDefault(); zoomBy(Math.exp(clamp(e.deltaY, -20, 20) * .01)); }, { passive: false });
      listeners(cv, 'keydown', function (e) {
        var k = e.key, s = .09; if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.shiftKey && (k === 'ArrowLeft' || k === 'ArrowRight')) slide(k === 'ArrowLeft' ? 60 : -60); else if (k === 'ArrowLeft') turn(-s, 0); else if (k === 'ArrowRight') turn(s, 0); else if (k === 'ArrowUp') turn(0, s * .7); else if (k === 'ArrowDown') turn(0, -s * .7); else if (k === '+' || k === '=') zoomBy(.9); else if (k === '-' || k === '_') zoomBy(1.11); else return;
        e.preventDefault();
      });
      listeners(doc, 'visibilitychange', function () { if (!doc.hidden) kick(); });
      if (still.addEventListener) listeners(still, 'change', kick);
      if (win.IntersectionObserver) { var io = new win.IntersectionObserver(function (l) { if (!el.isConnected) { stop(); return; } seen = l[l.length - 1].isIntersecting; if (seen) kick(); }); io.observe(wrap); offs.push(function () { io.disconnect(); }); }
      if (win.ResizeObserver) { var ro = new win.ResizeObserver(function () { resize(); }); ro.observe(wrap); offs.push(function () { ro.disconnect(); }); }
    }

    /* ------------------------------------------------ drawing */
    var W0 = 0, H0 = 0, last = 0, lastDraw = 0, need = true, lit = null, shown = -1;
    function resize() {
      if (dead || !renderer) return; var w = wrap.clientWidth, h = wrap.clientHeight; if (!w || !h) return; if (w === W0 && h === H0) return;
      renderer.setPixelRatio(Math.min(win.devicePixelRatio || 1, phone || w < 600 ? 1.5 : 2)); renderer.setSize(w, h, false); css(cv, { width: '100%', height: '100%' });
      cam.aspect = w / h; W0 = w; H0 = h; if (ready) { if (!moved) { C = home(); G = null; } kick(); if (seen && !doc.hidden) frame(last, true); }
    }
    function kick() { need = true; if (!raf && !dead && ready && seen && !doc.hidden) { last = 0; raf = win.requestAnimationFrame(loop); } }
    function loop(t) { raf = 0; if (dead) return; if (!el.isConnected) { stop(); return; } if (!seen || doc.hidden) return; var more = frame(t); if (more || !still.matches) raf = win.requestAnimationFrame(loop); }
    function frame(t, force) {
      var dt = last ? Math.min(.05, (t - last) / 1000) : .016, busy = false; if (last && !need && !force && t - lastDraw < 30) return true; if (last) dt = Math.min(.08, (t - last) / 1000); last = t || last;
      ['tide', 'mist', 'time'].forEach(function (k) { var a = now[k], b = want[k], e = k === 'time' ? 1.5 : .004; if (a === b) return; if (still.matches || Math.abs(a - b) < e) now[k] = b; else { now[k] = a + (b - a) * (1 - Math.exp(-dt * (k === 'time' ? 9 : k === 'mist' ? 3 : 4))); busy = true; } if (k !== 'tide') dirtyLight = true; });
      if (G) { moved = false; gt = Math.min(1, gt + dt / 1.25); var s = gt * gt * gt * (gt * (gt * 6 - 15) + 10); ['x', 'y', 'z', 'az', 'el', 'd'].forEach(function (k) { C[k] = F0[k] + (G[k] - F0[k]) * s; }); C.d *= 1 + .10 * Math.sin(Math.PI * gt); if (gt >= 1) { C = G; G = null; } else busy = true; }
      if (!still.matches) U.uT.value = (U.uT.value + dt) % 6000;
      U.uL.value = now.tide * M.vf; U.uMist.value = now.mist; mistMesh.visible = now.mist > .01;
      counts.forEach(function (c) { var l = U.uL.value + .1, a = 0, b = c.y.length; while (a < b) { var m = (a + b) >> 1; if (c.y[m] > l) a = m + 1; else b = m; } if (c.shut && isShut) a = 0; if (c.m[0].count !== a) { c.m.forEach(function (m) { m.count = a; }); renderer.shadowMap.needsUpdate = true; } });
      if (dirtyLight) { light(now.time); dirtyLight = false; }
      place(); shade();
      var lim = (phone ? 210 : 250) * clamp(H0 * renderer.getPixelRatio() / 900, .6, 1.5), p = cam.position;
      cells.forEach(function (c) { var dx = Math.max(c.x0 - p.x, 0, p.x - c.x1), dy = p.y - c.c.y, dz = p.z - c.c.z, near = Math.sqrt(dx * dx + dy * dy + dz * dz) < lim * c.k; if (c.a.visible !== near) { c.a.visible = near; c.b.visible = !near; } });
      renderer.render(scene, cam); putMarks(); lastDraw = t; need = busy; return busy;
    }
    function stop() {
      if (dead) return; dead = true; ready = api.ready = false; if (raf) win.cancelAnimationFrame(raf); offs.forEach(function (f) { f(); }); offs = [];
      trash.forEach(function (o) { if (o.dispose) o.dispose(); }); trash = [];
      if (renderer) { if (sun && sun.shadow.map) sun.shadow.map.dispose(); renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss(); renderer = null; }
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap); scene = null; M = null; marks = []; cells = []; counts = [];
    }
    api._cam = function (c) { if (c) { for (var k in c) C[k] = c[k]; G = null; moved = true; kick(); } return C; };
    api._info = function () { return renderer.info.render; };
    return api;
  }
  window.Seafront3D = { make: make, sun: sunAt };
})();

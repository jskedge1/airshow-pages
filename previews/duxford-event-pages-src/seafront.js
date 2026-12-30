/* The new Seafront page: the 3D beach, its tide chart and controls, and the parts that come over from the live page.
   The model and the 3D drawing are in seafront-3d/. The tide heights are Jack's own, from the live page's seafront map. */
(function () {
  var D = document, P = window.EV_DATA && EV_DATA.sea, FROM = 540, TO = 1260; if (!P) return;
  function hm(m) { m = Math.round(m); return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + m % 60).slice(-2); }
  function level(d, m) { var c = d.curve, i = m / 10, a = Math.floor(i); return a < 0 ? c[0] : a >= c.length - 1 ? c[c.length - 1] : c[a] + (c[a + 1] - c[a]) * (i - a); }
  function beach(h) {
    var f = Math.pow(Math.max(0, Math.min(1, (P.beach.Hw - h) / (P.beach.Hw - P.beach.Lw))), P.beach.p);
    return f < .03 ? 'no beach' : f < .14 ? 'a narrow strip of beach' : f < .35 ? 'some beach' : f < .62 ? 'plenty of beach' : 'lots of beach';
  }
  function init() {
    var box = D.getElementById('beach3d'); if (!box || box.sbReady) return; box.sbReady = true;
    function $(s) { return box.querySelector(s); }
    function $$(s) { return [].slice.call(box.querySelectorAll(s)); }
    var first = window.matchMedia('(max-width:640px)').matches ? P.phone : 'whole', st = { d: 0, m: 870, mist: 0, spot: null, view: first }, S = null, pic = $('.sb-pic'), rng = $('.sb-r');

    /* the map and the kit list come from the live page, with their own scripts still running them */
    var sf = D.querySelector('sf-command');
    if (sf) {
      D.getElementById('sbMap').appendChild(sf);
      if (sf.shadowRoot && !sf.shadowRoot.querySelector('#sbOnly')) {  /* the map only: the tides and the beach have moved into the 3D section */
        var c = D.createElement('style'); c.id = 'sbOnly'; c.textContent = '.l1-below,.foot{display:none!important}.l1-bot{visibility:hidden!important;pointer-events:none;height:0!important;min-height:0!important;padding:0!important;overflow:hidden;border:0!important;bottom:0!important}.l1-stage{margin:0!important}:host{margin:0!important}@media(min-width:981px){.l1-stage{height:640px!important}.l1-left{max-height:calc(100% - 116px)!important}.l1-stage .mp-hud .attr{bottom:14px!important}}'; sf.shadowRoot.appendChild(c);
        var sub = sf.shadowRoot.querySelector('.l1-top .sub'); if (sub) sub.textContent = 'Tap a number to see each spot, or answer the three questions.';
        window.dispatchEvent(new Event('resize'));
      }
    }

    function fly(i) { var s = (window.SW_SHOWS || [])[i]; return P.fly[i] || (s ? [s.fly[0][0], s.fly[s.fly.length - 1][1]] : [780, 1020]); }
    function x(m) { return (m - FROM) / (TO - FROM) * 100; }
    function chart() {
      var d = P.days[st.d], f = fly(st.d), y = function (h) { return 92 - (h - P.y[0]) / (P.y[1] - P.y[0]) * 84; }, p = '';
      for (var m = FROM; m <= TO; m += 10) p += (p ? 'L' : 'M') + (x(m) * 10).toFixed(1) + ' ' + y(level(d, m)).toFixed(1);
      $('.sb-svg').innerHTML = '<rect x="' + x(f[0]) * 10 + '" y="0" width="' + (x(f[1]) - x(f[0])) * 10 + '" height="100" fill="#6950A1" opacity=".55"/><path d="' + p + 'L1000 100L0 100Z" fill="#32B4AF" opacity=".38"/><path d="' + p + '" fill="none" stroke="#5FD6D0" stroke-width="3" vector-effect="non-scaling-stroke"/>';
      $('.sb-fl').style.left = x((f[0] + f[1]) / 2) + '%';
      $('.sb-ev').innerHTML = d.ev.filter(function (e) { return e.m >= FROM + 20 && e.m <= TO - 5; }).map(function (e) {
        var at = x(e.m); return '<i class="' + (at > 88 ? 'r' : at < 12 ? 'l' : '') + (e.t === 'High' ? ' up' : ' dn') + '" style="left:' + at + '%;top:' + y(e.h) + '%">' + e.t + ' ' + hm(e.m) + '</i>';
      }).join('');
      $$('[data-day]').forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === st.d)); });
    }
    function draw() {
      var d = P.days[st.d], h = level(d, st.m), at = d.ev.filter(function (e) { return Math.abs(e.m - st.m) <= 7; })[0], next = d.ev.filter(function (e) { return e.m > st.m; })[0], way = at ? at.t + ' tide' : (next ? next.t === 'High' : d.ev[d.ev.length - 1].t === 'Low') ? 'The tide is coming in' : 'The tide is going out';
      $('.sb-t').textContent = hm(st.m); $('.sb-now strong').textContent = way;
      $('.sb-now small').textContent = 'The sea is at about ' + h.toFixed(1) + ' m, so I would expect ' + beach(h) + '.' + (P.shut && st.m >= fly(st.d)[0] - 30 && st.m <= fly(st.d)[1] ? ' ' + P.shut : '');
      rng.value = st.m; rng.setAttribute('aria-valuetext', hm(st.m) + '. ' + way + ', ' + beach(h));
      $('.sb-line').style.left = x(st.m) + '%';
      if (S) { S.tide(h); S.time(st.m); if (S.shut) S.shut(!!P.shut && st.m >= fly(st.d)[0] - 30 && st.m <= fly(st.d)[1]); }
    }
    function spot(id, tell) {
      st.spot = id;
      $$('.sp').forEach(function (c) { var on = c.getAttribute('data-n') === id, b = c.querySelector('button'); c.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); if (small.matches) b.setAttribute('aria-expanded', String(on)); else b.removeAttribute('aria-expanded'); });
      if (S && tell) S.spot(id);
      if (tell) press('data-view', null);
    }
    function press(a, v) { $$('[' + a + ']').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute(a) === v)); }); }
    var small = window.matchMedia('(max-width:640px)');

    rng.min = FROM; rng.max = TO; rng.step = 5;
    rng.addEventListener('input', function () { stop(); st.m = +rng.value; draw(); });
    $$('[data-day]').forEach(function (b, i) { b.addEventListener('click', function () { st.d = i; chart(); draw(); }); });
    $$('[data-mist]').forEach(function (b) { b.addEventListener('click', function () { st.mist = +b.getAttribute('data-mist'); press('data-mist', b.getAttribute('data-mist')); $('.sb-mt').textContent = b.getAttribute('data-say'); if (S) S.mist(st.mist); }); });
    $$('[data-view]').forEach(function (b) { b.addEventListener('click', function () { st.view = b.getAttribute('data-view'); spot(null); press('data-view', st.view); if (S) { S.spot(null); S.view(st.view); } }); });
    $$('.sp button').forEach(function (b) { b.addEventListener('click', function (e) { spot(b.parentNode.getAttribute('data-n'), true); if (!small.matches) see(e); }); });
    function see(e) { if (e && e.detail === 0) rng.focus({ preventScroll: true });  /* by keyboard: the focus goes up with the page */
      var r = pic.getBoundingClientRect(), top = EV.barHeight ? EV.barHeight() : 0; if (r.top < top - 80 || r.top > window.innerHeight * .5) EV.scroll({ top: r.top + window.pageYOffset - top - 12, behavior: 'smooth' }); }
    var timer = null, play = $('.sb-play');
    function stop() { clearInterval(timer); timer = null; play.textContent = 'Play the day'; }
    play.addEventListener('click', function () {
      if (timer) { stop(); return; }
      if (st.m >= TO) { st.m = FROM; draw(); } play.textContent = 'Pause';
      timer = setInterval(function () { if (!box.isConnected || !box.offsetHeight) { stop(); return; } st.m += 5; if (st.m >= TO) { st.m = TO; stop(); } draw(); }, 90);
    });
    /* a day box under the model sends its day up to the chart */
    [].forEach.call(D.querySelectorAll('[data-seaday]'), function (b) { b.addEventListener('click', function (e) { st.d = +b.getAttribute('data-seaday'); chart(); draw(); see(e); }); });

    /* the 3D files are only fetched once the section is on screen */
    function script(name, has) { return new Promise(function (ok, no) { if (has()) { ok(); return; } var s = D.createElement('script'); s.src = name; s.onload = ok; s.onerror = no; (D.head || D.documentElement).appendChild(s); }); }
    function fail() { S = null; box.classList.add('sb-flat'); $('.sb-load').hidden = false; $('.sb-load').textContent = 'The 3D seafront could not load here, so this is a picture of it. The tide times still work.'; }
    var asked = false;
    function start() {
      if (asked) return; asked = true; $('.sb-load').hidden = false;
      script('duxford-event-pages-src/seafront-3d/three-lite.js', function () { return !!window.THREE; }).then(function () { return script(P.base + 'seafront-3d.js', function () { return !!window.Seafront3D; }); }).then(function () {
        S = window.Seafront3D.make($('.sb-gl'), { base: P.base, spots: P.spots, start: first, onpick: function (id) { spot(id, true); }, onfail: fail,
          onready: function () { box.classList.add('sb-on'); $('.sb-load').hidden = true; S.mist(st.mist); if (st.spot) S.spot(st.spot); else if (st.view !== first) S.view(st.view); draw(); } });
        draw();
      }).catch(fail);
    }
    if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (e) { if (e.some(function (q) { return q.isIntersecting; })) { io.disconnect(); start(); } }, { rootMargin: '200px' }); io.observe(pic); } else start();
    function size() { if (S && box.isConnected && box.offsetHeight) S.resize(); }
    function turn() { spot(st.spot); }
    window.addEventListener('resize', size); if (small.addEventListener) small.addEventListener('change', turn);
    /* on the Wix site a visitor can leave without a full reload, so everything is let go once the page has gone */
    var here = setInterval(function () {
      if (box.isConnected) return;
      clearInterval(here); stop(); asked = true; window.removeEventListener('resize', size); if (small.removeEventListener) small.removeEventListener('change', turn); if (S) S.stop(); S = null;
    }, 4000);
    press('data-view', first); chart(); draw(); spot(null); E3 = { state: st, api: function () { return S; } };
  }
  var E3; window.EV_SEA = function () { return E3; };
  (window.EV_LIVE = window.EV_LIVE || []);
  function go() { if (window.EV && EV.ready) init(); else setTimeout(go, 40); }
  go();
})();

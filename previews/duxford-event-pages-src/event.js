/* Runs before every other script on the page, so a link to another section is caught here first and opens the
   right page. The older scripts were written for one long page with tabs. */
(function () {
  var D = document, DATA = window.EV_DATA, E = window.EV = { pass: false, ready: false };
  var views = {}, home = {};
  DATA.views.forEach(function (v) { views[v.id] = v; (v.panels || []).forEach(function (p) { home[p] = v.id; }); });
  E.views = views;

  /* the live transport look (build.py puts its two scripts in EV_LIVE): first in the queue, as on the live page */
  D.addEventListener('DOMContentLoaded', function () { (window.EV_LIVE || []).forEach(function (f) { f(); }); });

  /* which page does this address belong to? */
  E.find = function (id) {
    if (!id) return null;
    if (views[id]) return { view: id };
    if (id === 'phSun') return { view: 'photography', to: 'sunDial' };
    if (id === 'phCreative') return { view: 'photography', to: 'creative' };
    var bare = id.replace(/^(f|t|fb)-/, '');
    if (home[bare]) return { view: home[bare] };
    if (DATA.gone[bare]) return { view: DATA.gone[bare] };
    var el = D.getElementById(id), box = el && el.closest('.ev-view');
    if (box) return { view: box.getAttribute('data-view'), to: id };
    var fold = el && el.closest('.fold');
    if (fold) return { view: home[fold.id.slice(2)], to: id };
    return null;
  };

  /* keep the address for later: the older scripts would try to scroll to it */
  E.start = (location.hash || '').slice(1);
  try { E.start = decodeURIComponent(E.start); } catch (e) {}
  try { if (E.start) history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
  try { history.scrollRestoration = 'manual'; } catch (e) {}

  /* on the Wix site a visitor can move to another page without a full reload. Once this page is gone, it keeps out of the way */
  E.live = function () { var m = D.getElementById('evMain'); return !!m && m.isConnected; };

  function stop(e) { e.preventDefault(); e.stopImmediatePropagation(); }
  window.addEventListener('click', function (e) {
    var t = e.target;
    if (E.pass || !E.go || !t || !t.closest || !E.live()) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    var mine = t.closest('[data-evpage]');
    if (mine) { stop(e); E.go(mine.getAttribute('data-evpage'), mine.getAttribute('data-evpage-to')); return; }
    var old = t.closest('[data-goto],[data-nz-go],.tab[aria-controls]');
    if (old) {
      var hit = E.find(old.getAttribute('data-goto') || old.getAttribute('data-nz-go') || old.getAttribute('aria-controls'));
      if (hit) { stop(e); E.go(hit.view, hit.to); }
      return;
    }
    var a = t.closest('a[href^="#"]');
    if (a) {
      var id = a.getAttribute('href').slice(1); if (id === 'evMain') { stop(e); var h1 = D.querySelector('#v-' + E.now + ' h1'); if (h1) h1.focus(); return; }
      var f = E.find(id);
      /* links inside the page you are on keep working the way they always have */
      if (f && f.view === E.now && a.closest('.ev-view[data-view="' + E.now + '"] .ev-slot')) return;
      if (f) { stop(e); E.go(f.view, f.to); }
    }
  }, true);

  /* the framed parts ask for another section by message */
  window.addEventListener('message', function (e) {
    if (!e.data || e.data.type !== 'rfyGoto' || !E.go || !E.live()) return;
    var ours = [].some.call(D.querySelectorAll('iframe.rfy-frame'), function (f) { return f.contentWindow === e.source; });
    var hit = ours && E.find(String(e.data.id));
    if (hit) { e.stopImmediatePropagation(); E.go(hit.view, hit.to); }
  });

  /* older scripts scroll a heading to the very top, which would put it under the fixed bars */
  E.scroll = window.scrollTo.bind(window);
  window.scrollTo = function (a, b) {
    var h = E.barHeight && E.live() ? E.barHeight() : 0;
    if (a && typeof a === 'object') {
      var o = {}; for (var k in a) o[k] = a[k];
      if (o.top > 0) o.top = Math.max(0, o.top - h);
      return E.scroll(o);
    }
    return E.scroll(a, b > 0 ? Math.max(0, b - h) : b);
  };
})();
/* ===== SPLIT ===== */
(function () {
  var D = document, E = window.EV, DATA = window.EV_DATA;
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || D).querySelectorAll(s)); }
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var top = D.getElementById('evTop');
  /* the site's own menu is fixed above our bar in Wix, and the site moves our bar down by that much, so both count */
  E.barHeight = function () { return top ? top.offsetHeight + (parseFloat(getComputedStyle(top).top) || 0) : 0; };
  function setBar() { D.documentElement.style.setProperty('--ev-bar', (top ? top.offsetHeight : 0) + 'px'); }

  /* ---------- put each piece of the live page in its new place ---------- */
  function slot(name) { return $('[data-slot="' + name + '"]'); }
  function put(name, el) { var s = slot(name); if (s && el) s.appendChild(el); }
  function assemble() {
    $$('.ev-view').forEach(function (v) {
      var s = $('[data-slot="panels"]', v), d = E.views[v.getAttribute('data-view')]; if (!s) return;
      d.panels.forEach(function (p) { var f = D.getElementById('f-' + p); if (f) s.appendChild(f); });
    });
    var ov = D.getElementById('overview');
    put('calendar', D.getElementById('calGrid')); put('calendar', $('.cal-note', ov));
    ['phShows', 'phCalc', 'phKit', 'phPack', 'phCheck', 'phDl'].forEach(function (id) { put(id, D.getElementById(id)); });

    /* parts of the live page that have a page of their own here. Their scripts still run them */
    put('weather', D.getElementById('wx'));
    var kit = D.getElementById('topTen') || D.getElementById('sfp-kit');
    if (kit && slot('packing')) { kit.hidden = false; kit.removeAttribute('role'); kit.removeAttribute('aria-labelledby'); put('packing', kit); }
    var tries = 0, find = setInterval(function () {  /* the last way home board is drawn a moment after the page */
      var b = $('.lwhb'); if (b && slot('home')) { put('home', b); b.addEventListener('click', function (e) { var c = e.target.closest('[data-id]'); if (!c) return;
        E.go('getting-here', 'explore'); var o = D.querySelector('#parkList button[data-id="' + c.getAttribute('data-id') + '"]'); if (o && o.getAttribute('aria-pressed') !== 'true') o.click(); }); }
      if (b || ++tries > 60) clearInterval(find);
    }, 250);

    /* the short calendar on the overview, from the same list as the full one */
    var list = D.getElementById('evDates');
    if (list && window.SW_SHOWS) window.SW_SHOWS.forEach(function (s) {
      var li = D.createElement('li'), a = D.createElement('a');
      a.href = '#' + (DATA.cal.to || DATA.cal.page); a.setAttribute('data-evpage', DATA.cal.page); if (DATA.cal.to) a.setAttribute('data-evpage-to', DATA.cal.to);
      /* site part X2: navy title bar, coloured line, grey body, lifts when you point at it */
      li.style.setProperty('--op', s.big ? '#D74949' : ['evening', 'finale'].indexOf(s.id) > -1 ? '#6950A1' : '#32B4AF');
      a.className = 'x2';
      a.innerHTML = '<span class="x2-h"><strong></strong>' + DATA.icons.arrow + '</span><b></b><span class="x2-p"></span>';
      $('strong', a).textContent = s.event; $('b', a).textContent = s.day; $('.x2-p', a).textContent = (DATA.cal.lines || {})[s.id] || s.price || '';
      li.appendChild(a); list.appendChild(li);
    });
    if (list && list.children.length && DATA.cal.pick) {  /* the eighth box: help to choose */
      var pick = D.createElement('li'); pick.className = 'ev-pickli';
      pick.innerHTML = '<a class="x2" href="#pick" data-evpage="tickets" data-evpage-to="pick"><span class="x2-h"><strong>Not sure which one?</strong>' + DATA.icons.arrow + '</span><b>Pick your show</b><span class="x2-p">Answer four quick questions and I will suggest one.</span></a>';
      list.appendChild(pick);
    }
    E.countdown();
    D.addEventListener('visibilitychange', function () { if (!D.hidden) E.countdown(); });
    sunMaps();
    gettingHere();
    tidy();
    stay();
    /* tap to open on a phone, always open on anything wider, also when the screen turns */
    var small = window.matchMedia('(max-width:640px)');
    function boxes() { $$('.acd').forEach(function (d) { d.open = !small.matches; $('summary', d).tabIndex = small.matches ? 0 : -1; }); }
    boxes(); if (small.addEventListener) small.addEventListener('change', boxes);
    calculator();
    emptyLineup();
  }

  /* Next show countdown, in whole days by the date in the UK. It moves on after a show's last day and hides after the last show.
     E.countdown('2027-06-20') tries another date. */
  E.countdown = function (iso) {
    var box = D.getElementById('evCount'), list = window.SW_SHOWS || []; if (!box) return;
    var num = function (s) { var p = s.split('-'); return Date.UTC(+p[0], p[1] - 1, +p[2]) / 864e5; };
    var today = num(iso || new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()));
    var s = list.filter(function (x) { return (!x.tbc || DATA.cal.tbc) && num(x.iso) + (x.days || 1) - 1 >= today; })[0];
    box.hidden = !s; if (!s) return;
    var n = num(s.iso) - today;
    $('.ev-count-n b', box).textContent = n > 0 ? n : 'Today';
    $('.ev-count-n span', box).textContent = n > 1 ? 'days to\u00a0go' : n === 1 ? 'day to\u00a0go' : '';
    $('.ev-count-s span', box).textContent = n > 0 ? 'Next show' : 'Show day';
    $('.ev-count-s strong', box).textContent = s.event;
    $('.ev-count-s em', box).textContent = s.day.replace(/ 20\d\d$/, '') + ' ' + s.iso.slice(0, 4);
  };

  /* Getting here: the headings, info boxes, tips and two photo tiles use site parts S6, X1, X2 and C1.
     Every word is read from the live page, whose own boxes are then hidden. The journey planner, fares and last way home are not touched. */
  function gettingHere() {
    var T = D.getElementById('travel'), P = DATA.gh; if (!T || !P) return;
    var I = DATA.icons;
    function el(c, h) { var d = D.createElement('div'); d.className = c; d.innerHTML = h || ''; return d; }
    function txt(e) { return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; }
    function head(title, line, icon, col) {
      var d = el('gh-s6', '<span aria-hidden="true">' + I[icon] + '</span><div><div class="gh-t" role="heading" aria-level="2"></div><p></p></div>');
      d.style.setProperty('--mc', col); $('.gh-t', d).textContent = title;
      if (line) $('p', d).textContent = line; else $('p', d).remove(); return d;
    }
    function x1(title, body, col, icon, on) {
      var d = el('gh-x1', '<div class="gh-bar"><span class="gh-ic" aria-hidden="true">' + (I[icon] || '') + '</span><div class="gh-bt" role="heading" aria-level="3"></div></div><div class="gh-b"></div>');
      d.style.setProperty('--op', col); if (on) d.style.setProperty('--on', on);
      if (!I[icon]) $('.gh-ic', d).textContent = icon;
      $('.gh-bt', d).textContent = title; $('.gh-b', d).innerHTML = body; return d;
    }
    function x2(title, body, col) {
      var d = el('gh-x2', '<div class="gh-bar"><div class="gh-bt" role="heading" aria-level="3"></div></div><div class="gh-b"></div>');
      d.style.setProperty('--op', col); $('.gh-bt', d).textContent = title; $('.gh-b', d).innerHTML = body; return d;
    }
    function row(c, list) { var d = el('gh-row ' + c); list.forEach(function (x) { d.appendChild(x); }); return d; }
    function swap(old, nodes) { nodes.forEach(function (n) { old.parentNode.insertBefore(n, old); }); old.classList.add('gh-gone'); old.style.setProperty('display', 'none', 'important'); }
    function esc(s) { var d = D.createElement('i'); d.textContent = s; return d.innerHTML; }

    /* the live page's phone script turns some navy bars pale. These parts keep one look, so it is told they are done */
    function keep() { $$('.gh-bar,.gh-c1,.gh-cb', T).forEach(function (b) { b.setAttribute('data-jks', '1'); }); }
    var facts = $('.gt-facts', T);
    if (facts) swap(facts, [head('Key places', '', 'pin', '#32B4AF'), row('n5', $$('dl>div', facts).map(function (f, i) {
      var k = (DATA.facts || [['#32B4AF', 'pin'], ['#32B4AF', 'pin'], ['#00703C', 'arrow', '#fff'], ['#1F4FA0', 'P', '#fff'], ['#6950A1', 'swap', '#fff']])[i] || ['#32B4AF', 'pin'];
      return x1(txt($('dt', f)), '<b>' + esc(txt($('dd', f))) + '</b>', k[0], k[1], k[2]);
    }))]);

    var banner = $('.rail-banner', T);
    if ((banner || P.tiles) && facts) { swap(facts, [row('n2 gh-tiles', P.tiles.map(function (p) {
      var old = $('.gt-hero [data-topic="' + p.topic + '"]', T), b = D.createElement('button');
      b.type = 'button'; b.className = 'gh-c1'; b.style.setProperty('--op', p.col);
      b.innerHTML = '<span class="gh-ph"><img alt="" loading="lazy" decoding="async"></span><span class="gh-cb"><span><b></b><small></small></span><i aria-hidden="true">' + I.arrow + '</i></span>';
      $('img', b).src = p.src; $('img', b).alt = p.alt; $('img', b).style.objectPosition = p.pos; if (p.zoom) { $('img', b).style.transformOrigin = p.pos; $('img', b).style.transform = 'scale(' + p.zoom + ')'; }
      $('b', b).textContent = p.title; $('small', b).textContent = p.line;
      b.addEventListener('click', function () { if (old) old.click(); setTimeout(function () { var x = D.getElementById('explore'); if (x) jump(x, false); }, 120); }); return b;
    }))]); if (banner) banner.style.setProperty('display', 'none', 'important'); }

    /* By bus, Routes: the three local buses in the transport box, a navy bar with the bus square and a row for each route.
       The explorer draws this part again on every tap, so it is watched */
    var ex = D.getElementById('explore');
    function buses() {
      $$('.areas', ex).forEach(function (old) {
        if (old.evBus || !/7A, A2B/.test(old.textContent)) return; old.evBus = true;
        var box = el('gh-bus', '<div class="gh-bus-h" data-jks="1"><span aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="13" rx="2"/><path d="M4 11h16M7 17v3M17 17v3M7.500 14h.01M16.500 14h.01"/></svg></span><div role="heading" aria-level="5">Local buses to Duxford</div></div><ul></ul>');
        [].forEach.call(old.children, function (r) {
          var p = txt($('span', r)).split(', '), li = D.createElement('li');
          li.innerHTML = '<b></b><span><strong></strong><small></small></span>';
          $('b', li).textContent = p[1] ? p[0] : p[0].split(' ')[0]; if (!p[1]) $('b', li).className = 'w';
          $('strong', li).textContent = p[1] ? txt($('b', r)) : p[0]; $('small', li).textContent = p[1] ? 'Run by ' + p[1] : txt($('b', r));
          $('ul', box).appendChild(li);
        });
        old.parentNode.insertBefore(box, old); old.style.setProperty('display', 'none', 'important');
      });
    }
    /* By train, Your journey: the train route map in the same transport box */
    function trains() {
      $$('.tr-box', ex).forEach(function (old) {
        var a = $('a.tr-btn', old); if (old.evTr || !a || !/Train route map/.test(old.textContent)) return; old.evTr = true;
        var box = el('gh-bus gh-tr', '<div class="gh-bus-h" data-jks="1"><span aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="13" rx="3"/><path d="M5 10h14M8 20l2-4M16 20l-2-4M9 13h.01M15 13h.01"/></svg></span><div role="heading" aria-level="5">Train route map</div></div>'
          + '<div class="gh-tr-b"><div><strong>Find your train to ' + DATA.place + '</strong><p>Pick your station and I will show you the way.</p><ul>' + DATA.train.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div><a target="_top">Plan my train' + I.arrow + '</a></div><p class="gh-tr-n">These are winter times. The summer ones will be different, so please check before you travel.</p>');
        $('a', box).href = a.href;
        old.parentNode.insertBefore(box, old); old.style.setProperty('display', 'none', 'important');
      });
    }
    if (ex) { trains(); new MutationObserver(trains).observe(ex, { childList: true, subtree: true }); }
    if (ex) { buses(); new MutationObserver(buses).observe(ex, { childList: true, subtree: true }); }

    var note = $('.notice .wrap', T);
    if (note) { var said = $$('span', note).pop(); var w = el('wrap'); w.appendChild(row('n1', [x2(txt($('.tag', note)), '<p>' + said.innerHTML + '</p>', '#F2B233')])); swap(note.parentNode, [w]); }

    var ar = $('.arrive .wrap', T);
    if (ar) {
      swap($('.arrive-head', ar), [head(txt($('.arrive-head h2', ar)), txt($('.arrive-head p', ar)), 'clock', '#00A6E2')]);
      $('.arrive-head', ar).remove();  /* the live page's scripts keep showing it again, so it goes altogether */
      $$('.arrive-step:not(.arrive-photo)', ar).forEach(function (s) {
        var n = txt($('.arrive-n', s)), b = x1(txt($('h3', s)), '<p>' + $('p', s).innerHTML + '</p>', '#00A6E2', n); swap(s, [b]);
      });
    }

    var ck = D.getElementById('cpk');
    if (ck) {
      swap($('.cpk-head', ck), [head(txt($('#cpkTitle', ck)), txt($('.cpk-head p', ck)), 'pin', '#1F4FA0')]);
      if ($('.cpk-board', ck)) swap($('.cpk-board', ck), [row('n2 odd', $$('.cpk-r', ck).map(function (r) {
        var c = (r.getAttribute('style') || '').match(/--c:\s*(#\w+)/), col = c && c[1] !== '#13293C' ? c[1] : '#C6C6C6';
        return x1(txt($('.cpk-n', r)), '<p>' + esc(txt($('.cpk-v', r))) + '</p>', col, 'P', /2BA84A|32B4AF|00A6E2|C6C6C6/i.test(col) ? '#0E2131' : '#fff');
      }))]);
      if ($('.cpk-grid', ck)) swap($('.cpk-grid', ck), [row('n3', $$('.cpk-box', ck).map(function (b, i) {
        var s = $('small', b);
        return x2(txt($('h4', b)), '<p>' + esc(txt($('p', b))) + '</p><dl>' + $$('.cpk-t>div', b).map(function (r) { return '<div><dt>' + esc(txt($('span', r))) + '</dt><dd>' + esc(txt($('b', r))) + '</dd></div>'; }).join('') + '</dl>' + (s ? '<p class="sm">' + s.innerHTML + '</p>' : ''), ['#32B4AF', '#6950A1', '#00A6E2'][i]);
      }))]);
    }

    var qs = $('.acc', T);
    if (qs) swap(qs, [head(P.questions, '', 'question', '#D74949'), row('n2 odd', $$('details', qs).map(function (q) { return x2(txt($('summary', q)), '<p>' + $('.body', q).innerHTML + '</p>', '#32B4AF'); }))]);
    keep();
  }

  /* a yellow i box round something already on the page */
  function ybox(title, body, tag) {
    var d = D.createElement('div'); d.className = 'yb';
    d.innerHTML = '<' + (tag || 'h3') + ' class="yb-h"><span class="yb-i" aria-hidden="true">i</span><b></b></' + (tag || 'h3') + '>';
    $('b', d).textContent = title;
    body.classList.add('yb-b'); d.appendChild(body); return d;
  }
  function rest(el, from) { var t = D.createElement('div'); while (from.nextSibling) t.appendChild(from.nextSibling); return t; }

  /* the notes, tips and key boxes in the older sections all become the same yellow i box. Nothing here runs on Getting here */
  function tidy() {
    $$('.ev-re .ns-note').forEach(function (n) { var b = $('b', n); if (b) n.replaceWith(ybox(b.textContent.trim(), rest(n, b))); });
    $$('#watch .ww-note').forEach(function (n) { var b = $('b', n); if (b) n.replaceWith(ybox(b.textContent.trim(), rest(n, b))); });

    /* flightline walk: which shows, then the two facts the words do not give */
    var fx = $('#flightline .fl-facts'), about = fx && fx.nextElementSibling;
    if (fx && about && about.tagName === 'P') {
      var body = D.createElement('div'), dl = D.createElement('dl'); dl.className = 'yb-rows n2';
      $$(':scope > div', fx).slice(2).forEach(function (x) {
        var r = D.createElement('div'), dt = D.createElement('dt'), dd = D.createElement('dd');
        dt.textContent = x.firstElementChild.textContent; dd.textContent = x.lastElementChild.textContent; r.appendChild(dt); r.appendChild(dd); dl.appendChild(r);
      });
      var p = D.createElement('p'); p.innerHTML = about.innerHTML; body.appendChild(p); about.remove();
      var box = ybox('Before you go', body); box.insertBefore(dl, body); fx.replaceWith(box);
    }
    /* good to know, on food and facilities */
    var gh = $('#facilities .sx-gtk-h'), gp = $('#facilities .sx-gtk-p'), g = $('#facilities .gtk2');
    if (gh && g) {
      var gb = D.createElement('div'), place = D.createComment(''); gh.before(place); if (gp) gb.appendChild(gp); gb.appendChild(g);
      var gy = ybox(gh.textContent.trim(), gb); gy.id = 'gtk'; place.replaceWith(gy); gh.remove();
    }
    /* key to symbols, on the line-up */
    var k = $('#lineup .lu-key'), kh = k && $('h2,h3,h4', k);
    if (kh) { var kb = rest(k, kh); k.replaceWith(ybox(kh.textContent.trim(), kb)); kb.classList.add('lu-key'); }
    /* where to stay: search first */
    var q = $('#stay .stay-search'), qh = q && $('h2,h3,h4', q);
    if (qh) { var t = qh.textContent.trim(); qh.remove(); q.before(D.createComment('')); var spot = q.previousSibling; spot.replaceWith(ybox(t, q)); }

    /* Duxford's own shuttle is transport, so it keeps the transport heading */
    var bus = $('#facilities .busbar-text h3');
    if (bus) { bus.classList.add('tv-bar'); bus.innerHTML = '<span class="ic">' + DATA.icons.swap + '</span><span>' + bus.innerHTML + '</span>'; }

    /* places other pages point to */
    var IDS = { flTool: '#flightline .fl-tool', food: '#facilities .food', access: '#facilities .acc' };
    Object.keys(IDS).forEach(function (n) { var e = $(IDS[n]); if (e && !e.id && !D.getElementById(n)) e.id = n; });
  }

  /* the 3D airfield cutout: the shows, dates and times come from the page's own show list */
  function sunMaps() {
    var P = DATA.sun, list = window.SW_SHOWS; if (!P || !list || !window.SunMap) return;
    P.days = list.map(function (s) {
      return { name: s.event + ', ' + s.day, date: s.iso.split('-').map(Number), from: s.gates[0], to: s.gates[1], fly: [s.fly[0][0], s.fly.filter(function (f) { return f[0] < s.gates[1]; }).pop()[1]] };
    });
    var num = function (s) { var p = s.split('-'); return Date.UTC(+p[0], p[1] - 1, +p[2]) / 864e5; };
    var now = num(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()));
    var next = list.filter(function (s) { return num(s.iso) + (s.days || 1) - 1 >= now; })[0];
    P.start = next ? list.indexOf(next) : 0;
    creative((next || list[0]).id);
    $$('[data-sunmap]').forEach(function (b) { window.SunMap.make(b, P); });
    watchMap(P); spotMap(P); packing();
  }

  /* Where to watch: the same eight photo points, on the 3D airfield in place of the drawing. The drawing stays hidden,
     because the live page's own script uses it to fill the photo card and light up the list */
  function watchMap(P) {
    var map = D.getElementById('photoMap'), grid = map && $('.pmap-grid', map); if (!grid || !P.watch) return;
    var box = D.createElement('div'); box.className = 'smap'; grid.parentNode.insertBefore(box, grid); map.classList.add('pm3');
    var Q = {}; for (var k in P) Q[k] = P[k]; for (k in P.watch) Q[k] = P.watch[k];
    function old(n) { return $$('.nz-spot-pin', map).filter(function (g) { return $('text', g).textContent.trim() === n; })[0]; }
    Q.onpick = function (n) { var g = old(n); if (g) g.dispatchEvent(new MouseEvent('click', { bubbles: true })); };
    window.SunMap.make(box, Q);
    var key = $('.pmap-key', map); if (key) {
      box.parentNode.insertBefore(key, grid);
      var last = key.lastElementChild; if (last && /sun/i.test(last.textContent)) last.lastChild.textContent = 'Where the sun is at the time you pick';
      var far = D.createElement('p'); far.className = 'pm3-n'; far.textContent = 'Tap a number to move the dial there. Spots 5, 6 and 7 are outside the fence and further out than this picture goes, so their pins only show the direction.'; key.after(far);
    }
    /* picking from the list moves the pin too */
    new MutationObserver(function () {
      var li = $('.pmap-list>li.nz-on', map), n = li && $('.n', li); if (n) box.sm.pick(n.textContent.trim(), false);
    }).observe(grid, { attributes: true, attributeFilter: ['class'], subtree: true });
  }

  /* the packing list: ticks stay on this device */
  function packing() {
    var box = $('[data-pack]'); if (!box) return;
    var key = 'pack-' + box.getAttribute('data-pack'), all = $$('input', box), got = [];
    try { got = JSON.parse(localStorage.getItem(key)) || []; } catch (e) {}
    function count() { var n = all.filter(function (i) { return i.checked; }).length; $('.pk-n b', box).textContent = n === all.length ? 'All packed' : n + ' of ' + all.length + ' packed'; }
    function save() { try { localStorage.setItem(key, JSON.stringify(all.map(function (i) { return i.checked ? 1 : 0; }))); } catch (e) {} count(); }
    all.forEach(function (i, n) { i.checked = !!got[n]; i.addEventListener('change', save); });
    $('.pk-n button', box).addEventListener('click', function () { all.forEach(function (i) { i.checked = false; }); save(); });
    count();
  }

  /* shows with no photo point map of their own: numbered pins on the 3D picture, joined to the boxes under it */
  function spotMap(P) {
    var box = $('#spotMap'); if (!box || !P.watch) return;
    var Q = {}; for (var k in P) Q[k] = P[k]; for (k in P.watch) Q[k] = P.watch[k];
    var small = window.matchMedia('(max-width:640px)'), cur = '1';  /* on a phone only the chosen box is open */
    function mark(n) {
      cur = n; $$('.sp').forEach(function (c) {
        var on = c.getAttribute('data-n') === n, b = $('button', c); c.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on));
        if (small.matches) b.setAttribute('aria-expanded', String(on)); else b.removeAttribute('aria-expanded');
      });
    }
    mark(cur); if (small.addEventListener) small.addEventListener('change', function () { mark(cur); });
    Q.onpick = mark; window.SunMap.make(box, Q);
    $$('.sp button').forEach(function (b) { b.addEventListener('click', function () { var n = b.parentNode.getAttribute('data-n'); box.sm.pick(n, false); mark(n); }); });
  }

  /* Where to stay: the same places as one list, nearest first, that you can narrow down */
  function stay() {
    var old = D.getElementById('stayGroups'); if (!old) return;
    var KIND = DATA.stay.map(function (k) { return [k[0], new RegExp(k[1], 'i'), k[2], k[3]]; }), items = [];
    $$('.stay-group', old).forEach(function (g) {
      var h = $('h3', g).textContent, k = KIND.filter(function (x) { return x[1].test(h); })[0];
      $$('li', g).forEach(function (li) {
        var s = $('span', li).textContent, m = s.match(/([\d.]+) miles?/) || { index: s.length, 0: '' }, a = $('a', li); if (!a) return;
        var where = s.slice(0, m.index).replace(/,\s*$/, ''), more = s.slice(m.index + m[0].length).replace(/^,\s*/, '');
        if (more && where.toLowerCase().indexOf(more.toLowerCase()) > -1) more = '';
        items.push({ n: $('b', li).textContent, w: where, more: more, full: s, d: m[1] ? +m[1] : /^on (site|the airfield)/i.test(s) ? 0 : null, k: /not a campsite|no tents or touring|expect caravans and lodges/i.test(s) ? ['Holiday parks', null, '#6950A1', 'Holiday park'] : k, u: a.href, s: a.textContent.replace(/[^\w.]+$/, '').trim() });
      });
    });
    if (!items.length || items.length !== $$('li', old).length) return;   /* anything unexpected: leave the live list as it is */
    var miles = items.every(function (x) { return x.d != null; });  /* some shows list addresses, not distances */
    if (!miles) items.forEach(function (x) { x.d = null; x.w = x.full; x.more = ''; });  /* a mix: keep his words whole */
    if (miles) items.sort(function (a, b) { return a.d - b.d; });
    var box = D.createElement('div'); box.className = 'st'; box.id = 'stayFind';
    box.innerHTML = '<h2>Find a place</h2><div class="st-f"><div role="group" aria-label="Type of place"><b>What are you after?</b><span class="st-k"></span></div><div role="group" aria-label="Distance"><b>How far away?</b><span class="st-m"></span></div></div><p class="st-n" role="status"></p><ul class="st-l"></ul>';
    var kind = '', max = 99;
    function chip(to, label, on, fn) { var b = D.createElement('button'); b.type = 'button'; b.textContent = label; b.setAttribute('aria-pressed', String(on)); b.addEventListener('click', function () { $$('button', to).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); fn(); draw(); }); to.appendChild(b); }
    chip($('.st-k', box), 'Everything', true, function () { kind = ''; });
    KIND.filter(function (k) { return items.some(function (x) { return x.k[0] === k[0]; }); }).forEach(function (k) { chip($('.st-k', box), k[0], false, function () { kind = k[0]; }); });
    [['Any distance', 99], ['Within 5 miles', 5], ['Within 10 miles', 10]].forEach(function (x, i) { chip($('.st-m', box), x[0], !i, function () { max = x[1]; }); });
    items.forEach(function (x) {
      var li = D.createElement('li'); li.style.setProperty('--op', x.k[2]); x.li = li;
      li.innerHTML = '<div class="st-h" data-jks="1"><strong></strong></div><div class="st-b"><p class="st-d"><b></b> miles</p><p class="st-w"><b></b><span></span></p><small></small><a target="_blank" rel="noopener">Check availability' + DATA.icons.out + '</a></div>';
      $('strong', li).textContent = x.n; if (!x.d) { $('.st-d', li).remove(); $('.st-b', li).classList.add('nod'); } else { $('.st-d b', li).textContent = x.d; if (x.d === 1) $('.st-d', li).lastChild.textContent = ' mile'; } $('.st-w b', li).textContent = x.w; $('.st-w span', li).textContent = x.more; $('small', li).textContent = x.k[3] + ', opens ' + x.s;
      $('a', li).href = x.u; $('a', li).setAttribute('aria-label', 'Check availability at ' + x.n + ', opens ' + x.s + ' in a new tab'); $('.st-l', box).appendChild(li);
    });
    function draw() {
      var n = 0; items.forEach(function (x) { var on = (!kind || x.k[0] === kind) && (!miles || x.d <= max); x.li.hidden = !on; if (on) n++; });
      $('.st-n', box).textContent = n ? n + (n === 1 ? ' place' : ' places') + (miles ? ', nearest first' : '') : 'Nothing on my list fits that. Try a wider distance.';
    }
    if (!miles) $('.st-m', box).parentNode.remove();
    draw(); old.parentNode.insertBefore(box, old); old.style.setProperty('display', 'none', 'important');
  }

  /* On this page links */
  function jumpTo(v, to) {
    if (to.charAt(0) === '#') { var e = D.querySelector(to); return e && e.offsetHeight ? e : null; }
    var want = to.toLowerCase().replace(/’/g, "'");
    return $$('h2,h3,h4,[role=heading]', v).filter(function (h) { return h.offsetHeight && !h.closest('.ev-next') && h.textContent.trim().toLowerCase().replace(/’/g, "'").replace(/\s+/g, ' ').indexOf(want) === 0; })[0] || null;
  }
  function jumps(v) { $$('.ev-jump button', v).forEach(function (b) { b.parentNode.hidden = !jumpTo(v, b.getAttribute('data-jump')); }); }
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.ev-jump button'); if (!b) return;
    var v = b.closest('.ev-view'), el = jumpTo(v, b.getAttribute('data-jump')); if (!el) return;
    jump(el, true); if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true });
  });

  /* Get creative: the first three cards change with the show */
  function creative(id) {
    if (!$('[data-cr="' + id + '"]')) return;  /* some shows pick by the light, not the date */
    $$('[data-cr]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-cr') === id)); });
    $$('[data-crt]').forEach(function (p) { p.hidden = p.getAttribute('data-crt') !== id; });
  }
  D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-cr]'); if (b) creative(b.getAttribute('data-cr')); });

  /* the row of photos on the overview */
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-roll]'); if (!b) return;
    var ul = $('ul', b.closest('.ev-roll')), one = ul.firstElementChild;
    ul.scrollBy({ left: b.getAttribute('data-roll') * (one.offsetWidth + 16), behavior: calm ? 'instant' : 'smooth' });
  });

  /* line-up: no row of noughts or key to symbols until something is announced */
  function emptyLineup() {
    var n = D.getElementById('luTotal'), L = D.getElementById('lineup'); if (!n || !L) return;
    var g = D.getElementById('luGroups');  /* cancelled aircraft are listed but not counted, so look at the list too */
    function set() { L.classList.toggle('lu-none', n.textContent.trim() === '0' && !g.children.length); }
    set(); [n, g].forEach(function (x) { new MutationObserver(set).observe(x, { childList: true, characterData: true, subtree: true }); });
    /* the page draws the show buttons again on every choice, so keep the keyboard on the one you picked */
    var s = D.getElementById('luShows');
    if (s) s.addEventListener('click', function () { setTimeout(function () { var b = $('[aria-pressed=true]', s); if (b && !s.contains(D.activeElement)) b.focus({ preventScroll: true }); }, 0); });
  }

  /* the settings calculator: a short copy of the answer stays in view beside the choices on a phone */
  function calculator() {
    var out = D.getElementById('calcOut'), form = $('#phCalc .calc-form'); if (!out || !form) return;
    /* it has its own look here, so it drops the travel tabs' look */
    form.parentNode.classList.remove('sw-tabs', 'sw-calc');
    $$('.xd-tt-tabs', form).forEach(function (x) { x.classList.remove('xd-tt-tabs'); });
    var bar = D.createElement('div'); bar.className = 'ev-read'; bar.setAttribute('aria-hidden', 'true');
    form.parentNode.insertBefore(bar, form);
    function copy() { var r = $('.readout', out); bar.innerHTML = r ? r.innerHTML : ''; }
    copy(); new MutationObserver(copy).observe(out, { childList: true });
  }

  /* ---------- lists on the photography page: one open at a time ---------- */
  function fold(btn, open) {
    $$('.ev-fold h2 button').forEach(function (b) {
      var on = b === btn && open; b.setAttribute('aria-expanded', String(on));
      D.getElementById(b.getAttribute('aria-controls')).hidden = !on;
    });
  }
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.ev-fold h2 button'); if (!b) return;
    var was = b.getBoundingClientRect().top; fold(b, b.getAttribute('aria-expanded') !== 'true');
    /* closing the one above must not move the one you tapped */
    var now = b.getBoundingClientRect().top; if (Math.abs(now - was) > 2) E.scroll(0, window.pageYOffset + now - was);
  });

  /* ---------- pages ---------- */
  function openPanels(v) {
    $$('.fold', v).forEach(function (f) {
      if (f.classList.contains('open')) return;
      var b = $('.fold-btn', f); if (!b) return;
      E.pass = true; try { b.click(); } finally { E.pass = false; }
    });
  }
  function jump(el, soft) {
    var y = el.getBoundingClientRect().top + window.pageYOffset - E.barHeight() - 20;
    E.scroll({ top: Math.max(0, y), behavior: soft && !calm ? 'smooth' : 'instant' });
  }
  function reach(id, soft) {
    var el = D.getElementById(id); if (!el) return;
    var box = el.closest('.ev-foldb') || (el.classList.contains('ev-foldb') && el);
    if (box) { fold(D.getElementById(box.getAttribute('aria-labelledby')), true); el = box.parentNode; }
    jump(el, soft);
  }
  function show(id, to, y, focus) {
    var v = D.getElementById('v-' + id); if (!v) return;
    shut();
    var changed = E.now !== id; E.now = id;
    $$('.ev-view').forEach(function (x) { x.hidden = x !== v; });
    v.classList.remove('ev-wait'); v.removeAttribute('inert');
    var d = E.views[id], mainId = d.parent || id;
    $$('#evBar a').forEach(function (a) {
      if (a.getAttribute('data-evpage') === mainId) a.setAttribute('aria-current', id === mainId ? 'page' : 'true'); else a.removeAttribute('aria-current');
    });
    D.getElementById('evCur').textContent = E.views[mainId].nav;
    D.title = (id === 'overview' ? 'Visitor guide' : d.title) + ' | ' + DATA.show;
    menus();
    openPanels(v);
    if (window.swReveal) try { window.swReveal(); } catch (e) {}
    window.dispatchEvent(new Event('resize'));
    if (to) { reach(to, !changed); if (changed) [350, 900].forEach(function (ms) { var at = window.pageYOffset; setTimeout(function () { if (E.now === id && Math.abs(window.pageYOffset - at) < 400) reach(to, false); }, ms); }); }
    else E.scroll({ top: y || 0, left: 0, behavior: 'instant' });
    if (y) setTimeout(function () { if (E.now === id) E.scroll({ top: y, left: 0, behavior: 'instant' }); }, 120);
    if (focus) {
      var h = (to && D.getElementById(to)) || $('h1', v);
      if (h) { if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    }
    jumps(v); setTimeout(function () { jumps(v); }, 700);
    rise(v);
  }
  /* ---------- Photography: tiles that open on the page. The part is borrowed from its own page while the tile is open, then put back ---------- */
  var lent = null;
  function shut() {
    if (!lent) return;
    lent.parts.forEach(function (p) { p.mark.parentNode.replaceChild(p.el, p.mark); });
    lent.box.parentNode.removeChild(lent.box); lent.tile.setAttribute('aria-expanded', 'false'); lent = null;
  }
  function rowEnd(tile) {  /* the open part sits under the row its tile is in */
    var last = tile;
    $$('.pt', tile.parentNode).forEach(function (t) { if (Math.abs(t.offsetTop - tile.offsetTop) < 4) last = t; });
    return last;
  }
  function openTile(tile) {
    var was = lent && lent.tile; shut(); if (was === tile) return;
    var key = tile.getAttribute('data-pt'), part = tile.getAttribute('data-pt-to'), ext = /^https?:/.test(key), box = D.createElement('div');
    box.className = 'pt-box'; box.id = 'ptBox'; box.style.setProperty('--mc', tile.style.getPropertyValue('--op'));
    box.innerHTML = '<div class="s6"><span aria-hidden="true">' + $('.pt-ic', tile).innerHTML + '</span><div><h3 tabindex="-1"></h3><p></p></div><button type="button" class="pt-close">Close</button></div><div class="pt-in"></div>';
    $('h3', box).textContent = $('strong', tile).textContent; $('p', box).textContent = $('.x2-p', tile).textContent;
    lent = { tile: tile, box: box, parts: [] };
    tile.parentNode.insertBefore(box, rowEnd(tile).nextSibling);
    var into = $('.pt-in', box);
    if (ext) {
      into.innerHTML = '<div class="x1"><div class="x1-h"><span class="x1-i" aria-hidden="true">' + $('.pt-ic', tile).innerHTML + '</span><h4>Airshow Photography Hub</h4></div><div class="x1-b"><p>All of my photography guides, for any airshow.</p><a class="pt-go" target="_top">Open the Photography Hub ' + DATA.icons.arrow + '</a></div></div>';
      $('a', into).href = key;
    } else {
      var from = D.getElementById('v-' + key); from.classList.remove('ev-wait'); from.removeAttribute('inert');
      openPanels(from);
      var one = part && D.getElementById(part), els = (one ? [one] : [].slice.call($('.ev-body', from).children)).filter(function (e) { return e.id !== 'sun'; });  /* the sun dial is already on this page */
      els.forEach(function (e) { var m = D.createComment('open on Photography'); e.parentNode.replaceChild(m, e); into.appendChild(e); lent.parts.push({ el: e, mark: m }); });
      if (window.swReveal) try { window.swReveal(); } catch (e) {}
      $$('.ev-pre', into).forEach(function (e) { e.classList.remove('ev-pre'); });
    }
    tile.setAttribute('aria-expanded', 'true'); tile.setAttribute('aria-controls', 'ptBox');
    window.dispatchEvent(new Event('resize'));
    jump(box, true); $('h3', box).focus({ preventScroll: true });
    setTimeout(function () { if (lent && lent.box === box && box.getBoundingClientRect().top < E.barHeight()) jump(box, false); }, 700);  /* photos above can still be loading on a phone */
  }
  D.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    var t = e.target.closest('.pt'); if (t) { openTile(t); return; }
    if (e.target.closest('.pt-close') && lent) { var back = lent.tile; shut(); back.focus({ preventScroll: true }); jump(back, true); }
  });
  var wide = window.innerWidth;
  window.addEventListener('resize', function () {
    if (window.innerWidth === wide) return; wide = window.innerWidth;
    if (lent) lent.tile.parentNode.insertBefore(lent.box, rowEnd(lent.tile).nextSibling === lent.box ? lent.box.nextSibling : rowEnd(lent.tile).nextSibling);
  });

  E.go = function (id, to) {
    if (/^https?:/.test(id)) return;
    try {
      history.replaceState({ ev: E.now, y: window.pageYOffset }, '');
      if (id !== E.now) history.pushState({ ev: id, to: to || null }, '', '#' + (to || id));
    } catch (e) {}
    show(id, to, 0, true);
  };
  window.addEventListener('popstate', function (e) {
    if (!E.live() || (!e.state && location.hash && !E.find(location.hash.slice(1)))) return;
    var s = e.state, hit = s && s.ev ? { view: s.ev } : E.find((location.hash || '').slice(1)) || { view: 'overview' };
    show(hit.view, s && s.y == null ? s.to : hit.to, s && s.y, true);
  });

  /* ---------- the two menus ---------- */
  function menu(btn, open) {
    btn.setAttribute('aria-expanded', String(open));
    D.getElementById(btn.getAttribute('aria-controls')).classList.toggle('open', open);
  }
  var MENUS = '.ev-burger,.ev-cur,.ev-hd .t';
  function menus(keep) { $$(MENUS).forEach(function (b) { if (b !== keep) menu(b, false); }); }
  $$('.ev-site button').forEach(function (b) {
    b.addEventListener('click', function () { var o = b.getAttribute('aria-expanded') !== 'true'; $$('.ev-site button').forEach(function (x) { menu(x, x === b && o); }); });
  });
  $$(MENUS).forEach(function (b) {
    b.addEventListener('click', function () { var o = b.getAttribute('aria-expanded') !== 'true'; menus(b); menu(b, o); });
  });
  D.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    $$(MENUS).forEach(function (b) { if (b.getAttribute('aria-expanded') === 'true') { menu(b, false); b.focus(); } });
  });
  D.addEventListener('click', function (e) { if (e.target.closest && !e.target.closest('#evTop')) menus(); });
  D.addEventListener('focusin', function (e) { if (e.target.closest && !e.target.closest('#evTop')) menus(); });

  /* ---------- gentle fade up. Only things below the screen are ever hidden, and never for long ---------- */
  var io = !calm && 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.remove('ev-pre'); io.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -5% 0px' }) : null;
  function rise(v) {
    if (!io) return;
    $$('.ev-tile,.ev-idea,.ev-sun,.tv-hubs a', v).forEach(function (el) {
      if (el.evSeen) return; el.evSeen = true;
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      el.classList.add('ev-pre'); io.observe(el);
      setTimeout(function () { el.classList.remove('ev-pre'); }, 6000);
    });
  }

  function start() {
    if (E.ready) return; E.ready = true;
    assemble(); setBar();
    var hit = E.find(E.start) || { view: 'overview' };
    try { history.replaceState({ ev: hit.view, to: hit.to || null }, '', E.start ? '#' + (hit.to || hit.view) : location.href); } catch (e) {}
    show(hit.view, hit.to, 0, false);
    D.documentElement.classList.add('ev-on');
  }
  window.addEventListener('resize', setBar);
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); }); else setTimeout(start, 0);
})();

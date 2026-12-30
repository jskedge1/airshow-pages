/* Where to stay on a map: tap a town and its places open beside it. The links come from the list further down, so they only live in one place. */
(function () {
  var D = document;
  function init() {
    var box = D.getElementById('stayMap'), raw = D.getElementById('stmData'); if (!box || !raw || box.smReady) return; box.smReady = true;
    var P = JSON.parse(raw.textContent), url = {}, now = 0, show = '';
    function $(s) { return box.querySelector(s); }
    function $$(s) { return [].slice.call(box.querySelectorAll(s)); }
    [].forEach.call(D.querySelectorAll('#stayFind .st-l li'), function (li) { var a = li.querySelector('a'), n = li.querySelector('strong'); if (a && n) url[n.textContent] = [a.href, a.getAttribute('aria-label'), li.style.getPropertyValue('--op')]; });
    function pick(i, key) {
      var b = P.bases[i], ul = $('.stm-p ul'); now = i;
      $$('.sm-b').forEach(function (x, n) { x.setAttribute('aria-pressed', String(n === i)); });
      $$('.stm-k button').forEach(function (x, n) { x.setAttribute('aria-pressed', String(key == null ? P.picks[n][1] === i : n === key)); });
      $('.stm-p h3').textContent = b.n; $('.stm-g').textContent = b.g; ul.innerHTML = '';
      b.p.forEach(function (p) {
        var li = D.createElement('li'), u = url[p[0]], a = D.createElement(u ? 'a' : 'span'), s = D.createElement('small');
        if (u) { a.href = u[0]; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', u[1]); li.style.setProperty('--op', u[2]); }
        var t = D.createElement('b'); t.textContent = p[0]; s.textContent = b.on ? P.on : p[1] + (p[1] === 1 ? ' mile' : ' miles') + ' ' + p[2];
        a.appendChild(t); a.appendChild(s); if (u) a.insertAdjacentHTML('beforeend', EV_DATA.icons.out);
        li.appendChild(a); ul.appendChild(li);
      });
      late();
    }
    function late() {
      var b = P.bases[now], m = b.p[0][1], s = $('.stm-s'); if (!s) return;
      s.hidden = show === ''; if (show === '') return;
      s.textContent = P.shows[+show] + '. ' + (b.on ? 'After that you only have to walk back.' : 'After that it\u2019s ' + (m < .4 ? 'less than half a mile' : m < .75 ? 'about half a mile' : m < 1.5 ? 'about a mile' : 'about ' + Math.round(m) + ' miles') + ' to ' + (b.p.length > 1 ? 'the nearest of these.' : 'your bed.'));
    }
    $$('.sm-b').forEach(function (x, i) { x.addEventListener('click', function () { pick(i); }); });
    $$('.stm-k button').forEach(function (x, i) { x.addEventListener('click', function () { pick(P.picks[i][1], i); }); });
    if ($('#stmShow')) $('#stmShow').addEventListener('change', function () { show = this.value; late(); });
    pick(P.picks[0][1], 0);
  }
  function go() { if (window.EV && EV.ready) init(); else setTimeout(go, 40); }
  go();
})();

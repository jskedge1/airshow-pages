/* Search in the site header (30 Oct 2026).
   Loaded on every page by the Wix custom code block "UK Airshow Guide header search".
   It waits for the custom header menu (#ukag), adds a search button to it, and opens a search bar
   that drops down under the header. Results come from search/index.js, loaded the first time
   someone opens search. Shortcut keys: / or Ctrl K to open, arrows to move, Enter to go, Esc to close. */
(function(){
  if(window.__ukagSearch) return;
  window.__ukagSearch = 1;
  var BASE = window.UKAG_SEARCH_BASE || 'https://jskedge1.github.io/airshow-pages/search/';
  /* five doors header menu (18 Dec 2026): menu/five-doors.js reshapes the #ukag tabs into the five doors */
  (function(){ var m=document.createElement('script'); m.src=BASE.replace(/search\/$/,'')+'menu/five-doors.js'; m.async=true; document.head.appendChild(m); })();
  var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M15.5 15.5L21 21" stroke="currentColor" stroke-width="2.4" stroke-linecap="square"/></svg>';
  var ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>';
  // Pip looking surprised, shown when a search finds nothing (28 Nov 2026). Drawn from pip/mascot.js, pose "oops".
  var PIP_OOPS = "<svg xmlns=\"http://www.w3.org/2000/svg\" class=\"pip\" viewBox=\"0 20 400 350\" aria-hidden=\"true\"><ellipse cx=\"200\" cy=\"352\" rx=\"92\" ry=\"9\" fill=\"#10202F\" fill-opacity=\".13\"/><g class=\"pip-body\"><rect x=\"122\" y=\"98\" width=\"156\" height=\"24\" rx=\"12\" fill=\"#32B4AF\" stroke=\"#10202F\" stroke-linejoin=\"round\" stroke-linecap=\"round\" stroke-width=\"6\"/><path d=\"M184 126l5 -62q11 -14 22 0l5 62z\" fill=\"#1F4E8C\" stroke=\"#10202F\" stroke-linejoin=\"round\" stroke-linecap=\"round\" stroke-width=\"6\"/><path d=\"M188.300 74q11.700 -14 23.400 0l1.300 16h-26z\" fill=\"#D74949\"/><path d=\"M184 126l5 -62q11 -14 22 0l5 62\" fill=\"none\" stroke=\"#10202F\" stroke-linejoin=\"round\" stroke-linecap=\"round\" stroke-width=\"6\"/><g transform=\"translate(135 215) scale(-1 1)\"><g class=\"pip-wing pip-wing-l\" transform=\"rotate(34)\"><path d=\"M0 -27L104 -19q20 2 20 19t-20 19L0 27z\" fill=\"#32B4AF\" stroke=\"#10202F\" stroke-linejoin=\"round\" stroke-linecap=\"round\" stroke-width=\"6\"/><path d=\"M76 -21l16 1v40l-16 1z\" fill=\"#F8F4EA\"/><path d=\"M0 -27L104 -19q20 2 20 19t-20 19L0 27\" fill=\"none\" stroke=\"#10202F\" stroke-linejoin=\"round\" stroke-linecap=\"round\" stroke-width=\"6\"/></g></g><g transform=\"translate(265 215)\"><g class=\"pip-wing pip-wing-r\" transform=\"rotate(34)\"><path d=\"M0 -27L104 -19q20 2 20 19t-20 19L0 27z\" fill=\"#32B4AF\" stroke=\"#10202F\" stroke-linejoin=\"round\" stroke-linecap=\"round\" stroke-width=\"6\"/><path d=\"M76 -21l16 1v40l-16 1z\" fill=\"#F8F4EA\"/><path d=\"M0 -27L104 -19q20 2 20 19t-20 19L0 27\" fill=\"none\" stroke=\"#10202F\" stroke-linejoin=\"round\" stroke-linecap=\"round\" stroke-width=\"6\"/></g></g><path d=\"M168 292l-6 30M232 292l6 30\" fill=\"none\" stroke=\"#10202F\" stroke-linejoin=\"round\" stroke-linecap=\"round\" stroke-width=\"9\"/><ellipse cx=\"160\" cy=\"330\" rx=\"12\" ry=\"18\" fill=\"#2C2C2C\" stroke=\"#10202F\" stroke-linejoin=\"round\" stroke-linecap=\"round\" stroke-width=\"5\"/><ellipse cx=\"160\" cy=\"330\" rx=\"4\" ry=\"7\" fill=\"#D74949\"/><ellipse cx=\"240\" cy=\"330\" rx=\"12\" ry=\"18\" fill=\"#2C2C2C\" stroke=\"#10202F\" stroke-linejoin=\"round\" stroke-linecap=\"round\" stroke-width=\"5\"/><ellipse cx=\"240\" cy=\"330\" rx=\"4\" ry=\"7\" fill=\"#D74949\"/><path d=\"M158 132q42 -84 84 0z\" fill=\"#BFE6F2\" stroke=\"#10202F\" stroke-linejoin=\"round\" stroke-linecap=\"round\" stroke-width=\"6\"/><path d=\"M180 112q8 -14 20 -18\" fill=\"none\" stroke=\"#FFFFFF\" stroke-width=\"5\" stroke-linecap=\"round\"/><circle cx=\"200\" cy=\"210\" r=\"95\" fill=\"#1F4E8C\" stroke=\"#10202F\" stroke-linejoin=\"round\" stroke-linecap=\"round\" stroke-width=\"6\"/><path d=\"M122 190a80 80 0 0 1 52 -58\" fill=\"none\" stroke=\"#2C63AB\" stroke-width=\"9\" stroke-linecap=\"round\"/><ellipse cx=\"200\" cy=\"256\" rx=\"60\" ry=\"40\" fill=\"#F8F4EA\"/><g class=\"pip-eyes\"><ellipse cx=\"168\" cy=\"184\" rx=\"22\" ry=\"28\" fill=\"#FFFFFF\" stroke=\"#10202F\" stroke-linejoin=\"round\" stroke-linecap=\"round\" stroke-width=\"4.5\"/><circle cx=\"168\" cy=\"186\" r=\"8\" fill=\"#10202F\"/><circle cx=\"164\" cy=\"181\" r=\"2.5\" fill=\"#FFFFFF\"/><ellipse cx=\"232\" cy=\"184\" rx=\"22\" ry=\"28\" fill=\"#FFFFFF\" stroke=\"#10202F\" stroke-linejoin=\"round\" stroke-linecap=\"round\" stroke-width=\"4.5\"/><circle cx=\"232\" cy=\"186\" r=\"8\" fill=\"#10202F\"/><circle cx=\"228\" cy=\"181\" r=\"2.5\" fill=\"#FFFFFF\"/></g><ellipse cx=\"200\" cy=\"266\" rx=\"9\" ry=\"11\" fill=\"#7A1F2B\" stroke=\"#10202F\" stroke-linejoin=\"round\" stroke-linecap=\"round\" stroke-width=\"4.5\"/><g transform=\"translate(200 228)\"><g class=\"pip-prop\" transform=\"rotate(-10)\"><ellipse cx=\"36\" cy=\"0\" rx=\"30\" ry=\"9.500\" fill=\"#3A4450\"/><ellipse cx=\"57\" cy=\"0\" rx=\"7\" ry=\"5.500\" fill=\"#FFC23A\"/><ellipse cx=\"36\" cy=\"0\" rx=\"30\" ry=\"9.500\" fill=\"none\" stroke=\"#10202F\" stroke-linejoin=\"round\" stroke-linecap=\"round\" stroke-width=\"4\"/><g transform=\"rotate(180)\"><ellipse cx=\"36\" cy=\"0\" rx=\"30\" ry=\"9.500\" fill=\"#3A4450\"/><ellipse cx=\"57\" cy=\"0\" rx=\"7\" ry=\"5.500\" fill=\"#FFC23A\"/><ellipse cx=\"36\" cy=\"0\" rx=\"30\" ry=\"9.500\" fill=\"none\" stroke=\"#10202F\" stroke-linejoin=\"round\" stroke-linecap=\"round\" stroke-width=\"4\"/></g></g><circle r=\"22\" fill=\"#D74949\" stroke=\"#10202F\" stroke-linejoin=\"round\" stroke-linecap=\"round\" stroke-width=\"5.500\"/><circle cx=\"-7\" cy=\"-8\" r=\"6\" fill=\"#FFFFFF\" fill-opacity=\".55\"/></g></g></svg>";

  var css = ''
    + '#ukag .qs{display:flex;align-items:stretch;margin-left:4px}'
    + '#ukag .qsb{display:flex;align-items:center;justify-content:center;gap:8px;height:62px;min-width:46px;padding:0 12px;border:0;background:transparent;color:#fff;cursor:pointer;font:600 14px/1 Barlow,Arial,sans-serif;transition:background-color .35s ease,color .35s ease}'
    + '#ukag .qsb svg{width:19px;height:19px;flex:none;transition:transform .45s cubic-bezier(.22,1,.36,1)}'
    + '#ukag .qsb:hover,#ukag .qsb:focus-visible,#ukag .qsb[aria-expanded="true"]{background:#32B4AF;outline:none}'
    + '#ukag .qsb:hover svg{transform:rotate(-12deg) scale(1.08)}'
    + '#ukag .qsm{display:none}'
    + '#ukag.nr .qsm{display:flex;height:62px}'
    + '#ukag.hud .qsb{color:#5FE3D6}#ukag.hud .qsb:hover,#ukag.hud .qsb[aria-expanded="true"]{background:rgba(95,227,214,.14)}'
    + '#ukqs-bg{position:fixed;inset:62px 0 0;z-index:99997;background:rgba(5,13,20,.55);opacity:0;transition:opacity .35s ease;pointer-events:none}'
    + '#ukqs-bg.o{opacity:1;pointer-events:auto}'
    + '#ukqs{position:fixed;top:62px;left:0;right:0;z-index:99998;background:#0E2131;border-top:4px solid #32B4AF;box-shadow:0 22px 50px rgba(0,0,0,.4);font-family:Barlow,Arial,sans-serif;color:#fff;clip-path:inset(0 0 100% 0);visibility:hidden;transition:clip-path .45s cubic-bezier(.22,1,.36,1),visibility 0s linear .45s;max-height:calc(100vh - 62px);overflow-y:auto;scrollbar-width:none}'
    + '#ukqs::-webkit-scrollbar{display:none}'
    + '#ukqs.o{clip-path:inset(0 0 0 0);visibility:visible;transition:clip-path .45s cubic-bezier(.22,1,.36,1),visibility 0s}'
    + '#ukqs *{box-sizing:border-box;margin:0;border-radius:0}'
    + '#ukqs .qw{max-width:1100px;margin:0 auto;padding:22px 16px 26px}'
    + '#ukqs form{display:flex;align-items:center;gap:12px;border-bottom:2px solid #32B4AF;padding-bottom:6px}'
    + '#ukqs form>svg{width:24px;height:24px;color:#32B4AF;flex:none}'
    + '#ukqs input{flex:1;min-width:0;background:transparent;border:0;outline:none;color:#fff;font:500 clamp(20px,3vw,28px)/1.2 Barlow,Arial,sans-serif;padding:8px 0;-webkit-appearance:none;appearance:none}'
    + '#ukqs input::placeholder{color:#7F98AB}'
    + '#ukqs input::-webkit-search-cancel-button{display:none}'
    + '#ukqs .qx{flex:none;background:transparent;border:2px solid rgba(255,255,255,.5);color:#fff;font:600 14px/1 Barlow,Arial,sans-serif;padding:9px 12px;cursor:pointer;transition:border-color .3s,background-color .3s}'
    + '#ukqs .qx:hover,#ukqs .qx:focus-visible{border-color:#fff;background:rgba(255,255,255,.08);outline:none}'
    + '#ukqs .qi{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:16px;font:500 15px/1.3 Barlow,Arial,sans-serif;color:#C9D6E0}'
    + '#ukqs .qi button{background:#13293C;border:1px solid #2C4A63;color:#fff;font:500 15px/1 Barlow,Arial,sans-serif;padding:8px 12px;cursor:pointer;transition:background-color .3s,border-color .3s}'
    + '#ukqs .qi button:hover,#ukqs .qi button:focus-visible{background:#32B4AF;border-color:#32B4AF;outline:none}'
    + '#ukqs .qr{list-style:none;padding:0;margin-top:14px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:28px}'
    + '#ukqs .qr li{border-bottom:1px solid #22405A;animation:ukqsIn .4s cubic-bezier(.22,1,.36,1) both;animation-delay:calc(var(--n) * 35ms)}'
    + '@keyframes ukqsIn{from{opacity:0;transform:translateY(6px)}}'
    + '#ukqs .qr a{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:4px 14px;padding:13px 10px;color:#fff;text-decoration:none;transition:background-color .25s ease,padding-left .3s ease;border-left:4px solid transparent}'
    + '#ukqs .qr a:hover,#ukqs .qr a.on{background:#13293C;border-left-color:#32B4AF;padding-left:16px}'
    + '#ukqs .qr .qg{grid-column:1;font:500 13px/1.2 Barlow,Arial,sans-serif;color:#32B4AF}'
    + '#ukqs .qr b{grid-column:1;font:600 18px/1.25 Barlow,Arial,sans-serif}'
    + '#ukqs .qr .qd{grid-column:1;font:400 15px/1.45 Barlow,Arial,sans-serif;color:#BFCFDB;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}'
    + '#ukqs .qr .qd em{font-style:normal;color:#fff;font-weight:500}'
    + '#ukqs .qr svg{grid-column:2;grid-row:1/span 3;width:20px;height:20px;color:#D74949;transition:transform .3s ease}'
    + '#ukqs .qr a:hover svg,#ukqs .qr a.on svg{transform:translateX(4px)}'
    + '#ukqs .qn{margin-top:16px;font:500 17px/1.5 Barlow,Arial,sans-serif;color:#C9D6E0}'
    + '.pip-anim .pip-body{animation:pipBob 2.4s ease-in-out infinite alternate}.pip-anim .pip-prop{animation:pipTurn .5s linear infinite}.pip-anim .pip-disc{animation:pipTurn .45s linear infinite}.pip-anim .pip-eyes{transform-box:fill-box;transform-origin:center;animation:pipBlink 5s ease-in-out infinite}.pip-anim .pip-wing-l{animation:pipTilt 2.4s ease-in-out infinite alternate}.pip-anim:not(.pip-wave) .pip-wing-r{animation:pipTilt 2.4s ease-in-out infinite alternate}.pip-wave .pip-wing-r{animation:pipWave .7s ease-in-out infinite alternate}.pip-edge .pip>ellipse{display:none}.pip-edge svg{filter:drop-shadow(3px 0 0 #F8F4EA) drop-shadow(-3px 0 0 #F8F4EA) drop-shadow(0 3px 0 #F8F4EA) drop-shadow(0 -3px 0 #F8F4EA)}@keyframes pipBob{from{translate:0 4px}to{translate:0 -8px}}@keyframes pipTurn{from{rotate:0deg}to{rotate:360deg}}@keyframes pipBlink{0%,90%,100%{scale:1 1}94%{scale:1 .08}}@keyframes pipTilt{from{rotate:-4deg}to{rotate:5deg}}@keyframes pipWave{from{rotate:4deg}to{rotate:-22deg}}@media (prefers-reduced-motion:reduce){.pip-anim .pip-body,.pip-anim .pip-prop,.pip-anim .pip-disc,.pip-anim .pip-eyes,.pip-anim .pip-wing-l,.pip-anim .pip-wing-r{animation:none}}'
    + '#ukqs .qn.pipq{display:flex;align-items:center;gap:16px}'
    + '#ukqs .qn .qpip{flex:none;width:76px}#ukqs .qn .qpip svg{display:block;width:100%;height:auto}'
    + '#ukqs .qn a{color:#32B4AF;font-weight:600}'
    + '#ukqs [hidden]{display:none!important}'
    + '#ukqs .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}'
    + '#ukag.hud~#ukqs,#ukqs.hud{border-top-color:#5FE3D6;background:#08141F}'
    + '@media (max-width:420px){#ukag .bg span{display:none}#ukag .qsm{min-width:40px;padding:0 8px}}'
    + '@media (max-width:760px){#ukqs .qw{padding:16px 14px 20px}#ukqs .qr{grid-template-columns:minmax(0,1fr)}#ukqs .qx span{display:none}#ukqs .qx{padding:9px 10px}}'
    + '@media (prefers-reduced-motion:reduce){#ukqs,#ukqs-bg,#ukqs .qr li,#ukag .qsb svg{transition:none!important;animation:none!important}}';

  var head, panel, bg, input, list, note, ideas, live, lastFocus = null, results = [], pick = -1, loading = null;

  function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'); }

  function loadIndex(){
    if(window.UKAGSearch) return Promise.resolve();
    if(loading) return loading;
    loading = new Promise(function(done, fail){
      var s = document.createElement('script');
      s.src = BASE + 'index.js?v=' + Math.floor(Date.now() / 36e5);
      s.onload = done; s.onerror = fail;
      document.head.appendChild(s);
    });
    return loading;
  }

  function build(){
    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);

    bg = document.createElement('div');
    bg.id = 'ukqs-bg';
    panel = document.createElement('div');
    panel.id = 'ukqs';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Search the guide');
    panel.innerHTML = '<div class="qw">'
      + '<form role="search" action="#">' + ICON
      + '<label class="sr" for="ukqs-in">Search the guide</label>'
      + '<input id="ukqs-in" type="search" autocomplete="off" spellcheck="false" placeholder="Search shows, parking, camping, camera tips" aria-controls="ukqs-list" aria-autocomplete="list">'
      + '<button class="qx" type="button"><span>Close </span>Esc</button></form>'
      + '<div class="qi"><span>Popular searches</span></div>'
      + '<p class="qn" hidden></p>'
      + '<ul class="qr" id="ukqs-list" role="listbox" aria-label="Search results"></ul>'
      + '<p class="sr" aria-live="polite"></p></div>';
    document.body.appendChild(bg);
    document.body.appendChild(panel);
    input = panel.querySelector('input');
    list = panel.querySelector('.qr');
    note = panel.querySelector('.qn');
    ideas = panel.querySelector('.qi');
    live = panel.querySelector('[aria-live]');

    ['Parking', 'Camping', 'Red Arrows', 'Trains', 'What to pack', 'Children', 'Accessible parking'].forEach(function(t){
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = t;
      b.addEventListener('click', function(){ input.value = t; run(); input.focus(); });
      ideas.appendChild(b);
    });

    panel.querySelector('.qx').addEventListener('click', close);
    bg.addEventListener('click', close);
    panel.querySelector('form').addEventListener('submit', function(e){
      e.preventDefault();
      var r = results[pick > -1 ? pick : 0];
      if(r) go(r.path);
    });
    input.addEventListener('input', run);
    input.addEventListener('keydown', function(e){
      if(e.key === 'ArrowDown' || e.key === 'ArrowUp'){
        if(!results.length) return;
        e.preventDefault();
        pick = (pick + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length;
        mark();
      }
    });
    panel.addEventListener('keydown', function(e){
      if(e.key === 'Escape'){ e.stopPropagation(); close(); }
      if(e.key === 'Tab'){
        var f = [].slice.call(panel.querySelectorAll('input,button,a[href]')).filter(function(x){ return x.offsetParent; });
        if(!f.length) return;
        if(e.shiftKey && document.activeElement === f[0]){ e.preventDefault(); f[f.length-1].focus(); }
        else if(!e.shiftKey && document.activeElement === f[f.length-1]){ e.preventDefault(); f[0].focus(); }
      }
    });
  }

  function go(path){
    close();
    if(location.pathname + location.search === path) return;
    location.assign(path);
  }

  function mark(){
    [].forEach.call(list.querySelectorAll('a'), function(a, i){
      a.classList.toggle('on', i === pick);
      a.setAttribute('aria-selected', i === pick ? 'true' : 'false');
      if(i === pick) a.scrollIntoView({block:'nearest'});
    });
  }

  function run(){
    var q = input.value.trim();
    ideas.hidden = !!q;
    note.hidden = true;
    note.className = 'qn';
    pick = -1;
    if(!q){ list.innerHTML = ''; results = []; live.textContent = ''; return; }
    loadIndex().then(function(){
      if(input.value.trim() !== q) return;
      results = window.UKAGSearch.find(q, 8);
      list.innerHTML = results.map(function(r, i){
        var line = r.hit ? 'On this page: <em>' + esc(r.hit) + '</em>' : esc(r.d);
        return '<li style="--n:' + i + '"><a href="' + esc(r.path) + '" role="option" aria-selected="false">'
          + '<span class="qg">' + esc(r.g) + '</span><b>' + esc(r.t) + '</b><span class="qd">' + line + '</span>' + ARROW + '</a></li>';
      }).join('');
      if(!results.length){
        note.hidden = false;
        note.className = 'qn pipq';
        note.innerHTML = '<span class="qpip pip-anim pip-edge" aria-hidden="true">' + PIP_OOPS + '</span><span>I could not find anything for &ldquo;' + esc(q) + '&rdquo;. Try a show name, or a word like parking, camping or trains. You can also <a href="/air-shows-guides">see every show I cover</a>.</span>';
      } else if(!results[0].exact){
        note.hidden = false;
        note.textContent = 'Nothing matched every word, so these are the closest pages.';
      }
      live.textContent = results.length ? results.length + ' results' : 'No results';
    }, function(){
      note.hidden = false;
      note.innerHTML = 'Search is having trouble loading. Please try again in a moment, or <a href="/air-shows-guides">see every show I cover</a>.';
    });
  }

  function open(){
    if(!panel) build();
    loadIndex();
    lastFocus = document.activeElement;
    panel.classList.toggle('hud', head.classList.contains('hud'));
    panel.classList.add('o');
    bg.classList.add('o');
    [].forEach.call(head.querySelectorAll('.qsb'), function(b){ b.setAttribute('aria-expanded', 'true'); });
    var mb = head.querySelector('.mb.o'), bgBtn = head.querySelector('.bg');
    if(mb && bgBtn) bgBtn.click();
    setTimeout(function(){ input.focus(); input.select(); }, 60);
  }

  function close(){
    if(!panel || !panel.classList.contains('o')) return;
    panel.classList.remove('o');
    bg.classList.remove('o');
    [].forEach.call(head.querySelectorAll('.qsb'), function(b){ b.setAttribute('aria-expanded', 'false'); });
    if(lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function toggle(){ panel && panel.classList.contains('o') ? close() : open(); }

  function attach(){
    head = document.getElementById('ukag');
    if(!head) return false;
    if(head.querySelector('.qsb')) return true;
    var menu = head.querySelector('.m'), w = head.querySelector('.w'), burger = head.querySelector('.bg');
    if(!menu || !w) return false;
    var li = document.createElement('li');
    li.className = 'qs';
    li.innerHTML = '<button class="qsb" type="button" aria-expanded="false" aria-controls="ukqs" title="Search the guide">' + ICON + '<span class="sr" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Search the guide</span></button>';
    var forum = menu.querySelector('.fm') || menu.querySelector('.acct');
    menu.insertBefore(li, forum || null);
    var small = document.createElement('button');
    small.className = 'qsb qsm';
    small.type = 'button';
    small.setAttribute('aria-expanded', 'false');
    small.setAttribute('aria-controls', 'ukqs');
    small.setAttribute('aria-label', 'Search the guide');
    small.innerHTML = ICON;
    if(burger) w.insertBefore(small, burger); else w.appendChild(small);
    [].forEach.call(head.querySelectorAll('.qsb'), function(b){ b.addEventListener('click', toggle); });
    if(!panel){ var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); css = ''; }
    window.dispatchEvent(new Event('resize'));
    return true;
  }

  document.addEventListener('keydown', function(e){
    var t = e.target, typing = t && (t.isContentEditable || /^(input|textarea|select)$/i.test(t.tagName));
    if((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey)){ e.preventDefault(); if(head) toggle(); return; }
    if(e.key === '/' && !typing && head){ e.preventDefault(); open(); }
  });

  /* the header is added by another script, so keep checking until it is there */
  var tries = 0;
  (function wait(){
    if(attach()) return;
    if(++tries < 80) setTimeout(wait, 150);
  })();
})();

/* Sticky section bars on the show pages and guides sit below this header: see search/sticky-offset.js (10 Nov 2026) */
(function(){
  if(window.__ukagStickyLoad) return;
  window.__ukagStickyLoad = 1;
  var s = document.createElement('script');
  s.src = (window.UKAG_SEARCH_BASE || 'https://jskedge1.github.io/airshow-pages/search/') + 'sticky-offset.js?v=20261110';
  s.async = true;
  (document.head || document.documentElement).appendChild(s);
})();

/* One header and one footer on every page, and maps that load when shown: see search/page-tidy.js (25 Dec 2026) */
(function(){
  if(window.__ukagTidyLoad) return;
  window.__ukagTidyLoad = 1;
  var s = document.createElement('script');
  s.src = (window.UKAG_SEARCH_BASE || 'https://jskedge1.github.io/airshow-pages/search/') + 'page-tidy.js?v=20261225b';
  s.async = true;
  (document.head || document.documentElement).appendChild(s);
})();

/* Menu names (Featured Airshows, Find Your Airshow) and tabs that no longer slide sideways: see search/menu-fix.js (12 Dec 2026) */
(function(){
  if(window.__ukagMenuFixLoad) return;
  window.__ukagMenuFixLoad = 1;
  var s = document.createElement('script');
  s.src = (window.UKAG_SEARCH_BASE || 'https://jskedge1.github.io/airshow-pages/search/') + 'menu-fix.js?v=20261218';
  s.async = true;
  (document.head || document.documentElement).appendChild(s);
})();

/* My admin pages (23 Dec 2026). app/admin-app.js makes them an app on a phone or iPad, and app/admin-bridge.js joins them into one admin.
   Other pages load only the first, and only inside that app, to show a way back to the admin. A page opened out of sight by the bridge loads neither */
(function(){
  if(window.top !== window) return;
  var base = (window.UKAG_SEARCH_BASE || 'https://jskedge1.github.io/airshow-pages/search/').replace(/search\/$/, '') + 'app/';
  function add(file){ var s = document.createElement('script'); s.src = base + file; s.async = true; (document.head || document.documentElement).appendChild(s); }
  var mine = /^\/(site-admin|team-admin|trader-admin|auth\/access-restricted)\/?$/.test(location.pathname);
  var inApp = false; try{ inApp = sessionStorage.getItem('ukagAdminApp') === '1'; }catch(e){}
  if(mine && !/^\/auth/.test(location.pathname)) add('admin-bridge.js?v=2');
  if(mine || inApp) add('admin-app.js?v=2');
})();

/* A page in a tall box (see fit-frame.js) cannot scroll the site itself, so it asks: volunteer-uploads.js sends how far down its box to go (23 Dec 2026).
   Only a box from my own pages that is on this page may ask */
(function(){
  if(window.top !== window) return;
  window.addEventListener('message', function(e){
    var m = e.data; if(e.origin !== 'https://jskedge1.github.io' || !m || m.source !== 'ukag-scroll' || !(m.y >= 0)) return;
    var f = [].filter.call(document.querySelectorAll('iframe'), function(x){ return x.contentWindow === e.source; })[0]; if(!f) return;
    var h = document.getElementById('ukag'), pin = h && /fixed|sticky/.test(getComputedStyle(h).position) ? h.offsetHeight : 0;
    window.scrollTo(0, Math.max(0, f.getBoundingClientRect().top + window.pageYOffset + Math.min(m.y, f.offsetHeight) - pin - 16));
  });
})();

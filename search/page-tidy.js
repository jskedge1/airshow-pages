/* One header and one footer on every page (25 Dec 2026, Jack: "only have one footer on the pages ...
   remove any extra and just have the original footer in place").

   Loaded on every page by search/header-search.js, so it goes live without touching Wix.
   The site keeps its own header (the menu) and its own footer (footer.html in the Wix footer).
   Inside each guide (the airshow-page element's shadow root) this file takes away what repeats them:

   - the "Back to ..." tabs above and below a guide (back-tab.js): the menu and the page's own
     "Home / ..." trail already do that job, and on phones the top tab left a white gap under the menu
   - the second UK Airshow Guide logo in The Big Guide to RIAT header
   - an empty Wix strip just above a guide (a white band under the menu, or a 500px gap on two pages)
   - the end of the page: the guide's own footer bar, the "More air shows" band, the show pages'
     small print bar and RIAT's second footer. Only blocks at the very end of a guide are touched.
     A footer that says something only that page says (which timetable the train times come from,
     what the prices are based on) stays as a plain note in the page, without the footer look.
     One that only repeats the site footer (independent guide, not affiliated, check before you go) goes.
   - the list of links beside "My view" at the end of the planning guides (the site footer lists them)
   - "Your next step" (site-flow.js) on a planning guide that already ends with its own "Keep reading" tiles,
     so a guide has one set of next links, not two. Show pages keep site-flow's "Where next" (next show, trains).

   It also loads the guide's Google maps only once they are on screen (see tools-perf.py).

   Nothing is deleted: blocks are hidden or restyled, so taking this file out puts every page back. */
(function () {
  if (window.__ukagTidy) return;
  window.__ukagTidy = 1;

  var CSS = ''
    /* back tabs, top and bottom */
    + '.ukbt{display:none!important}'
    /* RIAT: the site header already shows the logo */
    + 'header.hd nav.nav>a.logo{display:none!important}'
    + '.tidy-hide{display:none!important}'
    /* a page note kept from a footer: plain small print in the page, not a second footer */
    + '.tidy-note{background:none!important;background-image:none!important;box-shadow:none!important;border:0!important;'
    + 'border-top:1px solid rgba(127,140,150,.35)!important;margin:28px auto 0!important;padding:16px 20px 8px!important;'
    + 'max-width:1180px!important;min-height:0!important;height:auto!important;color:inherit!important;'
    + 'font-size:14px!important;line-height:1.55!important;text-align:left!important;opacity:.85}'
    + '.tidy-note *{background:none!important;background-image:none!important;box-shadow:none!important;'
    + 'border-color:transparent!important;color:inherit!important;font-size:inherit!important;line-height:inherit!important;'
    + 'padding-top:0!important;padding-bottom:0!important;min-height:0!important}'
    + '.tidy-note img,.tidy-note svg,.tidy-note picture,.tidy-note .logo{display:none!important}'
    + '.tidy-note a{text-decoration:underline!important;text-underline-offset:2px}'
    /* "My view" keeps its words and buttons; its list of links (the site footer has them) goes */
    + '.tidy-one{grid-template-columns:minmax(0,1fr)!important;max-width:900px}';

  /* words that only repeat what the site footer already says */
  var GENERIC = /independent (uk )?(airshow|visitor|air show)|not (affiliated|linked)|isn[’']t affiliated|is independent/i;
  var SKIP = /^(SCRIPT|STYLE|LINK|META|TEMPLATE|NOSCRIPT)$/;

  function meaningful(el) {
    if (SKIP.test(el.tagName)) return false;
    var cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.position === 'fixed') return false;
    return el.getBoundingClientRect().height > 1;
  }
  function kids(el) { return [].filter.call(el.children, meaningful); }

  /* the box whose children are the guide's top level blocks */
  function container(body) {
    var c = body, k = kids(c);
    while (k.length === 1 && kids(k[0]).length) { c = k[0]; k = kids(c); }
    return c;
  }

  function isFooterish(el) {
    if (el.tagName === 'FOOTER') return true;
    if (el.id === 'xl-band') return true;
    return /(^|\s)(ukbt|fbar|nz-fbar)(\s|$)/.test(el.className || '');
  }

  function handle(el) {
    if (el.__tidy) return;
    var text = (el.innerText || '').replace(/\s+/g, ' ').trim();
    /* a footer the page fills in by script: decide once its words are there */
    if (!text && !/(^|\s)ukbt(\s|$)/.test(el.className || '') && el.id !== 'xl-band') return;
    el.__tidy = 1;
    var links = el.querySelectorAll('a').length;
    var tall = el.getBoundingClientRect().height > 380;
    var cls = el.className || '';
    if (el.id === 'xl-band' || /(^|\s)(ukbt|nz-fbar)(\s|$)/.test(cls) || tall || links > 6 ||
        (GENERIC.test(text) && text.length < 460)) {
      el.classList.add('tidy-hide');
    } else {
      el.classList.add('tidy-note');
    }
  }

  function blank(el) { return !(el.innerText || '').replace(/\s+/g, ''); }

  /* walk back from the end of the guide; empty widgets (a floating Sections button, a toast) are stepped over */
  function tidyEnd(c, depth) {
    var k = kids(c);
    for (var i = k.length - 1; i >= 0; i--) {
      var el = k[i];
      if (isFooterish(el)) { handle(el); continue; }
      if (blank(el)) continue;
      /* a small floating control at the very end (the show pages' "Sections" button) */
      if (el.getBoundingClientRect().height <= 80 && (el.innerText || '').trim().length < 25 && !el.querySelector('p,h1,h2,h3,h4')) continue;
      /* site-flow's next links stay, but the small print before them is still the end of the page */
      if (el.matches && el.matches('section.fl-next, section.fl-board')) continue;
      /* a wrapper (main or div) whose own last block is a footer: main ... footer */
      if (depth < 2 && /^(MAIN|DIV)$/.test(el.tagName)) {
        var inner = kids(el).filter(function (x) { return !blank(x) || isFooterish(x); });
        if (inner.length && isFooterish(inner[inner.length - 1])) tidyEnd(el, depth + 1);
      }
      break;
    }
  }

  function tidy(root) {
    var body = root.querySelector('.ae-body');
    if (!body) return;
    if (!root.getElementById || !root.getElementById('ukag-tidy-css')) {
      var st = document.createElement('style');
      st.id = 'ukag-tidy-css';
      st.textContent = CSS;
      root.appendChild(st);
    }
    tidyEnd(container(body), 0);
    lazyMaps(root);
    /* the link list beside "My view" at the end of a guide (Useful links, Keep planning) */
    [].forEach.call(root.querySelectorAll('section.view > .w > div'), function (col) {
      var h = col.querySelector(':scope > h3'), ul = col.querySelector(':scope > ul');
      if (!h || !ul || col.children.length !== 2 || col.classList.contains('tidy-hide')) return;
      col.classList.add('tidy-hide');
      col.parentNode.classList.add('tidy-one');
    });
    /* one set of next links: the page's own "Keep reading" wins over site-flow's "Your next step" */
    var own = root.querySelector('section.kr, #more, .g-next') ||
      [].filter.call(root.querySelectorAll('h2'), function (h) { return /^\s*keep reading\s*$/i.test(h.textContent); })[0];
    /* only on the planning guides ("Your next step"); a show page keeps "Where next" (the next show, trains, buses) */
    if (own) [].forEach.call(root.querySelectorAll('section.fl-next'), function (s) {
      if (/your next step/i.test(s.textContent)) s.classList.add('tidy-hide');
    });
  }

  /* maps written with data-src (tools-perf.py) load once they are on screen */
  function lazyMaps(root) {
    var fs = root.querySelectorAll('iframe[data-src]');
    if (!fs.length) return;
    function go(f) { if (f.hasAttribute('data-src')) { f.src = f.getAttribute('data-src'); f.removeAttribute('data-src'); } }
    if (!('IntersectionObserver' in window)) { [].forEach.call(fs, go); return; }
    if (!root.__tidyIO) {
      root.__tidyIO = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting && e.boundingClientRect.height > 0) { go(e.target); root.__tidyIO.unobserve(e.target); }
        });
      }, { rootMargin: '400px 0px' });
    }
    [].forEach.call(fs, function (f) { if (!f.__tidyIO) { f.__tidyIO = 1; root.__tidyIO.observe(f); } });
  }

  var seen = [];
  /* an empty Wix strip left above the guide (16 planning pages): on phones it left a white band under the
     menu, and on two pages (weather, Aircraft A to Z) a 500px gap on computers */
  /* positions from the top of the page; the menu is fixed, so its bottom edge is its height */
  function docTop(el) { return el.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0); }
  function menuLine() { var m = document.getElementById('ukag'); return m ? m.getBoundingClientRect().bottom : 0; }

  function emptyStrip(ap) {
    var sec = ap.closest('section[id^="comp-"]');
    var prev = sec && sec.previousElementSibling;
    var body = ap.shadowRoot.querySelector('.ae-body');
    if (!prev || !body || prev.tagName !== 'SECTION') return;
    if (prev.__tidyHid) {
      /* Wix can move the guide up after this ran: if the guide would sit under the menu, put the strip back */
      if (docTop(body) < menuLine() - 2) { prev.style.removeProperty('display'); prev.__tidyHid = 0; prev.__tidy = 1; }
      return;
    }
    if (prev.__tidy) return;
    if ((prev.innerText || '').trim() || prev.querySelector('img,iframe,video,canvas,svg,airshow-page,a,button,input')) return;
    if (body.getBoundingClientRect().height < 50) return;                   /* not laid out yet: try again later */
    if (docTop(body) - menuLine() < 8) return;                                /* no gap (yet): look again later */
    prev.style.setProperty('display', 'none', 'important');
    if (docTop(body) < menuLine() - 2) { prev.style.removeProperty('display'); prev.__tidy = 1; return; }
    prev.__tidyHid = 1;
  }

  function scan() {
    [].forEach.call(document.querySelectorAll('airshow-page'), function (ap) {
      var root = ap.shadowRoot;
      if (!root || !root.querySelector('.ae-body')) return;
      emptyStrip(ap);
      tidy(root);
      if (seen.indexOf(root) > -1) return;
      seen.push(root);
      /* blocks added later (site-flow, back tabs, late sections) are checked again */
      var t = 0;
      new MutationObserver(function () {
        clearTimeout(t);
        t = setTimeout(function () { tidy(root); }, 120);
      }).observe(root, { childList: true, subtree: true });
    });
  }

  var n = 0;
  (function wait() {
    scan();
    if (++n < 120) setTimeout(wait, n < 20 ? 150 : 500);
  })();
})();

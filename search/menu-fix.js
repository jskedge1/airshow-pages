/* Header menu names and steadier tabs (12 Dec 2026).
   Loaded on every page by search/header-search.js, so it goes live without touching the Wix custom code.

   Names (Jack, 12 Dec 2026):
   - The tab for the 13 shows with their own guide (/air-shows-guides) is now "Featured Airshows".
   - The calendar tab (/uk-airshow-calendar) is now "Find Your Airshow", as the calendar lists every UK show.
   - Show names in the drop-downs match the rest of the site (The RAF Air Show, Wales Airshow).
   When the "UK Airshow Guide header menu" custom code is next edited in Wix, make the same changes there
   and this file can stay as a safety net (it only changes words that still need changing).

   Steadier tabs: the menu used to slide sideways. On computers, pointing at a tab made it wider and every
   other tab narrower, so the whole row shifted; drop-down links and the open section on phones moved right.
   The colours still change, but nothing moves sideways now.

   Five doors menu (18 Dec 2026): menu/five-doors.js now gives the header its five doors (Find a show,
   Plan your day, ...) with their own names, chosen by Jack. Once it has run (#ukag has data-doors), this
   file renames nothing, and its steady hover rule leaves the wide door panels (.dd.mg) alone. */
(function(){
  if(window.__ukagMenuFix) return;
  window.__ukagMenuFix = 1;

  var CSS = ''
    + '#ukag#ukag .t{transition:background-color .3s ease}'
    + '#ukag#ukag .m:has(.it:hover,.it.o) .t,#ukag#ukag .it:hover>.t,#ukag#ukag .it.o>.t,#ukag#ukag .t:focus-visible{padding-left:10px;padding-right:10px}'
    + '#ukag#ukag .dd a{transition:background-color .2s ease,color .2s ease,opacity .3s ease}'
    + '#ukag#ukag .dd:not(.mg) a:hover{padding-left:20px}'
    + '#ukag#ukag .fb,#ukag#ukag .lb{transition:background-color .3s ease,box-shadow .3s ease}'
    + '#ukag#ukag .fb:hover,#ukag#ukag .fb:focus-visible{padding:0 16px}'
    + '#ukag#ukag .lb:hover,#ukag#ukag .lb:focus-visible,#ukag#ukag .acct.o>.lb{padding:0 16px 0 14px}'
    + '#ukag#ukag .lb::before,#ukag#ukag .lb::after{transform:none}'
    + '#ukag#ukag .lg:hover svg{transform:none}'
    + '#ukag.nr.nr .mi>a,#ukag.nr.nr .mi>button{transition:background-color .3s ease}'
    + '#ukag.nr.nr .mi.o>button{padding-left:16px}';

  var FEATURED = '/air-shows-guides', CALENDAR = '/uk-airshow-calendar';
  var SHOW_NAMES = { '/cosfordairshow': 'The RAF Air Show', '/walesairshow': 'Wales Airshow (Swansea)' };

  function path(a){
    var h = a.getAttribute('data-p') || a.getAttribute('href') || '';
    return h.replace(/^https?:\/\/(www\.)?ukairshowguide\.co\.uk/, '').replace(/\/$/, '') || '/';
  }
  // change the words only, so arrows and badges inside the link stay
  function setText(el, words){
    for(var n = el.firstChild; n; n = n.nextSibling){
      if(n.nodeType === 3 && n.nodeValue.trim()){
        if(n.nodeValue.trim() !== words) n.nodeValue = n.nodeValue.replace(n.nodeValue.trim(), words);
        return;
      }
    }
  }
  // a phone menu section: the button, then the list of links under it
  function sectionHas(btn, p){
    var list = btn.nextElementSibling;
    if(!list) return false;
    return [].some.call(list.querySelectorAll('a'), function(a){ return path(a) === p; });
  }

  function apply(head){
    // the five doors menu names its own tabs and links: leave them as they are
    if(head.getAttribute('data-doors')) return;
    // computer tabs
    [].forEach.call(head.querySelectorAll('.m>.it>.t'), function(t){
      var p = path(t);
      if(p === FEATURED) setText(t, 'Featured Airshows');
      else if(p === CALENDAR) setText(t, 'Find Your Airshow');
    });
    // phone menu sections
    [].forEach.call(head.querySelectorAll('.mb .mi>button'), function(b){
      if(sectionHas(b, FEATURED)) setText(b, 'Featured Airshows');
      else if(sectionHas(b, CALENDAR)) setText(b, 'Find Your Airshow');
    });
    // links inside the drop-downs
    [].forEach.call(head.querySelectorAll('.dd a,.ms a'), function(a){
      var p = path(a);
      if(SHOW_NAMES[p]) setText(a, SHOW_NAMES[p]);
      else if(p === CALENDAR) setText(a, 'UK Airshow Calendar');
    });
  }

  function attach(){
    var head = document.getElementById('ukag');
    if(!head) return false;
    var st = document.createElement('style');
    st.id = 'ukag-menu-fix';
    st.textContent = CSS;
    document.head.appendChild(st);
    apply(head);
    // the header redraws parts of itself (log in, phone menu), so check again when it changes
    var busy = false;
    new MutationObserver(function(){
      if(busy) return;
      busy = true;
      setTimeout(function(){ apply(head); busy = false; }, 50);
    }).observe(head, { childList: true, subtree: true });
    window.dispatchEvent(new Event('resize'));
    return true;
  }

  var tries = 0;
  (function wait(){
    if(attach()) return;
    if(++tries < 80) setTimeout(wait, 150);
  })();
})();

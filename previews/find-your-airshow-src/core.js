/* Find your Air Show: shared logic for all three designs.
   Live show data comes from the Featured Air Shows collection through the Wix page code ({type:'fas-data', items}).
   Members: {type:'fas-member', loggedIn, saved:[...], been:[...]} in, fas-save / fas-been out, fas-ready on load.
   Each design defines window.FYA_VIEW(c, h) which draws everything except the radar and key details. */
(function(){
  var SITE = 'https://www.ukairshowguide.co.uk/';
  var IMG = 'https://jskedge1.github.io/airshow-pages/find-img/';
  var HUB = SITE + 'my-airshow-hub';
  var $ = function(id){ return document.getElementById(id); };
  function esc(t){ return String(t == null ? '' : t).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }

  /* Facts this page needs that the collection does not hold, keyed by the show page address. */
  var META = {
    'riat':                             {k:'riat', off:'https://www.airtattoo.com/',  lat:51.15, lon:-1.75, stn:'Salisbury',              mo:'July',      img:'rafale.jpg'},
    'cosfordairshow':                   {k:'cosf', off:'https://cosfordairshow.co.uk/',  lat:52.64, lon:-2.31, stn:'Cosford',              mo:'June',      img:'typhoon-static.jpg'},
    'midlandsairfestival':              {k:'midl', off:'https://www.midlandsairfestival.com/',  lat:52.19, lon:-1.92, stn:'Redditch',             mo:'June',      img:'thunderbolt.jpg'},
    'eastbourneairshow':                {k:'eastb', off:'https://www.visiteastbourne.com/airshow', lat:50.76, lon:0.29,  stn:'Eastbourne',           mo:'August',    img:'blenheim-smoke.jpg'},
    'clactonairshow':                   {k:'clac', off:'https://clactonairshow.com/',  lat:51.79, lon:1.15,  stn:'Clacton on Sea',       mo:'August',    img:'pitts.jpg'},
    'walesairshow':                     {k:'wales', off:'https://www.walesnationalairshow.com/', lat:51.61, lon:-3.95, stn:'Swansea',              mo:'July',      img:'chinook.jpg'},
    'duxfordairshows':                  {k:'dux', off:'https://www.iwm.org.uk/airshows',   lat:52.09, lon:0.13,  stn:'Whittlesford Parkway', mo:'June',      img:'b17.jpg'},
    'shuttleworthairshows':             {k:'shut', off:'https://www.shuttleworth.org/air-shows',  lat:52.09, lon:-0.32, stn:'Biggleswade',          mo:'May',       img:'swordfish.jpg'},
    'headcorn-air-show':                {k:'head', off:'https://headcornairshow.com/',  lat:51.16, lon:0.68,  stn:'Headcorn',             mo:'June',      img:'https://jskedge1.github.io/airshow-pages/camping-layout/img/e0c95ed4bee341b0.webp'},
    'little-gransden-air-and-car-show': {k:'gran', off:'https://littlegransdenairshow.co.uk/',  lat:52.17, lon:-0.14, stn:'St Neots',             mo:'August',    img:'spitfire.jpg'},
    'southport-air-show':               {k:'sport', off:'https://www.visitsouthport.com/airshow', lat:53.65, lon:-3.01, stn:'Southport',            mo:'June', img:'https://static.wixstatic.com/media/a0546b_eca2a0e42f7a4b93bb8fd2e5bb4b471b~mv2.jpg'},
    'blackpool-air-show':               {k:'bpool', off:'https://www.visitblackpool.com/things-to-do/events/blackpool-air-show/', lat:53.81, lon:-3.05, stn:'Blackpool North',      mo:'August',    img:'https://static.wixstatic.com/media/a0546b_a7b4f37f7bba44838efc5d671948ae61~mv2.jpg'},
    'international-ayr-show':           {k:'ayr', off:'https://destinationsouthayrshire.co.uk/ayrshow/',   lat:55.46, lon:-4.63, stn:'Ayr',                  mo:'September', img:'c17.jpg'}
  };

  /* Used until the live data arrives, and if it never does. Copied from the Featured Air Shows collection on 17 Dec 2026. */
  var FALLBACK = /*@FALLBACK@*/[];

  var CITIES = [
    {id:'london',n:'London',lat:51.507,lon:-0.128},{id:'birmingham',n:'Birmingham',lat:52.486,lon:-1.890},{id:'manchester',n:'Manchester',lat:53.480,lon:-2.242},
    {id:'bristol',n:'Bristol',lat:51.455,lon:-2.588},{id:'leeds',n:'Leeds',lat:53.800,lon:-1.549},{id:'newcastle',n:'Newcastle',lat:54.978,lon:-1.618},
    {id:'glasgow',n:'Glasgow',lat:55.864,lon:-4.252},{id:'cardiff',n:'Cardiff',lat:51.481,lon:-3.179},{id:'norwich',n:'Norwich',lat:52.630,lon:1.297},
    {id:'southampton',n:'Southampton',lat:50.909,lon:-1.404},{id:'chelmsford',n:'Chelmsford',lat:51.736,lon:0.469},{id:'nottingham',n:'Nottingham',lat:52.954,lon:-1.158},
    {id:'liverpool',n:'Liverpool',lat:53.408,lon:-2.991},{id:'edinburgh',n:'Edinburgh',lat:55.953,lon:-3.188},{id:'exeter',n:'Exeter',lat:50.718,lon:-3.534}
  ];
  var TABS = [
    {id:'all',label:'All shows'},
    {id:'military',label:'Military'},
    {id:'seafront',label:'Seaside and free'},
    {id:'historic',label:'Historic'},
    {id:'festival',label:'Festivals and small fields'},
    {id:'camping',label:'Camping on site'}
  ];
  var SORTS = [{id:'date',label:'Soonest'},{id:'near',label:'Nearest'},{id:'az',label:'A to Z'}];
  var MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  var SEASON = ['May','June','July','August','September','October'];
  var WXT = {sun:'Sunny', cloud:'Cloudy', rain:'Showers'};
  var GATES = ['A1','A2','B4','B6','C3','C7','D2','D5','E1','E8','F3','F6','G2','G4','H1','H5'];
  var WORDS = ['No','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen','Twenty'];

  var S = {tab:'all', sort:'date', sel:'', home:'london', mode:'car', member:{loggedIn:false, saved:{}, been:{}}, join:'', sound:false, wx:{}};
  try { var hm = localStorage.getItem('fya-home'); if (hm) S.home = hm; var so = localStorage.getItem('fya-sort'); if (so) S.sort = so; } catch (e) {}
  var shows = [];

  function slugOf(link){ return String(link || '').replace(/^https?:\/\/(www\.)?ukairshowguide\.co\.uk\//, '').replace(/[\/?#].*$/, ''); }
  function imgUrl(v, w, h){
    if (!v) return '';
    if (typeof v === 'object') v = v.src || v.url || '';
    var id = v, m = /^wix:image:\/\/v1\/([^\/#]+)/.exec(v);
    if (m) id = m[1];
    else if (/^https?:/.test(v)) { var m2 = /static\.wixstatic\.com\/media\/([^\/?#]+)/.exec(v); if (!m2) return v; id = m2[1]; }
    return 'https://static.wixstatic.com/media/' + id + '/v1/fill/w_' + w + ',h_' + h + ',al_c,q_80/' + id;
  }
  function spare(f){ return /^https?:/.test(f) ? f : IMG + f; }
  function today(){ var d = new Date(); d.setHours(0,0,0,0); return d; }
  /* Reads dates written like "Fri 16 to Sun 18 July", "19 to 20 June, 11 to 12 Sept" or "Seven shows, 9 May to 25 Sept". */
  function parseDates(txt){
    var out = [], re = /(\d{1,2})(?:st|nd|rd|th)?(?:\s+to\s+(?:[A-Za-z]{3}\s+)?(\d{1,2})(?:st|nd|rd|th)?)?\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*/g, m, t = today();
    while ((m = re.exec(String(txt || '')))) {
      var mi = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].indexOf(m[3]);
      var a = +m[1], b = m[2] ? +m[2] : a, y = t.getFullYear();
      var end = new Date(y, mi, b); if (end < t) y++;
      out.push({start:new Date(y, mi, a), end:new Date(y, mi, b)});
    }
    return out;
  }
  function fmt(d){ return d.getDate() + ' ' + MONTHS[d.getMonth()]; }
  function fmtShort(d){ return d.getDate() + ' ' + MONTHS[d.getMonth()].slice(0,3); }
  function dist(a, b){ var r = Math.PI/180, dl = (b.lat-a.lat)*r, dn = (b.lon-a.lon)*r; var x = Math.sin(dl/2)*Math.sin(dl/2) + Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin(dn/2)*Math.sin(dn/2); return Math.round(2*3959*Math.asin(Math.sqrt(x))); }
  function isFree(s){ return /free/i.test(s.entry) || s.filters.indexOf('free') > -1; }

  function build(items){
    var t = today();
    shows = items.filter(function(x){ return x && x.showOnSite !== false && META[slugOf(x.pageLink)]; })
      .sort(function(a, b){ return (a.sortOrder || 0) - (b.sortOrder || 0); })
      .map(function(x, i){
        var slug = slugOf(x.pageLink), meta = META[slug];
        var runs = parseDates(x.dates).sort(function(a, b){ return a.start - b.start; });
        var next = null; runs.forEach(function(r){ if (!next && r.end >= t) next = r; });
        var days = next ? Math.max(0, Math.round((next.start - t) / 86400000)) : null;
        var filters = (x.filters || []).map(function(f){ return String(f).toLowerCase(); });
        if (/airfield/i.test(x.showType) && filters.indexOf('festival') < 0) filters.push('festival');
        var mo = next ? MONTHS[next.start.getMonth()] : meta.mo;
        (SEASON.concat(MONTHS)).forEach(function(m){ if (!next && new RegExp('\\b' + m + '\\b').test(x.dates || '')) mo = m; });
        return {
          slug:slug, key:meta.k, n:x.title, short:x.shortName || x.title, p:x.location, type:x.showType || '', entry:x.entry || '',
          what:x.whatYouGet || '', url:x.pageLink, off:meta.off || '', filters:filters, lat:meta.lat, lon:meta.lon, stn:meta.stn,
          img: imgUrl(x.image, 960, 640) || spare(meta.img), thumb: imgUrl(x.image, 160, 160) || spare(meta.img),
          datesTxt:x.dates || '', next:next, days:days, mo:mo, order:i,
          soon:!!x.comingSoon, isNew:!!(x.newTag || x.isNew), updated: x.updatedOn ? String(x.updatedOn) : '',
          news: [].concat(x.lineupNews || []).filter(Boolean), gate: GATES[i % GATES.length]
        };
      });
    if (!shows.length) return;
    if (!S.sel || !shows.some(function(s){ return s.slug === S.sel; })) S.sel = '';
    fetchWeather();
    render();
  }

  function home(){ for (var i = 0; i < CITIES.length; i++) if (CITIES[i].id === S.home) return CITIES[i]; return CITIES[0]; }
  function byDate(a, b){
    if (a.days !== null && b.days !== null) return a.days - b.days;
    if (a.days !== null) return -1; if (b.days !== null) return 1;
    return MONTHS.indexOf(a.mo) - MONTHS.indexOf(b.mo);
  }
  function sorted(list){
    var l = list.slice();
    if (S.sort === 'near') l.sort(function(a, b){ return a.mi - b.mi; });
    else if (S.sort === 'az') l.sort(function(a, b){ return a.n.replace(/^The /, '').localeCompare(b.n.replace(/^The /, '')); });
    else l.sort(byDate);
    return l;
  }
  function visible(){ return shows.filter(function(s){ return S.tab === 'all' || s.filters.indexOf(S.tab) > -1; }); }
  function wxIcon(w){
    if (w === 'sun') return '<svg class="wx" viewBox="0 0 24 24" fill="none" stroke="#F4C542" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/></svg>';
    if (w === 'cloud') return '<svg class="wx" viewBox="0 0 24 24" fill="none" stroke="#DCE6EE" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 18h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 2A3 3 0 0 0 7 18z"/></svg>';
    if (w === 'rain') return '<svg class="wx" viewBox="0 0 24 24" fill="none" stroke="#8FB8FF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 15h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 2A3 3 0 0 0 7 15zM8 19l-1 2M12 19l-1 2M16 19l-1 2"/></svg>';
    return '';
  }

  /* Shared pieces each design can use inside its cards */
  var ICON = {
    plus:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    tick:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>',
    arrow:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>',
    plane:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 20h20M5 17l-2-6 2-.5 3 4 9-2.5c1.4-.4 2.6.3 2.8 1.2.2.8-.5 1.6-1.6 1.9z"/></svg>',
    pin:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    cal:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    ext:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/></svg>',
    radar:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12l6-6"/></svg>'
  };
  function tags(s, cls){
    cls = cls || 'tag';
    return (s.isNew ? '<span class="' + cls + ' t-new">New</span>' : '') + (s.updated ? '<span class="' + cls + ' t-upd">Updated ' + esc(s.updated) + '</span>' : '') + (s.soon ? '<span class="' + cls + ' t-soon">Guide coming soon</span>' : '');
  }
  function actions(s){
    var M = S.member, saved = M.loggedIn && M.saved[s.slug], been = M.loggedIn && M.been[s.slug];
    return '<button type="button" class="save' + (saved ? ' done' : '') + '" data-save="' + s.slug + '">' + (saved ? ICON.tick + 'Saved to my hub' : ICON.plus + 'Save to my hub') + '</button>'
      + (M.loggedIn ? '<button type="button" class="linkbtn red" data-been="' + s.slug + '">' + (been ? 'Remove my stamp' : 'I have been to this show') + '</button>' : '')
      + '<button type="button" class="linkbtn" data-pick="' + s.slug + '">Show on the radar</button>'
      + (s.off ? '<a class="linkbtn" href="' + esc(s.off) + '" target="_blank" rel="noopener">Official website</a>' : '');
  }
  function join(s){
    return (!S.member.loggedIn && S.join === s.slug) ? '<div class="join"><span><b>Log in or join to save shows to your hub.</b> It is free, and you will get line up alerts for every show you save.</span><a class="j1" href="' + HUB + '" target="_top">Open My Airshow Hub</a></div>' : '';
  }
  function been(s){ return S.member.loggedIn && S.member.been[s.slug]; }
  function daysTxt(s){ return s.days === null ? 'Dates to be announced' : s.days === 0 ? 'Today' : s.days + (s.days === 1 ? ' day to go' : ' days to go'); }

  function render(){
    var H = home();
    shows.forEach(function(s){ s.mi = dist(H, s); });
    var list = sorted(visible());
    var dated = shows.filter(function(s){ return s.days !== null; }).sort(function(a, b){ return a.days - b.days; });

    /* key details (ids are shared by every design) */
    if ($('kd-count')) $('kd-count').textContent = shows.length;
    if ($('kd-banner')) $('kd-banner').textContent = (WORDS[shows.length] || shows.length) + ' featured shows for 2027';
    if ($('kd-free')) $('kd-free').textContent = shows.filter(isFree).length;
    if ($('kd-next')) $('kd-next').textContent = dated.length ? dated[0].short + ', ' + (dated[0].days === 0 ? 'today' : dated[0].days + ' days') : 'Dates to come';
    if ($('kd-dated')) $('kd-dated').textContent = dated.length + ' of ' + shows.length;

    /* tabs and sort buttons */
    if ($('tabs')) $('tabs').innerHTML = TABS.map(function(t){
      var n = t.id === 'all' ? shows.length : shows.filter(function(s){ return s.filters.indexOf(t.id) > -1; }).length;
      if (!n) return '';
      return '<button type="button" class="tk' + (S.tab === t.id ? ' on' : '') + '" data-tab="' + t.id + '" aria-pressed="' + (S.tab === t.id) + '">' + esc(t.label) + '<span class="ct">' + n + '</span></button>';
    }).join('');
    if ($('sorts')) $('sorts').innerHTML = '<span class="sortlbl">Sort</span>' + SORTS.map(function(o){
      return '<button type="button" class="sk' + (S.sort === o.id ? ' on' : '') + '" data-sort="' + o.id + '" aria-pressed="' + (S.sort === o.id) + '">' + o.label + '</button>';
    }).join('');

    /* line up news */
    var news = [];
    shows.forEach(function(s){ s.news.forEach(function(t){ news.push({t:t, s:s}); }); });
    if ($('arrivals')) $('arrivals').innerHTML = news.length
      ? '<div class="arr-move">' + news.concat(news).map(function(a){ var down = /withdrawn|cancel/i.test(a.t); return '<a class="arr-item" href="' + esc(a.s.url) + '" target="_top"><span class="arr-dot' + (down ? ' down' : '') + '"></span>' + esc(a.t) + ' <b>' + esc(a.s.short) + '</b></a>'; }).join('') + '</div>'
      : '<div class="arr-empty">Aircraft will scroll through here as each show confirms its 2027 line up, so take a look back now and then.</div>';

    /* weekend pairs */
    var pairs = [];
    for (var i = 0; i < dated.length; i++) for (var j = i + 1; j < dated.length; j++) {
      var a = dated[i], b = dated[j], gapDays = Math.abs(a.days - b.days), gap = dist(a, b);
      if (gapDays <= 3 && gap <= 120) pairs.push({a:a, b:b, gap:gap});
    }

    var sel = shows.filter(function(s){ return s.slug === S.sel; })[0] || null;
    var near = (list.length ? list : shows).slice().sort(function(a, b){ return a.mi - b.mi; })[0];
    var label = TABS.filter(function(t){ return t.id === S.tab; })[0] || TABS[0];

    window.FYA_VIEW({H:H, list:list, all:shows, dated:dated, pairs:pairs, sel:sel, near:near, S:S, label:label, season:SEASON},
      {esc:esc, fmt:fmt, fmtShort:fmtShort, isFree:isFree, tags:tags, actions:actions, join:join, been:been, daysTxt:daysTxt, ICON:ICON, $:$});

    renderRadar(H, list, sel || near);
  }

  function renderRadar(H, list, sel){
    if (!$('scope')) return;
    var r = Math.PI/180;
    $('scope').innerHTML = '<div class="ring r1"></div><div class="ring r2"></div><div class="ring r3"></div><div class="ring r4"></div>'
      + '<span class="ringlbl" style="top:38%">50</span><span class="ringlbl" style="top:26%">100</span><span class="ringlbl" style="top:14%">150</span><span class="ringlbl" style="top:2.5%">200 miles</span>'
      + '<div class="axis ax1"></div><div class="axis ax2"></div><div class="sweep"></div><div class="home"></div>'
      + list.map(function(s){
        var x = (s.lon - H.lon) * Math.cos(H.lat*r) * 69, y = (s.lat - H.lat) * 69, d = Math.sqrt(x*x + y*y), k = d > 200 ? 200/d : 1;
        var w = S.wx[s.slug];
        return '<button type="button" class="blip' + (s.slug === sel.slug ? ' on' : '') + '" style="left:' + (50 + x*k/200*48).toFixed(1) + '%;top:' + (50 - y*k/200*48).toFixed(1) + '%" data-pick="' + s.slug + '" aria-label="' + esc(s.n) + '"><span class="dot' + (isFree(s) ? ' free' : '') + '"></span>' + (w ? wxIcon(w.k) : '') + '<span class="bname">' + esc(s.short) + (w ? ', ' + WXT[w.k] + ' ' + w.t + '°C' : '') + '</span></button>';
      }).join('');
    var sw = S.wx[sel.slug], near = (list.length ? list : shows).slice().sort(function(a, b){ return a.mi - b.mi; })[0];
    $('rs-sel').textContent = sel.short;
    $('rs-legl').textContent = S.mode === 'train' ? 'Nearest station' : 'From ' + H.n;
    $('rs-legv').textContent = S.mode === 'train' ? sel.stn : 'About ' + sel.mi + ' miles';
    $('rs-wx').textContent = sw ? WXT[sw.k] + ', ' + sw.t + '°C' : 'Shows a week before';
    $('rs-close').textContent = near.short + ', ' + near.mi + ' mi';
    if ($('rs-open')) { $('rs-open').href = sel.url; $('rs-open').querySelector('span').textContent = 'Open the ' + sel.short + ' guide'; }
    $('rs-note').textContent = S.mode === 'train'
      ? 'This is the nearest station to each show. Quite a few shows run shuttle buses from the station, so I would take a look at the Getting There section of each guide.'
      : 'Teal blips need tickets and red blips are free to watch. Shows over 200 miles away sit on the outer ring.';
    [].forEach.call(document.querySelectorAll('.mbtn'), function(b){ var on = b.getAttribute('data-mode') === S.mode; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
  }

  window.FYA_RENDER = function(){ if (shows.length) render(); };

  /* weather from Open-Meteo, only for shows starting within the next 7 days */
  function fetchWeather(){
    shows.forEach(function(s){
      if (s.days === null || s.days > 7 || S.wx[s.slug]) return;
      var d = s.next.start, iso = d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
      fetch('https://api.open-meteo.com/v1/forecast?latitude=' + s.lat + '&longitude=' + s.lon + '&daily=weathercode,temperature_2m_max&timezone=Europe%2FLondon&start_date=' + iso + '&end_date=' + iso)
        .then(function(r){ return r.json(); })
        .then(function(j){
          var c = j.daily.weathercode[0], tmax = Math.round(j.daily.temperature_2m_max[0]);
          S.wx[s.slug] = {k: c <= 1 ? 'sun' : (c >= 51 ? 'rain' : 'cloud'), t: tmax};
          render();
        }).catch(function(){});
    });
  }

  /* home city list */
  if ($('home')) {
    $('home').innerHTML = CITIES.slice().sort(function(a, b){ return a.n.localeCompare(b.n); }).map(function(c){ return '<option value="' + c.id + '">' + esc(c.n) + '</option>'; }).join('');
    $('home').value = S.home;
    $('home').addEventListener('change', function(e){ S.home = e.target.value; try { localStorage.setItem('fya-home', S.home); } catch (err) {} render(); });
  }

  /* Red Arrows formation, for designs that have a #formation box */
  var HAWK = 'https://static.wixstatic.com/media/a0546b_8c7af18769714dbbb95d5cbc05011e28~mv2.webp';
  if ($('formation')) $('formation').innerHTML = [[400,110,'r'],[322,62,'w'],[322,158,'b'],[244,14,'r'],[244,206,'b']].map(function(j){
    return '<div class="jet" style="left:' + j[0] + 'px;top:' + j[1] + 'px"><div class="smoke s-' + j[2] + '"></div><img src="' + HAWK + '" alt=""></div>';
  }).join('');

  /* toast */
  var toastTimer;
  function flash(msg){ clearTimeout(toastTimer); $('toast').innerHTML = '<div class="toast" role="status">' + esc(msg) + '</div>'; toastTimer = setTimeout(function(){ $('toast').innerHTML = ''; }, 2800); }

  /* sound: a soft jet flypast every 15 seconds, off until the visitor turns it on */
  var ac = null, jetTimer = null;
  function playJet(){
    try {
      if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
      var t = ac.currentTime, len = ac.sampleRate * 4, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0), last = 0;
      for (var i = 0; i < len; i++) { last = (last + 0.04 * (Math.random() * 2 - 1)) / 1.04; d[i] = last * 3.2; }
      var src = ac.createBufferSource(); src.buffer = buf;
      var f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.7;
      f.frequency.setValueAtTime(260, t); f.frequency.exponentialRampToValueAtTime(1300, t + 1.7); f.frequency.exponentialRampToValueAtTime(180, t + 4);
      var g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.9, t + 1.7); g.gain.exponentialRampToValueAtTime(0.0001, t + 4);
      src.connect(f); f.connect(g);
      if (ac.createStereoPanner) { var p = ac.createStereoPanner(); p.pan.setValueAtTime(-1, t); p.pan.linearRampToValueAtTime(1, t + 4); g.connect(p); p.connect(ac.destination); } else g.connect(ac.destination);
      src.start(t); src.stop(t + 4);
    } catch (e) {}
  }
  function soundBtn(){
    var b = $('soundbtn'); if (!b) return;
    b.classList.toggle('on', S.sound); b.setAttribute('aria-pressed', String(S.sound));
    b.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/>' + (S.sound ? '<path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>' : '<path d="M17 9l5 6M22 9l-5 6"/>') + '</svg>' + (S.sound ? 'Sound on' : 'Sound off');
  }
  if ($('soundbtn')) $('soundbtn').addEventListener('click', function(){
    S.sound = !S.sound; clearInterval(jetTimer);
    if (S.sound) { playJet(); jetTimer = setInterval(playJet, 15000); }
    soundBtn();
  });
  soundBtn();

  /* clicks */
  $('fya').addEventListener('click', function(e){
    var el;
    if ((el = e.target.closest('[data-tab]'))) { S.tab = el.getAttribute('data-tab'); render(); return; }
    if ((el = e.target.closest('[data-sort]'))) { S.sort = el.getAttribute('data-sort'); try { localStorage.setItem('fya-sort', S.sort); } catch (err) {} render(); return; }
    if ((el = e.target.closest('[data-mode]'))) { S.mode = el.getAttribute('data-mode'); render(); return; }
    if ((el = e.target.closest('[data-pick]'))) {
      S.sel = el.getAttribute('data-pick'); render();
      var rb = $('radar'); if (rb && el.closest('.passes,#passes,.board,#board,.season,#season')) { var top = rb.getBoundingClientRect().top; if (top < 0 || top > window.innerHeight - 120) rb.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block:'start'}); }
      return;
    }
    if ((el = e.target.closest('[data-save]'))) {
      var k = el.getAttribute('data-save'), s = shows.filter(function(x){ return x.slug === k; })[0];
      if (!S.member.loggedIn) { S.join = S.join === k ? '' : k; render(); return; }
      var on = !S.member.saved[k]; S.member.saved[k] = on;
      try { window.parent.postMessage({type:'fas-save', show:k, saved:on}, '*'); } catch (err) {}
      flash(on ? s.short + ' saved. You will get line up alerts for it' : s.short + ' removed from your hub');
      render(); return;
    }
    if ((el = e.target.closest('[data-been]'))) {
      var b = el.getAttribute('data-been'), was = !!S.member.been[b]; S.member.been[b] = !was;
      try { window.parent.postMessage({type:'fas-been', show:b, been:!was}, '*'); } catch (err) {}
      if (!was) flash('Stamped. Added to your past shows log');
      render(); return;
    }
  });

  window.addEventListener('message', function(e){
    var d = e.data;
    if (!d || typeof d !== 'object') return;
    if (d.type === 'fas-data' && Array.isArray(d.items) && d.items.length) build(d.items);
    if (d.type === 'fas-member') {
      var sv = {}, bn = {};
      (d.saved || []).forEach(function(k){ sv[slugOf(k) || k] = true; });
      (d.been || []).forEach(function(k){ bn[slugOf(k) || k] = true; });
      S.member = {loggedIn:!!d.loggedIn, saved:sv, been:bn};
      if (shows.length) render();
    }
  });

  build(FALLBACK.slice());
  try { window.parent.postMessage({type:'fas-ready'}, '*'); } catch (err) {}
})();

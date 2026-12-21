/* site-flow.js: the "Where next" block at the foot of the show, transport and Plan your day pages,
   the in-page logo bar taken off the show pages (the site header already carries the logo),
   and plain red and navy buttons with the opposite colour on hover (transport buttons keep their own look).
   Reviewed as a draft, 21 Dec 2026. Breadcrumbs are left exactly as they are.
   On the live site the guide sits inside the airshow-page element's shadow root, so everything is done there.
   Loaded by transport-clean.js on the transport and show pages, and by a script tag on the other Plan your day pages. */
(function(){
  if(window.__siteFlow) return; window.__siteFlow=1;
  var M={"/camping-layout/duxford.html":"/duxfordairshows","/camping-layout/shuttleworth.html":"/shuttleworthairshows","/camping-layout/midlands.html":"/midlandsairfestival","/camping-layout/cosford.html":"/cosfordairshow","/camping-layout/southport.html":"/southport-air-show","/camping-layout/headcorn.html":"/headcorn-air-show","/camping-layout/wales.html":"/walesairshow","/camping-layout/blackpool.html":"/blackpool-air-show","/camping-layout/eastbourne.html":"/eastbourneairshow","/camping-layout/clacton.html":"/clactonairshow","/camping-layout/gransden.html":"/little-gransden-air-and-car-show","/camping-layout/ayr.html":"/international-ayr-show","/public-transport.html":"/airshow-public-transport","/bus-routes/index.html":"/bus-route","/train-routes/duxford.html":"/train-to-duxford","/train-routes/shuttleworth.html":"/train-to-shuttleworth","/train-routes/midlands.html":"/train-to-midlands","/train-routes/cosford.html":"/train-to-cosford","/train-routes/southport.html":"/train-to-southport","/train-routes/headcorn.html":"/train-to-headcorn","/train-routes/riat.html":"/train-to-riat","/train-routes/wales.html":"/train-to-swansea","/train-routes/blackpool.html":"/train-to-blackpool","/train-routes/eastbourne.html":"/train-to-eastbourne","/train-routes/clacton.html":"/train-to-clacton","/road-routes/clacton.html":"/clacton-by-road","/train-routes/gransden.html":"/train-to-little-gransden","/train-routes/ayr.html":"/train-to-ayr","/visitor-planning-guides.html":"/visitorplanningguides","/planning-your-first-airshow.html":"/planning-your-first-airshow","/first-airshow-which-show.html":"/first-airshow-which-show","/plan-your-2027-airshow.html":"/plan-your-2027-airshow","/airshows-on-a-budget.html":"/airshows-on-a-budget","/first-airshow-getting-there.html":"/first-airshow-getting-there","/first-airshow-accommodation.html":"/first-airshow-accommodation","/camping-hub.html":"/camping-at-airshows","/night-before.html":"/night-before-an-airshow","/first-airshow-what-to-pack.html":"/first-airshow-what-to-pack","/airshow-security.html":"/airshow-security","/first-airshow-where-to-watch.html":"/first-airshow-where-to-watch","/first-airshow-on-the-day.html":"/first-airshow-on-the-day","/food-and-drink.html":"/foodanddrinkatairshows","/first-airshow-safety.html":"/first-airshow-safety","/first-airshow-weather.html":"/first-airshow-weather","/calm-visit.html":"/calm-airshow-visit","/getting-home.html":"/getting-home-from-an-airshow","/bus-routes/1-wales.html":"/1-wales","/bus-routes/10-blackpool.html":"/10-blackpool","/bus-routes/11-blackpool.html":"/11-blackpool","/bus-routes/12-eastbourne.html":"/12-eastbourne","/bus-routes/12-headcorn.html":"/12-headcorn","/bus-routes/12x-eastbourne.html":"/12x-eastbourne","/bus-routes/132-duxford.html":"/132-duxford","/bus-routes/13x-eastbourne.html":"/13x-eastbourne","/bus-routes/14-blackpool.html":"/14-blackpool","/bus-routes/2-clacton.html":"/2-clacton","/bus-routes/2-southport.html":"/2-southport","/bus-routes/2-wales.html":"/2-wales","/bus-routes/247-midlands.html":"/247-midlands","/bus-routes/25-eastbourne.html":"/25-eastbourne","/bus-routes/28-eastbourne.html":"/28-eastbourne","/bus-routes/2a-clacton.html":"/2a-clacton","/bus-routes/2a-wales.html":"/2a-wales","/bus-routes/3-clacton.html":"/3-clacton","/bus-routes/3-eastbourne.html":"/3-eastbourne","/bus-routes/300-southport.html":"/300-southport","/bus-routes/347-southport.html":"/347-southport","/bus-routes/375-southport.html":"/375-southport","/bus-routes/37a-southport.html":"/37a-southport","/bus-routes/385-southport.html":"/385-southport","/bus-routes/3a-wales.html":"/3a-wales","/bus-routes/4-ayr.html":"/4-ayr","/bus-routes/4-clacton.html":"/4-clacton","/bus-routes/42-ayr.html":"/42-ayr","/bus-routes/42-blackpool.html":"/42-blackpool","/bus-routes/44-southport.html":"/44-southport","/bus-routes/47-southport.html":"/47-southport","/bus-routes/5c-blackpool.html":"/5c-blackpool","/bus-routes/6-clacton.html":"/6-clacton","/bus-routes/61-blackpool.html":"/61-blackpool","/bus-routes/68-blackpool.html":"/68-blackpool","/bus-routes/6a-clacton.html":"/6a-clacton","/bus-routes/7-clacton.html":"/7-clacton","/bus-routes/74-clacton.html":"/74-clacton","/bus-routes/74-shuttleworth.html":"/74-shuttleworth","/bus-routes/74b-clacton.html":"/74b-clacton","/bus-routes/76-clacton.html":"/76-clacton","/bus-routes/76-riat.html":"/76-riat","/bus-routes/77-riat.html":"/77-riat","/bus-routes/78-clacton.html":"/78-clacton","/bus-routes/9-ayr.html":"/9-ayr","/bus-routes/9-clacton.html":"/9-clacton","/bus-routes/98a-clacton.html":"/98a-clacton","/bus-routes/99-eastbourne.html":"/99-eastbourne","/bus-routes/9a-clacton.html":"/9a-clacton","/bus-routes/x1-wales.html":"/x1-wales","/bus-routes/x2-southport.html":"/x2-southport","/bus-routes/x37-southport.html":"/x37-southport","/bus-routes/x42-ayr.html":"/x42-ayr","/bus-routes/x77-ayr.html":"/x77-ayr"};
  var PATHS={}; for(var k in M) PATHS[M[k]]=1;
  /* GitHub copy (or an HTML box): the page itself. Live site: the airshow-page element's shadow root. */
  var GH=/github\.io$/i.test(location.hostname);
  function here(){
    if(GH) return M[location.pathname.replace(/^.*?\/airshow-pages/,'')]||'';
    var p=location.pathname.replace(/\/+$/,'')||'/'; return PATHS[p]?p:'';
  }
  function guideRoot(){
    if(GH) return document;
    var hs=document.querySelectorAll('airshow-page');
    for(var i=0;i<hs.length;i++){var r=hs[i].shadowRoot;if(r&&r.querySelector('.ae-body'))return r;}
    return null;
  }
  /* inside the shadow root: "html body" in a selector becomes the guide's own .ae-body box */
  var TQ='html:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body ';
  function fix(c){return c.split(TQ).join('.ae-body:not(#tq0):not(#tq1):not(#tq2):not(#tq3) ').replace(/html body /g,'.ae-body ');}
  function shim(R){
    if(R===document) return document;
    var real=document;
    return {
      get body(){return R.querySelector('.ae-body');},
      head:{appendChild:function(n){if(n&&n.tagName==='STYLE')n.textContent=fix(n.textContent);return R.appendChild(n);}},
      querySelector:function(s){return R.querySelector(s);},
      querySelectorAll:function(s){return R.querySelectorAll(s);},
      getElementById:function(i){return R.getElementById(i);},
      createElement:function(t){return real.createElement(t);},
      documentElement:real.documentElement
    };
  }
  function tick(){
    var h=here(); if(!h) return;
    var R=guideRoot(); if(!R) return;
    var body=R===document?document.body:R.querySelector('.ae-body'); if(!body) return;
    if(!body.__sf||body.__sf.h!==h) body.__sf={h:h,run:boot(shim(R),h)};
    try{body.__sf.run();}catch(e){}
  }
  function start(){tick();setInterval(tick,1000);document.addEventListener('click',function(){setTimeout(tick,400);},true);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();

  function boot(document,HERE){
  var S='https://www.ukairshowguide.co.uk';
  var DOOR={shows:['Find a show','/air-shows-guides'],plan:['Plan your day','/visitorplanningguides'],photo:['Photography','/airshow-photography-hub'],family:['Aircraft and family','/airshow-aircraft-a-to-z'],news:['News and community','/community'],about:['About us','/meettheteam']};

  /* shows in date order: [path, name, short, dates, travel pages] */
  var SHOWS=[
    ['/duxfordairshows','IWM Duxford Air Shows','Duxford','May to October, seven events',[['/train-to-duxford','Train to Cambridge for IWM Duxford']],'Duxford'],
    ['/shuttleworthairshows','Shuttleworth Air Shows','Shuttleworth','9 May to 25 Sept, seven shows',[['/train-to-shuttleworth','Train to Biggleswade for Shuttleworth']],'Old Warden'],
    ['/midlandsairfestival','Midlands Air Festival','Midlands','Fri 4 to Sun 6 June',[['/train-to-midlands','Train to Midlands Air Festival']],'the Midlands Air Festival'],
    ['/cosfordairshow','The RAF Air Show, Cosford','RAF Air Show','Sun 13 June',[['/train-to-cosford','Train to Cosford']],'the RAF Air Show'],
    ['/southport-air-show','Southport Air Show','Southport','Sat 26 June, with Armed Forces Day',[['/train-to-southport','Train to Southport']],'Southport'],
    ['/headcorn-air-show','Headcorn International Airshow','Headcorn','Sat 26 to Sun 27 June',[['/train-to-headcorn','Train to Headcorn']],'Headcorn'],
    ['/riat','Royal International Air Tattoo','RIAT','Fri 16 to Sun 18 July',[['/train-to-riat','Train to RIAT']],'RIAT'],
    ['/walesairshow','Wales National Airshow','Wales','Sat 24 to Sun 25 July',[['/train-to-swansea','Train to Swansea']],'Swansea Bay'],
    ['/blackpool-air-show','Blackpool Air Show','Blackpool','Sat 7 to Sun 8 August',[['/train-to-blackpool','Train to Blackpool']],'Blackpool'],
    ['/eastbourneairshow','Airbourne: Eastbourne International Airshow','Eastbourne','Thu 12 to Sun 15 August',[['/train-to-eastbourne','Train to Eastbourne']],'Eastbourne'],
    ['/clactonairshow','Clacton Airshow','Clacton','Thu 26 to Fri 27 August',[['/train-to-clacton','Train to Clacton'],['/clacton-by-road','Driving to Clacton Airshow']],'Clacton'],
    ['/little-gransden-air-and-car-show','Little Gransden Air and Car Show','Little Gransden','Sun 29 August',[['/train-to-little-gransden','Train to St Neots for Little Gransden']],'Little Gransden'],
    ['/international-ayr-show','International Ayr Show','Ayr','Fri 3 to Sat 4 September',[['/train-to-ayr','Train to Ayr']],'Ayr']
  ];
  var FIND=[['/air-shows-guides','All 2027 shows','Every show we cover, with filters'],['/uk-airshow-calendar','Airshow calendar and line ups','Every date and who is flying'],['/airshow-map','Airshow map','Shows near you']];
  var PLAN=[
    ['Start here','Your first airshow','/planning-your-first-airshow','Every step in order'],
    ['Before you go','Which airshow suits you','/first-airshow-which-show','Matched to who is going'],
    ['Before you go','Plan your 2027 airshow','/plan-your-2027-airshow','The season at a glance'],
    ['Before you go','Airshows on a budget','/airshows-on-a-budget','Free shows and cheaper tickets'],
    ['Before you go','Getting there','/first-airshow-getting-there','Car, train and bus'],
    ['Before you go','Public transport','/airshow-public-transport','Every train and bus route'],
    ['Before you go','Places to stay','/first-airshow-accommodation','Hotels, camping and the night before'],
    ['Before you go','Camping at airshows','/camping-at-airshows','Campsites and what to pack'],
    ['Before you go','The night before','/night-before-an-airshow','A tick list for the evening before'],
    ['On the day','What to pack','/first-airshow-what-to-pack','Top ten lists and a checklist'],
    ['On the day','Security and bag searches','/airshow-security','What happens at the gate'],
    ['On the day','Where to watch','/first-airshow-where-to-watch','Picking your spot on the crowd line'],
    ['On the day','On the day','/first-airshow-on-the-day','The whole day, stop by stop'],
    ['On the day','Food and drink','/foodanddrinkatairshows','What to bring and what to buy'],
    ['On the day','Safety and show rules','/first-airshow-safety','Staying safe on the crowd line'],
    ['On the day','Weather and will it fly','/first-airshow-weather','What happens when the cloud comes in'],
    ['On the day','A calm airshow visit','/calm-airshow-visit','For anyone who finds noise and crowds hard'],
    ['Afterwards','Getting home','/getting-home-from-an-airshow','When to leave and how to get away']
  ];
  /* the other doors: [door, path, title, note] in reading order */
  var REST=[
    ['plan','/visitorplanningguides','All planning guides','Every guide on one page'],
    ['plan','/airshow-rainy-day-plan','Rainy day plan','Will it fly, and what to pack'],
    ['plan','/airshow-questions','Questions and answers','Straight answers, sorted by topic'],
    ['plan','/build-your-kit-calculator','Build your kit calculator','Price up what to take'],
    ['plan','/bus-route','Bus route maps','Every show day bus route'],
    ['photo','/airshow-photography-hub','Photography hub','Beginner guide, kit and photo tools'],
    ['family','/airshow-aircraft-a-to-z','Aircraft A to Z','Every aircraft you might see'],
    ['family','/aircraft-spotter-cards','Aircraft spotter cards','Printable cards for young spotters'],
    ['family','/meet-pip','Meet Pip','The guide\u2019s own mascot'],
    ['family','/youtube','Airshow videos','From the YouTube channel'],
    ['news','/airshow-news','Airshow news','Dates and line up announcements'],
    ['news','/show-day-live','Show Day Live','Running orders on the day'],
    ['news','/community','Community home','Everything to join in with'],
    ['news','/community-forum','Airshow forum','Ask, share and meet up'],
    ['news','/groups','Groups','Show by show chat'],
    ['news','/how-the-forum-works','How the forum works','Posting, photos and the rules'],
    ['news','/my-airshow-hub','My Airshow Hub','Your saved shows and plans'],
    ['news','/how-my-airshow-hub-works','How My Airshow Hub works','What a free account gets you'],
    ['about','/meettheteam','Meet the team','Who writes the guide'],
    ['about','/join-the-team','Join the team','Help at the shows'],
    ['about','/volunteer-hub','Volunteer hub','For the team'],
    ['about','/contact-us','Contact us','Questions, corrections or a show to add'],
    ['about','/policies','Privacy, cookies and terms','Our policies'],
    ['about','/airshow-traders','Airshow traders','Food, kit and stalls at the shows'],
    ['about','/trader-hub','Trader hub','For traders'],
    ['about','/supporting-small-businesses','Supporting small businesses','Who we work with'],
    ['about','/advertise-with-us','Advertise with us','Reach airshow visitors']
  ];

  var here=window.__flowHere||location.pathname.replace(/\/$/,'')||'/';
  if(here==='/aircraft-participation') here='/uk-airshow-calendar';
  function a(p,t,c){return '<a'+(c?' class="'+c+'"':'')+' href="'+S+p+'" target="_top">'+t+'</a>';}
  function crumbs(list){return '<nav class="fl-crumb" aria-label="You are here">'+list.map(function(x,i){return i<list.length-1?(x[1]?a(x[1],x[0]):'<span>'+x[0]+'</span>'):'<b aria-current="page">'+x[0]+'</b>';}).join('<i aria-hidden="true">›</i>')+'</nav>';}
  function card(kind,small,title,note,p){return '<a class="fl-card fl-'+kind+'" href="'+S+p+'" target="_top"><small>'+small+'</small><b>'+title+'</b>'+(note?'<span>'+note+'</span>':'')+'</a>';}
  function chips(h,list){return '<div class="fl-side"><div class="fl-h4" role="heading" aria-level="3">'+h+'</div><div class="fl-chips">'+list.map(function(x){return a(x[0],x[1]);}).join('')+'</div></div>';}
  var here=HERE;
  if(here==='/aircraft-participation') here='/uk-airshow-calendar';
  function a(p,t,c){return '<a'+(c?' class="'+c+'"':'')+' href="'+S+p+'" target="_top">'+t+'</a>';}
  function crumbs(list){return '<nav class="fl-crumb" aria-label="You are here">'+list.map(function(x,i){return i<list.length-1?(x[1]?a(x[1],x[0]):'<span>'+x[0]+'</span>'):'<b aria-current="page">'+x[0]+'</b>';}).join('<i aria-hidden="true">›</i>')+'</nav>';}
  function card(kind,small,title,note,p){return '<a class="fl-card fl-'+kind+'" href="'+S+p+'" target="_top"><small>'+small+'</small><b>'+title+'</b>'+(note?'<span>'+note+'</span>':'')+'</a>';}
  function chips(h,list){return '<div class="fl-side"><div class="fl-h4" role="heading" aria-level="3">'+h+'</div><div class="fl-chips">'+list.map(function(x){return a(x[0],x[1]);}).join('')+'</div></div>';}

  /* work out where this page sits */
  var trail=null, block='', i, k;
  for(i=0;i<SHOWS.length;i++){
    var s=SHOWS[i];
    if(s[0]===here){
      trail=[['Home','/'],DOOR.shows,[s[1],s[0]]];
      var prev=SHOWS[i-1], next=SHOWS[i+1];
      var place=s[5].charAt(0).toUpperCase()+s[5].slice(1);block='<div class="fl-h" role="heading" aria-level="2">Where next</div><p class="fl-sub">'+place+' is number '+(i+1)+' of '+SHOWS.length+' shows in date order.</p>'
        +'<div class="fl-track">'+SHOWS.map(function(x,j){return '<a href="'+S+x[0]+'" target="_top" title="'+x[2]+', '+x[3]+'" class="'+(j<i?'done':j===i?'now':'')+'"></a>';}).join('')+'</div><div class="fl-ends"><span>May</span><span>October</span></div>'
        +'<div class="fl-cards">'+(prev?card('prev','Earlier show: '+prev[3],prev[1],prev[2]+' guide',prev[0]):card('prev','Back to','All 2027 shows','Every show we cover','/air-shows-guides'))+(next?card('go','Next show: '+next[3],next[1],'Open the '+next[2]+' guide',next[0]):card('go','Back to the start','All 2027 shows','Every show we cover','/air-shows-guides'))+'</div>'
        +'<p class="fl-line"><b>Getting to '+s[5]+':</b> '+s[4].map(function(t){return a(t[0],t[1]);}).concat([a('/airshow-public-transport','Public transport'),a('/bus-route','Bus route maps')]).join(' · ')+'</p>'
        +'<p class="fl-line"><b>Plan your day for '+s[5]+':</b> '+[a('/planning-your-first-airshow','Your first airshow'),a('/first-airshow-what-to-pack','What to pack'),a('/first-airshow-where-to-watch','Where to watch'),a('/getting-home-from-an-airshow','Getting home')].join(' · ')+'</p>';
    }
    for(k=0;k<s[4].length;k++) if(s[4][k][0]===here){
      trail=[['Home','/'],DOOR.shows,[s[1],s[0]],[s[4][k][1],here]];
      block='<div class="fl-h" role="heading" aria-level="2">Where next</div><p class="fl-sub">This page is part of the '+s[1]+' guide.</p><div class="fl-cards">'
        +card('prev','Back to the show',s[1],s[3],s[0])+card('go','Next: Plan your day','What to pack','Top ten lists and a checklist','/first-airshow-what-to-pack')+'</div>'
        +'<div class="fl-sides">'+chips('Other ways to '+s[5],s[4].filter(function(t){return t[0]!==here;}).map(function(t){return [t[0],t[1]];}).concat([['/airshow-public-transport','Public transport'],['/bus-route','Bus route maps']]))+'</div>';
    }
  }
  for(i=0;i<FIND.length;i++) if(FIND[i][0]===here){
    trail=i===0?[['Home','/'],DOOR.shows]:[['Home','/'],DOOR.shows,[FIND[i][1],here]];
    var fp=FIND[i-1], fn=FIND[i+1];
    block='<div class="fl-h" role="heading" aria-level="2">Where next</div><p class="fl-sub">Three ways to find your show: the list, the calendar and the map. When you find one, open its guide.</p><div class="fl-cards">'
      +(fp?card('prev','Back',fp[1],fp[2],fp[0]):card('prev','First show of the season',SHOWS[0][1],SHOWS[0][3],SHOWS[0][0]))
      +(fn?card('go','Next way to find a show',fn[1],fn[2],fn[0]):card('go','Picked your show?','Plan your day','Start with your first airshow, step by step','/planning-your-first-airshow'))+'</div>'
      +'<div class="fl-sides">'+chips('Every show, in date order',SHOWS.map(function(x){return [x[0],x[2]];}))+'</div>';
  }
  for(i=0;i<PLAN.length;i++) if(PLAN[i][2]===here){
    var p=PLAN[i], pv=PLAN[i-1], nx=PLAN[i+1];
    trail=[['Home','/'],DOOR.plan,[p[0],null],[p[1],here]];
    if(p[0]===p[1]||p[0]==='Start here') trail=[['Home','/'],DOOR.plan,[p[1],here]];
    block='<div class="fl-h" role="heading" aria-level="2">Your next step</div><p class="fl-sub">You are on step '+(i+1)+' of '+PLAN.length+' in Plan your day.</p>'
      +'<div class="fl-track">'+PLAN.map(function(x,j){return '<a href="'+S+x[2]+'" target="_top" title="'+x[1]+'" class="'+(j<i?'done':j===i?'now':'')+'"></a>';}).join('')+'</div><div class="fl-ends"><span>Before you go</span><span>On the day</span><span>Afterwards</span></div>'
      +'<div class="fl-cards">'+(pv?card('prev','Back a step',pv[1],pv[3],pv[2]):'<span></span>')+(nx?card('go','Next: '+nx[0].toLowerCase(),nx[1],nx[3],nx[2]):card('go','You have done every step','Find your show','Pick a show and open its guide','/air-shows-guides'))+'</div>'
      +'<div class="fl-sides">'+chips('Also useful',[['/airshow-questions','Questions and answers'],['/build-your-kit-calculator','Build your kit calculator'],['/air-shows-guides','Find a show']])+'</div>';
  }
  for(i=0;i<REST.length;i++) if(REST[i][1]===here){
    var r=REST[i], door=DOOR[r[0]], same=REST.filter(function(x){return x[0]===r[0];}), j=same.indexOf(r), n2=same[j+1]||null, p2=same[j-1]||null;
    trail=(door[1]===here)?[['Home','/'],door]:[['Home','/'],door,[r[2],here]];
    if(r[0]==='about'&&j>=5) trail=[['Home','/'],['For businesses','/airshow-traders'],[r[2],here]];
    block='<div class="fl-h" role="heading" aria-level="2">Where next</div><p class="fl-sub">More in '+door[0]+'.</p><div class="fl-cards">'
      +(p2?card('prev','Back',p2[2],p2[3],p2[1]):card('prev','Back to','Home','Every show and guide','/'))+(n2?card('go','Next in '+door[0].toLowerCase(),n2[2],n2[3],n2[1]):card('go','Back to the start','Find a show','Every 2027 show','/air-shows-guides'))+'</div>'
      +'<div class="fl-sides">'+chips('Everything in '+door[0],same.filter(function(x){return x!==r;}).map(function(x){return [x[1],x[2]];}))+'</div>';
  }

  /* transport pages: same links, drawn as a route line and a departure board */
  var BOARD=null, TRANSPORT=false;
  SHOWS.forEach(function(s){ s[4].forEach(function(t){ if(t[0]===here){
    TRANSPORT=true;
    var riat=here==='/train-to-riat';
    BOARD={title:'Where next',sub:'From '+t[1],rows:[['Back',s[1].split(',')[0]+' guide',s[3],s[0]],
        riat?['Next','Public transport','Trains and buses to the other shows','/airshow-public-transport']:['Next','What to pack','Plan your day, on the day','/first-airshow-what-to-pack']]
      .concat(s[4].filter(function(x){return x[0]!==here;}).map(function(x){return ['More',x[1],'Another way to '+s[5],x[0]];}))
      .concat(riat?[]:[['More','Public transport','Every train and bus route','/airshow-public-transport'],['More','Bus route maps','Every show day bus route','/bus-route']])};
  }}); });
  if(here==='/airshow-public-transport'||here==='/bus-route'){
    TRANSPORT=true;
    var hub=here==='/airshow-public-transport';
    BOARD={title:hub?'Trains to every show':'Where next',sub:hub?'In date order, from May to October':'From Bus route maps',rows:(hub?[['Back','Getting there','Plan your day, before you go','/first-airshow-getting-there'],['Next','Places to stay','Plan your day, before you go','/first-airshow-accommodation']]:[['Back','Public transport','Every train and bus route','/airshow-public-transport'],['Next','Places to stay','Plan your day, before you go','/first-airshow-accommodation']])
      .concat(SHOWS.map(function(x){return hub?[x[2],x[4][0][1],x[0]==='/riat'?x[3]+', travel plan to come':x[3],x[4][0][0]]:[x[2],x[1].split(',')[0]+' guide',x[3],x[0]];}))};
  }
  /* The Big Guide to RIAT pages */
  var RG={'/riat-what-we-know':'What we know','/riat-still-to-come':'Still to come','/riat-already-booked':'Already booked?','/riat-camping':'Camping','/riat-aircraft':'Aircraft line-up','/riat-stockbridge-view':'Stockbridge View campsite','/riat-stonehenge-campsite':'Stonehenge campsite'};
  if(RG[here]){
    var camp=/stockbridge|stonehenge/.test(here);
    trail=[['Home','/'],DOOR.shows,['Royal International Air Tattoo','/riat']].concat(camp?[['Camping','/riat-camping']]:[]).concat([[RG[here],here]]);
    block='<div class="fl-h" role="heading" aria-level="2">Where next</div><p class="fl-sub">This page is part of The Big Guide to RIAT.</p><div class="fl-cards">'
      +card('prev','Back to','The Big Guide to RIAT','Fri 16 to Sun 18 July','/riat')+card('go','Next: Plan your day','What to pack','Top ten lists and a checklist','/first-airshow-what-to-pack')+'</div>'
      +'<div class="fl-sides">'+chips('More in The Big Guide to RIAT',Object.keys(RG).filter(function(k){return k!==here;}).map(function(k){return [k,RG[k]];}))+'</div>';
  }
  /* bus route pages: /<number>-<show> */
  var BM={wales:'/walesairshow',clacton:'/clactonairshow',southport:'/southport-air-show',midlands:'/midlandsairfestival',eastbourne:'/eastbourneairshow',headcorn:'/headcorn-air-show',duxford:'/duxfordairshows',blackpool:'/blackpool-air-show',ayr:'/international-ayr-show',shuttleworth:'/shuttleworthairshows',riat:'/riat'};
  var bm=here.match(/^\/([0-9a-z]+)-([a-z]+)$/);
  if(bm&&BM[bm[2]]){SHOWS.forEach(function(s){if(s[0]!==BM[bm[2]])return;
    var num=bm[1].toUpperCase();TRANSPORT=true;
    trail=[['Home','/'],DOOR.shows,[s[1],s[0]],['Bus route maps','/bus-route'],['Bus '+num,here]];
    BOARD={title:'Where next',sub:'From the '+num+' bus',rows:[['Back',s[1].split(',')[0]+' guide',s[3],s[0]],['Back','Bus route maps','Every show day bus route','/bus-route']]
      .concat(s[4].map(function(x){return ['More',x[1],'Another way to '+s[5],x[0]];}))
      .concat([['More','Public transport','Every train and bus route','/airshow-public-transport'],['Next','What to pack','Plan your day, on the day','/first-airshow-what-to-pack']])};});}
  function boardHtml(b){
    return '<section class="fl-board" aria-label="Where next"><div class="fb-top"><div><div class="fl-h" role="heading" aria-level="2">'+b.title+'</div><div class="fb-sub">'+b.sub+'</div></div><span class="fb-clock" aria-hidden="true">00:00</span></div>'
      +'<div class="fb-head" aria-hidden="true"><span>Going</span><span>To</span><span>Calling at</span><span></span></div>'
      +b.rows.map(function(r){return '<a class="fb-row'+(r[0]==='Next'?' fb-next':'')+'" href="'+S+r[3]+'" target="_top"><span class="fb-when">'+r[0]+'</span><b>'+r[1]+'</b><span class="fb-via">'+r[2]+'</span><span class="fb-go" aria-hidden="true">\u2192</span></a>';}).join('')
      +'<div class="fb-foot">Choose a line to go there.</div></section>';
  }
  function routeHtml(list){
    return '<nav class="fl-route" aria-label="You are here"><ol>'+list.map(function(x,i){var last=i===list.length-1;return '<li class="'+(last?'now':'')+'">'+(last?'<span class="fr-dot"></span><b aria-current="page">'+x[0]+'</b>':'<span class="fr-dot"></span>'+(x[1]?a(x[1],x[0]):'<span>'+x[0]+'</span>'))+'</li>';}).join('')+'</ol></nav>';
  }
  var TCSS=''
   +'.fl-route{margin:0 0 18px;font:600 14px/1.25 Barlow,Arial,sans-serif;color:var(--fr-ink,#fff)}'
   +'.fl-route ol{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:6px 0;position:relative}'
   +'.fl-route li{position:relative;display:flex;flex-direction:column;align-items:flex-start;padding:0 26px 0 0;min-width:0}'
   +'.fl-route li::before{content:"";position:absolute;left:6px;right:0;top:6px;height:4px;background:var(--fr-acc,#32B4AF)}'
   +'.fl-route li:last-child::before{display:none}'
   +'.fl-route .fr-dot{position:relative;z-index:1;width:16px;height:16px;border-radius:50%;background:var(--fr-bg,#13293C);border:4px solid var(--fr-acc,#32B4AF);box-sizing:border-box;margin-bottom:6px}'
   +'.fl-route li.now .fr-dot{width:22px;height:22px;margin-top:-3px;margin-bottom:3px;background:var(--fr-acc,#32B4AF);border-color:#fff}'
   +'.fl-route a{color:var(--fr-ink,#fff)!important;text-decoration:underline;text-underline-offset:3px}'
   +'.fl-route b{font-weight:800}'
   +'.fl-bar .fl-route{margin:0}'
   +'.fl-board{max-width:1104px;margin:44px auto 40px;background:#0B0D10;border-top:5px solid var(--fb-acc,#32B4AF);font-family:Barlow,Arial,sans-serif;color:#fff;box-shadow:0 18px 40px -24px rgba(0,0,0,.6)}'
   +'.fl-board *{box-sizing:border-box;text-transform:none!important;letter-spacing:0!important}'
   +'.fb-top{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:16px 20px 12px;border-bottom:1px solid #22262B}'
   +'.fl-board .fl-h{font:700 28px/1.05 Barlow,Arial,sans-serif;color:#fff}'
   +'.fb-sub{font:500 15px/1.3 Barlow,Arial,sans-serif;color:#C9D1D8;margin-top:4px}'
   +'.fb-clock{font:400 26px/1 Barlow,Arial,sans-serif;color:#F2B233;background:#000;padding:6px 10px;border:1px solid #2A2E33}'
   +'.fb-head,.fb-row{display:grid;grid-template-columns:132px minmax(0,1.2fr) minmax(0,1fr) 44px;gap:14px;align-items:center;padding:0 20px}'
   +'.fb-head{font:600 13px/1 Barlow,Arial,sans-serif;color:#9AA6B0;padding-top:10px;padding-bottom:8px}'
   +'.fb-row{min-height:54px;border-top:1px solid #1B1F24;text-decoration:none!important;color:#fff!important}'
   +'.fb-row:nth-of-type(odd){background:#0F1216}'
   +'.fb-when{font:400 17px/1 Barlow,Arial,sans-serif;color:#F2B233}'
   +'.fb-row b{font:400 19px/1.2 Barlow,Arial,sans-serif;color:#F2B233}'
   +'.fb-via{font:500 14px/1.3 Barlow,Arial,sans-serif;color:#C9D1D8}'
   +'.fb-go{width:36px;height:36px;display:grid;place-items:center;background:var(--fb-acc,#32B4AF);color:#fff;font-size:18px;justify-self:end}'
   +'.fb-row.fb-next{background:#14181D;box-shadow:inset 5px 0 0 var(--fb-acc,#32B4AF)}'
   +'.fb-row:hover b,.fb-row:focus-visible b{color:#fff;text-decoration:underline}'
   +'.fb-row:focus-visible{outline:3px solid #F2B233;outline-offset:-3px}'
   +'.fb-foot{padding:12px 20px 14px;font:500 13.5px/1.3 Barlow,Arial,sans-serif;color:#9AA6B0;border-top:1px solid #1B1F24}'
   +'@media (max-width:640px){.fb-head{display:none}.fb-row{grid-template-columns:minmax(0,1fr) 36px;padding:10px 14px;gap:3px 10px}.fb-when{grid-column:1;grid-row:1;font-size:14px}.fl-board .fb-row b{grid-column:1;grid-row:2}.fb-via{grid-column:1;grid-row:3}.fb-go{grid-column:2;grid-row:1/span 3}.fb-clock{font-size:20px}.fl-board .fl-h{font-size:23px}.fl-route li{padding-right:18px}}';
  /* pick up the page's own accent: the first strongly coloured block in its cover */
  function accent(body){
    var els=body.querySelectorAll('header *, .cover *, .hero *, section:first-of-type *'), i, c, m;
    for(i=0;i<els.length&&i<400;i++){
      c=getComputedStyle(els[i]).backgroundColor; m=c.match(/\d+/g);
      if(!m||(m[3]!==undefined&&+m[3]===0)) continue;
      var r=+m[0],g=+m[1],b=+m[2],mx=Math.max(r,g,b),mn=Math.min(r,g,b);
      if(mx-mn>70&&mx>110) return c;
    }
    return '#32B4AF';
  }
  var CSS=''
   +'.fl-bar{background:#0E2131;border-bottom:3px solid #32B4AF;padding:11px max(16px,calc((100% - 1104px)/2));position:relative;z-index:3}'
   +'.fl-crumb{display:flex;flex-wrap:wrap;gap:4px 9px;align-items:center;font:500 14px/1.3 Barlow,Arial,sans-serif;color:#C9D6E0}'
   +'.fl-crumb a{color:#fff!important;text-decoration:underline;text-underline-offset:3px}'
   +'.fl-crumb i{font-style:normal;color:#5FE3D6}.fl-crumb b{color:#5FE3D6;font-weight:600}'
   +'.fl-next{max-width:1104px;margin:44px auto 40px;padding:0 16px;font-family:Barlow,Arial,sans-serif;color:#13293C;box-sizing:border-box}'
   +'.fl-next *{box-sizing:border-box}'
   +'.fl-next .fl-h{font:700 32px/1.05 Barlow,Arial,sans-serif;color:#13293C;margin:0 0 6px;text-transform:none;letter-spacing:0}'
   +'.fl-next .fl-sub{margin:0 0 16px;color:#4A5A66;font-size:16px}'
   +'.fl-track{display:flex;gap:3px;margin:0 0 8px}.fl-track a{flex:1;height:8px;background:#D5DEE5;display:block}'
   +'.fl-track a.done{background:#32B4AF}.fl-track a.now{background:#D74949}'
   +'.fl-ends{display:flex;justify-content:space-between;font:600 13px/1 Barlow,Arial,sans-serif;color:#4A5A66;margin:0 0 18px}'
   +'.fl-cards{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:14px}'
   +'.fl-card{display:flex;flex-direction:column;justify-content:center;text-decoration:none!important;padding:18px 20px;min-height:118px}'
   +'.fl-card small{font:700 13px/1.2 Barlow,Arial,sans-serif;margin-bottom:6px}'
   +'.fl-card b{font:700 26px/1.05 Barlow,Arial,sans-serif}'
   +'.fl-card span{font-size:15px;margin-top:6px}'
   +'.fl-prev{background:#F1F5F8;border-top:4px solid #C9D6E0}.fl-prev small,.fl-prev span{color:#4A5A66!important}.fl-prev b{color:#13293C!important}'
   +'.fl-go{background:#13293C;border-top:4px solid #D74949;position:relative;padding-right:66px}.fl-go small{color:#5FE3D6!important}.fl-go span{color:#C9D6E0!important}.fl-go b{color:#fff!important}'
   +'.fl-go::after{content:"\\2192";position:absolute;right:20px;top:50%;transform:translateY(-50%);width:36px;height:36px;display:grid;place-items:center;background:#D74949;color:#fff;font-size:20px}'
   +'.fl-go:hover{background:#0E2131}.fl-go:hover b{text-decoration:underline}'
   +'.fl-sides{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:18px 28px;margin-top:22px}'
   +'.fl-side .fl-h4{font:700 15px/1.2 Barlow,Arial,sans-serif;color:#0E7C78;margin:0 0 8px;border-top:3px solid #32B4AF;padding-top:8px;text-transform:none;letter-spacing:0}'
   +'.fl-chips{display:flex;flex-wrap:wrap;gap:6px}'
   +'.fl-chips a{display:inline-flex;align-items:center;min-height:36px;padding:6px 12px;border:1px solid #C9D6E0;background:#fff;color:#13293C!important;text-decoration:none!important;font:600 14px/1.2 Barlow,Arial,sans-serif}'
   +'.fl-chips a:hover{border-color:#13293C;background:#13293C;color:#fff!important}'
   +'.fl-line{margin:16px 0 0;font:500 16px/1.7 Barlow,Arial,sans-serif;color:#4A5A66}.fl-line b{color:#13293C;font-weight:700}.fl-line a{color:#0E7C78!important;font-weight:600;text-decoration:underline;text-underline-offset:3px}'
   +'.fl-pbar{position:sticky;top:62px;z-index:40;background:#0E2131;border-bottom:3px solid #32B4AF;box-shadow:0 8px 18px -14px rgba(0,0,0,.6)}'
   +'.fl-pin{max-width:1240px;margin:0 auto;padding:4px 16px;display:flex;flex-wrap:wrap;align-items:center;gap:4px 18px;min-height:52px}'
   +'.fl-pin .fl-crumb{flex:0 1 auto;padding:6px 0}'
   +'.fl-pbar .fl-onpage{font:600 13px/1 Barlow,Arial,sans-serif;color:#9FB6C6;margin-left:auto}'
   +'.fl-pbar ul.fl-pnav{display:flex!important;gap:2px;margin:0!important;padding:0!important;list-style:none;overflow-x:auto;scrollbar-width:none;max-width:100%}'
   +'.fl-pbar ul.fl-pnav::-webkit-scrollbar{display:none}'
   +'.fl-pbar .fl-pnav li{flex:none;list-style:none}'
   +'.fl-pbar .fl-pnav a,.fl-pbar .fl-pnav button{display:inline-flex;align-items:center;min-height:40px;padding:0 12px;background:none;border:0;border-bottom:2px solid transparent;color:#fff!important;font:600 15px/1 Barlow,Arial,sans-serif;text-decoration:none!important;white-space:nowrap;cursor:pointer}'
   +'.fl-pbar .fl-pnav a:hover,.fl-pbar .fl-pnav button:hover{color:#8FDCD8!important;border-bottom-color:#32B4AF}'
   +'@media (max-width:760px){.fl-pin{padding:6px 14px 2px;gap:0}.fl-pbar .fl-onpage{display:none!important}.fl-pbar ul.fl-pnav{width:100%;margin:0 -8px!important}.fl-pbar .fl-pnav a,.fl-pbar .fl-pnav button{min-height:40px;padding:0 9px;font-size:14px}}'
   +'.fl-hide{display:none!important}.fl-next h3,.fl-next h4,.fl-next b,.fl-next small,.fl-next span,.fl-next a,.fl-crumb,.fl-crumb *{text-transform:none!important;letter-spacing:0!important}'
   +'@media (max-width:640px){.fl-cards{grid-template-columns:1fr}.fl-go{order:-1}.fl-ends span:nth-child(2):not(:last-child){display:none}.fl-next .fl-h{font-size:28px}}';


  /* plain red and navy buttons, opposite colour on hover; transport buttons, tabs, toggles and cards are left alone */
  var BCSS=''
   +'html body .sf-red:not(#sf0){background:#D74949!important;background-image:none!important;color:#fff!important;border-color:#D74949!important;transition:background .2s,color .2s,border-color .2s}'
   +'html body .sf-red:not(#sf0):hover,html body .sf-red:not(#sf0):focus-visible{background:#13293C!important;border-color:#13293C!important;color:#fff!important}'
   +'html body .sf-navy:not(#sf0){background:#13293C!important;background-image:none!important;color:#fff!important;border-color:#13293C!important;transition:background .2s,color .2s,border-color .2s}'
   +'html body .sf-navy:not(#sf0):hover,html body .sf-navy:not(#sf0):focus-visible{background:#D74949!important;border-color:#D74949!important;color:#fff!important}'
   +'html body .sf-red:not(#sf0) *,html body .sf-navy:not(#sf0) *{color:inherit!important}'
   +'html body .sf-dark:not(#sf0):hover,html body .sf-dark:not(#sf0):focus-visible{box-shadow:inset 0 0 0 2px #fff!important}'
   /* the show pages' in-page logo bar: the logo goes, the page's own section links stay on wider screens */
   +'#hx .hx-bar .hx-logo{display:none!important}#hx .hx-bar .hx-w{min-height:56px!important}'
   +'@media (max-width:760px){#hx .hx-bar{display:none!important}}';
  var TRAVEL=/\b(trains?|rail|railway|stations?|bus|buses|coach(es)?|shuttle|park and ride|park & ride|p\+r|parking|car parks?|taxis?|cycl\w*|bikes?|walk\w*|on foot|maps?|directions|sat ?nav|postcode|what3words|ways? in|journey|getting there|getting here|getting home|travel|transport|route|timetables?|times|departures?|fares?|tickets? for the train|drive|driving|road)\b/i;
  var SKIPCLS=/\b(tbtn|on|active|sel|selected|slot|wx|cab|pk-[\w-]+|h1x-card|ww-in|xd-[\w-]+|lwhb[\w-]*|sf-tab|chip|g-all|ukbt-tab|bar|fl-[\w-]+|fb-[\w-]+|plbtn|tlk[\w-]*|busl[\w-]*)\b/;
  function rgb(c){var m=(c||'').match(/[\d.]+/g);if(!m||(m[3]!==undefined&&+m[3]<.9))return null;return [+m[0],+m[1],+m[2]];}
  function kind(c){if(!c)return '';var r=c[0],g=c[1],b=c[2],mx=Math.max(r,g,b),mn=Math.min(r,g,b);
    if(mx<90&&b>=r)return 'navy';                 /* navy and the darker blues */
    if(mx-mn<60)return '';                        /* white, greys and pale fills: toggles and cards, leave them */
    if(r>150&&g<120&&b<120)return 'red';
    return 'other';}                             /* teal, sky blue, purple and so on */
  /* a button on a dark panel gets a thin white edge on hover, so the navy or red still stands out */
  function onDark(e){for(var x=e.parentElement;x&&x!==document.documentElement;x=x.parentElement){var c=rgb(getComputedStyle(x).backgroundColor);if(c)return (c[0]*299+c[1]*587+c[2]*114)/1000<70;}return false;}
  function isTransport(e){
    if(e.closest('[data-mode],.tbtn,.fl-board,.tlkx,.busl-wrap,#travel,#nzTravel,[id*="travel" i],[class*="xd-"],[id*="getting" i],[id*="transport" i],[class*="travel" i]'))return true;
    var t=(e.textContent||'')+' '+(e.getAttribute('href')||'')+' '+(e.getAttribute('aria-label')||'');
    return TRAVEL.test(t);}
  function buttons(){
    var done=0;
    [].forEach.call(document.querySelectorAll('a,button'),function(e){
      if(e.hasAttribute('data-sfx'))return;
      if(e.closest('nav,header:not(#hx),[role=tablist],[role=menu],.fl-next,.fl-board'))return;
      if(e.getAttribute('role')==='tab'||e.hasAttribute('aria-expanded')||e.hasAttribute('aria-pressed')||e.hasAttribute('aria-selected')||e.hasAttribute('aria-checked'))return;
      var cls=(typeof e.className==='string'?e.className:'');
      if(SKIPCLS.test(cls)){e.setAttribute('data-sfx','');return;}
      if(!e.getClientRects().length)return; /* hidden for now: looked at again later */
      e.setAttribute('data-sfx','');
      var rc=e.getBoundingClientRect(); if(rc.height>90||e.querySelector('img,picture,svg image'))return; /* cards and photo tiles, not buttons */
      var cs=getComputedStyle(e); if(parseFloat(cs.paddingLeft)<8||cs.display==='inline'&&e.tagName==='A')return;
      var k=kind(rgb(cs.backgroundColor)); if(!k)return;
      /* a row of three or more like buttons with different fills is a set of choices, not buttons */
      var sibs=[].filter.call(e.parentElement?e.parentElement.children:[],function(x){return x!==e&&x.tagName===e.tagName;});
      if(sibs.length>=2&&sibs.some(function(x){return getComputedStyle(x).backgroundColor!==cs.backgroundColor;}))return;
      if(isTransport(e))return;
      e.setAttribute('data-sfx',k); e.classList.add(k==='navy'?'sf-navy':'sf-red'); if(onDark(e)) e.classList.add('sf-dark'); done++;
    });
    return done;
  }

  function addCss(id,txt){if(document.getElementById(id))return;var st=document.createElement('style');st.id=id;st.textContent=txt;document.head.appendChild(st);}
  function placeNext(){
    var body=document.body;
    if(!body)return false;
    if(body.querySelector('.fl-next,.fl-board'))return true;
    addCss('fl-css',CSS);
    if(TRANSPORT&&BOARD){
      addCss('fl-tcss',TCSS);
      var acc=accent(body);
      var anch=[].filter.call(body.querySelectorAll('h2,h3'),function(h){return /^(useful links|keep reading|keep planning)$/i.test(h.textContent.trim())&&h.getClientRects().length>0;})[0];
      var at=anch?(anch.closest('section')||anch.parentElement):body.querySelector(':scope>footer');
      var html=boardHtml(BOARD);
      if(at) at.insertAdjacentHTML('beforebegin',html); else body.insertAdjacentHTML('beforeend',html);
      var bd=body.querySelector('.fl-board');bd.style.setProperty('--fb-acc',acc);
      var ck=bd.querySelector('.fb-clock');(function t(){if(!ck.isConnected)return;var d=new Date();ck.textContent=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');setTimeout(t,15000);})();
      return true;
    }
    if(block){
      var heads=[].filter.call(body.querySelectorAll('h2,h3'),function(h){return /^(useful links|keep reading|keep planning)$/i.test(h.textContent.trim())&&h.getClientRects().length>0;});
      var anchor=heads.length?(heads[0].closest('section')||heads[0].parentElement):null;
      var html2='<section class="fl-next" aria-label="Where next">'+block+'</section>';
      if(anchor) anchor.insertAdjacentHTML('beforebegin',html2);
      else{var f=body.querySelector(':scope>footer');if(f)f.insertAdjacentHTML('beforebegin',html2);else body.insertAdjacentHTML('beforeend',html2);}
    }
    return true;
  }
  /* called about once a second: adds what is missing, leaves alone what is there */
  return function(){
    if(!document.body) return;
    addCss('sf-css',BCSS);
    placeNext();
    if(!TRANSPORT) buttons(); /* the transport pages keep every button as it is */
  };
}
})();

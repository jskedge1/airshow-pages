/* Five doors header menu (18 Dec 2026, Jack's pick: "Option A, mega menu, Hangar navy").
   Loaded on every page by search/header-search.js, so it goes live without touching Wix.
   The Wix custom code "UK Airshow Guide header menu" still builds the header (#ukag) and its
   behaviour (hover, tap, keyboard, account item, the phone Menu button). This script keeps those
   elements and their handlers, and only changes what they say and hold:
   - the first five drop-down tabs become the five doors, each opening a wide panel
   - the Home tab and the sixth drop-down tab (Community) are taken out
   - the phone menu gets the same five doors
   The account tab (My Profile), the search button and everything else stay as they are.
   To change a link, edit DOORS below. Pages are matched by their Wix address. */
(function(){
  if(window.__ukagDoors) return;
  window.__ukagDoors = 1;

  var DOORS = [
    {n:'Find a show', h:'/air-shows-guides', groups:[
      ['Find a show', [['All 2027 shows','/air-shows-guides','Every show we cover'],['Airshow calendar','/uk-airshow-calendar','Every date in one list'],['Airshow map','/airshow-map','Shows near you'],['Aircraft line ups','/aircraft-participation','Who is flying where']]],
      ['Seafront, free to watch', [['Southport Air Show','/southport-air-show'],['Wales National Airshow','/walesairshow'],['Blackpool Air Show','/blackpool-air-show'],['Eastbourne Airshow','/eastbourneairshow'],['Clacton Airshow','/clactonairshow'],['International Ayr Show','/international-ayr-show']]],
      ['Airfields and festivals', [['Royal International Air Tattoo','/riat'],['The RAF Air Show, Cosford','/cosfordairshow'],['IWM Duxford air shows','/duxfordairshows'],['Shuttleworth air shows','/shuttleworthairshows'],['Headcorn Airshow','/headcorn-air-show'],['Little Gransden Air and Car Show','/little-gransden-air-and-car-show'],['Midlands Air Festival','/midlandsairfestival']]]
    ], f:['New for 2027','Every show in one place','Use the list, the calendar or the map, with filters for seafront, free to watch and camping.','/air-shows-guides','Open the show finder']},
    {n:'Plan your day', h:'/visitorplanningguides', groups:[
      ['Before you go', [['Which airshow suits you','/first-airshow-which-show'],['Plan your 2027 airshow','/plan-your-2027-airshow'],['Airshows on a budget','/airshows-on-a-budget'],['Getting there','/first-airshow-getting-there'],['Public transport','/airshow-public-transport'],['Places to stay','/first-airshow-accommodation'],['Camping at airshows','/camping-at-airshows'],['The night before','/night-before-an-airshow']]],
      ['On the day', [['What to pack','/first-airshow-what-to-pack'],['Security and bag searches','/airshow-security'],['Where to watch','/first-airshow-where-to-watch'],['On the day','/first-airshow-on-the-day'],['Food and drink','/foodanddrinkatairshows'],['Safety and show rules','/first-airshow-safety'],['Weather and will it fly','/first-airshow-weather'],['Rainy day plan','/airshow-rainy-day-plan'],['A calm airshow visit','/calm-airshow-visit']]],
      ['Afterwards and help', [['Getting home','/getting-home-from-an-airshow'],['Questions and answers','/airshow-questions'],['Build your kit calculator','/build-your-kit-calculator'],['All planning guides','/visitorplanningguides']]]
    ], f:['New to airshows?','Your first airshow, start here','Every step in order, from picking a show to getting home.','/planning-your-first-airshow','Start planning']},
    {n:'Photography', h:'/airshow-photography-hub', groups:[
      ['Photography', [['Photography hub','/airshow-photography-hub','Beginner guide, kit and photo tools'],['Camera kit','/airshow-photography-hub?guide=kit','What to take, by budget'],['Photography kit calculator','/build-your-kit-calculator?list=photography','Price up your kit']]]
    ], f:['3D camera guides','Every button, set up for airshows','Eleven cameras with airshow settings, a set up tour and settings by aircraft, inside the photography hub.','/airshow-photography-hub','Open the hub']},
    {n:'Aircraft and family', h:'/airshow-aircraft-a-to-z', groups:[
      ['Aircraft', [['Aircraft A to Z','/airshow-aircraft-a-to-z','Every aircraft you might see'],['Aircraft line ups','/aircraft-participation','Who is flying where'],['Airshow videos','/youtube','From the YouTube channel']]],
      ['Family', [['Aircraft spotter cards','/aircraft-spotter-cards','Printable cards for young spotters'],['Meet Pip','/meet-pip','The guide\u2019s own mascot'],['A calm airshow visit','/calm-airshow-visit','For anyone who finds noise and crowds hard']]]
    ], f:['For young spotters','Aircraft spotter cards','Print them, take them, tick them off as the aircraft fly past.','/aircraft-spotter-cards','Print the cards']},
    {n:'News and community', h:'/community', groups:[
      ['News and live', [['Airshow news','/airshow-news'],['Show Day Live','/show-day-live','Running orders and updates on the day'],['Airshow videos','/youtube']]],
      ['Community', [['Community home','/community'],['Airshow forum','/community-forum'],['Groups','/groups'],['How the forum works','/how-the-forum-works'],['How My Airshow Hub works','/how-my-airshow-hub-works']]]
    ], f:['On show days','Show Day Live','Running orders and updates from the crowd line, show by show.','/show-day-live','Open Show Day Live']}
  ];

  var CSS = ''
    + '#ukag .it.dr{position:static}'
    + '#ukag .it.dr>.dd.mg{left:0!important;right:0;top:62px;width:auto;min-width:0;padding:0;display:block;background:#fff;color:#13293C;border-top:4px solid #32B4AF;border-bottom:1px solid #E2E8ED;box-shadow:0 24px 40px -24px rgba(8,20,30,.55);max-height:calc(100vh - 62px);overflow-y:auto}'
    + '#ukag .dd.mg>li{display:block}'
    + '#ukag .dd.mg .mgi{max-width:1240px;margin:0 auto;padding:0 16px;display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr)) minmax(0,1.15fr);gap:0}'
    + '#ukag .dd.mg .mgc{padding:22px 22px 26px 0;margin-right:22px;border-right:1px solid #E2E8ED}'
    + '#ukag .dd.mg .mgh{display:block;font:700 18px/1.1 "Barlow Condensed",Barlow,Arial,sans-serif;color:#0E7C78;border-top:3px solid #32B4AF;padding-top:9px;margin-bottom:8px}'
    + '#ukag .dd.mg .mgc a{display:block;white-space:normal;padding:6px 0;color:#13293C;font:600 15px/1.25 Barlow,Arial,sans-serif;background:none;box-shadow:none}'
    + '#ukag .dd.mg .mgc a small{display:block;font-weight:400;font-size:13px;color:#4A5A66;margin-top:1px}'
    + '#ukag .dd.mg .mgc a:hover,#ukag .dd.mg .mgc a:focus-visible{background:none;color:#0E7C78;text-decoration:underline;outline:none}'
    + '#ukag .dd.mg .mgc a.cur{background:none;color:#0E7C78;box-shadow:inset 3px 0 0 #32B4AF;padding-left:10px}'
    + '#ukag .dd.mg a.mgf{display:flex;flex-direction:column;justify-content:flex-end;white-space:normal;margin:22px 0 26px;padding:20px 20px 22px;background:#13293C;color:#fff;border-top:4px solid #D74949;min-height:200px}'
    + '#ukag .dd.mg a.mgf small{font:700 13px/1.2 Barlow,Arial,sans-serif;color:#5FE3D6}'
    + '#ukag .dd.mg a.mgf b{display:block;font:700 26px/1.05 "Barlow Condensed",Barlow,Arial,sans-serif;margin:6px 0 8px}'
    + '#ukag .dd.mg a.mgf span{font:400 15px/1.45 Barlow,Arial,sans-serif;color:#C9D6E0}'
    + '#ukag .dd.mg a.mgf i{font-style:normal;font:700 15px/1 Barlow,Arial,sans-serif;color:#fff;margin-top:14px;display:inline-flex;gap:6px;align-items:center}'
    + '#ukag .dd.mg a.mgf:hover{background:#0E2131}'
    + '#ukag .dd.mg a.mgf:hover i{text-decoration:underline}'
    + '#ukag.nr .ms .msh{display:block;padding:12px 16px 4px 30px;font:700 12.5px/1.2 Barlow,Arial,sans-serif;color:#5FE3D6}'
    + '@media (max-width:1100px){#ukag .dd.mg .mgi{grid-template-columns:repeat(var(--n),minmax(0,1fr))}#ukag .dd.mg a.mgf{display:none}}';

  function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'); }
  function paths(d){ var p=[d.h]; d.groups.forEach(function(g){ g[1].forEach(function(l){ p.push(l[1].split('?')[0]); }); }); return p.join(' '); }
  function panel(d){
    var i=0, cols=d.groups.map(function(g){
      return '<div class="mgc"><span class="mgh">'+esc(g[0])+'</span>'+g[1].map(function(l){
        return '<a '+(l[1].indexOf('?')<0?'data-p="'+esc(l[1])+'" ':'')+'href="'+esc(l[1])+'" style="--i:'+(i++)+'">'+esc(l[0])+(l[2]?'<small>'+esc(l[2])+'</small>':'')+'</a>';
      }).join('')+'</div>';
    }).join('');
    if(d.groups.length<2) cols+='<div class="mgc" style="border:0"></div>';
    var f=d.f;
    return '<li><div class="mgi" style="--n:'+Math.max(d.groups.length,2)+'">'+cols
      +'<a class="mgf" href="'+esc(f[3])+'"><small>'+esc(f[0])+'</small><b>'+esc(f[1])+'</b><span>'+esc(f[2])+'</span><i>'+esc(f[4])+' &rarr;</i></a></div></li>';
  }
  function phoneList(d){
    return (d.h?'<li><a href="'+esc(d.h)+'">All of '+esc(d.n.toLowerCase())+'</a></li>':'')+d.groups.map(function(g){
      return (d.groups.length>1?'<li class="msh">'+esc(g[0])+'</li>':'')+g[1].map(function(l){ return '<li><a href="'+esc(l[1])+'">'+esc(l[0])+'</a></li>'; }).join('');
    }).join('');
  }
  function setLabel(el, text){
    for(var i=0;i<el.childNodes.length;i++){ var c=el.childNodes[i]; if(c.nodeType===3 && c.nodeValue.trim()){ c.nodeValue=text; return; } }
    el.insertBefore(document.createTextNode(text), el.firstChild);
  }

  function apply(){
    var head=document.getElementById('ukag');
    if(!head) return false;
    var menu=head.querySelector('.m');
    if(!menu) return false;
    if(head.getAttribute('data-doors')) return true;
    var tabs=[].filter.call(menu.children, function(li){ return li.classList.contains('it') && li.hasAttribute('data-dd') && !li.classList.contains('acct'); });
    if(tabs.length<5) return false;
    head.setAttribute('data-doors','1');
    var st=document.createElement('style'); st.id='ukag-doors'; st.textContent=CSS; document.head.appendChild(st);

    /* desktop tabs */
    DOORS.forEach(function(d, k){
      var li=tabs[k], t=li.firstElementChild, dd=li.querySelector('.dd');
      li.classList.add('dr');
      setLabel(t, d.n);
      t.setAttribute('data-g', paths(d));
      if(t.tagName==='A'){ t.setAttribute('href', d.h); t.setAttribute('data-p', d.h); }
      if(dd){ dd.className='dd mg'; dd.removeAttribute('style'); dd.innerHTML=panel(d); }
    });
    for(var k=5;k<tabs.length;k++) tabs[k].parentNode.removeChild(tabs[k]);
    [].forEach.call(menu.children, function(li){
      var a=li.firstElementChild;
      if(li.classList.contains('it') && !li.hasAttribute('data-dd') && a && a.getAttribute('href')==='/') li.parentNode.removeChild(li);
    });

    /* phone menu */
    var mb=head.querySelector('.mb');
    if(mb){
      var mis=[].filter.call(mb.children, function(mi){ return mi.querySelector(':scope>button') && mi.querySelector('.ms'); });
      DOORS.forEach(function(d, k){
        var mi=mis[k]; if(!mi) return;
        setLabel(mi.querySelector(':scope>button'), d.n);
        mi.querySelector('.ms').innerHTML=phoneList(d);
      });
      for(var j=5;j<mis.length;j++) mis[j].parentNode.removeChild(mis[j]);
      [].forEach.call(mb.children, function(mi){
        var a=mi.querySelector(':scope>a');
        if(a && a.getAttribute('href')==='/' && !a.classList.contains('lbm')) mi.parentNode.removeChild(mi);
      });
    }
    /* mark the current page (the header's own code only does this when the address changes) */
    var here=location.pathname.replace(/\/$/,'')||'/';
    [].forEach.call(head.querySelectorAll('.dd.mg a[data-p]'), function(a){ if(a.getAttribute('data-p')===here) a.classList.add('cur'); });
    [].forEach.call(menu.querySelectorAll('.it.dr>.t'), function(t){ t.classList.toggle('cur', (' '+t.getAttribute('data-g')+' ').indexOf(' '+here+' ')>-1); });
    /* re-check whether the tabs fit, so wide screens show the tabs and narrow ones the Menu button */
    window.dispatchEvent(new Event('resize'));
    return true;
  }

  var tries=0;
  (function wait(){ if(apply()) return; if(tries++<150) setTimeout(wait, 100); })();
})();

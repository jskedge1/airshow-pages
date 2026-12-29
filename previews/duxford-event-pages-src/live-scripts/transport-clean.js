/* transport-clean.js: the clean transport look for the show pages, Public transport, the train, bus and road
   route pages and the Getting there and Getting home guides. Reviewed in the Site preview, 19 and 20 Dec 2026.
   One file so every page keeps the same look. Pages load it with a script tag before </body>
   (tools-transport-clean.py adds it; tools-transport-back.py and layouts-pt/apply_pt_layout.py keep it on rebuilds). */
/* On the live site the guide sits inside the airshow-page element's shadow root, which the page's own
   document cannot see into. So on the live site every part below works through a stand-in "document" that
   looks inside that root, and its styles go into that root with "html body" turned into the guide's .ae-body box.
   On the GitHub copy (or an HTML box) the stand-in is the page's real document. (21 Dec 2026) */
(function(REAL){
var GH=/github\.io$/i.test(location.hostname);
var document=GH?REAL:(function(){
  function R(){var hs=REAL.querySelectorAll('airshow-page');for(var i=0;i<hs.length;i++){var r=hs[i].shadowRoot;if(r&&r.querySelector('.ae-body'))return r;}return null;}
  var TQ='html:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body ';
  function fix(c){return c.split(TQ).join('.ae-body:not(#tq0):not(#tq1):not(#tq2):not(#tq3) ').replace(/html body /g,'.ae-body ');}
  var NONE=REAL.querySelectorAll('x-sf-none'), kept=[];
  function put(r,st,i){if(r.querySelector('style[data-sfk="'+i+'"]'))return;var c=st.cloneNode(false);c.setAttribute('data-sfk',i);c.textContent=fix(st.textContent);r.appendChild(c);}
  function keep(){var r=R();if(r)kept.forEach(function(st,i){put(r,st,i);});}
  setInterval(keep,700); /* the guide can be redrawn: its styles go back in */
  var head={
    appendChild:function(n){if(n&&n.tagName==='STYLE'){kept.push(n);keep();return n;}return REAL.head.appendChild(n);},
    querySelector:function(s){var r=R();return r?r.querySelector(s):null;}
  };
  return {
    get body(){var r=R();return r?r.querySelector('.ae-body'):REAL.body;},
    head:head,
    documentElement:REAL.documentElement,
    get readyState(){return REAL.readyState;},
    addEventListener:function(a,b,c){return REAL.addEventListener(a,b,c);},
    removeEventListener:function(a,b,c){return REAL.removeEventListener(a,b,c);},
    querySelector:function(s){var r=R();return r?r.querySelector(s):null;},
    querySelectorAll:function(s){var r=R();return r?r.querySelectorAll(s):NONE;},
    getElementById:function(i){var r=R();return r?r.getElementById(i):null;},
    createElement:function(t){return REAL.createElement(t);},
    createTextNode:function(t){return REAL.createTextNode(t);},
    createDocumentFragment:function(){return REAL.createDocumentFragment();}
  };
})();
(function(){
  /* which page this is, by its ukairshowguide.co.uk address (the look picks some parts by page) */
  if(window.__flowHere) return;
  var M={"/camping-layout/duxford.html":"/duxfordairshows","/camping-layout/shuttleworth.html":"/shuttleworthairshows","/camping-layout/midlands.html":"/midlandsairfestival","/camping-layout/cosford.html":"/cosfordairshow","/camping-layout/southport.html":"/southport-air-show","/camping-layout/headcorn.html":"/headcorn-air-show","/camping-layout/wales.html":"/walesairshow","/camping-layout/blackpool.html":"/blackpool-air-show","/camping-layout/eastbourne.html":"/eastbourneairshow","/camping-layout/clacton.html":"/clactonairshow","/camping-layout/gransden.html":"/little-gransden-air-and-car-show","/camping-layout/ayr.html":"/international-ayr-show","/public-transport.html":"/airshow-public-transport","/bus-routes/index.html":"/bus-route","/train-routes/duxford.html":"/train-to-duxford","/train-routes/shuttleworth.html":"/train-to-shuttleworth","/train-routes/midlands.html":"/train-to-midlands","/train-routes/cosford.html":"/train-to-cosford","/train-routes/southport.html":"/train-to-southport","/train-routes/headcorn.html":"/train-to-headcorn","/train-routes/riat.html":"/train-to-riat","/train-routes/wales.html":"/train-to-swansea","/train-routes/blackpool.html":"/train-to-blackpool","/train-routes/eastbourne.html":"/train-to-eastbourne","/train-routes/clacton.html":"/train-to-clacton","/road-routes/clacton.html":"/clacton-by-road","/train-routes/gransden.html":"/train-to-little-gransden","/train-routes/ayr.html":"/train-to-ayr","/visitor-planning-guides.html":"/visitorplanningguides","/planning-your-first-airshow.html":"/planning-your-first-airshow","/first-airshow-which-show.html":"/first-airshow-which-show","/plan-your-2027-airshow.html":"/plan-your-2027-airshow","/airshows-on-a-budget.html":"/airshows-on-a-budget","/first-airshow-getting-there.html":"/first-airshow-getting-there","/first-airshow-accommodation.html":"/first-airshow-accommodation","/camping-hub.html":"/camping-at-airshows","/night-before.html":"/night-before-an-airshow","/first-airshow-what-to-pack.html":"/first-airshow-what-to-pack","/airshow-security.html":"/airshow-security","/first-airshow-where-to-watch.html":"/first-airshow-where-to-watch","/first-airshow-on-the-day.html":"/first-airshow-on-the-day","/food-and-drink.html":"/foodanddrinkatairshows","/first-airshow-safety.html":"/first-airshow-safety","/first-airshow-weather.html":"/first-airshow-weather","/calm-visit.html":"/calm-airshow-visit","/getting-home.html":"/getting-home-from-an-airshow","/bus-routes/1-wales.html":"/1-wales","/bus-routes/10-blackpool.html":"/10-blackpool","/bus-routes/11-blackpool.html":"/11-blackpool","/bus-routes/12-eastbourne.html":"/12-eastbourne","/bus-routes/12-headcorn.html":"/12-headcorn","/bus-routes/12x-eastbourne.html":"/12x-eastbourne","/bus-routes/132-duxford.html":"/132-duxford","/bus-routes/13x-eastbourne.html":"/13x-eastbourne","/bus-routes/14-blackpool.html":"/14-blackpool","/bus-routes/2-clacton.html":"/2-clacton","/bus-routes/2-southport.html":"/2-southport","/bus-routes/2-wales.html":"/2-wales","/bus-routes/247-midlands.html":"/247-midlands","/bus-routes/25-eastbourne.html":"/25-eastbourne","/bus-routes/28-eastbourne.html":"/28-eastbourne","/bus-routes/2a-clacton.html":"/2a-clacton","/bus-routes/2a-wales.html":"/2a-wales","/bus-routes/3-clacton.html":"/3-clacton","/bus-routes/3-eastbourne.html":"/3-eastbourne","/bus-routes/300-southport.html":"/300-southport","/bus-routes/347-southport.html":"/347-southport","/bus-routes/375-southport.html":"/375-southport","/bus-routes/37a-southport.html":"/37a-southport","/bus-routes/385-southport.html":"/385-southport","/bus-routes/3a-wales.html":"/3a-wales","/bus-routes/4-ayr.html":"/4-ayr","/bus-routes/4-clacton.html":"/4-clacton","/bus-routes/42-ayr.html":"/42-ayr","/bus-routes/42-blackpool.html":"/42-blackpool","/bus-routes/44-southport.html":"/44-southport","/bus-routes/47-southport.html":"/47-southport","/bus-routes/5c-blackpool.html":"/5c-blackpool","/bus-routes/6-clacton.html":"/6-clacton","/bus-routes/61-blackpool.html":"/61-blackpool","/bus-routes/68-blackpool.html":"/68-blackpool","/bus-routes/6a-clacton.html":"/6a-clacton","/bus-routes/7-clacton.html":"/7-clacton","/bus-routes/74-clacton.html":"/74-clacton","/bus-routes/74-shuttleworth.html":"/74-shuttleworth","/bus-routes/74b-clacton.html":"/74b-clacton","/bus-routes/76-clacton.html":"/76-clacton","/bus-routes/76-riat.html":"/76-riat","/bus-routes/77-riat.html":"/77-riat","/bus-routes/78-clacton.html":"/78-clacton","/bus-routes/9-ayr.html":"/9-ayr","/bus-routes/9-clacton.html":"/9-clacton","/bus-routes/98a-clacton.html":"/98a-clacton","/bus-routes/99-eastbourne.html":"/99-eastbourne","/bus-routes/9a-clacton.html":"/9a-clacton","/bus-routes/x1-wales.html":"/x1-wales","/bus-routes/x2-southport.html":"/x2-southport","/bus-routes/x37-southport.html":"/x37-southport","/bus-routes/x42-ayr.html":"/x42-ayr","/bus-routes/x77-ayr.html":"/x77-ayr"};
  var p=location.pathname.replace(/^.*?\/airshow-pages/,'');
  window.__flowHere=M[p]||'';
  if(!GH){var q=location.pathname.replace(/\/+$/,'');for(var k in M) if(M[k]===q) window.__flowHere=q;}
})();
/* The "Train route map" box on the show pages, drawn as a station sign and departure board.
   Keeps the page's own link (and anything it does) and the train company colours the page already sets
   (--op for the accent, --op-bg for the sign). */
(function(){
  if(window.__tlk) return; window.__tlk=1;
  var CSS=''
   /* compact station sign and departure board, shared by the train box (.tr-box) and the bus box (.br-box) */
   +'.tlkx{display:block!important;grid-template-columns:none!important;background:var(--op-bg,#0B0D10)!important;color:#fff!important;border-left:0!important;padding:0 0 12px!important;position:relative;overflow:hidden;max-width:640px}'
   +'.tlkx .tlk-sign{display:flex;align-items:center;gap:10px;background:var(--op-bg,#13293C);padding:11px 12px 9px;margin-top:6px;border-bottom:4px solid var(--op,#32B4AF)}'
   +'.tlkx .tlk-sign svg{flex:none;width:26px;height:26px}'
   +'.tlkx h4{color:#fff!important;font-family:"Barlow",Arial,sans-serif!important;font-weight:800!important;font-size:21px!important;line-height:23px!important;letter-spacing:0!important;text-transform:none!important;margin:0!important;padding:0!important;display:block!important}'
   +'.tlkx h4:before{display:none!important}'
   +'.tlkx .tlk-tag{margin-left:auto;background:var(--op,#32B4AF);color:var(--op-ink,#fff);font:700 12px/1 Barlow,sans-serif;padding:6px 8px;white-space:nowrap}'
   +'.tlkx>p,.tlkx p.br-p{color:#C9D1D8!important;margin:9px 12px 10px!important;padding:0!important;max-width:62ch;font-size:17px!important;line-height:26px!important;grid-column:auto!important}'
   +'.tlkx a.tr-btn{display:block!important;margin:0 12px!important;padding:0!important;background:color-mix(in srgb,var(--op-bg,#0B0D10) 55%,#000)!important;border:1px solid var(--op,#2A2E33)!important;color:#F2B233!important;text-decoration:none!important;transform:none!important;filter:none!important;grid-column:auto!important;grid-row:auto!important}'
   +'.tlkx .tlk-head{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:6px 10px;border-bottom:1px solid color-mix(in srgb,var(--op,#fff) 35%,transparent);font:600 12px/1 Barlow,sans-serif;color:rgba(255,255,255,.75)}'
   +'.tlkx .tlk-clock{font:700 15px/1 Barlow,Arial,sans-serif;font-variant-numeric:tabular-nums;color:var(--op-ink,#fff);background:var(--op,#0B0D10);padding:4px 6px;border:0}'
   +'.tlkx .tlk-dest{display:block;padding:9px 10px 3px;font:700 clamp(17px,1.9vw,20px)/1.25 Barlow,Arial,sans-serif;color:#fff}'
   +'.tlkx .tlk-via{display:block;padding:0 10px 9px;font:500 15px/1.4 Barlow,sans-serif;color:#C9D1D8}'
   +'.tlkx .tlk-go{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:2px 10px 10px;border-radius:10px;background:var(--op,#32B4AF);color:var(--op-ink,#fff);padding:12px 12px 12px 16px;font:700 17px/1.2 Barlow,sans-serif}'
   +'.tlkx .tlk-go i{font-style:normal;width:36px;height:36px;border-radius:8px;display:grid;place-items:center;background:rgba(0,0,0,.22);font-size:19px}'
   +'.tlkx a:hover .tlk-go,.tlkx a:focus-visible .tlk-go{filter:brightness(1.08)}'
   +'.tlkx a:hover .tlk-dest{color:#fff}'
   +'.tlkx a:focus-visible{outline:3px solid #F2B233!important;outline-offset:2px}'
   /* make the train box shout "click me": glowing frame, bigger call to action, moving arrow */
   +'.tlkx a.tr-btn{border:2px solid var(--op,#32B4AF)!important;border-radius:10px;overflow:hidden;cursor:pointer}'
   +'.tlkx a.tr-btn:hover,.tlkx a.tr-btn:focus-visible{box-shadow:0 0 0 4px color-mix(in srgb,var(--op,#32B4AF) 35%,transparent),0 14px 30px -12px rgba(0,0,0,.7)!important;transform:translateY(-2px)!important}'
   +'.tlkx .tlk-go,.tlkx .tlk-go span,.tlkx .tlk-go small{color:var(--op-ink,#fff)!important}.tlkx .tlk-go{font-size:20px!important;padding:16px 14px 16px 18px!important;margin:4px 10px 12px!important}'
   +'.tlkx .tlk-go small{display:block;font-weight:500;font-size:13.5px;opacity:.92;margin-top:2px}'
   +'.tlkx .tlk-go i{width:44px!important;height:44px!important;font-size:22px!important;background:#fff!important;color:#13293C!important}'
   +'.tlkx .tlk-tag{background:var(--op,#F2B233)!important;color:var(--op-ink,#13293C)!important;font-size:13px!important}'
   +'@media (prefers-reduced-motion:no-preference){'
     +'.tlkx a.tr-btn{animation:tlkGlow 2.6s ease-in-out infinite}'
     +'@keyframes tlkGlow{0%,100%{box-shadow:0 0 0 0 color-mix(in srgb,var(--op,#32B4AF) 0%,transparent)}50%{box-shadow:0 0 0 6px color-mix(in srgb,var(--op,#32B4AF) 30%,transparent)}}'
     +'.tlkx .tlk-go i{animation:tlkNudge 1.6s ease-in-out infinite}'
     +'@keyframes tlkNudge{0%,100%{transform:translateX(0)}50%{transform:translateX(5px)}}'
     +'.tlkx .tlk-go{position:relative;overflow:hidden}'
     +'.tlkx .tlk-go:after{content:"";position:absolute;top:0;bottom:0;left:-40%;width:30%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.28),transparent);transform:skewX(-20deg);animation:tlkShine 3.2s ease-in-out infinite}'
     +'@keyframes tlkShine{0%,55%{left:-40%}100%{left:130%}}'
   +'}'
   +'.tlkx .tlk-stops{display:flex;align-items:flex-start;margin:0 10px 10px;padding:9px 0 0;border-top:1px solid #22262B;list-style:none}'
   +'.tlkx .tlk-stops li{flex:1 1 0;position:relative;padding-top:15px;font:500 12px/1.25 Barlow,sans-serif;color:#C9D1D8;min-width:0;margin:0}'
   +'.tlkx .tlk-stops li:before{content:"";position:absolute;top:4px;left:0;right:0;height:3px;background:var(--op,#32B4AF)}'
   +'.tlkx .tlk-stops li:first-child:before{left:5px}.tlkx .tlk-stops li:last-child:before{right:auto;width:6px}'
   +'.tlkx .tlk-stops li:after{content:"";position:absolute;top:0;left:0;width:8px;height:8px;background:#0B0D10;border:2px solid var(--op,#32B4AF)}'
   +'.tlkx .tlk-stops li b{display:block;color:#fff;font-weight:700;padding-right:6px}'
   /* bus box rows: one departure row per bus, in the bus company colours */
   +'.tlkx .br-list{display:flex!important;flex-direction:column;gap:0!important;margin:0 12px;border:1px solid #2A2E33;background:#000}'
   +'.tlkx a.br-btn{display:flex!important;align-items:stretch;background:#000!important;color:#fff!important;border-top:1px solid #1C1F23;border-left:4px solid var(--b1,#13293C);transform:none!important;filter:none!important;flex:none!important}'
   +'.tlkx a.br-btn:first-child{border-top:0}'
   +'.tlkx .br-num{min-width:58px!important;font:800 22px/1 Barlow,Arial,sans-serif!important;color:#F2B233!important;background:#0B0D10!important;text-shadow:none!important}'
   +'.tlkx .br-txt{flex:1;border-bottom:0!important;padding:8px 12px!important;font:700 15px/1.2 Barlow,Arial,sans-serif!important;color:#F2B233!important}'
   +'.tlkx .br-txt small{font:500 12.5px/1.3 Barlow,sans-serif!important;color:#9AA6B0!important;opacity:1!important}'
   +'.tlkx a.br-btn i{border-bottom:0!important;padding:0 12px!important;color:#fff;background:var(--op,#00A6E2)}'
   +'.tlkx a.br-btn:hover .br-txt{color:#fff!important}'
   +'@media (max-width:640px){.tlkx .tlk-stops{flex-direction:column;gap:8px}.tlkx .tlk-stops li{padding:0 0 0 18px}.tlkx .tlk-stops li:before{top:0;bottom:-12px;left:3px;right:auto;width:3px;height:auto}.tlkx .tlk-stops li:last-child:before{display:none}}'
   +'@media (prefers-reduced-motion:no-preference){.tlkx a.br-btn i{transition:transform .2s ease}.tlkx a.br-btn:hover i{transform:translateX(2px)}}';
  /* bus company brand colours, from the bus route data (comment, 19 Dec 2026) */
  var BOPS=[[/stagecoach/i,"#1D4F91","#F58025"],[/arriva/i,"#00A5A3","#003B5C"],[/diamond/i,"#004B93","#E30613"],[/first cymru/i,"#4B2E83","#E6007E"],[/first bus/i,"#4B2E83","#E6007E"],[/central connect/i,"#00843D","#7AC143"],[/blackpool transport/i,"#1A1A1A","#FFD100"],[/brighton (and|&) hove/i,"#C8102E","#F3E8CF"],[/cuckmere/i,"#2E6B30","#F2E6B8"],[/grant palmer/i,"#0B3D91","#FFC20E"],[/vision bus/i,"#D71920","#1A1A1A"],[/a2b/i,"#1E5AA8","#8CC63F"]];
  function busOp(t){for(var i=0;i<BOPS.length;i++)if(BOPS[i][0].test(t))return BOPS[i];return null;}
  window.__busOp=busOp;
  var BUSI='<svg viewBox="0 0 26 26" aria-hidden="true"><rect x="1" y="1" width="24" height="24" fill="var(--op,#00A6E2)"/><g fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"><rect x="6" y="5" width="14" height="13" rx="1"/><path d="M6 11h14M9 18v3M17 18v3"/></g></svg>';
  var RAIL='<svg viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="15" fill="none" stroke="var(--op,#32B4AF)" stroke-width="4"/><rect x="2" y="13.5" width="30" height="7" fill="#fff"/><path d="M8 17h18" stroke="var(--op-bg,#13293C)" stroke-width="2.5"/></svg>';
  /* Official route facts only (festival directions page). */
  var ROUTES={'/midlandsairfestival':[['Redditch','Train station'],['247 bus','Diamond Buses, towards Evesham'],['Ragley Hall','Main entrance, B49 5NJ'],['On foot','1.5 miles, a gentle incline then a gentle decline'],['Event field','You are there']]};
  function stops(){var r=ROUTES[window.__flowHere||location.pathname]; if(!r) return '';
    return '<ol class="tlk-stops" aria-label="Route">'+r.map(function(x){return '<li><b>'+x[0]+'</b>'+x[1]+'</li>'}).join('')+'</ol>';}
  function clock(){var d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');}
  function run(){
    var boxes=document.querySelectorAll('.tr-box:not(.tlk)'), bus=document.querySelectorAll('.br-box:not(.tlkx)'); if(!boxes.length&&!bus.length) return false;
    if(!document.getElementById('tlk-css')){var st=document.createElement('style');st.id='tlk-css';st.textContent=CSS.replace(/\.tlkx/g,'html:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .tlkx')+'html:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .xd-tt-tabs button{border-radius:10px 10px 0 0!important}';document.head.appendChild(st);
      var lk=document.createElement('link');lk.rel='stylesheet';lk.href='https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700;800&display=swap';document.head.appendChild(lk);}
    [].forEach.call(boxes,function(b){
      var h=b.querySelector('h4'), a=b.querySelector('a.tr-btn'); if(!h||!a) return;
      var main=(a.querySelector('.tr-txt')&&a.querySelector('.tr-txt').firstChild&&a.querySelector('.tr-txt').firstChild.textContent||'Train route details').trim();
      var sub=(a.querySelector('.tr-txt small')||{}).textContent||'';
      var sign=document.createElement('div');sign.className='tlk-sign';sign.innerHTML=RAIL;h.parentNode.insertBefore(sign,h);sign.appendChild(h);
      var tag=document.createElement('span');tag.className='tlk-tag';tag.textContent='Start here';sign.appendChild(tag);
      a.innerHTML='<span class="tlk-head"><span>Departures</span><span class="tlk-clock">'+clock()+'</span></span>'
        +'<span class="tlk-dest"></span><span class="tlk-via"></span>'+stops()+'<span class="tlk-go"><span></span><i aria-hidden="true">\u2192</i></span>';
      a.querySelector('.tlk-dest').textContent=sub||main;
      a.querySelector('.tlk-via').textContent='Pick your station for every train, the stops on the way and any changes.';
      a.querySelector('.tlk-go span').innerHTML='Plan my train<small>Pick your station, day and time</small>';
      if(/-by-road/.test(a.getAttribute('href')||'')){ /* the road map box is not about trains */
        a.querySelector('.tlk-head span').textContent='Road map';
        a.querySelector('.tlk-via').textContent='See every way in, the closed roads and each car park.';
        a.querySelector('.tlk-go span').innerHTML='Open the road map<small>With Street View and sat nav links</small>';
      }
      a.setAttribute('aria-label',main+': '+(sub||''));
      b.classList.add('tlk','tlkx');
      (function(){var c=getComputedStyle(b).getPropertyValue('--op').trim(),m=c.match(/^#([0-9a-f]{6})$/i);if(!m)return;var n=parseInt(m[1],16),L=(.299*(n>>16)+.587*((n>>8)&255)+.114*(n&255))/255;b.style.setProperty('--op-ink',L>.62?'#13293C':'#fff');})();
      var ck=a.querySelector('.tlk-clock');setInterval(function(){ck.textContent=clock();},15000);
    });
    [].forEach.call(bus,function(b){
      var h=b.querySelector('h4'); if(!h) return;
      var bo=busOp(b.textContent+' '+((b.closest('#parkDetail,.xd-sec,section')||{}).textContent||''));
      if(bo){b.style.setProperty('--op',bo[2]); b.style.setProperty('--op-bg',bo[1]);}else{b.style.setProperty('--op','#00A6E2'); b.style.setProperty('--op-bg','#0B2A40');}
      (function(){var c=getComputedStyle(b).getPropertyValue('--op').trim(),m=c.match(/^#([0-9a-f]{6})$/i);var n=m?parseInt(m[1],16):0,Lm=(.299*(n>>16)+.587*((n>>8)&255)+.114*(n&255))/255;b.style.setProperty('--op-ink',Lm>.62?'#13293C':'#fff');})();
      var sign=document.createElement('div');sign.className='tlk-sign';sign.innerHTML=BUSI;h.parentNode.insertBefore(sign,h);sign.appendChild(h);
      h.textContent=h.textContent.replace(/^Route maps? for /,'Bus route map'+(/maps/.test(h.textContent)?'s':'')+' for ').replace('for these buses','');
      var tag=document.createElement('span');tag.className='tlk-tag';tag.textContent='Show day times';sign.appendChild(tag);
      [].forEach.call(b.querySelectorAll('.br-txt'),function(t){if(t.firstChild&&t.firstChild.nodeType===3)t.firstChild.textContent='Route, stops and times';});
      b.classList.add('tlkx');
    });
    return true;
  }
  var n=0;(function w(){run();if(n++<40)setTimeout(w,250);})();document.addEventListener('click',function(){[80,400,1000,2000].forEach(function(t){setTimeout(run,t)});},true);
})();

/* Transport buttons: any stand alone link to a website or a travel guide becomes a small
   departure board button. The colour and symbol follow the subject (train, bus, parking, road, taxi,
   bike, walk, access, tickets, help, website). Keeps the link, its address and what it does. */
(function(){
  if(window.__tbtn) return; window.__tbtn=1;
  var I={ /* 24px line symbols, white */
    rail:'<rect x="6" y="3" width="12" height="13" rx="1"/><path d="M6 10h12M9 19l-2 2M15 19l2 2"/><circle cx="9" cy="13" r=".8"/><circle cx="15" cy="13" r=".8"/>',
    bus:'<rect x="4" y="3" width="16" height="14" rx="1"/><path d="M4 10h16M7 17v3M17 17v3"/><circle cx="8" cy="14" r=".8"/><circle cx="16" cy="14" r=".8"/>',
    pr:'<text x="12" y="16.5" text-anchor="middle" font-family="Barlow,Arial,sans-serif" font-weight="700" font-size="12" fill="#fff" stroke="none">P+R</text>',
    park:'<text x="12" y="18" text-anchor="middle" font-family="Barlow,Arial,sans-serif" font-weight="700" font-size="17" fill="#fff" stroke="none">P</text>',
    road:'<path d="M12 2l10 10-10 10L2 12z"/><path d="M12 7v5h-3m3 0l2 2"/>',
    map:'<path d="M12 21s-6-6.2-6-11a6 6 0 0 1 12 0c0 4.8-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>',
    taxi:'<path d="M5 16V11l2-4h10l2 4v5"/><path d="M3 16h18v3H3zM10 4h4"/>',
    cycle:'<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l4-7h6l2 7M10 9l3 7"/>',
    walk:'<circle cx="13" cy="4" r="1.8"/><path d="M11 8l-3 4 3 1 1 8M12 9l3 4h3M11 13l-3 8"/>',
    access:'<circle cx="12" cy="4" r="1.8"/><path d="M12 7v6h5l2 6M7 11a6 6 0 1 0 8 7"/>',
    ticket:'<path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z"/><path d="M14 7v10" stroke-dasharray="2 2"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    camp:'<path d="M3 20L12 4l9 16zM12 20l-3-6h6z"/>',
    social:'<path d="M4 5h16v11H9l-5 4z"/>',
    web:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'};
  /* colours match the "Choose how you are getting there" board on the show pages */
  var M=[
    ['rail', /national ?rail|\btrains?\b|\brail\b|railway|station|trainline/i,'#D74949','Rail'],
    ['bus',  /\bbus(es)?\b|coach|diamondbuses|stagecoach|arriva|first ?bus|shuttle/i,'#00A6E2','Bus'],
    ['pr',   /park (and|&) ride|p\+r/i,'#2BA84A','Park and ride'],
    ['park', /parking|car park/i,'#1F5AA6','Parking'],
    ['map',  /google\.com\/maps|maps|directions|sat ?nav|postcode|what3words/i,'#F2B233','Road'],
    ['taxi', /taxi|minicab/i,'#6950A1','Taxi'],
    ['cycle',/cycl|\bbikes?\b|bicycle/i,'#2BA84A','Bike'],
    ['walk', /\bwalk|on foot/i,'#2BA84A','Walk'],
    ['access',/accessib|disabled|wheelchair|blue badge/i,'#1F5AA6','Access'],
    ['camp', /camping|campsite|glamping/i,'#4E7A3A','Camping'],
    ['ticket',/tickets?|ticketflex|\bbook\b|booking/i,'#F2B233','Tickets'],
    ['info', /faqs?\b|help|questions/i,'#32B4AF','Help'],
    ['social',/facebook|instagram|twitter|x\.com|youtube|tiktok/i,'#32B4AF','Social'],
    ['web',  /./,'#32B4AF','Website']];
  var DARK={'#F2B233':1};
  var CSS=''
   +'a.tbtn{all:unset;box-sizing:border-box;display:inline-flex!important;align-items:stretch;min-height:54px;max-width:100%;margin:6px 8px 6px 0!important;background:#13293C!important;border:1px solid #13293C!important;color:#F2B233!important;cursor:pointer;text-decoration:none!important;vertical-align:middle;transition:border-color .2s ease,transform .2s ease}'
   +'a.tbtn .tb-ic{flex:none;width:54px;display:grid;place-items:center;background:var(--tb)}'
   +'a.tbtn .tb-ic svg{width:26px;height:26px;fill:none;stroke:var(--tbi,#fff);stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}'
   +'a.tbtn .tb-ic svg text{fill:var(--tbi,#fff)}'
   +'a.tbtn .tb-tx{display:flex;flex-direction:column;justify-content:center;gap:2px;padding:8px 14px;min-width:0}'
   +'a.tbtn .tb-tx b{font:700 16px/1.2 Barlow,Arial,sans-serif;color:#F2B233;white-space:normal}'
   +'a.tbtn .tb-tx small{font:500 12.5px/1.2 Barlow,Arial,sans-serif;color:#C9D6E0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
   +'a.tbtn .tb-go{flex:none;width:44px;display:grid;place-items:center;border-left:1px solid #22415A;color:#fff;font:700 18px/1 Barlow,Arial,sans-serif}'
   +'a.tbtn:hover{border-color:var(--tb)!important;transform:translateY(-1px)}'
   +'a.tbtn:hover .tb-tx b{color:#fff}'
   +'a.tbtn:hover .tb-go{background:var(--tb);color:var(--tbi,#fff)}'
   +'a.tbtn:focus-visible{outline:3px solid #F2B233!important;outline-offset:2px}'
   +'@media (prefers-reduced-motion:reduce){a.tbtn{transition:none}a.tbtn:hover{transform:none}}'
   +'@media (max-width:640px){a.tbtn{display:flex!important;width:100%;margin:6px 0!important}}';
  var SKIP='#ukag,header,nav,footer,.fl-crumb,.fl-next,.fl-board,.fl-route,.fl-pbar,.tr-box,.nss-rows,.nss-pen,.hx-nav,.hx-bar,[role=tablist],.tbtn,.jq-hub,.jq-lbl,b,strong';
  function host(h){try{var u=new URL(h,location.href);return u.protocol.indexOf('http')?'':u.hostname.replace(/^www\./,'');}catch(e){return ''}}
  function alone(a){var p=a.parentElement; if(!p) return false;
    var t=(a.textContent||'').trim().length, pt=(p.textContent||'').trim().length;
    if(/^(P|LI|TD|SPAN|EM|STRONG|SMALL|LABEL)$/.test(p.tagName)&&pt>t+18) return false;
    return pt<=t+40||/\b(btn|button|jk-btn|cta|link-btn)\b/.test(a.className);}
  function pick(a){
    var h=a.getAttribute('href')||'', t=(a.textContent||'').replace(/\s+/g,' ').trim();
    if(!t||t.length>64||a.querySelector('img,picture,svg,video')) return null;
    if([].some.call(a.children,function(c){return (c.textContent||'').replace(/[\s\u2197\u203a>\u2192]/g,'').length>0;})) return null;
    if(/^(#|javascript:|mailto:|tel:)/.test(h)||/calendar\.google|outlook|\.ics\b/i.test(h)) return null;
    var hs=host(h), ext=hs&&!/ukairshowguide\.co\.uk$|jskedge1\.github\.io$/.test(hs);
    var travel=/train-to|bus-route|public-transport|getting-there|park-and-ride|parking|directions|camping/i.test(h);
    if(!ext&&!travel) return null;
    if(!alone(a)||a.closest(SKIP)) return null;
    var key=t+' '+h; for(var i=0;i<M.length;i++) if(M[i][1].test(key)) return {m:M[i],t:t,hs:ext?hs:'Our guide',ext:ext};
  }
  function dress(a,p){
    var label=p.t.replace(/\s*[↗›>→»]+\s*$/,'').replace(/\s+/g,' ').trim();
    a.classList.add('tbtn'); a.style.setProperty('--tb',p.m[2]); if(DARK[p.m[2]]) a.style.setProperty('--tbi','#13293C');
    a.setAttribute('data-mode',p.m[0]);
    a.innerHTML='<span class="tb-ic" aria-hidden="true"><svg viewBox="0 0 24 24">'+I[p.m[0]]+'</svg></span><span class="tb-tx"><b></b><small></small></span><span class="tb-go" aria-hidden="true">'+(p.ext?'\u2197':'\u2192')+'</span>';
    a.querySelector('b').textContent=label; a.querySelector('small').textContent=p.m[3]+' \u00b7 '+p.hs;
    if(p.ext&&!a.getAttribute('aria-label')) a.setAttribute('aria-label',label+', opens '+p.hs);
  }
  function roots(){var r=[document];document.querySelectorAll('*').forEach(function(e){if(e.shadowRoot)r.push(e.shadowRoot)});return r;}
  function css(R){var tgt=R===document?document.head:R; if(tgt.querySelector&&tgt.querySelector('style[data-tbtn]')) return;
    var s=document.createElement('style');s.setAttribute('data-tbtn','');s.textContent=CSS.replace(/a\.tbtn/g,'html:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body a.tbtn');tgt.appendChild(s);}
  function run(){roots().forEach(function(R){var n=0;R.querySelectorAll('a[href]:not(.tbtn)').forEach(function(a){var p=pick(a);if(p){dress(a,p);n++;}});if(n)css(R);});}
  var k=0;(function w(){run();if(k++<16)setTimeout(w,500);})();
  document.addEventListener('click',function(){[60,400,1000,2000].forEach(function(t){setTimeout(run,t)});},true);
})();

/* Road numbers drawn as UK road signs (motorway blue, A road green with yellow numbers),
   and the "Jump to" bar in Getting there taken out. Brand font throughout. */
(function(){
  if(window.__trs) return; window.__trs=1;
  var P='html:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body ';
  var CSS=''
   +P+'.tp-jump{display:none!important}'
   /* Last way home: clean timetable look (white board, light rows, colour on the left) */
   +P+'.lwhb .lwhb-board{background:#fff;border:1px solid #DCE5EB;border-radius:12px 12px 0 0;padding:0 12px 12px;margin-top:12px}'
   +P+'.lwhb .lwhb-head{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px 4px 10px;color:#13293C;font:700 17px/1.2 Barlow,Arial,sans-serif;border-bottom:4px solid #D74949}'
   +P+'.lwhb .lwhb-head small{display:block;font:500 13px/1.3 Barlow,Arial,sans-serif;color:#41586B}'
   +P+'.lwhb .lwhb-clock{font:700 16px/1 Barlow,Arial,sans-serif;font-variant-numeric:tabular-nums;color:#13293C;background:#F1F5F8;border:1px solid #DCE5EB;border-radius:6px;padding:5px 8px}'
   +P+'.lwhb .lwhb-board .lwhb-list{margin-top:12px;gap:8px}'
   +P+'.lwhb .lwhb-card{background:#fff!important;box-shadow:none!important;border:1px solid #DCE5EB!important;border-left:5px solid var(--c)!important;border-radius:4px;color:#13293C}'
   +P+'.lwhb .lwhb-card:hover,.lwhb .lwhb-card:focus-visible{transform:translateX(3px)!important;box-shadow:0 6px 16px rgba(19,41,60,.08)!important}'
   +P+'.lwhb .lwhb-t{background:#F1F5F8!important;color:#13293C!important;border:1px solid #DCE5EB;border-radius:6px}'
   +P+'.lwhb .lwhb-m{color:#fff!important;background:var(--c);padding:3px 8px 3px 6px;justify-self:start;border-radius:4px}'
   +P+'.lwhb .lwhb-m svg{stroke:#fff}'
   +P+'.lwhb .lwhb-card .lwhb-go{justify-self:start;color:#fff!important;background:var(--c);padding:7px 12px;border-radius:8px;margin-top:6px}'
   +P+'.lwhb .lwhb-note{margin:10px 0 0!important;background:#F1F5F8!important;color:#33444F!important;border-left:4px solid #F2B233;border-radius:4px}'
   +P+'.gt-facts dl>div{border-radius:12px 12px 0 0;overflow:hidden}'
   +P+'#nfBar{display:none!important}'
   /* Your journey: the step list and the train box sit centred in the section */
   +P+'#explore .xd-sec .jx-steps{max-width:720px!important;margin-left:auto!important;margin-right:auto!important}'
   /* Compare driving options: hover effects on each row */
   +P+'.cdo-row{margin:0 -12px!important;padding:14px 12px!important;border-radius:8px;transition:background .25s ease,transform .25s ease,box-shadow .25s ease;cursor:default}'
   +P+'.cdo-row:hover{background:color-mix(in srgb,var(--rc,#32B4AF) 9%,#fff);box-shadow:inset 5px 0 0 var(--rc,#32B4AF);transform:translateX(4px)}'
   +P+'.cdo-row .cdo-track{transition:height .25s ease;border-radius:7px}'
   +P+'.cdo-row .cdo-track i{border-radius:7px}'
   +P+'.cdo-row:hover .cdo-track{height:18px}'
   +P+'.cdo-row:hover .cdo-track i{height:18px;filter:brightness(1.06)}'
   +P+'.cdo-row .cdo-name{transition:color .25s ease}'
   +P+'.cdo-row:hover .cdo-name{color:var(--rc,#13293C)}'
   +P+'.cdo-row .cdo-cost{display:inline-block;justify-self:end;transition:transform .25s ease,background .25s ease,color .25s ease;border-radius:6px;padding:2px 8px}'
   +P+'.cdo-row:hover .cdo-cost{background:var(--rc,#13293C);color:#fff;transform:scale(1.08)}'
   +'@media (prefers-reduced-motion:reduce){'+P+'.cdo-row,'+P+'.cdo-row .cdo-cost{transition:none}'+P+'.cdo-row:hover{transform:none}'+P+'.cdo-row:hover .cdo-cost{transform:none}}'
   +P+'.nz-abph img{aspect-ratio:auto!important;height:auto!important;object-fit:contain!important}'
   +P+'.nz-stat span{max-width:none!important}'
   +P+'.mf-tabs button{border-radius:10px 10px 0 0!important;overflow:hidden}'
   +P+'.ft-stat.ftb{gap:16px!important;align-items:center!important}'
   +P+'.ft-stat.ftb .ft-ic{flex:none;width:58px;height:58px;border-radius:14px;display:grid;place-items:center;background:var(--fc);color:#fff}'
   +P+'.ft-stat.ftb .ft-ic svg{width:32px;height:32px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}'
   +P+'.ft-stat.ftb small{font:600 14px/1.2 Barlow,Arial,sans-serif!important;color:#41586B!important;text-transform:none!important;letter-spacing:0!important}'
   +P+'.ft-stat.ftb b{font:800 22px/1.2 Barlow,Arial,sans-serif!important;color:#13293C!important}'
   +P+'#pageHeight{display:none!important}'
   /* car parks: a parking sign board. Blue P tiles, postcode chips, prices as chips, rounded top */
   +P+'.cpk-board.cpx{border:1px solid #DCE5EB;border-radius:12px 12px 0 0;overflow:hidden;box-shadow:none!important}'
   +P+'.cpx .cpk-th{background:#1F4FA0!important;grid-template-columns:76px minmax(0,1.1fr) minmax(0,1fr)!important}'
   +P+'.cpx .cpk-th span{padding:12px 16px!important;font-size:15px}'
   +P+'.cpx .cpk-r{grid-template-columns:76px minmax(0,1.1fr) minmax(0,1fr)!important;min-height:0!important;border-bottom:1px solid #DCE5EB!important;box-shadow:inset 5px 0 0 var(--c);background:#fff}'
   +P+'.cpx .cpk-r i{display:grid;place-items:center;align-self:center;justify-self:center;width:44px;height:44px;border-radius:8px;background:#1F4FA0!important;color:#fff;font:800 26px/1 Barlow,Arial,sans-serif;font-style:normal;outline:2px solid #fff;outline-offset:-5px}'
   +P+'.cpx .cpk-r i svg{width:24px;height:24px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'
   +P+'.cpx .cpk-n{background:transparent!important;flex-wrap:wrap;gap:6px 10px;padding:14px 16px!important;font:700 18px/1.25 Barlow,Arial,sans-serif!important;color:#13293C}'
   +P+'.cpx .cpk-pc{display:inline-flex;align-items:center;gap:5px;font:700 13px/1 Barlow,Arial,sans-serif;background:#F1F5F8;border:1px solid #DCE5EB;border-radius:6px;padding:5px 8px;color:#13293C}'
   +P+'.cpx .cpk-pc svg{width:13px;height:13px;fill:none;stroke:#D74949;stroke-width:2.4}'
   +P+'.cpx .cpk-v{background:var(--bg,transparent)!important;flex-wrap:wrap;gap:6px;padding:14px 16px!important;font:500 15px/1.35 Barlow,Arial,sans-serif!important;color:#41586B}'
   +P+'.cpx .cpk-fee{display:inline-flex;align-items:baseline;gap:6px;background:#fff;border:1px solid #DCE5EB;border-left:4px solid #1F4FA0;border-radius:6px;padding:6px 10px;color:#41586B;font-size:13.5px}'
   +P+'.cpx .cpk-fee b{font:800 18px/1 Barlow,Arial,sans-serif;color:#13293C;font-variant-numeric:tabular-nums}'
   +P+'.cpx .cpk-r:hover{transform:translateX(3px);box-shadow:inset 5px 0 0 var(--c),0 6px 16px rgba(19,41,60,.08)!important}'
   +'@media (max-width:640px){'+P+'.cpx .cpk-th,'+P+'.cpx .cpk-r{grid-template-columns:62px minmax(0,1fr)!important}'+P+'.cpx .cpk-r i{grid-row:1/3}'+P+'.cpx .cpk-n{padding:12px 12px 4px!important}'+P+'.cpx .cpk-v{padding:4px 12px 12px!important}}'
   /* every button outside the transport section uses the page's own "Plan your day" button look:
      solid brand red, navy for the second choice, bold Barlow, square, a lift on hover */
   +P+'main :is(.btn,.sg-play,.back-top a):not(.tbtn):not(#travel *):not(.pk-btn){display:inline-flex!important;align-items:center;justify-content:center;gap:10px;font:700 17px/1 Barlow,system-ui,sans-serif!important;padding:15px 26px!important;border:0!important;border-radius:0!important;background:#D74949!important;color:#fff!important;text-decoration:none!important;text-transform:none!important;letter-spacing:0!important;box-shadow:none!important;cursor:pointer;transition:background .2s,color .2s,transform .3s cubic-bezier(.22,.61,.36,1),box-shadow .3s!important}'
   +P+'main :is(.btn,.sg-play,.back-top a):not(.tbtn):not(#travel *):not(.pk-btn):hover{background:#13293C!important;color:#fff!important;transform:translateY(-3px);box-shadow:0 12px 22px -12px rgba(11,26,39,.55)!important}'
   +P+'main :is(.btn.ghost,.btn.nv,.back-top a):not(.tbtn):not(#travel *){background:#13293C!important;color:#fff!important}'
   +P+'main :is(.btn.ghost,.btn.nv,.back-top a):not(.tbtn):not(#travel *):hover{background:#32B4AF!important;color:#13293C!important}'
   +P+'main :is(.btn.small):not(.tbtn):not(#travel *):not(.pk-btn){font-size:15px!important;padding:12px 20px!important}'
   +P+'main :is(.btn,.sg-play,.back-top a):not(.tbtn):not(#travel *):focus-visible{outline:3px solid #F2B233!important;outline-offset:2px}'
   +'@media (prefers-reduced-motion:reduce){'+P+'main :is(.btn,.sg-play,.back-top a):hover{transform:none!important}}'
   /* Your journey step markers: rounded squares, like the French transport line badges */
   +P+'.xd-content .jx-sn{border-radius:16px!important}'
   +'@media (max-width:640px){'+P+'.xd-content .jx-sn{border-radius:12px!important}}'
   +P+'#explore .ft-extra .xd-good .xd-note.gtk-x{margin-top:-8px!important}'
   /* Getting there explorer: full page width, breaking out of the page column */
   +P+'#explore .xd.xd-mix{width:var(--fullw,100vw)!important;max-width:none!important;margin-left:calc(50% - var(--fullw,100vw) / 2)!important;margin-right:0!important;padding-left:clamp(12px,2.5vw,32px)!important;padding-right:clamp(12px,2.5vw,32px)!important;box-sizing:border-box!important}'
   +P+'#explore .xd-wrap{max-width:1600px!important;margin-left:auto!important;margin-right:auto!important;padding-left:0!important;padding-right:0!important}'
   +P+'.xd-flags .xd-flag{border-radius:10px 10px 0 0!important}'
   +P+'.cpk-grid .cpk-box{border-top:6px solid var(--cb)!important;background:color-mix(in srgb,var(--cb) 9%,#fff)!important}'
   +P+'.cpk-grid .cpk-box h4{color:var(--cbd)!important}'
   +P+'.cpk-grid .cpk-box .cpk-t>div{border-color:color-mix(in srgb,var(--cb) 35%,#fff)!important}'
   +P+'.cpk-grid .cpk-box .cpk-t b{color:#13293C!important}'
   +P+'.cpk-grid .cpk-box:nth-child(3n+1){--cb:#32B4AF;--cbd:#0E7C78}'
   +P+'.cpk-grid .cpk-box:nth-child(3n+2){--cb:#2BA84A;--cbd:#1E7A35}'
   +P+'.cpk-grid .cpk-box:nth-child(3n+3){--cb:#F2B233;--cbd:#9A6A00}'
   +P+'.ft-stat.rsg{display:flex!important;align-items:center;gap:14px;padding:14px 16px!important;background:var(--rs)!important;color:#fff!important;box-shadow:none!important;outline:2px solid #fff;outline-offset:-7px;border:0!important}'
   +P+'.ft-stat.rsg svg{display:none!important}'
   +P+'.ft-stat.rsg>div{display:flex;flex-direction:column;gap:4px;min-width:0}'
   +P+'.ft-stat.rsg small{color:#fff!important;opacity:.92;font:600 13px/1.1 Barlow,Arial,sans-serif!important;text-transform:none!important;letter-spacing:0!important}'
   +P+'.ft-stat.rsg b{display:flex!important;align-items:center;gap:8px;flex-wrap:wrap;color:var(--rn)!important;font:800 26px/1 Barlow,Arial,sans-serif!important;letter-spacing:0!important}'
   +P+'.ft-stat.rsg b .rs-t{display:inline-flex;align-items:center;gap:7px;padding:3px 8px;border-radius:4px;outline:2px solid currentColor;outline-offset:-5px;padding:6px 10px}'
   +P+'.ft-stat.rsg b .rs-m{background:#1F4FA0;color:#fff}'
   +P+'.ft-stat.rsg b .rs-a{background:#00703C;color:#FFD200;outline-color:#fff}'
   +P+'.ft-stat.rsg b .rs-b{background:#fff;color:#0B0D10;outline-color:#0B0D10}'
   +P+'.ft-stat.rsg b i{font-style:normal;font:800 15px/1 Barlow,Arial,sans-serif;color:#fff;background:#0B0D10;padding:4px 7px;outline:0}'
   +P+'.ft-stat.rsg b .rs-x{font:600 15px/1.2 Barlow,Arial,sans-serif;font-style:normal;color:var(--rl,#fff);opacity:.92}'
   +P+'.ft-stat.rsg.rsg-b{border:2px solid #0B0D10!important;outline-color:#0B0D10!important}'
   +P+'.ft-stat.rsg.rsg-b small,'+P+'.ft-stat.rsg.rsg-b .rs-ic{color:#0B0D10!important;border-color:#0B0D10!important}'
   +P+'.ft-stat.rsg .rs-ic{flex:none;width:44px;height:44px;display:grid;place-items:center;border:2px solid #fff;font:800 17px/1 Barlow,Arial,sans-serif;color:var(--rn)}'
   +'@media (max-width:640px){'+P+'.ft-stat.rsg b{font-size:26px!important}}';
  function lw(){
    [].forEach.call(document.querySelectorAll('.lwhb:not(.lwx)'),function(w){
      var list=w.querySelector('.lwhb-list'); if(!list) return;
      var note=w.querySelector('.lwhb-note');
      var bd=document.createElement('div');bd.className='lwhb-board';
      bd.innerHTML='<div class="lwhb-head"><span>Last departures home<small>Leave the showground in time for these</small></span><span class="lwhb-clock"></span></div>';
      list.parentNode.insertBefore(bd,list);bd.appendChild(list);if(note)bd.appendChild(note);
      var ck=bd.querySelector('.lwhb-clock');(function t(){var d=new Date();ck.textContent=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');setTimeout(t,15000);})();
      w.classList.add('lwx');
    });
  }
  function fw(){document.documentElement.style.setProperty('--fullw',document.documentElement.clientWidth+'px');}
  fw();window.addEventListener('resize',fw);
  /* Midlands Air Festival: more Good to know tips for each way in, from the festival's own website */
  var GTK={all:['Every way in uses the Ragley Hall main entrance, B49 5NJ.'],
    rail:['From the main entrance it is a 1.5 mile walk up a gentle hill to the main house.','There is no 247 bus on a Sunday, so plan another way in for that day.'],
    road:['Standard parking is free and included with your ticket.','The main car park is on grass, 250 m to 1 km from the event field.'],
    park:['Premium and disabled parking passes are chosen when you book your tickets.','If you use disabled parking, display your blue badge. That car park is directly opposite the main event field.'],
    bike:['Lock your bike to the fence line by the disabled parking area, then it is a short walk to the event field.'],
    foot:['It is a 1.5 mile walk from the main entrance up a gentle hill, then a gentle slope down.'],
    coach:['Coaches and motorhomes can park for the day, but must not stay overnight on the Ragley Hall estate.']};
  function gtk(){
    if((window.__flowHere||'')!=='/midlandsairfestival') return;
    var b=document.querySelector('#parkList button[aria-pressed="true"]'); if(!b) return;
    var id=b.dataset.id, k=/^rail|^bus/.test(id)?'rail':/^road/.test(id)?'road':/^park/.test(id)?'park':id==='bike'?'bike':id==='foot'?'foot':/coach/.test(id)?'coach':'';
    [].forEach.call(document.querySelectorAll('#explore .xd-good'),function(g){
      var n=g.querySelector('.xd-note:not(.gtk-x)'); if(!n||g.dataset.gtk===id) return;
      [].forEach.call(g.querySelectorAll('.gtk-x'),function(x){x.remove();});
      var have=n.textContent, after=n;
      GTK.all.concat(GTK[k]||[]).forEach(function(t){ if(have.indexOf(t.slice(0,30))>=0) return; var q=document.createElement('p');q.className='xd-note gtk-x';q.textContent=t;after.insertAdjacentElement('afterend',q);after=q; });
      g.dataset.gtk=id;
    });
  }
  var PIN='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6-6.2-6-11a6 6 0 0 1 12 0c0 4.8-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/></svg>';
  var WHEEL='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="4" r="1.8"/><path d="M12 7v6h5l2 6M7 11a6 6 0 1 0 8 7"/></svg>';
  function cpk(){
    [].forEach.call(document.querySelectorAll('.cpk-board:not(.cpx)'),function(bd){
      [].forEach.call(bd.querySelectorAll('.cpk-r'),function(r){
        var i=r.querySelector('i'), n=r.querySelector('.cpk-n'), v=r.querySelector('.cpk-v'); if(!i||!n||!v) return;
        var blue=/blue badge|disabled|accessible/i.test(n.textContent);
        i.innerHTML=blue?WHEEL:'P'; i.setAttribute('aria-hidden','true');
        var m=n.textContent.match(/^(.*?),\s*([A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2})\s*$/);
        if(m){n.textContent=m[1];var c=document.createElement('span');c.className='cpk-pc';c.innerHTML=PIN;c.appendChild(document.createTextNode(m[2]));n.appendChild(c);}
        var t=v.textContent.trim();
        if(/\d+\s*hours?\s*\u00a3/.test(t)){v.innerHTML='';t.split(/,\s*/).forEach(function(part){var mm=part.match(/^(.*?)(\u00a3[\d.]+)(.*)$/);var f=document.createElement('span');f.className='cpk-fee';if(mm){f.appendChild(document.createTextNode(mm[1].trim()+' '));var bb=document.createElement('b');bb.textContent=mm[2];f.appendChild(bb);if(mm[3].trim())f.appendChild(document.createTextNode(' '+mm[3].trim()));}else f.textContent=part;v.appendChild(f);});}
      });
      bd.classList.add('cpx');
    });
  }
  function run(){
    var did=0; lw(); gtk(); cpk();
    [].forEach.call(document.querySelectorAll('.ft-stat:not(.rsg)'),function(s){
      var b=s.querySelector('b'); if(!b) return; var t=b.textContent.trim();
      var RE=/\b(M\d+[A-Z]?|A\d+[A-Z]?\(M\)|A\d+[A-Z]?|B\d+)(?![A-Z0-9])((?:\s+J\d+[A-Z]?)(?:\s+to\s+J\d+[A-Z]?)?)?/g, m, parts=[], last=0, first=null;
      while((m=RE.exec(t))){ if(m.index>last) parts.push({txt:t.slice(last,m.index)}); var ty=/^M|\(M\)/.test(m[1])?'m':/^A/.test(m[1])?'a':'b'; if(!first) first=ty; parts.push({road:m[1],j:(m[2]||'').trim(),ty:ty}); last=RE.lastIndex; }
      if(!first) return;
      if(last<t.length) parts.push({txt:t.slice(last)});
      var COL={m:['#1F4FA0','#fff'],a:['#00703C','#FFD200'],b:['#FFFFFF','#0B0D10']};
      s.style.setProperty('--rs',COL[first][0]); s.style.setProperty('--rn',COL[first][1]); s.style.setProperty('--rl',first==='b'?'#0B0D10':'#fff');
      if(first==='b') s.classList.add('rsg-b');
      b.innerHTML='';
      parts.forEach(function(x){
        if(x.txt){var c=document.createElement('em');c.className='rs-x';c.textContent=x.txt.trim().replace(/^[,;]\s*/,'');if(c.textContent)b.appendChild(c);return;}
        var r=document.createElement('span');r.className='rs-t rs-'+x.ty;r.textContent=x.road;
        if(x.j){var i=document.createElement('i');i.textContent=x.j.replace(/\s+to\s+/,' to ');r.appendChild(i);}
        b.appendChild(r);
      });
      s.insertAdjacentHTML('afterbegin','<span class="rs-ic" aria-hidden="true">'+(first==='m'?'M':first==='a'?'A':'B')+'</span>');
      s.classList.add('rsg'); did++;
    });
    if(!document.getElementById('trs-css')){var st=document.createElement('style');st.id='trs-css';st.textContent=CSS;document.head.appendChild(st);}
    return did;
  }
  var n=0;(function w(){run();if(n++<30)setTimeout(w,300);})();
  document.addEventListener('click',function(){[80,400,1000,2000].forEach(function(t){setTimeout(run,t)});},true);
})();

/* The ten clean transport designs rolled out on the real pages (19 Dec 2026).
   White boards, light rows with a colour stripe, rounded tops, brand font. Facts are the pages' own. */
(function(){
  if(window.__clean10) return; window.__clean10=1;
  var P='html:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body ';
  var L='#DCE5EB', N='#13293C', G='#41586B', S='#F1F5F8';
  var CSS=''
  /* 1. Ways to get there: clean tabs with rounded tops */
   +P+'#explore .xd-flags{border-bottom:4px solid '+N+'!important;gap:6px!important;padding-top:6px}'
   +P+'#explore .xd-flags .xd-flag{background:'+S+'!important;color:'+N+'!important;border:1px solid '+L+'!important;border-bottom:0!important;border-top:5px solid var(--c)!important;border-radius:12px 12px 0 0!important;box-shadow:none!important}'
   +P+'#explore .xd-flags .xd-flag b{color:'+N+'!important}'
   +P+'#explore .xd-flags .xd-flag small{color:'+G+'!important}'
   +P+'#explore .xd-flags .xd-flag[aria-selected="true"]{background:#fff!important;box-shadow:0 -6px 16px -10px rgba(19,41,60,.25)!important}'
   +P+'#explore .xd-flags .xd-flag:hover{background:#fff!important}'
   +P+'#explore .xd-flags .xd-flag .xd-ring{border-color:var(--c)!important;color:var(--c)!important;background:#fff!important;box-shadow:none!important}'
   +P+'#explore .xd-flags .xd-flag[aria-selected="true"] .xd-ring{background:var(--c)!important;color:#fff!important;box-shadow:0 0 0 3px #fff,0 0 0 5px var(--c)!important}'
   +P+'#explore .xd-flags .xd-flag .xd-ring svg{stroke:currentColor!important;color:inherit!important}'
   /* phones: the same tab cards as desktop, in one row that scrolls sideways */
   +'@media (max-width:700px){'
     +P+'#explore .xd-flags{display:flex!important;flex-wrap:nowrap!important;overflow-x:auto!important;overflow-y:hidden;gap:6px!important;scroll-snap-type:x proximity;-webkit-overflow-scrolling:touch;scrollbar-width:none;grid-template-columns:none!important}'
     +P+'#explore .xd-flags::-webkit-scrollbar{display:none}'
     +P+'#explore .xd-flags .xd-flag{flex:0 0 124px!important;width:124px!important;min-width:124px!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:flex-start!important;text-align:center!important;gap:8px!important;padding:14px 8px 12px!important;scroll-snap-align:start;grid-template-columns:none!important}'
     +P+'#explore .xd-flags .xd-flag:after,'+P+'#explore .xd-flags .xd-flag:before{display:none!important}'
     +P+'#explore .xd-flags .xd-flag .xd-ring{width:48px!important;height:48px!important;margin:0!important}'
     +P+'#explore .xd-flags .xd-flag b{font-size:15px!important;line-height:1.2!important;margin:0!important}'
     +P+'#explore .xd-flags .xd-flag small{display:block!important;font-size:12.5px!important;margin:0!important;position:static!important}'
   +'}'
  /* 2. Arrival facts: clean cards */
   +P+'.gt-facts dl>div{background:#fff!important;border:1px solid '+L+'!important;border-top:5px solid var(--rc)!important;box-shadow:none!important}'
   +P+'.gt-facts dl>div dt{color:'+G+'!important}'
   +P+'.gt-facts dl>div dd{color:'+N+'!important}'
   +P+'.gt-facts dl>div .xd-ri{background:var(--rc)!important;color:#fff!important;border-radius:50%!important}'
   +P+'.gt-facts dl>div .xd-ri svg{stroke:#fff!important;color:#fff!important}'
   +P+'.gt-facts{background:transparent!important;box-shadow:none!important}'
   +P+'.rs-chip{display:inline-flex;align-items:center;gap:5px;font-weight:800;padding:2px 7px;border-radius:3px;outline:2px solid currentColor;outline-offset:-4px;margin:0 2px;padding:4px 8px}'
   +P+'.rs-chip.rs-m{background:#1F4FA0;color:#fff}'+P+'.rs-chip.rs-a{background:#00703C;color:#FFD200;outline-color:#fff}'+P+'.rs-chip.rs-b{background:#fff;color:#0B0D10;outline-color:#0B0D10;border:1px solid #0B0D10}'
   +P+'.rs-chip i{font-style:normal;background:#0B0D10;color:#fff;font-size:.8em;padding:1px 5px}'
  /* 4. Bus route box: clean */
  /* 5. Fares: clean rows with chips */
   +P+'.nss-tile{background:#fff!important;border:1px solid '+L+'!important;border-left:5px solid var(--c)!important;border-radius:4px;box-shadow:none!important}'
   +P+'.nss-tile i{border-radius:8px}'
   +P+'.nss-tile span b{display:inline-block;align-self:flex-start;margin-top:4px;background:'+S+';border:1px solid '+L+';border-radius:6px;padding:3px 9px;font-size:17px!important;line-height:1.2!important;color:'+N+'}'
  /* 6. Your journey: clean line */
   +P+'.trl-jr{background:#fff!important;color:'+N+'!important;border:1px solid '+L+';border-radius:12px 12px 0 0;margin-top:12px}'
   +P+'.trl-jr-h{background:#fff!important;color:'+G+'!important;border-bottom:4px solid #D2232A;border-radius:12px 12px 0 0}'
   +P+'.trl-jr-h b{color:'+N+'!important}'
   +P+'.trl-stop b{color:'+N+'!important}'
   +P+'.trl-stop small{display:inline-block!important;background:'+S+';border:1px solid '+L+';border-radius:6px;padding:3px 8px;color:'+N+'!important;font-weight:700}'
   +P+'.trl-mid{color:'+G+'!important}'
  /* 7. Key details: clean list with a rounded top, next train shown large */
   +P+'.trl-kd{background:#fff!important;border-top:5px solid #D2232A!important;border-radius:12px 12px 0 0;overflow:hidden;border-left:1px solid '+L+';border-right:1px solid '+L+';border-bottom:1px solid '+L+'}'
   +P+'.trl-kd h4{color:'+N+'!important}'
   +P+'.trl-kd div{border-top:1px solid '+L+'!important;color:'+G+'!important}'
   +P+'.trl-kd div b{color:'+N+'!important}'
   +P+'.trl-board{background:#fff!important;border:1px solid '+L+'!important;border-top:5px solid #D2232A!important;border-radius:12px 12px 0 0!important;box-shadow:none!important;padding:14px 16px 12px!important}'
   +P+'.trl-board b{color:'+N+'!important}'
   +P+'.trl-board b span{color:#D2232A!important}'
   +P+'.trl-board small{color:'+G+'!important;opacity:1!important}'
  /* 8. Gate times: a bar for how much of the day the gates are open */
   +P+'.cpk-gbar{display:block;height:7px;background:'+S+';border-radius:4px;margin-top:6px;position:relative;overflow:hidden;width:100%}'
   +P+'.cpk-gbar i{position:absolute;top:0;bottom:0;background:var(--cb,#32B4AF);border-radius:4px}'
   +P+'.cpk-t>div.gt-row{flex-wrap:wrap}'
  /* 10. Trains to every show (Public transport): the board as clean timetable rows */
   +P+'.fl-board.fbx{background:#fff!important;color:'+N+'!important;border:1px solid '+L+';border-top:5px solid #D74949!important;border-radius:12px 12px 0 0;box-shadow:none!important;padding:0 14px 14px}'
   +P+'.fl-board.fbx .fl-h{color:'+N+'!important}'
   +P+'.fl-board.fbx .fb-sub{color:'+G+'!important}'
   +P+'.fl-board.fbx .fb-top{background:#fff!important;border-bottom:1px solid '+L+'}'
   +P+'.fl-board.fbx .fb-clock{background:'+S+'!important;color:'+N+'!important;border:1px solid '+L+'!important;border-radius:6px}'
   +P+'.fl-board.fbx .fb-head{background:transparent!important;color:'+G+'!important;border:0!important}'
   +P+'.fl-board.fbx .fb-head span{color:'+G+'!important}'
   +P+'.fl-board.fbx a.fb-row{background:#fff!important;color:'+N+'!important;border:1px solid '+L+'!important;border-left:5px solid #D74949!important;border-radius:4px;margin-top:6px}'
   +P+'.fl-board.fbx a.fb-row b{color:'+N+'!important}'
   +P+'.fl-board.fbx a.fb-row .fb-when{color:'+N+'!important;background:'+S+'!important;border-radius:6px}'
   +P+'.fl-board.fbx a.fb-row .fb-via{color:'+G+'!important}'
   +P+'.fl-board.fbx a.fb-row .fb-go{background:#D74949!important;color:#fff!important;border-radius:8px}'
   +P+'.fl-board.fbx a.fb-row:hover{transform:translateX(3px);box-shadow:0 6px 16px rgba(19,41,60,.08)}'
   +P+'.fl-board.fbx .fb-foot{background:transparent!important;color:'+G+'!important}';
  /* 9. Driving or public transport: both sides as two clean cards */
  var TCS=':host{display:block}.bar{background:#fff!important;color:#13293C!important;border:1px solid #DCE5EB!important;border-top:5px solid #F2B233!important;border-radius:12px 12px 0 0!important}'
   +'.bar h3{color:#13293C!important}.bar p,.bar span{color:#41586B!important}.bar em{background:#13293C!important;color:#fff!important;border-radius:8px!important}.bar svg{color:#F2B233!important;stroke:#F2B233!important}'
   +'.in{background:#fff!important;border:1px solid #DCE5EB;border-top:0}'
   +'@media(min-width:760px){.tabs{display:none!important}.sides{display:grid!important;grid-template-columns:1fr 1fr;gap:10px}.side[hidden]{display:block!important}}'
   +'.side{background:#fff!important;border:1px solid #DCE5EB!important;border-top:5px solid var(--c)!important;border-radius:12px 12px 0 0!important;box-shadow:none!important}'
   +'.tab{border-radius:12px 12px 0 0!important}';
  var RE=/\b(M\d+[A-Z]?|A\d+[A-Z]?\(M\)|A\d+[A-Z]?|B\d+)(?![A-Z0-9])((?:\s+(?:junction\s+\d+|J\d+[A-Z]?))?)/g;
  function roadify(el){
    if(el.dataset.rd) return; el.dataset.rd=1;
    var t=el.textContent.replace(/\b(M\d+)J(\d+)\b/g,"$1 J$2"); RE.lastIndex=0; if(!RE.test(t)) return; RE.lastIndex=0;
    var frag=document.createDocumentFragment(), last=0, m;
    while((m=RE.exec(t))){ if(m.index>last) frag.appendChild(document.createTextNode(t.slice(last,m.index)));
      var ty=/^M|\(M\)/.test(m[1])?'m':/^A/.test(m[1])?'a':'b';
      var c=document.createElement('span');c.className='rs-chip rs-'+ty;c.textContent=m[1];
      if(m[2]&&m[2].trim()){var i=document.createElement('i');i.textContent=m[2].trim().replace(/^junction\s+/i,'J');c.appendChild(i);}
      frag.appendChild(c); last=RE.lastIndex; }
    if(last<t.length) frag.appendChild(document.createTextNode(t.slice(last)));
    el.textContent=''; el.appendChild(frag);
  }
  function mins(h){var a=h.split(':');return +a[0]*60+ +a[1];}
  /* the dark blocks in Getting there become clean white cards and rows, as on the examples page */
  function setI(e,o){for(var k in o)e.style.setProperty(k,o[k],'important');}
  function lumOf(c){var m=(c||'').match(/[\d.]+/g);if(!m)return 1;if(m.length>3&&+m[3]<.5)return 1;return (.299*m[0]+.587*m[1]+.114*m[2])/255;}
  function darkBg(e){var c=getComputedStyle(e);return lumOf(c.backgroundColor)<.45||/gradient|url\(/.test(c.backgroundImage);}
  function fixText(box){
    [].forEach.call(box.querySelectorAll('*'),function(e){
      if(e.closest('svg')||e.tagName==='IMG'||e.closest('.c10-tag,.op-chip'))return;
      if(window.__hubNavy&&e.closest(window.__hubNavy))return; /* the navy headings from transport-look.js */
      for(var a=e;a&&a!==box;a=a.parentElement){if(a!==e&&darkBg(a))return; if(a===e&&darkBg(e)&&e.getBoundingClientRect().width<120)return;}
      if(darkBg(e)&&e.getBoundingClientRect().width>=120)setI(e,{'background':'transparent','background-image':'none'});
      if(lumOf(getComputedStyle(e).color)>.72)setI(e,{'color':/^(P|SMALL|SPAN|EM|LI)$/.test(e.tagName)?G:N});
    });
    if(!(window.__hubNavy&&box.closest(window.__hubNavy))&&lumOf(getComputedStyle(box).color)>.72)setI(box,{'color':N});
  }
  function card(e,acc,side){if(e.dataset.c10){fixText(e);return;}e.dataset.c10=1;var o={'background':'#fff','background-image':'none','color':N,'border':'1px solid '+L,'border-radius':'12px 12px 0 0','box-shadow':'none'};o['border-'+(side||'top')]=(side==='bottom'?'4px':'5px')+' solid '+acc;setI(e,o);fixText(e);}
  function row(e,acc){if(e.dataset.c10){fixText(e);return;}e.dataset.c10=1;setI(e,{'background':'#fff','background-image':'none','color':N,'border':'1px solid '+L,'border-left':'5px solid '+acc,'border-radius':'4px','box-shadow':'none'});fixText(e);}
  /* mode tags, in the "Last way home" style: a coloured chip with a symbol and the way of travel */
  var MI={train:'<rect x="5" y="3" width="14" height="13" rx="3"/><path d="M5 10h14M8 20l2-4M16 20l-2-4"/>',
    bus:'<rect x="4" y="3" width="16" height="14" rx="2"/><path d="M4 10h16M7 17v3M17 17v3"/>',
    coach:'<rect x="3" y="5" width="18" height="11" rx="2"/><path d="M3 10h18M7 16v3M17 16v3M8 5v5M13 5v5"/>',
    car:'<path d="M5 16V11l2-4h10l2 4v5M3 16h18v3H3z"/>',
    pr:'<path d="M5 20V5h6a4 4 0 0 1 0 8H5"/><path d="M15 11h6M18 8v6"/>',
    park:'<path d="M8 20V5h5a4.5 4.5 0 0 1 0 9H8"/>',
    taxi:'<path d="M5 16V11l2-4h10l2 4v5M3 16h18v3H3zM10 4h4"/>',
    walk:'<circle cx="13" cy="4" r="1.8"/><path d="M11 8l-3 4 3 1 1 8M12 9l3 4h3M11 13l-3 8"/>',
    bike:'<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l4-7h6l2 7M10 9l3 7"/>',
    fuel:'<path d="M5 20V5a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v15M4 20h11M14 9h2l2 2v6a1.5 1.5 0 0 0 3 0V8l-3-3"/>'};
  var MODES=[['pr',/park (and|&) ride|park ?& ?ride|shuttle/i,'Park and Ride','#6950A1','#fff'],['train',/\btrains?\b|\brail|station|railcard/i,'Train','#D74949','#fff'],
    ['coach',/coach/i,'Coach','#A58BD6','#fff'],['bus',/\bbus(es)?\b/i,'Bus','#00A6E2','#fff'],['taxi',/taxi|drop.?off/i,'Taxi','#6950A1','#fff'],
    ['park',/parking|car park|blue badge|disabled/i,'Parking','#1F4FA0','#fff'],['fuel',/fuel|petrol|services/i,'Fuel','#F2B233','#13293C'],
    ['car',/\bcar\b|road|driv|closure|motorway/i,'Car','#00703C','#fff'],['bike',/bike|cycl/i,'Bike','#2BA84A','#fff'],['walk',/walk|on foot/i,'Walk','#32B4AF','#fff']];
  function modeOf(t){for(var i=0;i<MODES.length;i++)if(MODES[i][1].test(t))return MODES[i];return null;}
  function tagEl(m){var t=document.createElement('span');t.className='c10-tag';t.setAttribute('style','display:inline-flex;align-items:center;gap:6px;background:'+m[3]+';color:'+m[4]+';font:600 13.5px/1 Barlow,Arial,sans-serif;padding:4px 8px 4px 6px;border-radius:4px;white-space:nowrap;vertical-align:middle;margin-right:10px');
    t.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" style="width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round">'+MI[m[0]]+'</svg>';t.appendChild(document.createTextNode(m[2]));return t;}
  var PIN='<path d="M12 21s-6-6.2-6-11a6 6 0 0 1 12 0c0 4.8-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>';
  var CLOCK='<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', INFO='<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>', TICK='<path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z"/>';
  function bolder(T){
    [].forEach.call(T.querySelectorAll('.ft-stat:not(.rsg):not(.ftb)'),function(st){
      var sv=st.querySelector(':scope>svg'),sm=st.querySelector('small'),b=st.querySelector('b');if(!sv||!b)return;
      var bt=b.textContent.trim();if(/^(M\d|A\d|B\d)/.test(bt))return;
      var lab=(sm?sm.textContent:'')+' '+bt, m=modeOf(lab), icon,col;
      if(/stop|where|drop|pick.?up|postcode|address|entrance/i.test(sm?sm.textContent:'')){icon=PIN;col=m?m[3]:'#D74949';}
      else if(/time|every|how often|journey|leaves?|departs?|first|last/i.test(sm?sm.textContent:'')){icon=CLOCK;col=m?m[3]:'#13293C';}
      else if(/cost|fare|price|ticket|adult|child|group|£/i.test(lab)){icon=TICK;col='#F2B233';}
      else if(m){icon=MI[m[0]];col=m[3];}else{icon=INFO;col='#13293C';}
      var ic=document.createElement('span');ic.className='ft-ic';ic.setAttribute('aria-hidden','true');ic.innerHTML='<svg viewBox="0 0 24 24">'+icon+'</svg>';
      if(col==='#F2B233')ic.style.setProperty('color','#13293C');
      st.style.setProperty('--fc',col);sv.replaceWith(ic);st.classList.add('ftb');
    });
  }
  function tags(T){
    [].forEach.call(T.querySelectorAll('.xd-hstop:not([data-tag])'),function(h){
      var b=h.querySelector('b');if(!b)return;var id=h.dataset.id,grp='',src=id&&document.querySelector('#parkList button[data-id="'+id+'"]');
      for(var x=src&&src.previousElementSibling;x;x=x.previousElementSibling){if(x.tagName!=='BUTTON'){grp=x.textContent;break;}}
      var m=modeOf(b.textContent)||modeOf(grp);h.setAttribute('data-tag','1');if(m)b.insertBefore(tagEl(m),b.firstChild);
    });
    [].forEach.call(T.querySelectorAll('.trl-tag:not([data-tag])'),function(sp){
      var m=modeOf(sp.textContent)||MODES[1];sp.setAttribute('data-tag','1');var t=tagEl(m);t.lastChild.textContent=sp.textContent.trim();t.style.setProperty('margin-right','0');t.style.setProperty('font-size','14px');t.style.setProperty('padding','5px 10px 5px 8px');
      sp.replaceWith(t);
    });
    [].forEach.call(T.querySelectorAll('.xd-jt .xd-tt-tabs button'),function(bt){
      if(bt.getAttribute('aria-selected')==='false')setI(bt,{'background':'#D3DDE5','color':N,'border-color':'#BFCCD6'});
      else{bt.style.removeProperty('background');bt.style.removeProperty('color');bt.style.removeProperty('border-color');}
    });
    [].forEach.call(T.querySelectorAll('.jx-sx>span:first-child:not([data-tag])'),function(sp){
      var m=modeOf(sp.textContent.trim());sp.setAttribute('data-tag','1');if(!m)return;var t=tagEl(m);t.style.setProperty('margin-right','0');sp.textContent='';sp.appendChild(t);
    });
  }
  function sweep(){
    var T=document.querySelector('#travel'); if(!T) return;
    tags(T); bolder(T);
    /* train company branding: the company name shows as a chip in its own colours, in timetables, key details and facts (comments, 19 Dec 2026) */
    var TOP={'Greater Anglia':['#D70428','#fff'],'c2c':['#B7007C','#fff'],'LNER':['#CE0E2D','#fff'],'Avanti West Coast':['#004354','#fff'],'GWR':['#0A493E','#fff'],'Great Western Railway':['#0A493E','#fff'],'CrossCountry':['#660F21','#fff'],'TransPennine Express':['#1C4C9C','#fff'],'Northern':['#262262','#fff'],'East Midlands Railway':['#713563','#fff'],'Thameslink':['#E9438D','#fff'],'Great Northern':['#2A6EBB','#fff'],'Southern':['#5C9E2E','#fff'],'Southeastern':['#0B8FCF','#fff'],'South Western Railway':['#24398C','#fff'],'Chiltern Railways':['#0099C4','#fff'],'West Midlands Railway':['#E07709','#fff'],'Transport for Wales':['#C8102E','#fff'],'Merseyrail':['#FFD600','#13293C'],'ScotRail':['#1E467D','#fff'],'Elizabeth line':['#6950A1','#fff'],'Stansted Express':['#6B4C9A','#fff'],'London Northwestern Railway':['#00A651','#fff']};
    var TRE=new RegExp('(^|[^A-Za-z])('+Object.keys(TOP).sort(function(a,b){return b.length-a.length;}).join('|')+')(?![A-Za-z]| line| Ireland| Rail\\b)');
    [].forEach.call(T.querySelectorAll('.xd-tt-row span, .xd-tt-row b, .xd-tt-row small, .xd-tt-row div, .trl-kd b, .ft-stat b, .xd-kd b'),function(el){
      if(el.dataset.opb||el.children.length||el.closest('.op-chip,.c10-tag,.trl-num'))return; el.dataset.opb='1';
      var t=el.textContent,m=TRE.exec(t); if(!m)return; var name=m[2],c=TOP[name],i=m.index+m[1].length;
      var ch=document.createElement('span');ch.className='op-chip';ch.textContent=name;
      ch.setAttribute('style','display:inline-block;background:'+c[0]+'!important;color:'+c[1]+'!important;font-weight:700;padding:1px 7px;border-radius:4px;margin:0 1px;line-height:1.5;white-space:nowrap');
      el.textContent='';el.appendChild(document.createTextNode(t.slice(0,i)));el.appendChild(ch);el.appendChild(document.createTextNode(t.slice(i+name.length)));
      if(el.closest('.trl-kd .hl'))return;
    });
    /* Last way home: brand font on every page, and the Park and Ride and coach colours to match the tabs */
    [].forEach.call(T.querySelectorAll('h2,h3,h4'),function(h){if(/Condensed/i.test(getComputedStyle(h).fontFamily))h.style.setProperty('font-family','Barlow,sans-serif','important');});
    [].forEach.call(T.querySelectorAll('.lwhb [style*="--c"]'),function(e){var c=e.style.getPropertyValue('--c').trim().toUpperCase();
      if(c==='#2BA84A'){e.style.setProperty('--c','#6950A1');e.style.setProperty('--k','#6950A1');}else if(c==='#C2255C'){e.style.setProperty('--c','#A58BD6');e.style.setProperty('--k','#7B5FC0');}});
    /* bus topics: the symbol tiles take the bus company's brand colour (comment, 19 Dec 2026) */
    [].forEach.call(document.querySelectorAll('.ft-stats'),function(g){if(!window.__busOp)return;
      var pn=g.closest('#parkDetail,.xd-sec,.xd-panel')||g.parentNode,h=(pn.querySelector('h3')||{}).textContent||'',t=g.textContent;
      if(!(/bus|shuttle|park (and|&) ride|tram/i.test(h)||/run by/i.test(t)))return;
      var bo=window.__busOp(t+' '+h);if(!bo)return;
      var n2=parseInt(bo[2].slice(1),16),l2=(.299*(n2>>16)+.587*((n2>>8)&255)+.114*(n2&255))/255;
      [].forEach.call(g.querySelectorAll('.ft-stat'),function(st,i){st.style.setProperty('--fc',(i%2&&l2<.7)?bo[2]:bo[1],'important');});});
    [].forEach.call(T.querySelectorAll('.arrive-step:not(.arrive-photo)'),function(e){card(e,'#32B4AF');});
    [].forEach.call(T.querySelectorAll('.cpk-head'),function(e){card(e,'#1F4FA0','bottom');});
    [].forEach.call(T.querySelectorAll('.ft-band'),function(e){card(e,N);});
    [].forEach.call(T.querySelectorAll('.trl-hero'),function(e){var bt=e.closest('.trl-top.busl'),col=bt?(bt.getAttribute('data-c')||'#00A6E2'):'#D74949';card(e,col);var sp=e.querySelector('h3 span');if(sp)setI(sp,{'color':col});});
    /* bus route panels take the bus company colour in place of train red */
    [].forEach.call(T.querySelectorAll('.trl-top.busl'),function(bt){var col=bt.getAttribute('data-c')||'#00A6E2';
      [].forEach.call(bt.querySelectorAll('.trl-board,.trl-kd'),function(x){setI(x,{'border-top':'5px solid '+col});});
      [].forEach.call(bt.querySelectorAll('.trl-board b span:not(.trl-num)'),function(x){setI(x,{'color':col});});
      [].forEach.call(bt.querySelectorAll('.trl-tag,.c10-tag'),function(x){setI(x,{'background':col,'color':'#fff'});});
      [].forEach.call(bt.querySelectorAll('.trl-kd .hl b'),function(x){setI(x,{'background':col,'color':'#fff','padding':'4px 10px'});});});
    [].forEach.call(T.querySelectorAll('.nss-bar'),function(e){var sq=e.parentElement&&e.parentElement.querySelector('.nss-sq');var acc=sq?getComputedStyle(sq).backgroundColor:'#44AED6';card(e,acc,'bottom');setI(e,{'border-radius':'0 12px 0 0'});});
    [].forEach.call(T.querySelectorAll('.lwhb-sign'),function(e){card(e,'#D74949','bottom');});
    [].forEach.call(T.querySelectorAll('.xd-hstop'),function(e){row(e,getComputedStyle(e).getPropertyValue('--c')||'#D74949');});
    [].forEach.call(T.querySelectorAll('details>summary'),function(e){if(darkBg(e))row(e,'#00A6E2');});
    [].forEach.call(T.querySelectorAll('.jx-sx'),function(e){row(e,getComputedStyle(e).getPropertyValue('--sc')||N);var sp=e.querySelector(':scope>span');if(sp)setI(sp,{'background':S,'color':N,'filter':'none'});});
    [].forEach.call(T.querySelectorAll('.xd-tt-board'),function(bd){if(bd.dataset.c10)return;bd.dataset.c10=1;setI(bd,{'background':'transparent','box-shadow':'none','border':'0'});
      [].forEach.call(bd.querySelectorAll('.xd-tt-h'),function(h){setI(h,{'background':'transparent','border':'0'});[].forEach.call(h.querySelectorAll('span'),function(x){setI(x,{'color':G});});});
      [].forEach.call(bd.querySelectorAll('.xd-tt-row'),function(r){r.removeAttribute('data-c10');row(r,getComputedStyle(r).getPropertyValue('--c')||'#D74949');setI(r,{'margin':'6px 0 0','min-height':'0'});var t=r.querySelector(':scope>b, :scope>.jv-t>b');if(t){setI(t,{'background':S,'color':N,'box-shadow':'none','border-radius':'6px'});
        /* a word in the time column (Route, Saturday, Every 30 min) is set smaller so it fits (comment, 19 Dec 2026) */
        if(!/^\s*\d{1,2}:\d{2}\s*$/.test(t.textContent))setI(t,{'font-size':'16px','line-height':'1.25','white-space':'normal','overflow-wrap':'normal','word-break':'normal','hyphens':'none','padding':'10px 8px','text-align':'center','letter-spacing':'0'});}});
      [].forEach.call(bd.querySelectorAll('.xd-tt-note'),function(n){setI(n,{'background':S,'color':'#33444F','border-left':'4px solid #F2B233','border-radius':'4px','margin-top':'8px'});});
    });
  }
  function run(){
    if(!document.getElementById('c10-css')){var st=document.createElement('style');st.id='c10-css';st.textContent=CSS;document.head.appendChild(st);}
    [].forEach.call(document.querySelectorAll('.gt-facts dl>div'),function(d){var dt=d.querySelector('dt'),dd=d.querySelector('dd');if(dt&&dd&&/motorway|road|route|junction/i.test(dt.textContent))roadify(dd);});
    [].forEach.call(document.querySelectorAll('.cpk-t>div:not(.gt-row)'),function(r){var b=r.querySelector('b');if(!b)return;var m=b.textContent.match(/^(\d\d:\d\d)\s+to\s+(\d\d:\d\d)$/);if(!m)return;
      var a=mins(m[1]),z=mins(m[2]);if(z<=a)z=1440;var bar=document.createElement('span');bar.className='cpk-gbar';bar.setAttribute('aria-hidden','true');
      bar.innerHTML='<i style="left:'+(a/14.4).toFixed(1)+'%;right:'+(100-z/14.4).toFixed(1)+'%"></i>';r.appendChild(bar);r.classList.add('gt-row');});
    if((window.__flowHere||'')==='/airshow-public-transport'){var fb=document.querySelector('.fl-board:not(.fbx)');if(fb)fb.classList.add('fbx');}
    /* these two parts are coloured by very strong page rules, so set the clean look on the elements themselves */
    function sti(e,o){for(var k in o)e.style.setProperty(k,o[k],'important');}
    /* Parking and arrival guide: the big way in buttons are kept as "Transport tabs 2" on the design page, not on the show pages (comment, 19 Dec 2026) */
    [].forEach.call(document.querySelectorAll('#travel .gt-hero .btns'),function(b){sti(b,{'display':'none'});});
    /* Key places heading reads "Key places" on its own on every page (Ayr and Clacton added a place tag) */
    [].forEach.call(document.querySelectorAll('.xd-kp-h span+span'),function(x){sti(x,{'display':'none'});});
    /* Key places: the same colour and symbol for the same kind of place on every show page, with a faded fill on hover (comments, 19 Dec 2026) */
    var KPI={pin:'<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
      p:'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M10 17V7h3a3 3 0 0 1 0 6h-3"/>',
      train:'<rect x="5" y="3" width="14" height="13" rx="3"/><path d="M5 10h14M8 20l2-4M16 20l-2-4"/>',
      coach:'<rect x="2" y="5" width="20" height="12" rx="3"/><path d="M2 11h20M7 5v6M12 5v6M17 5v6M7 17v2M17 17v2"/>',
      bus:'<rect x="4" y="3" width="16" height="14" rx="3"/><path d="M4 11h16M7 17v3M17 17v3"/>',
      car:'<path d="M5 16l1.5-5A2 2 0 0 1 8.4 9.5h7.2a2 2 0 0 1 1.9 1.5L19 16v3H5z"/><path d="M8 16h.01M16 16h.01"/>',
      info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>',
      walk:'<circle cx="13" cy="4" r="2"/><path d="M10 21l2-6 3 3v3M9 11l3-3 3 3 3 1M12 8l-1 7"/>',
      access:'<circle cx="12" cy="4.5" r="2"/><path d="M12 7v6h5l2 6M12 10H8M9 13a5 5 0 1 0 6 6"/>'};
    var KPK=[[/park ?(and|&|&amp;) ?ride|shuttle/i,'#6950A1','p'],[/blue badge|accessib|disab/i,'#6950A1','access'],[/station|train|rail/i,'#D74949','train'],[/coach/i,'#A58BD6','coach'],[/\bbus|tram/i,'#00A6E2','bus'],
      [/car park|parking/i,'#1F4FA0','p'],[/motorway|road|junction|sat ?nav|driv/i,'#00703C','car'],[/walk|on foot/i,'#32B4AF','walk'],[/live|radio|update|travel news/i,'#F2B233','info'],[/./,'#32B4AF','pin']];
    function fade(c,a){var n=parseInt(c.slice(1),16);return 'rgba('+(n>>16)+','+((n>>8)&255)+','+(n&255)+','+a+')';}
    [].forEach.call(document.querySelectorAll('.gt-facts dl>div'),function(d){
      var dt=d.querySelector('dt'),k=KPK[KPK.length-1],lab=dt?dt.textContent:'';
      for(var i=0;i<KPK.length;i++)if(KPK[i][0].test(lab)){k=KPK[i];break;}
      d.style.setProperty('--rc',k[1],'important');
      if(d.dataset.kp!==k[2]){d.dataset.kp=k[2];var ri=d.querySelector('.xd-ri');if(ri)ri.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+KPI[k[2]]+'</svg>';}
      if(!d.dataset.kph){d.dataset.kph='1';
        d.addEventListener('mouseenter',function(){d.style.setProperty('background',fade(getComputedStyle(d).getPropertyValue('--rc').trim()||'#32B4AF',.13),'important');d.style.setProperty('transform','translateY(-2px)','important');});
        d.addEventListener('mouseleave',function(){d.style.setProperty('background','#fff','important');d.style.setProperty('transform','none','important');});}
      sti(d,{'border':'1px solid '+L,'border-top':'5px solid var(--rc)','box-shadow':'none','color':N,'transition':'background .2s ease,transform .2s ease','cursor':'default'});
      if(!d.matches(':hover'))sti(d,{'background':'#fff'});
      [].forEach.call(d.querySelectorAll('dt'),function(x){sti(x,{'color':G});});
      [].forEach.call(d.querySelectorAll('dd'),function(x){sti(x,{'color':N});});
      [].forEach.call(d.querySelectorAll('.xd-ri'),function(x){sti(x,{'background':'var(--rc)','color':'#fff','border-radius':'50%'});});
    });
    var TABC=[[/park (and|&) ride/i,'#6950A1'],[/train|rail/i,'#D74949'],[/coach/i,'#A58BD6'],[/by road|driving/i,'#00703C'],[/^\s*by bus/i,'#00A6E2'],[/parking|car park/i,'#1F4FA0']];
    [].forEach.call(document.querySelectorAll('#explore .xd-flags .xd-flag'),function(f){
      var t=(f.querySelector('b')||f).textContent,c=null;for(var i=0;i<TABC.length;i++)if(TABC[i][0].test(t)){c=TABC[i][1];break;}
      if(!c)return;
      if(!f.dataset.oc)f.dataset.oc=(f.style.getPropertyValue('--c')||getComputedStyle(f).getPropertyValue('--c')).trim();
      f.style.setProperty('--c',c,'important');
      if(f.getAttribute('aria-selected')==='true'&&f.dataset.oc&&f.dataset.oc.toLowerCase()!==c.toLowerCase()){
        var oc=f.dataset.oc.toLowerCase(),body=document.querySelector('#explore');
        [].forEach.call(body.querySelectorAll('[style*="--c"]'),function(e){if(e.classList.contains('xd-flag'))return;var v=e.style.getPropertyValue('--c').trim().toLowerCase();if(v===oc)e.style.setProperty('--c',c);});
        [].forEach.call(body.querySelectorAll('.xd-hstop[data-c10]'),function(e){if(e.offsetParent)e.style.setProperty('border-left','5px solid '+c,'important');});
        var n=parseInt(c.slice(1),16),rgb=(n>>16)+','+((n>>8)&255)+','+(n&255);
        [].forEach.call(body.querySelectorAll('.xd-line-h'),function(e){if(e.offsetParent)e.style.setProperty('background-image','linear-gradient(90deg,rgba('+rgb+',.24) 0%,rgba('+rgb+',.12) 45%,#fff 100%)','important');});
      }
    });
    [].forEach.call(document.querySelectorAll('#explore .xd-flags .xd-flag'),function(f){
      var on=f.getAttribute('aria-selected')==='true';
      sti(f,{'background':on?'#fff':S,'color':N,'border':'1px solid '+L,'border-bottom':'0','border-top':'5px solid var(--c)','border-radius':'12px 12px 0 0','height':'auto','overflow':'visible','box-shadow':on?'0 -6px 16px -10px rgba(19,41,60,.3)':'none'});
      [].forEach.call(f.querySelectorAll('b'),function(x){sti(x,{'color':N});});
      [].forEach.call(f.querySelectorAll('small'),function(x){sti(x,{'color':G});});
    });
    sweep();
    [].forEach.call(document.querySelectorAll('.cdo-row:not([data-rc])'),function(r){var i=r.querySelector('.cdo-track i');var c=i&&i.style.getPropertyValue('--c');if(c){r.style.setProperty('--rc',c.trim());r.setAttribute('data-rc','1');}});
    [].forEach.call(document.querySelectorAll('.nz-abph img'),function(im){im.style.setProperty('height','auto','important');im.style.setProperty('aspect-ratio',(im.naturalWidth&&im.naturalHeight)?(im.naturalWidth+' / '+im.naturalHeight):'auto','important');im.style.setProperty('object-fit','cover','important');im.style.setProperty('flex','0 0 auto','important');var pa=im.parentElement;if(pa)pa.style.setProperty('align-self','start','important');});
    [].forEach.call(document.querySelectorAll('.nz-abph .nz-stat'),function(st){if(getComputedStyle(st).display==='flex'){st.style.setProperty('right','0','important');st.style.setProperty('width','auto','important');}});
    [].forEach.call(document.querySelectorAll('ukag-travel-choice'),function(h){var r=h.shadowRoot;if(r&&!r.getElementById('c10tc')){var s=document.createElement('style');s.id='c10tc';s.textContent=TCS;r.appendChild(s);}});
  }
  /* phones: the transport section stays fully open, with no tap-to-open rows or "Read more" buttons */
  function keepOpen(){
    [].forEach.call(document.querySelectorAll('#travel'),function(t){
      t.setAttribute('data-keep-long','1');
      [].forEach.call(t.querySelectorAll('.ml-subrow'),function(row){var b=row.nextElementSibling;if(b&&b.hasAttribute('data-mlhid')){b.removeAttribute('data-mlhid');b.style.removeProperty('display');}row.remove();});
      [].forEach.call(t.querySelectorAll('.ml-more'),function(m){if(m.getAttribute('aria-expanded')!=='true')m.click();m.remove();});
      [].forEach.call(t.querySelectorAll('[data-mlsub]'),function(x){x.setAttribute('data-keep-long','1');});
    });
  }
  keepOpen();document.addEventListener('DOMContentLoaded',keepOpen);window.addEventListener('load',function(){keepOpen();setTimeout(keepOpen,600);setTimeout(keepOpen,1800);});
  var n=0;(function w(){run();keepOpen();if(n++<30)setTimeout(w,300);})();
  document.addEventListener('click',function(){[80,400,1000].forEach(function(t){setTimeout(run,t)});},true);
})();

/* Travel advice in the "Travel notice" style of the Public transport page, on every travel page,
   and the Public transport "Plan your train" box in the same layout as the bus box (comments, 19 Dec 2026). */
(function(){
  if(window.__tnote) return; window.__tnote=1;
  var P='html:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body ';
  var css=P+'.tnote{display:block!important;background:#fff!important;border:0!important;border-radius:0!important;box-shadow:0 2px 4px rgba(19,41,60,.06),0 12px 24px -16px rgba(19,41,60,.25)!important;padding:0!important;margin:14px 0!important;overflow:hidden!important;color:#33444F!important;max-width:none!important}'
   +P+'.tnote:before,'+P+'.tnote:after{display:none!important;content:none!important}'
   +P+'.tnote .tn-h{display:flex!important;align-items:center;gap:12px;background:#13293C!important;color:#fff!important;font:700 15px/1.2 Barlow,Arial,sans-serif!important;padding:9px 16px!important;border-bottom:3px solid #F2B233!important;text-transform:none!important;letter-spacing:0!important}'
   +P+'.tnote .tn-i{width:26px;height:26px;border-radius:50%;background:#F2B233!important;color:#13293C!important;display:inline-grid!important;place-items:center;font-weight:800;font-size:15px;flex:none}'
   +P+'.tnote .tn-b{display:block!important;padding:12px 16px 14px!important;font:400 15.5px/1.55 Barlow,Arial,sans-serif!important;color:#33444F!important;background:#fff!important}'
   +P+'.tnote .tn-b b,'+P+'.tnote .tn-b strong{color:#13293C!important}'
   +P+'.notice.gt-status.tn-wrap{background:transparent!important;border:0!important;padding:0!important}'
   /* Plan your train box in the clean transport look: white card, train red top edge, light rows (comments, 19 Dec 2026) */
   +P+'.px-plan .px-plan-top,'+P+'.px-plan .px-plan-tabs,'+P+'.px-plan .px-plan-pane{display:none!important}'
   +P+'.px-plan.pxb{background:#fff!important;color:#13293C!important;border:1px solid #DCE5EB!important;border-top:5px solid #D74949!important;border-radius:12px 12px 0 0!important;box-shadow:none!important;padding:0 0 16px!important;overflow:hidden!important;max-width:640px}'
   +P+'.px-plan.pxb .tlk-sign{background:#fff!important;border-bottom:1px solid #DCE5EB!important;padding:14px 16px 12px!important;margin:0!important}'
   +P+'.px-plan.pxb .tlk-sign h4{color:#13293C!important;font:800 22px/1.15 Barlow,Arial,sans-serif!important;padding:0!important;text-transform:none!important}'
   +P+'.px-plan.pxb .tlk-sign svg circle{stroke:#D74949!important}'
   +P+'.px-plan.pxb .tlk-tag{background:#D74949!important;color:#fff!important;border-radius:4px!important;font-weight:700!important}'
   +P+'.px-plan.pxb .pxb-p{margin:12px 16px!important;color:#41586B!important;font:500 15.5px/23px Barlow,Arial,sans-serif!important}'
   +P+'.px-plan.pxb .px-plan-body{padding:0 16px!important;background:transparent!important;height:auto!important;min-height:0!important;display:block!important;position:static!important;margin:0 0 12px!important}'
   +P+'.px-plan.pxb .px-plan-facts{display:flex!important;flex-wrap:wrap;gap:8px;margin:0!important;background:transparent!important;height:auto!important;min-height:0!important;align-items:stretch!important;overflow:visible!important}'
   +P+'.px-plan.pxb .px-plan-facts *{opacity:1!important;transform:none!important;visibility:visible!important}'
   +P+'.px-plan.pxb .px-plan-facts>div{flex:1 1 140px;background:#F1F5F8!important;border:1px solid #DCE5EB!important;border-left:5px solid #D74949!important;border-radius:4px!important;outline:0!important;box-shadow:none!important;position:static!important;padding:8px 12px!important;color:#13293C!important;margin:0!important}'
   +P+'.px-plan.pxb .px-plan-facts span{display:block;color:#41586B!important;font-size:13px!important}'
   +P+'.px-plan.pxb .px-plan-facts b{color:#13293C!important;font-size:16px!important}'
   +P+'.px-plan.pxb .px-plan-note{margin:10px 16px 0!important;padding:0!important;color:#41586B!important;font-size:13.5px!important;line-height:1.45!important;background:transparent!important}'
   +P+'.px-plan.pxb a.tr-btn{display:none!important}'
   +P+'.px-plan.pxb a.pxb-btn{display:flex!important;align-items:center;gap:12px;margin:30px 16px 0!important;padding:12px 14px 12px 12px!important;background:#fff!important;border:1px solid #DCE5EB!important;border-left:5px solid #D74949!important;border-radius:4px!important;color:#13293C!important;text-decoration:none!important;position:relative!important;transition:transform .25s ease,box-shadow .25s ease}'
   +P+'.px-plan.pxb a.pxb-btn:hover{transform:translateX(3px);box-shadow:0 6px 16px rgba(19,41,60,.1)}'
   +P+'.px-plan.pxb a.pxb-btn .pxb-n{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:#D74949!important;color:#fff!important;flex:none}'
   +P+'.px-plan.pxb a.pxb-btn .pxb-n svg{width:22px;height:22px}'
   +P+'.px-plan.pxb a.pxb-btn .pxb-t{flex:1;display:flex;flex-direction:column;color:#13293C!important;font:700 17px/1.2 Barlow,Arial,sans-serif}'
   +P+'.px-plan.pxb a.pxb-btn .pxb-t small{color:#41586B!important;font-weight:500;font-size:13.5px;margin-top:2px}'
   +P+'.px-plan.pxb a.pxb-btn i{display:grid;place-items:center;width:38px;height:38px;border-radius:8px;background:#D74949!important;color:#fff!important;font-style:normal;font-weight:800;flex:none}';
  /* Public transport page: the bus boxes in the same clean look as the train box (comment, 19 Dec 2026) */
  var Q=P+'.br-box.pxbus';
  css+=Q+'{background:#fff!important;color:#13293C!important;border:1px solid #DCE5EB!important;border-top:5px solid var(--op-bg,#00A6E2)!important;border-radius:12px 12px 0 0!important;box-shadow:none!important;padding:0 0 16px!important;overflow:hidden!important;max-width:640px}'
   +Q+' .tlk-sign{background:#fff!important;border-bottom:1px solid #DCE5EB!important;padding:14px 16px 12px!important;margin:0!important}'
   +Q+' .tlk-sign h4,'+Q+' h4.br-h{color:#13293C!important;font:800 22px/1.15 Barlow,Arial,sans-serif!important;text-transform:none!important}'
   +Q+' .tlk-sign svg rect:first-child{fill:var(--op-bg,#00A6E2)!important}'
   +Q+' .tlk-tag{background:var(--op-bg,#00A6E2)!important;color:#fff!important;border-radius:4px!important;font-weight:700!important}'
   +Q+' p.br-p{margin:12px 16px!important;color:#41586B!important;font:500 15.5px/23px Barlow,Arial,sans-serif!important}'
   +Q+' .br-list{display:flex!important;flex-direction:column;gap:8px!important;margin:0 16px!important;background:transparent!important;border:0!important;padding:0!important}'
   +Q+' a.br-btn{display:flex!important;align-items:center;gap:12px;background:#fff!important;color:#13293C!important;border:1px solid #DCE5EB!important;border-left:5px solid var(--b1,var(--op-bg,#00A6E2))!important;border-radius:4px!important;padding:10px 14px 10px 10px!important;transform:none;filter:none!important;transition:transform .25s ease,box-shadow .25s ease}'
   +Q+' a.br-btn:hover{transform:translateX(3px)!important;box-shadow:0 6px 16px rgba(19,41,60,.1)!important}'
   +Q+' a.br-btn .br-num{min-width:52px;height:40px;display:grid!important;place-items:center;background:var(--b1,var(--op-bg,#00A6E2))!important;color:#fff!important;border-radius:6px!important;font:800 20px/1 Barlow,Arial,sans-serif!important;text-shadow:none!important;border:0!important;padding:0 8px!important}'
   +Q+' a.br-btn .br-txt{flex:1;display:flex!important;flex-direction:column;color:#13293C!important;font:700 17px/1.2 Barlow,Arial,sans-serif!important;border:0!important;padding:0!important}'
   +Q+' a.br-btn .br-txt small{color:#41586B!important;font-weight:500!important;font-size:13.5px!important;opacity:1!important;margin-top:2px}'
   +Q+' a.br-btn i{display:grid!important;place-items:center;width:38px;height:38px;border-radius:8px!important;background:var(--b1,var(--op-bg,#00A6E2))!important;color:#fff!important;font-style:normal;margin:0!important;padding:0!important;border:0!important;flex:none}';
  var st=document.createElement('style');st.id='tnote-css';st.textContent=css;(document.head||document.documentElement).appendChild(st);
  var RAILI='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="3" width="14" height="13" rx="3"/><path d="M5 10h14M8 20l2-4M16 20l-2-4"/></svg>';
  function card(el,title,bodyHTML){
    var p=el.tagName==='P';var tg=p?'span':'div';
    el.innerHTML='<'+tg+' class="tn-h"><span class="tn-i" aria-hidden="true">!</span>'+title+'</'+tg+'><'+tg+' class="tn-b">'+bodyHTML+'</'+tg+'>';
    el.classList.add('tnote');el.dataset.tn='1';
  }
  function run(){
    if((window.__flowHere||'')==='/airshow-public-transport')[].forEach.call(document.querySelectorAll('.br-box:not(.pxbus)'),function(b){b.classList.add('pxbus');});
    /* travel notice style: not wanted (user, 19 Dec 2026) */

    [].forEach.call(document.querySelectorAll('.px-plan:not(.pxb)'),function(b){
      var a=b.querySelector('a.tr-btn'); if(!a) return; b.classList.add('pxb');
      var sign=b.querySelector('.tlk-sign'); var p=document.createElement('p'); p.className='pxb-p'; p.textContent='Pick your station, day and time to see every train, the changes on the way and the way home.';
      if(sign&&sign.nextSibling) sign.parentNode.insertBefore(p,sign.nextSibling);
      var go=document.createElement('a'); go.className='pxb-btn'; go.href=a.href; if(a.target) go.target=a.target;
      go.innerHTML='<span class="pxb-n">'+RAILI+'</span><span class="pxb-t">Open the train planner<small>Every train, platforms, changes and the way home</small></span><i aria-hidden="true">\u2192</i>';
      var note=b.querySelector('.px-plan-note'); if(note) b.insertBefore(go,note); else b.appendChild(go);});
  }
  var n=0;(function w(){run();if(n++<40)setTimeout(w,300);})();
  document.addEventListener('click',function(){[100,500,1200].forEach(function(t){setTimeout(run,t);});},true);
})();


/* Clean transport look, step 1 of the clean-up plan (19 Dec 2026): the show page train and bus boxes,
   the "Coming by train?" banner and the "Where next" board, all as white cards with a coloured top edge and light rows. */
(function(){
  if(window.__clean2) return; window.__clean2=1;
  var P='html:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body ',N='#13293C',G='#41586B',L='#DCE5EB',S='#F1F5F8';
  var Q=P+'.tr-box.tlkx.cl', F=P+'.fl-board';
  var css=Q+'{background:#fff!important;color:'+N+'!important;border:1px solid '+L+'!important;border-top:5px solid var(--op,#D74949)!important;border-radius:12px 12px 0 0!important;padding:0 0 14px!important;box-shadow:none!important}'
   +Q+' .tlk-sign{background:#fff!important;border-bottom:1px solid '+L+'!important;margin:0!important;padding:12px 14px 10px!important}'
   +Q+' h4{color:'+N+'!important}'
   +Q+' .tlk-sign svg circle{stroke:var(--op,#D74949)!important}'
   +Q+'>p{color:'+G+'!important;margin:12px 14px!important}'
   +Q+' a.tr-btn{background:#fff!important;border:1px solid '+L+'!important;border-radius:8px!important;margin:0 14px!important;animation:none!important;color:'+N+'!important;box-shadow:none!important}'
   +Q+' a.tr-btn:hover{box-shadow:0 6px 16px rgba(19,41,60,.1)!important;transform:translateY(-2px)!important}'
   +Q+' .tlk-head{color:'+G+'!important;border-bottom:1px solid '+L+'!important}'
   +Q+' .tlk-clock{background:'+S+'!important;color:'+N+'!important;border:1px solid '+L+'!important;border-radius:6px!important}'
   +Q+' .tlk-dest{color:'+N+'!important}'+Q+' .tlk-via{color:'+G+'!important}'
   +Q+' .tlk-stops{border-top:1px solid '+L+'!important}'+Q+' .tlk-stops li{color:'+G+'!important}'+Q+' .tlk-stops li b{color:'+N+'!important}'+Q+' .tlk-stops li:after{background:#fff!important}'
   +Q+' .tlk-go{background:#fff!important;border:1px solid '+L+'!important;border-left:5px solid var(--op,#D74949)!important;border-radius:4px!important;color:'+N+'!important;margin:6px 10px 10px!important;padding:12px 12px 12px 14px!important}'
   +Q+' .tlk-go span{color:'+N+'!important}'+Q+' .tlk-go small{color:'+G+'!important;opacity:1!important}'
   +Q+' .tlk-go:after{display:none!important}'
   +Q+' .tlk-go i{background:var(--op,#D74949)!important;color:var(--op-ink,#fff)!important;width:40px!important;height:40px!important;border-radius:8px!important}'
   +Q+' .tlk-tag{border-radius:4px!important}'
   /* Where next board */
   +F+'{background:#fff!important;color:'+N+'!important;border:1px solid '+L+'!important;border-top:5px solid var(--fb-acc,#32B4AF)!important;border-radius:12px 12px 0 0!important;box-shadow:none!important;padding-bottom:6px!important}'
   +F+' .fb-top{border-bottom:1px solid '+L+'!important}'+F+' .fl-h{color:'+N+'!important;font-weight:800!important}'+F+' .fb-sub{color:'+G+'!important}'
   +F+' .fb-clock{background:'+S+'!important;color:'+N+'!important;border:1px solid '+L+'!important;border-radius:6px!important;font-weight:700!important}'
   +F+' .fb-head{color:'+G+'!important;padding-left:34px!important}'
   +F+' .fb-row{background:#fff!important;color:'+N+'!important;border:1px solid '+L+'!important;border-left:5px solid var(--fb-acc,#32B4AF)!important;border-radius:4px!important;margin:6px 14px 0!important;min-height:52px!important;transition:transform .25s ease,box-shadow .25s ease}'
   +F+' .fb-row:hover{transform:translateX(3px);box-shadow:0 6px 16px rgba(19,41,60,.08)}'
   +F+' .fb-row.fb-next{border-left-color:#D74949!important;box-shadow:none!important}'
   +F+' .fb-when{color:'+G+'!important;font-weight:600!important;font-size:15px!important}'
   +F+' .fb-row b{color:'+N+'!important;font-weight:700!important;font-size:18px!important}'
   +F+' .fb-via{color:'+G+'!important}'
   +F+' .fb-go{border-radius:8px!important;background:var(--fb-acc,#32B4AF)!important}'
   +F+' .fb-row.fb-next .fb-go{background:#D74949!important}'
   +F+' .fb-foot{color:'+G+'!important;border-top:0!important}'
   /* Coming by train card */
   +P+'.ctr-card{display:flex;align-items:center;gap:14px;margin:28px 0 0;padding:14px 16px 14px 14px;background:#fff;border:1px solid '+L+';border-top:5px solid #D74949;border-radius:12px 12px 0 0;color:'+N+'!important;text-decoration:none!important;font-family:Barlow,Arial,sans-serif;transition:transform .25s ease,box-shadow .25s ease}'
   +P+'.ctr-card:hover{transform:translateY(-2px);box-shadow:0 10px 22px -14px rgba(19,41,60,.35)}'
   +P+'.ctr-card .ctr-i{flex:none;width:46px;height:46px;border-radius:50%;background:#D74949;color:#fff;display:grid;place-items:center}'
   +P+'.ctr-card .ctr-i svg{width:24px;height:24px}'
   +P+'.ctr-card .ctr-t{flex:1;display:flex;flex-direction:column}'
   +P+'.ctr-card .ctr-t b{font:800 21px/1.2 Barlow,Arial,sans-serif;color:'+N+'}'
   +P+'.ctr-card .ctr-t small{font:500 15px/1.4 Barlow,Arial,sans-serif;color:'+G+';margin-top:2px}'
   +P+'.ctr-card i{flex:none;width:40px;height:40px;border-radius:8px;background:#D74949;color:#fff;display:grid;place-items:center;font-style:normal;font-weight:800}';
  css+=Q+':before,'+Q+':after,'+P+'.br-box.pxbus:before,'+P+'.br-box.pxbus:after{display:none!important;content:none!important}'+Q+'{background-image:none!important;border-image:none!important;outline:0!important}';
  /* show page bus box: the sign band and arrows in the bus company colours */
  var B=P+'.br-box.pxbus.brand';
  css+=B+' .tlk-sign{background:var(--op-bg,#00A6E2)!important;border-bottom:4px solid var(--op,#F2B233)!important}'
   +B+' .tlk-sign h4,'+B+' h4.br-h{color:#fff!important}'
   +B+' .tlk-sign svg rect:first-child{fill:var(--op,#F2B233)!important}'
   +B+' .tlk-tag{background:var(--op,#F2B233)!important;color:var(--op-ink,#13293C)!important}'
   +B+'{border-top:0!important}'
   +B+' a.br-btn i{background:var(--b2,var(--op,#F2B233))!important;color:var(--b2i,#fff)!important}';
  /* Where next rows as transport buttons with the rounded French markers */
  css+=F+' .fb-ic{display:inline-grid;place-items:center;width:38px;height:38px;border-radius:12px;background:var(--ic,#13293C);color:#fff;margin-right:10px;flex:none;vertical-align:middle}'
   +F+' .fb-ic svg{width:21px;height:21px}'
   +F+' .fb-when{display:flex!important;align-items:center}'
   +F+' .fb-head,'+F+' .fb-row{grid-template-columns:150px minmax(0,1.2fr) minmax(0,1fr) 44px!important}'
   +F+' .fb-head{padding-left:20px!important}'
   +F+' .fb-row{border-left-color:var(--ic,#32B4AF)!important}'
   +F+' .fb-row .fb-go{background:var(--ic,#32B4AF)!important;border-radius:12px!important}'
   +'@media (max-width:640px){'+F+' .fb-row{grid-template-columns:minmax(0,1fr) 36px!important}}';
  var FI={pin:['#32B4AF','<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>'],
    plan:['#F2B233','<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM8.5 12l2 2 4-4M8.5 17h7"/>'],
    car:['#00703C','<path d="M5 16l1.5-5A2 2 0 0 1 8.4 9.5h7.2a2 2 0 0 1 1.9 1.5L19 16v3H5z"/><path d="M8 16h.01M16 16h.01"/>'],
    pt:['#6950A1','<rect x="4" y="3" width="16" height="14" rx="3"/><path d="M4 10h16M8 20l2-3M16 20l-2-3"/>'],
    bus:['#00A6E2','<rect x="4" y="3" width="16" height="14" rx="3"/><path d="M4 11h16M7 17v3M17 17v3"/>'],
    train:['#D74949','<rect x="5" y="3" width="14" height="13" rx="3"/><path d="M5 10h14M8 20l2-4M16 20l-2-4"/>'],
    coach:['#A58BD6','<rect x="2" y="5" width="20" height="12" rx="3"/><path d="M2 11h20M7 5v6M12 5v6M17 5v6"/>'],
    tent:['#2BA84A','<path d="M3 20L12 4l9 16zM12 20l-3-6h6z"/>']};
  function fbKind(t){t=t.toLowerCase();if(/public transport/.test(t))return 'pt';if(/bus route|bus/.test(t))return 'bus';if(/train/.test(t))return 'train';if(/coach/.test(t))return 'coach';if(/driv|road|parking/.test(t))return 'car';if(/camp|stay/.test(t))return 'tent';if(/pack|plan|day|guide to|first airshow|night|weather|security|food|home/.test(t)&&!/air ?show guide|festival|tattoo|show guide/.test(t))return 'plan';return 'pin';}
  function fbRows(){[].forEach.call(document.querySelectorAll('.fl-board .fb-row:not([data-ic])'),function(r){r.setAttribute('data-ic','1');
    var t=(r.querySelector('b')||r).textContent,k=FI[fbKind(t)],w=r.querySelector('.fb-when');if(!w)return;
    r.style.setProperty('--ic',k[0]);var ic=document.createElement('span');ic.className='fb-ic';ic.setAttribute('aria-hidden','true');
    ic.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+k[1]+'</svg>';w.insertBefore(ic,w.firstChild);});}
  var st=document.createElement('style');st.id='clean2-css';st.textContent=css;document.head.appendChild(st);
  var TR={'/duxfordairshows':'train-to-duxford','/shuttleworthairshows':'train-to-shuttleworth','/midlandsairfestival':'train-to-midlands','/cosfordairshow':'train-to-cosford','/southport-air-show':'train-to-southport','/headcorn-air-show':'train-to-headcorn','/walesairshow':'train-to-swansea','/blackpool-air-show':'train-to-blackpool','/eastbourneairshow':'train-to-eastbourne','/clactonairshow':'train-to-clacton','/little-gransden-air-and-car-show':'train-to-little-gransden','/international-ayr-show':'train-to-ayr'};
  var RAILI='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="3" width="14" height="13" rx="3"/><path d="M5 10h14M8 20l2-4M16 20l-2-4"/></svg>';
  function run(){
    fbRows();
    if(document.querySelector('#travel')){
      /* train box kept as it is (user, 19 Dec 2026) */
      [].forEach.call(document.querySelectorAll('.br-box:not(.pxbus)'),function(b){b.classList.add('pxbus','brand');});
      [].forEach.call(document.querySelectorAll('.br-box.brand a.br-btn:not([data-b2i])'),function(a){a.setAttribute('data-b2i','1');var c=(a.style.getPropertyValue('--b2')||'').trim(),m=c.match(/^#([0-9a-f]{6})$/i);if(!m)return;var n=parseInt(m[1],16),l=(.299*(n>>16)+.587*((n>>8)&255)+.114*(n&255))/255;a.style.setProperty('--b2i',l>.6?'#13293C':'#fff');});
      /* Coming by train banner kept as it is (user, 19 Dec 2026) */

    }
  }
  var n=0;(function w(){run();if(n++<40)setTimeout(w,300);})();
  document.addEventListener('click',function(){[100,500,1200].forEach(function(t){setTimeout(run,t);});},true);
})();


/* Public transport: Plan from your door is the main feature (20 Dec 2026): a town or postcode box at the top,
   tab 3 renamed with a Start here label, the page opens on that tab, and the clean look on the ways in board and bands. */
(function(){
  if(window.__flowHere!=='/airshow-public-transport') return;
  var st=document.createElement('style'); st.id='ptdoor-css'; st.textContent="\n/* plan from your door: hero feature */\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .door-hero{background:#fff;border:1px solid #DCE5EB;border-top:5px solid #D74949;border-radius:8px 8px 0 0;padding:16px 18px 18px;margin:0 0 16px;max-width:640px;color:#13293C;font-family:Barlow,Arial,sans-serif!important;text-transform:none!important;letter-spacing:0!important;}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .door-hero .dh-t{display:flex;gap:12px;align-items:flex-start;margin-bottom:12px}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .door-hero .dh-ic{flex:0 0 44px;height:44px;border-radius:6px;background:#D74949;display:flex;align-items:center;justify-content:center}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .door-hero .dh-ic svg{width:24px;height:24px;stroke:#fff;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .door-hero b.dh-h{display:block;font-family:Barlow,Arial,sans-serif!important;text-transform:none!important;letter-spacing:0!important;font-weight:800!important;font-size:24px!important;line-height:1.15;color:#13293C!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .door-hero small{display:block;font-family:Barlow,Arial,sans-serif!important;text-transform:none!important;letter-spacing:0!important;font-weight:500!important;font-size:15.5px!important;line-height:1.4;color:#41586B!important;margin-top:3px}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .door-hero form{display:flex;gap:8px;flex-wrap:wrap}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .door-hero input{flex:1 1 240px;min-width:0;font-family:Barlow,Arial,sans-serif!important;text-transform:none!important;letter-spacing:0!important;font-size:16.5px!important;font-weight:600!important;color:#13293C!important;background:#F4F7FA;border:1px solid #C9D3DD;border-left:4px solid #13293C;border-radius:4px;padding:12px 12px}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .door-hero input::placeholder{color:#6B7C89;font-weight:500}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .door-hero button{flex:0 0 auto;font-family:Barlow,Arial,sans-serif!important;text-transform:none!important;letter-spacing:0!important;font-weight:800!important;font-size:17px!important;color:#fff!important;background:#D74949;border:0;border-radius:6px;padding:12px 18px;cursor:pointer;display:inline-flex;align-items:center;gap:8px}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .door-hero button:hover,html:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .door-hero button:focus-visible{background:#13293C}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .door-hero .dh-pts{display:flex;flex-wrap:wrap;gap:6px 14px;margin:12px 0 0;padding:0;list-style:none}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .door-hero .dh-pts li{font-family:Barlow,Arial,sans-serif!important;text-transform:none!important;letter-spacing:0!important;font-size:14.5px!important;font-weight:600!important;color:#41586B!important;display:flex;align-items:center;gap:6px}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .door-hero .dh-pts li::before{content:\"\";width:8px;height:8px;border-radius:2px;background:var(--c,#D74949)}\n/* tab 3 highlighted */\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body #px-t2{position:relative}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body #px-t2 .dh-chip{position:absolute;top:-11px;right:10px;background:#D74949;color:#fff;font-family:Barlow,Arial,sans-serif!important;text-transform:none!important;letter-spacing:0!important;font-weight:800!important;font-size:12.5px!important;padding:2px 8px;border-radius:4px;line-height:1.4}\n/* plan from your door panel, clean */\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body #px-g2 .jp{border:1px solid #DCE5EB!important;border-top:5px solid #D74949!important;border-radius:8px 8px 0 0!important;box-shadow:none!important;overflow:hidden}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body #px-g2 .jq-jp-h{background:#fff!important;border-bottom:1px solid #DCE5EB!important;background-image:none!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body #px-g2 .jq-jp-h h2{font-family:Barlow,Arial,sans-serif!important;text-transform:none!important;letter-spacing:0!important;color:#13293C!important;font-weight:800!important;font-size:30px!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body #px-g2 .jq-jp-h p{font-family:Barlow,Arial,sans-serif!important;text-transform:none!important;letter-spacing:0!important;color:#41586B!important;font-weight:500!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body #px-g2 .jq-jp-h .jq-ic{background:#D74949!important;border-radius:6px!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body #px-g2 .jq-jp-h .jq-ic svg,html:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body #px-g2 .jq-jp-h .jq-ic svg *{stroke:#fff!important;color:#fff!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body #px-g2 .jq-go{background:#D74949!important;border-radius:6px!important;box-shadow:none!important;font-family:Barlow,Arial,sans-serif!important;text-transform:none!important;letter-spacing:0!important;font-weight:800!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body #px-g2 .jq-go:hover{background:#13293C!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body #px-g2 .jq-f-from .jq-inp{border-left:4px solid #D74949!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body #px-g2 .jq-lines>h3,html:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body #px-g2 .jq-lines h3:first-child{background:#fff!important;color:#13293C!important;border-top:1px solid #DCE5EB!important;border-left:5px solid #D74949!important;font-family:Barlow,Arial,sans-serif!important;text-transform:none!important;letter-spacing:0!important;font-weight:800!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body #px-g2.door-flash .jp{animation:dhflash 1.4s ease-out 1}\n@keyframes dhflash{0%{box-shadow:0 0 0 6px rgba(215,73,73,.35)}100%{box-shadow:0 0 0 0 rgba(215,73,73,0)}}\n\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .px-screen{background:#fff!important;border:1px solid #DCE5EB!important;border-top:5px solid #D74949!important;border-radius:8px 8px 0 0!important;box-shadow:none!important;background-image:none!important;padding:0 0 8px!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .px-screen::before,html:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .px-screen::after{display:none!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .px-s-top{background:#fff!important;border-bottom:1px solid #DCE5EB!important;padding:10px 16px!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .px-s-top,html:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .px-s-top *{font-family:Barlow,Arial,sans-serif!important;text-transform:none!important;letter-spacing:0!important;color:#13293C!important;font-weight:800!important;font-size:20px!important;text-shadow:none!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .px-s-head{font-family:Barlow,Arial,sans-serif!important;text-transform:none!important;letter-spacing:0!important;background:transparent!important;color:#41586B!important;font-weight:700!important;font-size:15px!important;padding:10px 16px 4px!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .px-row{background:#F4F7FA!important;border:0!important;border-left:4px solid var(--mc)!important;border-radius:4px!important;margin:0 12px 6px!important;width:calc(100% - 24px)!important;box-shadow:none!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .px-row:hover,html:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .px-row:focus-visible{background:color-mix(in srgb,var(--mc) 10%,#fff)!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .px-row span{font-family:Barlow,Arial,sans-serif!important;text-transform:none!important;letter-spacing:0!important;color:#13293C!important;text-shadow:none!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .px-row .no{background:var(--mc)!important;color:#fff!important;border-radius:6px!important;font-weight:800!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .px-row .ch{color:var(--mc)!important;font-weight:800!important;background:transparent!important;border:0!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .px-row .tx{font-weight:700!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .px-row .op{color:#41586B!important;font-weight:600!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .px-call{background:#fff!important;margin:0 12px 6px!important;border-left:4px solid #13293C!important;border-radius:4px!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .px-call,html:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .px-call *{font-family:Barlow,Arial,sans-serif!important;text-transform:none!important;letter-spacing:0!important;color:#41586B!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .px-call b{color:#13293C!important;margin-right:6px}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .sg:not(.sg-bus){background:#fff!important;border:1px solid #DCE5EB!important;border-top:5px solid var(--sgc)!important;border-radius:8px 8px 0 0!important;box-shadow:none!important;background-image:none!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .sg.sg-train{--sgc:#D74949} html:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .sg.sg-coach{--sgc:#C2255C} html:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .sg.sg-pr{--sgc:#2BA84A} html:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .sg.sg-air{--sgc:#6950A1}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .sg:not(.sg-bus)::before,html:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .sg:not(.sg-bus)::after{display:none!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .sg:not(.sg-bus) *{font-family:Barlow,Arial,sans-serif!important;text-transform:none!important;letter-spacing:0!important;color:#13293C!important;text-shadow:none!important;-webkit-text-fill-color:#13293C!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .sg:not(.sg-bus) small{color:#41586B!important;-webkit-text-fill-color:#41586B!important;font-weight:600!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .sg:not(.sg-bus) b{font-weight:800!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .sg:not(.sg-bus) .sg-ic,html:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .sg.sg-pr .pr-p{background:var(--sgc)!important;border-radius:6px!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border:0!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .sg:not(.sg-bus) .sg-ic svg *{stroke:#fff!important;color:#fff!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .sg:not(.sg-bus) .sg-dep{background:var(--sgc)!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border-radius:4px!important;padding:2px 8px!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .sg:not(.sg-bus) .sg-clock,html:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .sg:not(.sg-bus) .sg-clock *{font-weight:800!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .sg.sg-coach .tk-f span{background:#F4F7FA!important;border-left:4px solid var(--sgc)!important;border-radius:4px!important;border-top:0!important;border-right:0!important;border-bottom:0!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .sg.sg-pr .pr-arrow{color:#D74949!important;-webkit-text-fill-color:#D74949!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .sg:not(.sg-bus) .sg-clock{background:#F4F7FA!important;border:1px solid #DCE5EB!important;border-radius:4px!important;box-shadow:none!important;background-image:none!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .sg:not(.sg-bus) .sg-clock,html:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .sg:not(.sg-bus) .sg-clock *{color:#13293C!important;-webkit-text-fill-color:#13293C!important;text-shadow:none!important}\n"; document.head.appendChild(st);
(function(){
function q(s,r){return (r||document).querySelector(s)}
function sync(){var f=q('#fShow'),j=q('#jpS0');if(f&&j&&f.value&&j.value!==f.value&&[].some.call(j.options,function(o){return o.value===f.value})){j.value=f.value;j.dispatchEvent(new Event('change',{bubbles:true}));}}
function go(town){var t=q('#px-t2');if(t)t.click();sync();var i=q('#jpF0');if(i&&town){i.value=town;i.dispatchEvent(new Event('input',{bubbles:true}));}
 var g=q('#px-g2');setTimeout(function(){var jp=q('#px-g2 .jp')||g;if(jp){var y=jp.getBoundingClientRect().top+scrollY-(innerWidth<700?150:200);scrollTo({top:y,behavior:'smooth'});}if(g){g.classList.remove('door-flash');void g.offsetWidth;g.classList.add('door-flash');}
 if(i){if(town){var b=q('#px-g2 .jq-go');if(b)b.click();}else{try{i.focus({preventScroll:true})}catch(e){i.focus()}}}},120);}
function build(){
 if(q('.door-hero'))return;var ht=q('.htabs');if(!ht)return;
 var d=document.createElement('div');d.className='door-hero';d.id='door-hero';
 d.innerHTML='<div class="dh-t"><span class="dh-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg></span><div><b class="dh-h">Plan from your door</b><small>Type your town or postcode. I\u2019ll show you the trains, where to change and the last bit to the showground.</small></div></div>'+
 '<form class="dh-f" novalidate><label for="dhTown" class="sr-only" style="position:absolute;left:-9999px">Your town or postcode</label><input id="dhTown" type="search" autocomplete="postal-code" placeholder="Your town or postcode, for example Canvey Island"><button type="submit">Plan from my door <span aria-hidden="true">\u2192</span></button></form>'+
 '<ul class="dh-pts"><li style="--c:#D74949">Trains from every big station</li><li style="--c:#00A6E2">Where to change</li><li style="--c:#2BA84A">The last bit to the gate</li></ul>';
 ht.parentNode.insertBefore(d,ht);
 q('form',d).addEventListener('submit',function(e){e.preventDefault();go(q('#dhTown').value.trim());});
 var t=q('#px-t2');if(t&&!q('.dh-chip',t)){var c=document.createElement('span');c.className='dh-chip';c.textContent='Start here';t.appendChild(c);var lg=q('.lg',t);if(lg)lg.textContent='Plan from your door';}
 var f=q('#fShow');if(f)f.addEventListener('change',function(){setTimeout(sync,50)});sync();
 if(!location.hash&&!window.__doorFirst){window.__doorFirst=1;var t3=q('#px-t2');if(t3&&t3.getAttribute('aria-selected')!=='true'){var st=window.scrollTo;window.scrollTo=function(){};try{t3.click()}finally{window.scrollTo=st}}}
}
if(document.readyState!=='loading')build();else document.addEventListener('DOMContentLoaded',build);
addEventListener('load',build);setTimeout(build,800);
})();
})();
/* Getting there and Getting home guides: clean section bars, headings in sentence case (20 Dec 2026). */
(function(){
  var h=window.__flowHere; if(h!=='/first-airshow-getting-there'&&h!=='/getting-home-from-an-airshow') return;
  var st=document.createElement('style'); st.id='guidebars-css'; st.textContent="\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .sec>.bar{background:#fff!important;color:#13293C!important;border:1px solid #DCE5EB!important;border-left:5px solid #13293C!important;border-radius:6px!important;box-shadow:none!important;background-image:none!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .sec.open>.bar,html:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .sec>.bar[aria-expanded=true]{border-left-color:#D74949!important;border-radius:6px 6px 0 0!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .sec>.bar::before,html:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .sec>.bar::after{display:none!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .sec>.bar h2{font-family:Barlow,Arial,sans-serif!important;text-transform:none!important;letter-spacing:0!important;color:#13293C!important;font-weight:800!important;text-shadow:none!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .sec>.bar p{font-family:Barlow,Arial,sans-serif!important;text-transform:none!important;letter-spacing:0!important;color:#41586B!important;font-weight:500!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .sec>.bar .ico{background:#13293C!important;border-radius:6px!important;color:#fff!important;border:0!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .sec.open>.bar .ico,html:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .sec>.bar[aria-expanded=true] .ico{background:#D74949!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .sec>.bar .ico svg,html:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .sec>.bar .ico svg *{stroke:#fff!important;color:#fff!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .sec>.bar .tog,html:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .sec>.bar .tog span{font-family:Barlow,Arial,sans-serif!important;text-transform:none!important;letter-spacing:0!important;color:#13293C!important;font-weight:700!important;background:transparent!important;border:0!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .sec>.bar .tog i{background:#D74949!important;color:#fff!important;border-radius:6px!important;font-style:normal!important;border:0!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;width:32px!important;height:32px!important;min-width:32px!important;font-size:22px!important;font-weight:800!important;line-height:1!important;padding:0!important;font-family:Barlow,Arial,sans-serif!important}\nhtml:is(#tq0,html):is(#tq1,html):is(#tq2,html):is(#tq3,html) body .sec>.bar .tog{display:inline-flex!important;align-items:center!important;gap:8px!important;padding:0!important;box-shadow:none!important;width:auto!important;height:auto!important}\n"; document.head.appendChild(st);
(function(){function fix(){[].forEach.call(document.querySelectorAll('.sec>.bar h2'),function(h){var t=h.textContent;if(/[a-z]/.test(t)&&/\b[A-Z][a-z]+ [A-Z][a-z]/.test(t)){var s=t.toLowerCase();s=s.charAt(0).toUpperCase()+s.slice(1);s=s.replace(/\bpark and ride\b/g,'Park and Ride').replace(/\bi\b/g,'I');h.textContent=s;}});}fix();addEventListener('load',fix);})();
})();

/* the "Where next" block, the show pages' logo bar and the plain red and navy buttons (site-flow.js, 21 Dec 2026) */
(function(){
  if(window.__siteFlowTag) return; window.__siteFlowTag=1;
  var s=document.createElement('script'); s.src='https://jskedge1.github.io/airshow-pages/site-flow.js'; s.defer=true;
  (document.head||document.documentElement).appendChild(s);
})();
})(window.document);

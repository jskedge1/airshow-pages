var SITE='https://www.ukairshowguide.co.uk',TOP='_top';
var LINKS={transport:SITE+'/airshow-public-transport',hub:SITE+'/my-airshow-hub',forum:SITE+'/community-forum'};
/*SHOWDATA*/
function $(id){return document.getElementById(id)}
function all(s){return [].slice.call(document.querySelectorAll(s))}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function u(s){return SITE+s.url}
function pd(s){var p=s.split('-');return new Date(+p[0],p[1]-1,+p[2])}
function byK(k){return SHOWS.filter(function(s){return s.k===k})[0]}
function nice(s){var d=pd(s.date);return DAY[d.getDay()]+' '+d.getDate()+' '+MON[d.getMonth()]+' '+d.getFullYear()}
var STILL=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
SHOWS.forEach(function(s){var d=DATES[s.k];s.date=d?d[0]:'';s.st=d?d[1]:'t';s.note=d&&d[2]?d[2]:''});
SHOWS.sort(function(a,b){return (a.date||'9').localeCompare(b.date||'9')});

/* one icon set: guide style by default */
var IC={
ticket:'<path d="M2.5 6h19v4a2 2 0 0 0 0 4v4h-19v-4a2 2 0 0 0 0-4z"/><path d="M14.5 6v2.5m0 2.3v2.4m0 2.3V18"/>',
train:'<path d="M5 3h14v14H5zM5 11h14M8 13v2m8-2v2M8 17l-3 4.5M16 17l3 4.5M7 19.5h10"/>',
bus:'<path d="M3 4h18v14H3zM3 12h18M12 4v8M6 15h2m8 0h2M6 18v3m12-3v3"/>',
coach:'<path d="M2 5h17l3 7v6H2zM2 12h20M7.500 5v7M13 5v7"/><circle cx="7" cy="18" r="2.500"/><circle cx="17" cy="18" r="2.500"/>',
car:'<path d="M2.500 12 5.500 5.500h13l3 6.500v6h-19zM2.500 12h19M5.500 15H8m8 0h2.500M5.500 18v2.500m13-2.500v2.500"/>',
food:'<path d="M5 9h14l-1.700 12.500H6.700zM3.500 5.500h17V9h-17zM13 5.500l1.500-4.300H18"/>',
camera:'<path d="M2.500 7h4.800L9 4h6l1.700 3h4.800v13h-19z"/><circle cx="12" cy="13" r="4"/>',
plane:'<path d="M12 1.500 14 7v3.500l7.500 5V18L14 16v3l2.500 2v1.500L12 21.300 7.500 22.500V21l2.500-2v-3l-7.500 2v-2.500l7.500-5V7z"/>',
tent:'<path d="M12 4 2 20h20zM12 10.500 7 20h10zM12 4l-1.700-2.500M12 4l1.700-2.500"/>',
pin:'<path d="M12 22c5-6 7.500-9 7.500-12.500a7.500 7.500 0 0 0-15 0C4.500 13 7 16 12 22z"/><circle cx="12" cy="9.500" r="2.700"/>',
sun:'<circle cx="8.500" cy="8.500" r="3.500"/><path d="M8.500 1v1.800M1 8.500h1.800M3.200 3.200l1.300 1.300m9.300-1.300-1.300 1.300"/><path d="M8 21a4 4 0 0 1-.3-8 5.200 5.200 0 0 1 9.900 1 3.500 3.500 0 0 1 .2 7z" style="fill:var(--navy)"/>',
money:'<circle cx="12" cy="12" r="9.500"/><path d="M15.300 8.700A2.900 2.900 0 0 0 10 10.300V16.500M8.300 12.700h5M8.300 16.500h7.500"/>',
clock:'<circle cx="12" cy="12" r="9.500"/><path d="M12 6v6l4 3"/>',
radar:'<circle cx="12" cy="12" r="9.500"/><circle cx="12" cy="12" r="4.500"/><path d="m12 12 6.700-6.700"/>',
tick:'<path d="m3 12.500 6 6L21 6"/>',
mega:'<path d="M3 9.500v5h4.500L18 20V4L7.500 9.500zM7.500 14.500V21H11v-4.700M21 9.500v5"/>',
chat:'<path d="M3 4h18v12.500H12L7 21v-4.500H3zM7.500 8.500h9M7.500 12h6"/>'};
function icon(k){return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">'+IC[k]+'</svg>'}
all('[data-ic]').forEach(function(e){e.outerHTML=icon(e.getAttribute('data-ic'))});

/* links open on the main site, not inside the embed */
all('[data-link]').forEach(function(a){var k=a.getAttribute('data-link'),s=byK(k);a.href=s?u(s):LINKS[k];a.target=TOP});
all('[data-href]').forEach(function(a){a.href=SITE+a.getAttribute('data-href');a.target=TOP});

/* first screen photos */
(function(){var sl=all('.slide'),i=0,t;
  function go(n){sl[i].classList.remove('on');i=(n+sl.length)%sl.length;sl[i].classList.add('on')}
  function play(){clearInterval(t);if(!STILL)t=setInterval(function(){go(i+1)},6500)}
  $('prev').onclick=function(){go(i-1);play()};$('next').onclick=function(){go(i+1);play()};play();
})();

/* countdown to any show */
(function(){var now=new Date(),sel=$('cdShow'),end,up=SHOWS.filter(function(s){return s.date&&pd(s.date)>now});
  if(!up.length)return;
  sel.innerHTML=up.map(function(s){return '<option value="'+s.k+'">'+esc(s.name)+'</option>'}).join('');
  function p2(n){return ('0'+n).slice(-2)}
  function tick(){var t=Math.max(0,Math.floor((end-new Date())/1000));$('cdd').textContent=Math.floor(t/86400);$('cdh').textContent=p2(Math.floor(t%86400/3600));$('cdm').textContent=p2(Math.floor(t%3600/60));$('cds').textContent=p2(t%60)}
  function pick(k){var s=byK(k);end=pd(s.date);end.setHours(9);
    $('nextWhen').textContent=nice(s)+', '+s.place+(s.note?'. '+s.note:'')+(s.st==='e'?' (expected)':'')+'.';
    $('nextGo').href=u(s);$('nextGo').target=TOP;tick()}
  sel.onchange=function(){pick(sel.value)};pick(up[0].k);setInterval(tick,1000);
})();

/* departures board */
(function(){var FREE={eastbourne:1,clacton:1,blackpool:1,ayr:1,wales:1};
  var CODE={duxford:'DUX',duxford2:'DUX',shuttleworth:'OWD',midlands:'RAG',cosford:'COS',headcorn:'HDC',riat:'RIAT',eastbourne:'EBN',clacton:'CLT',gransden:'LGR',ayr:'AYR',wales:'SWA',blackpool:'BPL',southport:'SPT'};
  var F=[['all','All shows'],['free','Free to watch'],['family','Great for families'],['military','Modern military'],['vintage','Historic aircraft']],f=$('calF'),reg=$('calR'),cur='all';
  f.innerHTML=F.map(function(x){return '<button type="button" data-f="'+x[0]+'" aria-pressed="'+(x[0]==='all')+'">'+x[1]+'</button>'}).join('');
  reg.innerHTML=REGIONS.map(function(r){return '<option value="'+r[0]+'">'+(r[0]==='all'?'All regions':esc(r[1]))+'</option>'}).join('');
  function ok(s){var r=reg.value;if(r!=='all'&&s.r!==r)return false;if(cur==='free')return !!FREE[s.k];if(cur==='family')return s.type==='family'||s.type==='seaside';return cur==='all'||s.type===cur}
  function draw(){var list=SHOWS.filter(function(s){return s.k!=='southport'&&ok(s)});
    $('cal').innerHTML='<div class="dep nv"><div class="top">'+icon('plane')+'<b>Departures</b><span>2027 season</span></div>'+(list.length?'<ol>'+list.map(function(s){var d=s.date?pd(s.date):null,nw=s.note==='New venue';
      return '<li><a href="'+u(s)+'" target="'+TOP+'"><span class="dd">'+(d?(DAY[d.getDay()]+' '+('0'+d.getDate()).slice(-2)+' '+MON[d.getMonth()]).toUpperCase():'TBC')+'</span><span class="dc">'+(CODE[s.k]||'')+'</span><span class="dn"><b>'+esc(s.name)+(s.note&&!nw?' <i>'+esc(s.note)+'</i>':'')+'</b><small>'+esc(s.place)+'</small></span>'+(FREE[s.k]?'<span class="tag">Free to watch</span>':nw?'<span class="tag n">New venue</span>':'<span class="e0"></span>')+'<span class="ds '+s.st+'">'+ST[s.st]+'</span><span class="dg">Open guide</span></a></li>'}).join('')+'</ol>':'<p class="none">No departures match. Try another filter or region.</p>')+'</div>'}
  f.onclick=function(e){var b=e.target.closest('button');if(!b)return;cur=b.getAttribute('data-f');all('#calF button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});draw()};
  reg.onchange=draw;draw();
})();

/* news strip */
(function(){var s=all('#ticker span'),i=0;if(STILL)return;
  setInterval(function(){var a=s[i];a.classList.remove('on');a.classList.add('out');i=(i+1)%s.length;s[i].classList.remove('out');void s[i].offsetWidth;s[i].classList.add('on');setTimeout(function(){a.classList.remove('out')},650)},4500)})();

/* featured shows, counted from the list above */
(function(){var n=SHOWS.filter(function(s,i,a){return a.findIndex(function(t){return t.url===s.url})===i}).length,el=$('nShows');el.textContent=n;
  if(STILL||!('IntersectionObserver' in window))return;
  var io=new IntersectionObserver(function(es){if(!es[0].isIntersecting)return;io.disconnect();var i=0,t=setInterval(function(){el.textContent=++i;if(i>=n)clearInterval(t)},70)},{threshold:.5});io.observe(el)})();

/* days to RIAT */
(function(){var now=new Date(),d=Math.round((Date.UTC(2027,6,16)-Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()))/864e5);if(d>=1){$('bgrDays').textContent=d;$('bgrCount').hidden=false}})();

/* the runway message types out behind the Typhoon */
(function(){var rw=document.querySelector('.runway'),m=$('rwMsg'),txt='Plan your 2027 Air Show Season today';
  function fin(){m.innerHTML='Plan your <b>2027</b> Air Show Season today'}
  if(STILL||!('IntersectionObserver' in window)){fin();return}
  var io=new IntersectionObserver(function(es){if(!es[0].isIntersecting)return;io.disconnect();rw.classList.add('in');var i=0;setTimeout(function(){var t=setInterval(function(){m.textContent=txt.slice(0,++i);if(i>=txt.length){clearInterval(t);setTimeout(fin,600)}},95)},1300)},{threshold:.6});io.observe(rw)})();

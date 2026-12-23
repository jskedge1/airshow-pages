/* More for the volunteer admin (23 Dec 2026): profiles with every upload, show cover, numbers and ready written notes.
   Used by team-admin.html and the Volunteers tab of admin/hq.html, loaded just before team-admin.js. It asks the site for nothing extra: it reads the same
   answers team-admin.js gets, and changes things only through the forms and buttons that are already on the page. */
(function(){
  var T=window.TEAM,API=window.TEAMAPI,esc=T.esc,D=null,who='',q='',kind='all',dates=null;
  var BASE=(document.currentScript&&document.currentScript.src||'').replace(/[^\/]*$/,'');
  var $=function(id){return document.getElementById(id);};
  var call=API.call;
  API.call=function(a,p){var r=call.call(API,a,p);r.then(function(d){if(d&&d.vols&&Array.isArray(d.work)){D=d;draw();}},function(){});return r;};
  // the live feed: checks for new sign ups and work every minute, and when I come back to the page. It waits while I am part way through something
  var again=null,on=API.on,busy=false,last=Date.now();
  API.on=function(f){again=f;return on.call(API,f);};
  document.addEventListener('input',function(e){if(e.target.closest('#queue,#reqForm,#noteForm'))busy=true;});
  document.addEventListener('click',function(e){if(e.target.closest('#queue [data-a]:not([data-a=opench]),#reqForm [type=submit],#noteForm [type=submit],#tabbar [role=tab]'))busy=false;});
  function feed(gap){if(again&&D&&!busy&&!document.hidden&&!document.querySelector('.hidebox.on')&&!/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||'')&&Date.now()-last>gap){last=Date.now();again('refresh');}}
  setInterval(function(){feed(55000);},10000);document.addEventListener('visibilitychange',function(){feed(15000);});
  function plural(n,one,many){return n+' '+(n===1?one:many||one+'s');}
  function day(d){if(!d)return '';var x=new Date(d);return isNaN(x)?'':x.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});}
  function web(u){u=String(u||'').trim();if(!u)return '';if(!/^https?:\/\//i.test(u))u='https://'+u;return /^https?:\/\/[^\s"'<>`]+$/i.test(u)?u:'';}
  function pic(u){u=String(u||'');return /^(https:\/\/static\.wixstatic\.com\/|https:\/\/jskedge1\.github\.io\/)[\w\-.~\/%#=?&:,+]*$/.test(u)?u:'';}
  function people(){return Object.keys(D.vols).map(function(k){return D.vols[k];}).sort(function(a,b){return String(a.name).localeCompare(String(b.name));});}
  function workOf(id){return D.work.filter(function(w){return w.v===id;});}
  var WAIT=['sent','checking','removal'],STATUS={active:'Active',paused:'Paused',waiting:'Asked to join'};

  /* ---------- profiles and uploads ---------- */
  function drawPeople(){
    var el=$('mPeople');if(!el)return;var l=people();if(!l.length){el.innerHTML='<p class="ch-n mute">Nobody has joined yet.</p>';$('mOne').innerHTML='';return;}
    if(!D.vols[who])who=l[0].id;
    var shown=l.filter(function(v){return !q||(v.name+' '+(v.roles||[]).join(' ')+' '+(v.shows||[]).join(' ')).toLowerCase().indexOf(q)>-1;});
    el.innerHTML='<ul>'+(shown.map(function(v){var n=workOf(v.id).length;return '<li><button type="button" class="ch-r" data-who="'+esc(v.id)+'" aria-current="'+(v.id===who)+'"><b>'+esc(v.name)+'</b><time>'+STATUS[v.status]+'</time><span>'+(n?plural(n,'upload'):'Nothing sent yet')+'</span></button></li>';}).join('')||'<li class="ch-n mute">Nobody matches that.</li>')+'</ul>';
    drawOne();
  }
  function drawOne(){
    var v=D.vols[who],el=$('mOne');if(!v)return;
    var w=workOf(who),live=w.filter(function(x){return x.st==='live';}).length,wait=w.filter(function(x){return WAIT.indexOf(x.st)>-1;}).length,link=web(v.link);
    var list=w.filter(function(x){return kind==='all'||x.k===kind;}).sort(function(a,b){return String(b.at||'').localeCompare(String(a.at||''));}),kinds=Object.keys(T.KIND).filter(function(k){return w.some(function(x){return x.k===k;});});
    el.innerHTML='<header><button type="button" class="link ch-back" data-back>All volunteers</button><h4 tabindex="-1">'+esc(v.name)+'</h4><p>'+STATUS[v.status]+', since '+esc(day(v.joined))+'</p></header>'+
      '<div class="ch-ms m-one"><dl><div><dt>Uploads</dt><dd>'+w.length+'</dd></div><div><dt>Live on the guide</dt><dd>'+live+'</dd></div><div><dt>Waiting for me</dt><dd>'+wait+'</dd></div></dl>'+
      '<p><b>Does:</b> '+esc((v.roles||[]).join(', ')||'No roles ticked')+'</p><p><b>Shows:</b> '+esc((v.shows||[]).join(', ')||'None ticked')+'</p>'+(link?'<p><b>Link:</b> <a href="'+esc(link)+'" target="_blank" rel="noopener">'+esc(v.link)+'</a></p>':'')+(v.bio?'<p>'+esc(v.bio)+'</p>':'')+(v.status==='waiting'&&v.applied?'<p><b>Their message:</b> '+esc(v.applied)+'</p>':'')+
      '<div class="acts">'+(v.status==='waiting'?'':'<button type="button" class="go" data-note="'+esc(who)+'">Write them a note</button>')+(v.email?'<a class="ab" href="mailto:'+esc(encodeURIComponent(v.email))+'" target="_top">Email '+esc(v.first)+'</a>':'')+(wait?'<button type="button" data-tabgo="queue">See what is waiting</button>':'')+'</div>'+
      '<h5>Everything they have uploaded</h5>'+(kinds.length>1?'<div class="filt">'+['all'].concat(kinds).map(function(k){return '<button type="button" data-kind="'+k+'" aria-pressed="'+(k===kind)+'">'+(k==='all'?'All':T.KIND[k])+'</button>';}).join('')+'</div>':'')+
      (list.length?'<ul class="line-list">'+list.map(function(x){var st=T.ST[x.st]||[x.st],im=pic((x.imgs||[])[0]);return '<li class="'+(im?'has':'')+'">'+(im?'<img src="'+esc(im)+'" alt="" loading="lazy">':'')+'<div><b>'+esc(x.title)+'</b><small>'+esc([T.KIND[x.k],x.show,x.n>1?x.n+' files':'',x.at?'sent '+day(x.at):''].filter(Boolean).join(', '))+'</small>'+(x.st==='live'&&x.page?'<small>On '+esc(x.page)+'</small>':'')+'</div><span class="pill" style="--pc:'+(x.st==='live'?'#0E7C78':WAIT.indexOf(x.st)>-1||x.st==='change'?'#B23434':'#4F6373')+'">'+esc(st[0])+'</span></li>';}).join('')+'</ul>':'<p class="empty">Nothing here yet.</p>')+'</div>';
  }

  /* ---------- show cover: who goes to what, against the dates on the calendar page ---------- */
  var FIND={'Royal International Air Tattoo':/Air Tattoo/i,'The RAF Air Show':/RAF Air Show/i,'IWM Duxford Air Shows':/Duxford/i,'Shuttleworth Air Shows':/Shuttleworth/i,'Eastbourne Airshow':/Eastbourne/i,'Clacton Air Show':/Clacton/i,'Wales National Airshow':/Wales/i,'Midlands Air Festival':/Midlands/i,'Blackpool Air Show':/Blackpool/i,'Southport Air Show':/Southport/i};
  function nextDate(show){
    if(!dates)return null;var now=new Date(),re=FIND[show]||new RegExp(show.replace(/^(International|The|Little) /,'').split(' ')[0].replace(/[^\w]/g,''),'i');
    return dates.filter(function(x){return x.end>=now&&re.test(x.name);}).sort(function(a,b){return a.start-b.start;})[0]||null;
  }
  function drawCover(){
    var el=$('mCover');if(!el)return;var on=people().filter(function(v){return v.status==='active';}),extra=[];
    on.forEach(function(v){(v.shows||[]).forEach(function(s){if(T.SHOWS.indexOf(s)<0&&extra.indexOf(s)<0)extra.push(s);});});
    var rows=T.SHOWS.concat(extra).map(function(s){return {s:s,n:nextDate(s),v:on.filter(function(v){return (v.shows||[]).indexOf(s)>-1;})};}).sort(function(a,b){return (a.n?+a.n.start:9e15)-(b.n?+b.n.start:9e15);});
    var none=rows.filter(function(r){return !r.v.length;}).length;
    $('mCoverLine').textContent=none?plural(none,'show has','shows have')+' nobody yet.':'Every show has somebody.';
    el.innerHTML='<ul class="line-list">'+rows.map(function(r){
      var photo=r.v.some(function(v){return /photo/i.test((v.roles||[]).join());}),d=r.n?Math.ceil((r.n.start-new Date())/864e5):0;
      return '<li><div><b>'+esc(r.s)+'</b><small>'+(r.n?'Next: '+esc(r.n.name)+', '+esc(day(r.n.start))+(d>0?', '+plural(d,'day')+' to go':''):dates?'No date on the calendar yet':'')+'</small><small>'+(r.v.length?r.v.map(function(v){return '<button type="button" class="link" data-who="'+esc(v.id)+'">'+esc(v.name)+'</button>';}).join(', ')+(photo?'':'. No photographer yet'):'<span class="m-none">Nobody yet</span>')+'</small></div><div class="acts"><button type="button" data-ask="'+esc(r.s)+'">Ask the team</button></div></li>';}).join('')+'</ul>';
  }
  fetch(BASE+'uk-airshow-calendar.html').then(function(r){if(!r.ok)throw 0;return r.text();}).then(function(t){
    var m=/var D=(\[\[[\s\S]*?\]\]);/.exec(t),y=/new Date\((20\d\d),4\+d\[0\],d\[1\]\)/.exec(t);if(!m||!y)throw 0;
    dates=JSON.parse(m[1]).map(function(d){return {start:new Date(+y[1],4+d[0],d[1]),end:new Date(+y[1],4+d[2],d[3],23,59),name:String(d[6])};});if(D)drawCover();
  }).catch(function(){});

  /* ---------- numbers ---------- */
  function bars(list){var max=Math.max.apply(null,[1].concat(list.map(function(b){return b[1];})));return list.length?'<div class="bars">'+list.map(function(b){return '<div class="bar"><span>'+esc(b[0])+'</span><i><s style="width:'+Math.round(b[1]/max*100)+'%"></s></i><b>'+b[1]+'</b></div>';}).join('')+'</div>':'<p class="empty">Nothing yet.</p>';}
  function tally(f){var o={};D.work.forEach(function(w){var k=f(w);if(k)o[k]=(o[k]||0)+1;});return Object.keys(o).map(function(k){return [k,o[k]];}).sort(function(a,b){return b[1]-a[1];}).slice(0,10);}
  function drawNumbers(){
    var el=$('mNumbers');if(!el)return;var w=D.work,live=w.filter(function(x){return x.st==='live';}).length,old=w.filter(function(x){return WAIT.indexOf(x.st)>-1&&x.at;}).sort(function(a,b){return String(a.at).localeCompare(String(b.at));})[0];
    el.innerHTML='<div class="tiles"><div class="tile"><b>'+w.length+'</b><span>Sent in all</span></div><div class="tile"><b>'+live+'</b><span>Live now</span></div><div class="tile"><b>'+people().filter(function(v){return v.status==='active';}).length+'</b><span>Active volunteers</span></div><div class="tile'+(old?' hot':'')+'"><b>'+(old?Math.max(0,Math.floor((Date.now()-new Date(old.at))/864e5)):0)+'</b><span>Days the oldest has waited</span></div></div>'+
      '<div class="cols even"><div class="box"><h3 class="h3">By volunteer</h3>'+bars(tally(function(x){return (D.vols[x.v]||{}).name;}))+'</div><div class="box"><h3 class="h3">By show</h3>'+bars(tally(function(x){return x.show;}))+'</div><div class="box"><h3 class="h3">By kind</h3>'+bars(tally(function(x){return T.KIND[x.k];}))+'</div><div class="box"><h3 class="h3">Where it has got to</h3>'+bars(tally(function(x){return (T.ST[x.st]||[])[0];}))+'</div></div>';
  }

  /* ---------- ready written notes ---------- */
  var NOTES=[['Welcome','Welcome to the team, and thank you for joining. Have a look at What I need right now on your overview. There is no rush and no pressure, so send me something when you are ready.'],
    ['Thank you','Thank you for what you sent me. It really helps people plan their day, and I am grateful for your time.'],
    ['Before a show','Are you going to a show soon? I would love photos of the gates, car parks and toilets, as they help first timers more than anything. Please follow the show\'s rules on the day.'],
    ['Quiet for a while','I have not heard from you in a while and just wanted to say hello. No pressure at all. If you would like a break, tell me and I will pause you.']];

  function later(id){setTimeout(function(){$(id).focus();$(id).scrollIntoView({block:'center'});},60);}
  function go(p){var b=document.querySelector('#tabbar [data-p='+p+']');if(b)b.click();}
  function draw(){drawPeople();drawCover();drawNumbers();}
  document.addEventListener('DOMContentLoaded',function(){
    $('mFind').addEventListener('input',function(){q=this.value.trim().toLowerCase();if(D)drawPeople();});
    $('mStart').innerHTML=NOTES.map(function(n,i){return '<button type="button" data-start="'+i+'">'+n[0]+'</button>';}).join('');
  });
  document.addEventListener('click',function(e){
    var t=e.target,b;
    if((b=t.closest('[data-who]'))){who=b.dataset.who;kind='all';if(!b.closest('#mPeople'))go('people');drawPeople();$('mBox').classList.add('open');var h=$('mOne').querySelector('h4');if(h)h.focus({preventScroll:true});$('mOne').querySelector('.m-one').scrollTop=0;return;}
    if(t.closest('#mBox [data-back]')){$('mBox').classList.remove('open');return;}
    if((b=t.closest('#mOne [data-kind]'))){kind=b.dataset.kind;drawOne();return;}
    if((b=t.closest('[data-tabgo]'))){go(b.dataset.tabgo);return;}
    if((b=t.closest('#mOne [data-note]'))){go('notes');$('nWho').value=b.dataset.note;$('nWho').dispatchEvent(new Event('change'));later('nText');return;}
    if((b=t.closest('[data-ask]'))){go('requests');$('rShow').value=b.dataset.ask;later('rT');return;}
    if((b=t.closest('[data-start]'))){var x=$('nText');if(x.value.trim()&&b.dataset.sure!=='1'){b.dataset.sure='1';var was=b.textContent;b.textContent='Tap again to replace';setTimeout(function(){b.dataset.sure='';b.textContent=was;},4000);return;}x.value=NOTES[+b.dataset.start][1];x.dispatchEvent(new Event('input'));x.focus();}
  });
})();

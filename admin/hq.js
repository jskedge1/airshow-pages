/* Site Admin HQ (15 Dec 2026). Jack's one admin home on the hidden, members only Wix page /site-admin.
   Inside ukairshowguide.co.uk every request goes by postMessage (source "ukag-hq") to the page code
   velo/page-code/site-admin.js, which checks the action against its list and calls the backend.
   Opened anywhere else (GitHub Pages, a Claude preview) it answers from the made up example data in hq-demo.js.
   The Volunteers tab is the Team Admin (team-admin.js with team-api.js, source "ukag-team"). This file only sets its count.
   Everything that comes from members is escaped with esc() before it goes on the page. */
(function(){
  'use strict';
  var SOURCE='ukag-hq';
  var host='';try{host=document.referrer+' '+(location.ancestorOrigins?[].join.call(location.ancestorOrigins,' '):'');}catch(e){}
  var LIVE=window.parent!==window&&/ukairshowguide|wixsite|wixstudio|editorx|wix\.com|filesusr/i.test(host);
  var SITE='https://www.ukairshowguide.co.uk';
  var DASH='https://manage.wix.com/dashboard/073f6961-6a1c-4313-a30e-a850cc8c3512';

  /* ---------- small helpers, kept testable (window.HQ) ---------- */
  var ESC={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','`':'&#96;'};
  function esc(s){return String(s==null?'':s).replace(/[&<>"'`]/g,function(c){return ESC[c];});}
  // only web addresses and the preview's own photo folder can be shown as pictures or links
  function safeUrl(u){u=String(u||'').trim();return /^https:\/\/[^\s"'<>`]+$/i.test(u)||/^\.\.\/[\w\-/.]+$/.test(u)?u:'';}
  function wixImage(u){var m=/^wix:image:\/\/v1\/([^/#]+)/.exec(String(u||''));return m?'https://static.wixstatic.com/media/'+m[1]:safeUrl(u);}
  function num(n){return n==null?'?':Number(n).toLocaleString('en-GB');}
  function date(d,withYear){if(!d)return '';var x=new Date(d);if(isNaN(x))return '';var o={day:'numeric',month:'short'};if(withYear||x.getFullYear()!==new Date().getFullYear())o.year='numeric';return x.toLocaleDateString('en-GB',o);}
  function ago(d){
    if(!d)return '';var s=(Date.now()-new Date(d).getTime())/1000;if(isNaN(s))return '';
    if(s<90)return 'just now';if(s<3600)return Math.round(s/60)+' minutes ago';if(s<5400)return 'an hour ago';
    if(s<86400)return Math.round(s/3600)+' hours ago';if(s<172800)return 'yesterday';if(s<604800)return Math.round(s/86400)+' days ago';
    return date(d);
  }
  function plural(n,one,many){return num(n)+' '+(n===1?one:(many||one+'s'));}
  window.HQ={esc:esc,safeUrl:safeUrl,wixImage:wixImage,ago:ago,LIVE:LIVE};

  var $=function(id){return document.getElementById(id);};
  if(!$('hqApp'))return;

  /* ---------- talking to the site ---------- */
  var waiting={},seq=0;
  window.addEventListener('message',function(e){
    if(e.source!==window.parent)return;
    var m=e.data;if(!m||m.source!==SOURCE)return;
    if(m.event==='refresh'){boot();return;}
    var p=waiting[m.id];if(!p)return;delete waiting[m.id];
    if(m.ok)p.resolve(m.data);else p.reject(new Error(m.error||'Something went wrong. Please try again.'));
  });
  function call(action,payload){
    if(!LIVE)return window.HQDEMO?window.HQDEMO.answer(action,payload||{}):Promise.reject(new Error('The example data did not load.'));
    return new Promise(function(resolve,reject){
      var id='h'+(++seq);waiting[id]={resolve:resolve,reject:reject};
      try{window.parent.postMessage({source:SOURCE,id:id,action:action,payload:payload||{}},'*');}catch(e){}
      setTimeout(function(){if(waiting[id]){delete waiting[id];reject(new Error('The site admin could not reach the site. Please refresh and try again.'));}},action==='login'?600000:45000);
    });
  }

  /* ---------- states ---------- */
  function toast(t){var x=$('toast');x.textContent=t;x.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(function(){x.classList.remove('on');},3800);}
  function loading(el,t){if(el)el.innerHTML='<p class="loading">'+esc(t||'Loading')+'</p>';}
  function empty(t){return '<p class="empty">'+esc(t)+'</p>';}
  var RETRY={};
  function oops(el,err,key){if(el)el.innerHTML='<div class="oops" role="alert">'+esc((err&&err.message)||err||'That did not load.')+(key?' <button type="button" data-retry="'+key+'">Try again</button>':'')+'</div>';}
  function pill(text,colour){return '<span class="pill" style="--pc:'+colour+'">'+esc(text)+'</span>';}
  function tiles(list,cls){return '<div class="tiles'+(cls?' '+cls:'')+'">'+list.map(function(t){return '<div class="tile'+(t[2]?' hot':'')+'"'+(t[3]?' style="--tc:'+t[3]+'"':'')+'><b>'+esc(typeof t[0]==='number'||t[0]==null?num(t[0]):t[0])+'</b><span>'+esc(t[1])+'</span></div>';}).join('')+'</div>';}
  function bars(list,total){
    var max=Math.max.apply(null,[1].concat(list.map(function(b){return b.count;})));
    return '<div class="bars">'+list.map(function(b){return '<div class="bar"><span>'+esc(b.name)+'</span><i><s style="width:'+Math.round(b.count/(total||max)*100)+'%"></s></i><b>'+num(b.count)+'</b></div>';}).join('')+'</div>';
  }
  function weeks(list){
    var max=Math.max.apply(null,[1].concat(list.map(function(w){return w.count;})));
    return '<div class="weeks" aria-label="Sign ups each week for the last eight weeks">'+list.map(function(w){return '<div><b>'+num(w.count)+'</b><s style="height:'+Math.round(w.count/max*80)+'px"></s>'+esc(date(w.start))+'</div>';}).join('')+'</div>';
  }
  function filt(el,on){[].forEach.call(el.querySelectorAll('button'),function(b){b.setAttribute('aria-pressed',b===on?'true':'false');});}
  // a button that needs a second tap, for things that can't be undone with one tap
  function sure(b,text){
    if(b.dataset.armed==='1')return true;
    b.dataset.armed='1';b.dataset.was=b.textContent;b.textContent=text||'Tap again to confirm';
    setTimeout(function(){if(b.dataset.armed==='1'){b.dataset.armed='';b.textContent=b.dataset.was;}},4000);
    return false;
  }
  // runs one action from a button, then reloads what it changed
  function act(b,action,payload,ok,after){
    if(b)b.disabled=true;
    return call(action,payload).then(function(r){
      if(ok)toast(typeof ok==='function'?ok(r):ok);
      return Promise.resolve(after&&after(r)).then(function(){loadHome(true);return r;});
    }).catch(function(e){toast((e&&e.message)||'That did not work. Please try again.');if(b){b.disabled=false;b.dataset.armed='';if(b.dataset.was)b.textContent=b.dataset.was;}});
  }

  var S={},loaded={},tab='home';

  /* ---------- boot, log in and tabs ---------- */
  function showLocked(msg,retry){
    $('hqBoot').hidden=true;$('hqApp').hidden=true;$('hqLocked').hidden=false;
    $('hqLockMsg').textContent=msg;$('hqLogin').dataset.retry=retry?'1':'';
    $('hqLogin').firstChild.nodeValue=retry?'Try again ':'Log in ';
  }
  function boot(){
    return call('home').then(openApp).catch(function(e){showLocked((e&&e.message)||'The site admin did not load.',true);});
  }
  function openApp(h){
    if(!h||!h.loggedIn)return showLocked('Log in with my admin account to open the site admin.');
    if(!h.admin)return showLocked('This account is not the site admin. Log out, then log in with my admin account.');
    $('hqBoot').hidden=true;$('hqLocked').hidden=true;$('hqApp').hidden=false;
    loaded={};S.home=h;renderHome();pick(tab,false,true);
  }
  $('hqLogin').addEventListener('click',function(){
    var b=this;if(b.dataset.retry){boot();return;}
    b.disabled=true;call('login').then(function(h){b.disabled=false;openApp(h);}).catch(function(e){b.disabled=false;toast(e.message);});
  });

  var tabs=[].slice.call(document.querySelectorAll('#hqTabs [role=tab]'));
  var LOADERS={home:loadHomeTab,members:loadMembers,messages:loadMessages,emails:loadEmails,forum:loadForum,team:function(){},traders:loadTraders,hub:loadHub,pages:loadBoard,board:loadBoard};
  function pick(t,scroll,force){
    if(!LOADERS[t])t='home';tab=t;
    tabs.forEach(function(b){var on=b.dataset.t===t;b.setAttribute('aria-selected',on?'true':'false');b.tabIndex=on?0:-1;$('t-'+b.dataset.t).hidden=!on;});
    try{sessionStorage.setItem('ukagHqTab',t);}catch(e){}
    if(force||!loaded[t]){loaded[t]=true;LOADERS[t]();}
    if(scroll){var bar=document.querySelector('.tabbar');window.scrollTo({top:bar.offsetTop,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});}
  }
  tabs.forEach(function(b,i){
    b.addEventListener('click',function(){pick(b.dataset.t,true);});
    b.addEventListener('keydown',function(e){var n=null;if(e.key==='ArrowRight')n=tabs[(i+1)%tabs.length];if(e.key==='ArrowLeft')n=tabs[(i-1+tabs.length)%tabs.length];if(n){e.preventDefault();pick(n.dataset.t);n.focus();}});
  });
  try{tab=sessionStorage.getItem('ukagHqTab')||'home';}catch(e){}
  var hashTab=(location.hash||'').slice(1);if(LOADERS[hashTab])tab=hashTab;

  if(LIVE)$('demoBar').hidden=true;
  $('resetDemo').addEventListener('click',function(){if(window.HQDEMO)window.HQDEMO.reset().then(function(){S={};boot();toast('Example data reset');});});

  /* ---------- home ---------- */
  var WANTS=[
    ['contactUnanswered','messages','Contact messages waiting','Not answered yet, from the last {d} days','var(--red)'],
    ['forumReports','forum','Forum reports','Reported threads, photos and replies','var(--red)'],
    ['emailsFailed','emails','Emails that did not go','Failed, or held back for me','var(--red)'],
    ['volunteerSignups','team','Volunteers asking to join','New sign ups for the team','var(--teal)'],
    ['volunteerWork','team','Volunteer work to check','Photos, reviews and tips sent in','var(--teal)'],
    ['traderApplications','traders','Trader applications','New traders waiting to go live','var(--navy)'],
    ['traderChanges','traders','Trader changes','Live traders who changed their listing','var(--navy)'],
    ['advertBookings','traders','Advert bookings','New bookings and artwork to check','var(--purple)'],
    ['groupsWaiting','forum','Forum group ideas','Suggested by members','var(--purple)'],
    ['uploadsWaiting','hub','Show Day programme photos','Held by the automatic check, or flagged','var(--sky)']
  ];
  function setDot(id,n){var d=$('d-'+id);if(!d)return;d.hidden=!n;d.textContent=n?num(n):'';}
  function renderHome(){
    var h=S.home,a=h.attention||{},s=h.signups||{},total=0;
    var list=WANTS.map(function(w){return {w:w,n:a[w[0]]};}).filter(function(x){return x.n;}).sort(function(x,y){return y.n-x.n;});
    list.forEach(function(x){total+=x.n;});
    var unknown=WANTS.filter(function(w){return a[w[0]]==null;}).map(function(w){return w[2].toLowerCase();});
    $('hqHello').textContent=(h.first?'Hello '+h.first+'. ':'')+(total?plural(total,'thing')+' '+(total===1?'needs':'need')+' me.':'Nothing needs me right now.');
    $('homeWant').innerHTML=(list.length?list.map(function(x){var w=x.w;
      return '<div class="want" role="button" tabindex="0" data-go="'+w[1]+'" style="--wc:'+w[4]+'"><div class="n">'+num(x.n)+'</div><div><b>'+esc(w[2])+'</b><span>'+esc(w[3].replace('{d}',h.unansweredDays||60))+'</span></div><i aria-hidden="true">→</i></div>';
    }).join(''):'<div class="clear"><b>All clear.</b> Nothing on the site is waiting for me.</div>')+
      (unknown.length?'<p class="mute" style="font-size:15px;margin:10px 0 0">Could not count '+esc(unknown.join(', '))+' just now.</p>':'');
    var rows=[['Members',s.members],['New this week',s.week],['New in 30 days',s.month],['Forum profiles',s.profiles],['Volunteers',s.volunteers],['Live traders',s.traders],['Advert bookings',s.adverts],['Trip groups',s.tripGroups]];
    var html=rows.map(function(r){return '<div><span>'+esc(r[0])+'</span><b>'+num(r[1])+'</b></div>';}).join('');
    $('homeSignups').innerHTML=html;$('hqStats').innerHTML=rows.slice(0,6).map(function(r){return '<div><span>'+esc(r[0])+'</span><b>'+num(r[1])+'</b></div>';}).join('');
    setDot('home',total);setDot('messages',a.contactUnanswered);setDot('emails',a.emailsFailed);
    setDot('forum',(a.forumReports||0)+(a.groupsWaiting||0));setDot('team',(a.volunteerSignups||0)+(a.volunteerWork||0));
    setDot('traders',(a.traderApplications||0)+(a.traderChanges||0)+(a.advertBookings||0));setDot('hub',a.uploadsWaiting);
  }
  // after any action: fresh counts for the header, the badges and Waiting For Me
  function loadHome(quiet){return call('home').then(function(h){if(h&&h.admin){S.home=h;renderHome();}}).catch(function(e){if(!quiet)toast(e.message);});}
  function loadHomeTab(){
    loading($('homeVisits'),'Loading');
    call('command').then(function(c){
      S.command=c;var t=c.traffic||{};
      $('homeVisits').innerHTML=t.known?'<div class="rows">'+[['Visits',t.TOTAL_SESSIONS],['Visitors',t.TOTAL_UNIQUE_VISITORS],['Forms sent',t.TOTAL_FORMS_SUBMITTED],['Contact clicks',t.CLICKS_TO_CONTACT]].map(function(r){return '<div><span>'+r[0]+'</span><b>'+num(r[1]?r[1].total:null)+'</b></div>';}).join('')+'</div><p style="margin:10px 0 0;font-size:15px">The last 30 days, from Wix Analytics.</p>'
        :'<p>'+esc(t.note||'Visits are not available yet.')+'</p>';
      var nw=(c.hub&&c.hub.newest)||[];
      $('homeNewest').innerHTML=nw.length?nw.map(function(m){return '<li><div><b>'+esc(m.name)+'</b><small>Joined '+esc(ago(m.joined))+'</small></div></li>';}).join(''):'<li class="mute">No members yet.</li>';
      var fa=(c.forum&&c.forum.activity)||[];
      $('homeForum').innerHTML=fa.length?fa.slice(0,6).map(function(f){return '<li><div><b>'+esc(f.title||'Untitled')+'</b><small>'+esc(f.kind)+' by '+esc(f.by||'a member')+'</small></div><small>'+esc(ago(f.when))+'</small></li>';}).join(''):'<li class="mute">Nothing posted yet.</li>';
    }).catch(function(e){oops($('homeVisits'),e,'home');$('homeNewest').innerHTML='<li class="mute">Did not load.</li>';$('homeForum').innerHTML='<li class="mute">Did not load.</li>';});
  }

  /* ---------- members ---------- */
  var memF='all',memQ='';
  function loadMembers(){
    loading($('memTop'),'Loading members');$('memList').innerHTML='';
    return call('members').then(function(m){S.members=m;renderMembers();}).catch(function(e){oops($('memTop'),e,'members');});
  }
  function renderMembers(){
    var m=S.members;
    $('memTop').innerHTML=tiles([[m.total,'Members'],[m.week,'New this week'],[m.month,'New in 30 days'],[m.none,'Not using any part yet',false,'var(--purple)']])+
      '<div class="cols even"><div class="box"><h3 class="h3">Sign Ups Each Week</h3>'+weeks(m.weeks||[])+'</div>'+
      '<div class="box" style="--bc:var(--purple)"><h3 class="h3">Which Parts They Use</h3>'+bars((m.areas||[]).map(function(a){return {name:a.label,count:a.members};}),m.total)+'</div></div>'+
      (m.capped?'<p class="mute" style="margin-top:12px">There are more than 5,000 members, so these figures cover the first 5,000.</p>':'');
    $('memFilt').innerHTML='<button type="button" data-f="all">Everyone</button>'+(m.areas||[]).map(function(a){return '<button type="button" data-f="'+esc(a.key)+'">'+esc(a.label)+'</button>';}).join('')+'<button type="button" data-f="none">Not using any part</button>';
    filt($('memFilt'),$('memFilt').querySelector('[data-f="'+memF+'"]')||$('memFilt').firstChild);
    drawMemberList();
  }
  var AREA_NAME={};
  function drawMemberList(){
    var m=S.members;if(!m)return;
    (m.areas||[]).forEach(function(a){AREA_NAME[a.key]=a.label;});
    var q=memQ.toLowerCase();
    var list=(m.list||[]).filter(function(x){
      if(memF==='none'&&x.uses.length)return false;
      if(memF!=='all'&&memF!=='none'&&x.uses.indexOf(memF)<0)return false;
      return !q||(x.name+' '+x.email).toLowerCase().indexOf(q)>-1;
    });
    var shown=list.slice(0,150);
    $('memList').innerHTML=shown.length?'<div class="scroll"><table class="tbl stackable"><thead><tr><th>Member</th><th>Joined</th><th>Last log in</th><th>Uses</th></tr></thead><tbody>'+
      shown.map(function(x){return '<tr><td><span class="nm">'+esc(x.name)+'</span><small>'+esc(x.email)+'</small></td><td class="num"><span class="lbl">Joined </span>'+esc(date(x.joined,true))+'</td><td class="num"><span class="lbl">Last log in </span>'+esc(x.lastLogin?ago(x.lastLogin):'not yet')+'</td><td>'+
        (x.uses.length?x.uses.map(function(k){return '<span class="ptag">'+esc(AREA_NAME[k]||k)+'</span>';}).join(''):'<small>Nothing yet</small>')+'</td></tr>';}).join('')+'</tbody></table></div>'+
      (list.length>shown.length?'<p class="mute" style="margin:10px 0 0;font-size:15px">Showing 150 of '+num(list.length)+'. Search to find someone.</p>':'')
      :empty(q?'Nobody matches that search.':'Nobody here yet.');
  }
  $('memSearch').addEventListener('input',function(){memQ=this.value.trim();drawMemberList();});
  $('memFilt').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;memF=b.dataset.f;filt(this,b);drawMemberList();});

  /* ---------- messages ---------- */
  var inF='waiting';
  function loadMessages(){loadInbox();loadChats();if(!S.members)call('members').then(function(m){S.members=m;}).catch(function(){});}
  function loadInbox(){loading($('inbox'),'Loading messages');return call('inbox').then(function(r){S.inbox=r;drawInbox();}).catch(function(e){oops($('inbox'),e,'inbox');});}
  function drawInbox(){
    var list=(S.inbox.list||[]).filter(function(m){return inF==='all'||(inF==='replied'?!!m.repliedOn:!m.repliedOn);});
    $('inbox').innerHTML=list.length?list.map(function(m){var i=S.inbox.list.indexOf(m);
      return '<article class="card" style="--cc:'+(m.repliedOn?'var(--teal)':'var(--red)')+'"><div class="top"><h4>'+esc(m.name||'A visitor')+'</h4>'+(m.repliedOn?pill('Replied '+date(m.repliedOn),'var(--tealtext)'):pill('Waiting','var(--red)'))+'</div>'+
        '<p class="meta">'+esc([m.topic,m.email,ago(m.when)].filter(Boolean).join(', '))+'</p><div class="txt">'+esc(m.message)+'</div>'+
        (m.email?'':'<p class="why">No email address was left, so I can\'t reply to this one.</p>')+
        '<div class="acts">'+(m.email?'<a class="ab go" href="#" data-reply="'+i+'">Reply by email</a>':'')+(m.repliedOn?'':'<button type="button" data-do="replied" data-i="'+i+'">'+(m.email?'Mark as replied':'Mark as dealt with')+'</button>')+'</div></article>';
    }).join(''):empty(inF==='waiting'?'No messages waiting for a reply.':'No messages here.');
  }
  // the reply goes from my own email app, ready written, then the message is marked as replied
  function replyLink(m){
    var first=String(m.name||'').split(' ')[0]||'there';
    var body='Hi '+first+',\n\nThanks for getting in touch.\n\n\nJack\nThe Big Guide to UK Airshows\nukairshowguide.co.uk\n\nOn '+date(m.when,true)+' you wrote:\n'+String(m.message||'').split('\n').map(function(l){return '> '+l;}).join('\n');
    return 'mailto:'+encodeURIComponent(m.email)+'?subject='+encodeURIComponent('Re: '+(m.topic||'Your message to UK Airshow Guide'))+'&body='+encodeURIComponent(body);
  }
  $('inbox').addEventListener('click',function(e){
    var r=e.target.closest('[data-reply]');if(!r)return;var m=S.inbox.list[+r.dataset.reply];if(!m){e.preventDefault();return;}
    r.href=replyLink(m);
    toast('Email opened. Tap Mark as replied once it has gone');
  });
  $('inFilt').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;inF=b.dataset.f;filt(this,b);if(S.inbox)drawInbox();});

  function loadChats(){
    loading($('chatReports'),'Loading');
    return call('chatReports').then(function(list){
      list=Array.isArray(list)?list:[];
      $('chatReports').innerHTML=list.length?list.map(function(c){
        var last=(c.messages||[]).slice(-3);
        return '<article class="card" style="--cc:var(--red)"><div class="top"><h4>Chat between '+esc((c.people||[]).map(function(p){return p.name;}).join(' and '))+'</h4>'+pill('Reported','var(--red)')+'</div>'+
          '<p class="meta">Reported by '+esc(c.reportedBy||'a member')+', '+esc(ago(c.at))+'</p>'+(c.reason?'<p class="why">'+esc(c.reason)+'</p>':'')+
          (last.length?'<div class="txt">'+last.map(function(m){return esc(m.from)+': '+esc(m.body);}).join('\n')+'</div>':'')+
          '<div class="acts"><button type="button" data-do="clearChat" data-id="'+esc(c.id)+'">Dealt with</button></div></article>';
      }).join(''):empty('No reported chats.');
    }).catch(function(e){oops($('chatReports'),e,'chats');});
  }

  var dmTo=null;
  $('dmFind').addEventListener('input',function(){
    dmTo=null;var q=this.value.trim().toLowerCase(),list=(S.members&&S.members.list)||[];
    if(q.length<2){$('dmPick').innerHTML='';return;}
    var hits=list.filter(function(m){return (m.name+' '+m.email).toLowerCase().indexOf(q)>-1;}).slice(0,6);
    $('dmPick').innerHTML=hits.length?hits.map(function(m){return '<button type="button" data-pick="'+esc(m.id)+'">'+esc(m.name)+'</button>';}).join(''):'<span class="mute" style="font-size:15px">'+(S.members?'Nobody by that name.':'Members are still loading.')+'</span>';
  });
  $('dmPick').addEventListener('click',function(e){
    var b=e.target.closest('[data-pick]');if(!b)return;dmTo=b.dataset.pick;
    [].forEach.call(this.querySelectorAll('button'),function(x){x.classList.toggle('on',x===b);});
  });
  $('dmForm').addEventListener('submit',function(e){
    e.preventDefault();var text=$('dmText').value.trim(),b=this.querySelector('[type=submit]');
    if(!dmTo){toast('Pick who the message is for first');$('dmFind').focus();return;}
    if(text.length<2){toast('Write the message first');$('dmText').focus();return;}
    var who=((S.members.list||[]).filter(function(m){return m.id===dmTo;})[0]||{}).name||'them';
    act(b,'message',{memberId:dmTo,body:text},'Sent to '+who,function(){b.disabled=false;$('dmText').value='';$('dmFind').value='';$('dmPick').innerHTML='';dmTo=null;});
  });

  var ntArmed=null;
  function ntReset(){ntArmed=null;$('ntSend').textContent='Check who it goes to';}
  ['ntWho','ntHead','ntBody','ntLink'].forEach(function(id){$(id).addEventListener('input',ntReset);$(id).addEventListener('change',ntReset);});
  $('ntForm').addEventListener('submit',function(e){
    e.preventDefault();var b=$('ntSend'),p={audience:$('ntWho').value,heading:$('ntHead').value.trim(),body:$('ntBody').value.trim(),link:$('ntLink').value.trim()};
    if(!p.heading){toast('Give the notice a heading first');$('ntHead').focus();return;}
    if(p.link&&!/^https:\/\/\S+$/i.test(p.link)&&!/^\/(?!\/)[\w\-/?=&#.%]*$/.test(p.link)){toast('The link must start with https:// or with / for a page on the guide');$('ntLink').focus();return;}
    if(!ntArmed){
      b.disabled=true;
      call('groupNotice',{audience:p.audience,check:true}).then(function(r){b.disabled=false;
        if($('ntWho').value!==p.audience)return;
        if(!r.count){toast('Nobody is in that group yet');return;}
        ntArmed={audience:p.audience,count:r.count};b.textContent='Send to '+plural(r.count,'person','people');
      }).catch(function(err){b.disabled=false;toast(err.message);});
      return;
    }
    if(ntArmed.audience!==p.audience){ntReset();toast('The group changed, check who it goes to again');return;}
    act(b,'groupNotice',p,function(r){return 'Notice sent to '+plural(r.sent,'person','people');},function(){b.disabled=false;$('ntHead').value=$('ntBody').value=$('ntLink').value='';ntReset();});
  });

  /* ---------- emails ---------- */
  var mailF='needs';
  var MAIL_COLOUR={sent:'var(--tealtext)',failed:'var(--red)',stuck:'var(--red)',held:'var(--purple)',sending:'var(--navy)'};
  var MAIL_WORD={sent:'Sent',failed:'Failed',stuck:'Did not finish',held:'Held back',sending:'Sending'};
  function loadEmails(){
    loading($('mailList'),'Loading emails');$('mailTiles').innerHTML='';
    call('emails').then(function(r){S.emails=r;var c=r.counts||{};
      $('mailTiles').innerHTML=tiles([[c.sentMonth,'Sent in 30 days'],[c.failed,'Failed',c.failed>0],[c.held,'Held back',false,'var(--purple)'],[c.sending,'Sending now',false,'var(--navy)']]);
      drawMail();
    }).catch(function(e){oops($('mailList'),e,'emails');});
    loadTeamMail();
  }
  function drawMail(){
    var list=(S.emails.list||[]).filter(function(m){return mailF==='all'||(mailF==='sent'?m.status==='sent':m.canRetry);});
    $('mailList').innerHTML=list.length?list.map(function(m){
      return '<article class="card" style="--cc:'+(MAIL_COLOUR[m.status]||'var(--navy)')+'"><div class="top"><h4>'+esc(m.title||m.kind||'Email')+'</h4>'+pill(MAIL_WORD[m.status]||m.status||'Unknown',MAIL_COLOUR[m.status]||'var(--navy)')+'</div>'+
        '<p class="meta">'+esc((m.toJack?'To me':'To '+(m.toEmail||'unknown'))+', '+ago(m.date)+(m.tries>1?', tried '+m.tries+' times':''))+'</p>'+
        (m.error?'<p class="why">'+esc(m.error)+'</p>':'')+(m.canRetry?'<div class="acts"><button type="button" class="go" data-do="resend" data-id="'+esc(m.id)+'">Send again</button></div>':'')+'</article>';
    }).join(''):empty(mailF==='needs'?'Every business email went. Nothing needs me.':'No emails here yet.');
  }
  $('mailFilt').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;mailF=b.dataset.f;filt(this,b);if(S.emails)drawMail();});
  var TEAM_MAILS=[['newSignup','New sign up','To me, when someone asks to join'],['newWork','New work','To me, when a volunteer sends something in'],['welcome','Welcome','To a volunteer, when I let them in'],['message','Notes to the team','To volunteers, when I tick Email it too']];
  function loadTeamMail(){
    if(!window.TEAMAPI){$('teamMail').innerHTML=empty('The volunteer team did not load.');return;}
    loading($('teamMail'),'Loading');
    window.TEAMAPI.call('admin').then(function(d){var m=d.emails||{};
      $('teamMail').innerHTML='<ul class="line-list">'+TEAM_MAILS.map(function(t){return '<li><div><b>'+esc(t[1])+'</b><small>'+esc(t[2])+'</small></div>'+(m[t[0]]?pill('Set up','var(--tealtext)'):pill('Not set up yet','var(--red)'))+'</li>';}).join('')+'</ul>'+
        '<p class="mute" style="font-size:15px;margin:10px 0 0">Each one the team sends shows in Activity on the Volunteers tab.</p>';
    }).catch(function(e){oops($('teamMail'),e);});
  }

  /* ---------- forum ---------- */
  var fmQ='',fmF='all';
  function loadForum(){
    loading($('fmQueue'),'Loading');loading($('fmThreads'),'Loading');loading($('fmPeople'),'Loading');loading($('fmPhotos'),'Loading');
    call('forumAdmin').then(function(f){S.forum=f;var c=f.counts||{};
      $('fmTiles').innerHTML=tiles([[c.profiles,'Forum profiles'],[c.threads,'Threads'],[c.photos,'Photos'],[c.comments,'Replies'],[c.likes,'Likes'],[c.blocked,'Blocked',c.blocked>0]]);
      drawThreads();drawPeople();drawPhotos();
    }).catch(function(e){oops($('fmThreads'),e,'forum');$('fmPeople').innerHTML=$('fmPhotos').innerHTML='';});
    loadForumQueue();
  }
  function why(x){return (x.reportReasons||[]).slice(-2).join(', ');}
  function modCard(kind,colour,title,sub,body,acts){
    return '<article class="card" style="--cc:'+colour+'"><div class="top"><h4>'+esc(title)+'</h4>'+pill(kind,colour)+'</div>'+(sub?'<p class="meta">'+esc(sub)+'</p>':'')+(body?'<div class="txt">'+esc(body)+'</div>':'')+'<div class="acts">'+acts+'</div></article>';
  }
  function fa(label,action,id,cls){return '<button type="button"'+(cls?' class="'+cls+'"':'')+' data-do="forumAction" data-a="'+action+'" data-id="'+esc(id)+'">'+label+'</button>';}
  function loadForumQueue(){
    call('forumMod').then(function(d){
      var items=[];
      (d.pendingPosts||[]).forEach(function(p){items.push(modCard(p.heldFor==='words'?'Held by the word filter':p.heldFor==='links'?'Has a link':'First post','var(--purple)',p.type==='comment'?'Reply in: '+(p.threadTitle||'a thread'):p.title,(p.authorName||'A member')+', '+ago(p.created),String(p.body||'').slice(0,400),fa('Approve','approvePost',p.id,'go')+fa('Turn down','rejectPost',p.id,'no')));});
      (d.reportedThreads||[]).forEach(function(t){items.push(modCard('Reported thread','var(--red)',t.title,plural(t.reportCount,'report')+(why(t)?': '+why(t):''),'',fa('Keep it','clearThreadReports',t.id)+fa('Remove','removeThread',t.id,'no')));});
      (d.reportedComments||[]).forEach(function(c){items.push(modCard('Reported reply','var(--red)','Reply by '+(c.authorName||'a member'),why(c),String(c.body||'').slice(0,400),fa('Keep it','clearCommentReports',c.id)+fa('Remove','removeComment',c.id,'no')));});
      (d.reportedPhotos||[]).forEach(function(p){items.push(modCard('Reported photo','var(--red)',p.title||'A photo',plural(p.reportCount,'report')+(why(p)?': '+why(p):''),'',fa('Keep it','clearGalleryReports',p.id)+fa('Remove','removeGalleryPhoto',p.id,'no')));});
      (d.pendingGroups||[]).forEach(function(g){items.push(modCard('Group idea','var(--purple)',g.title,'Suggested by '+(g.requestedByName||'a member'),g.description||'',fa('Approve','approveGroup',g.id,'go')+fa('Turn down','rejectGroup',g.id,'no')));});
      $('fmQueue').innerHTML=items.length?items.join(''):'<div class="clear"><b>All clear.</b> No reports, held posts or group ideas.</div>';
    }).catch(function(e){oops($('fmQueue'),e,'forumQueue');});
  }
  function drawThreads(){
    var list=S.forum.threads||[];
    $('fmThreads').innerHTML=list.length?'<ul class="line-list">'+list.slice(0,30).map(function(t){
      var flags=(t.hidden?pill('Hidden','var(--soft)'):'')+(t.pinned?pill('Pinned','var(--tealtext)'):'')+(t.locked?pill('Locked','var(--navy)'):'')+(t.reports?pill(plural(t.reports,'report'),'var(--red)'):'');
      return '<li><div><b>'+esc(t.title||'Untitled')+'</b><small>'+esc((t.by||'A member')+(t.group?' in '+t.group:'')+', '+ago(t.when)+', '+plural(t.comments,'reply','replies')+', '+plural(t.likes,'like'))+'</small>'+(flags?'<div style="margin-top:4px">'+flags+'</div>':'')+'</div>'+
        '<div class="acts">'+(t.hidden?'<button type="button" data-do="restore" data-kind="thread" data-id="'+esc(t.id)+'">Show again</button>':'<button type="button" class="no" data-do="hide" data-kind="thread" data-id="'+esc(t.id)+'">Hide</button>')+'</div></li>';
    }).join('')+'</ul>':empty('No threads yet.');
  }
  function drawPeople(){
    var q=fmQ.toLowerCase(),list=(S.forum.profiles||[]).filter(function(p){return (fmF!=='blocked'||p.blocked)&&(!q||String(p.name).toLowerCase().indexOf(q)>-1);});
    $('fmPeople').innerHTML=list.length?'<ul class="line-list">'+list.slice(0,40).map(function(p){
      return '<li><div><b>'+esc(p.name)+'</b><small>'+esc((p.role?p.role+', ':'')+'joined '+date(p.joined,true))+'</small>'+(p.blocked?'<div style="margin-top:4px">'+pill('Blocked','var(--red)')+'</div>':'')+'</div>'+
        '<div class="acts"><button type="button"'+(p.blocked?'':' class="no"')+' data-do="block" data-id="'+esc(p.memberId)+'" data-on="'+(p.blocked?'0':'1')+'">'+(p.blocked?'Unblock':'Block')+'</button></div></li>';
    }).join('')+'</ul>'+(list.length>40?'<p class="mute" style="font-size:15px;margin:8px 0 0">Showing 40 of '+num(list.length)+'. Search to find someone.</p>':''):empty(fmF==='blocked'?'Nobody is blocked.':'Nobody matches that.');
  }
  function drawPhotos(){
    var list=S.forum.photos||[];
    $('fmPhotos').innerHTML=list.length?'<div class="thumbs">'+list.map(function(p){var src=wixImage(p.url);
      return '<figure class="thumb'+(p.hidden?' off':'')+'" style="margin:0"><div class="ph">'+(src?'<img src="'+esc(src)+'" alt="'+esc(p.title||'A member\'s forum photo')+'" loading="lazy" decoding="async">':'')+'</div>'+
        '<figcaption class="tb"><small>'+esc((p.by||'A member')+', '+ago(p.when))+'</small>'+(p.reports?'<small style="color:#7A2020">'+esc(plural(p.reports,'report'))+'</small>':'')+
        '<div class="acts" style="margin-top:8px">'+(p.hidden?'<button type="button" data-do="restore" data-kind="photo" data-id="'+esc(p.id)+'">Show again</button>':'<button type="button" class="no" data-do="hide" data-kind="photo" data-id="'+esc(p.id)+'">Hide</button>')+'</div></figcaption></figure>';
    }).join('')+'</div>':empty('No photos yet.');
  }
  $('fmFind').addEventListener('input',function(){fmQ=this.value.trim();if(S.forum)drawPeople();});
  $('fmBlockFilt').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;fmF=b.dataset.f;filt(this,b);if(S.forum)drawPeople();});

  /* ---------- traders and business ---------- */
  var PLAN={free:'Static Display',flypast:'Flypast',headliner:'Headliner',team:'Display Team',finale:'Finale',founding:'Founding place'};
  var CAT={food:'Food and drink',art:'Art and prints',models:'Models and toys',clothing:'Clothing',kit:'Camera and kit',family:'Family'};
  var T_COLOUR={live:'var(--tealtext)',pending:'var(--purple)',paused:'var(--soft)',sentBack:'var(--red)'};
  var T_WORD={live:'Live',pending:'Waiting',paused:'Paused',sentBack:'Sent back'};
  var PAY_OPEN=['waiting','open','expired','failed'];
  function loadTraders(){
    ['tr-apps','tr-ads','tr-money','tr-list'].forEach(function(id){loading($(id),'Loading');});
    return Promise.all([
      call('traderAdmin').then(function(r){S.traders=r;}).catch(function(e){S.traders={error:e};}),
      call('adverts').then(function(r){S.adverts=r;}).catch(function(e){S.adverts={error:e};})
    ]).then(drawTraders);
  }
  var FIELD={title:'Name',town:'Town',category:'Category',about:'About',website:'Website',instagram:'Instagram',facebook:'Facebook',tiktok:'TikTok',tags:'Tags',logo:'Logo',photos:'Photos',offer:'Offer'};
  function show(v){return String(v==null?'':Array.isArray(v)?v.join(', '):typeof v==='object'?'(changed)':v);}
  function drawTraders(){
    var t=S.traders||{},a=S.adverts||{};
    var rows=t.traders||[],ads=a.adverts||[];
    $('trTiles').innerHTML=tiles([
      [rows.filter(function(x){return x.status==='live';}).length,'Live traders'],
      [rows.filter(function(x){return x.isNew;}).length,'Applications',rows.some(function(x){return x.isNew;})],
      [rows.filter(function(x){return !x.isNew&&x.changes&&x.changes.length;}).length,'Changes to check',false,'var(--navy)'],
      [t.founding?t.founding.taken+' of '+t.founding.total:'?','Founding places',false,'var(--purple)'],
      [ads.filter(function(x){return x.stage==='new'||x.stage==='artwork';}).length,'Bookings to answer',false,'var(--purple)']
    ]);
    if(t.error)oops($('tr-apps'),t.error,'traders');else if(t.admin===false)oops($('tr-apps'),'This page is for the site admin only.');
    else $('tr-apps').innerHTML=(t.queue||[]).length?t.queue.map(traderCard).join(''):'<div class="clear"><b>All clear.</b> No trader applications or changes waiting.</div>';
    if(t.error||t.admin===false)$('tr-list').innerHTML='';
    else $('tr-list').innerHTML=rows.length?'<div class="scroll"><table class="tbl stackable"><thead><tr><th>Trader</th><th>Status</th><th>Plan</th><th>Last checked</th><th></th></tr></thead><tbody>'+rows.map(function(x){
      return '<tr><td><span class="nm">'+esc(x.name)+'</span><small>'+esc([x.town,CAT[x.cat]||x.cat].filter(Boolean).join(', '))+'</small></td><td>'+pill(T_WORD[x.status]||x.status,T_COLOUR[x.status]||'var(--navy)')+'</td><td>'+esc(PLAN[x.plan]||x.plan)+(x.founding?'<small>Founding place</small>':'')+'</td><td class="num"><span class="lbl">Last checked </span>'+esc(x.lastChecked?date(x.lastChecked,true):'not yet')+'</td>'+
        '<td><div class="acts">'+(x.status==='live'?'<button type="button" data-do="traderStatus" data-id="'+esc(x.id)+'" data-s="paused">Pause</button>':x.status==='paused'?'<button type="button" class="go" data-do="traderStatus" data-id="'+esc(x.id)+'" data-s="live">Put live</button>':'')+
        (x.status==='live'||x.status==='paused'?'<button type="button" data-do="traderChecked" data-id="'+esc(x.id)+'">Checked</button>':'')+'</div></td></tr>';
    }).join('')+'</tbody></table></div>':empty('No traders yet.');
    if(a.error){oops($('tr-ads'),a.error,'traders');oops($('tr-money'),a.error,'traders');return;}
    if(a.admin===false){oops($('tr-ads'),'This page is for the site admin only.');$('tr-money').innerHTML='';return;}
    var order={artwork:0,new:1,accepted:2,agreed:3,paid:4,changes:5,approved:6,declined:7,ended:8};
    $('tr-ads').innerHTML=ads.length?ads.slice().sort(function(x,y){return (order[x.stage]||9)-(order[y.stage]||9);}).map(advertCard).join(''):empty('No advert bookings yet.');
    var pays=a.payments||[];
    $('tr-money').innerHTML=(a.paymentsOpen===false?'<div class="oops" style="margin-bottom:14px">Card payments are switched off (paymentsOpen in BusinessSettings), so payment links wait for me.</div>':'')+
      (pays.length?'<div class="scroll"><table class="tbl stackable"><thead><tr><th>For</th><th>Amount</th><th>Status</th><th>Dates</th><th></th></tr></thead><tbody>'+pays.map(function(p){
        var open=PAY_OPEN.indexOf(p.status)>-1;
        return '<tr><td><span class="nm">'+esc(p.title||p.itemName)+'</span><small>Reference '+esc(p.reference||'none')+'</small>'+(p.error?'<small style="color:#7A2020">'+esc(p.error)+'</small>':'')+'</td><td class="num">£'+esc(Number(p.amount||0).toFixed(2))+'</td><td>'+pill(p.status==='paid'?'Paid':p.status==='check'?'Check it':open?'Not paid':p.status,p.status==='paid'?'var(--tealtext)':p.status==='check'?'var(--red)':'var(--purple)')+'</td>'+
          '<td><small>'+esc([p.askedDate?'Asked '+date(p.askedDate,true):'',p.paidDate?'Paid '+date(p.paidDate,true)+(p.paidHow?' by '+p.paidHow:''):''].filter(Boolean).join(', ')||'Not asked yet')+'</small></td>'+
          '<td><div class="acts">'+(open?'<button type="button" class="go" data-do="payLink" data-id="'+esc(p.id)+'">Send a payment link</button><button type="button" data-do="paidByHand" data-id="'+esc(p.id)+'">Paid by bank transfer</button>':'')+'</div></td></tr>';
      }).join('')+'</tbody></table></div>':empty('No payments yet.'));
  }
  function traderCard(x){
    return '<article class="card" style="--cc:'+(x.isNew?'var(--purple)':'var(--navy)')+'"><div class="top"><h4>'+esc(x.name)+'</h4>'+pill(x.isNew?'New trader':'Changes','var(--purple)')+'</div>'+
      '<p class="meta">'+esc([x.town,CAT[x.cat]||x.cat,x.contactName,x.contactEmail,'sent '+ago(x.submittedDate)].filter(Boolean).join(', '))+'</p>'+
      (x.requestedPlan?'<p class="meta">Asked for: '+esc(PLAN[x.requestedPlan]||x.requestedPlan)+'</p>':'')+
      (x.shows&&x.shows.length?'<p class="meta">Shows: '+esc(x.shows.map(function(s){return s.name;}).join(', '))+'</p>':'')+
      (x.isNew&&x.about?'<div class="txt">'+esc(x.about)+'</div>':'')+
      (x.changes&&x.changes.length?'<ul class="line-list" style="margin-top:8px">'+x.changes.map(function(c){return '<li><div><b>'+esc(FIELD[c.field]||c.field)+'</b><small>Was: '+esc(show(c.was)||'empty')+'</small><small>Now: '+esc(show(c.now)||'empty')+'</small></div></li>';}).join('')+'</ul>':'')+
      '<div class="acts"><button type="button" class="go" data-do="approveTrader" data-id="'+esc(x.id)+'">'+(x.isNew?'Approve':'Approve the changes')+'</button><button type="button" data-do="openBack" data-id="'+esc(x.id)+'">Send back</button></div>'+
      '<div hidden data-back="'+esc(x.id)+'"><label class="mute" style="display:block;font-size:15px;margin-top:10px">What should they change? This goes to them by email.<textarea class="inp" maxlength="500"></textarea></label><div class="acts" style="margin-top:8px"><button type="button" class="no" data-do="sendBack" data-id="'+esc(x.id)+'">Send it back</button></div></div></article>';
  }
  // package names with their prices, and what someone asked for
  function packLabel(p){return p.name+', '+(p.from?'from £'+p.from:p.price===0?'free':'£'+p.price+(p.major?' or £'+p.major+' on major guides':''));}
  function askedName(a,id){return id==='founding'?'Founding partner, package to agree':((a.packages||[]).filter(function(p){return p.id===id;})[0]||{}).name||'';}
  function advertCard(b){
    var a=S.adverts,pk=(a.packages||[]),gd=(a.guides||[]),art=b.artwork||null,id=esc(b.id),fp=a.foundingPartners||{taken:0,total:10};
    var head='<div class="top"><h4>'+esc(b.business)+'</h4>'+pill(b.stageName||b.stage,b.stage==='new'||b.stage==='artwork'?'var(--red)':b.stage==='approved'?'var(--tealtext)':'var(--purple)')+'</div>'+
      '<p class="meta">'+esc(['Ref '+(b.reference||''),b.contactName,b.contactEmail,b.category,ago(b.submittedDate)].filter(Boolean).join(', '))+'</p>'+
      '<p class="meta">'+esc(b.package?'Package: '+((pk.filter(function(p){return p.id===b.package;})[0]||{}).name||b.package)+', '+(b.amount?'£'+b.amount:'free')+(b.foundingPartner?', founding partner half price':''):'Asked for: '+(askedName(a,b.requestedPackage)||b.requestedPackage||a.unsure||'Not sure yet'))+'</p>'+
      (b.message?'<div class="txt">'+esc(b.message)+'</div>':'');
    var body='';
    if(b.stage==='new'){
      body='<div class="compose" data-accept="'+id+'"><div class="two"><div class="fld"><label>Package</label><select class="inp" data-k="package">'+pk.map(function(p){return '<option value="'+esc(p.id)+'"'+(p.id===b.requestedPackage?' selected':'')+'>'+esc(packLabel(p))+'</option>';}).join('')+'</select></div>'+
        '<div class="fld"><label>Amount, only for Main Website Partner</label><input class="inp" data-k="amount" inputmode="decimal" placeholder="From £699"></div></div>'+
        '<div class="fld"><label class="ab" style="font-weight:500"><input type="checkbox" data-k="founding"'+(b.requestedPackage==='founding'?' checked':'')+'> Founding partner, half price for the first year <small>('+esc(fp.taken+' of '+fp.total+' places used')+'; not for Basic listing or Main Website Partner)</small></label></div>'+
        '<div class="fld"><label>Guides</label><div class="acts">'+gd.map(function(g){return '<label class="ab" style="font-weight:500"><input type="checkbox" value="'+esc(g.id)+'"'+((b.requestedGuides||[]).indexOf(g.id)>-1?' checked':'')+'> '+esc(g.name)+'</label>';}).join('')+'</div></div>'+
        '<div class="fld"><label>A note to them <small>needed to decline</small></label><textarea class="inp" data-k="note" maxlength="500"></textarea></div>'+
        '<div class="acts"><button type="button" class="go" data-do="acceptAdvert" data-id="'+id+'">Accept</button><button type="button" class="no" data-do="declineAdvert" data-id="'+id+'">Decline</button></div></div>';
    }else if(b.stage==='accepted'){
      body='<div class="compose" data-accept="'+id+'"><div class="fld"><label>Why I am declining</label><textarea class="inp" data-k="note" maxlength="500"></textarea></div><div class="acts"><button type="button" class="no" data-do="declineAdvert" data-id="'+id+'">Decline</button></div></div>';
    }else if(b.stage==='artwork'&&art){
      var imgs=(art.images||[]).map(wixImage).filter(Boolean),link=safeUrl(art.link);
      body='<div class="compose" data-accept="'+id+'"><b style="display:block;color:var(--navy)">'+esc(art.headline)+'</b><p style="margin:4px 0">'+esc(art.description)+'</p>'+
        (link?'<a class="ab" href="'+esc(link)+'" target="_blank" rel="noopener noreferrer">Their link</a>':'<small class="mute">'+esc(art.link||'')+'</small>')+
        (imgs.length?'<div class="thumbs" style="margin-top:10px">'+imgs.map(function(u){return '<div class="thumb"><div class="ph"><img src="'+esc(u)+'" alt="Advert artwork from '+esc(b.business)+'" loading="lazy"></div></div>';}).join('')+'</div>':'')+
        '<div class="fld" style="margin-top:10px"><label>What to change <small>only for Ask for changes</small></label><textarea class="inp" data-k="note" maxlength="500"></textarea></div>'+
        '<div class="acts"><button type="button" class="go" data-do="approveArtwork" data-id="'+id+'" data-round="'+(parseInt(b.artworkRound,10)||0)+'">Approve the artwork</button><button type="button" data-do="askForChanges" data-id="'+id+'" data-round="'+(parseInt(b.artworkRound,10)||0)+'">Ask for changes</button></div></div>';
    }else if(b.declineNote&&b.stage==='declined'){body='<p class="why">'+esc(b.declineNote)+'</p>';}
    return '<article class="card" style="--cc:'+(b.stage==='new'||b.stage==='artwork'?'var(--red)':'var(--purple)')+'">'+head+body+'</article>';
  }
  $('trSeg').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;filt(this,b);['apps','ads','money','list'].forEach(function(s){$('tr-'+s).hidden=s!==b.dataset.s;});});
  function noteIn(box){var t=box&&box.querySelector('textarea');return t?t.value.trim():'';}

  /* ---------- Airshow Hub ---------- */
  function loadHub(){
    loading($('hubTiles'),'Loading');['hubUploads','hubShows','hubTrips','hubGroups','hubCrowd'].forEach(function(id){$(id).innerHTML='';});
    return call('hubAdmin').then(function(h){S.hub=h;var c=h.counts||{};
      $('hubTiles').innerHTML=tiles([[c.trips,'Trips planned'],[c.mustSee,'Must sees picked'],[c.hangar,'Hangar aircraft'],[c.groups,'Trip groups',false,'var(--purple)'],[c.groupMessages,'Group messages',false,'var(--purple)'],[c.past,'Past shows logged',false,'var(--navy)'],[c.unread,'Unread notices',false,'var(--navy)'],[c.crowd,'Crowd reports',false,'var(--sky)']],'four');
      var up=h.uploads||[];
      $('hubUploads').innerHTML=up.length?up.map(function(u){var src=wixImage(u.url);
        return '<article class="card'+(src?' upl':'')+'" style="--cc:var(--red)">'+(src?'<div class="ph"><img src="'+esc(src)+'" alt="'+esc('Programme photo: '+(u.title||u.show))+'" loading="lazy"></div>':'')+'<div>'+
          '<div class="top"><h4>'+esc(u.title||'Programme photo')+'</h4>'+pill(u.status==='Reported'?'Flagged':'Held',u.status==='Reported'?'var(--red)':'var(--purple)')+'</div>'+
          '<p class="meta">'+esc([u.show,'from '+(u.by||'a member'),ago(u.when),u.reports?plural(u.reports,'flag'):''].filter(Boolean).join(', '))+'</p>'+
          (u.checks?'<p class="why">'+esc(u.checks)+'</p>':'')+(u.note?'<div class="txt">'+esc(u.note)+'</div>':'')+
          '<div class="acts"><button type="button" class="go" data-do="upload" data-a="live" data-id="'+esc(u.id)+'">Put it live</button><button type="button" class="no" data-do="upload" data-a="remove" data-id="'+esc(u.id)+'">Remove</button></div></div></article>';
      }).join(''):'<div class="clear"><b>All clear.</b> No programme photos waiting.</div>';
      $('hubShows').innerHTML=(h.tripsByShow||[]).length?bars(h.tripsByShow):empty('No trips planned yet.');
      $('hubTrips').innerHTML=(h.recentTrips||[]).map(function(t){return '<li><div><b>'+esc(t.show)+'</b><small>'+esc(t.who)+'</small></div><small>'+esc(ago(t.when))+'</small></li>';}).join('')||'<li class="mute">No trips yet.</li>';
      $('hubGroups').innerHTML=(h.groups||[]).map(function(g){return '<li><div><b>'+esc(g.title||'Trip group')+'</b><small>'+esc((g.show?g.show+', ':'')+plural(g.people,'person','people'))+'</small></div><small>'+esc(ago(g.when))+'</small></li>';}).join('')||'<li class="mute">No trip groups yet.</li>';
      $('hubCrowd').innerHTML=(h.crowd||[]).map(function(c){return '<li><div><b>'+esc(c.title)+'</b><small>'+esc([c.place,c.status,c.note,c.confirms?plural(c.confirms,'confirm'):''].filter(Boolean).join(', '))+'</small></div><small>'+esc(ago(c.when))+'</small></li>';}).join('')||'<li class="mute">No crowd reports yet. They start with the 2027 season.</li>';
    }).catch(function(e){oops($('hubTiles'),e,'hub');});
  }

  /* ---------- pages and board ---------- */
  var EDITORS=[
    [SITE+'/team-admin','Team Admin','The volunteer queue on its own page','var(--teal)'],
    [SITE+'/trader-admin','Trader Admin','Trader applications, listings and payments','var(--navy)'],
    [SITE+'/site-admin?view=command','Command Centre','The old command centre, with site traffic','var(--purple)'],
    [SITE+'/site-admin?view=board','Departures Board','Plans, ideas and page checks in the board design','var(--red)']
  ];
  var LINKS=[
    [DASH+'/home','Wix dashboard','Settings, apps and the site itself'],
    [DASH+'/inbox','Wix Inbox','Chats and form messages that come in through Wix'],
    [DASH+'/database','Wix CMS','Every collection the site uses'],
    ['https://jskedge1.github.io/airshow-pages/studio/','Preview Studio','Pages that are made but not live yet']
  ];
  $('editors').innerHTML=EDITORS.map(function(e){return '<a href="'+esc(e[0])+'" target="_blank" rel="noopener" style="--ec:'+e[3]+'"><b>'+esc(e[1])+'</b><span>'+esc(e[2])+'</span><em>Open</em></a>';}).join('');
  $('adminLinks').innerHTML=LINKS.map(function(l){return '<li><div><b>'+esc(l[1])+'</b><small>'+esc(l[2])+'</small></div><a class="ab" href="'+esc(l[0])+'" target="_blank" rel="noopener">Open</a></li>';}).join('');
  var pgQ='';
  function loadBoard(){
    ['bdPlans','pgList'].forEach(function(id){loading($(id),'Loading');});
    loadUnpublished();
    return call('board').then(function(b){
      if(b&&b.admin===false)throw new Error('This page is for the site admin only.');
      S.board=b;drawPublish();drawChecks();drawBoard();
    }).catch(function(e){oops($('pgList'),e,'board');oops($('bdPlans'),e,'board');$('publish').innerHTML='';});
  }
  function drawPublish(){
    var s=S.board.site||{};
    var note=s.known?(s.live?'The site is live.':'The site is offline.'):(s.note||'Site status is not known.');if(!/[.!?]$/.test(note))note+='.';
    $('publish').innerHTML='<p>'+esc(note)+' Publishing sends every saved change in the Wix editor live.</p>'+
      '<div class="acts"><button type="button" class="btn small" data-do="publish">Publish the site</button><button type="button" class="btn small red" data-do="unpublish">Take it offline</button></div>';
  }
  var CHECK_NEXT={'Not checked':'Clear','Clear':'Check','Check':'Not checked'};
  function drawChecks(){
    var q=pgQ.toLowerCase(),list=(S.board.checks||[]).filter(function(c){return !q||(c.page+' '+c.wixPath).toLowerCase().indexOf(q)>-1;});
    $('pgList').innerHTML=list.length?'<ul class="line-list">'+list.map(function(c){
      return '<li><div><b>'+esc(c.page)+'</b><small>'+esc((c.wixPath||'')+(c.lastChecked?', checked '+date(c.lastChecked,true):', not checked yet'))+'</small></div><div class="acts">'+
        [['desktop','Desktop'],['mobile','Phone'],['tablet','Tablet']].map(function(f){var v=c[f[0]]||'Not checked';return '<button type="button" class="dev'+(v==='Clear'?' clear':v==='Check'?' check':'')+'" data-do="check" data-id="'+esc(c.id)+'" data-f="'+f[0]+'" data-v="'+esc(CHECK_NEXT[v]||'Clear')+'" aria-label="'+esc(c.page+', '+f[1]+': '+v)+'">'+f[1]+': '+esc(v)+'</button>';}).join('')+'</div></li>';
    }).join('')+'</ul>':empty(q?'No page matches that.':'No pages on the list yet.');
  }
  $('pgSearch').addEventListener('input',function(){pgQ=this.value.trim();if(S.board)drawChecks();});
  function loadUnpublished(){
    if(S.unpub){drawUnpublished();return;}
    fetch('unpublished.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():{pages:[]};}).then(function(j){S.unpub=j.pages||[];drawUnpublished();})
      .catch(function(){$('pgWaiting').innerHTML='<li class="mute">The list of pages that are not live yet did not load.</li>';});
  }
  function drawUnpublished(){
    $('pgWaiting').innerHTML=S.unpub.length?S.unpub.map(function(p){return '<li><div><b>'+esc(p.name)+'</b><small>'+esc(p.status||p.group||'')+'</small></div></li>';}).join(''):'<li class="mute">Every page I have made is live.</li>';
  }
  var STATUS=['Scheduled','Boarding','Delayed','Departed'];
  function drawBoard(){
    var b=S.board;
    var plans=(b.plans||[]).filter(function(p){return p.status!=='Departed'||(p.doneOn&&Date.now()-new Date(p.doneOn).getTime()<14*864e5);});
    $('bdPlans').innerHTML=plans.length?'<ul class="line-list">'+plans.map(function(p){
      return '<li style="grid-template-columns:minmax(0,1fr)"><div><b>'+esc(p.title)+'</b><small>'+esc([p.due,p.gate,p.detail].filter(Boolean).join(', '))+'</small></div><div class="acts">'+
        STATUS.map(function(s){return '<button type="button"'+(s===p.status?' class="on" aria-pressed="true"':' aria-pressed="false"')+' data-do="planStatus" data-id="'+esc(p.id)+'" data-s="'+s+'">'+s+'</button>';}).join('')+'</div></li>';
    }).join('')+'</ul>':empty('No jobs on the board.');
    var ideas=(b.ideas||[]).filter(function(i){return i.status!=='scheduled';});
    $('bdIdeas').innerHTML=ideas.length?'<ul class="line-list">'+ideas.map(function(i){
      return '<li><div><b>'+esc(i.title)+'</b><small>'+esc((i.area?i.area+', ':'')+plural(i.votes,'vote'))+'</small></div><div class="acts"><button type="button" data-do="vote" data-id="'+esc(i.id)+'">Vote</button><button type="button" class="go" data-do="schedule" data-id="'+esc(i.id)+'">Move to plans</button></div></li>';
    }).join('')+'</ul>':empty('The hangar is empty.');
    $('bdLog').innerHTML=(b.log||[]).slice(0,60).map(function(l){return '<li><time>'+esc(date(l.date,true))+'</time><span>'+esc(l.type+': '+l.what+(l.area?' ('+l.area+')':''))+'</span></li>';}).join('')||'<li>Nothing logged in the last six weeks.</li>';
  }
  function formDone(f,b){b.disabled=false;[].forEach.call(f.querySelectorAll('input'),function(i){i.value='';});}
  $('planForm').addEventListener('submit',function(e){e.preventDefault();var b=this.querySelector('[type=submit]'),f=this;if(!$('plT').value.trim()){toast('Give the job a name first');$('plT').focus();return;}
    act(b,'addPlan',{title:$('plT').value.trim(),due:$('plDue').value,detail:$('plD').value.trim(),gate:$('plG').value.trim()},'Job added',function(){formDone(f,b);return loadBoard();});});
  $('ideaForm').addEventListener('submit',function(e){e.preventDefault();var b=this.querySelector('[type=submit]'),f=this;if(!$('idT').value.trim()){toast('Give the idea a name first');$('idT').focus();return;}
    act(b,'addIdea',{title:$('idT').value.trim(),area:$('idA').value.trim()},'Idea added',function(){formDone(f,b);return loadBoard();});});
  $('logForm').addEventListener('submit',function(e){e.preventDefault();var b=this.querySelector('[type=submit]'),f=this;if(!$('lgW').value.trim()){toast('Say what changed first');$('lgW').focus();return;}
    act(b,'log',{what:$('lgW').value.trim(),type:$('lgT').value,area:$('lgA').value.trim()},'Added to the log',function(){formDone(f,b);return loadBoard();});});

  /* ---------- every button with data-do ---------- */
  function rowOf(list,key,id){return (list||[]).filter(function(x){return String(x[key])===String(id);})[0];}
  var DO={
    replied:function(b){var m=S.inbox.list[+b.dataset.i];if(m)act(b,'replied',{id:m.id,box:m.box},'Marked as replied',loadInbox);},
    clearChat:function(b){act(b,'clearChat',{chatId:b.dataset.id},'Marked as dealt with',loadChats);},
    resend:function(b){act(b,'resendEmail',{id:b.dataset.id},'Sent again',loadEmails);},
    forumAction:function(b){
      var a=b.dataset.a;if(/^remove/.test(a)&&!sure(b,'Tap again to remove'))return;
      act(b,'forumAction',{action:a,id:b.dataset.id},{approvePost:'Approved. It\'s live now',rejectPost:'Turned down',approveGroup:'Group approved',rejectGroup:'Group turned down',removeThread:'Thread removed',removeComment:'Reply removed',removeGalleryPhoto:'Photo removed'}[a]||'Reports cleared',loadForum);
    },
    hide:function(b){if(!sure(b,'Tap again to hide'))return;act(b,'hideItem',{kind:b.dataset.kind,id:b.dataset.id},'Hidden from the forum',loadForum);},
    restore:function(b){act(b,'restoreItem',{kind:b.dataset.kind,id:b.dataset.id},'Showing in the forum again',loadForum);},
    block:function(b){var on=b.dataset.on==='1';if(on&&!sure(b,'Tap again to block'))return;
      act(b,'forumBlock',{memberId:b.dataset.id,blocked:on},on?'Blocked. They can\'t post in the forum now':'Unblocked',loadForum);},
    approveTrader:function(b){act(b,'approveTrader',{id:b.dataset.id},function(r){return (r.name||'Trader')+' approved'+(r.founding?', with a founding place':'');},loadTraders);},
    openBack:function(b){var box=document.querySelector('[data-back="'+CSS.escape(b.dataset.id)+'"]');if(box){box.hidden=!box.hidden;if(!box.hidden)box.querySelector('textarea').focus();}},
    sendBack:function(b){var note=noteIn(b.closest('[data-back]'));if(note.length<4){toast('Write a short note to say what to change');return;}
      act(b,'sendBackTrader',{id:b.dataset.id,note:note},function(r){return 'Sent back to '+(r.name||'them');},loadTraders);},
    traderStatus:function(b){act(b,'traderStatus',{id:b.dataset.id,status:b.dataset.s},b.dataset.s==='paused'?'Paused':'Live again',loadTraders);},
    traderChecked:function(b){act(b,'traderChecked',{id:b.dataset.id},'Marked as checked',loadTraders);},
    acceptAdvert:function(b){
      var box=b.closest('[data-accept]'),pk=box.querySelector('[data-k=package]').value;
      var guides=[].map.call(box.querySelectorAll('input[type=checkbox]:checked:not([data-k])'),function(c){return c.value;});
      act(b,'acceptAdvert',{id:b.dataset.id,package:pk,guides:guides,founding:box.querySelector('[data-k=founding]').checked,amount:box.querySelector('[data-k=amount]').value.replace(/[£,\s]/g,''),note:noteIn(box)},function(r){return r.free?'Free listing added. Put it in the guide by hand. '+(r.business||'They')+' get an email':'Accepted. '+(r.business||'They')+' get an email';},loadTraders);
    },
    declineAdvert:function(b){var note=noteIn(b.closest('[data-accept]'));if(note.length<4){toast('Write a short note to say why');return;}if(!sure(b,'Tap again to decline'))return;
      act(b,'declineAdvert',{id:b.dataset.id,note:note},'Declined. They get an email',loadTraders);},
    approveArtwork:function(b){act(b,'approveArtwork',{id:b.dataset.id,round:+b.dataset.round},'Artwork approved',loadTraders);},
    askForChanges:function(b){var note=noteIn(b.closest('[data-accept]'));if(note.length<4){toast('Write a short note to say what to change');return;}
      act(b,'askForChanges',{id:b.dataset.id,round:+b.dataset.round,note:note},'Sent back for changes',loadTraders);},
    payLink:function(b){act(b,'sendPaymentLink',{id:b.dataset.id},'Payment link sent',loadTraders);},
    paidByHand:function(b){
      var anyway=b.dataset.anyway==='1';if(!anyway&&!sure(b,'Tap again: paid by bank transfer'))return;
      b.disabled=true;
      call('markPaidByHand',{id:b.dataset.id,anyway:anyway}).then(function(r){
        if(r.stuck){b.disabled=false;b.dataset.anyway='1';b.dataset.armed='';b.textContent='Mark as paid anyway';toast(r.message||'Their card link could not be switched off.');return;}
        toast('Marked as paid'+(r.linkLeftOn?'. Switch their card link off in Wix':''));loadTraders();loadHome(true);
      }).catch(function(e){b.disabled=false;b.dataset.armed='';toast(e.message);});
    },
    upload:function(b){var live=b.dataset.a==='live';if(!live&&!sure(b,'Tap again to remove'))return;
      act(b,'upload',{id:b.dataset.id,a:b.dataset.a},live?'Live on Show Day now':'Removed',loadHub);},
    check:function(b){act(b,'check',{id:b.dataset.id,field:b.dataset.f,value:b.dataset.v},null,function(r){var c=rowOf(S.board.checks,'id',r.id);if(c){c[r.field]=r.value;c.lastChecked=r.lastChecked;}drawChecks();});},
    publish:function(b){if(!sure(b,'Tap again to publish'))return;act(b,'publish',{},'Published. The site is live',loadBoard);},
    unpublish:function(b){if(!sure(b,'Tap again to take it offline'))return;act(b,'unpublish',{},'The site is offline',loadBoard);},
    planStatus:function(b){act(b,'planStatus',{id:b.dataset.id,status:b.dataset.s},b.dataset.s==='Departed'?'Done, and added to the log':'Moved to '+b.dataset.s,loadBoard);},
    vote:function(b){act(b,'vote',{id:b.dataset.id},'Vote added',loadBoard);},
    schedule:function(b){act(b,'schedule',{id:b.dataset.id},'Moved to the plans',loadBoard);}
  };
  var RELOAD={home:function(){boot();},members:loadMembers,inbox:loadInbox,chats:loadChats,emails:loadEmails,forum:loadForum,forumQueue:loadForumQueue,traders:loadTraders,hub:loadHub,board:loadBoard};
  document.addEventListener('click',function(e){
    var g=e.target.closest('[data-go]');if(g){pick(g.dataset.go,true);return;}
    var r=e.target.closest('[data-retry]');if(r&&RELOAD[r.dataset.retry]){RELOAD[r.dataset.retry]();return;}
    var b=e.target.closest('[data-do]');if(!b||b.disabled||!DO[b.dataset.do])return;
    e.preventDefault();DO[b.dataset.do](b);
  });
  // the Waiting For Me rows open their tab from the keyboard too
  document.addEventListener('keydown',function(e){var g=e.target.closest&&e.target.closest('[data-go][role=button]');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();pick(g.dataset.go,true);}});

  boot();
})();

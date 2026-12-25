/* Site Admin HQ (15 Dec 2026, control room look and Today 22 Dec 2026). Jack's one admin home on the hidden, members only Wix page /site-admin.
   Inside ukairshowguide.co.uk every request goes by postMessage (source "ukag-hq") to the page code
   velo/page-code/site-admin.js, which checks the action against its list and calls the backend.
   Opened anywhere else (GitHub Pages, a Claude preview) it answers from the made up example data in hq-demo.js.
   The Volunteers tab is the Team Admin (team-admin.js with team-api.js, source "ukag-team"). This file only sets its count.
   Everything that comes from members is escaped with esc() before it goes on the page. */
(function(){
  'use strict';
  var SOURCE='ukag-hq';
  var host='';try{host=document.referrer+' '+(location.ancestorOrigins?[].join.call(location.ancestorOrigins,' '):'');}catch(e){}
  // VIA: opened through admin/command.html, the address the Wix page used before the HQ (see "the older Wix page" below)
  var VIA=window.parent!==window&&/[?&]via=command(&|$)/.test(location.search||'');
  var LIVE=VIA||(window.parent!==window&&/ukairshowguide|wixsite|wixstudio|editorx|wix\.com|filesusr/i.test(host));
  if(VIA)SOURCE='ukag-command';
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
    return VIA?older(action,payload||{}):send(action,payload);
  }
  function send(action,payload){
    return new Promise(function(resolve,reject){
      var id='h'+(++seq);waiting[id]={resolve:resolve,reject:reject};
      try{window.parent.postMessage({source:SOURCE,id:id,action:action,payload:payload||{}},'*');}catch(e){}
      setTimeout(function(){if(waiting[id]){delete waiting[id];reject(new Error('The site admin could not reach the site. Please refresh and try again.'));}},action==='login'?600000:45000);
    });
  }

  /* ---------- the other pages of the site (23 Dec 2026) ----------
     app/admin-bridge.js, on the Wix page around this box, asks my other admin pages for me. That is how one admin has the volunteers, traders,
     adverts, members and chats without any change in Wix. BR.on says whether it is there. bare() is the old state without it. */
  var BR={on:false,open:''},brWait={};
  function bare(){return VIA&&!BR.on;}
  window.addEventListener('message',function(e){
    var m=e.data;if(e.source!==window.parent||!m||m.bridge!=='answer')return;var p=brWait[m.id];if(!p)return;delete brWait[m.id];
    if(m.ok)p.done(m.data);else p.fail(new Error(m.error));
  });
  function through(page,action,payload,wait){
    return new Promise(function(done,fail){
      var id='q'+(++seq)+'-'+Date.now();brWait[id]={done:done,fail:fail};
      window.parent.postMessage({bridge:'ask',id:id,page:page,action:action,payload:payload||{}},SITE);
      setTimeout(function(){if(brWait[id]){delete brWait[id];fail(new Error('This part of the site took too long to answer. Please try again.'));}},wait||150000);
    });
  }
  function hello(n){return through('site','hello',{},700).then(function(d){BR.on=true;BR.open=d.open;},function(){if(n<14)return hello(n+1);});}
  BR.ready=LIVE?hello(0):Promise.resolve();
  // nothing else on the site is opened until the site itself has said this is my admin account
  var letIn,isIn=new Promise(function(done){letIn=done;});
  function other(page,action,payload){return isIn.then(function(){return BR.ready;}).then(function(){if(!BR.on)throw new Error('This part could not connect to the rest of the site. Refresh the page to try again.');return through(page,action,payload);});}

  /* ---------- the older Wix page (22 Dec 2026) ----------
     Until velo/page-code/site-admin.js and velo/backend/hq.web.js are pasted into Wix, /site-admin only knows the old
     Command Centre: one big read ('command') and its own list of actions. This turns that read into the answers the pages
     here expect. Parts it cannot read are left out of the menu and named on Today, never shown as empty. */
  var bigRead=null,bigAt=0;
  function big(){if(!bigRead||Date.now()-bigAt>20000){bigAt=Date.now();bigRead=send('command',{});bigRead.catch(function(){bigRead=null;});}return bigRead;}
  var KIND_OF={removeThread:'thread',removeGalleryPhoto:'photo',removeComment:'comment',clearThreadReports:'thread',clearGalleryReports:'photo',clearCommentReports:'comment'};
  var READ={
    home:function(d){
      if(d.admin===false)return {loggedIn:true,admin:false};
      var f=d.forum||{},t=d.traders||{},h=d.hub||{},c=d.content||{},q=t.queue||[];
      return {loggedIn:true,admin:true,first:'Jack',unansweredDays:60,attention:{forumReports:(f.reported||[]).length,groupsWaiting:f.pendingGroups,traderApplications:t.pending,traderChanges:q.filter(function(x){return !x.isNew;}).length,
        contactUnanswered:(c.questions||[]).filter(function(x){return !x.repliedOn&&x.email;}).length,uploadsWaiting:c.uploadsHeld},
        signups:{members:h.members,week:h.membersWeek,profiles:f.profiles,traders:t.live,tripGroups:h.groups}};
    },
    command:function(d){return d;},
    inbox:function(d){var l=(d.content&&d.content.questions)||[];return {list:l,waiting:l.filter(function(x){return !x.repliedOn&&x.email;}).length};},
    forumMod:function(d){
      function of(k){return ((d.forum&&d.forum.reported)||[]).filter(function(x){return x.kind===k;}).map(function(x){return {id:x.id,title:x.title,body:k==='comment'?x.title:'',authorName:x.by,reportCount:x.reports,reportReasons:x.reasons};});}
      return {pendingPosts:[],pendingGroups:[],reportedThreads:of('thread'),reportedPhotos:of('photo'),reportedComments:of('comment')};
    },
    forumAdmin:function(d){var f=d.forum||{};return {counts:{profiles:f.profiles,threads:f.threads,photos:f.photos,comments:f.comments,likes:f.likes,blocked:null}};},
    traderAdmin:function(d){var t=d.traders||{};return {admin:true,founding:t.founding,
      queue:(t.queue||[]).map(function(x){return {id:x.id,name:x.name,town:x.town,cat:x.category,requestedPlan:x.requestedPlan,isNew:x.isNew,submittedDate:x.submitted,note:x.isNew?'Open Trader Admin to see the whole listing.':'Open Trader Admin to see what they changed before approving.'};}),
      traders:(t.list||[]).map(function(x){var w=(t.queue||[]).filter(function(y){return y.id===x.id;})[0];return {id:x.id,name:x.name,town:x.town,status:x.status,plan:x.plan,founding:x.founding,isNew:x.status==='pending',changes:w&&!w.isNew?[1]:[]};})};},
    adverts:function(){return {admin:true,adverts:[],payments:[],packages:[]};},
    hubAdmin:function(d){var h=d.hub||{};return {counts:{trips:h.trips,mustSee:h.mustSee,hangar:h.hangar,groups:h.groups,groupMessages:h.groupMessages,past:h.past,unread:h.unread,crowd:d.content&&d.content.crowd},tripsByShow:h.tripsByShow||[],uploads:[]};},
    board:function(d){var b=d.board||{};return {admin:true,site:d.site||{},plans:(b.plans||[]),ideas:(b.ideas||[]).filter(function(i){return i.status==='standby';}),log:b.log||[],checks:b.pages||[]};}
  };
  function text(v){return String(v==null?'':v);}
  function first(n){return text(n||'there').split(' ')[0];}
  function ageOf(id){return (window.DESK&&window.DESK.get('ages',{})[id])||'';}
  function forumMembers(){return other('forum','listMembers',{query:'',filter:'all'}).then(function(d){return d.members||[];});}
  // answers built from the other pages, in the shapes the pages here expect
  var OTHER={
    members:function(){
      return Promise.all([forumMembers(),big(),window.TEAMAPI.call('admin').catch(function(){return null;})]).then(function(r){
        var seen={},list=[],hub=r[1].hub||{};
        function add(id,name,email,joined,use,more){if(!id||!name)return;var x=seen[id];if(!x){x=seen[id]={id:id,name:name,email:'',joined:'',lastLogin:null,uses:[]};list.push(x);}if(email)x.email=email;if(joined&&!x.joined)x.joined=joined;if(more)x.more=more;if(x.uses.indexOf(use)<0)x.uses.push(use);}
        r[0].forEach(function(m){add(m.memberId,m.name,'',m.joined,'forum',(m.going||[]).length?'Going to '+m.going.join(', '):m.area||'');});
        var v=(r[2]&&r[2].vols)||{};Object.keys(v).forEach(function(k){add(k,v[k].name,v[k].email,v[k].joined,'volunteers',(v[k].shows||[]).join(', '));});
        var A=[['forum','Airshow Forum'],['volunteers','Volunteers']];
        // the newest accounts are known by name even when they have no forum profile yet
        (hub.newest||[]).forEach(function(m){if(!list.some(function(x){return x.name===m.name;}))list.push({id:'',name:m.name,email:'',joined:m.joined,lastLogin:null,uses:[]});});
        return {partial:true,total:hub.members,week:hub.membersWeek,list:list,weeks:[],areas:A.map(function(a){return {key:a[0],label:a[1],members:list.filter(function(x){return x.uses.indexOf(a[0])>-1;}).length};})};
      });
    },
    myChats:function(){return other('forum','listChats').then(function(d){return {chats:(d.chats||[]).map(function(c){return {memberId:c.memberId,name:c.name,age:ageOf(c.memberId),unread:!!c.unread,last:text(c.last),lastMine:!!c.lastFromMe,at:c.at};})};});},
    myChat:function(p){return other('forum','getChat',p.before?{memberId:p.memberId,before:p.before}:{memberId:p.memberId}).then(function(d){
      return {memberId:p.memberId,name:(d.other&&d.other.name)||'A member',email:'',age:ageOf(p.memberId),more:!!d.more,messages:d.messages||[],why:d.canMessage===false?d.why||'They are not taking messages.':''};});},
    message:function(p){
      var name=p.name||'',body=p.ask?'Hi '+first(name)+', it\'s Jack from the guide. Accounts here are for people aged 18 and over, so I check before I chat. Are you 18 or over? Just reply and tell me. Thanks!':p.body;
      if(!p.ask&&ageOf(p.memberId)!=='adult')return Promise.reject(new Error('Private chat is for 18 and over. Mark them as 18 or over first, or ask them.'));
      return other('forum','sendMessage',{memberId:p.memberId,body:body}).then(function(d){return {sent:true,message:{id:d.id,mine:true,body:body,at:d.at}};});},
    memberAge:function(p){var a=Object.assign({},window.DESK.get('ages',{}));if(p.age)a[p.memberId]=p.age;else delete a[p.memberId];return window.DESK.set('ages',a).then(function(){return {memberId:p.memberId,age:p.age};});},
    chatReports:function(){return other('forum','reportedChats');},
    clearChat:function(p){return other('forum','clearChatReport',p);},
    forumMod:function(){return other('forum','adminOverview');},
    forumAction:function(p){return other('forum','adminAction',p);},
    modSettings:function(){return other('forum','getModSettings');},
    saveModSettings:function(p){return other('forum','saveModSettings',p);},
    forumAdmin:function(){
      return Promise.all([big(),other('forum','listThreads',{}),other('forum','listGallery',{}),forumMembers()]).then(function(r){
        var f=r[0].forum||{};
        return {partial:true,counts:{profiles:f.profiles,threads:f.threads,photos:f.photos,comments:f.comments,likes:f.likes},
          threads:(Array.isArray(r[1])?r[1]:[]).slice().sort(function(a,b){return text(b.created).localeCompare(text(a.created));}).map(function(t){return {id:t.id,title:t.title,by:t.authorName,group:text(t.groupSlug).replace(/-/g,' '),when:t.created,comments:t.commentCount||0,likes:t.likeCount||0,reports:0,pinned:!!t.pinned,locked:!!t.locked};}),
          photos:((r[2]&&r[2].photos)||[]).map(function(p){return {id:p.id,title:p.title,by:p.authorName,when:p.created,url:p.image||p.url||'',reports:0};}),
          profiles:r[3].map(function(m){return {memberId:m.memberId,name:m.name,role:'',blocked:false,joined:m.joined};})};
      });
    },
    traderAdmin:function(){return other('traders','admin');},
    adverts:function(){return other('traders','adverts');},
    emails:function(){return other('traders','adverts').then(function(a){if(a.admin===false)throw new Error('This page is for the site admin only.');var l=(a.emails||[]).map(function(m){return Object.assign({},m,{canRetry:true});});
      return {partial:true,counts:{sentMonth:a.emailsSent,failed:l.filter(function(m){return m.status==='failed'||m.status==='stuck';}).length,held:l.filter(function(m){return m.status==='held';}).length,sending:0},list:l};});}
  };
  [['approveTrader','approve'],['sendBackTrader','sendBack'],['traderStatus','status'],['traderChecked','checked'],['acceptAdvert'],['declineAdvert'],['approveArtwork'],['askForChanges'],['resendEmail'],['sendPaymentLink'],['markPaidByHand']].forEach(function(a){
    OTHER[a[0]]=function(p){return other('traders',a[1]||a[0],p);};
  });
  function older(action,p){
    if(OTHER[action])return BR.ready.then(function(){if(BR.on)return OTHER[action](p);if(action==='memberAge'||action==='modSettings')throw new Error('This part could not connect to the rest of the site.');return oldWay(action,p);});
    return oldWay(action,p);
  }
  function oldWay(action,p){
    if(action==='login')return send('login',{}).then(function(d){bigRead=Promise.resolve(d);bigAt=Date.now();return READ.home(d);});
    if(READ[action])return big().then(function(d){if(d.admin===false&&action!=='home')throw new Error('This page is for the site admin only.');return READ[action](d);});
    var out;
    if(action==='forumAction'&&KIND_OF[p.action||p.a])out=send(/^clear/.test(p.action||p.a)?'clearReports':'hideItem',{kind:KIND_OF[p.action||p.a],id:p.id});
    else if(action==='groupNotice')out=p.check?big().then(function(d){return {audience:p.audience,count:d.hub.members};}):send('notice',{heading:p.heading,body:p.body,link:p.link});
    else if(['replied','approveTrader','sendBackTrader','traderStatus','planStatus','addPlan','vote','schedule','log','check','publish','unpublish'].indexOf(action)>-1)out=send(action,p);
    else return Promise.reject(new Error('Unknown request.'));
    return out.then(function(r){if(!p.check||action==='check')bigRead=null;return r;});
  }
  if(VIA){
    document.documentElement.classList.add('via');
    if(window.TEAMAPI){window.TEAMAPI.LIVE=true;window.TEAMAPI.call=function(a,p){
      // the Volunteers page says what is happening until the team arrives
      var w=$('teamWait'),ask=a==='login'?'admin':a;if(ask==='admin'&&w&&$('adminView').hidden){w.hidden=false;w.textContent='Opening the volunteers. This can take up to 20 seconds.';$('locked').hidden=true;}
      return other('team',ask,p).then(function(d){if(w)w.hidden=true;$('lockBtn').textContent='Try again';return d;},function(e){if(w)w.hidden=true;$('lockBtn').textContent='Try again';throw e;});};}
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
    $('hqBoot').hidden=true;if(menu)menu.close();$('hqApp').hidden=true;$('hqLocked').hidden=false;
    $('hqLockMsg').textContent=msg;$('hqLogin').dataset.retry=retry?'1':'';
    $('hqLogin').firstChild.nodeValue=retry?'Try again ':'Log in ';
  }
  function boot(){
    return call('home').then(openApp).catch(function(e){showLocked((e&&e.message)||'The site admin did not load.',true);});
  }
  function openApp(h){
    if(!h||!h.loggedIn)return showLocked('Log in with my admin account to open the site admin.');
    if(!h.admin)return showLocked('This account is not the site admin. Log out, then log in with my admin account.');
    letIn();$('hqBoot').hidden=true;$('hqLocked').hidden=true;$('hqApp').hidden=false;
    loaded={};S.home=h;renderHome();checkSite();pick(tab,false,true);
  }
  $('hqLogin').addEventListener('click',function(){
    var b=this;if(b.dataset.retry){boot();return;}
    b.disabled=true;call('login').then(function(h){b.disabled=false;openApp(h);}).catch(function(e){b.disabled=false;toast(e.message);});
  });

  // the side menu (side-menu.js draws it from the list in hq-menu.js). Its page buttons carry data-t
  var menu=window.SideMenu($('hqSide'),{groups:window.HQ_MENU.groups,icons:window.HQ_MENU.icons,frame:$('hqApp'),idAttr:'data-t',controls:'t-',
    storageKey:'ukagHqMenu',label:'Site admin sections',showSub:canGo,onPick:function(t,at){if(at)goPage(t,at,true);else pick(t,true);}});
  var tabs=menu.pages();
  // the older Wix connection hides some parts of a page, so the menu leaves those sub items out
  function canGo(t,id){
    var c=document.documentElement.classList;if(!c.contains('via')&&!c.contains('joined'))return true;
    var e=/^tr-/.test(id)?$('trSeg').querySelector('[data-s="'+id.slice(3)+'"]'):$(id),panel=$('t-'+t);
    for(;e&&e!==panel;e=e.parentElement)if(getComputedStyle(e).display==='none')return false;
    return !!e;
  }
  function boxed(){return document.documentElement.classList.contains('boxed');}
  var LOADERS={home:loadHomeTab,members:loadMembers,messages:loadMessages,emails:loadEmails,forum:loadForum,team:function(){},traders:loadTraders,hub:loadHub,pages:loadBoard,board:loadBoard};
  // the sections drawn by hq-more.js
  if(window.HQMORE)window.HQMORE.keys.forEach(function(k){var own=LOADERS[k];LOADERS[k]=function(){var a=own&&own();window.HQMORE.open(k);return a;};});
  function pick(t,scroll,force){
    if(!LOADERS[t]||!tabs.some(function(b){return b.dataset.t===t;}))t='home';tab=t;
    tabs.forEach(function(b){$('t-'+b.dataset.t).hidden=b.dataset.t!==t;});
    try{sessionStorage.setItem('ukagHqTab',t);}catch(e){}
    menu.setCurrent(t);$('hqTitle').textContent=tabs.filter(function(b){return b.dataset.t===t;})[0].querySelector('span').textContent;
    if(force||!loaded[t]){loaded[t]=LOADERS[t]()||true;}else if(window.HQMORE)window.HQMORE.open(t);
    // in the tall Wix box only scrollIntoView can move the page around it
    if(scroll){window.scrollTo(0,0);if(boxed())$('hqTitle').scrollIntoView({block:'nearest'});}
  }
  // brings one part of a page into view, and again once the page's lists have loaded above it
  function bringUp(el,focus,whole){
    // whole: show the box the part sits in, heading first when it is taller than the screen
    var box=whole&&el.closest('.tb,.box')||el;
    var tall=boxed()?Math.min(window.innerHeight,screen.availHeight||window.innerHeight):window.innerHeight;
    function show(){box.scrollIntoView({block:whole&&box.offsetHeight>tall*.7?'start':'center'});}
    show();if(focus)el.focus({preventScroll:true});
    // from the menu, the keyboard carries on from the part, not from the top of the page
    else if(whole){if(!box.hasAttribute('tabindex'))box.tabIndex=-1;box.focus({preventScroll:true});}
    Promise.resolve(loaded[tab]).then(function(){setTimeout(function(){if(document.activeElement===(whole?box:el)||(!focus&&!whole))show();},60);});
  }
  // opens a page, and goes to one part of it when given that part's id. Used by every data-go and by the menu's sub items
  function goPage(t,id,whole){
    pick(t,true);$('hqTitle').focus({preventScroll:true});var at=id&&$(id);
    if(at){if(id==='tr-ads'||id==='tr-apps')$('trSeg').querySelector('[data-s="'+id.slice(3)+'"]').click();bringUp(at,false,whole);}
  }
  // the admin sits in a tall box on the site, so messages show beside the last tap, which is always on screen
  if(LIVE){document.documentElement.classList.add('boxed');document.addEventListener('click',function(e){if(e.clientY)document.documentElement.style.setProperty('--tap',Math.round(e.clientY)+'px');},true);}
  try{tab=sessionStorage.getItem('ukagHqTab')||'home';}catch(e){}
  var hashTab=(location.hash||'').slice(1);if(LOADERS[hashTab])tab=hashTab;

  if(LIVE)$('demoBar').hidden=true;
  $('resetDemo').addEventListener('click',function(){if(window.HQDEMO)window.HQDEMO.reset().then(function(){if(window.HQMORE)window.HQMORE.reset();S={};boot();toast('Example data reset');});});

  /* ---------- today: one list of everything waiting (22 Dec 2026) ----------
     Each part of the site is read by the same loader its own page uses. A loader reports to checked(), and Today redraws.
     A part that fails is named on the page with Try again, so Today never says "all clear" about something it could not read. */
  var HOUR=36e5,DAY=864e5;
  var SOURCES={forumQueue:'the forum reports',chats:'reported chats',dms:'my private chats',inbox:'contact messages',emails:'the emails',team:'the volunteers',traders:'traders and adverts',hub:'programme photos'};
  // programme photos can only be read by the new Wix code, so in the older page they are left out and Today says so
  var SOURCES_ALL=SOURCES;
  if(VIA){
    delete SOURCES_ALL.hub;SOURCES={forumQueue:SOURCES.forumQueue,inbox:SOURCES.inbox,traders:'traders'};
    BR.ready.then(function(){if(!BR.on)return;SOURCES=SOURCES_ALL;document.documentElement.classList.remove('via');document.documentElement.classList.add('joined');menu.refresh();});
  }
  var BAYS={problem:'Reports and problems',people:'People waiting on me',check:'Ready for my decision'},BAY_TAB={problem:'Reports',people:'People',check:'Decisions'};
  var LATE={problem:12*HOUR,people:2*DAY,check:5*DAY};
  var got={},td={tab:'all',late:false,open:''},off={};
  try{off=JSON.parse(localStorage.getItem('ukagHqLater')||'{}')||{};}catch(e){off={};}
  function saveOff(){try{localStorage.setItem('ukagHqLater',JSON.stringify(off));}catch(e){}}
  var WHY={};
  function checked(k,ok,e){got[k]=ok?'ok':'bad';WHY[k]=ok?'':(e&&e.message)||'It did not load.';drawToday();}
  function setDot(id,n){var d=$('d-'+id);if(!d)return;d.hidden=!n;d.textContent=n?num(n):'';}

  // the Volunteers page reads and changes the team itself (team-admin.js), so listen to its answers instead of asking twice
  if(window.TEAMAPI){
    var teamCall=window.TEAMAPI.call;
    window.TEAMAPI.call=function(action,payload){
      var p=teamCall.call(window.TEAMAPI,action,payload);
      p.then(function(d){if(d&&d.vols&&Array.isArray(d.work)&&action!=='me'){S.team=d;checked('team',true);}},function(e){if(action==='admin')checked('team',false,e);});
      return p;
    };
  }
  function loadTeam(){if(!window.TEAMAPI){checked('team',false);return;}window.TEAMAPI.call('admin').catch(function(){});}

  function doBtn(label,attrs,cls){return '<button type="button"'+(cls?' class="'+cls+'"':'')+' '+attrs+'>'+esc(label)+'</button>';}
  function doing(name,id,more){return 'data-do="'+name+'" data-id="'+esc(id)+'"'+(more||'');}
  function goTo(tab,at,label){return doBtn(label||'Open the full page','data-go="'+tab+'"'+(at?' data-at="'+at+'"':''));}
  function sentence(t){t=String(t||'').trim();return t&&!/[.!?]$/.test(t)?t+'.':t;}

  function todayItems(){
    var l=[],m=S.mod||{},sinceInbox=Date.now()-((S.home&&S.home.unansweredDays)||60)*DAY;
    function add(id,bay,kind,title,text,when,o){o=o||{};l.push({id:id,bay:bay,kind:kind,title:title||'Untitled',text:String(text||''),when:when||'',img:o.img||'',main:o.main,more:o.more||'',full:o.full||'',alarm:!!o.alarm});}
    function forum(action,id){return doing('forumAction',id,' data-a="'+action+'"');}
    (S.chats||[]).forEach(function(c){
      var names=(c.people||[]).map(function(p){return p.name;}).join(' and ');
      add('chat:'+c.id,'problem','Private chat, reported',names,(c.reportedBy?c.reportedBy+' reported it. ':'')+(c.reason||''),c.at,{alarm:true,main:doBtn('Read the report','data-td="open"','btn red'),
        full:'<p class="txt">'+((c.messages||[]).map(function(x){return esc(x.from)+': '+esc(x.body);}).join('\n')||'No messages to show.')+'</p>',more:doBtn('Dealt with',doing('clearChat',c.id),'go')+goTo('messages','chatReports')});
    });
    [['reportedThreads','Forum thread','removeThread','clearThreadReports'],['reportedPhotos','Forum photo','removeGalleryPhoto','clearGalleryReports'],['reportedComments','Forum reply','removeComment','clearCommentReports']].forEach(function(k){
      (m[k[0]]||[]).forEach(function(x){var r=(x.reportReasons||[]).slice(-3).join(', '),reply=k[0]==='reportedComments';
        add('fm:'+x.id,'problem',k[1]+(x.reportCount?', '+plural(x.reportCount,'report'):', reported'),reply?'Reply by '+(x.authorName||'a member'):x.title,(x.authorName&&!reply?'By '+x.authorName+'. ':'')+(r?'Reported for: '+r+'. ':'')+(x.body||''),x.reportedAt||x.created||'',
          {alarm:true,img:wixImage(x.url||x.photo||''),main:doBtn('Remove it',forum(k[2],x.id),'btn red'),more:doBtn('Keep it',forum(k[3],x.id),'go')+goTo('forum','fmQueue')});
      });
    });
    ((S.hub&&S.hub.uploads)||[]).forEach(function(u){var flag=u.status==='Reported';
      add('up:'+u.id,flag?'problem':'check',flag?'Programme photo, flagged by '+plural(u.reports||1,'person','people'):'Programme photo, held',u.title||'Programme photo',[u.show,u.note||u.checks].filter(Boolean).join('. '),u.when,
        {alarm:flag,img:wixImage(u.url),main:flag?doBtn('Remove it',doing('upload',u.id,' data-a="remove"'),'btn red'):doBtn('Put it live',doing('upload',u.id,' data-a="live"'),'btn'),
         more:(flag?doBtn('Put it live',doing('upload',u.id,' data-a="live"'),'go'):doBtn('Remove it',doing('upload',u.id,' data-a="remove"'),'no'))+goTo('hub','hubUploads')});
    });
    ((S.emails&&S.emails.list)||[]).filter(function(e){return e.canRetry;}).forEach(function(e){
      add('em:'+e.id,'problem','Email, '+String(MAIL_WORD[e.status]||e.status).toLowerCase(),e.title||e.kind,sentence(e.error)+' '+(e.toJack?'It was to me.':e.toEmail?'To '+e.toEmail+'.':''),e.date,{main:doBtn('Send it again',doing('resend',e.id),'btn'),more:goTo('emails','mailList')});
    });
    ((S.inbox&&S.inbox.list)||[]).forEach(function(x,i){
      if(x.repliedOn||!(new Date(x.when).getTime()>=sinceInbox))return;
      add('in:'+x.box+x.id,'people','Contact form'+(x.topic?', '+x.topic:''),x.name||'A visitor',x.message,x.when,{full:x.email?'':'<p class="txt mute">No email address was left, so I cannot reply to this one.</p>',
        main:x.email?'<a class="btn" href="#" data-reply="'+i+'">Reply by email</a>':doBtn('Mark as read','data-do="replied" data-i="'+i+'"','btn'),more:(x.email?doBtn('Mark as replied','data-do="replied" data-i="'+i+'"','go'):'')+goTo('messages','inbox')});
    });
    ((S.dms&&S.dms.chats)||[]).forEach(function(c){if(!c.unread)return;var y=c.age==='young';
      add('dm:'+c.memberId,'people',y?'Message from someone under 18':'Private message',c.name,c.last,c.at,{main:doBtn(y?'Read it':'Read and reply','data-open-chat="'+esc(c.memberId)+'"','btn'),full:y?'<p class="txt mute">They are under 18, so there is no private chat.</p>':'',more:goTo('messages','chatBox')});
    });
    var t=S.team||{vols:{},work:[]},KIND=(window.TEAM&&window.TEAM.KIND)||{};
    Object.keys(t.vols).forEach(function(k){var v=t.vols[k];if(!v||v.status!=='waiting')return;
      add('vol:'+k,'people','Volunteer sign up',v.name+' wants to join the team',[(v.roles||[]).join(', '),(v.shows||[]).join(', '),v.applied].filter(Boolean).join('. '),v.joined,{main:goTo('team','suList','Read and decide').replace('<button','<button class="btn"')});
    });
    t.work.forEach(function(w){if(['sent','checking','removal'].indexOf(w.st)<0)return;var v=t.vols[w.v]||{},down=w.st==='removal',kind=KIND[w.k]||'Work';
      add('wk:'+w.id,'check',down?'Volunteer asks to take down':'Volunteer work, '+kind.toLowerCase()+(w.st==='checking'?', I am checking it':''),w.title+(w.n>1?', '+w.n+' files':''),'From '+(v.name||'a volunteer')+(w.show?' for '+w.show:'')+'. '+(w.text||''),w.at,
        {img:wixImage((w.imgs||[])[0]),main:goTo('team','queue',down?'Look at it':'Check it').replace('<button','<button class="btn"')});
    });
    (m.pendingPosts||[]).forEach(function(p){
      add('po:'+p.id,'check',p.heldFor==='words'?'Post held by the word filter':p.heldFor==='links'?'Post held, it has a link':'First post by a new member',p.type==='comment'?'Reply in '+(p.threadTitle||'a thread'):p.title,(p.authorName||'A member')+': '+(p.body||''),p.created,{main:doBtn('Approve',forum('approvePost',p.id),'btn'),more:doBtn('Turn down',forum('rejectPost',p.id),'no')+goTo('forum','fmQueue')});
    });
    (m.pendingGroups||[]).forEach(function(g){
      add('gr:'+g.id,'check','Forum group idea',g.title,'Suggested by '+(g.requestedByName||'a member')+'. '+(g.description||''),g.created||'',{main:doBtn('Approve',forum('approveGroup',g.id),'btn'),more:doBtn('Turn down',forum('rejectGroup',g.id),'no')+goTo('forum','fmQueue')});
    });
    ((S.traders&&S.traders.queue)||[]).forEach(function(x){
      add('tr:'+x.id,'check',x.isNew?'New trader':'Trader, listing changes',x.name,[CAT[x.cat]||x.cat,x.town,x.isNew?x.about:''].filter(Boolean).join('. '),x.submittedDate,{main:doBtn('Look at it','data-td="open"','btn'),full:traderCard(x),more:goTo('traders','tr-apps')});
    });
    ((S.adverts&&S.adverts.adverts)||[]).forEach(function(b){if(b.stage!=='new'&&b.stage!=='artwork')return;
      add('ad:'+b.id,'check',b.stage==='new'?'New advert booking':'Advert artwork to check',b.business,[b.category,b.message||(b.artwork&&b.artwork.headline)].filter(Boolean).join('. '),b.submittedDate,{img:wixImage(((b.artwork||{}).images||[])[0]),main:doBtn('Look at it','data-td="open"','btn'),full:advertCard(b),more:goTo('traders','tr-ads')});
    });
    var now=Date.now(),rank={problem:0,people:1,check:2};
    l.forEach(function(x){var t=x.when?new Date(x.when).getTime():NaN;x.age=isNaN(t)?0:now-t;x.wait=isNaN(t)?'':waited(x.age);x.late=x.age>LATE[x.bay];x.off=off[x.id]>now;});
    return l.sort(function(a,b){return rank[a.bay]-rank[b.bay]||(b.alarm-a.alarm)||b.age-a.age;});
  }
  function waited(ms){return ms<HOUR?'Just in':ms<DAY?plural(Math.floor(ms/HOUR),'hour'):plural(Math.floor(ms/DAY),'day');}

  function row(x){
    var open=td.open===x.id,acts=x.main;
    if(td.tab==='off')acts=doBtn('Bring it back','data-td="back"','btn');
    var id=' data-item="'+esc(x.id)+'"';
    return '<article class="rw'+(x.img?' has-img':'')+(open?' open':'')+'"'+id+'><div class="rw-m"><p class="rw-k'+(x.bay==='problem'?' bad':'')+'">'+esc(x.kind)+'</p><h4><button type="button" data-td="open" aria-expanded="'+open+'">'+esc(x.title)+'</button></h4>'+(open?'':'<p class="rw-t">'+esc(x.text)+'</p>')+'</div>'+
      (x.img?'<img class="rw-i" src="'+esc(x.img)+'" alt="" loading="lazy">':'')+
      '<div class="rw-w">'+(td.tab==='off'?'Back '+esc(date(off[x.id])):esc(x.wait)+(x.late?'<b>Late</b>':''))+'</div><div class="rw-a">'+acts+'<button type="button" class="link" data-td="open" aria-expanded="'+open+'">'+(open?'Close':'More')+'<span class="sr"> about '+esc(x.title)+'</span></button></div>'+
      (open?'<div class="rw-x">'+(x.text&&!/class="card"/.test(x.full)?'<p class="txt">'+esc(x.text)+'</p>':'')+x.full+'<div class="acts">'+x.more+(td.tab==='off'?'':doBtn('Put it off until tomorrow','data-td="later" data-days="1"')+(x.bay==='problem'?'':doBtn('Put it off for a week','data-td="later" data-days="7"')))+'</div></div>':'')+'</article>';
  }
  function drawToday(){
    var board=$('tdBoard');if(!board||!S.home)return;
    var all=todayItems(),here=all.filter(function(x){return !x.off;}),put=all.filter(function(x){return x.off;}),late=here.filter(function(x){return x.late;}),alarm=here.filter(function(x){return x.alarm;});
    var keys=Object.keys(SOURCES),busy=keys.filter(function(k){return !got[k];}),bad=keys.filter(function(k){return got[k]==='bad';});
    if(td.late&&!late.length)td.late=false;if(td.tab==='off'&&!put.length)td.tab='all';
    var list=td.late?late:here,shown=td.tab==='off'?put:td.tab==='all'?list:list.filter(function(x){return x.bay===td.tab;});
    // the banner
    var h=new Date().getHours();
    $('hqDate').textContent=new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).replace(',','');
    $('hqHello').textContent=(h<12?'Good morning':h<18?'Good afternoon':'Good evening')+(S.home.first?', '+S.home.first:'');
    $('hqLine').textContent=busy.length?'Checking what needs me.':here.length?(alarm.length?plural(alarm.length,'report')+' from people '+(alarm.length===1?'comes':'come')+' first. ':'No reports from people. ')+(late.length?plural(late.length,'thing has','things have')+' waited too long.':'Nothing has waited too long.'):bad.length?'Some parts of the site did not answer.':'Nothing is waiting for me.';
    $('hqStart').innerHTML=(here.length?doBtn('Start with the first one','data-td="first"','btn red'):'')+(late.length?doBtn(td.late?'Show everything':'Show only the late ones','data-td="late"','link'):'');
    // the list, keeping anything half written in the open row
    var old=board.querySelector('.rw-x'),kept=old?[].map.call(old.querySelectorAll('input,select,textarea'),function(f){return f.type==='checkbox'?f.checked:f.value;}):[],was=old&&old.closest('.rw').dataset.item,focus=old&&old.contains(document.activeElement)?[].indexOf.call(old.querySelectorAll('input,select,textarea'),document.activeElement):-1;
    var tabs=[['all','Everything',list.length]].concat(Object.keys(BAYS).map(function(k){return [k,BAY_TAB[k],list.filter(function(x){return x.bay===k;}).length];}));
    if(put.length)tabs.push(['off','Put off',put.length]);
    var scroll=board.querySelector('.jump');scroll=scroll?scroll.scrollLeft:0;
    board.innerHTML='<header><h2 tabindex="-1">'+(list.length?plural(list.length,td.late?'late thing needs me':'thing needs me',td.late?'late things need me':'things need me'):busy.length?'Checking the site':'Nothing needs me')+'</h2>'+(busy.length?'<p>Still checking '+esc(SOURCES[busy[0]])+'</p>':doBtn('Check again','data-td="again"','link'))+'</header>'+
      (bad.length?'<p class="oops" role="alert">I could not check '+esc(bad.map(function(k){return SOURCES[k];}).join(', '))+'. '+esc(WHY[bad[0]]||'')+' '+doBtn('Try again','data-td="retry"')+'</p>':'')+
      '<div class="jump" role="group" aria-label="Show">'+tabs.map(function(t){return '<button type="button" data-tab="'+t[0]+'" aria-pressed="'+(td.tab===t[0])+'">'+t[1]+' <span>'+num(t[2])+'</span></button>';}).join('')+'</div>'+
      (shown.length?(td.tab==='all'?Object.keys(BAYS).map(function(k){var g=shown.filter(function(x){return x.bay===k;}),first=g.slice(0,3);if(!g.length)return '';
          var op=g.filter(function(x){return x.id===td.open;})[0];if(op&&first.indexOf(op)<0)first.push(op);
          return '<section class="bay"><div class="bay-h"><h3>'+BAYS[k]+'</h3>'+(g.length>3?'<button type="button" class="link" data-tab="'+k+'">See all '+num(g.length)+'</button>':'')+'</div>'+first.map(row).join('')+'</section>';}).join(''):shown.map(row).join('')):
        '<p class="empty" style="padding:22px 20px">'+(busy.length?'Checking the rest of the site.':bad.length?'Nothing else is waiting in the parts I could check.':'All clear. Nothing here is waiting for me.')+'</p>')+
      '<footer><span>Late means a report after 12 hours, a person after 2 days or a decision after 5 days.</span><span>Live. Last checked at '+new Date(lastCheck||Date.now()).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})+'</span></footer>';
    board.querySelector('.jump').scrollLeft=scroll;
    var x=board.querySelector('.rw-x');
    if(x&&kept.length&&was===td.open){var f=x.querySelectorAll('input,select,textarea');if(f.length===kept.length){[].forEach.call(f,function(e,i){if(e.type==='checkbox')e.checked=kept[i];else e.value=kept[i];});if(focus>-1)f[focus].focus({preventScroll:true});}}
    // the menu counts
    if(bare()){setDot('home',here.length);setDot('messages',S.home.attention.contactUnanswered);setDot('forum',all.filter(function(i){return /^fm:/.test(i.id);}).length);setDot('traders',all.filter(function(i){return /^tr:/.test(i.id);}).length);return;}
    var a=S.home.attention||{},n=function(re,back){var c=all.filter(function(i){return re.test(i.id);}).length;return c||back||0;};
    setDot('home',here.length);
    setDot('messages',got.inbox&&got.chats&&got.dms?n(/^(in|chat|dm):/):a.contactUnanswered);setDot('emails',got.emails==='ok'?n(/^em:/):a.emailsFailed);
    setDot('forum',got.forumQueue==='ok'?n(/^(fm|po|gr):/):(a.forumReports||0)+(a.groupsWaiting||0));setDot('team',got.team==='ok'?n(/^(vol|wk):/):(a.volunteerSignups||0)+(a.volunteerWork||0));
    setDot('traders',got.traders==='ok'&&S.traders?n(/^(tr|ad):/):(a.traderApplications||0)+(a.traderChanges||0)+(a.advertBookings||0));setDot('hub',got.hub==='ok'&&S.hub?n(/^up:/):a.uploadsWaiting);if(window.HQMORE)window.HQMORE.today();
  }
  // the live feed: while Today is on screen it checks again by itself every two minutes, and when I come back to it
  var lastCheck=0;
  function feed(){
    if(document.hidden||(window.HQMORE&&window.HQMORE.quiet())||tab!=='home'||!S.home||Date.now()-lastCheck<110000)return;
    lastCheck=Date.now();loadHome(true).then(function(){checkSite(null,true);});
  }
  setInterval(feed,15000);document.addEventListener('visibilitychange',function(){if(!document.hidden&&Date.now()-lastCheck>20000){lastCheck=0;feed();}});
  // reads every part once. Traders and programme photos are only read when the site says something is waiting there
  function checkSite(only,quiet){
    if(VIA&&!only)bigRead=bigAt&&Date.now()-bigAt<4000?bigRead:null;
    var a=(S.home&&S.home.attention)||{},want=function(k){return !only||only.indexOf(k)>-1;};
    if(!quiet)Object.keys(SOURCES).forEach(function(k){if(want(k))delete got[k];});lastCheck=Date.now();
    if(want('forumQueue'))loadForumQueue();if(want('chats'))loadChats();if(want('dms'))loadMyChats(true);if(want('inbox'))loadInbox();if(want('emails'))loadMailList();
    if(want('team'))loadTeam();
    if(want('traders')){if(a.traderApplications===0&&a.traderChanges===0&&a.advertBookings===0&&!S.traders)got.traders='ok';else loadTraders();}
    if(want('hub')&&SOURCES.hub){if(a.uploadsWaiting===0&&!S.hub)got.hub='ok';else loadHub();}
    drawToday();
  }
  document.addEventListener('click',function(e){
    var t=e.target.closest('#t-home [data-tab]');
    if(t){td.tab=t.dataset.tab;td.open='';drawToday();var sel=$('tdBoard').querySelector('.jump [aria-pressed=true]');if(sel){sel.parentNode.scrollLeft=sel.offsetLeft-sel.parentNode.offsetLeft-20;sel.focus({preventScroll:true});}if(!t.closest('.jump'))$('tdBoard').scrollIntoView({block:'start'});return;}
    var b=e.target.closest('#t-home [data-td]');if(!b)return;var k=b.dataset.td,r=b.closest('.rw'),id=r&&r.dataset.item;
    if(k==='open'){td.open=td.open===id?'':id;drawToday();var n=board(id);if(n)n.querySelector('h4 button').focus({preventScroll:true});return;}
    if(k==='first'){var f=todayItems().filter(function(x){return !x.off&&(!td.late||x.late);})[0];if(!f)return;td.tab='all';td.open=f.id;drawToday();var o=board(f.id);if(o){o.querySelector('h4 button').focus({preventScroll:true});o.scrollIntoView({block:'center'});}return;}
    if(k==='late'){td.late=!td.late;td.tab='all';td.open='';drawToday();$('tdBoard').querySelector('h2').focus({preventScroll:true});return;}
    if(k==='later'){var d=new Date();d.setDate(d.getDate()+ +b.dataset.days);d.setHours(6,0,0,0);off[id]=d.getTime();saveOff();td.open='';drawToday();toast('Put off until '+date(d)+'. It is under Put off');return;}
    if(k==='back'){delete off[id];saveOff();drawToday();toast('Back on the list');return;}
    if(k==='retry'){checkSite(Object.keys(SOURCES).filter(function(s){return got[s]==='bad';}));return;}
    if(k==='again'){loadHome().then(function(){checkSite();});loadHomeTab();}
  });
  function board(id){return $('tdBoard').querySelector('[data-item="'+CSS.escape(id)+'"]');}

  function renderHome(){
    var s=S.home.signups||{};
    var rows=[['Members',s.members],['New in 30 days',s.month],['Forum profiles',s.profiles],['Volunteers',s.volunteers],['Live traders',s.traders],['Advert bookings',s.adverts],['Trip groups',s.tripGroups]];
    $('homeSignups').innerHTML=rows.map(function(r){return '<div><span>'+esc(r[0])+'</span><b>'+num(r[1])+'</b></div>';}).join('');
    drawNotes();drawToday();
  }
  function drawNotes(){
    var s=(S.home&&S.home.signups)||{},t=(S.command&&S.command.traffic)||null,site=(S.command&&S.command.site)||{},a=(S.home&&S.home.attention)||{},l=[];
    if(s.week!=null)l.push([bare()?'<b>'+plural(s.week,'new member')+' this week</b>':doBtn(plural(s.week,'new member')+' this week','data-go="members"','link'),num(s.members)+' members in all']);
    if(t&&t.known)l.push(['<b>'+num(t.TOTAL_SESSIONS?t.TOTAL_SESSIONS.total:null)+' visits in 30 days</b>','From Wix Analytics, '+num(t.TOTAL_UNIQUE_VISITORS?t.TOTAL_UNIQUE_VISITORS.total:null)+' visitors']);
    else if(S.command)l.push(['<b>Visits are not available</b>',(t&&t.note)||'Wix did not send any figures.']);
    if(site.known)l.push([doBtn(site.live?'The site is live':'The site is offline','data-go="pages"','link'),'Publishing is on the Pages page']);
    if(window.HQMORE&&window.HQ.S)l=window.HQMORE.notes().concat(l);
    if(VIA&&a.uploadsWaiting)l.push(['<b>'+plural(a.uploadsWaiting,'programme photo')+' held</b>','Open them in the Wix CMS, under ShowDayProgrammes, until the new Wix code is in.']);
    if(bare())l.push(['<b>Still joining up</b>','Volunteers, members, chats, traders and emails are not connected yet.']);
    $('homeNotes').innerHTML=l.map(function(x){return '<li>'+x[0]+'<span>'+esc(x[1])+'</span></li>';}).join('')||'<li class="mute">Loading</li>';
  }
  // after any action: fresh counts for the menu and Today
  function loadHome(quiet){return call('home').then(function(h){if(h&&h.admin){S.home=h;renderHome();}}).catch(function(e){if(!quiet)toast(e.message);});}
  function loadHomeTab(){
    call('command').then(function(c){
      S.command=c;drawNotes();
      var nw=(c.hub&&c.hub.newest)||[];
      $('homeNewest').innerHTML=nw.length?nw.slice(0,6).map(function(m){return '<li><b>'+esc(m.name)+'</b><small>'+esc(ago(m.joined))+'</small></li>';}).join(''):'<li class="mute">No members yet.</li>';
      var fa=(c.forum&&c.forum.activity)||[];
      $('homeForum').innerHTML=fa.length?fa.slice(0,6).map(function(f){return '<li><div><b>'+esc(f.title||'Untitled')+'</b><small>'+esc(f.kind)+' by '+esc(f.by||'a member')+'</small></div><small>'+esc(ago(f.when))+'</small></li>';}).join(''):'<li class="mute">Nothing posted yet.</li>';
    }).catch(function(){$('homeNewest').innerHTML=$('homeForum').innerHTML='<li><span>This did not load. <button type="button" class="link" data-retry="home">Try again</button></span></li>';});
    loadNextShows();
  }
  // the next shows come from the calendar page on the site, so they change when it does
  function loadNextShows(){
    if(S.shows){drawNextShows();return;}
    fetch('../uk-airshow-calendar.html').then(function(r){if(!r.ok)throw 0;return r.text();}).then(function(t){
      var m=/var D=(\[\[[\s\S]*?\]\]);/.exec(t),y=/new Date\((20\d\d),4\+d\[0\],d\[1\]\)/.exec(t);if(!m||!y)throw 0;
      S.shows=JSON.parse(m[1]).map(function(d){return {start:new Date(+y[1],4+d[0],d[1]),end:new Date(+y[1],4+d[2],d[3],23,59),name:String(d[6]),venue:String(d[7])};});drawNextShows();if(window.HQMORE)window.HQMORE.today();
    }).catch(function(){$('nextShows').innerHTML='<li class="mute" style="display:block">The calendar did not load just now.</li>';});
  }
  function drawNextShows(){
    var now=new Date(),l=S.shows.filter(function(s){return s.end>=now;}).sort(function(a,b){return a.start-b.start;}).slice(0,5),days=l[0]?Math.ceil((l[0].start-now)/DAY):0;
    $('nextDays').textContent=days>0?plural(days,'day')+' to go':'';
    $('nextShows').innerHTML=l.map(function(s){return '<li><time><b>'+s.start.getDate()+'</b>'+s.start.toLocaleDateString('en-GB',{month:'short'})+'</time><div><b>'+esc(s.name)+'</b><span>'+esc(s.venue)+'</span></div></li>';}).join('')||'<li class="mute" style="display:block">No more shows on this year\'s calendar.</li>';
  }

  /* ---------- members ---------- */
  var memF='all',memQ='';
  function loadMembers(){
    loading($('memTop'),VIA?'Opening the members. This can take up to 20 seconds.':'Loading members');$('memList').innerHTML='';
    return call('members').then(function(m){S.members=m;renderMembers();}).catch(function(e){oops($('memTop'),e,'members');});
  }
  function renderMembers(){
    var m=S.members;
    if(m.partial)$('memTop').innerHTML=tiles([[m.total,'Members'],[m.week,'New this week'],[m.list.length,'Listed here']])+'<p class="mute" style="margin:-8px 0 0">Listed here are forum members who show on the members page, and every volunteer. <a href="'+DASH+'/home" target="_blank" rel="noopener">Every account is in the Wix dashboard</a>, under Members.</p>';
    else $('memTop').innerHTML=tiles([[m.total,'Members'],[m.week,'New this week'],[m.month,'New in 30 days'],[m.none,'Not using any part yet',false,'var(--purple)']])+
      '<div class="cols even"><div class="box"><h3 class="h3">Sign ups each week</h3>'+weeks(m.weeks||[])+'</div>'+
      '<div class="box" style="--bc:var(--purple)"><h3 class="h3">Which parts they use</h3>'+bars((m.areas||[]).map(function(a){return {name:a.label,count:a.members};}),m.total)+'</div></div>'+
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
    $('memList').innerHTML=shown.length?'<div class="scroll"><table class="tbl stackable"><thead><tr><th>Member</th><th>Joined</th>'+(m.partial?'':'<th>Last log in</th>')+'<th>Uses</th><th></th></tr></thead><tbody>'+
      shown.map(function(x){return '<tr><td><span class="nm">'+esc(x.name)+'</span><small>'+esc(x.email)+'</small>'+(x.more?'<small>'+esc(x.more)+'</small>':'')+'</td><td class="num"><span class="lbl">Joined </span>'+esc(date(x.joined,true))+'</td>'+(m.partial?'':'<td class="num"><span class="lbl">Last log in </span>'+esc(x.lastLogin?ago(x.lastLogin):'not yet')+'</td>')+'<td>'+
        (x.uses.length?x.uses.map(function(k){return '<span class="ptag">'+esc(AREA_NAME[k]||k)+'</span>';}).join(''):'<small>Nothing yet</small>')+'</td><td><div class="acts">'+(x.id?'<button type="button" data-open-chat="'+esc(x.id)+'">Message</button>':'')+'</div></td></tr>';}).join('')+'</tbody></table></div>'+
      (list.length>shown.length?'<p class="mute" style="margin:10px 0 0;font-size:15px">Showing 150 of '+num(list.length)+'. Search to find someone.</p>':'')
      :empty(q?'Nobody matches that search.':'Nobody here yet.');
  }
  $('memSearch').addEventListener('input',function(){memQ=this.value.trim();drawMemberList();});
  $('memFilt').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;memF=b.dataset.f;filt(this,b);drawMemberList();});

  /* ---------- messages ---------- */
  var inF='waiting';
  function loadMessages(){var ready=Promise.all([loadMyChats(),loadInbox(),loadChats()]);if(!S.members)call('members').then(function(m){S.members=m;if($('dmFind').value)drawChatList();}).catch(function(){});return ready;}
  function loadInbox(){loading($('inbox'),'Loading messages');return call('inbox').then(function(r){S.inbox=r;drawInbox();checked('inbox',true);}).catch(function(e){oops($('inbox'),e,'inbox');checked('inbox',false,e);});}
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
  document.addEventListener('click',function(e){
    var r=e.target.closest('[data-reply]');if(!r)return;var m=S.inbox.list[+r.dataset.reply];if(!m){e.preventDefault();return;}
    r.href=replyLink(m);
    toast('Email opened. Tap Mark as replied once it has gone');
  });
  $('inFilt').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;inF=b.dataset.f;filt(this,b);if(S.inbox)drawInbox();});

  function loadChats(){
    loading($('chatReports'),'Loading');
    return call('chatReports').then(function(list){
      list=S.chats=Array.isArray(list)?list:[];
      $('chatReports').innerHTML=list.length?list.map(function(c){
        var last=(c.messages||[]).slice(-3);
        return '<article class="card" style="--cc:var(--red)"><div class="top"><h4>Chat between '+esc((c.people||[]).map(function(p){return p.name;}).join(' and '))+'</h4>'+pill('Reported','var(--red)')+'</div>'+
          '<p class="meta">Reported by '+esc(c.reportedBy||'a member')+', '+esc(ago(c.at))+'</p>'+(c.reason?'<p class="why">'+esc(c.reason)+'</p>':'')+
          (last.length?'<div class="txt">'+last.map(function(m){return esc(m.from)+': '+esc(m.body);}).join('\n')+'</div>':'')+
          '<div class="acts"><button type="button" data-do="clearChat" data-id="'+esc(c.id)+'">Dealt with</button></div></article>';
      }).join(''):empty('No reported chats.');
      checked('chats',true);
    }).catch(function(e){oops($('chatReports'),e,'chats');checked('chats',false,e);});
  }

  /* ---------- my private chats (22 Dec 2026) ----------
     The same chats members already have on the forum, seen from my side. Only chats my own account is in.
     Private chat is for 18 and over. Under 18s can only email me. The backend refuses anything else, whatever this page shows. */
  var CH={id:'',name:'',email:'',age:'',msgs:[],more:false,loaded:false,busy:false,error:'',f:'all',draft:{}};
  function loadMyChats(quiet){
    if(!quiet&&!S.dms)loading($('chList'),'Loading chats');
    return call('myChats').then(function(r){S.dms=r;$('chOff').hidden=true;$('chatBox').hidden=false;drawChatList();checked('dms',true);}).catch(function(e){
      // the Wix half of chat goes in by hand, so until then say so plainly instead of showing an error
      if(e&&e.message==='Unknown request.'){S.dms=null;$('chOff').hidden=false;$('chatBox').hidden=true;checked('dms',true);return;}
      if(!S.dms)oops($('chList'),e,'dms');checked('dms',false,e);
    });
  }
  function chatRow(id,name,small,when,unread,age){
    return '<li><button type="button" class="ch-r'+(unread?' new':'')+'" data-chat="'+esc(id)+'" aria-current="'+(CH.id===id)+'"><b>'+esc(name)+(unread?'<span class="sr">, new message</span>':'')+'</b><time>'+esc(when)+'</time><span>'+(age==='young'?'Under 18, access off':esc(small))+'</span></button></li>';
  }
  function drawChatList(){
    var q=$('dmFind').value.trim().toLowerCase(),list=(S.dms&&S.dms.chats)||[],un=list.filter(function(c){return c.unread;}).length,h='';
    $('chUn').textContent=un?num(un):'';
    var shown=list.filter(function(c){return (CH.f==='all'||c.unread||c.memberId===CH.id)&&(!q||c.name.toLowerCase().indexOf(q)>-1);});
    h=shown.map(function(c){return chatRow(c.memberId,c.name,(c.lastMine?'Me: ':'')+c.last,ago(c.at),c.unread,c.age);}).join('');
    if(q.length>1){
      var have=list.map(function(c){return c.memberId;}),more=((S.members&&S.members.list)||[]).filter(function(m){return have.indexOf(m.id)<0&&(m.name+' '+m.email).toLowerCase().indexOf(q)>-1;}).slice(0,8);
      h+=(more.length?'<li class="ch-h">Start a new chat</li>'+more.map(function(m){return chatRow(m.id,m.name,m.email,'',false,'');}).join(''):'')||'';
      if(!h)h='<li class="mute ch-n">'+(S.members?'Nobody by that name.':'Members are still loading.')+'</li>';
    }
    $('chList').innerHTML='<ul>'+(h||'<li class="mute ch-n">'+(CH.f==='all'?'No chats yet. Type a name above to start one.':'Nothing unread.')+'</li>')+'</ul>';
  }
  function openChat(id,name){
    keepDraft();CH.id=id;CH.name=name||'';CH.msgs=[];CH.loaded=false;CH.error='';CH.age='';$('chatBox').classList.add('open');
    drawChatList();drawChat();return readChat(true);
  }
  function readChat(first){
    var id=CH.id;if(!id)return Promise.resolve();
    return call('myChat',{memberId:id}).then(function(r){
      if(CH.id!==id)return;
      var old=CH.msgs,seen={},was=JSON.stringify([CH.age,CH.loaded,old.map(function(m){return m.id;})]);
      r.messages.forEach(function(m){seen[m.id]=1;});
      // a quiet check keeps the older messages I have opened, and any that are still sending or did not send
      var from=r.messages.length?new Date(r.messages[0].at).getTime():Infinity;
      CH.msgs=first?r.messages:old.filter(function(m){return !m.tmp&&!seen[m.id]&&new Date(m.at).getTime()<from;}).concat(r.messages,old.filter(function(m){return m.tmp;}));
      if(first)CH.more=r.more;
      CH.name=r.name;CH.email=r.email;CH.age=r.age;CH.why=r.why||'';CH.loaded=true;CH.error='';
      ((S.dms&&S.dms.chats)||[]).forEach(function(c){if(c.memberId===id){if(c.unread){c.unread=false;drawToday();}c.age=r.age;}});
      if(first||was!==JSON.stringify([CH.age,true,CH.msgs.map(function(m){return m.id;})])){drawChatList();if(first||!$('chIn')||was.indexOf(JSON.stringify(CH.age))!==1)drawChat();else drawMsgs(true);}
    }).catch(function(e){if(CH.id===id&&first){CH.error=e.message;drawChat();}});
  }
  function keepDraft(){var t=$('chIn');if(t&&CH.id)CH.draft[CH.id]=t.value;}
  function firstName(n){return String(n||'them').split(' ')[0];}
  function msgsHtml(){
    if(!CH.msgs.length)return '<p class="mute">No messages between us yet.</p>';
    var day='';
    return (CH.more?'<button type="button" class="link" data-ch="older">Show earlier messages</button>':'')+CH.msgs.map(function(m,i){
      var d=new Date(m.at),k=d.toDateString(),h=k===day?'':'<p class="ch-d">'+(k===new Date().toDateString()?'Today':d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'}))+'</p>';day=k;
      return h+'<div class="ch-m'+(m.mine?' me':'')+(m.failed?' bad':'')+'"><p>'+esc(m.body)+'</p><small><span class="sr">'+(m.mine?'From me, ':'From '+esc(firstName(CH.name))+', ')+'</span>'+(m.failed?'Not sent. <button type="button" class="link" data-ch="again" data-i="'+i+'">Try again</button>':m.tmp?'Sending':d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}))+'</small></div>';
    }).join('');
  }
  function drawMsgs(keep){
    var el=$('chMsgs');if(!el)return;var low=el.scrollHeight-el.scrollTop-el.clientHeight<80;
    el.innerHTML=msgsHtml();if(!keep||low)el.scrollTop=el.scrollHeight;
  }
  function drawChat(){
    var el=$('chPane'),n=esc(firstName(CH.name));
    if(!CH.id){el.innerHTML='<p class="ch-0">Pick a chat, or type a name to start one.</p>';return;}
    var top='<header><button type="button" class="link ch-back" data-ch="back">All chats</button><h4 tabindex="-1">'+esc(CH.name||'Chat')+'</h4>'+(CH.loaded&&CH.age?'<p>'+(CH.age==='adult'?'18 or over':'Under 18')+' <button type="button" class="link" data-ch="age" data-a="">Change</button></p>':'')+'</header>';
    if(CH.error){el.innerHTML=top+'<div class="ch-w"><div class="oops" role="alert">'+esc(CH.error)+' <button type="button" data-ch="retry">Try again</button></div></div>';return;}
    if(!CH.loaded){el.innerHTML=top+'<div class="ch-w"><p class="loading">Loading</p></div>';return;}
    var asked=CH.msgs.length&&CH.msgs[CH.msgs.length-1].mine&&/Are you 18 or over\?/.test(CH.msgs[CH.msgs.length-1].body),foot;
    if(CH.why&&CH.age!=='young')foot='<div class="ch-a"><p>'+esc(CH.why)+'</p></div>';
    else if(CH.age==='adult')foot='<form class="ch-f" id="chForm"><label class="sr" for="chIn">Message to '+n+'</label><textarea class="inp" id="chIn" maxlength="1000" rows="2" placeholder="Write to '+n+'">'+esc(CH.draft[CH.id]||'')+'</textarea><button class="btn red" type="submit">Send</button>'+savedReplies()+'</form>';
    else if(CH.age==='young')foot='<div class="ch-a"><p><b>'+n+' is under 18, so '+(VIA?'I cannot chat with them here.</b> To take their access off, close':'their access is off.</b> No private chat, no forum posts and no volunteering. To finish, close')+' their account in the Wix dashboard, under Members.</p><div class="acts"><a class="ab go" href="'+DASH+'/home" target="_blank" rel="noopener">Open the Wix dashboard</a></div></div>';
    else foot='<div class="ch-a"><p><b>Is '+n+' 18 or over?</b> '+'Private chat is only for 18 and over. Only say yes if they have told me or I know them.</p><div class="acts"><button type="button" data-ch="age" data-a="adult">18 or over</button><button type="button" data-ch="age" data-a="young">Under 18</button>'+(asked?'<span class="mute">I have asked. Waiting for their answer.</span>':'<button type="button" data-ch="ask">Ask them</button>')+'</div></div>';
    el.innerHTML=top+'<div class="ch-ms" id="chMsgs" tabindex="0" role="log" aria-label="Messages with '+n+'"></div>'+foot;drawMsgs();
  }
  function savedReplies(){var l=window.HQMORE?window.HQMORE.replies():[];return l.length?'<select class="inp slim" id="chSaved" aria-label="Start from a saved reply"><option value="">Saved replies</option>'+l.map(function(x){return '<option value="'+esc(x.id)+'">'+esc(x.t)+'</option>';}).join('')+'</select>':'';}
  $('chatBox').addEventListener('change',function(e){if(e.target.id!=='chSaved')return;var x=window.HQMORE.replies().filter(function(y){return y.id===e.target.value;})[0],t=$('chIn');e.target.value='';if(x&&t){t.value=(t.value.trim()?t.value.trim()+'\n':'')+x.b.replace(/\[first name\]/g,firstName(CH.name));t.focus();}});
  function sendChat(text,again){
    var id=CH.id,m=again||{id:'tmp'+Date.now(),tmp:true,mine:true,body:text,at:new Date().toISOString()};
    if(!again)CH.msgs.push(m);m.failed=false;drawMsgs();
    return call('message',{memberId:id,body:m.body,name:CH.name}).then(function(r){m.id=r.message.id;m.at=r.message.at;m.tmp=false;loadMyChats(true);},function(e){m.failed=true;toast(e.message);}).then(function(){if(CH.id===id)drawMsgs();});
  }
  $('chatBox').addEventListener('click',function(e){
    var c=e.target.closest('[data-chat]');if(c){var nm=c.querySelector('b').firstChild.nodeValue;openChat(c.dataset.chat,nm).then(function(){var t=$('chIn');if(t&&window.innerWidth>900)t.focus({preventScroll:true});});return;}
    var b=e.target.closest('[data-ch]');if(!b)return;var k=b.dataset.ch,id=CH.id;
    if(k==='back'){keepDraft();CH.id='';$('chatBox').classList.remove('open');drawChatList();drawChat();$('dmFind').focus({preventScroll:true});}
    if(k==='retry')openChat(id,CH.name);
    if(k==='again')sendChat('',CH.msgs[+b.dataset.i]);
    if(k==='age'&&b.dataset.a==='young'&&!sure(b,VIA?'Tap again: under 18':'Tap again: turn their access off'))return;
    if(k==='age'){keepDraft();b.disabled=true;call('memberAge',{memberId:id,age:b.dataset.a}).then(function(r){if(CH.id===id){CH.age=r.age;drawChat();}loadMyChats(true);toast(r.age==='adult'?'Marked as 18 or over':r.age==='young'?(VIA?'Under 18. Private chat is off':'Under 18. Forum, volunteering and chat are off'):'Age cleared');}).catch(function(x){b.disabled=false;toast(x.message);});}
    if(k==='ask'){b.disabled=true;call('message',{memberId:id,ask:true,name:CH.name}).then(function(r){if(CH.id===id){CH.msgs.push(r.message);drawChat();}loadMyChats(true);toast('Sent');}).catch(function(x){b.disabled=false;toast(x.message);});}
    if(k==='older'){b.disabled=true;var el=$('chMsgs'),h=el.scrollHeight;call('myChat',{memberId:id,before:CH.msgs[0].at}).then(function(r){if(CH.id!==id)return;CH.msgs=r.messages.concat(CH.msgs);CH.more=r.more;el.innerHTML=msgsHtml();el.scrollTop=el.scrollHeight-h;}).catch(function(x){b.disabled=false;toast(x.message);});}
  });
  $('chatBox').addEventListener('submit',function(e){
    e.preventDefault();if(e.target.id!=='chForm')return;var t=$('chIn'),v=t.value.trim();if(v.length<2){toast('Write the message first');t.focus();return;}
    t.value='';CH.draft[CH.id]='';sendChat(v);t.focus({preventScroll:true});
  });
  // Enter sends on a computer, Shift and Enter makes a new line. Phones keep Enter for new lines
  $('chatBox').addEventListener('keydown',function(e){if(e.target.id==='chIn'&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&matchMedia('(pointer:fine)').matches){e.preventDefault();e.target.form.requestSubmit();}});
  $('dmFind').addEventListener('input',drawChatList);
  $('chFilt').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;CH.f=b.dataset.f;filt(this,b);drawChatList();});
  // while Messages is open, look for replies every 15 seconds
  setInterval(function(){if(tab!=='messages'||document.hidden||!S.dms||CH.busy)return;CH.busy=true;Promise.all([loadMyChats(true),CH.loaded?readChat(false):null]).then(function(){CH.busy=false;},function(){CH.busy=false;});},15000);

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
  function loadEmails(){loadTeamMail();return loadMailList();}
  function loadMailList(){
    loading($('mailList'),'Loading emails');$('mailTiles').innerHTML='';
    return call('emails').then(function(r){S.emails=r;var c=r.counts||{};
      $('mailTiles').innerHTML=tiles([[c.sentMonth,'Sent in 30 days'],[c.failed,'Failed',c.failed>0],[c.held,'Held back',false,'var(--purple)'],[c.sending,'Sending now',false,'var(--navy)']]);
      drawMail();checked('emails',true);
    }).catch(function(e){oops($('mailList'),e,'emails');checked('emails',false,e);});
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
      $('fmTiles').innerHTML=tiles([[c.profiles,'Forum profiles'],[c.threads,'Threads'],[c.photos,'Photos'],[c.comments,'Replies'],[c.likes,'Likes'],[c.blocked,'Blocked',c.blocked>0]].slice(0,VIA?5:6));
      if(bare())return;drawThreads();drawPeople();drawPhotos();
    }).catch(function(e){oops($('fmThreads'),e,'forum');$('fmPeople').innerHTML=$('fmPhotos').innerHTML='';});
    return loadForumQueue();
  }
  function why(x){return (x.reportReasons||[]).slice(-2).join(', ');}
  function modCard(kind,colour,title,sub,body,acts){
    return '<article class="card" style="--cc:'+colour+'"><div class="top"><h4>'+esc(title)+'</h4>'+pill(kind,colour)+'</div>'+(sub?'<p class="meta">'+esc(sub)+'</p>':'')+(body?'<div class="txt">'+esc(body)+'</div>':'')+'<div class="acts">'+acts+'</div></article>';
  }
  function fa(label,action,id,cls){return '<button type="button"'+(cls?' class="'+cls+'"':'')+' data-do="forumAction" data-a="'+action+'" data-id="'+esc(id)+'">'+label+'</button>';}
  function loadForumQueue(){
    return call('forumMod').then(function(d){
      var items=[];S.mod=d;
      (d.pendingPosts||[]).forEach(function(p){items.push(modCard(p.heldFor==='words'?'Held by the word filter':p.heldFor==='links'?'Has a link':'First post','var(--purple)',p.type==='comment'?'Reply in: '+(p.threadTitle||'a thread'):p.title,(p.authorName||'A member')+', '+ago(p.created),String(p.body||'').slice(0,400),fa('Approve','approvePost',p.id,'go')+fa('Turn down','rejectPost',p.id,'no')));});
      (d.reportedThreads||[]).forEach(function(t){items.push(modCard('Reported thread','var(--red)',t.title,plural(t.reportCount,'report')+(why(t)?': '+why(t):''),'',fa('Keep it','clearThreadReports',t.id)+fa('Remove','removeThread',t.id,'no')));});
      (d.reportedComments||[]).forEach(function(c){items.push(modCard('Reported reply','var(--red)','Reply by '+(c.authorName||'a member'),why(c),String(c.body||'').slice(0,400),fa('Keep it','clearCommentReports',c.id)+fa('Remove','removeComment',c.id,'no')));});
      (d.reportedPhotos||[]).forEach(function(p){items.push(modCard('Reported photo','var(--red)',p.title||'A photo',plural(p.reportCount,'report')+(why(p)?': '+why(p):''),'',fa('Keep it','clearGalleryReports',p.id)+fa('Remove','removeGalleryPhoto',p.id,'no')));});
      (d.pendingGroups||[]).forEach(function(g){items.push(modCard('Group idea','var(--purple)',g.title,'Suggested by '+(g.requestedByName||'a member'),g.description||'',fa('Approve','approveGroup',g.id,'go')+fa('Turn down','rejectGroup',g.id,'no')));});
      $('fmQueue').innerHTML=items.length?items.join(''):'<div class="clear"><b>All clear.</b> No reports, held posts or group ideas.</div>';
      checked('forumQueue',true);
    }).catch(function(e){oops($('fmQueue'),e,'forumQueue');checked('forumQueue',false,e);});
  }
  function drawThreads(){
    var list=S.forum.threads||[];
    $('fmThreads').innerHTML=list.length?'<ul class="line-list">'+list.slice(0,30).map(function(t){
      var flags=(t.hidden?pill('Hidden','var(--soft)'):'')+(t.pinned?pill('Pinned','var(--tealtext)'):'')+(t.locked?pill('Locked','var(--navy)'):'')+(t.reports?pill(plural(t.reports,'report'),'var(--red)'):'');
      return '<li><div><b>'+esc(t.title||'Untitled')+'</b><small>'+esc((t.by||'A member')+(t.group?' in '+t.group:'')+', '+ago(t.when)+', '+plural(t.comments,'reply','replies')+', '+plural(t.likes,'like'))+'</small>'+(flags?'<div style="margin-top:4px">'+flags+'</div>':'')+'</div>'+
        '<div class="acts">'+(t.hidden?'':fa(t.pinned?'Unpin':'Pin',t.pinned?'unpin':'pin',t.id)+fa(t.locked?'Reopen replies':'Close replies',t.locked?'unlock':'lock',t.id))+(t.hidden?'<button type="button" data-do="restore" data-kind="thread" data-id="'+esc(t.id)+'">Show again</button>':'<button type="button" class="no" data-do="hide" data-kind="thread" data-id="'+esc(t.id)+'">Hide</button>')+'</div></li>';
    }).join('')+'</ul>':empty('No threads yet.');
  }
  function drawPeople(){
    var q=fmQ.toLowerCase(),list=(S.forum.profiles||[]).filter(function(p){return (fmF!=='blocked'||p.blocked)&&(!q||String(p.name).toLowerCase().indexOf(q)>-1);});
    $('fmPeople').innerHTML=list.length?'<ul class="line-list">'+list.slice(0,40).map(function(p){
      return '<li><div><b>'+esc(p.name)+'</b><small>'+esc((p.role?p.role+', ':'')+'joined '+date(p.joined,true))+'</small>'+(p.blocked?'<div style="margin-top:4px">'+pill('Blocked','var(--red)')+'</div>':'')+'</div>'+
        '<div class="acts"><button type="button" data-open-chat="'+esc(p.memberId)+'">Message</button>'+(S.forum.partial?'':'<button type="button"'+(p.blocked?'':' class="no"')+' data-do="block" data-id="'+esc(p.memberId)+'" data-on="'+(p.blocked?'0':'1')+'">'+(p.blocked?'Unblock':'Block')+'</button>')+'</div></li>';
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
    ]).then(function(){drawTraders();var t=S.traders,a=S.adverts;checked('traders',!t.error&&!a.error&&t.admin!==false&&a.admin!==false,t.error||a.error||new Error('The trader page says this account is not the admin.'));});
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
    ].slice(0,bare()?4:5));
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
      (x.note?'<p class="meta">'+esc(x.note)+' <a href="'+SITE+'/trader-admin?stay=1" target="_top">Trader Admin</a></p>':'')+(x.isNew&&x.about?'<div class="txt">'+esc(x.about)+'</div>':'')+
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
      checked('hub',true);
    }).catch(function(e){oops($('hubTiles'),e,'hub');checked('hub',false);});
  }

  /* ---------- pages and board ---------- */
  var EDITORS=[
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
      act(b,'forumAction',{action:a,id:b.dataset.id},{pin:'Pinned to the top',unpin:'Unpinned',lock:'Replies closed',unlock:'Replies open again',approvePost:'Approved. It\'s live now',rejectPost:'Turned down',approveGroup:'Group approved',rejectGroup:'Group turned down',removeThread:'Thread removed',removeComment:'Reply removed',removeGalleryPhoto:'Photo removed'}[a]||'Reports cleared',loadForum);
    },
    hide:function(b){if(!sure(b,'Tap again to hide'))return;act(b,'hideItem',{kind:b.dataset.kind,id:b.dataset.id},'Hidden from the forum',loadForum);},
    restore:function(b){act(b,'restoreItem',{kind:b.dataset.kind,id:b.dataset.id},'Showing in the forum again',loadForum);},
    block:function(b){var on=b.dataset.on==='1';if(on&&!sure(b,'Tap again to block'))return;
      act(b,'forumBlock',{memberId:b.dataset.id,blocked:on},on?'Blocked. They can\'t post in the forum now':'Unblocked',loadForum);},
    approveTrader:function(b){act(b,'approveTrader',{id:b.dataset.id},function(r){return (r.name||'Trader')+' approved'+(r.founding?', with a founding place':'');},loadTraders);},
    openBack:function(b){var box=b.closest('.card').querySelector('[data-back]');if(box){box.hidden=!box.hidden;if(!box.hidden)box.querySelector('textarea').focus();}},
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
  var RELOAD={dms:loadMyChats,home:loadHomeTab,members:loadMembers,inbox:loadInbox,chats:loadChats,emails:loadEmails,forum:loadForum,forumQueue:loadForumQueue,traders:loadTraders,hub:loadHub,board:loadBoard};
  document.addEventListener('click',function(e){
    var g=e.target.closest('[data-go]');if(g){goPage(g.dataset.go,g.dataset.at);return;}
    var oc=e.target.closest('[data-open-chat]');if(oc){pick('messages',true);openChat(oc.dataset.openChat).then(function(){var h=$('chPane').querySelector('h4');if(h)h.focus({preventScroll:true});});return;}
    var r=e.target.closest('[data-retry]');if(r&&RELOAD[r.dataset.retry]){RELOAD[r.dataset.retry]();return;}
    var b=e.target.closest('[data-do]');if(!b||b.disabled||!DO[b.dataset.do])return;
    e.preventDefault();DO[b.dataset.do](b);
  });
  // the top of every page: find a member, and Create new
  function findAll(q){
    q=q.trim().toLowerCase();if(q.length<2)return [];
    var l=tabs.filter(function(b){return b.textContent.toLowerCase().indexOf(q)>-1;}).map(function(b){return ['data-go="'+b.dataset.t+'"',b.querySelector('span').textContent,'Page'];});
    ((window.TEAM&&window.TEAM.SHOWS)||[]).forEach(function(x){if(x.toLowerCase().indexOf(q)>-1)l.push(['data-go="shows" data-set="fShow" data-v="'+esc(x)+'"',x,'Show']);});
    ((S.members&&S.members.list)||[]).filter(function(m){return (m.name+' '+m.email).toLowerCase().indexOf(q)>-1;}).slice(0,6).forEach(function(m){l.push(['data-open-chat="'+esc(m.id)+'"',m.name,'Person']);});
    return l.slice(0,10);
  }
  function drawFind(){var v=$('findBox').value,l=findAll(v),el=$('findList');el.hidden=v.trim().length<2;el.innerHTML=l.map(function(x){return '<button type="button" '+x[0]+'>'+esc(x[1])+'<small>'+x[2]+'</small></button>';}).join('')||'<p class="mute">'+(S.members?'Nothing by that name.':'Looking.')+'</p>';}
  $('findBox').addEventListener('focus',function(){if(!S.members)call('members').then(function(m){S.members=m;if(document.activeElement===$('findBox'))drawFind();}).catch(function(){});});
  $('findBox').addEventListener('input',drawFind);
  $('findForm').addEventListener('submit',function(e){e.preventDefault();var b=$('findList').querySelector('button');if(b)b.click();});
  document.addEventListener('click',function(e){if(e.target.closest('#findList button')){$('findBox').value='';$('findList').hidden=true;}else if(!e.target.closest('#findForm'))$('findList').hidden=true;});
  $('findForm').addEventListener('keydown',function(e){if(e.key==='Escape'){$('findList').hidden=true;$('findBox').focus();}if(e.key==='ArrowDown'||e.key==='ArrowUp'){var l=[].slice.call($('findList').querySelectorAll('button')),i=l.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:-1);if(l.length){e.preventDefault();(l[i]||$('findBox')).focus();}}});
  document.addEventListener('keydown',function(e){if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('findBox').focus();}});
  function makeMenu(on){$('makeMenu').hidden=!on;$('makeBtn').setAttribute('aria-expanded',on?'true':'false');}
  $('makeBtn').addEventListener('click',function(){makeMenu($('makeMenu').hidden);if(!$('makeMenu').hidden)$('makeMenu').querySelector('button').focus();});
  document.addEventListener('click',function(e){if(!e.target.closest('.make'))makeMenu(false);});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!$('makeMenu').hidden){makeMenu(false);$('makeBtn').focus();}});
  $('makeMenu').addEventListener('click',function(e){var b=e.target.closest('[data-make]');if(!b)return;var m=b.dataset.make.split(':');makeMenu(false);pick(m[0],true);
    if(m[0]==='team')document.querySelector('#tabbar [data-p=requests]').click();
    var f=$(m[1]);if(f)bringUp(f,true);});

  // what hq-more.js needs, set before the page opens
  Object.assign(window.HQ,{S:function(){return S;},call:call,joined:function(){return VIA&&BR.on;},ready:BR.ready,
    through:function(p,a,x){return BR.ready.then(function(){if(!BR.on)throw new Error('This page could not connect to the site. Refresh it to try again.');return through(p,a,x);});},
    toast:toast,pill:pill,tiles:tiles,bars:bars,num:num,plural:plural,date:date,sure:sure,empty:empty,oops:oops,filt:filt,pick:pick,setDot:setDot,tab:function(){return tab;},checks:function(){return {got:got,names:SOURCES,why:WHY};},
    refresh:function(){drawNotes();drawToday();},loadNextShows:loadNextShows,openChat:function(id){pick('messages',true);openChat(id);},reply:function(){return CH;},board:function(){return S.board?Promise.resolve(S.board):loadBoard().then(function(){return S.board;});},SITE:SITE,DASH:DASH});
  // once the other pages have joined up, read everything they hold. A link such as /site-admin?open=team opens that section
  if(LIVE)BR.ready.then(function(){if(!BR.on||(!VIA&&!BR.open))return;(function go(){if(!S.home){setTimeout(go,200);return;}if(LOADERS[BR.open])tab=BR.open;loaded={};checkSite();pick(tab,false,true);})();});

  boot();
})();

/* One admin for the whole site (23 Dec 2026). Loaded by search/header-search.js on my admin pages only.
   Each Wix page can only answer for itself: /site-admin knows the site figures, /team-admin the volunteers, /trader-admin the traders and
   adverts, /community-forum the members, chats and moderation. So this opens those pages out of sight, one at a time and only when the admin
   asks, and passes its questions to them (see admin/bridge.html for the far end). Nothing here decides who is the admin. Every request is
   still checked by the site's own backend, which refuses anyone else.
   It also keeps my own lists (jobs, costs, drafts and so on) in this browser, because the admin box itself is on another address. */
(function(){
  if(window.top!==window||window.__ukagBridge)return;window.__ukagBridge=1;
  var path=location.pathname.replace(/\/+$/,''),q=new URLSearchParams(location.search),BOX='https://jskedge1.github.io';
  // the old admin addresses open the same place in the one admin. ?stay=1 still opens the old page by itself
  var OLD={'/team-admin':'team','/trader-admin':'traders'};
  if(OLD[path]){if(q.get('stay')!=='1')location.replace('/site-admin?open='+OLD[path]);return;}
  if(path!=='/site-admin')return;

  var PAGES={
    team:{path:'/team-admin',source:'ukag-team',box:/\/airshow-pages\/team-admin\.html/,may:'admin decide vol addReq doneReq upReq note'},
    traders:{path:'/trader-admin',source:'ukag-traders',box:/\/airshow-pages\/traders\/admin\.html/,may:'admin approve sendBack status checked adverts acceptAdvert declineAdvert approveArtwork askForChanges resendEmail sendPaymentLink markPaidByHand'},
    forum:{path:'/community-forum',source:'ukag-forum',box:/\/airshow-pages\/forum[\w-]*\.html/,may:'adminOverview adminAction listMembers getMemberCard listChats getChat sendMessage reportedChats clearChatReport getModSettings saveModSettings listThreads listGallery'}
  };
  var KEY='ukagDesk',seq=0,asks={},line=Promise.resolve(),BIG=innerWidth>1000;

  function open(p){
    if(p.ready)return p.ready;
    // a phone opens them one after another, a computer all together
    p.ready=(BIG?Promise.resolve():line.catch(function(){})).then(function(){return new Promise(function(done,fail){
      var f=document.createElement('iframe'),t0=Date.now(),timer,shut=0,seen=0;p.at='opening the page';
      f.title='Admin link';f.setAttribute('aria-hidden','true');f.tabIndex=-1;
      f.style.cssText='position:fixed;left:0;top:0;width:1000px;height:800px;border:0;opacity:0;pointer-events:none;z-index:-1';
      f.src=p.path+'?stay=1';document.documentElement.appendChild(f);
      function stop(why){clearInterval(timer);window.removeEventListener('message',hear);f.remove();p.ready=null;fail(new Error(why));}
      function hear(e){
        if(e.origin!==BOX||!p.inner||e.source!==p.inner.contentWindow||!e.data||e.data.relay!=='ready')return;
        clearInterval(timer);window.removeEventListener('message',hear);p.win=e.source;done(p);
      }
      window.addEventListener('message',hear);p.inner=null;
      timer=setInterval(function(){
        if(Date.now()-t0>40000)return stop('My '+p.path+' page did not answer, it stopped at '+p.at+'. Please try again.');
        var d;try{d=f.contentDocument;if(/access-restricted/.test(f.contentWindow.location.pathname)){shut=shut||Date.now();if(Date.now()-shut>4000)return stop('My '+p.path+' page says this account may not open it. Log out, then log in with my admin account.');return;}shut=0;}catch(x){return stop('This part of the site did not open.');}
        if(!d||p.inner)return;
        var all=[].slice.call(d.querySelectorAll('iframe')),hit=all.filter(function(x){return p.box.test(x.src);})[0];
        // the box may have been made another way, so after a while take the first box in the page itself
        if(!hit&&d.readyState==='complete'){seen=seen||Date.now();if(Date.now()-seen>7000)hit=all.filter(function(x){return x.closest('#PAGES_CONTAINER,#SITE_PAGES')&&/jskedge1\.github\.io|filesusr\.com|parastorage\.com/.test(x.src)&&!/footer|hub-badge/.test(x.src);})[0];p.at='looking for the box on it';}
        if(!hit)return;
        p.at='joining up with the box';
        p.inner=hit;hit.src=BOX+'/airshow-pages/admin/bridge.html';
        all.forEach(function(x){if(x!==hit&&/jskedge1\.github\.io/.test(x.src))x.src='about:blank';});   // the footer and badges are not needed here
      },200);
    });});
    line=p.ready;return p.ready;
  }
  window.addEventListener('message',function(e){
    var m=e.data;if(e.origin!==BOX||!m||m.relay!=='answer'||!m.msg||!asks[m.msg.id])return;
    var a=asks[m.msg.id];if(e.source!==a.page.win)return;delete asks[m.msg.id];clearTimeout(a.t);
    if(m.msg.ok)a.done(m.msg.data);else a.fail(new Error(m.msg.error||'Something went wrong. Please try again.'));
  });
  function ask(name,action,payload){
    var p=Object.prototype.hasOwnProperty.call(PAGES,name)&&PAGES[name];
    if(!p||p.may.split(' ').indexOf(action)<0)return Promise.reject(new Error('Unknown request.'));
    return open(p).then(function(){return new Promise(function(done,fail){
      var id='b'+(++seq)+'-'+Date.now();
      asks[id]={page:p,done:done,fail:fail,t:setTimeout(function(){delete asks[id];fail(new Error('This part of the site took too long to answer. Please try again.'));},45000)};
      p.win.postMessage({relay:'ask',msg:{source:p.source,id:id,action:action,payload:payload||{}}},BOX);
    });});
  }
  // opens a page of the site the way a visitor would, to see that it answers and how long it takes
  function ping(u){
    u=String((u&&u.path)||'');if(!/^\/[\w\-/]*$/.test(u)||/^\/\//.test(u))return Promise.reject(new Error('Not a page of the site.'));
    var t=performance.now();return fetch(u,{cache:'no-store',credentials:'omit'}).then(function(r){return {status:r.status,ms:Math.round(performance.now()-t)};},function(){return {status:0,ms:Math.round(performance.now()-t)};});
  }
  function desk(p){
    try{
      if(p&&typeof p.save==='string'){if(p.save.length>2e6)throw new Error('There is too much saved to keep in this browser.');localStorage.setItem(KEY,p.save);return Promise.resolve({saved:true});}
      return Promise.resolve({text:localStorage.getItem(KEY)||''});
    }catch(x){return Promise.reject(new Error('This browser would not save that. '+(x&&x.message||'')));}
  }
  // only the admin box on this page may ask
  function fromAdmin(e){return e.origin===BOX&&[].some.call(document.querySelectorAll('iframe'),function(f){return f.contentWindow===e.source&&/\/airshow-pages\/admin\//.test(f.src);});}
  window.addEventListener('message',function(e){
    var m=e.data;if(!m||m.bridge!=='ask'||typeof m.id!=='string'||!fromAdmin(e))return;
    var r=m.page==='site'?(m.action==='hello'?Promise.resolve({on:true,open:q.get('open')||''}):m.action==='desk'?desk(m.payload):m.action==='ping'?ping(m.payload):Promise.reject(new Error('Unknown request.'))):ask(m.page,m.action,m.payload);
    function back(o){o.bridge='answer';o.id=m.id;e.source.postMessage(o,BOX);}
    r.then(function(d){back({ok:true,data:d});},function(x){back({ok:false,error:(x&&x.message)||'Something went wrong.'});});
  });
})();

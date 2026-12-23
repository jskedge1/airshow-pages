/* My admin as an app on a phone or iPad (23 Dec 2026).
   Loaded by search/header-search.js on my admin pages only (/site-admin, /team-admin, /trader-admin and the log in page before them).
   In a browser it gives the page an app name and icon, and shows how to add it to the home screen.
   Opened from the home screen it hides the website around the admin and fills the screen with it. The log in, the checks and the data are
   the site's own: this script holds nothing and sends nothing. */
(function(){
  if(window.__ukagAdminApp)return;window.__ukagAdminApp=1;
  var BASE=window.UKAG_APP_BASE||'https://jskedge1.github.io/airshow-pages/app/',d=document,H=d.documentElement,path=location.pathname.replace(/\/+$/,'')||'/';
  var APP=window.UKAG_APP_FORCE||navigator.standalone===true||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches);
  var TOUCH=navigator.maxTouchPoints>0&&(!window.matchMedia||matchMedia('(pointer:coarse)').matches);
  // Wix changes the address to its log in page a moment after a logged out visit starts, so ask each time
  function locked(){return /\/auth\/access-restricted\/?$/.test(location.pathname);}

  /* ---------- the name, the icon and the colours ---------- */
  function head(tag,key,val,more){
    var sel=tag+'['+key+'="'+val+'"]',e=d.head.querySelector(sel);if(!e){e=d.createElement(tag);e.setAttribute(key,val);d.head.appendChild(e);}
    Object.keys(more).forEach(function(k){e.setAttribute(k,more[k]);});
  }
  if(!locked()&&/^\/(site-admin|team-admin|trader-admin)$/.test(path)){
    head('link','rel','manifest',{href:BASE+'admin.webmanifest',crossorigin:'anonymous'});
    head('link','rel','apple-touch-icon',{href:BASE+'icon-180.png',sizes:'180x180'});
    head('meta','name','apple-mobile-web-app-title',{content:'Airshow admin'});
    head('meta','name','apple-mobile-web-app-capable',{content:'yes'});
    head('meta','name','mobile-web-app-capable',{content:'yes'});
    head('meta','name','apple-mobile-web-app-status-bar-style',{content:'black-translucent'});
  }

  // the app remembers, until it is closed, that it is my admin: a link out to the website then gets a way back
  var ADMIN=/^\/(site-admin|team-admin|trader-admin)$/.test(path)||locked();
  if(APP&&ADMIN)try{sessionStorage.setItem('ukagAdminApp','1');}catch(e){}

  function css(t){var s=d.createElement('style');s.textContent=t;d.head.appendChild(s);}
  var FONT='600 17px Barlow,-apple-system,"Segoe UI",Arial,sans-serif';

  /* ---------- in a browser on a phone or iPad: how to add it ---------- */
  if(!APP){
    if(!ADMIN||locked()||!TOUCH)return;
    try{if(localStorage.getItem('ukagAppTip')==='no')return;}catch(e){}
    var ios=/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent),ask=null;
    css('#ukagAppTip{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;max-width:520px;margin:0 auto;background:#13293C;color:#fff;border-radius:0;padding:16px 18px;box-shadow:0 10px 30px rgba(19,41,60,.35);font:400 17px/1.45 Barlow,-apple-system,"Segoe UI",Arial,sans-serif}#ukagAppTip b{font-weight:600}#ukagAppTip div{display:flex;gap:10px;margin-top:12px}#ukagAppTip button{min-height:44px;border:1px solid #fff;border-radius:0;background:none;color:#fff;font:'+FONT+';padding:8px 16px}#ukagAppTip button.go{background:#D74949;border-color:#D74949}');
    var tip=d.createElement('div');tip.id='ukagAppTip';tip.setAttribute('role','region');tip.setAttribute('aria-label','Add my admin to the home screen');
    tip.innerHTML='<b>Use this as an app.</b> <span>'+(ios?'Tap the Share button in Safari, then Add to Home Screen.':'Open the browser menu, then tap Add to Home screen.')+'</span><div><button type="button" class="no">Not now</button></div>';
    window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();ask=e;tip.querySelector('span').textContent='Add it to my home screen with one tap.';if(!tip.querySelector('.go')){var b=d.createElement('button');b.type='button';b.className='go';b.textContent='Add it';tip.querySelector('div').prepend(b);}});
    tip.addEventListener('click',function(e){
      if(e.target.className==='go'&&ask){ask.prompt();tip.remove();}
      if(e.target.className==='no'){try{localStorage.setItem('ukagAppTip','no');}catch(x){}tip.remove();}
    });
    // only once the admin itself is on the page, so nobody else is ever offered it
    var n=0,t=setInterval(function(){if(locked()||++n>60){clearInterval(t);return;}if(mine()){clearInterval(t);H.appendChild(tip);}},500);
    return;
  }

  /* ---------- opened from the home screen ---------- */
  function whenReady(f){if(d.body)f();else d.addEventListener('DOMContentLoaded',f);}
  // the phone layout is drawn 320 wide by the site. The admin has its own phone layout, so hold the real width
  var VP='width=device-width,initial-scale=1,viewport-fit=cover';
  function width(){[].forEach.call(d.querySelectorAll('meta[name=viewport]'),function(m){if(m.getAttribute('content')!==VP)m.setAttribute('content',VP);});}
  if(ADMIN){if(!d.querySelector('meta[name=viewport]'))head('meta','name','viewport',{content:VP});width();}
  if(ADMIN)new MutationObserver(width).observe(d.head,{childList:true,subtree:true,attributes:true,attributeFilter:['content']});
  css('html.ukag-app,html.ukag-app body{background:#13293C!important;min-width:0!important;overflow:hidden!important;height:100%!important}'+
    '.ukag-app-off{display:none!important}'+
    '#ukagCover{position:fixed;inset:0;z-index:2147483001;display:grid;place-content:center;justify-items:center;gap:16px;padding:30px;background:#13293C;color:#fff;text-align:center;font:400 18px/1.45 Barlow,-apple-system,"Segoe UI",Arial,sans-serif}#ukagCover img{width:112px;height:112px;border-radius:0}#ukagCover h1{font:600 28px/1.2 Barlow,-apple-system,"Segoe UI",Arial,sans-serif;margin:0;color:#fff}#ukagCover p{margin:0;max-width:34ch;color:#D3DEE6}#ukagCover button{min-height:48px;min-width:200px;border:1px solid #D74949;border-radius:0;background:#D74949;color:#fff;font:'+FONT+';padding:10px 20px}#ukagCover button.b{background:none;border-color:#8FA1AE}'+
    '#ukagBack{position:fixed;left:0;right:0;top:0;z-index:2147483002;padding:env(safe-area-inset-top) 12px 0;background:#13293C}#ukagBack button{min-height:44px;border:0;background:none;color:#fff;font:'+FONT+';text-decoration:underline;padding:8px}');
  var cover=d.createElement('div');cover.id='ukagCover';
  function say(title,text,buttons){
    cover.innerHTML='<img src="'+BASE+'icon-192.png" alt="">'+(title?'<h1>'+title+'</h1>':'')+(text?'<p role="status">'+text+'</p>':'')+(buttons||[]).map(function(b,i){return '<button type="button" data-n="'+i+'"'+(b[2]?' class="b"':'')+'>'+b[0]+'</button>';}).join('');
    cover.onclick=function(e){var b=e.target.closest('[data-n]');if(b)buttons[+b.dataset.n][1]();};
  }
  function toAdmin(){location.href='/site-admin';}
  function backBar(text){
    if(d.getElementById('ukagBack'))return;
    var k=d.createElement('div');k.id='ukagBack';k.style.cssText='top:auto;bottom:0;padding:0 12px env(safe-area-inset-bottom)';k.innerHTML='<button type="button">'+text+'</button>';k.onclick=toAdmin;H.appendChild(k);
  }

  /* the site sends a logged out visit here, so offer the site's own log in, then go back to the admin */
  function logInScreen(){
    H.classList.add('ukag-app');
    var logIn=function(){
      var b=[].filter.call(d.querySelectorAll('a,button'),function(x){return !cover.contains(x)&&/log ?in with a different email/i.test(x.textContent);})[0];
      if(!b){say('Log in','The log in window did not load.',[['Try again',toAdmin]]);return;}
      b.click();H.classList.remove('ukag-app');cover.remove();
      // Wix opens the page again once somebody is logged in. If it leaves us here, the button brings the admin back
      setTimeout(function(){backBar('I have logged in, open my admin');},1500);
    };
    say('Airshow admin','Log in with my admin account to open it.',[['Log in',logIn],['Use the My Profile log in',function(){location.href='/my-profile';},1]]);H.appendChild(cover);
  }

  if(!ADMIN){backBar('Back to my admin');return;}

  say('','Opening my admin');H.appendChild(cover);
  var frame=null,tries=0;
  function mine(){return [].filter.call(d.querySelectorAll('iframe'),function(f){return /\/airshow-pages\/(admin\/|team-admin\.html|traders\/admin\.html)/.test(f.src)||(window.UKAG_APP_FORCE&&window.UKAG_APP_FORCE.test&&window.UKAG_APP_FORCE.test(f.src));})[0];}
  function fill(){
    var f=mine();if(!f)return false;
    var bar=/^\/trader-admin/.test(path);
    if(f!==frame){
      frame=f;H.classList.add('ukag-app');f.addEventListener('load',function(){cover.remove();});setTimeout(function(){cover.remove();},2500);
    }
    // hide everything beside the admin, all the way up the page. The page itself is not moved, or it would load again and lose its place
    for(var e=f;e&&e!==d.body;e=e.parentElement){
      [].forEach.call(e.parentElement.children,function(x){if(x!==e&&x!==cover&&x.id!=='ukagBack'&&!/^(SCRIPT|STYLE|LINK)$/.test(x.tagName))x.classList.add('ukag-app-off');});
      if(e!==f){e.style.setProperty('z-index','auto','important');e.style.setProperty('overflow','visible','important');}
    }
    var top='calc(env(safe-area-inset-top)'+(bar?' + 44px':'')+')',s={position:'fixed',left:'0',top:top,width:'100%',height:'calc(100% - '+top.slice(5,-1)+')','max-width':'none','max-height':'none','min-height':'0',margin:'0','z-index':'2147483000',background:'#fff'};
    Object.keys(s).forEach(function(k){f.style.setProperty(k,s[k],'important');});
    if(bar&&!d.getElementById('ukagBack')){var b=d.createElement('div');b.id='ukagBack';b.innerHTML='<button type="button">Back to Today</button>';b.onclick=toAdmin;H.appendChild(b);}
    return true;
  }
  (function look(){
    if(locked()){whenReady(function(){setTimeout(logInScreen,600);});return;}
    if(fill()){new MutationObserver(function(){clearTimeout(fill.t);fill.t=setTimeout(fill,150);}).observe(d.body,{childList:true,subtree:true});return;}
    if(++tries<100){setTimeout(look,200);return;}
    say('It did not open','Check the internet connection, then try again.',[['Try again',function(){location.reload();}]]);if(!cover.isConnected)H.appendChild(cover);
  })();
})();

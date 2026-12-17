/* Phone look for the guide pages (17 Dec 2026).
   Phones only (up to 620px wide); tablets and desktop are not touched.
   - dark navy boxes become light boxes with navy text (photos, maps, signs and the top of the page stay as they are)
   - long runs of text fold behind "Read more", nothing is removed
   - text squeezed into narrow side by side columns runs full width
   Add to a page with: <script src="https://jskedge1.github.io/airshow-pages/mobile-look.js" defer></script>
   A box can opt out with data-keep-dark on it or on a parent. */
(function(){
  if(window.__ukagMobileLook)return;window.__ukagMobileLook=1;
  if(!window.matchMedia||!matchMedia('(max-width:620px)').matches)return;

  var css='#pageHeight,.nz-abph{display:none!important}.ml-more-h{display:none!important}'
    +'.ml-clamp{display:-webkit-box!important;-webkit-line-clamp:5;-webkit-box-orient:vertical;overflow:hidden!important}'
    +'.ml-more{display:inline-flex;align-items:center;gap:6px;margin:2px 0 14px;padding:8px 0;background:none;border:0;border-bottom:2px solid #32B4AF;color:#0E5F5B;font:inherit;font-size:15px;font-weight:700;cursor:pointer;border-radius:0}'
    +'.ml-more::after{content:"";width:7px;height:7px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg) translateY(-2px)}'
    +'.ml-more[aria-expanded="true"]::after{transform:rotate(-135deg) translateY(-2px)}';
  /* on the live site each guide is drawn in an <airshow-page> element's shadow root (div.ae-body);
     opened on its own it is this document */
  function getRoots(){
    var out=[],hs=document.querySelectorAll('airshow-page');
    for(var i=0;i<hs.length;i++){var r=hs[i].shadowRoot,b=r&&r.querySelector('.ae-body');if(b)out.push(b);}
    if(!out.length&&!/ukairshowguide\.co\.uk$/i.test(location.hostname)&&document.body)out.push(document.body);
    return out;
  }
  function addStyle(r){if(r.querySelector('#ukag-mobile-look'))return;
    var st=document.createElement('style');st.id='ukag-mobile-look';st.textContent=css;r.appendChild(st);}

  var KEEP=/(^|[\s_-])(board|boards|sign|signs|blind|ticket|departure|departures|hud|lcd|matrix|dmx|clock|terminal|hero|masthead|banner|footer|fbar|nav|navbar|menu|header|tabbar|toast|modal|dialog|lightbox|map|leaflet|video|player|viewer|canvas)([\s_-]|$)/i;
  function rgb(c){var m=(c||'').match(/[\d.]+/g);if(!m)return null;return {r:+m[0],g:+m[1],b:+m[2],a:m[3]===undefined?1:+m[3]};}
  function lum(o){return (0.2126*o.r+0.7152*o.g+0.0722*o.b)/255;}
  function hsl(o){var r=o.r/255,g=o.g/255,b=o.b/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),h=0,s=0,l=(mx+mn)/2;
    if(mx!==mn){var d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;}return {h:h,s:s,l:l};}
  function darkOf(o){var x=hsl(o);if(x.s<.18)return lum(o)>.8?'#13293C':'#4F6275';return 'hsl('+Math.round(x.h)+','+Math.round(Math.min(.75,x.s)*100)+'%,'+(x.h>35&&x.h<70?26:30)+'%)';}
  function photoBg(e){return /url\(/.test(getComputedStyle(e).backgroundImage);}
  function textLen(p){return (p.textContent||'').replace(/\s+/g,' ').trim().length;}
  function cls(e){return (typeof e.className==='string'?e.className:'')+' '+(e.id||'');}
  function keepDark(e){
    for(var a=e;a&&a.nodeType===1;a=a.parentElement){
      if(a.hasAttribute('data-keep-dark'))return true;if(a===ROOT)break;
      var t=a.tagName.toLowerCase();if(t==='header'||t==='nav'||t==='footer'||t==='dialog')return true;
      var p=getComputedStyle(a).position;if(p==='fixed'||p==='sticky')return true;
      if(KEEP.test(cls(a)))return true;
    }
    var f=getComputedStyle(e).fontFamily;if(/mono|courier|dot|vt323|matrix|lcd|digital/i.test(f))return true;
    return false;
  }
  function covered(e,r){
    if(photoBg(e))return true;
    var media=e.querySelectorAll('img,picture,video,iframe,canvas,svg');
    for(var i=0;i<media.length;i++){var m=media[i],q=m.getBoundingClientRect();
      if(q.width*q.height>r.width*r.height*.45)return true;
      var p=getComputedStyle(m).position;if((p==='absolute'||p==='fixed')&&q.width*q.height>r.width*r.height*.25)return true;}
    return false;
  }
  function soften(box,nested){
    box.setAttribute('data-mls','1');
    box.style.setProperty('background',nested?'#FFFFFF':'#F3F6F9','important');
    box.style.setProperty('box-shadow','none','important');
    var cs=getComputedStyle(box);
    ['Top','Right','Bottom','Left'].forEach(function(k){var w=parseFloat(cs['border'+k+'Width']);var c=rgb(cs['border'+k+'Color']);
      if(w>0&&c&&(lum(c)<.22||hsl(c).s<.18))box.style.setProperty('border-'+k.toLowerCase()+'-color','#DCE3EA','important');});
    if(!parseFloat(cs.borderTopWidth)&&!parseFloat(cs.borderLeftWidth))box.style.setProperty('border','1px solid #DCE3EA','important');
    [box].concat([].slice.call(box.querySelectorAll('*'))).forEach(function(el){
      if(el.closest('svg')&&el.tagName.toLowerCase()!=='svg')return;
      var a=el===box?box:el.parentElement;
      while(a&&a!==box){var b=rgb(getComputedStyle(a).backgroundColor);if((b&&b.a>=.6&&!a.hasAttribute('data-mls'))||photoBg(a))return;a=a.parentElement;}
      if(el!==box){var own=rgb(getComputedStyle(el).backgroundColor);if((own&&own.a>=.6)||photoBg(el))return;}
      var s=getComputedStyle(el),c=rgb(s.color);
      if(c&&lum(c)>.5)el.style.setProperty('color',darkOf(c),'important');
      ['Top','Bottom','Left','Right'].forEach(function(k){var w=parseFloat(s['border'+k+'Width']),bc=rgb(s['border'+k+'Color']);
        if(el!==box&&w>0&&bc&&lum(bc)>.5&&hsl(bc).s<.18)el.style.setProperty('border-'+k.toLowerCase()+'-color','#DCE3EA','important');});
      var tag=el.tagName.toLowerCase();
      if(tag==='input'||tag==='select'||tag==='textarea'){el.style.setProperty('background','#FFFFFF','important');el.style.setProperty('color','#13293C','important');el.style.setProperty('border-color','#C9D3DC','important');}
    });
  }
  var TOP=0,ROOT=null;
  function pageTop(e){return e.getBoundingClientRect().top-ROOT.getBoundingClientRect().top;}
  function scanBoxes(root){
    [].slice.call(root.querySelectorAll('div,section,article,aside,li,figure,details,summary,form,dl,ul,ol,blockquote,a,p,h2,h3')).forEach(function(e){
      if(e.hasAttribute('data-mls')||e.hasAttribute('data-mlx'))return;
      var r=e.getBoundingClientRect();if(r.width<100||r.height<56)return;
      var tg=e.tagName;if(tg==='A'||tg==='SUMMARY'||e.getAttribute('role')==='button'||e.hasAttribute('onclick')||getComputedStyle(e).cursor==='pointer'){e.setAttribute('data-mlx','1');return;}
      var c=rgb(getComputedStyle(e).backgroundColor);if(!c||c.a<.6||lum(c)>=.22)return;
      if(pageTop(e)<TOP||lum(c)<.025||covered(e,r)||keepDark(e)){e.setAttribute('data-mlx','1');return;}
      var nested=false;for(var up=e.parentElement;up;up=up.parentElement){if(up.hasAttribute&&up.hasAttribute('data-mls')){nested=true;break;}}
      soften(e,nested);
    });
  }
  function moreBtn(after,toggle){
    var b=document.createElement('button');b.type='button';b.className='ml-more';b.setAttribute('aria-expanded','false');b.textContent='Read more';
    after.parentNode.insertBefore(b,after.nextSibling);
    b.addEventListener('click',function(){var open=b.getAttribute('aria-expanded')!=='true';toggle(open);b.setAttribute('aria-expanded',open?'true':'false');b.textContent=open?'Show less':'Read more';});
  }
  function skipText(p){return p.closest('form,label,figure,details,table,header,nav,footer,[data-keep-long],[contenteditable]')||pageTop(p)<TOP;}
  function readMore(root){
    [].slice.call(root.querySelectorAll('*')).forEach(function(box){
      if(box.hasAttribute('data-mlm'))return;
      var ps=[].slice.call(box.children).filter(function(c){return c.tagName==='P'&&!skipText(c)&&textLen(c)>0&&c.getBoundingClientRect().width>0;});
      if(ps.length<2)return;
      var total=ps.reduce(function(n,p){return n+textLen(p);},0);if(total<520)return;
      var hide=ps.slice(textLen(ps[0])<140?2:1);if(!hide.length||hide.reduce(function(n,p){return n+textLen(p);},0)<160)return;
      box.setAttribute('data-mlm','1');
      hide.forEach(function(p){p.classList.add('ml-more-h');});
      moreBtn(hide[hide.length-1],function(open){hide.forEach(function(p){p.classList.toggle('ml-more-h',!open);});});
    });
  }
  function clampLong(root){
    [].slice.call(root.querySelectorAll('p')).forEach(function(p){
      if(p.hasAttribute('data-mlc')||p.classList.contains('ml-more-h')||skipText(p))return;
      if(textLen(p)<420||p.getBoundingClientRect().width<200)return;
      p.setAttribute('data-mlc','1');p.classList.add('ml-clamp');
      if(p.scrollHeight<=p.clientHeight+4){p.classList.remove('ml-clamp');return;}
      moreBtn(p,function(open){p.classList.toggle('ml-clamp',!open);});
    });
  }
  function fixNarrow(root){
    [].slice.call(root.querySelectorAll('*')).forEach(function(g){
      if(g.hasAttribute('data-mln')||g.closest('svg,table,header,nav,footer'))return;
      var cs=getComputedStyle(g);
      var isGrid=cs.display.indexOf('grid')>-1&&cs.gridTemplateColumns.split(' ').length>1;
      var isFlex=cs.display.indexOf('flex')>-1&&cs.flexDirection.indexOf('row')===0;
      if(!isGrid&&!isFlex)return;
      var kids=[].slice.call(g.children).filter(function(c){return c.getBoundingClientRect().width>0;});
      if(kids.length<2)return;
      if(!kids.some(function(c){return c.getBoundingClientRect().width<175&&textLen(c)>140;}))return;
      g.setAttribute('data-mln','1');
      if(isGrid)g.style.setProperty('grid-template-columns','minmax(0,1fr)','important');
      else{g.style.setProperty('flex-direction','column','important');kids.forEach(function(c){c.style.setProperty('width','100%','important');c.style.setProperty('max-width','none','important');c.style.setProperty('flex','0 0 auto','important');});}
      kids.forEach(function(c){c.style.setProperty('grid-column','auto','important');});
    });
  }
  function run(){
    try{
      if(!TOP)TOP=Math.round(Math.min(window.innerHeight,700)*.8);
      getRoots().forEach(function(root){ROOT=root;addStyle(root);fixNarrow(root);scanBoxes(root);readMore(root);clampLong(root);});
    }catch(e){}
  }
  var n=0;function tick(){run();if(++n<12)setTimeout(tick,900);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(tick,300);});else setTimeout(tick,300);
  var busy=false;
  function later(){if(busy)return;busy=true;setTimeout(function(){busy=false;run();},700);}
  window.addEventListener('scroll',later,{passive:true});
  document.addEventListener('click',function(){setTimeout(run,450);setTimeout(run,1600);},true);
})();

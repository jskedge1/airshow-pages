/* Section links (17 Dec 2026).
   On the live site the pages are drawn inside a closed box on the Wix page, so the browser cannot follow
   a link like href="#watch" by itself: the address changes and nothing moves. This script does the jump:
   it opens the section (fold or details) that holds the target if it is shut, then scrolls to it.
   It also follows a #part on the address when the page is opened from another page.
   Works on phones and desktop. Add with:
   <script src="https://jskedge1.github.io/airshow-pages/section-links.js" defer></script> */
(function(){
  if(window.__ukagSectionLinks)return;window.__ukagSectionLinks=1;
  var OFFSET=76;
  /* on the live site each page is drawn in an <airshow-page> element's shadow root; opened on its own it is this document */
  function roots(){
    var out=[],hs=document.querySelectorAll('airshow-page');
    for(var i=0;i<hs.length;i++){var r=hs[i].shadowRoot;if(r&&r.querySelector('.ae-body'))out.push(r);}
    out.push(document);return out;
  }
  function find(id){
    if(!id)return null;
    try{id=decodeURIComponent(id);}catch(e){}
    var rs=roots();
    for(var i=0;i<rs.length;i++){var r=rs[i],el=r.getElementById(id)||r.getElementById('f-'+id);
      if(!el){try{el=r.querySelector('[name="'+id.replace(/["\\]/g,'')+'"]');}catch(e){}}
      if(el)return el;}
    return null;
  }
  function shut(el){
    /* returns a function that opens whatever keeps el hidden, or null */
    var fold=el.closest&&el.closest('section.fold');
    if(fold&&!fold.classList.contains('open')){
      var b=fold.querySelector('.fold-btn');if(b)return function(){b.click();};
    }
    for(var d=el.closest&&el.closest('details:not([open])');d;d=d.parentElement&&d.parentElement.closest('details:not([open])')){
      return function(){var x=el;while(x){if(x.tagName==='DETAILS')x.open=true;x=x.parentElement;}};
    }
    return null;
  }
  function scrollTo(el){
    var y=el.getBoundingClientRect().top+(window.pageYOffset||document.documentElement.scrollTop||0)-OFFSET;
    var smooth=!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches);
    try{window.scrollTo({top:Math.max(0,y),behavior:smooth?'smooth':'auto'});}catch(e){window.scrollTo(0,Math.max(0,y));}
    if(!el.hasAttribute('tabindex')&&!/^(A|BUTTON|INPUT|SELECT|TEXTAREA|SUMMARY)$/.test(el.tagName))el.setAttribute('tabindex','-1');
    try{el.focus({preventScroll:true});}catch(e){}
  }
  function go(el){
    var open=shut(el);
    if(open){open();setTimeout(function(){scrollTo(el);},480);setTimeout(function(){scrollTo(el);},1100);}
    else scrollTo(el);
  }
  document.addEventListener('click',function(e){
    if(e.defaultPrevented||e.button>0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    var t=(e.composedPath&&e.composedPath()[0])||e.target;
    if(!t||!t.closest)t=e.target;
    var a=t&&t.closest?t.closest('a[href]'):null;if(!a)return;
    var h=a.getAttribute('href')||'';
    var hash='';
    if(h.charAt(0)==='#')hash=h.slice(1);
    else{
      /* a full link to this same page with a #part */
      var i=h.indexOf('#');if(i<0)return;
      var base=h.slice(0,i).replace(/[?].*$/,'').replace(/\/$/,''),here=(location.origin+location.pathname).replace(/\/$/,'');
      if(base&&base!==here)return;hash=h.slice(i+1);
    }
    if(!hash)return;
    if(hash==='top'){e.preventDefault();try{window.scrollTo({top:0,behavior:'smooth'});}catch(x){window.scrollTo(0,0);}return;}
    var el=find(hash);if(!el)return;
    e.preventDefault();
    go(el);
  });
  /* opened from another page with a #part on the address */
  var want=(location.hash||'').slice(1);
  if(want&&want!=='top'){
    var tries=0;(function look(){var el=find(want);if(el&&el.getBoundingClientRect().height>=0&&document.readyState!=='loading'){setTimeout(function(){go(el);},tries?300:900);return;}if(++tries<20)setTimeout(look,400);})();
  }
})();

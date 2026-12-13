/* Puts "© Chris Murgatroyd" on every photo of his the page shows, unless it already has it.
   Made by previews/photo-credits-src/build_credits.py: change it there, not here. */
(function(){
  var MINE=/\/(?:__NAMES__)\.(?:webp|jpe?g|png)/;
  function is(u){ return MINE.test(u||''); }
  window.cmIs=is;
  function add(box,el,bg){
    if(!box||box.querySelector('.cm-credit,.pk-cm')) return;
    /* Blackpool and Midlands add his name themselves: those run first, this only fills the gaps */
    if(getComputedStyle(box).position==='static') box.style.position='relative';
    var c=document.createElement('span'), k='cm-credit cmx';
    if(box.matches('.lu-thumb,.pc-pics button')) k+=' sm';
    else if(bg||box.matches('figure,.lu-band,.nz-jt-ph,.bgimg')) k+=' top';
    c.className=k; c.textContent='© Chris Murgatroyd'; c.cmFor=el; box.appendChild(c);
  }
  function src(el){ return el.tagName==='IMG'?(el.currentSrc||el.getAttribute('src')):getComputedStyle(el).backgroundImage; }
  function run(){
    [].forEach.call(document.querySelectorAll('.cmx'),function(c){ if(c.cmFor&&!(c.parentNode.contains(c.cmFor)&&is(src(c.cmFor)))) c.parentNode.removeChild(c); });
    [].forEach.call(document.querySelectorAll('img'),function(i){ if(!i.closest('.pic-lib')&&is(src(i))) add(i.parentElement,i); });
    [].forEach.call(document.querySelectorAll('[style*="url("],.pl-result > h3'),function(e){ if(is(src(e))) add(e,e,true); });
  }
  var t; function soon(){ clearTimeout(t); t=setTimeout(run,400); }
  function go(){ soon(); new MutationObserver(soon).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['src']}); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',go); else go();
})();

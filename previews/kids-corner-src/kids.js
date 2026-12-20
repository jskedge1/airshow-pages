<script id="kids-js">
(function(){
  /* Pip's Kids' Corner: ticks saved on this device, one running score, a quiz made from the photo cards, and a card to
     print. Made by previews/kids-corner-src/build_kids.py: change it there, not here. */
  var box=document.getElementById('pk'); if(!box) return;
  var KEY=__KEY__, CARD=__CARD__, QUIZ=__QUIZ__;
  function one(s,r){ return (r||box).querySelector(s); }
  function many(s,r){ return [].slice.call((r||box).querySelectorAll(s)); }
  var btns=many('button[data-k]'), got={}, sure=0;
  var reduce=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  try{ got=JSON.parse(localStorage.getItem(KEY)||'{}')||{}; }catch(e){ got={}; }
  function save(){ try{ localStorage.setItem(KEY,JSON.stringify(got)); }catch(e){} }
  /* Pip's drawings are kept once, hidden, and copied to where they are needed */
  function pip(slot,pose){ if(slot.getAttribute('data-pose')===pose) return; var from=one('#pkPoses [data-pose="'+pose+'"]'); if(!from) return; slot.innerHTML=from.innerHTML; slot.setAttribute('data-pose',pose); }

  /* ---- score ---- */
  var nEl=one('#pkN'), bar=one('#pkBar'), done=one('#pkDone'), say=one('#pkSay'), face=one('#pkFace'), reset=one('#pkReset');
  function words(n,t){
    if(!n) return ['map','I am ready when you are. Tap a card when you spot something!'];
    if(n===t) return ['cheer','You found every single one! I am so proud of you!'];
    if(n===1) return ['point','Your first one! Great spotting.'];
    if(t-n===1) return ['photo','Only one more to find. Keep looking!'];
    if(n>=t/2) return ['photo','You are over halfway. What sharp eyes you have!'];
    return ['point','Good work, spotter! What can you find next?'];
  }
  function confetti(){
    if(reduce) return;
    var card=one('#pkScore'), cols=['#32B4AF','#FFC23A','#D74949','#FFFFFF'];
    for(var i=0;i<46;i++){
      var c=document.createElement('i'); c.className='pk-conf';
      c.style.left=(Math.random()*100)+'%'; c.style.background=cols[i%4];
      c.style.setProperty('--fy',(card.offsetHeight*(0.7+Math.random()*0.5)).toFixed(0)+'px');
      c.style.setProperty('--fr',(Math.random()*900-450).toFixed(0)+'deg');
      c.style.animationDelay=(Math.random()*0.5).toFixed(2)+'s';
      card.appendChild(c); setTimeout(function(x){return function(){x.remove();};}(c),3200);
    }
  }
  function render(celebrate){
    var n=0, t=btns.length, was=!done.hidden;
    btns.forEach(function(b){
      var on=!!got[b.getAttribute('data-k')], lab=one('.pk-lab',b);
      b.setAttribute('aria-pressed',on?'true':'false'); if(on) n++;
      if(lab) lab.textContent=on?'Spotted!':'I saw it!';
    });
    nEl.textContent=n; one('#pkT').textContent=t; bar.style.width=(n/t*100)+'%';
    many('.pk-tally').forEach(function(p){ p.textContent=n===t?'You have spotted all '+t+'!':'You have spotted '+n+' of '+t; });
    var w=words(n,t)[1]; if(say.textContent!==w) say.textContent=w;
    pip(face,words(n,t)[0]); done.hidden=n!==t;
    if(n===t&&!was&&celebrate) confetti();
  }
  function calm(){ clearTimeout(sure); sure=0; reset.textContent='Start again'; reset.classList.remove('sure'); }
  btns.forEach(function(b){ b.addEventListener('click',function(){ var k=b.getAttribute('data-k'); got[k]=!got[k]; if(!got[k]) delete got[k]; save(); render(true); }); });
  /* two taps to clear, so a slip of the finger does not lose a whole day of spotting */
  reset.addEventListener('click',function(){
    if(!sure){ reset.textContent='Tap again to clear your ticks'; reset.classList.add('sure'); sure=setTimeout(calm,5000); return; }
    calm(); got={}; save(); render(false);
  });

  /* ---- jump buttons: stop below the site's menu, which stays at the top of the screen ---- */
  function to(el){ window.scrollTo({top:el.getBoundingClientRect().top+(window.pageYOffset||0)-150,behavior:reduce?'auto':'smooth'}); }
  many('[data-pk-go]').forEach(function(b){ b.addEventListener('click',function(){
    var el=document.getElementById(b.getAttribute('data-pk-go')); if(el) to(el);
  }); });

  /* ---- quiz: names, photos and facts are read from the cards above, so they only live in one place ---- */
  var qi=0, first=0, tried=false, qPip=one('#pkQpip'), qSay=one('#pkQsay'), qPh=one('#pkQph'), qC=one('#pkQc'), qT=one('#pkQt'), qO=one('#pkQo'), qN=one('#pkQn');
  function card(k){ var b=one('.pk-card button[data-k="'+k+'"]'); return b&&b.parentNode; }
  function name(k){ return one('h4',card(k)).textContent; }
  function mid(s){ return s.replace(/^(The|A) /,function(m){ return m.toLowerCase(); }).replace('Hot Air Balloon','hot air balloon'); }
  function line(k,c){ var p=one(c,card(k)), b=one('b',p); return p.textContent.slice(b.textContent.length).trim(); }
  function photo(k,alt){ qPh.innerHTML=one('.pk-ph',card(k)).innerHTML; var im=one('img,svg',qPh); if(im.tagName.toLowerCase()==='img') im.alt=alt; else im.setAttribute('aria-label',alt); }
  function ask(focus){
    var q=QUIZ[qi], ks=[q.k].concat(q.no), i, j, x;
    for(i=ks.length-1;i>0;i--){ j=Math.floor(Math.random()*(i+1)); x=ks[i]; ks[i]=ks[j]; ks[j]=x; }
    tried=false; qN.hidden=true; qC.hidden=false; qC.textContent='Question '+(qi+1)+' of '+QUIZ.length; qT.textContent=q.q;
    if(q.photo) photo(q.k,'Mystery photo. Here is a clue: '+line(q.k,'.pk-how'));
    else qPh.innerHTML='<span class="pk-q" aria-hidden="true">?</span>';
    pip(qPip,'tip'); qSay.textContent=qi?'Here is the next one!':'I have some questions for you!';
    qO.innerHTML='';
    ks.forEach(function(k){
      var b=document.createElement('button'), s=document.createElement('span'); b.type='button'; b.className='pk-opt'; s.textContent=name(k); b.appendChild(s);
      b.addEventListener('click',function(){ pick(b,k); }); qO.appendChild(b);
    });
    if(focus) see();
  }
  /* a new question: make sure its top can be seen, which matters on a phone */
  function see(){ qT.focus({preventScroll:true}); if(one('.pk-quiz').getBoundingClientRect().top<110) to(one('.pk-quiz')); }
  /* and after an answer, make sure Pip's reply (or the next button) is not off the bottom */
  function peek(el){ var d=el.getBoundingClientRect().bottom+24-(window.innerHeight||0); if(d>0) window.scrollBy({top:d,behavior:reduce?'auto':'smooth'}); }
  function mark(b,c,t){ b.classList.add(c); b.setAttribute('aria-disabled','true'); var i=document.createElement('i'); i.textContent=t; b.appendChild(i); }
  function pick(b,k){
    var q=QUIZ[qi]; if(b.getAttribute('aria-disabled')||!qN.hidden) return;
    if(k!==q.k){ tried=true; mark(b,'no','Not this one'); pip(qPip,'oops'); qSay.textContent='Not quite! Have another go.'; peek(qSay); return; }
    if(!tried) first++;
    mark(b,'yes','Yes!'); many('.pk-opt',qO).forEach(function(o){ if(o!==b) o.setAttribute('aria-disabled','true'); });
    photo(k,one('.pk-ph img,.pk-ph svg',card(k)).getAttribute('alt')||name(k));
    pip(qPip,'cheer'); qSay.textContent='Yes, '+mid(name(k))+'! '+line(k,'.pk-wow');
    qN.textContent=qi===QUIZ.length-1?'See how you did':'Next question'; qN.hidden=false; qN.focus({preventScroll:true}); peek(qN);
  }
  function end(){
    qC.hidden=true; qO.innerHTML=''; qi=-1;
    qT.textContent=first===QUIZ.length?'You got every one right first time!':first?'You got '+first+' out of '+QUIZ.length+' right first time.':'You finished the quiz!';
    qPh.innerHTML='<span class="pk-q" aria-hidden="true">'+(first?first+'/'+QUIZ.length:'!')+'</span>';
    pip(qPip,first===QUIZ.length?'cheer':'hello'); qSay.textContent=first===QUIZ.length?'Wow! You could be my co-pilot.':'Well done for finishing! Want another go?';
    qN.textContent='Try again'; qN.hidden=false; see();
  }
  qN.addEventListener('click',function(){ if(qi===-1){ qi=0; first=0; ask(true); return; } qi++; if(qi<QUIZ.length) ask(true); else end(); });

  /* ---- print: photos, tick boxes and Pip on one sheet ---- */
  function esc(s){ return String(s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function print(){
    var cards=many('.pk-card').map(function(c){ return '<li>'+'<div class="ph">'+one('.pk-ph',c).innerHTML.replace(/ loading="lazy"/g,'')+'</div><div class="nm"><span class="box"></span><b>'+esc(one('h4',c).textContent)+'</b></div></li>'; }).join('');
    var finds=many('.pk-find').map(function(c){ return '<li><span class="box"></span><div><b>'+esc(one('b',c).textContent)+'</b><small>'+esc(one('span span',c).textContent)+'</small></div></li>'; }).join('');
    var css='@page{size:A4;margin:10mm}*{box-sizing:border-box}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{font-family:Barlow,Arial,sans-serif;color:#10202F;margin:0 auto;max-width:190mm;min-height:270mm;display:flex;flex-direction:column}header{display:flex;align-items:center;gap:6mm;background:#1F4E8C;color:#fff;border:1mm solid #10202F;padding:2mm 5mm;margin-bottom:4mm}header svg{width:34mm;height:auto;flex:none}h1{font-size:30pt;line-height:1;font-weight:800;margin:0 0 1.5mm}header p{margin:0;font-size:12.5pt;font-weight:600}h2{font-size:15pt;line-height:1.1;font-weight:800;margin:0 0 2mm}ul{list-style:none;margin:0 0 4mm;padding:0;display:grid;gap:2.5mm}.pl{grid-template-columns:repeat(__COLS__,1fr)}.pl li{border:.7mm solid #10202F;break-inside:avoid}.ph{position:relative;border-bottom:.7mm solid #10202F}.ph img,.ph svg{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:contain}.pk-cm{position:absolute;right:1mm;bottom:1mm;font-size:6pt;color:#fff;background:#13293C;padding:.4mm 1mm}.nm{display:flex;align-items:center;gap:2mm;padding:1.8mm 2mm;font-size:11.5pt;line-height:1.1}.box{flex:none;width:6mm;height:6mm;border:.8mm solid #10202F;background:#fff}.fi{grid-template-columns:repeat(3,1fr)}.fi li{display:flex;gap:2.5mm;border:.5mm solid #10202F;padding:2mm;break-inside:avoid}.fi b{display:block;font-size:11.5pt;line-height:1.15}.fi small{display:block;font-size:9.5pt;line-height:1.25;color:#2F4354}.draw{flex:1;min-height:34mm;border:.7mm dashed #10202F;padding:2mm 3mm;font-size:13pt;font-weight:800}footer{margin-top:3mm;font-size:9.5pt;display:flex;justify-content:space-between;gap:4mm}';
    var html='<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><title>'+esc(CARD)+' spotter’s card</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow:wght@500;600;700;800&display=swap"><style>'+css+'</style></head><body><header>'+one('#pkPoses [data-pose="cheer"]').innerHTML+'<div><h1>Pip’s Super Spotter Card</h1><p>'+esc(CARD)+' spotter’s card. Tick each one when you find it.</p></div></header><h2>__SKY__</h2><ul class="pl">'+cards+'</ul><h2>More things to find</h2><ul class="fi">'+finds+'</ul><div class="draw">Draw your favourite plane here</div><footer><span>The planes can change, so don’t worry if you can’t spot them all.</span><b>Plan. Inform. Prepare. The Big Guide to UK Airshows</b></footer></body></html>';
    var w=null; try{ w=window.open('','_blank'); }catch(e){}
    if(!w||!w.document){ window.print(); return; }
    w.document.open(); w.document.write(html); w.document.close();
    /* wait for the photos, but never longer than six seconds */
    var left=0, gone=false, go=function(){ if(gone) return; gone=true; setTimeout(function(){ try{ w.focus(); w.print(); }catch(e){} },250); };
    [].forEach.call(w.document.images,function(im){ if(im.complete&&im.naturalWidth) return; left++; im.onload=im.onerror=function(){ if(!--left) go(); }; });
    if(!left) go(); else setTimeout(go,6000);
  }
  many('.pk-print').forEach(function(b){ b.addEventListener('click',print); });
  render(); ask(false);
})();
</script>

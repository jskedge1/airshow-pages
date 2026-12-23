/* Volunteer uploads (23 Dec 2026). The one place volunteers log in, send their work and see where it has got to.
   It asks the site the same questions as volunteer-hub.js (me, login, apply, upload, send, cancel, takeDown, fixed, profile), so the Wix page
   code and team.web.js stay as they are. The extra answers (best place, credit, captions, terms) go in a Details list at the end of the text,
   where Jack reads them, and details() takes them out again for the volunteer. */
(function(){
  'use strict';
  var T=window.TEAM,API=window.TEAMAPI,MAIL='contactus@ukairshowguide.co.uk',SITE='https://www.ukairshowguide.co.uk',POLICY=SITE+'/policies',TERMS='23 December 2026',KEY='ukagUploadDraft',CUT='\n\nDetails\n';
  var D={loggedIn:false,vols:{},work:[],requests:[],notes:{}},ME='',tab='upload',filter='all',busy=false,ready=false,JOIN=null,asked=false,last=null,files=[],V=null,miss=[];
  var ESC={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return ESC[c];});}
  function $(id){return document.getElementById(id);}
  function me(){return D.vols[ME]||{name:'',first:'there',roles:[],shows:[],link:'',bio:'',team:true};}
  function mine(){return D.work.filter(function(w){return w.st!=='gone'&&w.st!=='no';}).slice().sort(function(a,b){return String(b.at).localeCompare(String(a.at));});}
  function toast(t){var x=$('toast');x.textContent=t;x.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(function(){x.classList.remove('on');},3600);}
  function fail(e){toast((e&&e.message)||'Something went wrong. Please try again.');}
  // on the site this page sits in a box as tall as itself, so the page around it has to do the scrolling (see the end of search/header-search.js)
  function bring(el,smooth){
    if(!el)return;if(!API.LIVE){el.scrollIntoView({block:'start',behavior:smooth&&!matchMedia('(prefers-reduced-motion:reduce)').matches?'smooth':'auto'});return;}
    setTimeout(function(){if(el.isConnected)window.parent.postMessage({source:'ukag-scroll',y:Math.round(el.getBoundingClientRect().top)},SITE);},260);
  }
  function home(){if(API.LIVE)bring($('top'));else window.scrollTo(0,0);}
  function plural(n,a,b){return n+' '+(n===1?a:b||a+'s');}
  function today(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
  function web(u){u=String(u||'').trim();if(!u||u[0]==='@')return '';if(!/^https?:\/\//i.test(u))u='https://'+u;try{var x=new URL(u);return /^https?:$/.test(x.protocol)&&/\.[a-z]{2,}$/i.test(x.hostname)?x.href:'';}catch(e){return '';}}
  function pic(u){u=String(u||'');if(/^(blob:|data:image\/)/.test(u)||/^[\w\-./]+$/.test(u))return u;try{var x=new URL(u);return x.protocol==='https:'||x.origin===location.origin?x.href:'';}catch(e){return '';}}

  /* ---------- what can be sent ---------- */
  var KINDS={
    photo:{n:'Photos',s:'Flying, static, food, gates, queues, the walk in',send:'photo',visual:1},
    video:{n:'Video',s:'Displays, arrivals and walk rounds',send:'video',visual:1},
    clip:{n:'TikTok or short clip',s:'TikTok, a Reel or a YouTube Short',send:'video',visual:1},
    review:{n:'A review',s:'How your day really went, good and bad',send:'review'},
    tips:{n:'Show tips',s:'Parking, where to stand, what to bring',send:'tips'},
    arrivals:{n:'Arrivals report',s:'What came in, and when',send:'arrivals'},
    social:{n:'A post idea',s:'Something for Facebook, Instagram or TikTok',send:'social'}
  };
  var PLACES=['Jack can decide','Getting there and parking','Where to watch','Aircraft line up','Plan your day','Food and facilities','Photography','Airshow news','Social media'];
  var QS=[['good','What was the best bit?'],['there','How was getting there and parking?'],['fac','How were the queues, food and toilets?'],['tip','What would you tell someone going for the first time?']];
  function fresh(){return {show:'',kind:'',link:'',by:'',words:'',good:'',there:'',fac:'',tip:'',again:'',rows:[{a:'',b:'',c:''}],title:'',day:'',where:'',place:PLACES[0],credit:'name',own:false,people:false,terms:false};}
  V=fresh();
  function clean(o){var v=fresh();if(o&&typeof o==='object')Object.keys(v).forEach(function(k){if(typeof o[k]===typeof v[k]&&k!=='rows')v[k]=o[k];});if(o&&Array.isArray(o.rows))v.rows=o.rows.slice(0,40).map(function(r){return {a:String(r&&r.a||''),b:String(r&&r.b||''),c:String(r&&r.c||'')};});if(!v.rows.length)v.rows=fresh().rows;if(v.kind&&!KINDS[v.kind])v.kind='';return v;}
  function keep(){try{localStorage.setItem(KEY,JSON.stringify(Object.assign({who:ME},V,{own:false,people:false,terms:false})));}catch(e){}}
  function drop(){try{localStorage.removeItem(KEY);}catch(e){}}

  /* ---------- small pieces ---------- */
  function box(h,body,right,cls){return '<section class="box'+(cls?' '+cls:'')+'"><header><h3>'+h+'</h3>'+(right?'<p>'+right+'</p>':'')+'</header>'+body+'</section>';}
  function inp(k,label,o){o=o||{};var id='u-'+k,v=esc(V[k]);return '<div class="fld"><label for="'+id+'">'+label+(o.s?' <small>'+o.s+'</small>':'')+'</label>'+(o.area?'<textarea class="inp" id="'+id+'" data-v="'+k+'" maxlength="'+(o.max||2500)+'"'+(o.ph?' placeholder="'+esc(o.ph)+'"':'')+'>'+v+'</textarea>':'<input class="inp" id="'+id+'" data-v="'+k+'" type="'+(o.type||'text')+'" maxlength="'+(o.max||120)+'" value="'+v+'"'+(o.ph?' placeholder="'+esc(o.ph)+'"':'')+(o.more||'')+'>')+(o.after||'')+'</div>';}
  function tick(k,html){return '<label class="ck"><input type="checkbox" id="u-'+k+'" data-c="'+k+'"'+(V[k]?' checked':'')+'><span>'+html+'</span></label>';}
  function small(){return (T.SMALL_SHOWS||[]).filter(function(s,i,l){return T.SHOWS.indexOf(s)<0&&l.indexOf(s)===i;}).sort(function(a,b){return a.localeCompare(b,'en-GB');});}
  function opts(l,on){return l.map(function(s){return '<option'+(s===on?' selected':'')+'>'+esc(s)+'</option>';}).join('');}
  function showPick(id,on){return '<select class="inp" id="'+id+'"><option value="">Choose the airshow</option><optgroup label="The big shows">'+opts(T.SHOWS,on)+'</optgroup><optgroup label="Smaller shows">'+opts(small(),on)+'</optgroup></select>';}
  function credit(){var m=me();return V.credit==='none'?'':V.credit==='link'&&m.link?m.link.replace(/^https?:\/\//,''):m.name;}
  function linkWord(u){var h='';try{h=new URL(web(u)).hostname.replace(/^www\./,'');}catch(e){return '';}return /(^|\.)tiktok\.com$/.test(h)?'TikTok':/(^|\.)(youtube\.com|youtu\.be)$/.test(h)?'YouTube':/(^|\.)instagram\.com$/.test(h)?'Instagram':/(^|\.)facebook\.com$|^fb\.watch$/.test(h)?'Facebook':/(^|\.)drive\.google\.com$/.test(h)?'Google Drive':/^we\.tl$|(^|\.)wetransfer\.com$/.test(h)?'WeTransfer':h;}

  /* ---------- is each part right? The next part opens when it is ---------- */
  function rows(){return V.rows.filter(function(r){return r.b.trim();});}
  function words(){
    if(V.kind==='review')return QS.filter(function(q){return V[q[0]].trim();}).map(function(q){return q[1]+'\n'+V[q[0]].trim();}).concat(V.words.trim()||[]).concat(V.again?['Would I go again? '+V.again]:[]).join('\n\n');
    if(V.kind==='arrivals')return rows().map(function(r){return [r.a,r.b.trim(),r.c.trim()].filter(Boolean).join(' ');}).join('\n')+(V.words.trim()?'\n\n'+V.words.trim():'');
    return V.words.trim();
  }
  function goodKind(){
    var k=V.kind;if(k==='photo')return files.length>0||!!web(V.link);if(k==='video'||k==='clip')return !!web(V.link);
    if(k==='review')return QS.concat([['words']]).reduce(function(n,q){return n+V[q[0]].trim().length;},0)>=10;
    return !!k&&words().length>=10;
  }
  function missing(){
    var m=[],k=KINDS[V.kind]||{};
    if(!V.show)m.push(['u-show','Pick the airshow']);if(!V.kind)m.push(['kinds','Say what you are uploading']);
    else if(!goodKind())m.push(V.kind==='photo'?['u-files','Add a photo or paste a link']:k.send==='video'?['u-link','Paste the link to your video']:V.kind==='arrivals'?['r-b-0','Add at least one aircraft']:[V.kind==='review'?'u-good':'u-words','Write a few words']);
    if(V.link&&!web(V.link)&&(k.visual))m.push(['u-link','Check the link']);
    if(!V.title.trim())m.push(['u-title','Give it a title']);if(V.day&&V.day>today())m.push(['u-day','Check the day, it has not happened yet']);
    if(!V.own)m.push(['u-own','Tick that it is your own work']);if(k.visual&&!V.people)m.push(['u-people','Tick the box about people']);if(!V.terms)m.push(['u-terms','Read and tick the terms']);
    return m;
  }

  /* ---------- the upload page ---------- */
  function photoPart(){
    var d=files.map(function(f){return f.day;}).filter(Boolean).sort()[0];
    return '<div class="pad"><div class="drop" id="drop"><input type="file" id="u-files" accept="image/*" multiple aria-label="Choose your photos"><b>Tap to choose photos, or drop them here</b><span class="mute">Up to 10 at a time, JPG or PNG</span></div>'+
      (files.length?'<ul class="pics">'+files.map(function(f,i){return '<li><img src="'+esc(f.url)+'" alt="Your photo, '+esc(f.name)+'"><div><small>'+esc(f.name)+(f.w?', '+f.w+' by '+f.h:'')+(f.w&&Math.max(f.w,f.h)<1200?'. <span class="warn">This one is small. Send the original if you have it.</span>':'')+'</small><label class="sr" for="cap'+i+'">Caption for '+esc(f.name)+'</label><input class="inp" id="cap'+i+'" data-cap="'+i+'" maxlength="140" value="'+esc(f.cap)+'" placeholder="Caption, for example the aircraft and the time"></div><button type="button" class="lk bad" data-a="unpic" data-i="'+i+'">Remove</button></li>';}).join('')+'</ul>':'')+
      (d&&d!==V.day?'<div class="found"><span>Your photos say they were taken on <b>'+esc(T.fmt(d))+'</b>.</span><button type="button" class="lk" data-a="useday" data-i="'+esc(d)+'">Use that date</button></div>':'')+'</div>'+
      '<div class="pad">'+inp('link','Full size photos',{s:'If you have them, paste a Google Drive or WeTransfer link. This is optional.',max:300,ph:'https://',more:' inputmode="url"'})+'</div>';
  }
  function linkPart(clip){
    var w=linkWord(V.link);
    return '<div class="pad">'+inp('link',clip?'Link to your clip':'Link to your video',{s:clip?'Open it in TikTok, Instagram or YouTube, press Share, then Copy link.':'YouTube, Google Drive, WeTransfer or Facebook all work.',max:300,ph:'https://',more:' inputmode="url"',after:'<p class="hint" id="linkw">'+(w?'Found it. This is a '+esc(w)+' link.':V.link?'<span class="warn">That does not look like a link yet.</span>':'')+'</p>'})+
      (clip?inp('by','Your name on there',{s:'So I can tag you. This is optional.',max:60,ph:'@yourname'}):'')+inp('words','What is in it?',{area:true,ph:'For example, Friday arrivals from the north side'})+'</div>'+
      '<div class="pad"><h4 class="big">Only have the file on your phone?</h4><p class="mute" style="margin:4px 0 12px">Videos are too big for this page. Send it with WeTransfer to the address below, or email it if it is short. Then paste the WeTransfer link above.</p><div class="acts"><a class="btn o" href="https://wetransfer.com/" target="_blank" rel="noopener">Open WeTransfer</a><button type="button" class="btn o" data-a="mailcopy">Copy my email address</button><a href="mailto:'+MAIL+'">'+MAIL+'</a></div></div>';
  }
  function kindPart(){
    var k=V.kind;
    if(k==='photo')return photoPart();if(k==='video')return linkPart(false);if(k==='clip')return linkPart(true);
    if(k==='review')return '<div class="pad"><p class="mute" style="margin-bottom:16px">Answer the ones you can. Be honest. If the car park was a mess, say so.</p>'+QS.map(function(q){return inp(q[0],q[1],{area:true,max:1200});}).join('')+'<p class="lab" id="againl">Would you go again?</p><div class="quick" role="group" aria-labelledby="againl" style="margin-bottom:18px">'+['Yes','Maybe','No'].map(function(a){return '<button type="button" data-a="again" data-i="'+a+'" aria-pressed="'+(V.again===a)+'">'+a+'</button>';}).join('')+'</div>'+inp('words','Anything else?',{area:true,max:2000})+'</div>'+
      '<div class="pad"><p class="big">Got photos to go with it?</p><p class="mute">Send the review first, then send your photos as a second upload. I will put them together.</p></div>';
    if(k==='arrivals')return '<div class="pad"><p class="mute" style="margin-bottom:14px">One line for each aircraft. The time can be rough.</p>'+V.rows.map(function(r,i){return '<div class="arr"><input class="inp" type="time" id="r-a-'+i+'" data-r="a" data-i="'+i+'" aria-label="Time" value="'+esc(r.a)+'"><input class="inp" id="r-b-'+i+'" data-r="b" data-i="'+i+'" maxlength="60" aria-label="Aircraft" placeholder="Aircraft, for example F-35A" value="'+esc(r.b)+'"><input class="inp" id="r-c-'+i+'" data-r="c" data-i="'+i+'" maxlength="80" aria-label="Anything else about it" placeholder="Runway, tail number, notes" value="'+esc(r.c)+'"><button type="button" class="lk bad" data-a="unrow" data-i="'+i+'">Remove</button></div>';}).join('')+'<button type="button" class="btn o" data-a="row">Add another aircraft</button></div><div class="pad">'+inp('words','Anything that did not turn up, or was a surprise?',{area:true})+'</div>';
    return '<div class="pad">'+(k==='tips'?inp('words','Your tips',{area:true,max:5000,s:'Parking, the best place to stand, food, toilets, getting out at the end.',ph:'For example, get there by 8:30. The far end of the car park is closer to the exit.'}):inp('words','Your idea',{area:true,max:3000,s:'What the post would say, and which photo or clip would go with it.'}))+'</div>';
  }
  function slip(){
    var k=KINDS[V.kind],f=V.kind==='photo'?(files.length?plural(files.length,'photo'):web(V.link)?linkWord(V.link)+' link':''):k&&k.send==='video'?(web(V.link)?linkWord(V.link)+' link':''):k&&goodKind()?(V.kind==='arrivals'?plural(rows().length,'aircraft','aircraft'):plural(words().split(/\s+/).length,'word')):'';
    var L=[['Airshow',V.show],['What',k&&k.n],['Sending',f],['Title',V.title.trim()],['Day',V.day?T.fmt(V.day):''],['Where',V.where.trim()],['Best place',V.kind?V.place:''],['Credit',V.credit==='none'?'No name':credit()]];
    return '<dl>'+L.map(function(x){return '<div><dt>'+x[0]+'</dt><dd'+(x[1]?'':' class="no"')+'>'+esc(x[1]||'Not yet')+'</dd></div>';}).join('')+'</dl>';
  }
  function look(){
    var c=credit(),im=files[0]?files[0].url:'',p=(V.kind==='photo'&&files[0]&&files[0].cap)||V.words||V.good;
    return (KINDS[V.kind]&&KINDS[V.kind].visual?'<figure>'+(im?'<img src="'+esc(im)+'" alt="">':'<p class="mute" style="padding:24px">Your picture shows here.</p>')+(c?'<figcaption>© '+esc(c)+'</figcaption>':'')+'</figure>':'')+
      '<div class="w"><h4>'+esc(V.title.trim()||'Your title')+'</h4><p>'+esc((c?({photo:'Photo by ',video:'Video by ',clip:'Clip by '}[V.kind]||'By ')+c:'No name shown')+(V.show?', '+V.show:''))+'</p>'+(p?'<p style="margin-top:8px;color:var(--ink)">'+esc(p.length>170?p.slice(0,168).replace(/\s+\S*$/,'')+'...':p)+'</p>':'')+'</div>';
  }
  function uploadPage(){
    var m=me(),my=(m.shows||[]).slice(0,8),k=KINDS[V.kind],s1=!!V.show,s2=s1&&!!k,s3=s2&&goodKind(),done='<span class="ok">Done</span>';
    if(D.status==='paused')return '<div class="in">'+box('Your account is paused','<div class="pad"><p>Sending is switched off for now. Everything you have sent is still under My uploads.</p><p style="margin-top:8px">To start again, email me at <a href="mailto:'+MAIL+'">'+MAIL+'</a>.</p></div>')+'</div>';
    return '<div class="in"><h2 tabindex="-1">Upload something</h2><p class="lead">Start with the airshow. The next part opens as you go, and it saves as you type.</p><div class="up"><div class="stack">'+
      (D.notes[ME]&&!last?'<div class="note"><h3>A note from me</h3><p>'+esc(D.notes[ME])+'</p><p class="sg">Jack</p></div>':'')+(last?receipt():'')+(V.back?'<div class="found" style="margin:0"><span>Your last upload was not finished, so I have put it back. Any photos need adding again.</span><button type="button" class="lk" data-a="clear">Start fresh</button></div>':'')+
      box('Which airshow?','<div class="pad">'+(my.length?'<p class="lab" id="mys">Your shows</p><div class="quick" role="group" aria-labelledby="mys">'+my.map(function(x){return '<button type="button" data-a="show" data-i="'+esc(x)+'" aria-pressed="'+(V.show===x)+'">'+esc(x)+'</button>';}).join('')+'</div>':'')+'<div class="fld"><label for="u-show">'+(my.length?'Or any other show':'Airshow')+'</label>'+showPick('u-show',V.show)+'</div></div>',s1?done:'')+
      (s1?box('What are you uploading?','<div class="kinds" id="kinds" tabindex="-1">'+Object.keys(KINDS).map(function(x){return '<button type="button" data-a="kind" data-i="'+x+'" aria-pressed="'+(V.kind===x)+'"><b>'+KINDS[x].n+'</b><span>'+KINDS[x].s+'</span></button>';}).join('')+'</div>',s2?done:''):'')+
      (s2?box({photo:'Your photos',video:'Your video',clip:'Your clip',review:'Your review',tips:'Your tips',arrivals:'What came in',social:'Your idea'}[V.kind],kindPart(),'<span id="k-ok">'+(s3?done:'')+'</span>'):'')+
      '<div class="stack" id="rest"'+(s3?'':' hidden')+'>'+(s2?box('Where, what and when','<div class="pad">'+inp('title','Title',{max:90,s:'What someone would call it.',ph:'For example, Red Arrows from the bandstand'})+'<div class="two">'+inp('day','Which day was it?',{type:'date',more:' max="'+today()+'"'})+'<div class="fld"><label for="u-place">Where would it help most?</label><select class="inp" id="u-place" data-v="place">'+opts(PLACES,V.place)+'</select></div></div>'+inp('where','Where were you stood?',{s:'It helps me put it in the right part of the page. This is optional.',ph:'For example, by the bandstand, near the front'})+'</div>')+
        box('Your name and the terms','<div class="pad"><fieldset><legend class="lab">How should I credit you?</legend><div class="radios">'+[['name',esc(m.name)]].concat(m.link?[['link',esc(m.link.replace(/^https?:\/\//,''))]]:[]).concat([['none','Do not show my name']]).map(function(c){return '<label class="ck"><input type="radio" name="credit" value="'+c[0]+'"'+(V.credit===c[0]?' checked':'')+'><span>'+c[1]+'</span></label>';}).join('')+'</div></fieldset></div><div class="pad">'+
          tick('own','<b>This is my own work.</b>')+(k.visual?tick('people','People in it are happy to be shown, and there are no close ups of children.'):'')+tick('terms','<b>My work stays mine.</b> It can be shared on the website and on social media, with my name on it if I choose. I have read the <a href="'+POLICY+'" target="_blank" rel="noopener">terms</a>, section 10 of Copyright and Photos.')+'</div>'+
          '<div class="pad"><div class="err" id="err" role="alert" hidden></div><div class="acts"><button type="button" class="btn w" id="send" data-a="send">Send it to Jack</button><button type="button" class="btn o w" data-a="email">Email it instead</button></div><p class="hint" id="prog" role="status">Sending puts it straight into my list, so you can see where it has got to.</p><div id="mailbox"></div></div>'):'')+'</div>'+
      '</div><aside class="side'+(s1?'':' none')+'"><section class="box slip"><header><h3>Your upload so far</h3></header><div id="slip">'+slip()+'</div></section>'+(s2?'<section class="box look"><header><h3>How it could look</h3></header><div id="look">'+look()+'</div></section>':'')+'</aside></div></div>';
  }
  // the parts that change while typing, without touching the field being typed in
  function live(){if($('slip'))$('slip').innerHTML=slip();if($('look'))$('look').innerHTML=look();var g=goodKind();if($('rest'))$('rest').hidden=!g;if($('k-ok'))$('k-ok').innerHTML=g?'<span class="ok">Done</span>':'';if(miss.length&&$('err')&&!$('err').hidden){miss=missing();errs();}}

  /* ---------- the Details list at the end of the text ---------- */
  function payload(){
    var k=KINDS[V.kind],L=['Best place: '+V.place,'Credit: '+(V.credit==='none'?'no name please':credit())];
    if(V.kind==='clip'){L.push('Short clip'+(linkWord(V.link)?' on '+linkWord(V.link):''));if(V.by.trim())L.push('Tag: '+V.by.trim());}
    if(V.kind==='photo')files.forEach(function(f,i){if(f.cap.trim())L.push('Photo '+(i+1)+': '+f.cap.trim());});
    L.push('Terms: agreed on '+T.fmt(today())+', version '+TERMS);
    return {kind:k.send,title:V.title.trim(),show:V.show,day:V.day,where:V.where.trim(),link:k.visual?web(V.link).replace(/^https?:\/\//,''):'',text:words().slice(0,4200)+CUT+L.join('\n')};
  }
  function details(w){var t=String(w.text||''),i=t.lastIndexOf(CUT);if(i<0&&t.indexOf('Details\n')===0)return {text:'',list:t.slice(8).split('\n')};return i<0?{text:t,list:[]}:{text:t.slice(0,i),list:t.slice(i+CUT.length).split('\n')};}
  function mailText(p){return 'Hi Jack,\n\nHere is something for the guide.\n\nAirshow: '+p.show+'\nWhat: '+KINDS[V.kind].n+'\nTitle: '+p.title+'\nDay: '+(p.day?T.fmt(p.day):'not sure')+'\nWhere I was: '+(p.where||'not said')+(p.link?'\nLink: https://'+p.link:'')+'\n\n'+p.text+'\n\n'+me().name;}
  function mailLink(p){return 'mailto:'+MAIL+'?subject='+encodeURIComponent('Upload, '+KINDS[V.kind].n+', '+p.show)+'&body='+encodeURIComponent(mailText(p).slice(0,1700));}
  function errs(){var e=$('err');e.hidden=!miss.length;e.innerHTML=miss.length?'<b>Nearly there.</b><ul>'+miss.map(function(x){return '<li><button type="button" data-a="goerr" data-i="'+x[0]+'">'+esc(x[1])+'</button></li>';}).join('')+'</ul>':'';}
  function check(){miss=missing();errs();if(miss.length){bring($('err'));return false;}return true;}
  function send(){
    if(busy||!check())return;busy=true;var b=$('send'),pr=$('prog'),n=V.kind==='photo'?files.length:0,p=payload();b.disabled=true;pr.textContent=n?'Sending photo 1 of '+n:'Sending';
    API.uploadPhotos(n?files.map(function(f){return f.file;}):[],function(i,of){pr.textContent=i<of?'Sending photo '+(i+1)+' of '+of:'Nearly done';}).then(function(urls){return API.call('send',Object.assign(p,{imgs:urls,n:n}));}).then(function(v){
      last={p:p,n:n,kind:KINDS[V.kind].n,at:new Date(),mail:mailLink(p)};files.forEach(function(f){URL.revokeObjectURL(f.url);});files=[];var s=V.show;V=fresh();V.show=s;drop();take(v);var r=$('receipt');if(r){bring(r);r.querySelector('h3').focus({preventScroll:true});}
    }).catch(function(e){var x=$('err');if(x){x.hidden=false;x.textContent=(e&&e.message)||'That did not send. Please try again.';bring(x);b.disabled=false;pr.textContent='Nothing was lost. Press send to try again.';}else fail(e);}).then(function(){busy=false;});
  }
  function receipt(){
    var p=last.p;return '<section class="box done" id="receipt"><header><h3 tabindex="-1">Sent. Thank you, '+esc(me().first)+'</h3><p>'+esc(T.when(last.at))+'</p></header><div class="slip"><dl>'+[['Title',p.title],['Airshow',p.show],['What',last.kind+(last.n>1?', '+last.n+' files':'')],['Terms','Agreed on '+T.fmt(today())]].map(function(x){return '<div><dt>'+x[0]+'</dt><dd>'+esc(x[1])+'</dd></div>';}).join('')+'</dl></div><div class="pad"><p style="margin-bottom:14px">I will have a look and you can follow it under My uploads. If you have bigger files, email them to <a href="'+esc(last.mail)+'">'+MAIL+'</a>.</p><div class="acts"><button type="button" class="btn n" data-a="tab" data-i="uploads">See my uploads</button><button type="button" class="lk" data-a="closer">Send something else</button></div></div></section>';
  }

  /* ---------- my uploads ---------- */
  var WAY=['Sent','Checking','Live'],AT={sent:0,checking:1,change:1,live:2,removal:2};
  function uploadsPage(){
    var all=mine(),kinds=Object.keys(T.KIND).filter(function(k){return all.some(function(w){return w.k===k;});}),l=all.filter(function(w){return filter==='all'||w.k===filter;}),n=function(s){return all.filter(function(w){return s.indexOf(w.st)>-1;}).length;};
    return '<div class="in"><h2 tabindex="-1">My uploads</h2><p class="lead">Everything you have sent, where it has got to, and the page it is on. This is your record, so keep a copy if you need proof of what you have done.</p>'+
      '<div class="sum"><div><b>'+all.length+'</b><span>Sent in all</span></div><div><b>'+n(['live'])+'</b><span>Live on the guide</span></div><div><b>'+n(['sent','checking'])+'</b><span>With Jack</span></div><div><b>'+n(['change'])+'</b><span>Waiting for you</span></div></div>'+
      '<div class="acts" style="justify-content:space-between"><div class="filt" role="group" aria-label="Show">'+(kinds.length>1?['all'].concat(kinds).map(function(k){return '<button type="button" data-a="filter" data-i="'+k+'" aria-pressed="'+(filter===k)+'">'+(k==='all'?'Everything':T.KIND[k])+'</button>';}).join(''):'')+'</div>'+(all.length?'<button type="button" class="lk" data-a="record">Copy my record</button>':'')+'</div><div id="recbox"></div>'+
      (l.length?l.map(work).join(''):'<div class="box pad"><p class="big">Nothing here yet.</p><p class="mute" style="margin-bottom:14px">Your first upload shows here as soon as you send it.</p><button type="button" class="btn" data-a="tab" data-i="upload">Upload something</button></div>')+'</div>';
  }
  function work(w){
    var d=details(w),im=pic((w.imgs||[])[0]),u=web(w.link),i=AT[w.st]==null?0:AT[w.st];
    return '<article class="wk"><div class="ph'+(im?'':' tx')+'">'+(im?'<img src="'+esc(im)+'" alt="" loading="lazy">':esc(T.KIND[w.k]||'Upload'))+'</div><div><h3>'+esc(w.title)+'</h3><p class="m">'+esc([T.KIND[w.k],w.show,w.day?T.fmt(w.day):'',w.n>1?w.n+' files':''].filter(Boolean).join(', '))+'</p>'+
      '<ol class="way" aria-label="Where it has got to">'+WAY.map(function(x,n){return '<li'+(n<=i?' class="on"':'')+'>'+x+(n===0&&w.at?'<br>'+esc(T.fmt(w.at)):'')+'</li>';}).join('')+'</ol>'+
      (w.st==='live'&&w.page?'<p class="msg">Live on <b>'+esc(w.page)+'</b></p>':w.st==='change'?'<div class="msg ask"><b>Jack asks:</b> '+esc(w.msg||'Please have another look at this one.')+'</div>':w.st==='removal'?'<p class="msg">You have asked for this to come down. I will do it within 14 days and it will leave this list.</p>':'')+
      (d.text||d.list.length||u?'<details><summary>What you sent</summary>'+(u?'<p>Link: <a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+esc(w.link)+'</a></p>':'')+(d.text?'<pre>'+esc(d.text)+'</pre>':'')+(d.list.length?'<ul class="mute">'+d.list.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul>':'')+'</details>':'')+
      '<div class="acts">'+(w.st==='change'?'<button type="button" class="btn n" data-a="fixed" data-i="'+esc(w.id)+'">I have made the change</button>':'')+(w.st==='removal'?'':'<button type="button" class="lk bad" data-a="'+(w.st==='live'?'down':'cancel')+'" data-i="'+esc(w.id)+'">'+(w.st==='live'?'Ask to take it down':'Cancel this')+'</button>')+'</div></div></article>';
  }
  function record(){
    var m=me();return 'Upload record for '+m.name+'\nThe Big Guide to UK Airshows, '+T.fmt(today())+'\nOn the team since '+(T.fmt(m.joined)||'not known')+'\n\n'+mine().map(function(w){var t=details(w).list.filter(function(x){return /^Terms:/.test(x);})[0];return [w.title,[T.KIND[w.k],w.show,w.day?T.fmt(w.day):''].filter(Boolean).join(', '),'Sent '+T.fmt(w.at)+'. '+(T.ST[w.st]||['Sent'])[0]+(w.page?' on '+w.page:''),t].filter(Boolean).join('\n');}).join('\n\n');
  }

  /* ---------- what I need ---------- */
  function needPage(){
    var n=[D.notes[ME],D.notes.all].filter(Boolean),r=D.requests||[];
    return '<div class="in"><h2 tabindex="-1">What I need</h2><p class="lead">The things that would help the guide most right now. Pick one and the upload page is filled in for you.</p><div class="up"><div>'+
      box('On my list','<div class="pad">'+(r.length?'<ul class="rows">'+r.map(function(x){return '<li><div><b>'+esc(x.t)+'</b><span>'+esc([T.KIND[x.k],x.show].filter(Boolean).join(', '))+'</span>'+(x.s?'<p class="mute">'+esc(x.s)+'</p>':'')+'</div><button type="button" class="btn n" data-a="need" data-i="'+esc(x.id)+'">I can send this</button></li>';}).join('')+'</ul>':'<p>Nothing special right now. Photos of gates, car parks and toilets are always useful, because they help first timers more than anything.</p>')+'</div>')+
      '</div><aside class="stack">'+n.map(function(x,i){return '<div class="note"><h3>'+(D.notes[ME]&&i===0?'A note for you':'A note for the team')+'</h3><p>'+esc(x)+'</p><p class="sg">Jack</p></div>';}).join('')+'</aside></div></div>';
  }

  /* ---------- my profile ---------- */
  function chips(name,l,on){return '<div class="chips">'+l.map(function(x){return '<label><input type="checkbox" name="'+name+'" value="'+esc(x)+'"'+((on||[]).indexOf(x)>-1?' checked':'')+'><span>'+esc(x)+'</span></label>';}).join('')+'</div>';}
  function showChips(name,on){var sm=small(),open=sm.some(function(s){return (on||[]).indexOf(s)>-1;});return chips(name,T.SHOWS,on)+'<details'+(open?' open':'')+' style="margin-top:10px"><summary class="lk">Smaller shows</summary>'+chips(name,sm,on)+'</details>';}
  function pf(id,l,v,o){o=o||{};return '<div class="fld"><label for="'+id+'">'+l+(o.s?' <small>'+o.s+'</small>':'')+'</label>'+(o.area?'<textarea class="inp" id="'+id+'" maxlength="'+o.max+'">'+esc(v)+'</textarea>':'<input class="inp" id="'+id+'" maxlength="'+o.max+'" value="'+esc(v)+'"'+(o.more||'')+'>')+'</div>';}
  function profilePage(){
    var m=me(),all=mine(),live=all.filter(function(w){return w.st==='live';});
    return '<div class="in"><h2 tabindex="-1">My profile</h2><p class="lead">How your name shows on the guide, what you like doing and the shows you go to. Your email always stays private.</p><div class="up"><form class="stack" id="pf" novalidate>'+
      box('Your credit','<div class="pad">'+pf('p-name','Name on your work',m.name,{max:60,more:' autocomplete="name"'})+pf('p-link','A link people can follow',m.link,{max:200,s:'Instagram, TikTok, YouTube, Flickr or your own site. This is optional.'})+pf('p-bio','A line about you',m.bio,{max:240,area:1})+'<label class="ck" style="padding:0"><input type="checkbox" id="p-team"'+(m.team!==false?' checked':'')+'><span>Show me on the Meet the team page</span></label></div>')+
      box('What you like doing','<div class="pad">'+chips('roles',T.ROLES,m.roles)+'</div>')+box('Your shows','<div class="pad"><p class="mute" style="margin-bottom:12px">These show first when you upload.</p>'+showChips('shows',m.shows)+'</div>')+
      '<div class="acts"><button class="btn w" type="submit">Save my profile</button></div></form><aside class="side">'+
      '<section class="box slip"><header><h3>'+esc(m.name)+'</h3></header><dl>'+[['On the team',m.joined?'Since '+T.fmt(m.joined):'Yes'],['Sent in',plural(all.length,'upload')],['On the guide',String(live.length)],['Shows',String((m.shows||[]).length)]].map(function(x){return '<div><dt>'+x[0]+'</dt><dd>'+esc(x[1])+'</dd></div>';}).join('')+'</dl></section>'+
      '<section class="box look"><header><h3>How your credit looks</h3></header><figure><img src="'+esc(pic((live[0]&&live[0].imgs||[])[0])||'join-img/vh-chinook.webp')+'" alt=""><figcaption id="pc">© '+esc(m.name)+'</figcaption></figure><div class="w"><p id="pb">'+esc(m.bio||'Your line about you shows here.')+'</p></div></section><button type="button" class="lk" data-a="logout">Log out</button></aside></div></div>';
  }

  /* ---------- terms and guidelines ---------- */
  function termsPage(){
    return '<div class="in"><h2 tabindex="-1">Terms and guidelines</h2><p class="lead">The short version of what you agree to when you send something. The full words are in the policies.</p><div class="stack">'+
      box('Your work stays yours','<div class="pad"><ul class="terms"><li>You keep the copyright in everything you send me.</li><li>You give me permission to publish it on the website and its social media pages, and to edit it for length, layout or clarity without changing its meaning.</li><li>You are credited as you choose, or not at all if you prefer.</li><li>You can ask me to remove your work at any time, and I will take it down from the site within 14 days. Posts already shared on social media may stay up, but I will remove them where I can.</li><li>Taking part is voluntary and unpaid, with no minimum commitment.</li></ul><p style="margin-top:14px"><a href="'+POLICY+'" target="_blank" rel="noopener">Read the full policies</a>. This is section 10 of Copyright and Photos.</p></div>')+
      '<div class="three"><div><h3>Please do</h3><ul><li>Send work that is your own<span>Your photos, your words, your video.</span></li><li>Be honest<span>If the car park was a mess, say so.</span></li><li>Tell me the show and the date<span>Things change year to year.</span></li><li>Follow each show\'s rules<span>Please see the rules before you go.</span></li></ul></div><div><h3>Check with me first</h3><ul><li>Close ups of people<span>Especially children. I would rather check than guess.</span></li><li>Show logos and official material<span>I only use these with the organiser\'s permission.</span></li><li>Anything from behind the barriers<span>Media passes and private areas have their own rules.</span></li></ul></div><div><h3>Please don\'t</h3><ul><li>Join if you are under 18<span>Volunteering and uploads are for 18 and over.</span></li><li>Send other people\'s photos<span>Even with credit, unless they have said yes.</span></li><li>Fly drones at a show<span>It is not allowed, and it puts the display at risk.</span></li><li>Speak for the guide without asking<span>Organisers and press come to me first.</span></li></ul></div></div></div></div>';
  }

  /* ---------- logging in and joining ---------- */
  function outPage(){
    return '<div class="page"><div class="in"><div class="three"><div><h3>Send it in minutes</h3><p>Pick the airshow, say what it is, add your photos or a link, and press send. It works on your phone at the show.</p></div><div><h3>Your work stays yours</h3><p>You keep the copyright. It goes on the website and social media with your name on it, and you can ask for it to come down at any time.</p></div><div><h3>See where it goes</h3><p>Follow each upload until it is live, with the page it is on. You always have a full record of what you have done.</p></div></div><div class="found" style="margin-top:24px"><span><b>Not on the team yet?</b> Have a read of the Join the team page first, then come back and ask to join.</span><a class="btn o" href="'+SITE+'/join-the-team" target="_top">Join the team</a></div></div></div>'+sep();
  }
  function sep(){return '<div class="sep"><div class="in"><p><b>Looking for My Airshow Hub?</b> Your trips and plans are kept there, away from this page. It is the same account, so you only need one log in.</p><a class="btn o" href="'+SITE+'/my-airshow-hub" target="_top">Open My Airshow Hub</a></div></div>';}
  function joinPage(){
    var v=me(),j=JOIN||{roles:[],shows:[]};
    if(D.status==='waiting')return '<div class="page"><div class="in">'+box('Thanks, you are on the list','<div class="pad"><p>I will email you when you are switched on. Then this page opens up with everything in it.</p>'+((v.roles||[]).length?'<p style="margin-top:10px"><b>You asked to help as:</b> '+esc(v.roles.join(', '))+'</p>':'')+'<button type="button" class="lk" data-a="logout" style="margin-top:8px">Log out</button></div>')+'</div></div>'+sep();
    return '<div class="page"><div class="in"><h2 tabindex="-1">Ask to join the team</h2><p class="lead">You are logged in. Tell me a bit about you and I will switch you on. It is voluntary, and you can do as much or as little as you like.</p><form class="stack" id="jf" novalidate>'+
      box('About you','<div class="pad">'+pf('j-name','Your name',v.name,{max:60,more:' autocomplete="name"'})+pf('j-msg','A bit about you','',{max:1200,area:1,s:'How long you have been going to airshows, your kit, and any links to your work.'})+'</div>')+box('What would you like to do?','<div class="pad">'+chips('roles',T.ROLES,(v.roles||[]).length?v.roles:j.roles)+'</div>')+box('Which shows do you go to?','<div class="pad">'+showChips('shows',(v.shows||[]).length?v.shows:j.shows)+'</div>')+
      box('Before you ask','<div class="pad"><label class="ck"><input type="checkbox" id="j-age"><span><b>I am 18 or over.</b> Volunteering and uploads are for adults only.</span></label><label class="ck"><input type="checkbox" id="j-ok"><span>I have read the <a href="'+POLICY+'" target="_blank" rel="noopener">terms</a>. My work stays mine, and it can be shared on the website and on social media.</span></label></div><div class="pad"><div class="err" id="j-err" role="alert" hidden></div><button class="btn w" type="submit">Ask to join</button></div>')+'</form></div></div>'+sep();
  }

  /* ---------- drawing ---------- */
  var TABS=[['upload','Upload'],['uploads','My uploads'],['need','What I need'],['profile','My profile'],['terms','Terms']],PAGE={upload:uploadPage,uploads:uploadsPage,need:needPage,profile:profilePage,terms:termsPage};
  function draw(){
    var on=D.loggedIn&&(D.status==='active'||D.status==='paused'),m=me(),all=mine(),ch=all.filter(function(w){return w.st==='change';}).length;
    $('top').className='top'+(on?'':' big');$('tabs').hidden=!on;
    if(!ready){$('banner').innerHTML='<h1>Volunteers</h1><p>Loading</p>';$('main').innerHTML='';return;}
    if(!D.loggedIn){$('banner').innerHTML='<h1>Volunteer log in</h1><p>Send me your airshow photos, videos, reviews and tips, and see them go live on the guide.</p><div class="acts"><button type="button" class="btn" data-a="login">Log in</button><button type="button" class="btn o" data-a="signup">I am new</button></div><p style="font-size:16px">Already have a My Airshow Hub or forum account? Use the same one. For 18 and over.</p>';$('main').innerHTML=outPage();return;}
    $('banner').innerHTML='<h1>Hello, '+esc(m.first||'there')+'</h1>'+(on?'<div class="who"><span><b>'+all.length+'</b> sent</span><span><b>'+all.filter(function(w){return w.st==='live';}).length+'</b> live on the guide</span>'+(ch?'<span><b>'+ch+'</b> waiting for you</span>':'')+'</div>':'<p>'+(D.status==='waiting'?'You are on the list.':'One more thing before you can upload.')+'</p>')+(D.isAdmin&&API.LIVE?'<div class="acts"><a class="btn o" href="'+SITE+'/site-admin?open=team" target="_top">Open my admin</a></div>':'');
    if(!on){$('main').innerHTML=joinPage();return;}
    $('tablist').innerHTML=TABS.map(function(t){return '<button type="button" role="tab" id="t-'+t[0]+'" data-a="tab" data-i="'+t[0]+'" aria-controls="panel" aria-selected="'+(tab===t[0])+'" tabindex="'+(tab===t[0]?0:-1)+'">'+t[1]+(t[0]==='uploads'&&ch?'<em>'+ch+'</em>':'')+'</button>';}).join('');
    $('main').innerHTML='<div class="page" id="panel" role="tabpanel" aria-labelledby="t-'+tab+'">'+PAGE[tab]()+'</div>'+sep();
  }
  function redraw(focus){var id=document.activeElement&&document.activeElement.id,y=window.scrollY;draw();window.scrollTo(0,y);var e=$(focus||id);if(e&&e.focus)e.focus({preventScroll:true});}
  function take(v){
    D=v||{};D.vols=D.vols||{};D.work=D.work||[];D.notes=D.notes||{};D.requests=D.requests||[];if(v&&v.meId)ME=v.meId;ready=true;readJoin(v);
    if(D.loggedIn&&!take.back){take.back=true;try{var o=JSON.parse(localStorage.getItem(KEY));if(o&&o.who===ME&&(o.kind||o.title)){V=clean(o);V.back=true;}}catch(e){}}
    if(!V.show&&D.loggedIn&&(me().shows||[]).length===1)V.show=me().shows[0];
    draw();if(JOIN&&JOIN.join&&!asked&&!D.loggedIn){asked=true;login('signup');}
  }
  function readJoin(v){
    if(JOIN)return;var j=v&&v.joinAsk;if(!j){try{var q=new URLSearchParams(location.search);j={join:q.get('join')==='1',roles:(q.get('roles')||'').split(','),shows:(q.get('shows')||'').split(',')};}catch(e){j={};}}
    var all=Object.assign({},T.SHOW_KEYS,T.SMALL_SHOW_KEYS);function names(k,m){return (k||[]).map(function(x){return m[String(x).trim()];}).filter(function(x,i,l){return x&&l.indexOf(x)===i;});}JOIN={join:!!j.join,roles:names(j.roles,T.ROLE_KEYS),shows:names(j.shows,all)};
  }
  function login(mode){if(busy)return;busy=true;API.call('prompt',{mode:mode}).then(function(v){take(v);if(v.loggedIn){toast('Logged in');home();}}).catch(fail).then(function(){busy=false;});}
  function go(t){tab=t;draw();var y=$('tabs').getBoundingClientRect().top+window.scrollY;if(API.LIVE)bring($('tabs'));else window.scrollTo(0,Math.max(0,y));var b=$('t-'+t);if(b)b.parentNode.scrollLeft=b.offsetLeft-60;var h=$('panel').querySelector('h2');if(h)h.focus({preventScroll:true});}
  function open(el){setTimeout(function(){var e=$('main').querySelectorAll('.up>.stack>.box');bring(e[el],true);},30);}
  function copy(t,ok,holder){
    function byHand(){var a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();var y=false;try{y=document.execCommand('copy');}catch(e){}a.remove();if(y)toast(ok);else if(holder)holder.innerHTML='<div class="fld" style="margin:14px 0"><label for="bh">Press and hold to copy</label><textarea class="inp" id="bh" readonly>'+esc(t)+'</textarea></div>';else toast(t);}
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){toast(ok);},byHand);else byHand();
  }

  /* ---------- photos: size and the day they were taken, read on the device ---------- */
  function taken(buf){
    try{var d=new DataView(buf),o=2;if(d.getUint16(0)!==0xFFD8)return '';
      while(o<d.byteLength-4){var mk=d.getUint16(o),len=d.getUint16(o+2);if(mk===0xFFE1&&d.getUint32(o+4)===0x45786966){
        var b=o+10,le=d.getUint16(b)===0x4949,g=function(p){return d.getUint16(b+p,le);},l=function(p){return d.getUint32(b+p,le);},find=function(at,tag){for(var i=0,n=g(at);i<n;i++)if(g(at+2+i*12)===tag)return at+2+i*12;return 0;};
        var x=find(l(4),0x8769);if(!x)return '';var e=find(l(x+8),0x9003);if(!e)return '';var p=l(e+8),s='';for(var c=0;c<10;c++)s+=String.fromCharCode(d.getUint8(b+p+c));
        return /^(19|20)\d\d:\d\d:\d\d$/.test(s)?s.replace(/:/g,'-'):'';}
        if((mk&0xFF00)!==0xFF00)return '';o+=2+len;}
    }catch(e){}return '';
  }
  function addFiles(list){
    var add=[].slice.call(list),go=[];
    add.forEach(function(f){
      if(files.length+go.length>=10)return toast('Up to 10 photos at a time');if(/^video/.test(f.type))return toast('Videos go in as a link. Pick Video above');if(f.type&&!/^image/.test(f.type))return toast(f.name+' is not a photo');if(f.size>40*1048576)return toast(f.name+' is over 40 MB. Add it as a link instead');
      go.push({file:f,name:f.name,url:URL.createObjectURL(f),cap:'',w:0,h:0,day:''});});
    if(!go.length)return;files=files.concat(go);redraw();
    Promise.all(go.map(function(x){return Promise.all([new Promise(function(r){var i=new Image();i.onload=function(){x.w=i.naturalWidth;x.h=i.naturalHeight;r();};i.onerror=r;i.src=x.url;}),x.file.slice(0,262144).arrayBuffer().then(function(b){var d=taken(b);x.day=d&&d<=today()?d:'';}).catch(function(){})]);})).then(function(){redraw();});
  }

  /* ---------- what each button does ---------- */
  function act(name,id,ok){return API.call(name,{id:id}).then(function(v){take(v);toast(ok);}).catch(fail);}
  function sure(b,t){if(b.dataset.sure)return true;b.dataset.sure='1';var w=b.textContent;b.textContent=t;setTimeout(function(){if(b.isConnected){b.textContent=w;b.dataset.sure='';}},4000);return false;}
  var A={
    login:function(){login('login');},signup:function(){login('signup');},logout:function(){API.call('logout').then(function(v){last=null;take.back=false;V=fresh();take(v);toast('Logged out');home();}).catch(fail);},
    tab:function(b,i){go(i);},show:function(b,i){pickShow(i);},kind:function(b,i){var was=V.kind;V.kind=i;if(!was||KINDS[i].send!==KINDS[was].send){V.link='';}V.back=false;last=null;keep();redraw();open(2);},
    again:function(b,i){V.again=V.again===i?'':i;keep();[].forEach.call(b.parentNode.children,function(x){x.setAttribute('aria-pressed',x.dataset.i===V.again);});live();},
    unpic:function(b,i){URL.revokeObjectURL(files[+i].url);files.splice(+i,1);redraw('u-files');},useday:function(b,i){V.day=i;keep();redraw();toast('Day set to '+T.fmt(i));},
    row:function(){V.rows.push({a:'',b:'',c:''});keep();redraw('r-a-'+(V.rows.length-1));},unrow:function(b,i){V.rows.splice(+i,1);if(!V.rows.length)V.rows.push({a:'',b:'',c:''});keep();redraw('r-b-0');},
    clear:function(){files=[];V=fresh();drop();redraw();},send:send,email:function(){if(!check())return;var p=payload(),u=mailLink(p);$('mailbox').innerHTML='<div class="msg"><p><b>Your email is ready.</b> '+(files.length?'Add your '+plural(files.length,'photo')+' to it before you send it.':'')+'</p><div class="acts" style="margin-top:10px"><a class="btn n" href="'+esc(u)+'" target="_top">Open my email</a><button type="button" class="lk" data-a="mailbody">Copy the words</button></div><p class="hint">It goes to '+MAIL+'. Emailed uploads do not show under My uploads.</p></div>';},
    mailbody:function(){copy(mailText(payload()),'Copied. Paste it into your email',$('mailbox'));},mailcopy:function(){copy(MAIL,'Copied '+MAIL);},
    goerr:function(b,i){var e=$(i);if(e){bring(e.closest('.fld')||e);e.focus({preventScroll:true});}},closer:function(){last=null;redraw();open(0);},
    filter:function(b,i){filter=i;redraw();},record:function(){copy(record(),'Your record is copied',$('recbox'));},
    fixed:function(b,i){act('fixed',i,'Thanks. I will have another look');},down:function(b,i){if(sure(b,'Tap again to ask'))act('takeDown',i,'Asked. I will take it down');},cancel:function(b,i){if(sure(b,'Tap again to cancel it'))act('cancel',i,'Cancelled');},
    need:function(b,i){var r=D.requests.filter(function(x){return String(x.id)===String(i);})[0];if(!r)return;V=fresh();files=[];last=null;V.show=r.show||'';V.kind=KINDS[r.k]?r.k:'photo';V.title=r.t;keep();go('upload');open(V.show?2:0);}
  };
  function pickShow(s){var had=V.show;V.show=s;keep();redraw();if(s&&!had)open(1);}
  document.addEventListener('click',function(e){var b=e.target.closest('[data-a]');if(!b||b.disabled||!A[b.dataset.a])return;if(b.tagName!=='A')e.preventDefault();A[b.dataset.a](b,b.dataset.i);});
  document.addEventListener('input',function(e){
    var t=e.target,d=t.dataset;if(d.v&&t.tagName!=='SELECT'){V[d.v]=t.value;keep();live();if(d.v==='link'&&$('linkw')){var w=web(t.value)?linkWord(t.value):'';$('linkw').innerHTML=w?'Found it. This is a '+esc(w)+' link.':t.value?'<span class="warn">That does not look like a link yet.</span>':'';}}
    else if(d.cap){files[+d.cap].cap=t.value;live();}else if(d.r){V.rows[+d.i][d.r]=t.value;keep();live();}
    else if(t.id==='p-name')$('pc').textContent='© '+(t.value||'Your name');else if(t.id==='p-bio')$('pb').textContent=t.value||'Your line about you shows here.';
  });
  document.addEventListener('change',function(e){
    var t=e.target,d=t.dataset;if(t.id==='u-files'){addFiles(t.files);t.value='';}else if(t.id==='u-show')pickShow(t.value);else if(d.v==='place'){V.place=t.value;keep();live();}else if(d.c){V[d.c]=t.checked;live();}else if(t.name==='credit'){V.credit=t.value;keep();live();}
  });
  ['dragover','dragleave','drop'].forEach(function(n){document.addEventListener(n,function(e){var x=e.target.closest&&e.target.closest('#drop');if(n!=='dragleave'&&(x||(e.dataTransfer&&[].indexOf.call(e.dataTransfer.types,'Files')>-1)))e.preventDefault();if(!x)return;x.classList.toggle('over',n==='dragover');if(n==='drop')addFiles(e.dataTransfer.files);});});
  $('tablist').addEventListener('keydown',function(e){var i=TABS.map(function(t){return t[0];}).indexOf(tab),n=e.key==='ArrowRight'?i+1:e.key==='ArrowLeft'?i-1:-9;if(n===-9)return;e.preventDefault();go(TABS[(n+TABS.length)%TABS.length][0]);$('t-'+tab).focus({preventScroll:true});});
  document.addEventListener('submit',function(e){
    e.preventDefault();var f=e.target,all=function(n){return [].map.call(f.querySelectorAll('input[name='+n+']:checked'),function(i){return i.value;});},b=f.querySelector('[type=submit]');
    if(f.id==='pf'){if(!$('p-name').value.trim()){toast('Add the name you would like on your work');$('p-name').focus();return;}var l=$('p-link').value.trim();if(l&&l[0]!=='@'&&!web(l)){toast('Check your link');$('p-link').focus();return;}
      b.disabled=true;API.call('profile',{name:$('p-name').value.trim(),link:l,bio:$('p-bio').value.trim(),team:$('p-team').checked,roles:all('roles'),shows:all('shows')}).then(function(v){take(v);toast('Profile saved');}).catch(function(x){b.disabled=false;fail(x);});}
    if(f.id==='jf'){var m=[];if(!$('j-name').value.trim())m.push('add your name');if(!all('roles').length)m.push('pick something you would like to do');if(!$('j-age').checked)m.push('tick that you are 18 or over');if(!$('j-ok').checked)m.push('read and tick the terms');var x=$('j-err');x.hidden=!m.length;if(m.length){x.textContent='Nearly there. Please '+m.join(', ')+'.';bring(x);return;}
      b.disabled=true;API.call('apply',{name:$('j-name').value.trim(),roles:all('roles'),shows:all('shows'),message:$('j-msg').value.trim()}).then(function(v){take(v);home();toast('Sent. I will be in touch');}).catch(function(y){b.disabled=false;fail(y);});}
  });
  function boot(){API.call('me').then(take).catch(function(e){ready=true;draw();fail(e);});}
  API.on(function(ev){if(ev==='refresh')boot();});
  if(API.LIVE)$('demo').hidden=true;$('again').addEventListener('click',function(){drop();files=[];last=null;V=fresh();tab='upload';take.back=false;API.call('reset').then(function(){return API.call('logout');}).then(function(v){take(v);home();});});
  draw();boot();
})();

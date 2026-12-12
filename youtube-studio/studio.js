/* YouTube Studio for The Big Guide to UK Airshows: shared code for every page in this folder.
   Everything you save (statuses, ticks, your own ideas, script edits, the AI key) stays in this browser only,
   under keys starting "ys:". Use Backup on the Studio home page to move it between the iPad, iPhone and Mac. */
(function(){
  var YS = window.YS = {};

  /* ---------- Kit ---------- */
  YS.CAMS = {
    A:{name:'DJI Pocket 4P', kit:'Pro vlogger kit with wireless mic', job:'You on camera', use:'Walk-and-talk, pieces to camera on the mini tripod. Main sound for the whole day.'},
    B:{name:'Nikon Z6', kit:'Long lens, or on the DJI RS4 Pro', job:'Flying and static', use:'Tracks the flying display. On the RS4 Pro for slow moves past parked aircraft.'},
    C:{name:'Nikon D850', kit:'On a tripod', job:'Locked-off wide', use:'Crowd line, display area, establishing shots and the built-in timelapse.'},
    D:{name:'Nikon D500', kit:'Crop sensor reach', job:'Second angle', use:'Tight second angle on the flying, so the edit can cut between two views.'},
    P:{name:'iPhone 16 Pro Max', kit:'On the Hohem iSteady 7', job:'Roaming and Shorts', use:'Walk-throughs, food and stalls, slow motion and vertical clips for Shorts.'},
    G:{name:'Mac mini or iPad', kit:'Graphics and screen recording', job:'Made later', use:'Maps, website screen recordings, text cards and titles.'}
  };
  YS.DEVICES = [
    {id:'ipad', name:'iPad Pro (M4)', job:'Your desk on the day', does:['Teleprompter (read mode)','Scripts and shot lists','Run sheet for the show']},
    {id:'iphone', name:'iPhone 16 Pro Max', job:'Pocket camera and alarm clock', does:['Roaming camera on the iSteady 7','Calendar alerts from the run sheet','Vertical Shorts']},
    {id:'watch', name:'Apple Watch Ultra 3', job:'Buzzes before key moments', does:['Run sheet alerts from your iPhone calendar','Camera Remote for the iPhone','No signal needed for alerts']},
    {id:'mac', name:'Mac mini', job:'Planning and the edit', does:['Plan the season and write scripts','Edit, colour and sound','Upload to YouTube']}
  ];
  YS.SERIES = {
    'how-it-works':{name:'How an airshow runs',color:'#32B4AF'},
    'show-guides':{name:'Show guides',color:'#D74949'},
    'show-day-tips':{name:'Show-day tips',color:'#F2B33D'},
    'photo-film':{name:'Photo and film',color:'#8A72C9'},
    'planning':{name:'Planning',color:'#5AA9E6'},
    'aircraft':{name:'Aircraft',color:'#5BC68A'},
    'shorts':{name:'Shorts',color:'#E66FA8'},
    'mine':{name:'My ideas',color:'#FFFFFF'}
  };
  YS.SHOWS = {
    'all':'Any show','riat':'RIAT','raf-cosford':'The RAF Air Show (Cosford)','duxford':'Duxford','shuttleworth':'Shuttleworth',
    'little-gransden':'Little Gransden','eastbourne':'Eastbourne','clacton':'Clacton','wales':'Wales National Airshow',
    'midlands':'Midlands Air Festival','blackpool':'Blackpool','southport':'Southport','ayr':'International Ayr Show','headcorn':'Headcorn'
  };
  YS.STATUSES = [
    {id:'idea',name:'Idea'},{id:'scripted',name:'Scripted'},{id:'ready',name:'Ready to film'},
    {id:'filmed',name:'Filmed'},{id:'edited',name:'Edited'},{id:'live',name:'Live'}
  ];
  YS.SITE = 'https://www.ukairshowguide.co.uk/';

  /* ---------- Storage (this device only) ---------- */
  YS.store = {
    get:function(k,d){try{var v=localStorage.getItem('ys:'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},
    set:function(k,v){try{localStorage.setItem('ys:'+k,JSON.stringify(v))}catch(e){YS.toast('Could not save on this device')}},
    del:function(k){try{localStorage.removeItem('ys:'+k)}catch(e){}}
  };
  YS.backup = function(){
    var out={};for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k.indexOf('ys:')===0&&k!=='ys:ai-key')out[k]=localStorage.getItem(k)}
    YS.download('youtube-studio-backup-'+YS.today()+'.json',JSON.stringify(out,null,1),'application/json');
  };
  YS.restore = function(file,done){
    var r=new FileReader();r.onload=function(){try{var o=JSON.parse(r.result),n=0;Object.keys(o).forEach(function(k){if(k.indexOf('ys:')===0){localStorage.setItem(k,o[k]);n++}});YS.toast('Restored '+n+' saved items');done&&done()}catch(e){YS.toast('That file is not a Studio backup')}};r.readAsText(file);
  };

  /* ---------- Ideas ---------- */
  YS.ideas = function(){
    var seeded=(window.STUDIO_IDEAS||[]).map(function(x){return Object.assign({},x,YS.store.get('edit:'+x.id,{}))});
    var own=YS.store.get('own',[]).map(function(x){return Object.assign({series:'mine',show:'all',topic:'planning',format:'long',minutes:8,where:'At the show',script:[],shots:[],mine:true},x)});
    return own.concat(seeded);
  };
  YS.idea = function(id){return YS.ideas().filter(function(x){return x.id===id})[0]};
  YS.saveIdea = function(idea){
    if(idea.mine){var own=YS.store.get('own',[]),i=own.findIndex(function(x){return x.id===idea.id});var copy=Object.assign({},idea);delete copy.mine;if(i<0)own.unshift(copy);else own[i]=copy;YS.store.set('own',own)}
    else YS.store.set('edit:'+idea.id,{script:idea.script,shots:idea.shots,hook:idea.hook,titleIdeas:idea.titleIdeas,thumbnail:idea.thumbnail});
  };
  YS.deleteOwn = function(id){YS.store.set('own',YS.store.get('own',[]).filter(function(x){return x.id!==id}))};
  YS.status = function(id){return (YS.store.get('status',{}))[id]||'idea'};
  YS.setStatus = function(id,s){var m=YS.store.get('status',{});m[id]=s;YS.store.set('status',m)};
  YS.scriptText = function(idea,withHeads){
    return (idea.script||[]).map(function(p){return (withHeads?p.part.toUpperCase()+'\n':'')+p.say}).join('\n\n');
  };

  /* ---------- Helpers ---------- */
  YS.esc = function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
  YS.$ = function(s,el){return (el||document).querySelector(s)};
  YS.$$ = function(s,el){return Array.prototype.slice.call((el||document).querySelectorAll(s))};
  YS.today = function(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)};
  YS.fmtDate = function(iso,opts){if(!iso)return 'Date to come';var p=iso.split('-');return new Date(+p[0],+p[1]-1,+p[2]).toLocaleDateString('en-GB',opts||{weekday:'short',day:'numeric',month:'short'})};
  YS.toast = function(msg){var t=document.getElementById('toast');if(!t){t=document.createElement('div');t.id='toast';t.setAttribute('role','status');document.body.appendChild(t)}t.textContent=msg;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove('on')},2400)};
  YS.download = function(name,text,mime){
    var b=new Blob([text],{type:mime||'text/plain'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();
    setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500);
  };
  YS.copy = function(text){
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(function(){YS.toast('Copied')},function(){YS.toast('Copy did not work here')});
    else{var t=document.createElement('textarea');t.value=text;document.body.appendChild(t);t.select();try{document.execCommand('copy');YS.toast('Copied')}catch(e){}t.remove()}
  };
  YS.camChip = function(c){return '<span class="cam '+c+'" title="'+YS.esc((YS.CAMS[c]||{}).name||c)+'">'+c+'</span>'};
  YS.seriesChip = function(s){var x=YS.SERIES[s]||{name:s,color:'#9FB3C4'};return '<span class="chip" style="color:'+x.color+';border-color:'+x.color+'66;background:'+x.color+'1a">'+YS.esc(x.name)+'</span>'};

  /* ---------- Hand a script to the Teleprompter app (../teleprompter/, same site so same storage) ----------
     Adds or updates a script with id "ys-<idea id>" in the Teleprompter's own list (localStorage "tp.scripts"),
     makes it the current script, then opens the Teleprompter. Part names become [CUE] labels. */
  YS.toTeleprompter = function(idea){
    var text=idea.title+'\n\n'+(idea.script||[]).map(function(p){return '['+String(p.part).replace(/[\[\]]/g,'').toUpperCase()+'] '+String(p.say||'').trim()}).join('\n\n');
    var list;try{list=JSON.parse(localStorage.getItem('tp.scripts'))}catch(e){list=null}
    if(!Array.isArray(list))list=[];
    var id='ys-'+idea.id,old=list.filter(function(s){return s.id===id})[0];
    if(old)old.text=text;else list.unshift({id:id,text:text});
    try{localStorage.setItem('tp.scripts',JSON.stringify(list));localStorage.setItem('tp.current',JSON.stringify(id))}catch(e){YS.toast('Could not save the script for the Teleprompter');return}
    location.href='../teleprompter/index.html';
  };

  /* ---------- Calendar file (.ics) for iPhone and Apple Watch alerts ---------- */
  YS.ics = function(events,calName){
    function e(s){return String(s||'').replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;')}
    function d(date,time){return date.replace(/-/g,'')+(time?'T'+time.replace(':','')+'00':'')}
    function addMin(date,time,m){var p=date.split('-'),t=time.split(':');var x=new Date(+p[0],+p[1]-1,+p[2],+t[0],+t[1]+m);return {date:x.getFullYear()+'-'+('0'+(x.getMonth()+1)).slice(-2)+'-'+('0'+x.getDate()).slice(-2),time:('0'+x.getHours()).slice(-2)+':'+('0'+x.getMinutes()).slice(-2)}}
    function nextDay(date){var p=date.split('-');var x=new Date(+p[0],+p[1]-1,+p[2]+1);return x.getFullYear()+('0'+(x.getMonth()+1)).slice(-2)+('0'+x.getDate()).slice(-2)}
    var stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
    var L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//UK Airshow Guide//YouTube Studio//EN','CALSCALE:GREGORIAN','X-WR-CALNAME:'+e(calName||'YouTube Studio')];
    events.forEach(function(ev,i){
      L.push('BEGIN:VEVENT','UID:ys-'+Date.now()+'-'+i+'@ukairshowguide','DTSTAMP:'+stamp,'SUMMARY:'+e(ev.title));
      if(ev.allDay||!ev.time){L.push('DTSTART;VALUE=DATE:'+d(ev.date),'DTEND;VALUE=DATE:'+(ev.end?nextDay(ev.end):nextDay(ev.date)))}
      else{var en=addMin(ev.date,ev.time,ev.mins||15);L.push('DTSTART:'+d(ev.date,ev.time),'DTEND:'+d(en.date,en.time))}
      if(ev.desc)L.push('DESCRIPTION:'+e(ev.desc));
      if(ev.alarm!=null)L.push('BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+e(ev.title),'TRIGGER:-PT'+ev.alarm+'M','END:VALARM');
      L.push('END:VEVENT');
    });
    L.push('END:VCALENDAR');
    return L.map(function(l){var out=[];while(l.length>74){out.push(l.slice(0,74));l=' '+l.slice(74)}out.push(l);return out.join('\r\n')}).join('\r\n')+'\r\n';
  };

  /* ---------- Read mode (a simple teleprompter on any device) ---------- */
  YS.prompter = function(title,parts){
    var set=YS.store.get('prompter',{size:54,speed:40,mirror:false});
    var el=document.createElement('div');el.className='prompter'+(set.mirror?' mirror':'');
    el.innerHTML='<div class="pbar"><button class="btn sm" data-a="close">Close</button><button class="btn sm go" data-a="play">Start</button>'+
      '<label class="small">Speed <input type="range" min="5" max="140" value="'+set.speed+'" data-a="speed"></label>'+
      '<label class="small">Size <input type="range" min="28" max="96" value="'+set.size+'" data-a="size"></label>'+
      '<button class="btn sm" data-a="mirror">Mirror</button><button class="btn sm" data-a="top">Back to top</button>'+
      '<span class="small dim" style="margin-left:auto">'+YS.esc(title)+'</span></div>'+
      '<div class="pscroll"><div class="ptext">'+parts.map(function(p){return '<h4>'+YS.esc(p.part)+'</h4><div>'+YS.esc(p.say).replace(/\n/g,'<br>')+'</div>'}).join('')+'</div></div><div class="guide"></div>';
    document.body.appendChild(el);document.body.style.overflow='hidden';
    var sc=el.querySelector('.pscroll'),tx=el.querySelector('.ptext'),run=false,last=0,acc=0;
    tx.style.setProperty('--ps',set.size+'px');
    function save(){YS.store.set('prompter',set)}
    function frame(t){if(!run)return;if(last){acc+=(t-last)/1000*set.speed;var whole=Math.floor(acc);if(whole){sc.scrollTop+=whole;acc-=whole}}last=t;requestAnimationFrame(frame)}
    function toggle(){run=!run;last=0;el.querySelector('[data-a=play]').textContent=run?'Pause':'Start';if(run)requestAnimationFrame(frame)}
    function close(){run=false;el.remove();document.body.style.overflow='';document.removeEventListener('keydown',key)}
    function key(e){if(e.code==='Space'){e.preventDefault();toggle()}else if(e.key==='Escape')close();else if(e.key==='ArrowUp'){set.speed=Math.min(140,set.speed+5);save()}else if(e.key==='ArrowDown'){set.speed=Math.max(5,set.speed-5);save()}}
    document.addEventListener('keydown',key);
    el.addEventListener('click',function(e){var a=e.target.getAttribute('data-a');
      if(a==='close')close();else if(a==='play')toggle();else if(a==='mirror'){set.mirror=!set.mirror;el.classList.toggle('mirror',set.mirror);save()}else if(a==='top'){sc.scrollTop=0}
      else if(e.target.closest('.pscroll'))toggle();});
    el.addEventListener('input',function(e){var a=e.target.getAttribute('data-a');if(a==='speed'){set.speed=+e.target.value}if(a==='size'){set.size=+e.target.value;tx.style.setProperty('--ps',set.size+'px')}save()});
  };

  /* ---------- AI writer (optional; needs your own Anthropic API key and signal) ---------- */
  var VOICE = [
    'You write YouTube scripts and plans for "The Big Guide to UK Airshows", a one-person channel and website (ukairshowguide.co.uk) that helps people plan and enjoy UK airshows.',
    'Voice: first person, friendly, plain British English (colour, programme), short spoken sentences, everyday words. No em dashes, no hype words (ultimate, epic, insane), no emojis. Never name the presenter.',
    'Scripts are read from a teleprompter, so write the exact words to say.',
    'Accuracy: never invent show-specific facts such as prices, times, line-ups, gates or bus routes. If a fact is needed and not given, tell viewers to check the show\'s website. RIAT moves from RAF Fairford to MOD Boscombe Down from 2027. Never suggest drones: airshows sit inside restricted airspace. Ask before filming members of the public close up, and take care with children. Background PA music and commentary can cause copyright claims.',
    'UK video runs at 25 or 50 frames per second. Prop aircraft and helicopters need slower shutter speeds for natural prop blur.',
    'The creator films alone with these cameras (use the letters in shot lists): A = DJI Pocket 4P with wireless mic (presenter on camera, main sound); B = Nikon Z6 with a long lens, also on a DJI RS4 Pro gimbal (flying display and static); C = Nikon D850 on a tripod (locked-off wide, timelapse); D = Nikon D500 (tight second angle on the flying); P = iPhone 16 Pro Max on a Hohem iSteady 7 (roaming B-roll, slow motion, vertical Shorts); G = graphics or screen recordings made later on the Mac.',
    'Link viewers to the most relevant page on ukairshowguide.co.uk when it fits, for example /planning-your-first-airshow, /airshow-photography-hub, /camping-at-airshows, /getting-home-from-an-airshow, /airshows-on-a-budget, /uk-airshow-calendar, /airshow-public-transport, /first-airshow-what-to-pack, /first-airshow-where-to-watch.'
  ].join('\n');
  var CAM_ENUM={type:'string',enum:['A','B','C','D','P','G']};
  var EPISODE_SCHEMA={type:'object',additionalProperties:false,required:['title','hook','why','titleIdeas','thumbnail','script','shots','notes'],properties:{
    title:{type:'string'},hook:{type:'string'},why:{type:'string'},titleIdeas:{type:'array',items:{type:'string'}},thumbnail:{type:'string'},
    script:{type:'array',items:{type:'object',additionalProperties:false,required:['part','cam','say','cutaways'],properties:{part:{type:'string'},cam:CAM_ENUM,say:{type:'string'},cutaways:{type:'string'}}}},
    shots:{type:'array',items:{type:'object',additionalProperties:false,required:['cam','what','how','must'],properties:{cam:CAM_ENUM,what:{type:'string'},how:{type:'string'},must:{type:'boolean'}}}},
    notes:{type:'string'}}};
  var IDEAS_SCHEMA={type:'object',additionalProperties:false,required:['ideas'],properties:{ideas:{type:'array',items:{type:'object',additionalProperties:false,required:['title','hook','why','format','where'],properties:{
    title:{type:'string'},hook:{type:'string'},why:{type:'string'},format:{type:'string',enum:['long','short']},where:{type:'string',enum:['At the show','At home','Both']}}}}}};

  YS.ai = {
    key:function(){return YS.store.get('ai-key','')},
    setKey:function(k){if(k)YS.store.set('ai-key',k.trim());else YS.store.del('ai-key')},
    run:function(prompt,schema,onProgress){
      var key=YS.ai.key();
      if(!key)return Promise.reject(new Error('Add your Anthropic API key under Idea Lab, AI writer first.'));
      if(!navigator.onLine)return Promise.reject(new Error('The AI writer needs signal. Your saved ideas and scripts still work offline.'));
      return import('https://esm.sh/@anthropic-ai/sdk').then(function(mod){
        var Anthropic=mod.default;
        var client=new Anthropic({apiKey:key,dangerouslyAllowBrowser:true});
        var chars=0;
        var stream=client.beta.messages.stream({
          model:'claude-opus-5-5',
          max_tokens:16000,
          betas:['server-side-fallback-2026-07-01'],
          fallbacks:'default',
          output_config:{effort:'medium',format:{type:'json_schema',schema:schema}},
          system:VOICE,
          messages:[{role:'user',content:prompt}]
        });
        stream.on('text',function(t){chars+=t.length;onProgress&&onProgress(chars)});
        return stream.finalMessage().then(function(msg){
          if(msg.stop_reason==='refusal')throw new Error('The AI declined this one. Try wording the idea differently.');
          if(msg.stop_reason==='max_tokens')throw new Error('The answer was too long and got cut off. Try a shorter video length.');
          var text=msg.content.filter(function(b){return b.type==='text'}).map(function(b){return b.text}).join('');
          return JSON.parse(text);
        }).catch(function(err){
          if(err instanceof Anthropic.AuthenticationError)throw new Error('That API key was not accepted. Check it under AI writer.');
          if(err instanceof Anthropic.PermissionDeniedError)throw new Error('This API key does not have access to that model.');
          if(err instanceof Anthropic.RateLimitError)throw new Error('Too many requests just now. Wait a minute and try again.');
          if(err instanceof Anthropic.APIConnectionError)throw new Error('Could not reach the AI. Check your signal and try again.');
          if(err instanceof Anthropic.APIError)throw new Error('The AI service said: '+(err.message||'an error'));
          throw err;
        });
      });
    },
    episode:function(brief,onProgress){
      var p='Write a complete episode plan for this video idea.\n\n'+brief+'\n\nGive: a working title, a one-line hook (the first words spoken), why viewers want it, three YouTube title options, a thumbnail idea (picture plus 2 to 4 words of text), the full script split into parts (Hook, Intro, 4 to 7 main parts, Call to action; for a Short 2 to 4 parts, 80 to 140 words in total, with on-screen text in the cutaways field) with the exact words to say and the B-roll to play over each part, a shot list of 8 to 14 shots across at least four cameras (4 to 6 for a Short) marking the ones that cannot be missed, and notes on anything to check or be careful of. A long video script is about 450 to 700 spoken words.';
      return YS.ai.run(p,EPISODE_SCHEMA,onProgress);
    },
    brainstorm:function(theme,onProgress){
      var p='Suggest 8 fresh video ideas for the channel on this theme: '+theme+'\n\nMix long videos and Shorts, and ideas filmed at a show and at home. Avoid these ideas the channel already has: '+YS.ideas().map(function(x){return x.title}).join('; ');
      return YS.ai.run(p,IDEAS_SCHEMA,onProgress);
    }
  };

  /* ---------- Header, footer and offline install ---------- */
  YS.header = function(active){
    var links=[['index.html','studio','Studio'],['ideas.html','ideas','Idea Lab'],['season.html','season','2027 Season'],['showday.html','showday','Show Day'],['school.html','school','Film School']];
    var h=document.createElement('header');h.className='top';
    h.innerHTML='<div class="wrap"><a class="brand" href="index.html"><i class="rec" aria-hidden="true"></i><span><b>YouTube Studio</b><br><span>The Big Guide to UK Airshows</span></span></a><nav class="nav" aria-label="Studio">'+
      links.map(function(l){return '<a href="'+l[0]+'"'+(l[1]===active?' class="on" aria-current="page"':'')+'>'+l[2]+'</a>'}).join('')+'</nav></div>';
    document.body.insertBefore(h,document.body.firstChild);
    var f=document.createElement('footer');f.className='foot';
    f.innerHTML='<div class="wrap">Private studio for The Big Guide to UK Airshows. Works offline once opened; add it to your Home Screen from the Share menu. Your ticks, notes and ideas are saved on this device only.</div>';
    document.body.appendChild(f);
    if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(function(){});
  };
})();

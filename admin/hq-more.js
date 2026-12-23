/* The rest of the site admin (23 Dec 2026): matching, team jobs, calendar, show day, shows and facts, reports, money, site health, automations,
   website drafts, activity log, access and safety, and settings. Loaded before hq.js, which opens a section by calling HQMORE.open(key).
   Figures come from the same live answers hq.js reads. My own lists (jobs, costs, facts, drafts) are kept in the desk: on the live site that is
   this browser, by way of app/admin-bridge.js, and in the example it is a made up copy. Nothing saved here changes the website by itself, and
   every page that holds a draft says so. Everything is escaped with esc() before it goes on the page. */
(function(){
  'use strict';
  var KEYS=['matching','jobs','calendar','showday','shows','reports','money','health','automations','log','access','settings','pages','forum'];
  var H=function(){return window.HQ;},DAY=864e5;
  function $(id){return document.getElementById(id);}
  function esc(v){return H().esc(v);}
  function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7);}
  function iso(d){d=d||new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
  function at(s){var m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(String(s||''));return m?new Date(+m[1],m[2]-1,+m[3]):new Date(NaN);}
  function plural(n,o,m){return H().plural(n,o,m);}
  function money(n){n=Math.round((+n||0)*100)/100;return (n<0?'-£':'£')+Math.abs(n).toLocaleString('en-GB',{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2});}
  function cash(v){var n=parseFloat(String(v||'').replace(/[£,\s]/g,''));return isNaN(n)||n<0?null:Math.min(n,1e7);}
  function days(d){return Math.round((at(d)-at(iso()))/DAY);}
  function due(d){var n=days(d);return isNaN(n)?'No date':n<0?plural(-n,'day')+' late':n===0?'Due today':n===1?'Due tomorrow':'Due '+H().date(at(d));}
  function link(u){return H().safeUrl(u);}

  /* ---------- the desk ---------- */
  var D={},loaded=false,live=false,DEMO_KEY='ukagDeskExample';
  function first(){return {v:1,rules:[
    {id:'r1',k:'held',n:12,on:true},{id:'r2',k:'vol',n:24,on:true},{id:'r3',k:'email',n:1,on:true},{id:'r4',k:'job',n:2,on:true},{id:'r5',k:'page',n:20,on:false},{id:'r6',k:'quiet',n:30,on:false}],
    replies:[{id:'a1',t:'Thanks, looking into it',b:'Hi [first name], thanks for getting in touch. I am looking into this and will come back to you shortly. Jack'},
      {id:'a2',t:'Welcome to the team',b:'Hi [first name], welcome to the volunteer team. Your hub is open now, and the What I need list shows where help is wanted most. Jack'},
      {id:'a3',t:'Awaiting official confirmation',b:'Hi [first name], the organiser has not confirmed that yet. As soon as it is on the official site I will update the guide. Jack'},
      {id:'a4',t:'Photo needed',b:'Hi [first name], could you add one clear photo so I can put this live? Thanks, Jack'}]};}
  function example(){var t=new Date(),d=function(n){return iso(new Date(t.getTime()+n*DAY));},x=first();
    x.jobs=[{id:'j1',t:'Ask Duxford about 2027 gate times',who:'Me',due:d(2),st:'todo',imp:true,steps:[{t:'Find the press contact',d:true},{t:'Send the email',d:false}]},{id:'j2',t:'Tidy the first timers group',who:'Sam Carter',due:d(-1),st:'doing',steps:[]},{id:'j3',t:'Write up the Swansea viewing spots',who:'Megan Lloyd',due:d(6),st:'look',steps:[]}];
    x.costs=[{id:'c1',t:'Website plan',amt:22,per:'month'},{id:'c2',t:'Domain name',amt:14,per:'year'}];x.likely=[{id:'l1',t:'Harbour View B&B',amt:120,chance:60}];
    x.events=[{id:'e1',t:'Check for new line up news',d:d(3),time:'10:15',note:'Look at each official site.'}];return x;}
  var DESK=window.DESK={
    get:function(k,def){return D[k]===undefined?def:D[k];},
    set:function(k,v){D[k]=v;return save();},
    ready:null
  };
  function save(){
    var t=JSON.stringify(D);
    if(!H().LIVE){try{localStorage.setItem(DEMO_KEY,t);}catch(e){}return Promise.resolve();}
    // never write before the saved copy has been read, or it would be lost
    if(!live)return Promise.reject(new Error('Not saved. The link to the site is not ready, so please try again in a moment.'));
    return H().through('site','desk',{save:t},8000);
  }
  function put(k,v,said){var was=D[k];return DESK.set(k,v).then(function(){if(said)H().toast(said);redraw();H().refresh();},function(e){if(was===undefined)delete D[k];else D[k]=was;H().toast(e.message);redraw();});}
  function start(){
    if(DESK.ready)return DESK.ready;
    if(!H().LIVE){var t='';try{t=localStorage.getItem(DEMO_KEY);}catch(e){}try{D=t?JSON.parse(t):example();}catch(e){D=example();}loaded=true;return DESK.ready=Promise.resolve();}
    D=first();
    return DESK.ready=H().through('site','desk',{},8000).then(function(r){
      if(r.text){var o=JSON.parse(r.text);if(o&&typeof o==='object')D=Object.assign(first(),o);}
      live=true;loaded=true;visit();
    }).catch(function(e){loaded=true;DESK.failed=e.message;}).then(function(){redraw();H().refresh();});
  }
  function visit(){
    var ua=navigator.userAgent,d=/iPhone/.test(ua)?'iPhone':/iPad|Macintosh/.test(ua)&&navigator.maxTouchPoints>1?'iPad':/Android/.test(ua)?'Android':/Macintosh/.test(ua)?'Mac':/Windows/.test(ua)?'Windows computer':'Another device';
    var l=DESK.get('visits',[]);if(l[0]&&Date.now()-new Date(l[0].at).getTime()<36e5)return;
    DESK.set('visits',[{at:new Date().toISOString(),d:d}].concat(l).slice(0,40)).catch(function(){});
  }

  /* ---------- drawing ---------- */
  var ui={},DRAW={},DO={},SAVE={};
  function box(title,body,side){return '<div class="box"><div class="bar-top"><h3 class="h3" style="margin:0">'+title+'</h3>'+(side||'')+'</div>'+body+'</div>';}
  function b(label,act,more,cls){return '<button type="button"'+(cls?' class="'+cls+'"':'')+' data-x="'+act+'"'+(more||'')+'>'+label+'</button>';}
  function idof(x){return ' data-i="'+esc(x.id)+'"';}
  function fld(label,name,o){o=o||{};var id='f'+uid(),v=esc(o.v==null?'':o.v);
    return '<div class="fld"><label for="'+id+'">'+label+(o.hint?' <small>'+o.hint+'</small>':'')+'</label>'+(o.opts?'<select class="inp" id="'+id+'" name="'+name+'">'+o.opts.map(function(p){p=Array.isArray(p)?p:[p,p];return '<option value="'+esc(p[0])+'"'+(String(p[0])===String(o.v)?' selected':'')+'>'+esc(p[1])+'</option>';}).join('')+'</select>':
      o.area?'<textarea class="inp" id="'+id+'" name="'+name+'" maxlength="'+(o.max||800)+'">'+v+'</textarea>':'<input class="inp" id="'+id+'" name="'+name+'" type="'+(o.type||'text')+'" maxlength="'+(o.max||120)+'" value="'+v+'"'+(o.ph?' placeholder="'+esc(o.ph)+'"':'')+(o.mode?' inputmode="'+o.mode+'"':'')+(o.req?' required':'')+'>')+'</div>';}
  function form(name,inner,go,more){return '<form class="compose" data-f="'+name+'"'+(more||'')+'>'+inner+'<button class="btn small" type="submit">'+go+'</button></form>';}
  function seg(k,list){var on=ui[k]||list[0][0];return '<div class="filt sg" role="group">'+list.map(function(x){return '<button type="button" data-seg="'+k+'" data-v="'+x[0]+'" aria-pressed="'+(on===x[0])+'">'+esc(x[1])+'</button>';}).join('')+'</div>';}
  function on(k,def){return ui[k]||def;}
  function list(items,none){return items.length?'<ul class="line-list">'+items.join('')+'</ul>':H().empty(none);}
  function li(main,small,acts,extra){return '<li><div><b>'+main+'</b>'+(small?'<small>'+small+'</small>':'')+(extra||'')+'</div>'+(acts?'<div class="acts">'+acts+'</div>':'')+'</li>';}
  function gone(k,id){return DESK.get(k,[]).filter(function(x){return x.id!==id;});}
  function edit(k,id,f){return DESK.get(k,[]).map(function(x){if(x.id!==id)return x;var c=Object.assign({},x);f(c);return c;});}
  function add(k,x,said){x.id=uid();return put(k,DESK.get(k,[]).concat([x]),said);}
  var DRAFT='<p class="draft"><b>Draft.</b> This is saved here, not on the website. Press Copy for Claude, paste it into our chat, and I can put it live for you.</p>';
  function copy(text,said){
    function old(){var t=document.createElement('textarea');t.value=text;t.style.cssText='position:fixed;left:0;top:0;opacity:0';document.body.appendChild(t);t.select();var ok=false;try{ok=document.execCommand('copy');}catch(e){}t.remove();return ok;}
    function done(){H().toast(said||'Copied');}
    function hand(){if(old())done();else{ui.byHand=text;show();}}
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(done,hand);else hand();
  }
  function show(){var x=$('x-copy');if(!x){x=document.createElement('div');x.id='x-copy';x.className='box gap';}x.innerHTML='<h3 class="h3">Copy this</h3><p class="mute">This browser would not copy it for me. Press and hold the text to copy it.</p><textarea class="inp" readonly aria-label="Text to copy">'+esc(ui.byHand)+'</textarea>';var p=$('t-'+H().tab()).querySelector('.in');p.appendChild(x);x.scrollIntoView({block:'center'});x.querySelector('textarea').select();}

  function data(){return H().S();}
  function team(){var t=data().team||{vols:{},work:[]};return Object.keys(t.vols).map(function(k){return t.vols[k];}).filter(function(v){return v&&v.name;});}
  function active(){return team().filter(function(v){return v.status==='active';});}
  function people(){return ['Me'].concat(active().map(function(v){return v.name;}));}
  var SHOWS=function(){return ((window.TEAM&&window.TEAM.SHOWS)||[]).concat(DESK.get('moreShows',[]));};
  var FIND={'Royal International Air Tattoo':/Air Tattoo/i,'The RAF Air Show':/RAF Air Show/i,'IWM Duxford Air Shows':/Duxford/i,'Shuttleworth Air Shows':/Shuttleworth/i,'Wales National Airshow':/Wales/i};
  function next(show){var now=new Date(),re=FIND[show]||new RegExp(String(show).replace(/^(International|The|Little) /,'').split(' ')[0].replace(/[^\w]/g,'')||'^$','i');
    return (data().shows||[]).filter(function(x){return x.end>=now&&re.test(x.name);}).sort(function(a,c){return a.start-c.start;})[0]||null;}
  function when(x){return x?(x.start.toDateString()===x.end.toDateString()?H().date(x.start,true):H().date(x.start)+' to '+H().date(x.end,true)):'No date on my calendar yet';}

  /* ---------- matching ---------- */
  DRAW.matching=function(){
    var all=SHOWS(),pick=on('mShow',all[0]),tab=on('mTab','find'),ROLES=[];team().forEach(function(v){(v.roles||[]).forEach(function(r){if(ROLES.indexOf(r)<0)ROLES.push(r);});});
    var rows=active().map(function(v){var w=[],n=0;if((v.shows||[]).indexOf(pick)>-1){w.push('covers this show');n+=5;}
      var sent=((data().team||{}).work||[]).filter(function(x){return x.v===v.id;}),here=sent.filter(function(x){return x.show===pick;}).length;if(here){w.push('has sent '+plural(here,'thing')+' from it');n+=3;}
      if((v.shows||[]).length)w.push('covers '+plural(v.shows.length,'show')+' in all');n+=Math.min(sent.length,4)/4;return {v:v,w:w,n:n};})
      .filter(function(x){return !ui.mRole||(x.v.roles||[]).indexOf(ui.mRole)>-1;}).sort(function(a,c){return c.n-a.n;});
    var side='<ul class="pickl">'+all.map(function(s){var n=active().filter(function(v){return (v.shows||[]).indexOf(s)>-1;}).length;return '<li><button type="button" data-set="mShow" data-v="'+esc(s)+'" aria-current="'+(s===pick)+'"><b>'+esc(s)+'</b><span'+(n?'':' class="bad"')+'>'+(n?plural(n,'volunteer'):'Nobody yet')+'</span></button></li>';}).join('')+'</ul>';
    if(!team().length)return '<p class="st-p">Pick a show and I see who suits it, and why.</p>'+H().empty(data().team?'Nobody has joined the team yet. People show here as soon as they do.':'Loading the team.');
    var ask=(data().team.requests||[]);
    return '<p class="st-p">Pick a show and I see who suits it, and why.</p><div class="split">'+side+'<div class="box"><h3 class="h3">'+esc(pick)+'</h3><p class="mute">'+esc(when(next(pick)))+'</p>'+
      '<div style="max-width:300px;margin-top:10px">'+fld('What they do','x',{opts:[['','Anything']].concat(ROLES),v:ui.mRole||''}).replace('name="x"','data-pick="mRole"')+'</div>'+
      list(rows.map(function(x){return li(esc(x.v.name),esc((x.v.roles||[]).join(', '))+(x.w.length?'<br>'+esc(x.w.join(', ').replace(/^./,function(c){return c.toUpperCase();})):''),'<button type="button" data-open-chat="'+esc(x.v.id)+'">Message</button>'+b('Give them a job','jobFor',' data-v="'+esc(x.v.name)+'" data-s="'+esc(pick)+'"'));}),'Nobody fits that yet.')+
      '<div class="acts gap">'+b('Ask the whole team','askTeam',' data-v="'+esc(pick)+'"','go')+'</div>'+(ask.length?'<p class="mute" style="margin-top:10px">'+plural(ask.length,'request is','requests are')+' already on the team\'s list.</p>':'')+'</div></div>';
  };
  DO.askTeam=function(e){H().pick('team',true);var t=document.querySelector('#tabbar [data-p=requests]');if(t)t.click();var s=$('rShow');if(s)s.value=e.dataset.v;if($('rT'))$('rT').focus();};
  DO.jobFor=function(e){ui.jobNew={who:e.dataset.v,t:'Cover '+e.dataset.s};H().pick('jobs',true);var f=document.querySelector('#x-jobs [name=t]');if(f)f.focus();};

  /* ---------- team jobs ---------- */
  var ST=[['todo','To do'],['doing','Being done'],['look','Ready for a second look'],['done','Finished']];
  DRAW.jobs=function(){
    var J=DESK.get('jobs',[]),who=on('jWho',''),n=ui.jobNew||{},shown=J.filter(function(j){return !who||j.who===who;}),open=J.filter(function(j){return j.st!=='done';}),late=open.filter(function(j){return days(j.due)<0;});
    var names=people();J.forEach(function(j){if(names.indexOf(j.who)<0)names.push(j.who);});
    return '<p class="st-p">'+(J.length?plural(open.length,'job')+' open'+(late.length?', and <b class="bad">'+plural(late.length,'is','are')+' late</b>':'')+'.':'Jobs for me and the team. Add the first one below.')+' This is my own list. Tell the person as well, because they do not see it.</p>'+
      '<div style="max-width:280px">'+fld('Whose jobs','x',{opts:[['','Everyone']].concat(names),v:who}).replace('name="x"','data-pick="jWho"')+'</div>'+
      '<div class="lanes">'+ST.map(function(s){var l=shown.filter(function(j){return j.st===s[0];}).sort(function(a,c){return String(a.due||'9').localeCompare(String(c.due||'9'));});if(s[0]==='done')l=l.slice(-12);
        return '<section><h3>'+s[1]+' <span>'+l.length+'</span></h3>'+(l.map(function(j){var st=j.steps||[],dn=st.filter(function(x){return x.d;}).length;
          return '<article><h4>'+esc(j.t)+'</h4><p'+(j.st!=='done'&&days(j.due)<0?' class="bad"':'')+'>'+esc([j.who,j.st==='done'?'':due(j.due),j.imp?'Important':'',st.length?dn+' of '+st.length+' steps done':''].filter(Boolean).join('. '))+'</p>'+(j.note?'<p>'+esc(j.note)+'</p>':'')+
            st.map(function(x,i){return '<label class="ck"><input type="checkbox" data-step="'+i+'"'+idof(j)+(x.d?' checked':'')+'><span>'+esc(x.t)+'</span></label>';}).join('')+
            '<label class="sr" for="jm'+esc(j.id)+'">Move '+esc(j.t)+'</label><select class="inp" id="jm'+esc(j.id)+'" data-move="1"'+idof(j)+'>'+ST.map(function(o){return '<option value="'+o[0]+'"'+(o[0]===j.st?' selected':'')+'>'+o[1]+'</option>';}).join('')+'</select><div class="acts">'+b('Change','jobEdit',idof(j))+b('Remove','jobGone',idof(j),'no')+'</div></article>';}).join('')||'<p class="mute">Nothing here.</p>')+'</section>';}).join('')+'</div>'+
      '<div class="cols gap"><div class="box" id="jobBox"><h3 class="h3">'+(n.id?'Change the job':'Add a job')+'</h3>'+form('job',fld('The job','t',{v:n.t,req:true})+'<div class="two">'+fld('Who','who',{opts:names,v:n.who||'Me'})+fld('Due','due',{type:'date',v:n.due})+'</div>'+fld('Steps','steps',{hint:'one on each line',area:true,v:(n.steps||[]).map(function(x){return x.t;}).join('\n')})+fld('Note','note',{max:300,v:n.note})+'<label class="ck" style="margin-bottom:14px"><input type="checkbox" name="imp"'+(n.imp?' checked':'')+'><span>Important</span></label>',n.id?'Save the job':'Add the job')+(n.id?'<div class="acts gap">'+b('Leave it as it was','jobStop')+'</div>':'')+'</div>'+
      box('Who has what',names.length>1||open.length?H().bars(names.map(function(p){return {name:p,count:open.filter(function(j){return j.who===p;}).length};}).filter(function(x){return x.count;})):H().empty('Nobody has a job yet.'))+'</div>';
  };
  SAVE.job=function(v){var n=ui.jobNew||{},old=n.steps||[],steps=v.steps.split('\n').map(function(x){return x.trim();}).filter(Boolean).slice(0,20).map(function(t){return {t:t.slice(0,140),d:old.some(function(o){return o.t===t&&o.d;})};}),j={t:v.t,who:v.who,due:v.due,note:v.note,imp:!!v.imp,steps:steps};
    ui.jobNew=null;if(n.id)put('jobs',edit('jobs',n.id,function(x){Object.assign(x,j);}),'Job saved');else{j.st='todo';j.at=new Date().toISOString();add('jobs',j,'Job added');}};
  DO.jobEdit=function(e){ui.jobNew=DESK.get('jobs',[]).filter(function(j){return j.id===e.dataset.i;})[0];redraw();$('jobBox').scrollIntoView({block:'center'});$('jobBox').querySelector('input').focus({preventScroll:true});};
  DO.jobStop=function(){ui.jobNew=null;redraw();};
  DO.jobGone=function(e){if(H().sure(e,'Tap again to remove'))put('jobs',gone('jobs',e.dataset.i),'Removed');};
  function move(id,st){var j=DESK.get('jobs',[]).filter(function(x){return x.id===id;})[0];put('jobs',edit('jobs',id,function(x){x.st=st;x.doneAt=st==='done'?new Date().toISOString():'';}),st==='done'?'Finished':'Moved').then(function(){if(st==='done'&&j)note('Finished the job: '+j.t);});}

  /* ---------- calendar ---------- */
  function calItems(){
    var l=[],J=DESK.get('jobs',[]);
    (data().shows||[]).forEach(function(s){for(var d=new Date(s.start),n=0;d<=s.end&&n<12;n++){l.push({k:'shows',d:iso(d),t:s.name});d=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1);}});
    DESK.get('events',[]).forEach(function(e){l.push({k:'events',d:e.d,t:(e.time?e.time+' ':'')+e.t});});
    J.forEach(function(j){if(j.due&&j.st!=='done')l.push({k:'jobs',d:j.due,t:j.t,bad:days(j.due)<0});});
    if(((data().adverts||{}).adverts||[]).some(function(a){return a.stage==='approved'&&a.package&&a.package!=='basic';}))l.push({k:'adverts',d:'2027-10-31',t:'Paid adverts end for the season'});
    return l;
  }
  var CK=[['shows','Shows'],['events','Set to happen'],['jobs','Team jobs'],['adverts','Adverts ending']];
  DRAW.calendar=function(){
    var now=new Date(),y=ui.cal||[now.getFullYear(),now.getMonth()],m=new Date(y[0],y[1],1),off=ui.calOff||{},all=calItems().filter(function(x){return !off[x.k];}),from=new Date(y[0],y[1],1-((m.getDay()+6)%7)),cells='',n=new Date(y[0],y[1]+1,0).getDate()+((m.getDay()+6)%7)>35?42:35,phone='';
    for(var i=0;i<n;i++){var d=new Date(from.getFullYear(),from.getMonth(),from.getDate()+i),k=iso(d),here=all.filter(function(x){return x.d===k;}),out=d.getMonth()!==m.getMonth();
      cells+='<div class="cd'+(out?' out':'')+(k===iso()?' now':'')+'"><time datetime="'+k+'">'+d.getDate()+'</time>'+here.slice(0,4).map(function(x){return '<span class="c-'+x.k+(x.bad?' bad':'')+'">'+esc(x.t)+'</span>';}).join('')+(here.length>4?'<span>and '+(here.length-4)+' more</span>':'')+'</div>';
      if(here.length&&!out)phone+=li(esc(d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})),here.map(function(x){return '<span class="c-'+x.k+(x.bad?' bad':'')+'">'+esc(x.t)+'</span>';}).join('<br>'));}
    var ev=DESK.get('events',[]).slice().sort(function(a,c){return (a.d+a.time).localeCompare(c.d+c.time);}),e=ui.evNew||{};
    return '<div class="bar-top"><h2 class="mon">'+m.toLocaleDateString('en-GB',{month:'long',year:'numeric'})+'</h2><div class="acts">'+b('Month before','calGo',' data-v="-1"')+b('This month','calGo',' data-v="0"')+b('Month after','calGo',' data-v="1"')+b('Next show','calGo',' data-v="s"')+'</div></div>'+
      '<div class="acts" style="margin-bottom:12px">'+CK.map(function(c){return '<label class="ck calk"><input type="checkbox" data-cal="'+c[0]+'"'+(off[c[0]]?'':' checked')+'><span class="c-'+c[0]+'">'+c[1]+'</span></label>';}).join('')+'</div>'+
      '<div class="cal" aria-hidden="true">'+['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].map(function(x){return '<b>'+x+'</b>';}).join('')+cells+'</div><div class="call">'+(phone?'<ul class="line-list">'+phone+'</ul>':H().empty('Nothing in this month yet.'))+'</div>'+
      '<div class="cols gap">'+box('Set to happen',list(ev.map(function(x){return li(esc(x.t),esc(H().date(at(x.d),true)+(x.time?' at '+x.time:'')+(x.note?'. '+x.note:'')),b('Change','evEdit',idof(x))+b('Take it out','evGone',idof(x),'no'));}),'Nothing set yet.')+'<p class="mute" style="margin-top:10px">Each one shows on Today when its day comes. It reminds me. It does not send or publish anything by itself.</p>')+
      '<div class="box" id="evBox"><h3 class="h3">'+(e.id?'Change it':'Set something')+'</h3>'+form('event',fld('What','t',{v:e.t,req:true})+'<div class="two">'+fld('Day','d',{type:'date',v:e.d,req:true})+fld('Time','time',{type:'time',v:e.time})+'</div>'+fld('Note','note',{max:300,v:e.note}),'Save it')+'</div></div>';
  };
  DO.calGo=function(e){var v=e.dataset.v,n=new Date(),y=ui.cal||[n.getFullYear(),n.getMonth()],d;if(v==='s'){var s=(data().shows||[]).filter(function(x){return x.end>=n;}).sort(function(a,c){return a.start-c.start;})[0];if(!s)return H().toast('No shows on the calendar');d=s.start;}else d=v==='0'?n:new Date(y[0],y[1]+ +v,1);ui.cal=[d.getFullYear(),d.getMonth()];redraw();};
  SAVE.event=function(v){var e=ui.evNew;ui.evNew=null;if(isNaN(at(v.d)))return H().toast('Pick a day first');var x={t:v.t,d:v.d,time:v.time,note:v.note};if(e&&e.id)put('events',edit('events',e.id,function(o){Object.assign(o,x);}),'Saved');else add('events',x,'Set for '+H().date(at(v.d),true));};
  DO.evEdit=function(e){ui.evNew=DESK.get('events',[]).filter(function(x){return x.id===e.dataset.i;})[0];redraw();$('evBox').querySelector('input').focus();};
  DO.evGone=function(e){if(H().sure(e))put('events',gone('events',e.dataset.i),'Taken out');};

  /* ---------- show day ---------- */
  var SL=[['next','Still to fly'],['now','Flying now'],['done','Done'],['late','Delayed'],['off','Cancelled']];
  function showPick(k){var a=SHOWS();return '<div style="max-width:380px">'+fld('Show','x',{opts:a,v:on(k,a[0])}).replace('name="x"','data-pick="'+k+'"')+'</div>';}
  function dayOf(s){return Object.assign({slots:[],notice:'',top:false},DESK.get('day',{})[s]||{});}
  function setDay(s,f,said){var all=Object.assign({},DESK.get('day',{})),x=dayOf(s);x.slots=x.slots.map(function(o){return Object.assign({},o);});f(x);x.slots.sort(function(a,c){return a.time.localeCompare(c.time);});all[s]=x;put('day',all,said);}
  DRAW.showday=function(){
    var s=on('dShow',SHOWS()[0]),x=dayOf(s),now=x.slots.filter(function(o){return o.st==='now';})[0],nx=x.slots.filter(function(o){return o.st==='next'||o.st==='late';})[0];
    return '<p class="st-p">The running order and notice for one show. Only use times from the organiser on the day.</p>'+showPick('dShow')+
      (x.slots.length?'<div class="nowb"><div><small>Flying now</small><b>'+esc(now?now.what:'Nothing yet')+'</b></div><div><small>Next'+(nx?' at '+esc(nx.time):'')+'</small><b>'+esc(nx?nx.what:'Nothing left')+'</b></div>'+(nx?'<div class="acts">'+b(esc(nx.what)+' is flying now','slotNext','','go')+'</div>':'')+'</div>':'')+
      '<div class="cols"><div class="box"><div class="bar-top"><h3 class="h3" style="margin:0">Running order</h3>'+(x.slots.length?'<div class="acts">'+b('Everything 15 minutes later','slotLate',' data-v="15"')+b('15 minutes earlier','slotLate',' data-v="-15"')+'</div>':'')+'</div>'+
        list(x.slots.map(function(o){return '<li><div><b>'+esc(o.time)+'&ensp;'+esc(o.what)+'</b></div><div class="acts"><select class="inp slim" aria-label="'+esc(o.what)+'" data-slot="1"'+idof(o)+'>'+SL.map(function(k){return '<option value="'+k[0]+'"'+(k[0]===o.st?' selected':'')+'>'+k[1]+'</option>';}).join('')+'</select>'+b('Remove','slotGone',idof(o),'no')+'</div></li>';}),'No running order yet. We are awaiting official confirmation. As soon as it is available, this will be updated.')+
        form('slot','<div class="two">'+fld('Time','time',{type:'time',req:true})+fld('What is flying','what',{req:true})+'</div>','Add it')+'</div>'+
      '<div class="box"><h3 class="h3">Notice for visitors</h3>'+form('dnotice',fld('Notice','notice',{area:true,max:300,v:x.notice})+'<label class="ck" style="margin-bottom:14px"><input type="checkbox" name="top"'+(x.top?' checked':'')+'><span>Show it at the top of Show Day</span></label>','Save the notice').replace('compose','')+'</div></div>'+
      '<div class="gap">'+DRAFT+'<div class="acts">'+b('Copy for Claude','dayCopy','','go')+'<a class="ab" href="'+H().SITE+'/show-day-live" target="_blank" rel="noopener">Open Show Day</a></div></div>';
  };
  SAVE.slot=function(v){if(!/^\d\d:\d\d$/.test(v.time))return H().toast('Put a time in first');setDay(on('dShow',SHOWS()[0]),function(x){x.slots.push({id:uid(),time:v.time,what:v.what,st:'next'});},'Added');};
  SAVE.dnotice=function(v){setDay(on('dShow',SHOWS()[0]),function(x){x.notice=v.notice;x.top=!!v.top;},'Notice saved');};
  DO.slotNext=function(){setDay(on('dShow',SHOWS()[0]),function(x){x.slots.forEach(function(o){if(o.st==='now')o.st='done';});var n=x.slots.filter(function(o){return o.st==='next'||o.st==='late';})[0];if(n)n.st='now';},'Moved on');};
  DO.slotLate=function(e){var n=+e.dataset.v;setDay(on('dShow',SHOWS()[0]),function(x){x.slots.forEach(function(o){if(o.st==='next'||o.st==='late'){var t=o.time.split(':'),m=Math.max(0,Math.min(1439,+t[0]*60+ +t[1]+n));o.time=('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2);}});},'Times moved');};
  DO.slotGone=function(e){if(H().sure(e))setDay(on('dShow',SHOWS()[0]),function(x){x.slots=x.slots.filter(function(o){return o.id!==e.dataset.i;});},'Removed');};
  DO.dayCopy=function(){var s=on('dShow',SHOWS()[0]),x=dayOf(s);copy('Please put this live on Show Day for '+s+'.\n\nRunning order:\n'+(x.slots.map(function(o){return o.time+' '+o.what+' ('+SL.filter(function(k){return k[0]===o.st;})[0][1]+')';}).join('\n')||'None')+'\n\nNotice'+(x.top?', at the top':'')+': '+(x.notice||'None'),'Copied. Paste it into our chat');};

  /* ---------- shows and facts ---------- */
  var FACTS=[['dates','Dates'],['venue','Venue'],['postcode','Postcode'],['gates','Gates open'],['entry','Entry'],['prices','Ticket prices'],['buy','Where to buy tickets'],['lineup','Line up']];
  function factsOf(s){return DESK.get('facts',{})[s]||{};}
  function sure7(s){var f=factsOf(s);return FACTS.filter(function(k){return f[k[0]]&&f[k[0]].v&&link(f[k[0]].src);}).length;}
  DRAW.shows=function(){
    var all=SHOWS(),s=on('fShow',all[0]),f=factsOf(s),ed=ui.fEdit,nx=next(s);
    return '<p class="st-p">What is confirmed for each show, and where from. A fact only counts as confirmed when it has a link to the official source.</p><div class="split"><div><ul class="pickl">'+all.map(function(n){return '<li><button type="button" data-set="fShow" data-v="'+esc(n)+'" aria-current="'+(n===s)+'"><b>'+esc(n)+'</b><span>'+sure7(n)+' of '+FACTS.length+' confirmed</span></button></li>';}).join('')+'</ul>'+form('newshow',fld('Add a show','t',{req:true}),'Add it')+'</div>'+
      '<div><div class="box"><h3 class="h3">'+esc(s)+'</h3><p class="mute">On my calendar page: '+esc(when(nx))+'</p><ul class="line-list">'+FACTS.map(function(k){var x=f[k[0]]||{},src=link(x.src);
        if(ed===k[0])return '<li style="display:block">'+form('fact',fld(k[1],'v',{v:x.v,max:300})+fld('Official link','src',{v:x.src,ph:'https://',max:300,type:'url'}),'Save it',' data-k="'+k[0]+'"')+'</li>';
        return li(k[1],x.v?esc(x.v)+(src?'<br>Official source: <a href="'+esc(src)+'" target="_blank" rel="noopener noreferrer">'+esc(src.replace(/^https:\/\//,'').slice(0,60))+'</a>':'<br><span class="bad">No official link yet, so it is not confirmed.</span>')+(x.at?'<br>Checked '+esc(H().date(x.at,true)):''):'We are awaiting official confirmation. As soon as it is available, this will be updated.',(x.v?b('Checked today','factOk',' data-k="'+k[0]+'"'):'')+b(x.v?'Change':'Add','factEdit',' data-k="'+k[0]+'"'));}).join('')+'</ul></div>'+
      '<div class="box gap"><h3 class="h3">News for this show</h3>'+list((f.news||[]).map(function(n){return li(esc(n.t),esc(H().date(n.at,true))+(link(n.src)?', <a href="'+esc(link(n.src))+'" target="_blank" rel="noopener noreferrer">source</a>':''),b('Remove','newsGone',idof(n),'no'));}),'No news saved.')+form('news',fld('News','t',{max:300,req:true})+fld('Official link','src',{type:'url',ph:'https://',max:300}),'Add the news')+'</div>'+
      '<div class="gap">'+DRAFT+'<div class="acts">'+b('Copy for Claude','factCopy','','go')+'</div></div></div></div>';
  };
  function setFact(f,said){var s=on('fShow',SHOWS()[0]),a=Object.assign({},DESK.get('facts',{})),x=Object.assign({},a[s]);f(x);a[s]=x;put('facts',a,said);}
  SAVE.fact=function(v,el){if(v.src&&!link(v.src))return H().toast('The link must start with https://');ui.fEdit='';setFact(function(x){if(v.v)x[el.dataset.k]={v:v.v,src:v.src,at:new Date().toISOString()};else delete x[el.dataset.k];},'Saved');};
  SAVE.newshow=function(v){if(SHOWS().indexOf(v.t)>-1)return H().toast('That show is already here');ui.fShow=v.t;put('moreShows',DESK.get('moreShows',[]).concat([v.t]),'Show added');};
  SAVE.news=function(v){if(v.src&&!link(v.src))return H().toast('The link must start with https://');setFact(function(x){x.news=[{id:uid(),t:v.t,src:v.src,at:new Date().toISOString()}].concat(x.news||[]).slice(0,30);},'News added');};
  DO.newsGone=function(e){if(H().sure(e))setFact(function(x){x.news=(x.news||[]).filter(function(n){return n.id!==e.dataset.i;});},'Removed');};
  DO.factEdit=function(e){ui.fEdit=e.dataset.k;redraw();var i=document.querySelector('#x-shows [name=v]');if(i)i.focus();};
  DO.factOk=function(e){setFact(function(x){x[e.dataset.k]=Object.assign({},x[e.dataset.k],{at:new Date().toISOString()});},'Marked as checked today');};
  DO.factCopy=function(){var s=on('fShow',SHOWS()[0]),f=factsOf(s);copy('Please update the '+s+' page with these. Only use the ones with an official link.\n\n'+(FACTS.filter(function(k){return f[k[0]]&&f[k[0]].v;}).map(function(k){return k[1]+': '+f[k[0]].v+' ('+(f[k[0]].src||'no official link')+')';}).join('\n')||'No facts saved yet')+((f.news||[]).length?'\n\nNews:\n'+f.news.map(function(n){return n.t+' ('+(n.src||'no link')+')';}).join('\n'):''),'Copied. Paste it into our chat');};

  /* ---------- reports ---------- */
  function chart(rows){
    var W=innerWidth<700?420:900,Hh=230,l=46,max=Math.max.apply(null,rows.map(function(r){return r.value;}).concat([4])),step=Math.pow(10,Math.floor(Math.log(max)/Math.LN10));step=[1,2,5,10].map(function(m){return m*step/2;}).filter(function(m){return max/m<=5;})[0]||step;step=Math.max(1,Math.round(step));var top=Math.ceil(max/step)*step;
    function X(i){return l+(W-l-10)*(rows.length<2?0:i/(rows.length-1));}function Y(v){return 12+(Hh-42)*(1-v/top);}
    var p=rows.map(function(r,i){return X(i).toFixed(1)+' '+Y(r.value).toFixed(1);}).join('L'),g='';for(var v=0;v<=top;v+=step)g+='<line x1="'+l+'" x2="'+(W-10)+'" y1="'+Y(v)+'" y2="'+Y(v)+'"/><text x="'+(l-8)+'" y="'+(Y(v)+5)+'" text-anchor="end">'+H().num(v)+'</text>';
    var e=Math.max(1,Math.ceil(rows.length/(W<500?3:6)));rows.forEach(function(r,i){if(i%e===0)g+='<text x="'+X(i)+'" y="'+(Hh-8)+'" text-anchor="'+(i?'middle':'start')+'">'+esc(H().date(r.date))+'</text>';});
    ui.chart={rows:rows,X:X,Y:Y,W:W};
    return '<div class="chart"><svg viewBox="0 0 '+W+' '+Hh+'" role="img" aria-label="Visits each day. The numbers are in the table below."><g class="grid">'+g+'</g><path class="ln" d="M'+p+'"/><g class="hov" hidden><line y1="12" y2="'+(Hh-30)+'"/><circle r="5"/></g></svg><p class="tip" hidden></p></div>'+
      '<details><summary>See the numbers as a table</summary><div class="scroll"><table class="tbl"><thead><tr><th>Day</th><th>Visits</th></tr></thead><tbody>'+rows.map(function(r){return '<tr><td>'+esc(H().date(r.date,true))+'</td><td class="num">'+H().num(r.value)+'</td></tr>';}).join('')+'</tbody></table></div></details>';
  }
  function ready(s){var f=sure7(s),v=active().filter(function(x){return (x.shows||[]).indexOf(s)>-1;}).length;return {f:f,v:v,p:Math.round((f/FACTS.length*.7+(v?1:0)*.3)*100)};}
  var METRIC=[['members','Members'],['volunteers','Active volunteers'],['traders','Live traders'],['threads','Forum threads'],['visits','Visits in 30 days'],['own','Something I count myself']];
  function metric(k){var S=data(),c=S.command||{},t=c.traffic||{};return k==='members'?(c.hub||{}).members:k==='volunteers'?(S.team?active().length:null):k==='traders'?(c.traders||{}).live:k==='threads'?(c.forum||{}).threads:k==='visits'&&t.known&&t.TOTAL_SESSIONS?t.TOTAL_SESSIONS.total:null;}
  function summary(){var S=data(),h=(S.home&&S.home.signups)||{},c=S.command||{},t=c.traffic||{},o=DESK.get('jobs',[]).filter(function(j){return j.st!=='done';}),
    l=['UK Airshow Guide, '+H().date(new Date(),true),''];
    function row(a,v){if(v!=null&&v!=='')l.push(a+': '+v);}
    if(t.known&&t.TOTAL_SESSIONS)row('Visits in 30 days',H().num(t.TOTAL_SESSIONS.total));row('Members',h.members);row('New members this week',h.week);row('Forum threads',(c.forum||{}).threads);if(S.team)row('Active volunteers',active().length);row('Live traders',(c.traders||{}).live);row('Jobs open',o.length);
    var n=(S.shows||[]).filter(function(x){return x.end>=new Date();}).sort(function(a,d){return a.start-d.start;})[0];if(n)row('Next show',n.name+', '+when(n));return l.join('\n');}
  DRAW.reports=function(){
    var S=data(),c=S.command,t=c&&c.traffic,r=on('rTab','visits'),h=(S.home&&S.home.signups)||{},out=seg('rTab',[['visits','Visitors'],['community','Community'],['season','Season readiness'],['goals','Goals'],['send','Reports to send']]);
    if(!c)return out+'<p class="loading">Loading</p>';
    if(r==='visits'){
      var x=t&&t.known&&t.TOTAL_SESSIONS;if(!x)return out+box('Visitors','<p>The site did not send any visitor figures. '+esc((t&&t.note)||'')+'</p><div class="acts gap"><a class="ab go" href="'+H().DASH+'/home" target="_blank" rel="noopener">Open the Wix dashboard</a></div>');
      var best=x.days.slice().sort(function(a,d){return d.value-a.value;})[0],half=Math.floor(x.days.length/2),sum=function(a){return a.reduce(function(n,d){return n+d.value;},0);},a1=sum(x.days.slice(0,half)),a2=sum(x.days.slice(-half));
      return out+'<p class="big">'+H().num(x.total)+' visits</p><p class="st-p">In the last 30 days, from '+H().num(t.TOTAL_UNIQUE_VISITORS?t.TOTAL_UNIQUE_VISITORS.total:null)+' visitors.'+(best&&best.value?' The busiest day was '+esc(H().date(best.date))+', with '+H().num(best.value)+'.':'')+(a1?' The last two weeks were '+Math.abs(Math.round((a2/a1-1)*100))+'% '+(a2>=a1?'up':'down')+' on the two before.':'')+' From Wix Analytics.</p>'+(x.days.length?box('Visits each day',chart(x.days),'<div class="acts">'+b('Copy as a spreadsheet','csv')+'</div>'):'')+
        '<div class="box gap"><h3 class="h3">What people read, how they found me and what they used</h3><p>Wix keeps these in its own analytics and does not pass them to this page.</p><div class="acts gap"><a class="ab" href="'+H().DASH+'/home" target="_blank" rel="noopener">Open the Wix dashboard</a></div></div>';}
    if(r==='community')return out+H().tiles([[h.members,'Members'],[h.week,'New this week'],[(c.forum||{}).threads,'Forum threads'],[(c.forum||{}).comments,'Forum replies'],[(c.hub||{}).trips,'Trips planned'],[(c.traders||{}).live,'Live traders'],[S.team?active().length:null,'Active volunteers']])+box('Trips by show',((c.hub||{}).tripsByShow||[]).length?H().bars(c.hub.tripsByShow):H().empty('No trips planned yet.'));
    if(r==='season')return out+'<p class="st-p">Most of the score is facts confirmed with an official link. The rest is having a volunteer.</p><div class="box">'+list(SHOWS().map(function(s){return {s:s,r:ready(s),n:next(s)};}).sort(function(a,d){return (a.n?+a.n.start:9e15)-(d.n?+d.n.start:9e15);}).map(function(x){return '<li><div><b>'+esc(x.s)+'</b><small>'+esc(when(x.n))+'. '+x.r.f+' of '+FACTS.length+' facts, '+(x.r.v?plural(x.r.v,'volunteer'):'nobody covering it')+'</small></div><div class="ready"><i><s style="width:'+x.r.p+'%"></s></i><b>'+x.r.p+'%</b></div></li>';}),'No shows yet.')+'</div>';
    if(r==='goals')return out+'<div class="cols">'+box('My goals',list(DESK.get('goals',[]).map(function(g){var v=g.k==='own'?g.now||0:metric(g.k),p=v==null?0:Math.min(100,Math.round(v/g.n*100));return li(esc(g.t),(v==null?'No figure yet':H().num(v)+' of '+H().num(g.n))+(g.by?', by '+esc(H().date(at(g.by),true)):'')+(v>=g.n?'. Reached':''),(g.k==='own'?b('Add one','goalUp',idof(g)):'')+b('Remove','goalGone',idof(g),'no'),'<div class="ready wide"><i><s style="width:'+p+'%"></s></i><b>'+p+'%</b></div>');}),'No goals yet. Add the first one.'))+
      box('Add a goal',form('goal',fld('Goal','t',{req:true})+'<div class="two">'+fld('Count','k',{opts:METRIC})+fld('Target','n',{mode:'numeric',req:true})+'</div>'+fld('By','by',{type:'date'}),'Add the goal'))+'</div>';
    return out+box('This week, ready to send','<pre class="pre">'+esc(summary())+'</pre><div class="acts">'+b('Copy it','sumCopy','','go')+'</div><p class="mute" style="margin-top:10px">Made from the live figures just now. It does not send by itself.</p>');
  };
  DO.csv=function(){copy('Day,Visits\n'+data().command.traffic.TOTAL_SESSIONS.days.map(function(d){return d.date+','+d.value;}).join('\n'),'Copied. Paste it into a spreadsheet');};
  DO.sumCopy=function(){copy(summary());};
  SAVE.goal=function(v){var n=parseInt(String(v.n).replace(/[^\d]/g,''),10);if(!n)return H().toast('Put a number to aim for');add('goals',{t:v.t,k:v.k,n:n,by:v.by,now:0},'Goal added');};
  DO.goalUp=function(e){put('goals',edit('goals',e.dataset.i,function(g){g.now=(g.now||0)+1;}));};
  DO.goalGone=function(e){if(H().sure(e))put('goals',gone('goals',e.dataset.i),'Removed');};

  /* ---------- money ---------- */
  DRAW.money=function(){
    var A=data().adverts,P=(A&&A.payments)||[],paid=P.filter(function(p){return p.paidDate||p.status==='paid';}),owed=P.filter(function(p){return ['waiting','open','expired','failed'].indexOf(p.status)>-1;}),sum=function(l){return l.reduce(function(n,p){return n+(+p.amount||0);},0);};
    var hand=DESK.get('income',[]),lk=DESK.get('likely',[]),co=DESK.get('costs',[]),year=co.reduce(function(n,c){return n+c.amt*(c.per==='month'?12:1);},0),got=sum(paid)+hand.reduce(function(n,c){return n+c.amt;},0),exp=lk.reduce(function(n,c){return n+c.amt*c.chance/100;},0);
    var by={},now=new Date(),mo=[];paid.concat(hand.map(function(h){return {amount:h.amt,paidDate:h.d};})).forEach(function(p){var k=String(p.paidDate||'').slice(0,7);by[k]=(by[k]||0)+(+p.amount||0);});for(var i=11;i>=0;i--){var d=new Date(now.getFullYear(),now.getMonth()-i,1);mo.push([d.toLocaleDateString('en-GB',{month:'short'}),by[iso(d).slice(0,7)]||0]);}
    var top=Math.max.apply(null,[1].concat(mo.map(function(x){return x[1];}))),more=ui.more||[4,120];
    return '<p class="big">'+(A&&!A.error?money(got)+' paid in':A?'Payments did not load':'Loading payments')+'</p><p class="st-p">'+money(sum(owed))+' is waiting to be paid, and about '+money(exp)+' more is likely. '+(year?'The site costs '+money(year)+' a year to run, so that would leave me '+money(Math.abs(got+sum(owed)+exp-year))+(got+sum(owed)+exp<year?' short.':' ahead.'):'Add what the site costs below to see what is left.')+'</p>'+
      box('Paid in by month','<div class="mbars">'+mo.map(function(x){return '<div title="'+x[0]+': '+money(x[1])+'"><b>'+(x[1]?money(x[1]):'')+'</b><s style="height:'+Math.round(x[1]/top*110)+'px"></s>'+x[0]+'</div>';}).join('')+'</div>')+
      '<div class="cols even gap">'+box('Waiting to be paid',list(owed.map(function(p){return li(money(p.amount)+', '+esc(p.title||p.itemName),esc([p.reference?'Reference '+p.reference:'',p.askedDate?'asked '+H().date(p.askedDate,true):'not asked yet'].filter(Boolean).join(', ')),'<button type="button" class="go" data-do="payLink" data-id="'+esc(p.id)+'">Send a payment link</button>');}),'Nothing is waiting to be paid.'),'<button type="button" class="link" data-go="traders" data-at="tr-ads">Open traders and adverts</button>')+
      box('What the site costs',list(co.map(function(c){return li(esc(c.t),money(c.amt)+(c.per==='month'?' a month':c.per==='year'?' a year':' once'),b('Remove','costGone',idof(c),'no'));}),'No costs yet.')+form('cost',fld('Cost','t',{req:true})+'<div class="two">'+fld('Pounds','amt',{mode:'decimal',req:true})+fld('How often','per',{opts:[['month','Every month'],['year','Every year'],['once','Once']]})+'</div>','Add the cost'))+
      box('What is likely to come',list(lk.map(function(c){return li(esc(c.t),money(c.amt)+', '+c.chance+'% likely, counts as '+money(c.amt*c.chance/100),b('It is paid','likePaid',idof(c),'go')+b('Remove','likeGone',idof(c),'no'));}),'Nothing here yet.')+form('likely',fld('Who from','t',{req:true})+'<div class="two">'+fld('Pounds','amt',{mode:'decimal',req:true})+fld('How likely','chance',{opts:[['25','A long shot'],['50','Even'],['75','Likely'],['90','Nearly certain']],v:'50'})+'</div>','Add it'))+
      box('Paid outside the site',list(hand.map(function(c){return li(esc(c.t),money(c.amt)+', '+esc(H().date(at(c.d),true)),b('Remove','inGone',idof(c),'no'));}),'Nothing here yet.')+form('income',fld('Who from','t',{req:true})+'<div class="two">'+fld('Pounds','amt',{mode:'decimal',req:true})+fld('Day','d',{type:'date',v:iso(),req:true})+'</div>','Add it'))+
      box('What if I sold more adverts',form('whatif','<div class="two">'+fld('More adverts','n',{mode:'numeric',v:more[0]})+fld('Pounds each','p',{mode:'decimal',v:more[1]})+'</div>','Work it out').replace('compose','')+'<p style="margin-top:12px"><b>'+money(more[0]*more[1])+' more.</b> The year would finish '+money(got+sum(owed)+exp-year+more[0]*more[1])+' after costs.</p>')+
      box('Room to sell',(function(){var g=((A&&A.guides)||[]),used={};((A&&A.adverts)||[]).forEach(function(a){if(a.stage!=='declined'&&a.stage!=='ended')(a.guides||[]).forEach(function(x){used[x]=1;});});var f=g.filter(function(x){return !used[x.id];});return g.length?'<p>'+(f.length?plural(f.length,'show guide has','show guides have')+' no advert: '+esc(f.map(function(x){return x.name;}).join(', '))+'.':'Every show guide has an advert.')+'</p>':H().empty('The guide list has not loaded.');})())+'</div>';
  };
  SAVE.cost=function(v){var a=cash(v.amt);if(a==null)return H().toast('Put the pounds in');add('costs',{t:v.t,amt:a,per:v.per},'Cost added');};
  SAVE.likely=function(v){var a=cash(v.amt);if(a==null)return H().toast('Put the pounds in');add('likely',{t:v.t,amt:a,chance:+v.chance},'Added');};
  SAVE.income=function(v){var a=cash(v.amt);if(a==null)return H().toast('Put the pounds in');add('income',{t:v.t,amt:a,d:v.d},'Added');};
  SAVE.whatif=function(v){ui.more=[Math.min(999,parseInt(v.n,10)||0),cash(v.p)||0];redraw();};
  DO.costGone=function(e){if(H().sure(e))put('costs',gone('costs',e.dataset.i),'Removed');};DO.likeGone=function(e){if(H().sure(e))put('likely',gone('likely',e.dataset.i),'Removed');};DO.inGone=function(e){if(H().sure(e))put('income',gone('income',e.dataset.i),'Removed');};
  DO.likePaid=function(e){var x=DESK.get('likely',[]).filter(function(c){return c.id===e.dataset.i;})[0];if(!x)return;D.likely=gone('likely',x.id);add('income',{t:x.t,amt:x.amt,d:iso()},'Marked as paid');};

  /* ---------- site health ---------- */
  var FILES='home about find-your-airshow uk-airshow-calendar airshow-map aircraft-lineups riat raf-cosford duxford shuttleworth midlands-air-festival eastbourne clacton southport blackpool headcorn little-gransden ayr planning-your-first-airshow airshow-photography-hub airshows-on-a-budget questions-and-answers public-transport food-and-drink camping-hub policies contact advertise-with-us join-the-team my-airshow-hub show-day forum'.split(' ').filter(function(x){return x!=='about';});
  var LIVE_PATHS=[['/','Home'],['/uk-airshow-calendar','Airshow calendar'],['/community-forum','Airshow Forum'],['/my-airshow-hub','My Airshow Hub'],['/my-profile','My Profile'],['/volunteer-hub','Volunteer Hub'],['/show-day-live','Show Day']];
  DRAW.health=function(){
    var h=DESK.get('health',null),P=DESK.get('problems',[]),open=P.filter(function(p){return !p.fixed;}),c=H().checks(),A=data().adverts||{},run=ui.run;
    var parts=Object.keys(c.names).map(function(k){var g=c.got[k];return li(esc(c.names[k].charAt(0).toUpperCase()+c.names[k].slice(1)),g==='bad'?'<span class="bad">Did not answer.</span> '+esc((c.why||{})[k]||''):g==='ok'?'Working':'Checking');});
    parts.push(li('Card payments',A.paymentsOpen===true?'Switched on':A.paymentsOpen===false?'Switched off':'Not known yet'));
    var bad=((h&&h.live)||[]).filter(function(x){return x.status!==200;});
    return '<p class="big">'+(open.length?plural(open.length,'problem')+' to put right':'No problems written down')+'</p><p class="st-p">'+(h?'Pages last checked '+esc(H().ago(h.at))+'.':'The pages have not been checked from here yet.')+'</p>'+
      '<div class="cols even">'+box('Each part of the site','<ul class="line-list">'+parts.join('')+'</ul><div class="acts gap">'+b('Copy this for Claude','stateCopy')+'</div>')+
      box('Problems',list(P.slice().reverse().slice(0,20).map(function(p){return li(esc(p.t),esc(p.fixed?'Put right '+H().date(p.fixed,true):'Since '+H().date(p.at,true)),p.fixed?b('Remove','probGone',idof(p),'no'):b('It is put right','probOk',idof(p),'go')+b('Make it a job','probJob',idof(p)));}),'Nothing written down.')+form('problem',fld('Write one down','t',{max:200,req:true}),'Add the problem'))+'</div>'+
      '<div class="box gap"><div class="bar-top"><h3 class="h3" style="margin:0">Page check</h3><button type="button" class="btn small" data-x="check"'+(run?' disabled':'')+'>'+(run?'Checking '+run:'Check every page now')+'</button></div>'+
      (h?(h.live&&h.live.length?'<h4 class="h4">On the website</h4>'+list(h.live.map(function(x){return li(esc(x.n),x.status===200?'Answers in '+(x.ms/1000).toFixed(1)+' seconds':'<span class="bad">'+(x.status?'Answered with error '+x.status:'Did not answer')+'</span>');}),''):'')+
        '<h4 class="h4">To put right</h4>'+list(h.bad.map(function(x){return li(esc(x.n),esc(x.w),b('Make it a job','fixJob',' data-v="'+esc(x.n+': '+x.w)+'"'));}),bad.length?'Only the pages above.':'Nothing to put right on the '+h.n+' pages I looked at.')+
        '<h4 class="h4">Slowest to arrive</h4>'+H().bars(h.slow.map(function(x){return {name:x.n+', in ms',count:x.ms};})):'<p class="mute">This opens each page of the guide and looks for pages that do not answer, photos with no description, missing titles and very large pages. It takes under a minute.</p>')+'</div>';
  };
  // what is working and how much each part sent, with no names in it
  DO.stateCopy=function(){var c=H().checks(),S=data(),n=function(x){return x==null?'nothing':x;};copy('Site admin check, '+new Date().toLocaleString('en-GB')+'\n'+Object.keys(c.names).map(function(k){return c.names[k]+': '+(c.got[k]==='ok'?'working':c.got[k]==='bad'?'did not answer. '+((c.why||{})[k]||''):'still checking');}).join('\n')+
    '\nJoined to the other pages: '+(H().joined()?'yes':'no')+'\nVolunteers: '+(S.team?team().length:'nothing')+'\nMembers listed: '+n(S.members&&S.members.list.length)+'\nMembers in all: '+n((((S.command||{}).hub)||{}).members)+'\nChats: '+n(S.dms&&S.dms.chats.length)+'\nThreads: '+n(((S.command||{}).forum||{}).threads)+'\nAdverts: '+n(S.adverts&&S.adverts.adverts&&S.adverts.adverts.length)+'\nDevice: '+navigator.userAgent,'Copied. Paste it into our chat');};
  function nice(f){f=f.replace(/-/g,' ');return f.charAt(0).toUpperCase()+f.slice(1);}
  DO.check=function(){
    if(ui.run)return;var q=FILES.slice(),out=[],slow=[],n=0;ui.run='0 of '+q.length;redraw();
    function one(){var f=q.shift();if(!f)return Promise.resolve();var t=performance.now();
      return fetch('../'+f+'.html',{cache:'no-store'}).then(function(r){return r.text().then(function(x){
        slow.push({n:nice(f),ms:Math.round(performance.now()-t)});if(!r.ok){out.push({n:nice(f),w:'The page did not open'});return;}
        var d=new DOMParser().parseFromString(x,'text/html'),im=[].filter.call(d.querySelectorAll('img:not([alt])'),function(){return true;}).length,w=[];
        if(!d.title.trim())w.push('No title');if(im)w.push(plural(im,'photo has','photos have')+' no description');if(!d.querySelector('meta[name=viewport]'))w.push('No phone setting');if(x.length>1.5e6)w.push('Very large, '+(x.length/1e6).toFixed(1)+' MB');
        if(w.length)out.push({n:nice(f),w:w.join('. ')});});},function(){out.push({n:nice(f),w:'The page did not open'});}).then(function(){n++;ui.run=n+' of '+FILES.length;var el=document.querySelector('#x-health [data-x=check]');if(el)el.textContent='Checking '+ui.run;return one();});}
    Promise.all([one(),one(),one(),one()]).then(function(){
      return H().joined()?Promise.all(LIVE_PATHS.map(function(p){return H().through('site','ping',{path:p[0]},30000).then(function(r){return {n:p[1],status:r.status,ms:r.ms};},function(){return {n:p[1],status:0,ms:0};});})):[];
    }).then(function(l){ui.run='';put('health',{at:new Date().toISOString(),n:FILES.length,bad:out,live:l,slow:slow.sort(function(a,c){return c.ms-a.ms;}).slice(0,6)},'Checked');});
  };
  SAVE.problem=function(v){add('problems',{t:v.t,at:new Date().toISOString()},'Written down');};
  DO.probOk=function(e){put('problems',edit('problems',e.dataset.i,function(p){p.fixed=new Date().toISOString();}),'Put right');};DO.probGone=function(e){put('problems',gone('problems',e.dataset.i),'Removed');};
  function job(t,key){var J=DESK.get('jobs',[]);if(key&&J.some(function(j){return j.key===key;}))return false;J=J.concat([{id:uid(),t:String(t).slice(0,120),who:'Me',due:iso(new Date(Date.now()+7*DAY)),st:'todo',steps:[],key:key||'',at:new Date().toISOString()}]);D.jobs=J;return true;}
  DO.probJob=function(e){var p=DESK.get('problems',[]).filter(function(x){return x.id===e.dataset.i;})[0];if(p&&job(p.t,'p:'+p.id))put('jobs',D.jobs,'Added to Team jobs');else H().toast('It is already a job');};
  DO.fixJob=function(e){if(job(e.dataset.v,'h:'+e.dataset.v))put('jobs',D.jobs,'Added to Team jobs');else H().toast('It is already a job');};

  /* ---------- automations: they look at the live answers while this admin is open ---------- */
  var RULE={held:['When a post has been held for','hours','tell me'],vol:['When someone has waited to join the team for','hours','tell me'],email:['When an email has been tried','times or more and not sent','tell me'],job:['When a job is due within','days','tell me'],page:['When a page has not been checked for','days','make a job for me'],quiet:['When a volunteer has sent nothing for','days','tell me'],report:['When a report has waited','hours','tell me'],contact:['When a contact message has waited','hours','tell me']};
  function hits(r){
    var S=data(),now=Date.now(),old=function(d,ms){var t=new Date(d).getTime();return !isNaN(t)&&now-t>r.n*ms;},HR=36e5,m=S.mod||{};
    if(r.k==='held')return (m.pendingPosts||[]).filter(function(p){return old(p.created,HR);}).map(function(p){return [p.id,'A post by '+(p.authorName||'a member')+' is still held','forum'];});
    if(r.k==='vol')return team().filter(function(v){return v.status==='waiting'&&old(v.joined,HR);}).map(function(v){return [v.id,v.name+' is waiting to join the team','team'];});
    if(r.k==='email')return ((S.emails||{}).list||[]).filter(function(e){return e.canRetry&&(e.tries||1)>=r.n;}).map(function(e){return [e.id,'An email did not send: '+(e.title||e.kind),'emails'];});
    if(r.k==='job')return DESK.get('jobs',[]).filter(function(j){return j.st!=='done'&&days(j.due)<=r.n;}).map(function(j){return [j.id,j.t+'. '+due(j.due),'jobs'];});
    if(r.k==='page')return ((S.board||{}).checks||[]).filter(function(c){return !c.lastChecked||old(c.lastChecked,DAY);}).map(function(c){return [c.id,'Check the '+c.page+' page on a computer, a phone and a tablet','jobs'];});
    if(r.k==='quiet')return active().filter(function(v){var w=((S.team||{}).work||[]).filter(function(x){return x.v===v.id;}).map(function(x){return x.at||'';}).sort().pop();return old(w||v.joined,DAY);}).map(function(v){return [v.id,v.name+' has not sent anything for a while','team'];});
    if(r.k==='report')return [].concat(m.reportedThreads||[],m.reportedComments||[],m.reportedPhotos||[]).filter(function(x){return old(x.reportedAt||x.created,HR);}).map(function(x){return [x.id,'A report is waiting: '+(x.title||x.authorName||'forum'),'forum'];});
    return ((S.inbox||{}).list||[]).filter(function(x){return !x.repliedOn&&x.email&&old(x.when,HR);}).map(function(x){return [x.box+x.id,(x.name||'A visitor')+' is waiting for a reply','messages'];});
  }
  function runRules(){
    if(!loaded)return [];var told=[],made=0;
    DESK.get('rules',[]).forEach(function(r){if(!r.on||!RULE[r.k])return;var h=hits(r);if(RULE[r.k][2]==='make a job for me'){if(H().LIVE&&!live)return;h.slice(0,10).forEach(function(x){if(job(x[1],r.id+':'+x[0]))made++;});}else told=told.concat(h);});
    if(made)DESK.set('jobs',D.jobs).then(function(){note('Automations made '+plural(made,'job'));}).catch(function(){});
    return told;
  }
  DRAW.automations=function(){
    var R=DESK.get('rules',[]),e=ui.rule||{};
    return '<p class="st-p">Each one either tells me on Today or makes a job for me. They look every time Today checks the site, so they work while this admin is open, not when it is closed. None of them messages a member or changes the site.</p>'+
      '<div class="box">'+list(R.map(function(r){var x=RULE[r.k];if(!x)return '';var n=hits(r).length;return li(esc(x[0]+' '+r.n+' '+x[1]+', '+x[2]),n?plural(n,'thing fits','things fit')+' right now':'Nothing fits right now','<label class="ck"><input type="checkbox" data-rule="1"'+idof(r)+(r.on?' checked':'')+'><span>'+(r.on?'On':'Off')+'</span></label>'+b('Change','ruleEdit',idof(r))+b('Remove','ruleGone',idof(r),'no'));}),'No automations yet.')+'</div>'+
      '<div class="cols even gap"><div class="box" id="ruleBox"><h3 class="h3">'+(e.id?'Change it':'Add an automation')+'</h3>'+form('rule','<div class="two">'+fld('When','k',{opts:Object.keys(RULE).map(function(k){return [k,RULE[k][0]+' ... '+RULE[k][1]];}),v:e.k})+fld('Number','n',{mode:'numeric',v:e.n||12,req:true})+'</div>','Save it')+'</div>'+
      box('What they are telling me now',list(runRules().slice(0,12).map(function(t){return li(esc(t[1]),'','<button type="button" data-go="'+t[2]+'">Open</button>');}),'Nothing right now.'))+'</div>';
  };
  SAVE.rule=function(v){var n=Math.max(1,Math.min(999,parseInt(v.n,10)||0)),e=ui.rule;ui.rule=null;if(!RULE[v.k])return;if(e&&e.id)put('rules',edit('rules',e.id,function(r){r.k=v.k;r.n=n;}),'Saved');else add('rules',{k:v.k,n:n,on:true},'Added and switched on');};
  DO.ruleEdit=function(e){ui.rule=DESK.get('rules',[]).filter(function(r){return r.id===e.dataset.i;})[0];redraw();$('ruleBox').querySelector('select').focus();};
  DO.ruleGone=function(e){if(H().sure(e))put('rules',gone('rules',e.dataset.i),'Removed');};

  /* ---------- website: banner, switches and menu, under the page checks ---------- */
  var SW=[['signups','New members can join'],['forum','Members can post in the forum'],['volunteers','People can ask to volunteer'],['chat','Members can message each other'],['payments','Traders can pay by card']];
  DRAW.pages=function(){
    var n=DESK.get('banner',{}),s=DESK.get('switches',{}),m=DESK.get('menu',[]);
    return '<div class="cols even gap">'+box('Banner',(n.t?'<div class="bnr">'+esc(n.t)+(n.l?' <u>'+esc(n.w||'Find out more')+'</u>':'')+'</div>':'')+form('banner',fld('Words','t',{max:160,v:n.t})+'<div class="two">'+fld('Link','l',{max:200,v:n.l,ph:'/uk-airshow-calendar'})+fld('Link words','w',{max:40,v:n.w})+'</div><div class="two">'+fld('From','a',{type:'date',v:n.a})+fld('Until','z',{type:'date',v:n.z})+'</div>','Save the banner').replace('compose',''))+
      box('Switches','<p class="mute">What I want open. Ticking one here does not change the site by itself.</p>'+SW.map(function(k){return '<label class="ck sw"><input type="checkbox" data-sw="'+k[0]+'"'+(s[k[0]]===false?'':' checked')+'><span>'+k[1]+'</span></label>';}).join(''))+
      box('Menu changes',list(m.map(function(x){return li(esc(x.t),'',b('Remove','menuGone',idof(x),'no'));}),'No changes waiting. The menu is Find a show, Plan your day, Photography, Community and About.')+form('menu',fld('A change I want','t',{max:200,req:true}),'Add it'))+
      '<div>'+DRAFT+'<div class="acts">'+b('Copy for Claude','siteCopy','','go')+'</div></div></div>';
  };
  SAVE.banner=function(v){if(v.l&&!link(v.l)&&!/^\/(?!\/)[\w\-/?=&#.%]*$/.test(v.l))return H().toast('The link must start with https:// or with /');put('banner',{t:v.t,l:v.l,w:v.w,a:v.a,z:v.z},'Banner saved');};
  SAVE.menu=function(v){add('menu',{t:v.t},'Added');};DO.menuGone=function(e){put('menu',gone('menu',e.dataset.i),'Removed');};
  DO.siteCopy=function(){var n=DESK.get('banner',{}),s=DESK.get('switches',{});copy('Please make these changes to the website.\n\nBanner: '+(n.t?n.t+(n.l?' (link: '+n.l+', "'+(n.w||'Find out more')+'")':'')+(n.a?' from '+n.a:'')+(n.z?' until '+n.z:''):'none')+'\n\nSwitches:\n'+SW.map(function(k){return k[1]+': '+(s[k[0]]===false?'off':'on');}).join('\n')+'\n\nMenu:\n'+(DESK.get('menu',[]).map(function(x){return x.t;}).join('\n')||'no changes'),'Copied. Paste it into our chat');};

  /* ---------- forum rules, on the live forum itself ---------- */
  var rules=null;
  DRAW.forum=function(){
    if(!H().joined()&&H().LIVE)return '';
    if(!rules)return box('Word filter and posting rules','<p>These are the live settings of the forum.</p><div class="acts gap">'+b('Show the settings','modLoad')+'</div>');
    return box('Word filter and posting rules',form('mod',fld('Words to check','words',{hint:'one on each line',area:true,max:4000,v:(rules.words||[]).join('\n')})+fld('What happens to a match','wordMode',{opts:[['hold','Hold it for me to check'],['mask','Post it with the word starred out']],v:rules.wordMode})+'<label class="ck sw"><input type="checkbox" name="first"'+(rules.firstPostApproval?' checked':'')+'><span>Check a new member\'s first post</span></label><label class="ck sw"><input type="checkbox" name="links"'+(rules.holdLinks?' checked':'')+'><span>Check links from members who joined in the last 7 days</span></label>','Save to the forum').replace('compose',''));
  };
  DO.modLoad=function(e){e.disabled=true;(H().LIVE?H().call('modSettings'):Promise.resolve({words:['example'],wordMode:'hold',firstPostApproval:true,holdLinks:true})).then(function(r){rules=r;redraw();},function(x){e.disabled=false;H().toast(x.message);});};
  SAVE.mod=function(v){var n=Object.assign({},rules,{words:v.words.split('\n').map(function(w){return w.trim().slice(0,40);}).filter(Boolean),wordMode:v.wordMode,firstPostApproval:!!v.first,holdLinks:!!v.links});(H().LIVE?H().call('saveModSettings',n):Promise.resolve()).then(function(){rules=n;H().toast('Saved. The forum uses these now');redraw();},function(x){H().toast(x.message);});};

  /* ---------- activity log ---------- */
  function note(t){DESK.set('did',[{at:new Date().toISOString(),t:t}].concat(DESK.get('did',[])).slice(0,300)).catch(function(){});}
  DRAW.log=function(){
    var S=data(),w=on('lTab','all'),l=[];
    ((S.board||{}).log||[]).forEach(function(x){l.push([x.date,x.type+': '+x.what+(x.area?' ('+x.area+')':''),'site']);});
    ((S.team||{}).log||[]).forEach(function(x){l.push([x.at,x.t,'team']);});DESK.get('did',[]).forEach(function(x){l.push([x.at,x.t,'me']);});
    l=l.filter(function(x){return w==='all'||x[2]===w;}).sort(function(a,c){return new Date(c[0])-new Date(a[0]);}).slice(0,120);var day='';
    return '<p class="st-p">Everything that has been written down: the site log, the volunteer team and my own lists.</p>'+seg('lTab',[['all','Everything'],['site','The site'],['team','Volunteers'],['me','My lists']])+
      '<div class="box"><ol class="logl">'+(l.map(function(x){var d=H().date(x[0],true),s=d===day?'':d;day=d;return '<li><time>'+esc(s)+'</time><span>'+esc(x[1])+'</span></li>';}).join('')||'<li>Nothing here yet.</li>')+'</ol></div><div class="acts gap"><button type="button" data-go="board" data-at="lgW">Write in the site log</button></div>';
  };

  /* ---------- access and safety ---------- */
  var ROLE=[['moderator','Moderator'],['lead','Volunteer lead'],['editor','Editor']],CAN=['Today','Messages','Members','Volunteers','Forum','Airshow Hub','Show Day','Shows and facts','Traders and adverts','Money','Website'];
  var CAN0={moderator:{Today:2,Messages:1,Members:1,Forum:2,'Airshow Hub':2},lead:{Today:2,Members:1,Volunteers:2,'Show Day':1},editor:{Today:1,'Shows and facts':2,'Show Day':2,Website:2}};
  DRAW.access=function(){
    var t=on('aTab','roles'),out=seg('aTab',[['roles','Team and roles'],['visits','Sign ins'],['data','Data requests'],['age','18 and over'],['backup','Backups']]);
    if(t==='roles'){var r=on('aRole','moderator'),c=Object.assign({},CAN0[r],(DESK.get('can',{})[r]||{}));
      return out+'<p class="st-p">Only my admin account can open this today. This is my record of who should help with what. Real access is given in the Wix dashboard, under Roles and permissions, so change it there too.</p><div class="cols even">'+box('Helpers',list([li('Me','Owner. Can do everything')].concat(DESK.get('helpers',[]).map(function(h){return li(esc(h.t),esc((ROLE.filter(function(x){return x[0]===h.r;})[0]||['',''])[1]),b('Remove','helpGone',idof(h),'no'));})),'')+form('helper','<div class="two">'+fld('Name','t',{req:true})+fld('Role','r',{opts:ROLE})+'</div>','Add them')+'<div class="acts gap"><a class="ab" href="'+H().DASH+'/home" target="_blank" rel="noopener">Open the Wix dashboard</a></div>')+
        box('What each role can do','<div style="max-width:260px">'+fld('Role','x',{opts:ROLE,v:r}).replace('name="x"','data-pick="aRole"')+'</div>'+CAN.map(function(k){return '<div class="canr"><span>'+k+'</span><select class="inp slim" aria-label="'+k+'" data-can="'+k+'">'+['Cannot open','Can look','Can change'].map(function(o,i){return '<option value="'+i+'"'+((c[k]||0)===i?' selected':'')+'>'+o+'</option>';}).join('')+'</select></div>';}).join(''))+'</div>';}
    if(t==='visits')return out+box('When this admin was opened on this device',list(DESK.get('visits',[]).slice(0,20).map(function(v){return li(esc(v.d),esc(new Date(v.at).toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})));}),'Nothing recorded yet.')+'<p class="mute" style="margin-top:10px">Each device keeps its own list. If one looks wrong, change my password from the log in window with Forgot Password.</p>');
    if(t==='data')return out+'<p class="st-p">When someone asks for a copy of their data, or for it to be deleted. UK data law gives me one month to answer.</p><div class="cols even">'+box('Requests',list(DESK.get('asks',[]).slice().reverse().map(function(a){var d=at(a.d),e=new Date(d.getFullYear(),d.getMonth()+1,d.getDate()),n=Math.ceil((e-new Date())/DAY);return li(esc(a.t),esc(a.k+', asked '+H().date(d,true)+'. ')+(a.done?'Answered '+esc(H().date(a.done,true)):n<0?'<span class="bad">Answer is late</span>':'Answer by '+esc(H().date(e,true))),a.done?b('Remove','askGone',idof(a),'no'):b('Answered','askOk',idof(a),'go'));}),'No requests.'))+
      box('Write one down',form('ask',fld('Who','t',{req:true})+'<div class="two">'+fld('What they want','k',{opts:['A copy of their data','Delete their data','Correct their data']})+fld('Day they asked','d',{type:'date',v:iso(),req:true})+'</div>','Add it').replace('compose',''))+'</div>';
    if(t==='age')return out+box('18 and over','<p>Accounts, the forum, private messages, uploads and volunteering are for people aged 18 and over. Anyone younger can still read the guide and email me.</p><p style="margin-top:8px">Before I can chat to someone, Messages asks me to mark them as 18 or over. I have marked '+plural(Object.keys(DESK.get('ages',{})).length,'person','people')+' on this device.</p><div class="acts gap"><a class="ab" href="'+H().SITE+'/policies" target="_blank" rel="noopener">Read the policies</a></div>');
    return out+'<div class="cols even">'+box('My lists','<p>Jobs, costs, facts, drafts and settings are kept in this browser, on this device. Copy them to keep them safe, or to move them to my phone or iPad.</p><div class="acts gap">'+b('Copy my lists','deskCopy','','go')+'</div>'+form('restore',fld('Paste a copy here to load it','x',{area:true,max:2000000}),'Load it'))+
      box('Backups I have made',list(DESK.get('backups',[]).slice().reverse().slice(0,12).map(function(x){return li(esc(x.t),esc(H().date(x.at,true)));}),'None written down.')+form('backup',fld('What I backed up','t',{req:true,ph:'For example, the Wix site copy'}),'Write it down')+'<p class="mute" style="margin-top:10px">Members, chats, volunteers and traders live in Wix. Wix keeps its own site history in the dashboard.</p>')+'</div>';
  };
  SAVE.helper=function(v){add('helpers',{t:v.t,r:v.r},'Added');};DO.helpGone=function(e){if(H().sure(e))put('helpers',gone('helpers',e.dataset.i),'Removed');};
  SAVE.ask=function(v){add('asks',{t:v.t,k:v.k,d:v.d},'Written down');};DO.askOk=function(e){put('asks',edit('asks',e.dataset.i,function(a){a.done=new Date().toISOString();}),'Marked as answered');};DO.askGone=function(e){if(H().sure(e))put('asks',gone('asks',e.dataset.i),'Removed');};
  SAVE.backup=function(v){add('backups',{t:v.t,at:new Date().toISOString()},'Written down');};
  DO.deskCopy=function(){copy(JSON.stringify(D),'Copied. Paste it somewhere safe');};
  SAVE.restore=function(v){var o;try{o=JSON.parse(v.x);}catch(e){}if(!o||typeof o!=='object'||Array.isArray(o)||o.v!==1)return H().toast('That is not a copy of my lists');
    if(!ui.restore){ui.restore=v.x;H().toast('This replaces the lists on this device. Press Load it again to go ahead');return false;}ui.restore='';var was=D;D=Object.assign(first(),o);save().then(function(){H().toast('Loaded');redraw();H().refresh();},function(e){D=was;H().toast(e.message);});};

  /* ---------- settings ---------- */
  var TELL=[['held','A forum post is held'],['report','Something is reported'],['vol','Someone asks to volunteer'],['contact','Someone uses the contact form'],['email','An email does not send'],['job','A job is nearly due']];
  DRAW.settings=function(){
    var R=DESK.get('replies',[]),e=ui.reply||{},q=DESK.get('quiet',{});
    return '<div class="cols">'+box('Saved replies','<p class="mute">Ready made answers for Messages. [first name] becomes the person\'s own first name.</p>'+list(R.map(function(r){return li(esc(r.t),esc(r.b),b('Change','repEdit',idof(r))+b('Remove','repGone',idof(r),'no'));}),'No saved replies.'))+
      '<div class="stack"><div class="box" id="repBox"><h3 class="h3">'+(e.id?'Change it':'Add a saved reply')+'</h3>'+form('reply',fld('Name','t',{v:e.t,max:60,req:true})+fld('Words','b',{v:e.b,area:true,max:900}),'Save it').replace('compose','')+'</div>'+
      box('Tell me when','<p class="mute">These show at the top of Good to know on Today.</p>'+TELL.map(function(k){var r=DESK.get('rules',[]).filter(function(x){return x.k===k[0];})[0];return '<label class="ck sw"><input type="checkbox" data-tell="'+k[0]+'"'+(r&&r.on?' checked':'')+'><span>'+k[1]+'</span></label>';}).join('')+'<div class="acts gap"><button type="button" data-go="automations">Change the times</button></div>')+
      box('Quiet hours','<p class="mute">Today stops checking the site by itself between these times.</p>'+form('quiet','<div class="two">'+fld('From','a',{type:'time',v:q.a||'22:00'})+fld('Until','z',{type:'time',v:q.z||'07:00'})+'</div><label class="ck" style="margin-bottom:14px"><input type="checkbox" name="on"'+(q.on?' checked':'')+'><span>Use quiet hours</span></label>','Save it').replace('compose',''))+
      box('My lists and devices','<p>My lists are kept on this device only.</p><div class="acts gap">'+b('Copy or load my lists','toBackup')+'</div>')+'</div></div>';
  };
  SAVE.reply=function(v){var e=ui.reply;ui.reply=null;if(!v.b)return H().toast('Write the words first');if(e&&e.id)put('replies',edit('replies',e.id,function(r){r.t=v.t;r.b=v.b;}),'Saved');else add('replies',{t:v.t,b:v.b},'Saved');};
  DO.repEdit=function(e){ui.reply=DESK.get('replies',[]).filter(function(r){return r.id===e.dataset.i;})[0];redraw();$('repBox').querySelector('input').focus();};
  DO.repGone=function(e){if(H().sure(e))put('replies',gone('replies',e.dataset.i),'Removed');};
  SAVE.quiet=function(v){put('quiet',{a:v.a,z:v.z,on:!!v.on},'Saved');};
  DO.toBackup=function(){ui.aTab='backup';H().pick('access',true);};
  function quiet(){var q=DESK.get('quiet',{});if(!q.on||!q.a||!q.z)return false;var n=new Date(),t=('0'+n.getHours()).slice(-2)+':'+('0'+n.getMinutes()).slice(-2);return q.a<q.z?t>=q.a&&t<q.z:t>=q.a||t<q.z;}

  /* ---------- running it all ---------- */
  function draw(k){
    var el=$('x-'+k);if(!el||!DRAW[k])return;
    if(!loaded){el.innerHTML='<p class="loading">Loading</p>';return;}
    var h=DRAW[k]();if(DESK.failed)h='<div class="oops" role="alert" style="margin-bottom:16px">My own lists did not load, so nothing here can be saved just now. Refresh the page to try again.</div>'+h;
    el.innerHTML=h;
  }
  // redraws the open section, but never while something is half written in it
  function busy(){var t=H().tab(),el=$('x-'+t),a=document.activeElement;if(!el)return false;return [].some.call(el.querySelectorAll('form'),function(f){return f.dataset.dirty==='1';})||(el.contains(a)&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName));}
  function redraw(){draw(H().tab());}
  function need(k){
    if(k!=='pages'&&k!=='forum'&&!data().board&&/reports|automations|log|access/.test(k))H().board().then(soft,function(){});
    if(k==='money'&&!data().adverts)H().call('adverts').then(function(r){data().adverts=r;soft();},function(e){data().adverts={error:e};soft();});
    if(/reports|goals/.test(k)&&!data().command)H().call('command').then(function(c){data().command=c;soft();},function(e){H().oops($('x-reports'),e);});
    if(!data().shows)H().loadNextShows();
  }
  function soft(){if(!busy())redraw();}
  window.HQMORE={keys:KEYS,
    open:function(k){if(!DRAW[k])return;start().then(function(){need(k);});draw(k);},
    // hq.js calls this each time it has new answers from the site
    today:function(){if(!loaded){start();return;}var J=DESK.get('jobs',[]).filter(function(j){return j.st!=='done'&&days(j.due)<=0;}).length;H().setDot('jobs',J);H().setDot('health',DESK.get('problems',[]).filter(function(p){return !p.fixed;}).length);
      H().setDot('access',DESK.get('asks',[]).filter(function(a){return !a.done;}).length);if(KEYS.indexOf(H().tab())>-1)soft();},
    // the first lines of Good to know on Today
    notes:function(){if(!loaded)return [];var l=runRules().slice(0,5).map(function(t){return ['<button type="button" class="link" data-go="'+t[2]+'">'+esc(t[1])+'</button>','From my automations'];});
      DESK.get('events',[]).forEach(function(e){var n=days(e.d);if(n<=0&&n>-8)l.unshift(['<button type="button" class="link" data-go="calendar">'+esc(e.t)+'</button>',n===0?'Set for today'+(e.time?' at '+e.time:''):'Was set for '+H().date(at(e.d))]);});
      $('alertN').textContent=l.length?H().num(l.length):'';return l;},
    quiet:quiet,replies:function(){return DESK.get('replies',[]);},
    reset:function(){try{localStorage.removeItem(DEMO_KEY);}catch(e){}D=example();redraw();}
  };
  document.addEventListener('click',function(e){
    var t=e.target.closest('[data-x]');if(t&&!t.disabled&&DO[t.dataset.x]){DO[t.dataset.x](t);return;}
    t=e.target.closest('[data-seg]');if(t){ui[t.dataset.seg]=t.dataset.v;redraw();var a=document.querySelector('[data-seg="'+t.dataset.seg+'"][aria-pressed=true]');if(a)a.focus({preventScroll:true});return;}
    t=e.target.closest('[data-set]');if(t){ui[t.dataset.set]=t.dataset.v;ui.fEdit='';redraw();var el=$('x-'+H().tab());el=el&&el.querySelector('.split>:last-child');if(el&&innerWidth<=900)el.scrollIntoView({block:'start'});}
  });
  document.addEventListener('input',function(e){var f=e.target.closest('form[data-f]');if(f)f.dataset.dirty='1';});
  document.addEventListener('change',function(e){
    var t=e.target,d=t.dataset;
    if(d.pick){ui[d.pick]=t.value;redraw();}
    else if(d.move)move(d.i,t.value);
    else if(d.step)put('jobs',edit('jobs',d.i,function(j){j.steps=j.steps.map(function(s,i){return i===+d.step?{t:s.t,d:t.checked}:s;});}));
    else if(d.cal){ui.calOff=ui.calOff||{};ui.calOff[d.cal]=!t.checked;redraw();}
    else if(d.slot)setDay(on('dShow',SHOWS()[0]),function(x){x.slots.forEach(function(o){if(o.id===d.i)o.st=t.value;else if(t.value==='now'&&o.st==='now')o.st='done';});},'Saved');
    else if(d.rule)put('rules',edit('rules',d.i,function(r){r.on=t.checked;}),t.checked?'Switched on':'Switched off');
    else if(d.tell){var R=DESK.get('rules',[]),has=R.some(function(r){return r.k===d.tell;});put('rules',has?R.map(function(r){return r.k===d.tell?Object.assign({},r,{on:t.checked}):r;}):R.concat([{id:uid(),k:d.tell,n:d.tell==='email'?1:12,on:true}]),t.checked?'I will be told on Today':'Switched off');}
    else if(d.sw){var s=Object.assign({},DESK.get('switches',{}));s[d.sw]=t.checked;put('switches',s,'Saved here as a draft');}
    else if(d.can){var c=Object.assign({},DESK.get('can',{})),r=on('aRole','moderator');c[r]=Object.assign({},c[r]);c[r][d.can]=+t.value;put('can',c,'Saved');}
  });
  document.addEventListener('submit',function(e){
    var f=e.target.closest('form[data-f]');if(!f||!SAVE[f.dataset.f])return;e.preventDefault();var v={};
    [].forEach.call(f.elements,function(i){if(i.name)v[i.name]=i.type==='checkbox'?i.checked:String(i.value).trim();});
    f.dataset.dirty='';if(SAVE[f.dataset.f](v,f)===false)f.dataset.dirty='1';
  });
  // the day and number under the finger on the visits chart
  document.addEventListener('pointermove',function(e){
    var s=e.target.closest&&e.target.closest('.chart svg'),c=ui.chart;if(!s||!c){var o=document.querySelector('.chart .tip:not([hidden])');if(o){o.hidden=true;o.parentNode.querySelector('.hov').setAttribute('hidden','');}return;}
    var q=s.getBoundingClientRect(),x=(e.clientX-q.left)/q.width*c.W,i=0;c.rows.forEach(function(r,n){if(Math.abs(c.X(n)-x)<Math.abs(c.X(i)-x))i=n;});
    var g=s.querySelector('.hov'),t=s.parentNode.querySelector('.tip'),px=c.X(i)/c.W*q.width;g.removeAttribute('hidden');g.querySelector('line').setAttribute('x1',c.X(i));g.querySelector('line').setAttribute('x2',c.X(i));g.querySelector('circle').setAttribute('cx',c.X(i));g.querySelector('circle').setAttribute('cy',c.Y(c.rows[i].value));
    t.hidden=false;t.textContent=H().date(c.rows[i].date)+': '+plural(c.rows[i].value,'visit');t.style.left=Math.max(0,Math.min(q.width-t.offsetWidth,px-t.offsetWidth/2))+'px';
  });
})();

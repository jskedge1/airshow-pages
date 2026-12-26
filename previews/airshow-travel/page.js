{
const {esc,still,ic,mark,V,jet,fab,led,flap,clock,tick,bars}=window.KIT;
const $=i=>document.getElementById(i),R=window.ROUTES,T=window.TRAVEL,B=window.BUS7;
document.documentElement.style.setProperty('--fab',fab());
document.querySelectorAll('[data-i]').forEach(e=>e.outerHTML=ic(e.dataset.i));
document.querySelectorAll('[data-k]').forEach(e=>e.outerHTML=e.dataset.k==='mark'?mark:clock());
document.querySelectorAll('[data-v]').forEach(e=>e.outerHTML=V[e.dataset.v]());

const M={train:['Train','Stations and times'],bus:['Bus','Local routes'],coach:['Coach','National Express and day trips'],pr:['Park and Ride','Park once, ride to the gate'],car:['Driving','Roads, car parks and fuel'],foot:['Walk or cycle','The last mile'],help:['Taxis and access','Drop offs and step free'],air:['Flying in','The nearest airports']};
/* what sits on each sign */
const PL={train:ic('train'),bus:ic('bus'),coach:ic('coach'),pr:'P+R',car:ic('car'),foot:ic('foot'),help:'TAXI',air:ic('air')};
const LEG={train:'train',walk:'foot',bus:'bus',shuttle:'bus',coach:'coach',car:'car',taxi:'help',stop:'help'};
const ways=t=>{const o={};for(const k in M){const l=[...(t.m[k]||[]),...(k==='car'?t.m.fuel||[]:[])];if(l.length)o[k]=l}return o};
const by=k=>T.find(t=>t.k===k);

/* name tags and road signs inside the wording */
const OP={};for(const k in R.OP)if(!['Tube','Walk'].includes(k))OP[k]=R.OP[k][0];
Object.assign(OP,{'Stagecoach':'#1D4F91','Arriva':'#007F7D','Diamond':'#004B93','First Cymru':'#4B2E83','Central Connect':'#00843D','Blackpool Transport':'#1A1A1A','Brighton and Hove':'#C8102E','Grant Palmer':'#0B3D91','National Express':'#13293C'});
const lum=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
const on=h=>1.05/(lum(h)+.05)>=4.5?'#fff':'#08131D';
const tag=(n,c)=>`<span class="op" style="--o:${c};--t:${on(c)}">${esc(n)}</span>`;
const names=Object.keys(OP).sort((a,b)=>b.length-a.length);
const road=t=>esc(t).replace(/(?<![\w&#])(M\d{1,3}|A\d{1,4}(?:\(M\))?|B\d{3,4})(?![\w)])/g,r=>`<span class="rd ${r[0]==='M'||r.includes('(')?'m':r[0]==='A'?'a':'b'}">${r}</span>`);
const lead=t=>{const n=names.find(n=>String(t).startsWith(n)&&!/[a-z]/i.test(String(t)[n.length]||''));return n?tag(n,OP[n])+' '+road(String(t).slice(n.length).replace(/^[,.]\s*/,'')):road(t)};
const isT=s=>/^\d\d:\d\d$/.test(s);
const rows=r=>r.map(x=>`<li><span class="tm${isT(x[0])?'':' w'}">${esc(x[0])}</span><div><b>${road(x[1])}</b><span>${lead(x[2]||'')}</span></div></li>`).join('');
const date=s=>{const p=s.split('-');return new Date(+p[0],p[1]-1,+p[2]).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})};
const ring=(k,i)=>`<span class="ring ${k}">${ic(i||k)}</span>`;
const tabs=(W,sel,id)=>W.map(k=>`<button type="button" role="tab" class="${k}"${id?` id="mt-${k}" aria-controls="pan"`:''} aria-selected="${k===sel}" tabindex="${k===sel?0:-1}" data-m="${k}">${ring(k)}${M[k][0]}</button>`).join('');

let cur='duxford',mode='train',opt=0;
/* ---------- brand page */
led($('k-led'),[['DUXFORD AIR SHOWS',19],['Calling at Cambridge, then the free shuttle from stand 5',13]]);
let kt='bus';const kTabs=()=>$('k-tabs').innerHTML=tabs(['train','bus','coach','pr'],kt);kTabs();$('k-tabs').onclick=e=>{const b=e.target.closest('[data-m]');if(b){kt=b.dataset.m;kTabs();$('k-tabs').querySelector('[aria-selected=true]').focus()}};
let bt;$('k-bell').onclick=()=>{const s=$('k-stop');s.textContent='Stopping!';s.style.background='#FFC23A';clearTimeout(bt);bt=setTimeout(()=>{s.textContent='Show stop';s.style.background=''},2200)};
$('fleet').innerHTML=['train','bus','coach','pr','air','car','help','foot'].map(k=>`<li${k==='train'?' class="big"':''}><span class="h">${M[k][0]}</span>${V[k]()}</li>`).join('');
/* on a sign or a tile the cars go pale, so they don’t vanish into their own colour */
const veh=k=>k==='car'?V.car('#F3F6F8',0,'#FFC23A'):k==='help'?V.car('#F3F6F8',1,'#32B4AF'):V[k]();

/* ---------- the scene */
const at=(v,x,y,w)=>v.replace('<svg ',`<svg x="${x}" y="${y}" width="${w}" `).replace(/viewBox="0 0 (\d+) (\d+)"/,(m,a,b)=>`${m} height="${w*b/a}"`);
const smoke=(x,y,c)=>`<path d="M${x} ${y}h-330" stroke="${c}" stroke-width="9" stroke-linecap="round" opacity=".9"/>`;
$('scene').innerHTML=`<svg class="scene" viewBox="0 0 1600 380" preserveAspectRatio="xMidYMax slice" role="img" aria-label="A train, buses, cars and jets all heading for an airfield at sunrise"><circle cx="1130" cy="196" r="74" fill="#FFE6AE"/><g class="mv" style="--d:26s;--w:-9s;--at:560px">${smoke(180,46,'#D74949')+smoke(130,76,'#fff')+smoke(80,106,'#4FA3F0')}${jet(204,46,1.500,0)+jet(154,76,1.500,0)+jet(104,106,1.500,0)}</g>
<path d="M0 232C180 170 330 206 520 214S860 150 1080 206s360 10 520-18v190H0z" fill="#24617B"/><path d="M0 258c220-44 420-10 640-14s420-30 960 6v130H0z" fill="#1B4A62"/>
<g><path d="M1180 262v-46c0-26 34-46 74-46s74 20 74 46v46z" fill="#13293C"/><path d="M1200 262v-36h108v36z" fill="#F2B45C"/><path d="M1218 226v36m18-36v36m18-36v36m18-36v36m18-36v36" stroke="#13293C" stroke-width="3"/><path d="M1370 262v-74h34v74z" fill="#E9F0F4"/><path d="M1358 160h58l8 28h-74z" fill="#17364F"/><path d="M1362 166h50l4 16h-58z" fill="#8FDCD8"/><path d="M1387 160v-26" stroke="#E9F0F4" stroke-width="4"/><path d="M1387 134h30l-8 8 8 8h-30z" fill="#D74949"/><path d="M1452 262v-66" stroke="#E9F0F4" stroke-width="4"/><path d="M1452 198l44 8v10l-44 8z" fill="#fff"/><path d="M1462 200v22M1480 203v16" stroke="#D74949" stroke-width="8"/><path d="M1040 262l22-34 22 34zM1096 262l22-34 22 34z" fill="#FBF6E9"/><path d="M1062 228v34l-8 0zM1118 228v34l-8 0z" fill="#BF3636"/></g>
<g><path d="M90 262V204h340v58z" fill="#17364F" opacity=".55"/><path d="M70 196h380l-20 18H90z" fill="#0E2131"/><path d="M120 214v48m92-48v48m92-48v48m92-48v48" stroke="#0E2131" stroke-width="7"/><rect x="196" y="220" width="130" height="26" rx="6" fill="#fff"/><rect x="196" y="238" width="130" height="8" fill="#BF3636"/><text x="261" y="235" text-anchor="middle" font-family="Barlow,Arial" font-weight="700" font-size="15" fill="#13293C">This way</text></g>
<path d="M0 262h1600v34H0z" fill="#0E2131"/><path d="M0 264h1600" stroke="#9FB0BC" stroke-width="4"/><path d="M0 276h1600" stroke="#3B566B" stroke-width="7" stroke-dasharray="16 14"/>
<g class="mv" style="--d:15s;--w:-6s;--at:430px">${at(V.train(),0,179,650)}</g>
<path d="M0 294h1600v86H0z" fill="#2B3237"/><path d="M0 296h1600" stroke="#fff" stroke-width="3" opacity=".6"/><path d="M0 339h1600" stroke="#fff" stroke-width="4" stroke-dasharray="44 34" opacity=".8"/>
<g class="mv b" style="--d:19s;--w:-3s;--at:240px"><g transform="translate(300 0) scale(-1 1)">${at(V.coach(),0,252,196)}</g></g><g class="mv b" style="--d:13s;--w:-8s;--at:1120px"><g transform="translate(140 0) scale(-1 1)">${at(V.help(),0,276,112)}</g></g>
<g class="mv" style="--d:21s;--w:-12s;--at:900px">${at(V.bus(),0,261,178)}</g><g class="mv" style="--d:14s;--w:-2s;--at:660px">${at(V.car(),0,306,128)}</g><g class="mv" style="--d:25s;--w:-20s;--at:1230px">${at(V.pr(),0,279,210)}</g></svg>`;
$('pause').onclick=()=>{const p=$('stage').classList.toggle('paused');$('pause').setAttribute('aria-pressed',p);$('pause').textContent=p?'Start the scene':'Pause the scene'};if(still())$('pause').hidden=true;
new IntersectionObserver(e=>{const s=$('scene').firstChild;s.style.visibility=e[0].isIntersecting?'':'hidden'}).observe($('stage'));

/* ---------- planner */
$('to').innerHTML=T.map(t=>`<option value="${t.k}">${esc(t.n)}</option>`).join('');$('to').value='duxford';
$('quick').innerHTML=[['London','London Kings Cross'],['Birmingham','Birmingham New Street'],['Manchester','Manchester Piccadilly'],['Cardiff','Cardiff Central'],['Glasgow','Glasgow Central']].map(q=>`<button type="button" data-q="${q[1]}">${q[0]}</button>`).join('');
const ALL={};window.UKAG_STA_ALL.split(';').forEach(r=>{const f=r.split('|');if(f.length===4)ALL[f[0]]=[R.STA[f[0]]?R.STA[f[0]][0]:f[1],+f[2],+f[3]]});for(const c in R.STA)ALL[c]=ALL[c]||R.STA[c];
$('sts').innerHTML=Object.values(R.STA).map(s=>s[0]).sort().map(n=>`<option value="${esc(n)}">`).join('');
const norm=s=>s.toLowerCase().replace(/&/g,' and ').replace(/['’.]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const find=q=>{const w=norm(q);if(w.length<3)return null;let b=null;for(const c in ALL){const n=norm(ALL[c][0]);const s=n===w?0:n.startsWith(w)?1:n.includes(w)?2:9;if(s<9){const v=s*1000+(R.STA[c]?0:300)+n.length;if(!b||v<b[0])b=[v,c]}}return b&&b[1]};
let plans=[],pi=0,pk='',pc='';
const drawPlan=()=>{const t=by(pk),p=plans[pi],byT=$('by').value||'10:00',near=R.SHOWS[pk].arr.find(a=>a.c===pc);
  if(near||!p){$('result').innerHTML=near?`<h2 class="t2">You’re nearly there</h2><p class="lead">${esc(ALL[pc][0])} is a station for ${esc(t.n)}. ${esc(near.t)}</p><div class="row" style="margin-top:18px"><a class="btn main" href="#show-travel" data-show="${pk}">All ways to this show</a></div>`:`<h2 class="t2">I can’t draw that one</h2><p class="lead">I haven’t got a train route from there. Try the nearest bigger station, or look at every way in for ${esc(t.n)}.</p><div class="row" style="margin-top:18px"><a class="btn main" href="#show-travel" data-show="${pk}">All ways to this show</a></div>`;led($('h-led'),[[t.n.toUpperCase(),17],[near?'You’re nearly there':'Pick a bigger station',13]]);return}
  const own=p.start===pc,tot=p.total-(own?p.acc:0),legs=p.rail.legs,ch=Math.max(0,legs.filter(l=>!R.isLink(l.li)).length-1),d=R.showDay(t.when);
  const last={walk:'foot',bus:'bus',shuttle:'bus',taxi:'help'}[p.arr.how],mins=byT.split(':').reduce((h,m)=>h*60+ +m,0)-tot,early=mins<300;
  const a=legs.find(l=>!R.isLink(l.li)),z=[...legs].reverse().find(l=>!R.isLink(l.li)),go=early?'Day before':R.minus(byT,tot),mid=legs.slice(1).map(l=>R.STA[l.from][0]);
  if(!$('fl1'))$('result').innerHTML=`<h2 class="t2" id="rh"></h2><div class="slip"><div class="trim"></div><div class="a"><div class="big"><div>Set off by about<div id="fl1"></div></div><div>Takes about<div id="fl2"></div></div><div>Train changes<div id="fl3"></div></div></div><ol class="ln" id="rl"></ol></div><div class="z" id="rz"></div></div>`;
  $('rh').textContent=`${ALL[pc][0]} to ${t.n}`;flap($('fl1'),go);flap($('fl2'),R.hm(tot).replace(' hours','h').replace(' hour','h').replace(' min','m'));flap($('fl3'),String(ch||'None'));
  $('rl').innerHTML=`${own?'':`<li class="help">${ic('pin')}<b>Get to ${esc(R.STA[p.start][0])}</b><p>Your nearest main station on the map, about ${Math.max(1,Math.round(p.startMi))} miles away.</p></li>`}${legs.map(l=>{const L=R.LINES[l.li],lk=R.isLink(l.li);return `<li class="${lk?'foot':'train'}">${ic(lk&&L[0]==='Walk'?'foot':'train')}<b>${esc(R.STA[l.from][0])} to ${esc(R.STA[l.to][0])}</b><p>${lk?esc(L[0]==='Tube'?'Tube across London,':'Short walk,'):tag(L[0],R.OP[L[0]][0])} about ${R.hm(l.mins)}</p></li>`}).join('')}<li class="${last}">${ic(last)}<b>${esc(R.STA[p.arr.c][0])} to the show</b><p>${esc(p.arr.t)}</p></li>`;
  $('rz').innerHTML=`<div class="h">${plans.length>1?'Your options':'Your route'}</div><div class="alts">${plans.map((q,i)=>`<button type="button" data-pi="${i}" aria-pressed="${i===pi}"><span>Via ${esc(R.STA[q.arr.c][0])}${q.start!==p.start?' from '+esc(R.STA[q.start][0]):''}</span><span>${R.hm(q.total-(q.start===pc?q.acc:0))}</span></button>`).join('')}</div>${early?`<div class="note"><b>Stay the night before</b>There isn’t time to get there by ${esc(byT)} on the day, so I would travel the day before.</div>`:''}<div class="row">${a&&z?`<a class="btn main" target="_blank" rel="noopener" href="${esc(R.nrArrive(a.from,z.to,d.iso,byT))}">See exact trains</a>`:''}<a class="btn line" href="#show-travel" data-show="${pk}">All ways in</a></div><p class="small">Typical times to help you plan, arriving by ${esc(byT)}.${d.typ?' National Rail only opens about 12 weeks ahead, so the link shows the same weekday sooner.':' Check National Rail for exact trains.'}</p>${bars(pc+pk+byT)}<p class="small" style="margin-top:-6px">Planning slip, not a ticket</p>`;
  led($('h-led'),[[t.n.toUpperCase(),17],[early?'Travel the day before':'Set off by '+go,15],[`From ${ALL[pc][0]}${mid.length?', change at '+mid.join(' and '):', direct'}. Takes about ${R.hm(tot)}`,13]])};
const plan=()=>{const c=find($('from').value);$('er').hidden=!!c;if(!c){$('er').textContent='I can’t find that station. Try the nearest town, for example Leeds.';return false}
  pc=c;pk=$('to').value;pi=0;const s=ALL[c];plans=R.plan(s[1],s[2],pk).plans.filter(p=>p.rail.legs.length);const own=plans.filter(p=>p.start===c);if(own.length)plans=own;drawPlan();setCur(pk);return true};
$('plan').onsubmit=e=>{e.preventDefault();if(plan())go('result')};
$('quick').onclick=e=>{const b=e.target.closest('[data-q]');if(b){$('from').value=b.dataset.q;plan()}};
$('result').onclick=e=>{const b=e.target.closest('[data-pi]');if(b){pi=+b.dataset.pi;drawPlan();$('rz').querySelector('[aria-pressed=true]').focus()}};

/* ---------- the map: a line round the coast and a line across the airfields */
const SEA=[['ayr',130,70,'r'],['blackpool',130,180,'r'],['southport',130,280,'r'],['wales',130,420,'r'],['eastbourne',900,560,'t'],['clacton',1270,300,'t']],AIR=[['cosford',470,170,'t'],['midlands',620,170,'b'],['riat',740,380,'r'],['shuttleworth',850,170,'t'],['gransden',965,170,'b'],['duxford',1080,170,'t'],['headcorn',1150,410,'l']];
const P1='M130 70V490Q130 560 200 560H1200Q1270 560 1270 490V300',P2='M470 170H670Q740 170 740 240V380V240Q740 170 810 170H1080Q1150 170 1150 240V410';
const stop=(s,c)=>{const t=by(s[0]),[x,y,p]=[s[1],s[2],s[3]];const tx=p==='r'?x+34:p==='l'?x-34:x,ty=p==='t'?y-58:p==='b'?y+50:y-3,an=p==='r'?'start':p==='l'?'end':'middle',n=t.n.replace('Royal International Air Tattoo','RIAT').replace(' Air & Car Show','');return `<a href="#show-travel" data-show="${s[0]}" aria-label="${esc(t.n)}, ${esc(t.p)}"><rect x="${p==='r'?x-24:p==='l'?x-250:x-90}" y="${p==='t'?y-84:y-24}" width="${p==='r'||p==='l'?274:180}" height="${p==='r'||p==='l'?50:108}" fill="transparent"/><circle cx="${x}" cy="${y}" r="16" stroke="${c}"/><text x="${tx}" y="${ty}" text-anchor="${an}">${esc(n)}</text><text class="sm" x="${tx}" y="${ty+21}" text-anchor="${an}">${esc(t.p.split(', ').pop())}</text></a>`};
$('net').innerHTML=`<svg viewBox="0 0 1400 630" role="group" aria-label="Map of the 13 shows on two lines">${[[P1,'#32B4AF'],[P2,'#D74949']].map(l=>`<path d="${l[0]}" fill="none" stroke="${l[1]}" stroke-width="22" stroke-linejoin="round"/><path d="${l[0]}" fill="none" stroke="#fff" stroke-width="3" opacity=".55"/>`).join('')}${[...SEA,...AIR].map(s=>stop(s,'#13293C')).join('')}<text class="nm" x="270" y="524" style="fill:#8FDCD8">Seafront line</text><text class="nm" x="600" y="74" style="fill:#FF9C92">Airfield line</text><path d="M1262 96C1240 108 1214 112 1186 110" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".5"/>${jet(1294,76,2.200,-24)}</svg>`;
$('nl').innerHTML=[['Seafront line',SEA,'#32B4AF','foot'],['Airfield line',AIR,'#D74949','train']].map(l=>`<div style="--k:${l[2]}"><h3 class="t3">${l[0]}</h3>${l[1].map(s=>`<a href="#show-travel" data-show="${s[0]}">${esc(by(s[0]).n)}<small>${esc(by(s[0]).p)}</small></a>`).join('')}</div>`).join('');

const lwBoard=(t,sel)=>{const l=t.x&&t.x.lw;const mk=id=>{for(const k in t.m)if(t.m[k].some(w=>w.id===id))return k==='fuel'?'car':k;return 'bus'};
  return `<div class="hd"><b>Last way home</b>${sel?`<label class="sr" for="lws">Show</label><select id="lws">${T.filter(x=>x.x&&x.x.lw).map(x=>`<option value="${x.k}"${x===t?' selected':''}>${esc(x.n)}</option>`).join('')}</select>`:''}<span data-now></span></div><ol>${(l||[]).map(r=>{const k=mk(r.id);return `<li><span class="tm">${r.t}</span><span class="ring s ${k}">${ic(k)}</span><div><b>${esc(r.n)}</b><span>${esc(r.d)}</span>${r.also.length?`<details><summary style="cursor:pointer;font-weight:600;color:#fff;font-size:15px;padding:4px 0">Other last services</summary>${r.also.map(a=>`<span class="also">${esc(a)}</span>`).join('')}</details>`:''}</div><button type="button" data-way="${r.id}" data-show="${t.k}">See this way</button></li>`}).join('')}</ol><p class="nt">Times checked ${date(t.chk)}. Winter timetable, so check again before the show.</p>`};

/* ---------- a show's travel page */
const VS_=()=>$('v-show-travel');
const optBody=(t,k,w)=>{const tt=(w.t||[]).filter(z=>z.r.length),both=w.r&&w.r.length&&tt.length;
  return `<p class="lead">${road(w.x||'')}</p>
  ${w.w?`<div class="note"><b>Good to know first</b>${road(w.w)}</div>`:''}
  ${w.m&&w.m.length?`<div class="fx">${w.m.map(f=>`<div>${esc(f[0])}<b>${road(f[1])}</b></div>`).join('')}</div>`:''}
  ${w.b&&w.b.length?`<div><div class="h" style="margin-bottom:10px">Which bus?</div><div class="nums">${w.b.map(n=>{const c=/^#/.test(n[2])?n[2]:'#13293C';return `<a class="num" style="--o:${c};--t:${on(c)}" ${n[0]==='7'&&t.k==='clacton'?'href="#bus-route"':`href="${esc(n[1])}" target="_blank" rel="noopener"`}>${esc(n[0])}</a>`}).join('')}</div></div>`:''}
  ${both?'<div class="prs">':''}${w.r&&w.r.length?`<ol class="ln">${w.r.map(r=>{const c=LEG[r[0]]||'help';return `<li class="${c}">${ic(r[0]==='stop'?'pin':c)}<b>${road(r[1])}</b><p>${road(r[2])}</p></li>`}).join('')}</ol>`:''}
  ${tt.length?`<div class="tt">${tt.length>1?`<div class="opts" role="group" aria-label="Which times">${tt.map((z,i)=>`<button type="button" data-tt="${i}" aria-pressed="${!i}">${esc(z.t)}</button>`).join('')}</div>`:''}${tt.map((z,i)=>`<div class="board nv" data-tp="${i}"${i?' hidden':''}><div class="hd"><b>${esc(z.t)}</b><span data-now></span></div><ol>${rows(z.r)}</ol>${z.n?`<p class="nt">${esc(z.n)}</p>`:''}</div>`).join('')}</div>`:''}${both?'</div>':''}
  ${['d','v'].map(f=>w[f]&&w[f].length?`<ul class="dt">${w[f].map(r=>`<li><b>${road(r[0])}</b><span>${road(r[1])}</span></li>`).join('')}</ul>`:'').join('')}
  ${w.h?`<div class="home2"><b>${ic('home')}Going home</b><p>${road(w.h)}</p></div>`:''}
  ${w.a?`<p>${road(w.a)}</p>`:''}
  ${w.p?`<div><a class="btn line" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(w.p)}">Open in Google Maps</a></div>`:''}`};
const drawWay=()=>{const t=by(cur),W=ways(t);if(!W[mode]){mode=Object.keys(W)[0];opt=0}const l=W[mode];opt=Math.min(opt,l.length-1);const w=l[opt];
  $('mt').innerHTML=tabs(Object.keys(W),mode,1);$('pan').className='pan '+mode;$('pan').setAttribute('aria-labelledby','mt-'+mode);
  $('pan').innerHTML=`<div class="sg ${mode}"><span class="pl" aria-hidden="true">${PL[mode]}</span><div><h3>${road(w.n)}</h3><p>${road(w.s||M[mode][1])}</p></div>${veh(mode)}</div><div class="pb${l.length<2?' one':''}">${l.length>1?`<div class="ol" role="group" aria-label="${M[mode][0]} options">${l.map((q,i)=>`<button type="button" data-o="${i}" aria-pressed="${i===opt}">${esc(q.n)}<small>${esc(q.s)}</small></button>`).join('')}</div>`:''}<div class="bd">${optBody(t,mode,w)}</div></div>`;tick()};
const drawShow=()=>{const t=by(cur),x=t.x||{},kp=x.kp||[];
  VS_().innerHTML=`<section class="sh nv"><div class="g"><div><h1><span class="t2">Getting to</span><span id="sl" style="display:block;margin:12px 0 18px"></span></h1><p class="lead">${road(t.i)}</p></div><div class="rt2">${clock()}<label class="cs">Change show<select id="cs">${T.map(q=>`<option value="${q.k}"${q===t?' selected':''}>${esc(q.n)}</option>`).join('')}</select></label></div></div>${kp.length?`<div class="kp">${kp.map(k=>`<div>${esc(k[0])}<b>${road(k[1])}</b></div>`).join('')}</div>`:''}</section><div class="trim"></div>
  <div class="jump" role="navigation" aria-label="On this page">${[['ways','Ways in'],x.cp&&['park','Parking'],x.ar&&['arr','When you arrive'],x.lw&&['last','Last way home'],x.fa&&['fare','Prices'],x.qa&&['ask','Questions']].filter(Boolean).map(b=>`<button type="button" data-go="${b[0]}">${b[1]}</button>`).join('')}</div>
  <section class="sec" id="ways">${x.st?`<div class="note" style="margin-bottom:34px"><b>Before you plan</b>${road(x.st)}</div>`:''}<h2 class="t2">How do you want to travel?</h2><div class="mt" id="mt" role="tablist" aria-label="Ways to travel"></div><div class="pan" id="pan" role="tabpanel"></div></section>
  ${x.cp?`<section class="sec pg" id="park"><div class="psg"><i aria-hidden="true">P</i><div><h2 class="t2">${esc(x.cp.h)}</h2><p class="lead">${road(x.cp.i)}</p></div></div><table class="tab"><thead class="sr"><tr><th>Car park</th><th>${esc((x.cp.c||[])[0]||'Details')}</th></tr></thead><tbody>${x.cp.r.map(r=>`<tr><td>${road(r[0])}</td><td>${road(r[1])}</td></tr>`).join('')}</tbody></table>${x.cp.b?`<div class="cards">${x.cp.b.map(c=>`<div><div class="h">${esc(c[0])}</div><p>${road(c[1])}</p><dl>${c[2].map(d=>`<div><dt>${esc(d[0])}</dt><dd>${esc(d[1])}</dd></div>`).join('')}</dl><p>${road(c[3]||'')}</p></div>`).join('')}</div>`:''}</section>`:''}
  ${x.ar?`<section class="sec" id="arr"><h2 class="t2">When you arrive</h2><p class="lead">${road(x.ar.i)}</p><ol class="ln" style="margin-top:28px">${x.ar.s.map((s,i)=>{const e=i===x.ar.s.length-1;return `<li class="${e?'help':'car'}">${ic(e?'pin':'car')}<b>${esc(s[0])}</b><p>${road(s[1])}</p></li>`}).join('')}</ol></section>`:''}
  ${x.lw?`<section class="sec pg" id="last"><div class="sp"><div><h2 class="t2">Getting home</h2><p class="lead">These are the last services I’ve found for each way in. Take a screenshot before you leave home.</p></div><div class="board lw nv">${lwBoard(t)}</div></div></section>`:''}
  ${x.fa?`<section class="sec" id="fare"><h2 class="t2" style="margin-bottom:22px">Prices</h2>${x.fa.g.map(g=>`<div class="h">${esc(g[0])}${g[1]?` <span class="small">${esc(g[1])}</span>`:''}</div><div class="tks">${g[2].map(r=>`<div class="tk"><span>${esc(r[0])}</span><b${r[1].length>7?' class="w"':''}>${esc(r[1])}</b></div>`).join('')}</div>`).join('')}${x.fa.n?`<p class="small">${esc(x.fa.n)}</p>`:''}</section>`:''}
  ${x.qa?`<section class="sec pg" id="ask"><h2 class="t2" style="margin-bottom:22px">Questions people ask me</h2>${x.qa.map(q=>`<details class="q"><summary><span class="ring">${ic('ask')}</span>${esc(q[0])}</summary><p>${road(q[1])}</p></details>`).join('')}</section>`:''}`;
  led($('sl'),[[t.n.toUpperCase(),19],[kp.length?kp.map(k=>k[0]+' '+k[1]).join('.  '):t.p+'.  Travel details still to come',13]]);drawWay()};
VS_().addEventListener('click',e=>{const q=s=>e.target.closest(s);let b;
  if(b=q('[data-m]')){mode=b.dataset.m;opt=0;drawWay();$('mt-'+mode).focus({preventScroll:true})}
  else if(b=q('[data-o]')){opt=+b.dataset.o;const x=VS_().querySelector('.ol').scrollLeft;drawWay();VS_().querySelector('.ol').scrollLeft=x;VS_().querySelector(`[data-o="${opt}"]`).focus({preventScroll:true})}
  else if(b=q('[data-tt]')){const g=b.closest('.tt');g.querySelectorAll('[data-tt]').forEach(x=>x.setAttribute('aria-pressed',x===b));g.querySelectorAll('[data-tp]').forEach(x=>x.hidden=x.dataset.tp!==b.dataset.tt)}});
VS_().addEventListener('change',e=>{if(e.target.id==='cs'){setCur(e.target.value);scrollTo(0,0);$('cs').focus()}});
VS_().addEventListener('keydown',e=>{const b=e.target.closest('[data-m]');const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(b&&d){e.preventDefault();const k=Object.keys(ways(by(cur)));mode=k[(k.indexOf(b.dataset.m)+d+k.length)%k.length];opt=0;drawWay();$('mt-'+mode).focus()}});

const setCur=k=>{cur=k;opt=0;const t=by(k),W=ways(t);if(!W[mode])mode=Object.keys(W)[0];
  $('modeshow').textContent=`Every way in for ${t.n}. Pick one to see the steps and the times.`;
  $('modes').innerHTML=Object.keys(W).map(m=>`<button type="button" class="${m}" data-mode="${m}"><b>${M[m][0]}</b><span>${W[m].length===1?esc(W[m][0].n):W[m].length+' options'}</span>${veh(m)}</button>`).join('');
  drawShow();const lt=t.x&&t.x.lw?t:by('eastbourne');$('lwh').innerHTML=lwBoard(lt,1);tick()};
$('modes').onclick=e=>{const b=e.target.closest('[data-mode]');if(b){mode=b.dataset.mode;opt=0;drawWay();location.hash='show-travel';setTimeout(()=>go('ways'),60)}};
$('lwh').onchange=e=>{if(e.target.id==='lws'){$('lwh').innerHTML=lwBoard(by(e.target.value),1);tick();$('lws').focus()}};

/* ---------- bus 7: pick a bus, then ride along */
let bd=0,dr=0,tr=0,at_=0,playing=null,bell=false;const BV=$('v-bus-route');
const trip=()=>B.days[bd].d[dr].t[tr],sn=i=>B.stops[i].replace(/\s*\((Stop|Stand)[^)]*\)/,''),short=i=>sn(i).split(', ').pop();
/* where to get off: the pier avenue stop, or the end of the line on the way back */
const offAt=()=>{const q=trip();if(dr)return q.length-1;const i=q.findIndex(s=>s[2]===7);return i<0?q.length-1:i};
const stopPlay=()=>{clearInterval(playing);playing=null};
const ride=()=>{const q=trip(),off=offAt(),e=q[at_],f=at_/(q.length-1),nxt=q.slice(at_+1,at_+6);
  const town=i=>sn(i).includes(', ')?sn(i).split(', ')[0]:'';$('nxs').textContent=short(e[1]);$('nxw').textContent=town(e[1]);$('nxl').textContent=at_===off?'This is your stop':at_===0?'Starting from':'Next stop';$('nxt').textContent=e[0];$('nxc').textContent=at_===off?(dr?'You’re back in Walton.':B.walk):`${off-at_} ${off-at_===1?'stop':'stops'} until yours`;
  $('coming').innerHTML=nxt.length?nxt.map((s,i)=>`<li class="${at_+1+i===off?'off':''}"><span>${esc(short(s[1]))}${town(s[1])?`<small>${esc(town(s[1]))}</small>`:''}</span><time>${s[0]}</time></li>`).join(''):`<li class="off">End of the line<time>${e[0]}</time></li>`;
  const on_=bell||at_===off-1||at_===off;$('stpg').classList.toggle('on',on_);$('lbus').style.left=`calc(${(f*100).toFixed(1)}% - ${(f*170).toFixed(0)}px)`;$('pl').innerHTML=playing?'Pause':ic('play')+'Ride along';if(at_>=q.length-1&&playing){stopPlay();$('pl').innerHTML=ic('play')+'Ride again'}};
const drawBus=()=>{const D=B.days[bd].d[dr],q=trip(),e=q[q.length-1],off=q[offAt()];at_=0;bell=false;stopPlay();
  BV.style.cssText=`--o:${B.col};--t:#fff`;
  BV.innerHTML=`<section class="rtv" style="background-image:${fab('#00843D','#006B32','#7AC143','#fff').replace(/"/g,'&quot;')};background-size:120px"><div style="padding:clamp(24px,4vw,56px) var(--gut) 0"><div class="bx"><span class="plate" aria-hidden="true">${B.num}</span><div><h1 class="sr">Bus 7, Walton to Clacton</h1><div id="bl"></div></div><div class="meta">${tag(B.op,B.col)}<span>For the Clacton Air Show, Thursdays and Fridays</span></div></div></div></section>
  <div class="lane" aria-hidden="true"><b style="left:16px">${esc(short(q[0][1]))}</b><b style="right:16px">${esc(short(e[1]))}</b><span id="lbus" style="position:absolute;bottom:26px;left:0;transition:left 1s cubic-bezier(.4,0,.3,1)">${V.bus().replace('class="v v-bus"','class="v v-bus" style="position:static"')}</span></div>
  <section class="sec"><div class="sp"><div><h2 class="t2">Pick your bus</h2><p>The closest stop to the show is Clacton Pier Avenue (Stand B), about 10 minutes from West Greensward.</p><div class="opts" role="group" aria-label="Day" style="margin-top:22px;padding:0">${B.days.map((d,i)=>`<button type="button" data-bd="${i}" aria-pressed="${i===bd}">${d.l}</button>`).join('')}<span style="width:14px"></span>${B.days[bd].d.map((d,i)=>`<button type="button" data-dr="${i}" aria-pressed="${i===dr}">${esc(d.l)}</button>`).join('')}</div><div class="dps" role="group" aria-label="Departures">${D.t.map((s,i)=>`<button type="button" data-tr="${i}" aria-pressed="${i===tr}">${s[0][0]}<small>Gets in ${s[s.length-1][0]}</small></button>`).join('')}</div><p class="small" style="margin-top:14px">Checked 30 October 2026. Summer 2027 times usually come out in the spring, so please check with ${esc(B.op)} before you travel.</p></div>
  <div><div class="scr"><div class="th"><b>${B.num}</b><span>${dr?'Walton':'Clacton'}</span><time id="nxt"></time></div><div class="mn"><div class="nx"><span class="h" id="nxl"></span><strong id="nxs" aria-live="polite"></strong><span id="nxw" style="font-weight:600"></span><p id="nxc" style="margin-top:14px"></p><span class="stpg" id="stpg" aria-hidden="true">${ic('bell')}Stopping</span></div><div class="cu"><div class="h" style="margin-bottom:14px">Coming up</div><ol class="stp" id="coming"></ol></div></div></div><div class="ctl"><button type="button" id="pl"></button><button type="button" data-st="-1">${ic('back')}Back</button><button type="button" data-st="1">${ic('next')}Next</button><button type="button" data-st="off">My stop</button><button type="button" class="bell" id="bell">${ic('bell')}Ring the bell</button></div></div></div></section>
  <section class="sec pg" style="--n:var(--grey)"><div class="slip" style="margin-top:0"><div class="trim" style="background-image:${fab('#00843D','#006B32','#7AC143','#fff').replace(/"/g,'&quot;')}"></div><div class="a"><h2 class="t2">Your ${q[0][0]} bus</h2><ol class="ln" style="margin-top:22px"><li class="bus">${ic('bus')}<b>${esc(B.stops[q[0][1]])}</b><p>Leaves at ${q[0][0]}. ${q.length} stops in all.</p></li><li class="${dr?'bus':'foot'}">${ic(dr?'bus':'foot')}<b>${esc(B.stops[off[1]])}</b><p>Gets in at ${off[0]}. ${dr?'':esc(B.walk)}</p></li><li class="help">${ic(dr?'home':'pin')}<b>${dr?'Back in Walton':'West Greensward, for the show'}</b></li></ol></div><div class="z"><div class="h">Before you travel</div><p>${esc(B.tip)}</p><a class="btn main" href="#show-travel" data-show="clacton">All ways to Clacton</a>${bars('bus7'+q[0][0])}<p class="small" style="margin-top:-6px">Planning slip, not a ticket</p></div></div>
  <details class="q" style="margin-top:22px"><summary><span class="ring">${ic('clock')}</span>Every stop on the ${q[0][0]}</summary><div style="padding:0 24px 22px"><ol class="allst" style="margin-top:0">${q.map(s=>`<li><time>${s[0]}</time><span>${s[2]?`<b>${esc(B.stops[s[1]])}</b>`:esc(B.stops[s[1]])}</span></li>`).join('')}</ol></div></details>
  <details class="q"><summary><span class="ring">${ic('car')}</span>The roads it takes</summary><div style="padding:0 24px 22px"><ul class="dt">${B.legs.map(l=>`<li><b>${l[0].map(road).join(' ')} ${esc(l[1])}</b><span>${esc(l[2])}</span></li>`).join('')}</ul></div></details></section>`;
  led($('bl'),[[dr?'WALTON':'CLACTON',19],[dr?'via Holland-on-Sea and Frinton':'via Frinton, Kirby Cross and Holland-on-Sea',13]]);ride()};
BV.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,q=trip();let s;
  if(b.id==='bell'){bell=true;ride();return}
  if(b.id==='pl'){if(playing){stopPlay();ride()}else{if(at_>=q.length-1){at_=0;bell=false}playing=setInterval(()=>{at_++;ride()},1500);ride()}return}
  if(d.st){stopPlay();at_=d.st==='off'?offAt():Math.max(0,Math.min(q.length-1,at_+ +d.st));ride();return}
  if(d.bd){bd=+d.bd;tr=0;s='bd'}else if(d.dr){dr=+d.dr;tr=0;s='dr'}else if(d.tr){tr=+d.tr;s='tr'}else return;
  const y=BV.querySelector('.dps').scrollTop;drawBus();BV.querySelector('.dps').scrollTop=y;const f=BV.querySelector(`[data-${s}="${d[s]}"]`);if(f)f.focus({preventScroll:true})};

/* ---------- moving about */
const go=id=>{const e=$(id);if(e)e.scrollIntoView({behavior:still()?'auto':'smooth'})};
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]'),s=e.target.closest('[data-show]');
  if(b){const id=b.dataset.go;if(b.tagName==='A'){if(location.hash!==b.hash)location.hash=b.hash;setTimeout(()=>go(id),60);e.preventDefault()}else go(id)}
  if(s){const w=s.dataset.way;setCur(s.dataset.show);if(w){const W=ways(by(cur));for(const k in W){const i=W[k].findIndex(q=>q.id===w);if(i>=0){mode=k;opt=i}}drawWay();if(location.hash!=='#show-travel')location.hash='show-travel';setTimeout(()=>go('ways'),60)}}});
const VS=['brand','travel-home','show-travel','bus-route'];
const route=()=>{let h=location.hash.slice(1);if(!VS.includes(h))h=VS[0];VS.forEach(v=>$('v-'+v).hidden=v!==h);if(h!=='bus-route'&&playing){stopPlay();ride()}document.querySelectorAll('.pbar a').forEach(a=>a.hash==='#'+h?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));document.querySelectorAll('.tb [data-n]').forEach(a=>a.dataset.n===h?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));scrollTo(0,0)};
plan();drawBus();tick();addEventListener('hashchange',route);route();
}

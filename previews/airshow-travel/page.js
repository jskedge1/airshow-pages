{
const $=i=>document.getElementById(i),R=window.ROUTES,T=window.TRAVEL,B=window.BUS7;
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
/* icons: square ends, one line weight */
const I={train:'<path d="M5 3h14v14H5zM5 11h14M8.500 14h.1m6.900 0h.1M8 17l-2.500 4M16 17l2.500 4"/>',bus:'<path d="M3.500 4h17v14h-17zM3.500 12h17M12 4v8M6.500 15H8m8 0h1.500M6.500 18v3m11-3v3"/>',coach:'<path d="M2 5h17l3 7v6H2zM2 12h20M7.500 5v7M13 5v7"/><circle cx="7" cy="18" r="2.300"/><circle cx="17" cy="18" r="2.300"/>',pr:'<path d="M7 21V3.500h6.500a4.750 4.750 0 0 1 0 9.500H7"/>',car:'<path d="M2.500 12 5.500 5.500h13l3 6.500v6h-19zM2.500 12h19M5.500 15H8m8 0h2.500M5.500 18v2.500m13-2.500v2.500"/>',foot:'<circle cx="13" cy="3.800" r="1.900"/><path d="m8.500 21.500 3-7.500 3.500 3.500v4M11.500 14l.500-6 3.500 3h3.500M12 8 8.500 9.500 7.500 13"/>',help:'<path d="M3 11.500 5 6h14l2 5.500V18H3zM9 6V3h6v3M3 11.500h18M6 15h2m8 0h2M6 18v2.500m12-2.500v2.500"/>',air:'<path d="M12 1.500 14 7v3.500l7.500 5V18L14 16v3l2.500 2v1.500L12 21.300 7.500 22.500V21l2.500-2v-3l-7.500 2v-2.500l7.500-5V7z"/>',pin:'<path d="M12 22c5-6 7.500-9 7.500-12.500a7.500 7.500 0 0 0-15 0C4.500 13 7 16 12 22z"/><circle cx="12" cy="9.500" r="2.700"/>',home:'<path d="m3 11.500 9-8 9 8M5.500 10v10.500h13V10M10 20.500V14h4v6.500"/>'};
const ic=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
document.querySelectorAll('[data-i]').forEach(e=>e.outerHTML=ic(e.dataset.i));
const MARK='<rect width="64" height="64" fill="#BF3636"/><path d="M14 50h12C40 50 45 34 64 9" fill="none" stroke="#fff" stroke-width="8"/><path d="M27 60C45 58 52 44 64 27" fill="none" stroke="#32B4AF" stroke-width="5"/><circle cx="14" cy="50" r="7.500" fill="#BF3636" stroke="#fff" stroke-width="5"/>';
document.querySelectorAll('[data-mark]').forEach(e=>{e.setAttribute('viewBox','0 0 64 64');e.setAttribute('aria-hidden','true');e.innerHTML=MARK});
/* the ways to travel. Fuel sits inside Driving. */
const M={train:['Train','Stations, times and the walk'],bus:['Bus','Local buses and route numbers'],coach:['Coach','National Express and day trips'],pr:['Park and Ride','Park once, ride to the gate'],car:['Driving','Roads, car parks and fuel'],foot:['Walk or cycle','The last mile and bike racks'],help:['Taxis and access','Taxis, drop offs and step free'],air:['Flying in','The nearest airports']};
const LEG={train:'train',walk:'foot',bus:'bus',shuttle:'bus',coach:'coach',car:'car',taxi:'help',stop:'help'};
const ways=t=>{const o={};for(const k in M){const l=[...(t.m[k]||[]),...(k==='car'?t.m.fuel||[]:[])];if(l.length)o[k]=l}return o};
const by=k=>T.find(t=>t.k===k);

/* name tags and road signs inside the wording */
const OP={};for(const k in R.OP)if(!['Tube','Walk'].includes(k))OP[k]=R.OP[k][0];
Object.assign(OP,{'Stagecoach':'#1D4F91','Arriva':'#007F7D','Diamond':'#004B93','First Cymru':'#4B2E83','Central Connect':'#00843D','Blackpool Transport':'#1A1A1A','Brighton and Hove':'#C8102E','Grant Palmer':'#0B3D91','National Express':'#13293C'});
const lum=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
const on=h=>1.05/(lum(h)+.05)>=4.5?'#fff':'#0E2131';
const tag=(n,c)=>`<span class="op" style="--o:${c};--t:${on(c)}">${esc(n)}</span>`;
const names=Object.keys(OP).sort((a,b)=>b.length-a.length);
const lead=t=>{const n=names.find(n=>String(t).startsWith(n)&&!/[a-z]/i.test(String(t)[n.length]||''));return n?tag(n,OP[n])+' '+road(String(t).slice(n.length).replace(/^[,.]\s*/,'')):road(t)};
const road=t=>esc(t).replace(/(?<![\w&#])(M\d{1,3}|A\d{1,4}(?:\(M\))?|B\d{3,4})(?![\w)])/g,r=>`<span class="rd ${r[0]==='M'||r.includes('(')?'m':r[0]==='A'?'a':'b'}">${r}</span>`);
const isT=s=>/^\d\d:\d\d$/.test(s);
const rows=r=>r.map(x=>`<li><span class="tm${isT(x[0])?'':' w'}">${esc(x[0])}</span><div><b>${road(x[1])}</b><span>${lead(x[2]||'')}</span></div></li>`).join('');
const date=s=>{const p=s.split('-');return new Date(+p[0],p[1]-1,+p[2]).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).replace(',','')};

let cur='duxford',mode='train',opt=0;
/* ---------- brand page */
$('key').innerHTML=Object.keys(M).map(k=>`<div class="${k}">${ic(k)}<span><b>${M[k][0]}</b>${M[k][1]}</span></div>`).join('');

/* ---------- travel home */
$('to').innerHTML=T.map(t=>`<option value="${t.k}">${esc(t.n)}</option>`).join('');$('to').value='duxford';
const ALL={};window.UKAG_STA_ALL.split(';').forEach(r=>{const f=r.split('|');if(f.length===4)ALL[f[0]]=[R.STA[f[0]]?R.STA[f[0]][0]:f[1],+f[2],+f[3]]});for(const c in R.STA)ALL[c]=ALL[c]||R.STA[c];
$('sts').innerHTML=Object.values(R.STA).map(s=>s[0]).sort().map(n=>`<option value="${esc(n)}">`).join('');
const norm=s=>s.toLowerCase().replace(/&/g,' and ').replace(/['’.]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const find=q=>{const w=norm(q);if(w.length<3)return null;let b=null;for(const c in ALL){const n=norm(ALL[c][0]);const s=n===w?0:n.startsWith(w)?1:n.includes(w)?2:9;if(s<9){const v=s*1000+(R.STA[c]?0:300)+n.length;if(!b||v<b[0])b=[v,c]}}return b&&b[1]};
let plans=[],pi=0,pk='',pc='';
const drawPlan=()=>{const t=by(pk),p=plans[pi],byT=$('by').value||'10:00';
  const near=R.SHOWS[pk].arr.find(a=>a.c===pc);
  if(near||!p){$('result').innerHTML=near?`<h2 class="t2">You’re nearly there</h2><p class="lead">${esc(ALL[pc][0])} is a station for ${esc(t.n)}. ${esc(near.t)}</p><div class="row" style="margin-top:18px"><a class="btn main" href="#show-travel" data-show="${pk}">All ways to this show</a></div>`:`<h2 class="t2">I can’t draw that one</h2><p class="lead">I haven’t got a train route from there. Try the nearest bigger station, or look at every way in for ${esc(t.n)}.</p><div class="row" style="margin-top:18px"><a class="btn main" href="#show-travel" data-show="${pk}">All ways to this show</a></div>`;return}
  const own=p.start===pc,tot=p.total-(own?p.acc:0),legs=p.rail.legs,ch=Math.max(0,legs.filter(l=>!R.isLink(l.li)).length-1),d=R.showDay(t.when);
  const last={walk:'foot',bus:'bus',shuttle:'bus',taxi:'help'}[p.arr.how];
  const mins=byT.split(':').reduce((h,m)=>h*60+ +m,0)-tot,early=mins<300,a=legs.find(l=>!R.isLink(l.li)),z=[...legs].reverse().find(l=>!R.isLink(l.li));
  $('result').innerHTML=`<h2 class="t2">${esc(ALL[pc][0])} to ${esc(t.n)}</h2><div class="res"><div><div class="big"><div>Set off by about<b>${early?'Day before':R.minus(byT,tot)}</b></div><div>Takes about<b>${R.hm(tot).replace(' hours','h').replace(' hour','h').replace(' min','m')}</b></div><div>Train changes<b>${ch||'None'}</b></div></div>
  <ol class="ln">${own?'':`<li class="help">${ic('pin')}<b>Get to ${esc(R.STA[p.start][0])}</b><p>Your nearest main station on the map, about ${Math.max(1,Math.round(p.startMi))} miles away.</p></li>`}${legs.map(l=>{const L=R.LINES[l.li],lk=R.isLink(l.li);return `<li class="${lk?'foot':'train'}">${ic(lk&&L[0]==='Walk'?'foot':'train')}<b>${esc(R.STA[l.from][0])} to ${esc(R.STA[l.to][0])}</b><p>${lk?esc(L[0]==='Tube'?'Tube across London':'Short walk'):tag(L[0],R.OP[L[0]][0])} about ${R.hm(l.mins)}</p></li>`}).join('')}<li class="${last}">${ic(last)}<b>${esc(R.STA[p.arr.c][0])} to the show</b><p>${esc(p.arr.t)}</p></li></ol></div>
  <div><div class="h" style="margin-bottom:10px">${plans.length>1?'Your options':'Your route'}</div><div class="alts">${plans.map((q,i)=>`<button type="button" data-pi="${i}" aria-pressed="${i===pi}"><span>Via ${esc(R.STA[q.arr.c][0])}${q.start!==p.start?' from '+esc(R.STA[q.start][0]):''}</span><span>${R.hm(q.total-(q.start===pc?q.acc:0))}</span></button>`).join('')}</div>
  ${early?`<div class="note" style="margin:16px 0 0"><b>Stay the night before</b>There isn’t time to get there by ${esc(byT)} on the day, so I would travel the day before.</div>`:''}<p class="small" style="margin:16px 0">Typical times to help you plan, arriving by ${esc(byT)}. For the exact trains and tickets, use National Rail.${d.typ?' Their planner only opens about 12 weeks ahead, so the link shows the same weekday sooner.':''}</p><div class="row">${a&&z?`<a class="btn main" target="_blank" rel="noopener" href="${esc(R.nrArrive(a.from,z.to,d.iso,byT))}">See exact trains</a>`:''}<a class="btn line" href="#show-travel" data-show="${pk}">All ways to this show</a></div></div></div>`};
const plan=()=>{const c=find($('from').value);$('er').hidden=!!c;if(!c){$('er').textContent='I can’t find that station. Try the nearest town, for example Leeds.';return false}
  pc=c;pk=$('to').value;pi=0;const s=ALL[c];plans=R.plan(s[1],s[2],pk).plans.filter(p=>p.rail.legs.length);
  const own=plans.filter(p=>p.start===c);if(own.length)plans=own;drawPlan();setCur(pk);return true};
$('plan').onsubmit=e=>{e.preventDefault();if(plan())go('result')};
$('result').onclick=e=>{const b=e.target.closest('[data-pi]');if(b){pi=+b.dataset.pi;drawPlan()}};
$('shows').innerHTML=T.map(t=>`<a href="#show-travel" data-show="${t.k}"><span><b>${esc(t.n)}</b><small>${esc(t.p)}</small></span><span><small>${esc((t.f[0]||[])[0]||'')}</small><br>${esc((t.f[0]||[])[1]||'')}</span><span class="ms">${Object.keys(ways(t)).slice(0,6).map(k=>`<span class="sq s ${k}" title="${M[k][0]}">${ic(k)}</span>`).join('')}</span><span class="go">See ways in</span></a>`).join('');
const lwBoard=(t,sel)=>{const l=t.x&&t.x.lw;const mk=id=>{for(const k in t.m)if(t.m[k].some(w=>w.id===id))return k==='fuel'?'car':k;return 'bus'};
  return `<div class="hd"><b>Last way home</b>${sel?`<label class="sr" for="lws">Show</label><select id="lws">${T.filter(x=>x.x&&x.x.lw).map(x=>`<option value="${x.k}"${x===t?' selected':''}>${esc(x.n)}</option>`).join('')}</select>`:''}</div><ol>${(l||[]).map(r=>{const k=mk(r.id);return `<li><span class="tm">${r.t}</span><span class="sq s ${k}">${ic(k)}</span><div><b>${esc(r.n)}</b><span>${esc(r.d)}</span>${r.also.length?`<details><summary style="cursor:pointer;font-weight:600;color:#fff;font-size:15px;padding:4px 0">Other last services</summary>${r.also.map(a=>`<span class="also">${esc(a)}</span>`).join('')}</details>`:''}</div><button type="button" data-way="${r.id}" data-show="${t.k}">See this way</button></li>`}).join('')}</ol><p class="nt">Times checked ${date(t.chk).replace(/^\w+ /,'')}. Winter timetable, so check again before the show.</p>`};

/* ---------- a show's travel page */
const V=()=>$('v-show-travel');
const optBody=(t,k,w)=>{const tt=(w.t||[]).filter(z=>z.r.length);
  return `<div><h3 class="t3">${esc(w.n)}</h3><p>${road(w.x||'')}</p></div>
  ${w.w?`<div class="note" style="margin:0"><b>Good to know first</b>${road(w.w)}</div>`:''}
  ${w.m&&w.m.length?`<div class="fx">${w.m.map(f=>`<div>${esc(f[0])}<b>${road(f[1])}</b></div>`).join('')}</div>`:''}
  ${w.b&&w.b.length?`<div><div class="h" style="margin-bottom:10px">Which bus?</div><div class="nums">${w.b.map(n=>`<a class="num" style="--o:${/^#/.test(n[2])?n[2]:'#13293C'};--t:${on(/^#/.test(n[2])?n[2]:'#13293C')}" ${n[0]==='7'&&t.k==='clacton'?'href="#bus-route"':`href="${esc(n[1])}" target="_blank" rel="noopener"`}>${esc(n[0])}</a>`).join('')}</div></div>`:''}
  ${w.r&&w.r.length&&tt.length?'<div class="prs">':''}${w.r&&w.r.length?`<ol class="ln">${w.r.map(r=>{const c=LEG[r[0]]||'help';return `<li class="${c}">${ic(r[0]==='stop'?'pin':c)}<b>${road(r[1])}</b><p>${road(r[2])}</p></li>`}).join('')}</ol>`:''}
  ${tt.length?`<div class="tt">${tt.length>1?`<div class="opts" role="group" aria-label="Which times">${tt.map((z,i)=>`<button type="button" data-tt="${i}" aria-pressed="${!i}">${esc(z.t)}</button>`).join('')}</div>`:''}${tt.map((z,i)=>`<div class="board nv" data-tp="${i}"${i?' hidden':''}><div class="hd"><b>${esc(z.t)}</b></div><ol>${rows(z.r)}</ol>${z.n?`<p class="nt">${esc(z.n)}</p>`:''}</div>`).join('')}</div>`:''}${w.r&&w.r.length&&tt.length?'</div>':''}
  ${[['d'],['v']].map(([f])=>w[f]&&w[f].length?`<ul class="dt">${w[f].map(r=>`<li><b>${road(r[0])}</b><span>${road(r[1])}</span></li>`).join('')}</ul>`:'').join('')}
  ${w.h?`<div class="home2"><b>${ic('home')}Going home</b><p>${road(w.h)}</p></div>`:''}
  ${w.a?`<p>${road(w.a)}</p>`:''}
  ${w.p?`<div><a class="btn line" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(w.p)}">Open in Google Maps</a></div>`:''}`};
const drawWay=()=>{const t=by(cur),W=ways(t);if(!W[mode]){mode=Object.keys(W)[0];opt=0}const l=W[mode];opt=Math.min(opt,l.length-1);
  $('mt').innerHTML=Object.keys(W).map(k=>`<button type="button" role="tab" class="${k}" id="mt-${k}" aria-controls="pan" aria-selected="${k===mode}" tabindex="${k===mode?0:-1}" data-m="${k}">${ic(k)}${M[k][0]}</button>`).join('');
  $('pan').className='pan '+mode+(l.length<2?' one':'');$('pan').setAttribute('aria-labelledby','mt-'+mode);
  $('pan').innerHTML=(l.length>1?`<div class="ol" role="group" aria-label="${M[mode][0]} options">${l.map((w,i)=>`<button type="button" data-o="${i}" aria-pressed="${i===opt}">${esc(w.n)}<small>${esc(w.s)}</small></button>`).join('')}</div>`:'')+`<div class="bd">${optBody(t,mode,l[opt])}</div>`};
const drawShow=()=>{const t=by(cur),x=t.x||{};
  V().innerHTML=`<section class="sh nv"><div class="g"><div><h1 class="t1">Getting to ${esc(t.n.replace(/^The /,'the '))}</h1><p class="lead">${road(t.i)}</p></div><label class="pickshow">Change show<select id="cs">${T.map(q=>`<option value="${q.k}"${q===t?' selected':''}>${esc(q.n)}</option>`).join('')}</select></label></div>${x.kp?`<div class="kp">${x.kp.map(k=>`<div>${esc(k[0])}<b>${road(k[1])}</b></div>`).join('')}</div>`:''}</section>
  <div class="jump" role="navigation" aria-label="On this page">${[['ways','Ways in'],x.cp&&['park','Parking'],x.ar&&['arr','When you arrive'],x.lw&&['last','Last way home'],x.fa&&['fare','Prices'],x.qa&&['ask','Questions']].filter(Boolean).map(b=>`<button type="button" data-go="${b[0]}">${b[1]}</button>`).join('')}</div>
  <section class="sec" id="ways">${x.st?`<div class="note"><b>Before you plan</b>${road(x.st)}</div>`:''}<h2 class="t2">How do you want to travel?</h2><div class="mt" id="mt" role="tablist" aria-label="Ways to travel"></div><div class="pan" id="pan" role="tabpanel"></div></section>
  ${x.cp?`<section class="sec pg" id="park"><h2 class="t2">${esc(x.cp.h)}</h2><p class="lead">${road(x.cp.i)}</p><table class="tab"><thead class="sr"><tr><th>Car park</th><th>${esc((x.cp.c||[])[0]||'Details')}</th></tr></thead><tbody>${x.cp.r.map(r=>`<tr><td>${road(r[0])}</td><td>${road(r[1])}</td></tr>`).join('')}</tbody></table>${x.cp.b?`<div class="cards">${x.cp.b.map(c=>`<div><div class="h">${esc(c[0])}</div><p>${road(c[1])}</p><dl>${c[2].map(d=>`<div><dt>${esc(d[0])}</dt><dd>${esc(d[1])}</dd></div>`).join('')}</dl><p>${road(c[3]||'')}</p></div>`).join('')}</div>`:''}</section>`:''}
  ${x.ar?`<section class="sec" id="arr"><h2 class="t2">When you arrive</h2><p class="lead">${road(x.ar.i)}</p><ol class="ln" style="margin-top:26px">${x.ar.s.map((s,i)=>`<li class="${i===x.ar.s.length-1?'help':'car'}">${ic(i===x.ar.s.length-1?'pin':'car')}<b>${esc(s[0])}</b><p>${road(s[1])}</p></li>`).join('')}</ol></section>`:''}
  ${x.lw?`<section class="sec pg" id="last"><div class="sp"><div><h2 class="t2">Getting home</h2><p class="lead">These are the last services I’ve found for each way in. Take a screenshot before you leave home.</p></div><div class="board lw nv">${lwBoard(t)}</div></div></section>`:''}
  ${x.fa?`<section class="sec" id="fare"><h2 class="t2">Prices</h2><div class="cards" style="margin-top:22px">${x.fa.g.map(g=>`<div><div class="h">${esc(g[0])}${g[1]?` <span class="small">${esc(g[1])}</span>`:''}</div><dl>${g[2].map(r=>`<div><dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd></div>`).join('')}</dl></div>`).join('')}</div>${x.fa.n?`<p class="small" style="margin-top:14px">${esc(x.fa.n)}</p>`:''}</section>`:''}
  ${x.qa?`<section class="sec pg" id="ask"><h2 class="t2" style="margin-bottom:22px">Questions people ask me</h2>${x.qa.map(q=>`<details class="q"><summary>${esc(q[0])}</summary><p>${road(q[1])}</p></details>`).join('')}</section>`:''}`;
  drawWay()};
V().addEventListener('click',e=>{const q=s=>e.target.closest(s);let b;
  if(b=q('[data-m]')){mode=b.dataset.m;opt=0;drawWay();$('mt-'+mode).focus()}
  else if(b=q('[data-o]')){opt=+b.dataset.o;drawWay();V().querySelector(`[data-o="${opt}"]`).focus()}
  else if(b=q('[data-tt]')){const g=b.closest('.tt');g.querySelectorAll('[data-tt]').forEach(x=>x.setAttribute('aria-pressed',x===b));g.querySelectorAll('[data-tp]').forEach(x=>x.hidden=x.dataset.tp!==b.dataset.tt)}});
V().addEventListener('change',e=>{if(e.target.id==='cs'){setCur(e.target.value);scrollTo(0,0);$('cs').focus()}});
V().addEventListener('keydown',e=>{const b=e.target.closest('[data-m]');const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(b&&d){e.preventDefault();const k=Object.keys(ways(by(cur)));mode=k[(k.indexOf(b.dataset.m)+d+k.length)%k.length];opt=0;drawWay();$('mt-'+mode).focus()}});

const setCur=k=>{cur=k;opt=0;const t=by(k),W=ways(t);if(!W[mode])mode=Object.keys(W)[0];
  $('modeshow').textContent=`Every way in for ${t.n}. Pick one to see the steps and the times.`;
  $('modes').innerHTML=Object.keys(W).map(m=>`<button type="button" class="${m}" data-mode="${m}">${ic(m)}<span style="margin:0"><b>${M[m][0]}</b><span>${W[m].length===1?esc(W[m][0].n):W[m].length+' options'}</span></span></button>`).join('');
  drawShow();const lt=t.x&&t.x.lw?t:by('eastbourne');$('lwh').innerHTML=lwBoard(lt,1)};
$('modes').onclick=e=>{const b=e.target.closest('[data-mode]');if(b){mode=b.dataset.mode;opt=0;drawWay();location.hash='show-travel';setTimeout(()=>go('ways'),60)}};
$('lwh').onchange=e=>{if(e.target.id==='lws'){$('lwh').innerHTML=lwBoard(by(e.target.value),1);$('lws').focus()}};

/* ---------- one bus route */
let bd=0,dr=0,tr=0,full=false;
const drawBus=()=>{const D=B.days[bd].d[dr],q=D.t[Math.min(tr,D.t.length-1)],e=q[q.length-1];
  $('v-bus-route').style.cssText=`--o:${B.col};--t:#fff`;
  $('v-bus-route').innerHTML=`<section class="rt nv"><div class="g"><span class="plate" aria-label="Bus 7">${B.num}</span><h1 class="t1">Walton to Clacton</h1></div><div class="meta">${tag(B.op,B.col)}<span>For the Clacton Air Show</span></div></section><section class="kp nv" style="margin:0">${B.facts.map(f=>`<div>${esc(f[0])}<b>${esc(f[1])}</b></div>`).join('')}</section>
  <section class="sec"><div class="sp"><div><h2 class="t2">Pick your bus</h2><p>The closest stop to the show is Clacton Pier Avenue (Stand B), about 10 minutes from West Greensward.</p><div class="tt" style="margin-top:20px"><div class="opts" role="group" aria-label="Day">${B.days.map((d,i)=>`<button type="button" data-bd="${i}" aria-pressed="${i===bd}">${d.l}</button>`).join('')}</div><div class="opts" role="group" aria-label="Direction">${B.days[bd].d.map((d,i)=>`<button type="button" data-dr="${i}" aria-pressed="${i===dr}">${esc(d.l)}</button>`).join('')}</div></div><div class="dps" role="group" aria-label="Departures">${D.t.map((s,i)=>`<button type="button" data-tr="${i}" aria-pressed="${s===q}">${s[0][0]}</button>`).join('')}</div><p class="small" style="margin-top:14px">Checked 30 October 2026. Summer 2027 times usually come out in the spring, so please check with ${esc(B.op)} before you travel.</p></div>
  <div><h2 class="t2">Your ${q[0][0]}</h2><p>Gets to ${esc(B.stops[e[1]])} at ${e[0]}, with ${q.length} stops.</p><ol class="stp">${q.map((s,i)=>s[2]||!i||i===q.length-1||full?`<li class="${s[2]||!i||i===q.length-1?'':'mi'}"><time>${s[0]}</time>${s[2]||!i||i===q.length-1?`<b>${esc(B.stops[s[1]])}</b>`:`<span>${esc(B.stops[s[1]])}</span>`}</li>`:'').join('')}</ol><button type="button" class="btn line" data-full style="margin-top:18px">${full?'Show main stops only':'Show every stop'}</button></div></div></section>
  <section class="sec pg"><div class="sp"><div><h2 class="t2">Before you travel</h2><p class="lead">${esc(B.tip)}</p><p style="margin-top:12px">${esc(dr?B.back:B.walk)}</p><div class="row" style="margin-top:20px"><a class="btn main" href="#show-travel" data-show="clacton">All ways to Clacton</a></div></div><div><h3 class="t3">The roads it takes</h3><ul class="dt" style="margin-top:12px">${B.legs.map(l=>`<li><b>${l[0].map(road).join(' ')} ${esc(l[1])}</b><span>${esc(l[2])}</span></li>`).join('')}</ul></div></div></section>`};
$('v-bus-route').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;let s;if(d.bd){bd=+d.bd;tr=0;s='bd'}else if(d.dr){dr=+d.dr;tr=0;s='dr'}else if(d.tr){tr=+d.tr;s='tr'}else if('full' in d){full=!full;s='full'}const y=(document.querySelector('.dps')||{}).scrollTop;drawBus();document.querySelector('.dps').scrollTop=y;const f=$('v-bus-route').querySelector(s==='full'?'[data-full]':`[data-${s}="${d[s]}"]`);if(f)f.focus({preventScroll:true})};

/* ---------- moving about */
const go=id=>{const e=$(id);if(e)e.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]'),s=e.target.closest('[data-show]');
  if(b){const id=b.dataset.go;if(b.tagName==='A'){if(location.hash!==b.hash)location.hash=b.hash;setTimeout(()=>go(id),60);e.preventDefault()}else go(id)}
  if(s){const w=s.dataset.way;setCur(s.dataset.show);if(w){const W=ways(by(cur));for(const k in W){const i=W[k].findIndex(q=>q.id===w);if(i>=0){mode=k;opt=i}}drawWay();if(location.hash!=='#show-travel')location.hash='show-travel';setTimeout(()=>go('ways'),60)}}});
const VS=['brand','travel-home','show-travel','bus-route'];
const route=()=>{let h=location.hash.slice(1);if(!VS.includes(h))h=VS[0];VS.forEach(v=>$('v-'+v).hidden=v!==h);document.querySelectorAll('.pbar a').forEach(a=>a.hash==='#'+h?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));document.querySelectorAll('.tb [data-n]').forEach(a=>a.dataset.n===h?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));scrollTo(0,0)};
plan();drawBus();addEventListener('hashchange',route);route();
}

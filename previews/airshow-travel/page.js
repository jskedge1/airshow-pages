{
const {esc,still,ic,mark,V,jet,fab,led,clock,tick,bars}=window.KIT;
const $=i=>document.getElementById(i),T=window.TRAVEL,B=window.BUS7;
document.documentElement.style.setProperty('--fab',fab());
document.querySelectorAll('[data-i]').forEach(e=>e.outerHTML=ic(e.dataset.i));
document.querySelectorAll('[data-k]').forEach(e=>e.outerHTML=e.dataset.k==='mark'?mark:clock());
document.querySelectorAll('[data-v]').forEach(e=>e.outerHTML=V[e.dataset.v]());
const C=ATCORE({root:document,el:$('v-show-travel'),T});
const {S,M,by,ways,tabs,tile,road,tag,ring,go,lwBoard}=C;

/* ---------- brand page */
led($('k-led'),[['DUXFORD AIR SHOWS',19],['Calling at Cambridge, then the free shuttle from stand 5',13]]);
let kt='bus';const kTabs=()=>$('k-tabs').innerHTML=tabs(['train','bus','coach','pr'],kt);kTabs();$('k-tabs').onclick=e=>{const b=e.target.closest('[data-m]');if(b){kt=b.dataset.m;kTabs();$('k-tabs').querySelector('[aria-selected=true]').focus()}};
let bt;$('k-bell').onclick=()=>{const s=$('k-stop');s.textContent='Stopping!';s.style.background='#FFC23A';clearTimeout(bt);bt=setTimeout(()=>{s.textContent='Show stop';s.style.background=''},2200)};
$('fleet').innerHTML=Object.keys(M).map(m=>tile(m,M[m][1])).join('');
$('choice').innerHTML=C.choiceBox();

/* ---------- the scene */
const at=(v,x,y,w)=>v.replace('<svg ',`<svg x="${x}" y="${y}" width="${w}" `).replace(/viewBox="0 0 (\d+) (\d+)"/,(m,a,b)=>`${m} height="${w*b/a}"`);
$('scene').innerHTML=`<svg class="scene" viewBox="0 0 1600 380" preserveAspectRatio="xMidYMax slice" role="img" aria-label="A train, buses, cars and jets all heading for an airfield at sunrise"><circle cx="1130" cy="196" r="74" fill="#FFE6AE"/>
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

/* ---------- the map: a line round the coast and a line across the airfields */
const SEA=[['ayr',130,70,'r'],['blackpool',130,180,'r'],['southport',130,280,'r'],['wales',130,420,'r'],['eastbourne',900,560,'t'],['clacton',1270,300,'t']],AIR=[['cosford',470,170,'t'],['midlands',620,170,'b'],['riat',740,380,'r'],['shuttleworth',850,170,'t'],['gransden',965,170,'b'],['duxford',1080,170,'t'],['headcorn',1150,410,'l']];
const P1='M130 70V490Q130 560 200 560H1200Q1270 560 1270 490V300',P2='M470 170H670Q740 170 740 240V380V240Q740 170 810 170H1080Q1150 170 1150 240V410';
const stop=(s,c)=>{const t=by(s[0]),[x,y,p]=[s[1],s[2],s[3]];const tx=p==='r'?x+34:p==='l'?x-34:x,ty=p==='t'?y-58:p==='b'?y+50:y-3,an=p==='r'?'start':p==='l'?'end':'middle',n=t.n.replace('Royal International Air Tattoo','RIAT').replace(' Air & Car Show','');return `<a href="#show-travel" data-show="${s[0]}" aria-label="${esc(t.n)}, ${esc(t.p)}"><rect x="${p==='r'?x-24:p==='l'?x-250:x-90}" y="${p==='t'?y-84:y-24}" width="${p==='r'||p==='l'?274:180}" height="${p==='r'||p==='l'?50:108}" fill="transparent"/><circle cx="${x}" cy="${y}" r="16" stroke="${c}"/><text x="${tx}" y="${ty}" text-anchor="${an}">${esc(n)}</text><text class="sm" x="${tx}" y="${ty+21}" text-anchor="${an}">${esc(t.p.split(', ').pop())}</text></a>`};
$('net').innerHTML=`<svg viewBox="0 0 1400 630" role="group" aria-label="Map of the 13 shows on two lines">${[[P1,'#32B4AF'],[P2,'#D74949']].map(l=>`<path d="${l[0]}" fill="none" stroke="${l[1]}" stroke-width="22" stroke-linejoin="round"/><path d="${l[0]}" fill="none" stroke="#fff" stroke-width="3" opacity=".55"/>`).join('')}${[...SEA,...AIR].map(s=>stop(s,'#13293C')).join('')}<text class="nm" x="270" y="524" style="fill:#8FDCD8">Seafront line</text><text class="nm" x="600" y="74" style="fill:#FF9C92">Airfield line</text>${jet(1296,82,184,-12)}</svg>`;
$('nl').innerHTML=[['Seafront line',SEA,'#32B4AF','foot'],['Airfield line',AIR,'#D74949','train']].map(l=>`<div style="--k:${l[2]}"><h3 class="t3">${l[0]}</h3>${l[1].map(s=>`<a href="#show-travel" data-show="${s[0]}">${esc(by(s[0]).n)}<small>${esc(by(s[0]).p)}</small></a>`).join('')}</div>`).join('');


S.plan=k=>C.setCur(k);
S.open=()=>{if(location.hash!=='#show-travel')location.hash='show-travel'};
S.set=(k,W)=>{const t=by(k);$('modeshow').textContent=`Every way in for ${t.n}. Pick one to see the steps and the times.`;
  $('modes').innerHTML=Object.keys(W).map(m=>tile(m,W[m].length===1?W[m][0].n:W[m].length+' options')).join('');
  $('lwh').innerHTML=lwBoard(t.x&&t.x.lw?t:by('eastbourne'),1)};
$('modes').onclick=$('fleet').onclick=e=>{const b=e.target.closest('[data-mode]');if(b){C.show(b.dataset.mode);location.hash='show-travel';setTimeout(()=>go('ways'),60)}};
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


const VS=['brand','travel-home','show-travel','bus-route'];
const route=()=>{let h=location.hash.slice(1);if(!VS.includes(h))h=VS[0];VS.forEach(v=>$('v-'+v).hidden=v!==h);if(h!=='bus-route'&&playing){stopPlay();ride()}document.querySelectorAll('.pbar a').forEach(a=>a.hash==='#'+h?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));document.querySelectorAll('.tb [data-n]').forEach(a=>a.dataset.n===h?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));scrollTo(0,0)};
C.wireLeave();C.drawChoice();$('planbox').innerHTML=C.planForm();C.wirePlan();C.plan();drawBus();tick();addEventListener('hashchange',route);route();
}
/* Getting there guide. The words are in index.html, from the live guide. This wires up the show picker, the tabs and the plan. */
{
const K=window.KIT,{esc,ic,led,flap,clock,tick,still}=K,T=window.GT_SHOWS,$=i=>document.getElementById(i),all=s=>document.querySelectorAll(s);
K.use('../airshow-travel/',document.createElement('div'));
document.documentElement.style.setProperty('--fab',K.fab());
const C=ATCORE({root:document,el:document.createElement('div'),T:T.map(t=>({...t,m:{}})),base:'../airshow-travel/'}),{bar,ring,M,PH,store}=C;
all('[data-i]').forEach(e=>e.outerHTML=ic(e.dataset.i));all('[data-g]').forEach(e=>{e.innerHTML=ic(e.dataset.g)});
all('[data-k]').forEach(e=>e.outerHTML=e.dataset.k==='mark'?K.mark:clock());all('[data-v]').forEach(e=>e.outerHTML=C.veh(e.dataset.v));
all('[data-bar]').forEach(e=>{const [i,h,c,n,l]=e.dataset.bar.split('|');e.innerHTML=bar(i,h,c,n,+l||3)});all('[data-flap]').forEach(e=>flap(e,e.dataset.flap));
C.drawChoice();C.scene($('stage'),$('scene'),$('pause'));

/* what is kept on this device */
const st=Object.assign({show:'',way:'pr',five:[]},store.get('guide')),save=()=>store.set('guide',st);
const today=new Date().toISOString().slice(0,10),next=T.find(t=>t.when>=today)||T[0];if(!T.some(t=>t.k===st.show))st.show=next.k;

/* ---------- your show */
$('show').innerHTML=T.map(t=>`<option value="${t.k}">${esc(t.n)}</option>`).join('');$('show').value=st.show;
const road=C.road,drawShow=()=>{const t=T.find(x=>x.k===st.show);
  $('yourshow').innerHTML=`<h2 class="t2">Your show: ${esc(t.n)}</h2><div class="ys" style="margin-top:22px"><div class="trim"></div><img src="../airshow-travel/img/shows/${t.k}.webp" alt="${PH[t.k]}" width="1000" height="563"><div class="a"><p>${road(t.i)}</p>${t.kp.length?`<dl>${t.kp.map(k=>`<div><dt>${esc(k[0])}</dt><dd>${road(k[1])}</dd></div>`).join('')}</dl><ul class="wy" aria-label="Ways in">${t.m.map(m=>`<li>${ring(m+' s',m)}${M[m][0]}</li>`).join('')}</ul>`:'<div class="note" style="margin:18px 0"><b>Travel details still to come</b>We are awaiting official confirmation. As soon as it is available, this will be updated.</div>'}<div class="row"><a class="btn key" href="${esc(t.u)}" target="_top">Open the show page</a><a class="btn line" href="#ways">How I would get there</a></div></div></div>`;
  led($('led'),[[t.n.toUpperCase(),17],[t.kp.length?t.kp.map(k=>k[0]+' '+k[1]).join('.  '):t.p+'.  Travel details still to come',13]])};
$('show').onchange=()=>{st.show=$('show').value;save();drawShow();drawPlan()};
$('pickform').onsubmit=e=>{e.preventDefault();$('yourshow').scrollIntoView({behavior:still()?'auto':'smooth'})};

/* ---------- the four ways, in tabs. A link to #parking or #taxis opens the right one */
const W=[['pr','pr','Park and ride','Park in a field, then a bus to the gate and back again at the end',[['Book','Usually in advance with your ticket'],['Way in','Quick, as everyone arrives spread over a couple of hours'],['Way out','The bus queue decides how long you wait'],['Works when','You are happy to stay after the flying ends and catch a later bus']]],
['parking','car','Parking on site','Arrive early, know your car park and expect a walk',[['Arrive','About an hour before the car parks open'],['Book','Often pre booked and priced by how close it is'],['On arrival','Follow the marshals, not your sat nav. Note the car park and row'],['Seafront','Plan to arrive mid morning at the latest']]],
['public','train','Train and bus','Often easier than the car for seafront shows',[['Night before','Check the train operator’s app, and again in the morning'],['Last train','Know its time before you leave the house'],['Watch for','Engineering work and rail replacement buses on summer weekends'],['Detail','Every featured show page has the stations, bus routes and operators']]],
['taxis','help','Taxi or drop off','The other ways in',[['Taxis','Book the return the day before'],['Pick up','Agree a point away from the closed roads'],['Drop off','Some shows have a zone near the gate. Check the show page'],['Blue Badge','Closer to the gate and limited. The show page says if you need to contact them first']]]];
if(!W.some(w=>w[0]===st.way))st.way='pr';
$('mt').innerHTML=W.map(w=>`<button type="button" role="tab" class="${w[1]}" id="mt-${w[0]}" aria-controls="${w[0]}" data-w="${w[0]}">${ring(w[1])}${w[2]}</button>`).join('');
const pickWay=(k,f)=>{st.way=k;save();W.forEach(w=>{const on=w[0]===k,b=$('mt-'+w[0]);$(w[0]).hidden=!on;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;if(on&&f)b.focus({preventScroll:true})});drawPlan()};
$('mt').onclick=e=>{const b=e.target.closest('[data-w]');if(b)pickWay(b.dataset.w)};
$('mt').onkeydown=e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();const i=W.findIndex(w=>w[0]===st.way);pickWay(W[(i+d+4)%4][0],1)}};
const fromHash=()=>{const h=location.hash.slice(1);if(W.some(w=>w[0]===h)){pickWay(h);$('ways').scrollIntoView()}else if(h==='choose'){$('choose').open=true;$('ways').scrollIntoView()}};

/* ---------- the five minute routine and the plan */
const FIVE=[['Open Google Maps from the show page','Each featured show page has a button that opens the car park or entrance in Google Maps. Open it before you leave and check live traffic.'],['Check train disruption','<a href="https://www.nationalrail.co.uk/status-and-disruptions/" target="_blank" rel="noopener">National Rail Enquiries</a> or the operator’s app. Look for engineering work, strikes and any cancellations on your line.'],['Check road closures','The official show website and the local council traffic page. Seafront shows close the promenade and nearby roads from early morning.'],['Check bus diversions','Local buses are often diverted or stop short on show days. The operator’s website usually has a show day notice.'],['Check the official page on the morning','Any change to parking, timings or aircraft appears on the organiser’s website and Facebook page first. Our <a href="https://www.ukairshowguide.co.uk/airshow-news" target="_top">airshow news page</a> tracks the changes for you.']];
const drawFive=()=>{$('five').innerHTML=FIVE.map((f,i)=>`<li><label><input type="checkbox" value="${i}"${st.five.includes(i)?' checked':''}><span><b>${f[0]}</b>${f[1]}</span></label></li>`).join('');count()};
const count=()=>{const n=st.five.length;$('left').textContent=n===5?'All five checked. Have a great day at the show.':`${5-n} still to check. Your ticks stay on this device.`;$('clear').hidden=!n;drawPlan()};
$('five').onchange=()=>{st.five=[...all('#five :checked')].map(x=>+x.value);save();count()};$('clear').onclick=()=>{st.five=[];save();drawFive()};
const planText=()=>{const t=T.find(x=>x.k===st.show),w=W.find(x=>x[0]===st.way);return [`My travel plan for ${t.n}`,`Getting there by: ${w[2]}`,...w[4].map(r=>`${r[0]}: ${r[1]}`),...t.kp.map(k=>`${k[0]}: ${k[1]}`),'','Before I set off:',...FIVE.map((f,i)=>(st.five.includes(i)?'[x] ':'[ ] ')+f[0]),t.u].join('\n')};
const drawPlan=()=>{const t=T.find(x=>x.k===st.show),w=W.find(x=>x[0]===st.way),f=document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.p;
  $('plan').innerHTML=`<div class="trim"></div><div class="a"><h2 class="t3">My travel plan</h2><p style="margin-top:4px;font-weight:600">${esc(t.n)}</p><div class="md" role="group" aria-label="How I am travelling">${W.map(x=>`<button type="button" class="${x[1]}" data-p="${x[0]}" aria-pressed="${x===w}">${ring(x[1]+' s',x[1])}${x[2]}</button>`).join('')}</div><p style="margin-bottom:10px">${esc(w[3])}</p><dl class="kpt">${w[4].map(r=>`<div><dt>${r[0]}</dt><dd>${esc(r[1])}</dd></div>`).join('')}</dl></div><div class="z"><div class="h">Five minute routine: ${st.five.length} of 5 checked</div><div class="seg" aria-hidden="true">${FIVE.map((_,i)=>`<i class="${i<st.five.length?'on':''}"></i>`).join('')}</div><div class="row"><button type="button" class="btn main" id="copy">Copy my plan</button><span id="msg" role="status"></span></div><p class="small">Your choices stay on this device. This is a planning slip, not a ticket.</p>${K.bars(t.k+w[0])}</div>`;
  if(f){const b=$('plan').querySelector(`[data-p="${f}"]`);if(b)b.focus({preventScroll:true})}};
$('plan').onclick=async e=>{const b=e.target.closest('[data-p]');if(b){pickWay(b.dataset.p);return}if(!e.target.closest('#copy'))return;let ok=1;try{await navigator.clipboard.writeText(planText())}catch{const x=document.createElement('textarea');x.value=planText();document.body.append(x);x.select();try{ok=document.execCommand('copy')}catch{ok=0}x.remove()}$('msg').textContent=ok?'Copied.':'I couldn’t copy it here. Take a screenshot instead.'};

drawShow();drawFive();pickWay(st.way);tick();addEventListener('hashchange',fromHash);fromHash();
}

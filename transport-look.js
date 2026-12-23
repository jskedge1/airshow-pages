/* transport-look.js: navy headings, the navy Fares table, round topped buttons and the load and scroll animations for
   Getting there and parking on the 12 feature show pages (look B, picked by Jack and live 23 Dec 2026). The boxes under
   the headings keep the clean transport look from transport-clean.js, so load this one after it. Design only: every word,
   price and time is the page's own. To go back, take the script tag out of the pages. */
(function(){
var NAVY='#13293C',PIER='#44AED6',SCREEN='#E3F1F8',LINE='#D5E0E8',MUTED='#4F6275',PURPLE='#6950A1';
function icon(d){return "url(\"data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>')+"\")";}
var I={
 pin:icon('<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>'),
 park:icon('<path d="M8 20V4h5.500a4.600 4.600 0 0 1 0 9.200H8"/>'),
 car:icon('<path d="M4 16v-4l2-5h12l2 5v4zM4 12h16M7 16v2.500M17 16v2.500"/>'),
 gate:icon('<path d="M4 20V6M20 20V6M4 9h16M4 14h16M9 9v11M15 9v11"/>'),
 route:icon('<circle cx="6" cy="18" r="2.500"/><circle cx="18" cy="6" r="2.500"/><path d="M8.500 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.500"/>'),
 ask:icon('<path d="M9 9.200a3 3 0 1 1 4.300 2.700c-.9.500-1.300 1-1.300 2.100M12 17.500v.1"/>')
};
var BAR='display:flex;justify-content:flex-start;text-align:left;align-items:center;gap:18px;min-height:64px;margin:0 0 16px;padding:0 18px 0 0;background:'+NAVY+';color:#fff;border:0;border-radius:0;box-shadow:none;font:800 32px/1.1 Barlow,sans-serif;letter-spacing:0;max-width:none;width:auto';
function sq(i,c){return 'content:"";display:block;position:static;flex:none;align-self:stretch;width:64px;min-height:64px;height:auto;margin:0;border:0;border-radius:0;transform:none;background:'+(c||PIER)+' '+i+' center/32px no-repeat';}
/* selector lists are inside #travel; every declaration is made !important below */
var R=[
/* section headings: navy bars. The boxes under them keep the clean transport look */
['.xd-kp-h',BAR],['.xd-kp-h span','-webkit-text-fill-color:#fff;color:#fff;font:inherit;margin:0;padding:0;background:none'],['.xd-kp-h::before',sq(I.pin)],['.xd-kp-h::after','display:none'],
['.arrive-head','max-width:none;display:block'],['.arrive-head p','max-width:72ch'],
['.arrive-head h2,.arrive-head h3',BAR],['.arrive-head h2::before,.arrive-head h3::before',sq(I.gate)],['.arrive-head h2::after,.arrive-head h3::after','display:none'],
['.cpk-head','padding:0 0 16px;border-radius:0;border-top:0'],['.cpk-head::before,.cpk-head::after','display:none'],
['.cpk-head h3',BAR],['.cpk-head h3::before',sq(I.park)],['.cpk-head h3::after','display:none'],['.cpk-head p','max-width:none;padding:0 20px;margin:0'],
['.cdo > h3',BAR],['.cdo > h3::before',sq(I.car)],['.cdo > h3::after','display:none'],
['.xd-head','display:block'],['.xd-head h2',BAR],['.xd-head h2::before',sq(I.route)],['.xd-head h2::after','display:none'],['.xd-head p','margin:0 0 18px;max-width:72ch'],
['.xd-line-h',BAR+';margin:0;padding:0 18px 0 0;font-size:26px;background-image:none'],['.xd-line-h *','color:#fff'],
['.xd-line-h .xd-roundel','width:64px;height:64px;margin:0;border:0;border-radius:0;box-shadow:none;flex:none'],['.xd-line-h .xd-roundel svg','width:32px;height:32px;stroke:#fff'],
['.cpk-th','background:'+NAVY+';border-radius:0'],['.cpk-th span','color:#fff'],
['.ft-nav h4','background:'+NAVY+';color:#fff;padding:13px 16px;margin:0 0 10px;font-size:20px'],
['.trl-kd','padding-top:0;overflow:hidden'],['.trl-kd h4','background:'+NAVY+';color:#fff;margin:0 0 6px;padding:12px 16px;border:0;font-size:19px'],
['.trl-jr-h','background:'+NAVY+';border:0;padding:14px 20px'],['.trl-jr-h b','color:#fff'],['.trl-jr-h span','color:#C9D6E0'],
['.lwhb-sign','background:'+NAVY+';border:0;border-radius:0;box-shadow:none;padding:0;min-height:64px;display:flex;align-items:stretch;gap:0;margin:0 0 14px'],['.lwhb-sign::before,.lwhb-sign::after','display:none'],
['.lwhb-sign *','color:#fff'],['.lwhb-sign small,.lwhb-sign p,.lwhb-sign span:not(.lwhb-hi)','color:#C9D6E0'],
['.lwhb-hi','width:64px;height:auto;min-height:64px;margin:0;background:'+PIER+';border:0;border-radius:0;display:flex;align-items:center;justify-content:center'],['.lwhb-hi svg','width:32px;height:32px;stroke:#fff;color:#fff'],
['.lwhb-sign > div','padding:9px 18px;margin:0'],
['.tp-fares *:not(.mf-tabs button)','border-radius:0'],
/* fares: as on the Overseas Visitors Hub */
['.nss-in','background:'+SCREEN+';padding:0;box-shadow:none;border-radius:0'],
['.nss-hd','background:'+NAVY+';border:0;border-radius:0;box-shadow:none;margin:0 0 16px'],
['.nss-disc','border:1px solid '+LINE+';border-radius:0;box-shadow:none'],['.nss-disc .nss-hd','margin:0'],
['.nss-sq','width:64px;min-height:56px;height:auto;color:#fff;font-size:32px;border-radius:0'],['.nss-sq svg','width:32px;height:32px;color:#fff'],['.nss-sq svg *','stroke:#fff'],
['.nss-bar','background:none;border:0;padding:8px 16px;gap:6px 18px'],['.nss-bar b','color:#fff;font-size:36px;line-height:1.1'],['.nss-bar span','color:#C9D6E0;font-weight:500'],
['.nss-disc .nss-bar b','font-size:36px'],
['.nss-pen','color:#fff;border-radius:0;height:160px;padding-bottom:30px'],['.nss-pen b','color:#fff;font-size:26px;line-height:1.05'],['.nss-pen small','color:#fff'],
['.nss-tile','background:#fff;border:0;border-left:5px solid var(--c);border-radius:0;box-shadow:none'],
['.nss-tile i','border-radius:0;color:var(--i,#fff)'],['.nss-tile span','color:'+MUTED+';line-height:1.35'],['.nss-tile span b','color:'+NAVY+';background:none;border:0;padding:0;font-size:20px;line-height:24px'],
['.nss-sub','color:'+NAVY],['.nss-sub em','border-radius:0'],['.nss-small','color:'+MUTED],
['.nss-dr b','color:'+NAVY+';font-size:19px;line-height:26px'],['.nss-dr b span','color:#0F6460;font-weight:400'],
['.mf','background:#fff;border:0;border-radius:0;box-shadow:none;margin:0'],
['.mf-tabs','display:flex;gap:5px;align-items:flex-end;background:'+SCREEN+';border:0;border-bottom:4px solid '+NAVY+';margin:0;padding:0 22px;overflow-x:auto;scrollbar-width:none'],
['.mf-tabs button','flex:none;display:flex;align-items:center;gap:9px;min-height:52px;padding:0 18px;background:#fff;color:'+NAVY+';border:0;border-top:5px solid var(--hc,'+PIER+');border-radius:12px 12px 0 0;box-shadow:none;transform:none'],
['.mf-tabs button i','border-radius:0;box-shadow:none;background:var(--c);color:var(--t,#fff)'],
['.mf-tabs button[aria-selected=true]','background:'+NAVY+';color:#fff'],
/* buttons: rounded at the top, square at the bottom, like the train and bus buttons */
['.lwhb-go,.ft-band button,.ft-help button,.xd-step button,.d-times a.btn,.jx-sx a,.tlk-go','border-radius:12px 12px 0 0'],
['.mf-p','background:#fff;border:0;border-radius:0;padding:22px'],
['.mf-t','background:#fff;border:1px solid '+LINE+';border-top:4px solid '+PIER+';border-radius:0;box-shadow:none'],['.mf-t b','color:'+NAVY+';background:none;border:0;padding:0']
];
var PH=[
['.xd-kp-h,.arrive-head h2,.arrive-head h3,.cpk-head h3,.cdo > h3,.xd-head h2','font-size:23px;min-height:52px;gap:12px;padding-right:12px'],
['.xd-kp-h::before,.arrive-head h2::before,.arrive-head h3::before,.cpk-head h3::before,.cdo > h3::before,.xd-head h2::before','width:52px;min-height:52px;background-size:26px'],
['.xd-head p','padding:0 14px'],['.xd-line-h','font-size:22px;min-height:52px'],['.xd-line-h .xd-roundel','width:52px;height:52px'],
['.nss-low,.mf-p','padding:14px'],['.mf-tabs','padding:0 14px'],['.mf-tabs button','padding:0 13px'],['.nss-bar b,.nss-disc .nss-bar b','font-size:26px'],
['.nss-pen','height:auto;min-height:64px;padding:0;clip-path:none;flex-direction:row;gap:12px'],['.nss-pen b','font-size:20px'],['.nss-pen b br','display:inline'],['.nss-pen small','margin:0'],
['.nss-fares','grid-template-columns:minmax(0,1fr)']
];
function css(root){
 /* one selector that outweighs the page's own rules and transport-clean.js */
 var ids=':not('+new Array(121).join('#h')+')';
 var P=root+ids+' #travel ';
 function out(list){return list.map(function(r){
  var s=[],d=0,cur='';for(var i=0;i<r[0].length;i++){var c=r[0][i];if(c==='(')d++;if(c===')')d--;if(c===','&&!d){s.push(cur);cur='';}else cur+=c;}s.push(cur);
  return s.map(function(x){return P+x;}).join(',')+'{'+split(r[1]).map(function(x){return x+'!important';}).join(';')+'}';}).join('\n');}
 function split(t){var a=[],d=0,q=0,cur='';for(var i=0;i<t.length;i++){var c=t[i];if(c==='"')q=!q;if(c==='(')d++;if(c===')')d--;if(c===';'&&!d&&!q){a.push(cur);cur='';}else cur+=c;}if(cur)a.push(cur);return a;}
 return out(R)+'\n@media(max-width:700px){\n'+out(PH)+'\n}\n'+P+'.xd-flags::-webkit-scrollbar,'+P+'.mf-tabs::-webkit-scrollbar{display:none}';
}
var CHOICE='.box{border:0!important;border-radius:0!important;box-shadow:none!important}.bar,button.bar{background:'+NAVY+'!important;border:0!important;border-radius:0!important;padding:0 16px 0 0!important;min-height:64px!important;color:#fff!important;transition:none!important}.bar h3,.bar p,.bar span{color:#fff!important}.bar p{color:#C9D6E0!important}.bar svg{width:64px!important;height:64px!important;padding:16px!important;background:'+PIER+'!important;stroke:#fff!important;border-radius:0!important}button.bar em{border-radius:12px 12px 0 0!important;background:'+PIER+'!important;color:'+NAVY+'!important}@media(max-width:700px){button.bar{display:grid!important;grid-template-columns:52px minmax(0,1fr)!important;gap:0 12px!important;padding:0 12px 12px 0!important}.bar svg{width:52px!important;height:52px!important;padding:12px!important}button.bar em{grid-column:2!important;margin:8px 0 0!important;justify-self:start}button.bar div{padding-top:10px}}';
/* the navy bars: transport-clean.js and the phone script both skip these */
var NAVYBOX='.nss-hd,.mf-tabs,.xd-kp-h,.arrive-head h2,.arrive-head h3,.cpk-head h3,.cdo > h3,.xd-head h2,.xd-line-h,.trl-kd h4,.trl-jr-h,.lwhb-sign,.cpk-th,.ft-nav h4';
window.__hubNavy=NAVYBOX.split(',').map(function(s){return '#travel '+s;}).join(',');
/* transport-clean.js writes some of its look straight onto the boxes, where no stylesheet can reach it.
   Where this look has its own rule for the same thing, that inline style is taken off. */
var probe=document.createElement('i'),RULES=R.filter(function(r){return !/::/.test(r[0]);}).map(function(r){
 probe.style.cssText=r[1];var a=[];for(var i=0;i<probe.style.length;i++)a.push(probe.style[i]);
 if(/background/.test(r[1]))a.push('background-color','background-image');return [r[0],a];});
function strip(t){RULES.forEach(function(r){[].forEach.call(t.querySelectorAll(r[0]),function(e){
 var st=e.style;if(!st.length)return;r[1].forEach(function(p){if(st.getPropertyPriority(p)==='important')st.removeProperty(p);});});});}
function put(where,id,text){if(where.querySelector('#'+id))return;var s=document.createElement('style');s.id=id;s.textContent=text;where.appendChild(s);}
function paint(t){
  /* phones keep the train and bus route boxes as they are on desktop (the phone script greyed them out) */
  [].forEach.call(t.querySelectorAll('.tr-box,.br-box'),function(b){
   var all=[b].concat([].slice.call(b.querySelectorAll('*'))),grey=all.some(function(e){var v=e.getAttribute('data-jks');return v&&v!=='hub';});
   all.forEach(function(e){if(grey)['background','box-shadow','color','border-top-color','border-right-color','border-bottom-color','border-left-color'].forEach(function(q){e.style.removeProperty(q);});
    if(e.getAttribute('data-jks')!=='hub')e.setAttribute('data-jks','hub');});
  });
  [].forEach.call(t.querySelectorAll('.mf-tabs button'),function(b){var i=b.querySelector('i'),c=i&&i.style.getPropertyValue('--c');if(c&&b.style.getPropertyValue('--hc')!==c)b.style.setProperty('--hc',c);});
  [].forEach.call(t.querySelectorAll(NAVYBOX),function(e){if(!e.hasAttribute('data-jks'))e.setAttribute('data-jks','hub');});
}
/* load and scroll animations: headings wipe in, boxes and buttons rise in one after another, the parking bars grow and
   the route stops pop. Everything is in place without them, each part moves once, and reduced motion turns them off. */
var EASE='cubic-bezier(.22,.61,.36,1)',MOVE=window.matchMedia&&!matchMedia('(prefers-reduced-motion:reduce)').matches&&window.IntersectionObserver&&document.body&&document.body.animate;
var WIPE='.xd-kp-h,.arrive-head h2,.arrive-head h3,.cpk-head h3,.cdo > h3,.xd-head h2,.xd-line-h,.nss-hd,.lwhb-sign,.trl-jr-h,.tlk-sign,.ft-nav h4,.trl-kd h4,ukag-travel-choice';
var RISE='.gt-facts dl > div,.arrive-step,.cpk-r,.cpk-box,.cdo-row,.xd-flag,.xd-hstop,.trl-hero,.trl-line,.tr-box,.br-box,.jx-steps > li,.ft-nav li,.ft-help,.ft-band,.ft-stat,.xd-tt-row,.nss-pen,.nss-tile,.nss-dr,.mf-tabs button,.mf-t,.lwhb-card,.acc details,.rail-banner';
var GROW='.cdo-track i,.cpk-gbar i',POP='.trl-stop i,.gt-facts .xd-ri,.cpk-r > i,.xd-flag .xd-ring';
function kind(e){return e.matches(WIPE)?'w':e.matches(GROW)?'g':e.matches(POP)?'p':'r';}
var last=0,line=0,io=MOVE&&new IntersectionObserver(function(es){
 var now=performance.now();if(now-last>250)line=0;last=now;
 es.forEach(function(x){if(!x.isIntersecting)return;io.unobserve(x.target);
  var e=x.target,k=kind(e),d=Math.min(line,9)*55;
  if(k==='w')e.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:620,easing:EASE,fill:'backwards'});
  else if(k==='g')e.animate([{scale:'0 1',transformOrigin:'0 50%'},{scale:'1 1',transformOrigin:'0 50%'}],{duration:900,delay:260,easing:EASE,fill:'backwards'});
  else if(k==='p')e.animate([{scale:'0'},{scale:'1.150',offset:.7},{scale:'1'}],{duration:420,delay:d+180,easing:EASE,fill:'backwards'});
  else{line++;e.animate([{opacity:0,translate:'0 22px'},{opacity:1,translate:'0 0'}],{duration:480,delay:d,easing:EASE,fill:'backwards'});}
 });
},{threshold:0,rootMargin:'0px 0px -6% 0px'});
function watch(t){if(!io)return;[].forEach.call(t.querySelectorAll(WIPE+','+RISE+','+GROW+','+POP),function(e){if(!e.__hubA){e.__hubA=1;io.observe(e);}});}
function run(){
 var roots=[[document,document.head,'body']];
 [].forEach.call(document.querySelectorAll('airshow-page'),function(h){if(h.shadowRoot&&h.shadowRoot.querySelector('.ae-body'))roots.push([h.shadowRoot,h.shadowRoot,'.ae-body']);});
 roots.forEach(function(r){
  var t=r[0].querySelector('#travel');if(!t)return;
  if(n>20&&t.__hub&&r[1].querySelector('#hub-travel-css'))return;
  put(r[1],'hub-travel-css',css(r[2]));
  paint(t);
  strip(t);watch(t);
  var c=t.querySelector('ukag-travel-choice');if(c&&c.shadowRoot)put(c.shadowRoot,'hub-choice-css',CHOICE);
  if(!t.__hub){t.__hub=1;var wait=0;new MutationObserver(function(){if(wait)return;wait=setTimeout(function(){wait=0;strip(t);paint(t);watch(t);},30);}).observe(t,{subtree:true,childList:true,attributes:true,attributeFilter:['style','class','aria-selected','aria-pressed','data-jks']});}
 });
}
var n=0;(function go(){run();if(++n<20)setTimeout(go,300);else setInterval(run,700);})(); /* the guide can be redrawn: the look goes back on */
})();

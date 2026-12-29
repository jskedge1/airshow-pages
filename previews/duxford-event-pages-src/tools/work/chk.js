var bad=[],n=0;EV_DATA.views.forEach(function(v){EV.go(v.id);var a=document.getElementById('v-'+v.id),W=document.documentElement.clientWidth;
if(document.documentElement.scrollWidth>W+1)bad.push(v.id+' wide '+document.documentElement.scrollWidth);
if(a.querySelectorAll('h1').length<1)bad.push(v.id+' no h1');
a.querySelectorAll('.ev-jump button').forEach(function(b){n++;var y=b.offsetHeight;if(!y)bad.push(v.id+' jump hidden: '+b.textContent)});
var t=a.querySelector('.ev-open-t'),h=a.querySelector('h1');if(t&&h.scrollWidth>t.clientWidth)bad.push(v.id+' h1 wide');
var ids={};a.querySelectorAll('img').forEach(function(i){if(/p-(7eb7589|809cb40|b7b216f|f44ff7e|7cf2a7d|d21f196|292ee3d|f9388f4)/.test(i.src))bad.push(v.id+' ai '+i.src)});
a.querySelectorAll('a[href=""],a:not([href])').forEach(function(x){if(x.offsetHeight)bad.push(v.id+' empty link '+x.textContent.slice(0,30))})});
return {jumps:n,bad:bad,ai:/AI generated/.test(document.body.innerText),errs:window.__er||0,w:innerWidth};

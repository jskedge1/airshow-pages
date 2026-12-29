var $=function(s){return document.querySelector(s)},w=function(m){return new Promise(function(f){setTimeout(f,m)})},o={};
return (async function(){
EV.go('where-to-watch');await w(500);var b=$('#spotMap'),p=b.querySelectorAll('.sm-pin');
p[2].dispatchEvent(new MouseEvent('click',{bubbles:true}));o.pin3=[$('.sp.on').textContent.slice(0,24),b.querySelector('.sm-now').textContent.slice(0,40)];
document.querySelectorAll('.sp button')[8].click();o.card9=[$('.sp.on').textContent.slice(0,14),b.querySelector('.sm-now').textContent.slice(0,60),b.className];
document.querySelectorAll('.sp button')[1].click();o.card2=[$('.sp.on').textContent.slice(0,20),b.querySelector('.sm-now').textContent.slice(0,40),b.className];
EV.go('photography');await w(400);var c=document.querySelectorAll('[data-cr]');c[3].click();o.chip=[c[3].getAttribute('aria-pressed'),[].filter.call(document.querySelectorAll('[data-crt]'),function(x){return !x.hidden}).map(function(x){return x.textContent.slice(0,30)})];
var t=document.querySelectorAll('.pt');o.tiles=[];for(var i=0;i<t.length;i++){t[i].click();await w(700);var f=document.querySelector('.pt-box,.pt-open,.ev-lent');var ex=t[i].getAttribute('aria-expanded');o.tiles.push([t[i].textContent.trim().slice(0,16),ex]);if(ex==='true')t[i].click();await w(200)}
EV.go('where-to-watch');o.spotsBack=document.querySelectorAll('#v-where-to-watch .sp').length;
EV.go('getting-here');await w(900);var g=document.querySelectorAll('.gh-tiles .x2,.gh-tiles button,.gh-tiles a');o.gt=g.length;if(g[1]){g[1].click();await w(600)}o.pick=(document.querySelector('.nss-row[aria-selected=true],#parkList button[aria-pressed=true]')||{}).textContent;
EV.go('where-to-stay');await w(300);var k=document.querySelectorAll('.st-k button');k[1].click();o.stay=[k.length,k[1].textContent,[].filter.call(document.querySelectorAll('.st-l li'),function(x){return !x.hidden}).length];
EV.go('overview');document.querySelector('#evDates a').click();await w(500);o.day=[EV.now,location.hash];
var bad=[];document.querySelectorAll('#evMain [data-evpage]').forEach(function(a){var v=a.getAttribute('data-evpage'),to=a.getAttribute('data-evpage-to');if(!EV.views[v]||(to&&!document.getElementById(to)))bad.push(v+'#'+to)});document.querySelectorAll('#evMain [data-goto]').forEach(function(a){if(!EV.find(a.getAttribute('data-goto')))bad.push('goto '+a.getAttribute('data-goto'))});document.querySelectorAll('#evMain a[href^="#"]').forEach(function(a){var h=a.getAttribute('href').slice(1);if(h&&!EV.find(h)&&!document.getElementById(h))bad.push('# '+h)});o.bad=bad;return o})()

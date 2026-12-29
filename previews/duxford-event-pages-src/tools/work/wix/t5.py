import sys,os; sys.path.insert(0,'@WORK@/wix'); os.environ['SHOW']='eastbourne'
from cdp import *
W='@WORK@/wix/'; m=sys.argv[1]=='m'
t=Tab(9333 if m else 9334,390 if m else 1366,844 if m else 1000,m,P+'eastbourne-event-pages-wix.html')
try:
    t.open('https://www.ukairshowguide.co.uk/eastbourneairshow')
    print(json.dumps(t.js("""(async()=>{const r=document.querySelector('airshow-page[src]').shadowRoot,q=s=>r.querySelector(s),w=ms=>new Promise(f=>setTimeout(f,ms)),o={};
    EV.go('seafront','beach3d');for(let i=0;i<60;i++){await w(250);if(/sb-on|sb-flat/.test(q('#beach3d').className)){o.t=i;break}}
    o.cls=q('#beach3d').className;o.top=Math.round(q('#beach3d').getBoundingClientRect().top);o.bar=EV.barHeight();o.cv=q('.sb-gl canvas')&&[q('.sb-gl canvas').width,q('.sb-gl canvas').height];
    q('[data-seaday="3"]').click();await w(900);o.now=q('.sb-now').textContent;q('#beach3d .sp button').click();await w(300);o.on=q('#beach3d .sp.on').textContent.slice(0,16);
    o.map=!!q('#sbMap sf-command');EV.go('what-to-pack');await w(200);o.kit=q('[data-slot=packing]').offsetHeight;const k=q('[data-slot=packing] input[data-kit]');k.click();await w(100);o.kn=q('#kitN').textContent;k.click();
    o.old=[q('.sb-old').offsetHeight];o.jumps=[...r.querySelectorAll('#v-seafront .ev-jump li')].filter(x=>x.hidden).length;
    o.wide=[...q('#v-seafront').querySelectorAll('*')].filter(x=>{const b=x.getBoundingClientRect();return b.width&&b.right>document.documentElement.clientWidth+3&&!x.closest('ul,ol,svg,.sb-gl,#sbMap')}).slice(0,4).map(x=>x.className);
    const c=q('.sb-gl canvas');q('[data-view="above"]').click();const host=document.querySelector('airshow-page[src]'),pa=host.parentNode;await w(300);o.lost=0;c.addEventListener('webglcontextlost',()=>o.lost++);pa.removeChild(host);await w(5500);o.gone=[c.isConnected,r.querySelector('.sb-gl').children.length];pa.appendChild(host);await w(500);return o})()"""))); 
    t.js("EV.go('seafront','beach3d');new Promise(f=>setTimeout(f,1800))"); t.shot(W+'sea-'+sys.argv[1]+'.jpg'); print('LOG','\n'.join(sorted(set(t.log))[:10]))
finally: t.close()

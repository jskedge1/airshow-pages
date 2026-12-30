import sys; sys.path.insert(0,'@WORK@/wix'); import os; os.environ['SHOW']=sys.argv[2] if len(sys.argv)>2 else 'duxford'
from cdp import *
W='@WORK@/wix/'; m=sys.argv[1]=='m'; show=sys.argv[2] if len(sys.argv)>2 else 'duxford'
t=Tab(9333 if m else 9334,390 if m else 1366,844 if m else 820,m,P+f'{show}-event-pages-wix.html')
try:
    t.open('https://www.ukairshowguide.co.uk/'+{'duxford':'duxfordairshows','shuttleworth':'shuttleworthairshows','headcorn':'headcorn-air-show','gransden':'little-gransden-air-and-car-show','midlands':'midlandsairfestival','blackpool':'blackpool-air-show','clacton':'clactonairshow','southport':'southport-air-show','ayr':'international-ayr-show','wales':'walesairshow'}.get(show,show+'airshow')); 
    print(json.dumps(t.js("""(async()=>{const a=document.querySelector('airshow-page[src]'),r=a.shadowRoot,o={},q=s=>r.querySelector(s),w=ms=>new Promise(f=>setTimeout(f,ms));
    o.count=q('#evCount').hidden?'HIDDEN':q('#evCount').textContent.trim().slice(0,60);o.dates=r.querySelectorAll('#evDates li').length;o.dials=r.querySelectorAll('.smap svg').length;o.views=[];
    for(const v of EV_DATA.views){EV.go(v.id);await w(350);const e=q('#v-'+v.id),W=innerWidth;let wide=[...e.querySelectorAll('*')].filter(x=>{const b=x.getBoundingClientRect();return b.width&&b.right>document.documentElement.clientWidth+3&&!x.closest('ul,ol,.sm-pic,svg,.ev-ideas,.ev-crs,.ev-roll,.gh-tiles,table,.mf-pan,[class*=scroll],.xd,#explore')}).slice(0,3).map(x=>x.tagName+'.'+String(x.className).slice(0,30)+Math.round(x.getBoundingClientRect().right));
      const j=[...e.querySelectorAll('.ev-jump li')],h1=e.querySelector('h1').getBoundingClientRect();o.views.push([v.id,e.offsetHeight,Math.round(h1.top),j.filter(x=>x.hidden).length+'/'+j.length,wide.join(' '),[...e.querySelectorAll('img')].filter(i=>i.complete&&!i.naturalWidth&&i.src).length])}
    EV.go(EV_DATA.cal.page,EV_DATA.cal.to);await w(1500);o.cal=Math.round(q('#'+EV_DATA.cal.to).getBoundingClientRect().top);o.bar=EV.barHeight();o.hash=location.hash;history.back();await w(900);o.back=EV.now;
    EV.go('getting-here');await w(1200);o.gh=[r.querySelectorAll('.gh-x1').length,r.querySelectorAll('#explore .xd-flag').length,r.querySelectorAll('.gh-tr,.gh-bus').length];
    EV.go('line-up');await w(300);o.lu=q('#lineup').className;EV.go('where-to-stay');await w(300);o.stay=r.querySelectorAll('.st-l li').length;return o})()"""))); print('LOG','\n'.join(sorted(set(t.log))[:15]))
    for i,(v,s) in enumerate(((('photography','#sunDial'),('on-the-day','#important'),('where-to-watch','#photoPoints' if show not in ('duxford','eastbourne','cosford') else '#photoMap'),('getting-here','#travel')))):
        t.js(f"EV.go('{v}');new Promise(f=>setTimeout(f,900))"); t.js(f"(()=>{{const r=document.querySelector('airshow-page[src]').shadowRoot,y=r.querySelector('{s}').getBoundingClientRect().top+pageYOffset-130;window.scrollTo({{top:y,behavior:'instant'}})}})()"); time.sleep(1.5); t.shot(W+f'{show}-{sys.argv[1]}-{i}.jpg')
finally: t.close()

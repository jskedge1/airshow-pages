import sys,time,json; sys.path.insert(0,'@WORK@/wix')
from cdp import *
m=sys.argv[1]=='m'; O='@WORK@/r1/s3'+sys.argv[1]
t=Tab(9341 if m else 9342,390 if m else 1366,844 if m else 1000,m,None)
try:
    t.cmd('Page.navigate',url='http://127.0.0.1:8797/index.html#beach3d'); time.sleep(2.5)
    ok=t.js("""(async()=>{const w=ms=>new Promise(f=>setTimeout(f,ms));for(let i=0;i<60;i++){await w(250);const b=document.getElementById('beach3d');if(b&&(b.classList.contains('sb-on')||b.classList.contains('sb-flat')))return b.className+' '+i}return 'timeout '+document.getElementById('beach3d').className+(window.EV_SEA&&!!EV_SEA())})()""")
    print(ok); time.sleep(1.5); t.shot(O+'0.jpg')
    acts=["document.querySelectorAll('#beach3d [data-day]')[3].click();var r=document.querySelector('.sb-r');r.value=670;r.dispatchEvent(new Event('input'))",
          "document.querySelectorAll('#beach3d [data-mist]')[2].click()",
          "document.querySelectorAll('#beach3d [data-mist]')[0].click();document.querySelectorAll('#beach3d .sp button')[5].click();EV.scroll({top:document.querySelector('.sb-pic').getBoundingClientRect().top+pageYOffset-130,behavior:'instant'})",
          "document.querySelectorAll('#beach3d [data-view]')[2].click()"]
    for i,a in enumerate(acts,1): t.js("(()=>{%s;return 1})()"%a); time.sleep(2.2); t.shot(O+str(i)+'.jpg')
    print(t.js("""JSON.stringify([[...document.querySelectorAll('#beach3d .sb-gl button')].map(b=>b.getAttribute('aria-label')),document.querySelector('.sb-now').textContent,document.documentElement.scrollWidth])""")); print('LOG',sorted(set(t.log))[:9])
finally: t.close()

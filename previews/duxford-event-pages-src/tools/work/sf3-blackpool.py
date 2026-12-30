import sys,time,json; sys.path.insert(0,'/private/tmp/claude-501/s/563763587329/scratchpad/w/wix')
from cdp import *
m=sys.argv[1]=='m'; O='/private/tmp/claude-501/s/563763587329/scratchpad/shot/bp-'+sys.argv[1]
t=Tab(9341 if m else 9342,390 if m else 1366,844 if m else 1000,m,None)
try:
    t.cmd('Page.navigate',url='http://127.0.0.1:8797/index.html#beach3d'); time.sleep(2.5)
    print(t.js("""(async()=>{const w=ms=>new Promise(f=>setTimeout(f,ms));for(let i=0;i<80;i++){await w(250);const b=document.getElementById('beach3d');if(b&&(b.classList.contains('sb-on')||b.classList.contains('sb-flat')))return b.className+' '+i}return 'timeout'})()"""))
    top="EV.scroll({top:document.querySelector('.sb-pic').getBoundingClientRect().top+pageYOffset-130,behavior:'instant'})"
    def T(d,v): return "document.querySelectorAll('#beach3d [data-day]')[%d].click();var r=document.querySelector('.sb-r');r.value=%d;r.dispatchEvent(new Event('input'))"%(d,v)
    V=lambda i:"document.querySelectorAll('#beach3d [data-view]')[%d].click()"%i
    acts=[top,T(0,585),T(0,940),V(1)+';'+T(0,870),V(2),V(3),V(4),V(0)+";document.querySelectorAll('#beach3d [data-mist]')[2].click()","document.querySelectorAll('#beach3d [data-mist]')[0].click();document.querySelectorAll('#beach3d .sp button')[5].click();"+top]
    time.sleep(1.5)
    for i,a in enumerate(acts):
        t.js("(()=>{%s;return 1})()"%a); time.sleep(1.8); t.shot(O+str(i)+'.jpg'); print(i,t.js("document.querySelector('.sb-now').textContent"))
    print(t.js("""JSON.stringify([[...document.querySelectorAll('#beach3d .sb-gl button')].map(b=>b.getAttribute('aria-label')),document.documentElement.scrollWidth])""")); print('LOG',sorted(set(t.log))[:9])
finally: t.close()

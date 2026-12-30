import sys,time,json,base64; sys.path.insert(0,'@WORK@/wix')
from cdp import *
m=sys.argv[1]=='m'; t=Tab(9371 if m else 9372,390 if m else 1366,844 if m else 900,m,None)
try:
    for s in sys.argv[2:]:
        t.cmd('Page.navigate',url='http://127.0.0.1:8799/%s-event-pages.html#where-to-stay'%s); time.sleep(2.2)
        r=t.js("""(async()=>{const w=ms=>new Promise(f=>setTimeout(f,ms));for(let i=0;i<60;i++){await w(150);if(document.querySelector('#stayMap')&&document.querySelector('#stayMap').smReady)break}
        const B=document.getElementById('stayMap'),b=[...B.querySelectorAll('.sm-b')],bad=[],M=B.querySelector('.stm-m').getBoundingClientRect();let n=0;
        b.forEach(x=>{x.click();const L=[...B.querySelectorAll('.stm-c li>*')];n+=L.length;if(B.querySelector('.stm-p h3').textContent.length<2||!L.length)bad.push('empty');L.forEach(q=>{if(q.tagName!=='A'||!/^https?:/.test(q.href))bad.push('no link '+q.textContent)})});
        B.querySelectorAll('.stm-k button').forEach(x=>{x.click();if(x.getAttribute('aria-pressed')!=='true')bad.push('pick')});
        const R=b.map(x=>[x.querySelector('span').textContent,x.querySelector('span').getBoundingClientRect(),x.querySelector('i').getBoundingClientRect()]),h=(p,q)=>p.left<q.right-3&&q.left<p.right-3&&p.top<q.bottom-3&&q.top<p.bottom-3;
        R.forEach((p,i)=>{if(p[1].left<M.left||p[1].right>M.right)bad.push('off '+p[0]);R.forEach((q,j)=>{if(i<j&&h(p[1],q[1]))bad.push('names '+p[0]+'/'+q[0]);if(i!=j&&h(p[1],q[2]))bad.push('on pin '+p[0]+'/'+q[0])})});
        B.querySelectorAll('.stm-k button')[0].click();const s=B.querySelector('select');let say='';if(s){s.value='0';s.dispatchEvent(new Event('change'));say=B.querySelector('.stm-s').textContent}
        window.scrollTo(0,B.querySelector('.stm').getBoundingClientRect().top+scrollY-120);await w(500);const r=B.querySelector('.stm').getBoundingClientRect();
        return JSON.stringify([b.length,n,bad,say,document.documentElement.scrollWidth-innerWidth,[r.left+scrollX,r.top+scrollY,r.width,r.height]])})()""")
        a=json.loads(r); print(s,a[:5]); x,y,W,H=a[5]
        d=t.cmd('Page.captureScreenshot',format='jpeg',quality=85,clip={'x':x,'y':y,'width':W,'height':min(H,740),'scale':1}); open('../shot/ms-%s-%s.jpg'%(sys.argv[1],s),'wb').write(base64.b64decode(d['data']))
    print('LOG',sorted(set(q for q in t.log if 'EXC' in q))[:4])
finally: t.close()

# snap.py <outdir> [views...]  full page pictures of every view, desktop 1366 and phone 390, cut into readable slices
import subprocess,re,os,html,sys,json
from concurrent.futures import ThreadPoolExecutor
S='/private/tmp/claude-501/s/200433823892/scratchpad';C='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
D=S+'/'+sys.argv[1];os.makedirs(D,exist_ok=True)
t=open(S+'/share/index.html').read()
ids=sys.argv[2:] or re.findall(r'id="v-([a-z-]+)"',t); ids=list(dict.fromkeys(ids))
for kind,w,sl,cols in (("d",1366,1400,2),('m',390,1500,7)):
    def go(v):
        f=f'{S}/share/_s{kind}{v}.html'
        open(f,'w').write(f'''<!DOCTYPE html><body style="margin:0;background:#999"><iframe id=f src="index.html#{v}" style="border:0;width:{w}px;height:900px;position:absolute;left:0;top:0"></iframe><script>
setTimeout(function(){{var d=f.contentDocument,h=Math.max(d.body.scrollHeight,200);document.title=h;
f.style.height='900px';var hh=d.documentElement.scrollHeight;f.style.height=hh+'px';document.body.dataset.h=hh;document.body.dataset.sw=d.documentElement.scrollWidth}},5000);
setTimeout(function(){{var d=f.contentDocument;d.querySelectorAll('img[loading=lazy]').forEach(function(i){{i.loading='eager'}})}},5200)</script>''')
        r=subprocess.run([C,'--headless=new',f'--user-data-dir={S}/cpS{kind}{v}','--allow-file-access-from-files','--hide-scrollbars','--force-prefers-reduced-motion',f'--window-size={w if w>500 else 500},16000','--virtual-time-budget=11000',f'--screenshot={D}/{kind}-{v}.png','--dump-dom','file://'+f],capture_output=True,text=True,timeout=110).stdout
        m=re.search(r'data-h="(\d+)" data-sw="(\d+)"',r); os.remove(f)
        H,sw=(int(m.group(1)),int(m.group(2))) if m else (0,0)
        n=max(1,-(-H//sl)); n=min(n,cols*3)
        z=.47 if kind=="d" else .5
        p=f'{D}/_{kind}{v}.html'
        W=int((w*z+10)*n);HH=int(sl*z)
        open(p,'w').write('<body style="margin:0;display:flex;gap:10px;background:#f0f">'+''.join(f'<div style="flex:none;width:{w*z}px;height:{HH}px;background:url({kind}-{v}.png) 0 -{i*sl*z}px/{(w if w>500 else 500)*z}px auto no-repeat"></div>' for i in range(n)))
        subprocess.run([C,'--headless=new',f'--user-data-dir={S}/cpS{kind}{v}','--allow-file-access-from-files','--hide-scrollbars',f'--window-size={W},{HH}',f'--screenshot={D}/{kind}-{v}-sheet.png','file://'+p],capture_output=True,timeout=60)
        return kind,v,H,'WIDE %d'%sw if sw>w else ''
    with ThreadPoolExecutor(5) as e:
        for x in e.map(go,ids): print(*x,flush=True)

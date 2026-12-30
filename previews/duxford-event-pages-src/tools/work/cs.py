# cs.py out cols file... contact sheet with names
import sys,os,subprocess,html
from concurrent.futures import ThreadPoolExecutor
S='@WORK@'; out,cols=sys.argv[1],int(sys.argv[2]); fs=sys.argv[3:]; D=S+'/cat/t_'+out; os.makedirs(D,exist_ok=True)
def t(a):
    i,f=a; o=f'{D}/{i}.jpg'
    if not os.path.exists(o): subprocess.run(['sips','-s','format','jpeg','-Z','420',f,'--out',o],capture_output=True)
with ThreadPoolExecutor(6) as e: list(e.map(t,enumerate(fs)))
w=1260//cols
h='<body style="margin:0;font:13px Arial;display:flex;flex-wrap:wrap;background:#fff">'+''.join(f'<div style="width:{w}px;height:{int(w*.72)+4}px"><img src="t_{out}/{i}.jpg" style="width:{w-4}px;height:{int(w*.62)}px;object-fit:cover"><br>{html.escape(os.path.basename(f))[:22]}</div>' for i,f in enumerate(fs))
open(f'{S}/cat/{out}.html','w').write(h); H=-(-len(fs)//cols)*(int(w*.72)+4)
subprocess.run(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','--headless=new','--disable-component-update','--disable-background-networking','--no-first-run','--disable-sync','--disk-cache-size=20000000',f'--user-data-dir={S}/cpcs','--allow-file-access-from-files','--hide-scrollbars',f'--window-size=1260,{H}',f'--screenshot={S}/cat/{out}.png',f'file://{S}/cat/{out}.html'],capture_output=True)

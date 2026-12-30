"""slim.py <folder>: folds the small pictures into index.html, so the private preview has far fewer files to send. Run it after stage-any.py"""
import sys,os,re,json,base64
D='@WORK@/'+sys.argv[1]+'/'; t=open(D+'index.html').read(); n=0; tot=0
fs=sorted((os.path.getsize(os.path.join(a,f)),os.path.relpath(os.path.join(a,f),D)) for a,_,c in os.walk(D) for f in c if f.rsplit('.',1)[-1] in('webp','jpg','jpeg','png'))
for z,f in fs:
    if f.startswith(('sun-map/','home-img/ac/','traders/')): continue
    c=len(re.findall(r'(?<![\w/.-])'+re.escape(f)+r'(?![\w.])',t))
    if not c or c*z>330000 or tot+c*z*1.34>5.2e6: continue
    m={'webp':'webp','jpg':'jpeg','jpeg':'jpeg','png':'png'}[f.rsplit('.',1)[-1]]
    t=re.sub(r'(?<![\w/.-])'+re.escape(f)+r'(?![\w.])',lambda _:'data:image/%s;base64,%s'%(m,base64.b64encode(open(D+f,'rb').read()).decode()),t); os.remove(D+f); n+=1; tot+=c*z*1.34
open(D+'index.html','w').write(t)
fl=sorted(os.path.relpath(os.path.join(a,f),D) for a,_,c in os.walk(D) for f in c if not f.startswith('_'))
json.dump([{'as':f,'path':D+f} for f in fl],open(D+'../'+sys.argv[1]+'-publish.json','w'))
print(n,"folded in, page %.1f MB,"%(len(t)/1e6),len(fl),"files left"); print("\n".join(x for x in fl if not x.startswith(("home-img/ac/","traders/","sun-map/")) and not x.endswith(".js")))

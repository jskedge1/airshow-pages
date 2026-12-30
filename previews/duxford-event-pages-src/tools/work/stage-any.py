"""python3 stage-any.py <show> <folder> "<Show name in month year>": copies a built guide and every file it needs into <folder>, ready for the
private preview, and writes <folder>-publish.json, the files list for publish_files."""
import sys
SHOW,DIR,WORDS=sys.argv[1:4]
import re,os,shutil,json,subprocess
R='/Users/jackskedge/airshow-pages-repo/'; O='@WORK@/'+DIR+'/'
B='https://jskedge1.github.io/airshow-pages/'
os.makedirs(O,exist_ok=True)
t=open(R+'previews/'+SHOW+'-event-pages.html').read()
paths=set(); miss=[]
def live(p): return subprocess.run(['git','-C',R,'show','origin/main:'+p],capture_output=True)
def add(p):
    p=p.split('?')[0].split('#')[0]
    if not p: return
    if p.endswith('/') : return
    if live(p).returncode==0: paths.add(p)
    else: miss.append(p)
for x in re.findall(re.escape(B)+r'([^\s"\'<>)\\]*)',t): add(x)
# names joined to the aircraft photo folder by script
for f in os.listdir(R+'home-img/ac'):
    if f in t or os.path.splitext(f)[0] in t: paths.add('home-img/ac/'+f)
for p in paths:
    os.makedirs(os.path.dirname(O+p),exist_ok=True)
    open(O+p,'wb').write(live(p).stdout)
t=t.replace(B+'bus-routes/','@@BR@@').replace(B,'').replace('@@BR@@',B+'bus-routes/')  # bus route pages open as links, so they keep their web address
t=t.replace('duxford-event-pages-src/sun-map/','sun-map/').replace('duxford-event-pages-src/photos-'+SHOW+'/','photos/'); os.makedirs(O+'photos',exist_ok=True)
for q in [x for x in os.listdir(R+'previews/duxford-event-pages-src/photos-'+SHOW) if '/'+x in t]: shutil.copy(R+'previews/duxford-event-pages-src/photos-'+SHOW+'/'+q,O+'photos/'); paths.add('photos/'+q)
os.makedirs(O+'sun-map',exist_ok=True)
for d in [os.path.basename(x) for x in __import__('glob').glob(R+'previews/duxford-event-pages-src/photos-*') if not x.endswith('photos-'+SHOW)]:
    for q in sorted(set(re.findall(r'duxford-event-pages-src/'+d+r'/([\w-]+\.webp)',t))): shutil.copy(R+'previews/duxford-event-pages-src/'+d+'/'+q,O+'photos/'); paths.add('photos/'+q)
    t=t.replace('duxford-event-pages-src/'+d+'/','photos/')
for q in sorted(set(re.findall(r'duxford-event-pages-src/photos/([\w-]+\.webp)',t))): shutil.copy(R+'previews/duxford-event-pages-src/photos/'+q,O+'photos/'); paths.add('photos/'+q)
t=t.replace('duxford-event-pages-src/photos/','photos/')
for sd in ('seafront-3d','seafront-3d-blackpool'):
    if 'duxford-event-pages-src/'+sd+'/' not in t: continue
    t=t.replace('duxford-event-pages-src/'+sd+'/',sd+'/'); os.makedirs(O+sd,exist_ok=True)
    for q in ('three-lite.js','seafront-3d.js','model.bin','poster.webp','poster-pier.webp','poster-tower.webp','ground0.webp','ground1.webp'):
        p=R+'previews/duxford-event-pages-src/'+sd+'/'+q
        if os.path.exists(p) and (sd!='seafront-3d' or SHOW=='eastbourne' or q=='three-lite.js'): shutil.copy(p,O+sd+'/'); paths.add(sd+'/'+q)
for i in range(6): shutil.copy(R+'previews/duxford-event-pages-src/sun-map/'+SHOW+'-%d.webp'%i,O+'sun-map/'); paths.add('sun-map/'+SHOW+'-%d.webp'%i)
if not t.lstrip().lower().startswith('<!doctype'): t='<!DOCTYPE html>\n'+t
if 'claude:search' not in t:
    t=t.replace('</title>','</title><meta name="claude:search" content="A visitor guide to the '+WORDS+', with pages for tickets, travel, line-up, where to watch, photography, the day itself, places to stay and things to do. Navy, teal and red with large aircraft photos and one section bar that becomes a drop-down on a phone.">',1)
open(O+'index.html','w').write(t)
fs=[{'as':'index.html','path':O+'index.html'}]+[{'as':p,'path':O+p} for p in sorted(paths)]
json.dump(fs,open(O+'../'+DIR+'-files.json','w'))
print(len(fs),sum(os.path.getsize(f['path']) for f in fs)/1e6,'missing',miss, [p for p in paths if not re.search(r'\.(jpg|jpeg|png|webp|js|svg)$',p)])

# pictures from Wix's own store do not load in the private preview, so it carries copies
import urllib.request
O2='@WORK@/'+DIR+'/'; h=open(O2+'index.html').read(); os.makedirs(O2+'wix',exist_ok=True); us=sorted(set(re.findall(r'https://static\.wixstatic\.com/media/[^"\'\s)\\&]+',h)),key=len,reverse=True)
for u in us:
    n='wix/'+re.sub(r'[^\w.]','_',u.split('/media/')[1])[:60].rsplit('.',1)[0]+'_'+str(abs(hash(u))%997 if False else len(u))+'.jpg'
    if not os.path.exists(O2+n): open(O2+n,'wb').write(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=30).read())
    h=h.replace(u,n)
open(O2+'index.html','w').write(h); print(len(us),'wix pictures')

fl=sorted(os.path.relpath(os.path.join(a,f),O2) for a,_,c in os.walk(O2) for f in c if not f.startswith('_'))
json.dump([{'as':f,'path':O2+f} for f in fl],open('@WORK@/'+DIR+'-publish.json','w')); print(len(fl),'files, list in',DIR+'-publish.json')

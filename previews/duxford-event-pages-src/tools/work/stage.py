import re,os,shutil,json,subprocess
R='/Users/jackskedge/airshow-pages-repo/'; O='@WORK@/share/'
B='https://jskedge1.github.io/airshow-pages/'
os.makedirs(O,exist_ok=True)
t=open(R+'previews/duxford-event-pages.html').read()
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
t=t.replace('duxford-event-pages-src/sun-map/','sun-map/').replace('duxford-event-pages-src/photos/','photos/'); os.makedirs(O+'photos',exist_ok=True)
for q in os.listdir(R+'previews/duxford-event-pages-src/photos'): shutil.copy(R+'previews/duxford-event-pages-src/photos/'+q,O+'photos/'); paths.add('photos/'+q)
os.makedirs(O+'sun-map',exist_ok=True)
for q in os.listdir(R+'previews/duxford-event-pages-src/photos-duxford'): shutil.copy(R+'previews/duxford-event-pages-src/photos-duxford/'+q,O+'photos/'); paths.add('photos/'+q)
t=t.replace('duxford-event-pages-src/photos-duxford/','photos/')
for i in range(6): shutil.copy(R+'previews/duxford-event-pages-src/sun-map/duxford-%d.webp'%i,O+'sun-map/'); paths.add('sun-map/duxford-%d.webp'%i)
if not t.lstrip().lower().startswith('<!doctype'): t='<!DOCTYPE html>\n'+t
if 'claude:search' not in t:
    t=t.replace('</title>','</title><meta name="claude:search" content="A visitor guide to the Duxford air shows in 2027, with pages for tickets, travel, line-up, where to watch, photography, the day itself, places to stay and things to do. Navy, teal and red with large aircraft photos and one section bar that becomes a drop-down on a phone.">',1)
open(O+'index.html','w').write(t)
fs=[{'as':'index.html','path':O+'index.html'}]+[{'as':p,'path':O+p} for p in sorted(paths)]
json.dump(fs,open(O+'../share-files.json','w'))
print(len(fs),sum(os.path.getsize(f['path']) for f in fs)/1e6,'missing',miss, [p for p in paths if not re.search(r'\.(jpg|jpeg|png|webp|js|svg)$',p)])

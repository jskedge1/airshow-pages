"""mk.py show 'Name' date : prints sun windows for the cut out spots and photo points, and writes sun-map/<show>.json"""
import json,sys,math,re,datetime
SRC='/Users/jackskedge/airshow-pages-repo/previews/duxford-event-pages-src/'
def sun(la,lo,mins,d,off=60):
    R=math.pi/180; dt=datetime.datetime(*d)+datetime.timedelta(minutes=mins-off)
    n=(dt-datetime.datetime(2000,1,1,12)).total_seconds()/86400
    L=(280.46+.9856474*n)%360; g=((357.528+.9856003*n)%360)*R
    l=(L+1.915*math.sin(g)+.02*math.sin(2*g))*R; e=(23.439-4e-7*n)*R
    ra=math.atan2(math.cos(e)*math.sin(l),math.cos(l)); dc=math.asin(math.sin(e)*math.sin(l))
    gm=(18.697374558+24.06570982441908*n)%24; h=(gm*15+lo)*R-ra; a=la*R
    alt=math.asin(math.sin(a)*math.sin(dc)+math.cos(a)*math.cos(dc)*math.cos(h))/R
    az=(math.atan2(-math.sin(h),math.tan(dc)*math.cos(a)-math.sin(a)*math.cos(h))/R+360)%360
    return alt,az
def kind(s,f):
    if s[0]<-.833: return 'down'
    o=abs((s[1]-f+540)%360-180); return 'front' if o<=45 else 'side' if o<=90 else 'behind'
def hm(m): return '%02d:%02d'%(m//60,m%60)
def windows(la,lo,d,f,a=480,b=1260):
    out=[];p=None
    for m in range(a,b+1):
        k=kind(sun(la,lo,m,d),f)
        if k!=p: out.append([k,m,m]);p=k
        out[-1][2]=m
    return '  '.join('%s %s-%s'%(k,hm(x),hm(y)) for k,x,y in out)
def rs(la,lo,d):
    up=[m for m in range(0,1440) if sun(la,lo,m,d)[0]>=-.833]; return hm(up[0]),hm(up[-1])
if __name__=='__main__':
    show,name=sys.argv[1:3]; ds=[tuple(map(int,x.split('-'))) for x in sys.argv[3:]]
    c=json.load(open(SRC+'tools/work/airfield-cutouts.json'))[show]
    t=open(SRC+'tools/work/plan/%s.js'%show).read(); P=json.loads(t[t.index(']=')+2:].rstrip().rstrip(';'))
    for d in ds:
        print(d,'sun',rs(c['la'],c['lo'],d))
        for s in c['sp']: print('  SP',s['n'],s['f'],windows(c['la'],c['lo'],d,s['f']))
        for i,p in enumerate(P['pt'],1): print('  PT',i,p['n'],p['f'],'px',p['px'],p['py'],'off',p.get('off'),windows(c['la'],c['lo'],d,p['f']))
    c['ts']=P['ts']; c['name']=name
    c['watch']={'dial':round(c['dial']*.78),'cut':c['cut'],'view':c['view'],'pins':[dict(n=str(i),name=p['n'],x=p['x'],z=p['z'],f=p['f'],**({'out':1} if p.get('off') else {})) for i,p in enumerate(P['pt'],1)]}
    json.dump(c,open(SRC+'sun-map/%s.json'%show,'w'),indent=1,ensure_ascii=False)
    print('ts',P['ts'],'day',P['day'], 'keys',list(P))
    for p in P['pt']: print(json.dumps({k:p[k] for k in('n','who','get','tip')},ensure_ascii=False))

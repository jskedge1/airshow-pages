import json,math,collections
A=(52.0868,-0.3197); K=math.cos(A[0]*math.pi/180)
def mi(p): return ((p[1]-A[1])*K*69.17,-(p[0]-A[0])*69.1)
def warp(x,y,s=64):   # the square root of the distance, so the places close in are not on top of each other
    r=math.hypot(x,y); f=s*math.sqrt(r)/r if r else 0; return x*f,y*f
def rdp(P,e):
    if len(P)<3: return P
    a,b=P[0],P[-1]; L=math.hypot(b[0]-a[0],b[1]-a[1]) or 1e-9
    D=[abs((b[0]-a[0])*(a[1]-p[1])-(a[0]-p[0])*(b[1]-a[1]))/L if L>1e-6 else math.hypot(p[0]-a[0],p[1]-a[1]) for p in P[1:-1]]
    i=max(range(len(D)),key=D.__getitem__)
    return rdp(P[:i+2],e)[:-1]+rdp(P[i+1:],e) if D[i]>e else [a,b]
def join(ways):
    W=[list(w) for w in ways]; ch=True
    st=collections.defaultdict(list)
    while ch:
        ch=False; idx={}
        for i,w in enumerate(W):
            if w: idx.setdefault(w[0],i)
        for i,w in enumerate(W):
            if not w: continue
            j=idx.get(w[-1])
            if j is not None and j!=i and W[j]: w+=W[j][1:]; W[j]=[]; ch=True; idx={}; 
            if ch: break
    return [w for w in W if w]
out={}
def add(key,els,maxr):
    ways=[[(round(g['lat'],5),round(g['lon'],5)) for g in e['geometry']] for e in els]
    d=[]
    for w in join(ways):
        P=[warp(*mi(p)) for p in w if math.hypot(*mi(p))<maxr]
        if len(P)<2 or sum(math.hypot(b[0]-a[0],b[1]-a[1]) for a,b in zip(P,P[1:]))<14: continue
        Q=rdp(P,1.1); d.append('M'+'L'.join('%.0f %.0f'%q for q in Q))
    out[key]=d
R=json.load(open('roads.json'))['elements']; T=json.load(open('rail.json'))['elements']
for k,refs in {'A1':('A1','A1(M)'),'M1':('M1',),'A421':('A421',)}.items(): add(k,[e for e in R if e['tags'].get('ref') in refs and '_link' not in e['tags']['highway']],24)
add('rail',[e for e in T if 'East Coast' in e['tags'].get('name','') and e['tags'].get('service') is None],24)
for k,v in out.items(): print(k,len(v),sum(map(len,v)))
# one track each is enough: drop a path whose points all sit beside a longer one
def pts(d): return [tuple(map(float,q.split())) for q in d[1:].split('L')]
def near(p,Q):
    return any((lambda t:math.hypot(p[0]-a[0]-t*(b[0]-a[0]),p[1]-a[1]-t*(b[1]-a[1])))(max(0,min(1,((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/(((b[0]-a[0])**2+(b[1]-a[1])**2) or 1))))<4 for a,b in zip(Q,Q[1:]))
for k,v in out.items():
    v=sorted(v,key=len,reverse=True); keep=[]
    for d in v:
        P=pts(d)
        if not any(all(near(p,pts(q)) for p in P) for q in keep): keep.append(d)
    out[k]=''.join(keep); print(k,len(keep),len(out[k]))
json.dump(out,open('/Users/jackskedge/airshow-pages-repo/previews/duxford-event-pages-src/stay-map/shuttleworth-roads.json','w'))

import json, sys, gzip
# Packs a hand-built train page's inline DATA (Headcorn): drops DATA.hubs (the page sets it from byDay[0]),
# stores repeated text and blocks once, and field names once per shape. The page rebuilds identical data on load.
# Usage: python3 train-routes-src/pack_data.py train-routes/headcorn.html train-routes/headcorn.html
from collections import Counter
src, out = sys.argv[1], sys.argv[2]
s=open(src).read()
a=s.find('var DATA=')+len('var DATA=')
if s[a:a+2]=='/*': sys.exit('already packed: rebuild the page with the full DATA first')
d,n=json.JSONDecoder().raw_decode(s[a:])
assert s[a+n]==';'
d.pop('hubs')
J=lambda x: json.dumps(x,separators=(',',':'),ensure_ascii=False)
def b36(i):
    c='0123456789abcdefghijklmnopqrstuvwxyz'; r=''
    while True:
        r=c[i%36]+r; i//=36
        if not i: return r
# repeated subtrees
cnt=Counter()
def walk(x):
    if isinstance(x,(dict,list)):
        k=J(x)
        if len(k)>=24: cnt[k]+=1
        for v in (x.values() if isinstance(x,dict) else x): walk(v)
walk(d)
# repeated strings
scnt=Counter()
def sw(x):
    if isinstance(x,str): scnt[x]+=1
    elif isinstance(x,dict): [sw(v) for v in x.values()]
    elif isinstance(x,list): [sw(v) for v in x]
sw(d)
for x in scnt: assert x[:1] not in ('~','^','`')
strs=[k for k,c in scnt.most_common() if c>1 and len(k)>=5]
sid={k:i for i,k in enumerate(strs)}
T=[]; tid={}; K=[]; kid={}
def enc(x, top=False):
    if isinstance(x,str):
        return '^'+b36(sid[x]) if x in sid else x
    if isinstance(x,(dict,list)):
        k=J(x)
        if not top and cnt.get(k,0)>1:
            if k not in tid:
                tid[k]=len(T); T.append(None)
                T[tid[k]]=enc(x, True)
            return '~'+b36(tid[k])
        if isinstance(x,dict):
            ks=','.join(x.keys())
            if ks not in kid: kid[ks]=len(K); K.append(list(x.keys()))
            return ['`'+b36(kid[ks])]+[enc(v) for v in x.values()]
        return [enc(v) for v in x]
    return x
body=enc(d, True)
P=J({'k':K,'t':T,'s':strs,'d':body})
js=('/* timetable packed to save download: repeated text and blocks are stored once and rebuilt here (pack script: train-routes-src/pack_data.py) */\n'
    '(function(P){var K=P.k,T=P.t,S=P.s;function R(x){if(typeof x==="string"){var c=x.charAt(0);'
    'if(c==="~")return R(T[parseInt(x.slice(1),36)]);if(c==="^")return S[parseInt(x.slice(1),36)];return x;}'
    'if(Array.isArray(x)){var f=x[0];if(typeof f==="string"&&f.charAt(0)==="`"){var ks=K[parseInt(f.slice(1),36)],o={};for(var j=0;j<ks.length;j++)o[ks[j]]=R(x[j+1]);return o;}'
    'var a=new Array(x.length);for(var i=0;i<x.length;i++)a[i]=R(x[i]);return a;}'
    'return x;}return R(P.d);})('+P+')')
# escape control chars for safety inside <script>
js=js.replace('</','<\\/')
new=s[:a]+js+s[a+n:]
open(out,'w').write(new)
for name,t in [('old',s),('new',new)]:
    print(name, len(t.encode()), 'gzip', len(gzip.compress(t.encode(),6)))

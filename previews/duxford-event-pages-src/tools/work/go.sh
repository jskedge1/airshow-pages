# go.sh show folder "Words": builds both copies, stages the preview and runs every test at once
S=@WORK@; P=/Users/jackskedge/airshow-pages-repo/previews/duxford-event-pages-src; export PYTHONDONTWRITEBYTECODE=1
cd $P && python3 build.py $1 || exit 1; WIX=1 python3 build.py $1 >/dev/null || exit 1
cd $S && python3 stage-any.py $1 $2 "$3" || exit 1; sh console.sh $2
grep -o -i ".\{50\}last checked.\{30\}" $P/../$1-event-pages.html | grep -v "/\*\|nzChecked" | head -5
(python3 ifr.py $2 390 fl.js > f1$2.txt & python3 ifr.py $2 1200 im.js > f2$2.txt & python3 wix/t2.py d $1 > wd$2.txt 2>&1 & python3 wix/t2.py m $1 > wm$2.txt 2>&1 & wait)
echo "== flow"; sed -n '/"bad"/,/\]/p' f1$2.txt; head -c 300 f2$2.txt; echo "== wix"
python3 - $2 <<'Q'
import json,sys,re
for m in 'dm':
    t=open('w%s%s.txt'%(m,sys.argv[1])).read()
    try: d=json.loads(t[:t.index('\nLOG')])
    except Exception as e: print(m,'FAILED',t[-600:]); continue
    print(m,d['count'][:60],'dates',d['dates'],'dials',d['dials'],'gh',d['gh'],'lu',d['lu'],'stay',d['stay'],'back',d['back'],'cal',d['cal'],'bar',d['bar'],t[t.index('\nLOG')+4:][:300].strip())
    for v in d['views']:
        if v[4] or v[5] or not v[3].startswith('0/'): print('  look at',v)
Q

#!/usr/bin/env python3
"""Puts Chris Murgatroyd's name on his photos. Run from the repo root: python3 previews/photo-credits-src/build_credits.py [--check]
names.json lists his photos (file names without the ending). Safe to run again: it replaces what it added before."""
import json,os,re,sys
H=os.path.dirname(os.path.abspath(__file__)); rd=lambda f:open(f,encoding='utf-8',newline='').read()
names=json.loads(rd(f'{H}/names.json')); css=rd(f'{H}/credits.css').strip(); js=rd(f'{H}/credits.js').strip().replace('__NAMES__','|'.join(map(re.escape,names)))
BLOCK=f'<style id="cm-credits-css">\n{css}\n</style>\n<script id="cm-credits-js">\n{js}\n</script>\n'
SHOWS='ayr blackpool clacton cosford duxford eastbourne gransden headcorn midlands shuttleworth southport wales'.split()
PC_OLD="logo(W - 450, H - 136, 4);\n      }\n"
PC_NEW=PC_OLD+'''      /* Chris Murgatroyd's name stays on a saved postcard */
      if(img && img.complete && window.cmIs && window.cmIs(img.src)){
        var ct = '\\u00A9 Chris Murgatroyd', cy = state.style === 'band' ? H * 0.7 - 62 : state.style === 'stamp' ? H - 172 : 24;
        cx.font = '500 26px Barlow, sans-serif'; var cw = cx.measureText(ct).width + 28;
        cx.fillStyle = 'rgba(19,41,60,.78)'; cx.fillRect(W - 24 - cw, cy, cw, 42); cx.fillStyle = '#fff'; cx.fillText(ct, W - 10 - cw, cy + 30);
      }
'''
OLDER="logo(W-450,H-136,4);\n      }\n"  # five shows also hold an older copy of the postcard code, and Headcorn's page uses it
files=[p for s in SHOWS for p in (f'camping-layout/{s}.html',f'previews/{s}-new-design-src/live-source.html')]+['aircraft-a-to-z.html','spotter-cards.html','airshow-blog.html']
for f in files:
    o=t=rd(f); t=re.sub(r'<style id="cm-credits-css">.*?</script>\n','',t,flags=re.S)
    show='/' in f
    if show:
        if PC_NEW not in t: assert t.count(PC_OLD)>=1,(f,'postcard code'); t=t.replace(PC_OLD,PC_NEW)  # Duxford and Headcorn hold this code twice
        if OLDER in t and OLDER+PC_NEW[len(PC_OLD):] not in t: t=t.replace(OLDER,OLDER+PC_NEW[len(PC_OLD):])
        assert t.count('<script id="kids-js">')==1,f; i=t.index('</script>',t.index('<script id="kids-js">'))+len('</script>'); i+= t[i]=='\n'; t=t[:i]+BLOCK+t[i:]
    else: assert t.count('</body>')==1,f; t=t.replace('</body>',BLOCK+'</body>')
    print('same' if t==o else 'changed',f)
    if t!=o and '--check' not in sys.argv: open(f,'w',encoding='utf-8',newline='').write(t)

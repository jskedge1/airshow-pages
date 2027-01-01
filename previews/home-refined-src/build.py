#!/usr/bin/env python3
"""New brand home page. Words are in page.html, looks in page.css, code in page.js.
The show list, 2027 dates, runway jet and take off screen are read from the live home.html, so they stay in step.

  python3 build.py            writes ../home-refined.html (the page body, as the Wix page would load it)
  python3 build.py OUT_DIR    writes a stand alone copy with its photos, plus the menu and footer in the new look
"""
import html, json, pathlib, re, shutil, subprocess, sys
H = pathlib.Path(__file__).resolve().parent
R = H.parent.parent
GH = 'https://jskedge1.github.io/airshow-pages'
rd = lambda p: (R / p).read_text(encoding='utf-8')
live = rd('home.html')

def between(t, a, b):
    i = t.index(a); return t[i:t.index(b, i)]

data = between(live, 'var SHOWS=[', 'var TYPES=')
jet = re.search(r'<span class="jet"><img[^>]*src="(data:[^"]+)"', live).group(1)
takeoff = re.search(r'<script>\s*(\(function\(\)\{var reduce=.*?)</script>', live, re.S).group(1)
jumps = re.search(r'<script>\s*(/\* jump links:.*?)</script>', live, re.S).group(1)
pips = json.loads(subprocess.check_output(['node', '-e', '''
const m=require(process.argv[1]);const t={hello:"Pip waving hello",map:"Pip holding a map",point:"Pip pointing the way"};
console.log(JSON.stringify(Object.fromEntries(Object.keys(t).map(p=>[p,m.svg({pose:p,title:t[p]})]))))''', str(R / 'pip/mascot.js')]))

body = (H / 'page.html').read_text().replace('RUNWAYJET', jet)
body = re.sub(r'PIP:(\w+)', lambda m: pips[m[1]], body)
css = (H / 'page.css').read_text() + rd('pip/pip-anim.css')
js = (H / 'page.js').read_text().replace('/*SHOWDATA*/', data)
FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;800&family=Barlow:wght@400;500;600;700;800&family=Share+Tech+Mono&display=swap" rel="stylesheet">'

if len(sys.argv) == 1:
    b = body.replace('IMG/', GH + '/').replace('%GH%', GH)
    b = re.sub(r'<img (?=src="https)', '<img loading="lazy" ', b)
    head = between(live, '<title>', '<!--')
    out = f'<!DOCTYPE html>\n<html lang="en-GB">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n{head}<meta name="robots" content="noindex">\n{FONTS}\n<style>\n{css}</style>\n</head>\n<body>\n{b}\n<script>\n{js}</script>\n<script>\n{takeoff}</script>\n<script>\n{jumps}</script>\n<script src="{GH}/mobile-look.js" defer></script>\n</body>\n</html>\n'
    (H.parent / 'home-refined.html').write_text(out)
    print('home-refined.html', len(out)); sys.exit()

# ---- stand alone copy
from PIL import Image
O = pathlib.Path(sys.argv[1]); (O / 'img').mkdir(parents=True, exist_ok=True)
def photo(m):
    p = m[1]; n = pathlib.Path(p).stem
    if p.endswith('.svg'):
        shutil.copy(R / p, O / 'img' / (n + '.svg')); return f'img/{n}.svg'
    im = Image.open(R / p).convert('RGB'); w = 1800 if re.search(r'hero|band|riat-f16', n) else 1200
    if im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(O / 'img' / (n + '.webp'), quality=80); return f'img/{n}.webp'
b = re.sub(r'IMG/([\w./-]+)', photo, body).replace('%GH%', GH)
shutil.copy(R / 'brand/ukag-header-logo.png', O / 'img/logo.png')
doors = json.loads(subprocess.check_output(['node', '-e', 'console.log(JSON.stringify(eval(process.argv[1])))', between(rd('menu/five-doors.js'), '[\n    {n:', ';\n\n  var CSS')]))
S = 'https://www.ukairshowguide.co.uk'; e = html.escape
menu = ''
for d in doors:
    g = ''.join(f'<div><h3>{e(t)}</h3><ul>' + ''.join(f'<li><a href="{S}{e(l[1])}">{e(l[0])}' + (f'<small>{e(l[2])}</small>' if len(l) > 2 else '') + '</a></li>' for l in ls) + '</ul></div>' for t, ls in d['groups'])
    f = d['f']
    menu += f'<details name="mh"><summary>{e(d["n"])}</summary><div class="mg">{g}<a class="ft1" href="{S}{f[3]}"><small style="color:var(--pale)">{e(f[0])}</small><b>{e(f[1])}</b><span>{e(f[2])}</span><em>{e(f[4])}</em></a></div></details>'
top = f'<header class="mh nv"><a href="#top"><img src="img/logo.png" alt="UK Airshow Guide home"></a><button class="mb" type="button" aria-expanded="false" aria-controls="mnav">Menu</button><nav id="mnav" aria-label="Site menu">{menu}</nav><a class="prof" href="{S}/my-profile">My Profile</a></header>'
ft = rd('footer.html'); foot = between(ft, '<div class="in main">', '</footer>')
foot = foot.replace('class="tabs"', 'class="ftabs"').replace('class="riat"', 'class="riatl"').replace(GH + '/brand/ukag-header-logo.png', 'img/logo.png')
# the small print sits in the footer block itself, under the page list (Jack, 26 Dec 2026)
i = foot.index('<div class="base">'); small = re.sub(r'\s+$', '', foot[i:]); head = foot[:i].rstrip()
assert head.endswith('</div>') and small.endswith('</div>')
foot = head[:-6] + small.replace('<div class="in">', '<div>') + '\n  </div>\n'
foot = f'<footer class="ft nv" aria-label="Site map"><svg class="trail" viewBox="0 0 1424 260" preserveAspectRatio="none" aria-hidden="true"><path d="M240,226 C700,222 1100,160 1424,30 C1100,176 700,236 240,226Z" fill="#D74949"/><path d="M290,238 C730,234 1115,172 1424,42 C1115,188 730,248 290,238Z" fill="#fff"/><path d="M340,248 C760,244 1130,184 1424,54 C1130,200 760,257 340,248Z" fill="#007CF5"/><path d="M390,257 C790,253 1145,196 1424,66 C1145,212 790,264 390,257Z" fill="#32B4AF"/></svg>{foot}</footer>'
extra = '''
(function(){var b=document.querySelector('.mb'),n=$('mnav');b.onclick=function(){b.setAttribute('aria-expanded',n.classList.toggle('show'))};
document.addEventListener('click',function(e){if(!e.target.closest('.mh details'))all('.mh details[open]').forEach(function(d){d.open=false})});
document.addEventListener('keydown',function(e){if(e.key==='Escape')all('.mh details[open]').forEach(function(d){d.open=false;d.firstChild.focus()})});
var t=all('.ftabs button');function show(x,f){t.forEach(function(q){var on=q===x;q.setAttribute('aria-selected',on);q.tabIndex=on?0:-1;$(q.getAttribute('aria-controls')).hidden=!on});if(f)x.focus()}
t.forEach(function(x,i){x.onclick=function(){show(x)};x.onkeydown=function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();show(t[(i+d+t.length)%t.length],1)}}})})();
'''
top, b, foot = [re.sub(r'target="_top"', 'target="_blank" rel="noopener"', x) for x in (top, b, foot)]
js2 = js.replace("TOP='_top'", "TOP='_blank'") + extra
# the site's fixed header is ours here, so jump links stop below it
jumps2 = jumps.replace("document.getElementById('ukag')", "document.querySelector('.mh')")
search = 'A full home page design for UK Airshow Guide. It has a photo slideshow with a countdown to any show, a departures board with filters for every featured 2027 airshow, a mascot section, budget calculators, planning guides, transport, a planner sign up and a site footer. Navy, teal and amber with bold condensed capitals and large aircraft photos. Also a website mock-up or landing page.'
(O / 'index.html').write_text(f'<!DOCTYPE html>\n<html lang="en-GB">\n<head>\n<meta charset="utf-8">\n<title>New home page preview</title>\n<meta name="claude:search" content="{search}">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n{FONTS}\n<link rel="stylesheet" href="style.css">\n</head>\n<body>\n{top}\n{b}\n{foot}\n<script src="page.js"></script>\n<script src="takeoff.js"></script>\n</body>\n</html>\n')
(O / 'style.css').write_text(css + (H / 'chrome.css').read_text())
(O / 'page.js').write_text(js2); (O / 'takeoff.js').write_text(takeoff + jumps2)
print('stand alone copy in', O)

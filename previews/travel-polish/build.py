#!/usr/bin/env python3
"""Test copies of live pages with the travel polish on top. The live pages are only read, never written.

  python3 build.py              writes duxford.html and getting-there.html here
  python3 build.py FOLDER       also writes a stand-alone copy of each in FOLDER/<name>, with its pictures and scripts
"""
import os, re, shutil, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(HERE + '/../..')
SITE = 'https://jskedge1.github.io/airshow-pages/'
PAGES = {
    'duxford': ('camping-layout/duxford.html', 'Duxford page test', 'Same layout as your live page, with the polish on Getting there and the buttons.', "document.getElementById('t-travel').click()",
                'A test copy of the Duxford Air Shows visitor page with its own layout kept and a light polish. The travel tabs for train, bus, coach, road, parking and taxis each wear their own colour with a small vehicle, and the buttons have a clearer shape and hover. A strip at the top swaps between the polished look and the page as it is live now, to compare.'),
    'getting-there': ('first-airshow-getting-there.html', 'Getting there guide preview', 'Same layout as your live guide, with the polish on the boxes and buttons.', '',
                      'A test copy of the Getting there guide for UK airshows with its own layout kept and a light polish. It covers driving or public transport, park and ride, parking on site, trains and buses, a five minute check and taxis, beside a travel plan that ticks things off. A strip at the top swaps between the polished look and the guide as it is live now, to compare.'),
}
BAR = '''<style>.tp-test{position:relative;z-index:50;display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;justify-content:center;background:#FFC23A;color:#13293C;font:600 16px/1.4 Barlow,Arial,sans-serif;padding:9px 16px}.tp-test button{border:0;border-radius:0;background:#fff;color:#13293C;font:700 16px/22px Barlow,Arial,sans-serif;padding:9px 16px;cursor:pointer}.tp-test button[aria-pressed=true]{background:#13293C;color:#fff}.tp-test button:focus-visible{outline:3px solid #13293C;outline-offset:2px}.tp-test span.g{display:flex}#pageHeight{display:none!important}</style>
<div class="tp-test"><span>%s</span><span class="g" role="group" aria-label="Compare"><button type="button" id="tpOn" aria-pressed="true">Polished</button><button type="button" id="tpOff" aria-pressed="false">Live now</button></span>%s</div>
<script>['tpOn','tpOff'].forEach(function(i){document.getElementById(i).onclick=function(){window.TravelPolish&&TravelPolish.on(i==='tpOn');tpOn.setAttribute('aria-pressed',i==='tpOn');tpOff.setAttribute('aria-pressed',i!=='tpOn')}});</script>'''

def page(name, script):
    src, title, note, jump, about = PAGES[name]
    t = open(f'{REPO}/{src}', encoding='utf8').read()
    go = f'<button type="button" onclick="{jump}">Go to Getting there</button>' if jump else ''
    t = re.sub(r'<title>.*?</title>', lambda m: f'<title>{title}</title>\n<meta name="claude:search" content="{about}">\n<meta name="robots" content="noindex">', t, count=1, flags=re.S)
    m = re.search(r'<body[^>]*>', t); t = t[:m.end()] + '\n' + BAR % (note, go) + t[m.end():]
    tag = f'<script src="{script}" defer></script>\n'
    return t.rstrip() + '\n' + tag  # at the very end: some pages have the word </body> inside a script

def alone(name, out):
    """the page, its scripts and its pictures in one folder, for places that can't reach the live site's files"""
    shutil.rmtree(out, ignore_errors=True); os.makedirs(out)
    todo, done, short = [], set(), {}
    def take(f):
        if not os.path.isfile(f'{REPO}/{f}'): return None
        if f not in done:
            done.add(f); todo.append(f)
            if re.search(r'\.(webp|jpe?g|png|mp3)$', f) and not f.startswith('home-img/ac/'): short[f] = f'i/{len(short) + 1}' + os.path.splitext(f)[1]
        return short.get(f, f)
    files = re.compile(re.escape(SITE) + r'([\w./-]+\.(?:webp|jpe?g|png|svg|js|css|mp3|json|woff2))')
    folders = re.compile(re.escape(SITE) + r'([\w./-]*-img/(?:[\w-]+/)*)(?=[\'"`])')
    def whole(m):
        d = f'{REPO}/{m[1]}'
        if not os.path.isdir(d): return m[0]
        for x in sorted(os.listdir(d)):
            if x.endswith(('.webp', '.png', '.jpg', '.svg')) and os.path.getsize(d + x) < 60000: take(m[1] + x)
        return m[1]
    local = lambda t: files.sub(lambda m: take(m[1]) or m[0], folders.sub(whole, t)).replace('target="_top"', 'target="_blank" rel="noopener"')
    t = local(page(name, 'travel-polish.js'))
    for n, u in enumerate(sorted(set(re.findall(r'(?:src="|url\([\'"]?)(https://static\.wixstatic\.com/media/[^"\'\s)<>]+\.(?:jpe?g|png|webp))', t))), 1):  # pictures kept in Wix
        to = f'i/w{n}' + os.path.splitext(u)[1]; os.makedirs(f'{out}/i', exist_ok=True)
        if subprocess.run(['curl', '-sSf', '-m', '20', '-o', f'{out}/{to}', u]).returncode == 0: t = t.replace(u, to)
    open(f'{out}/index.html', 'w', encoding='utf8').write(t)
    shutil.copy(f'{HERE}/travel-polish.js', out)
    while todo:
        f = todo.pop(); to = f'{out}/{short.get(f, f)}'; os.makedirs(os.path.dirname(to), exist_ok=True)
        if f.endswith(('.js', '.css')):
            t = local(open(f'{REPO}/{f}', encoding='utf8').read()); open(to, 'w', encoding='utf8').write(t)
        else: shutil.copy(f'{REPO}/{f}', to)
    print(name, sum(len(x) for _, _, x in os.walk(out)), 'files')

for n in PAGES:
    with open(f'{HERE}/{n}.html', 'w', encoding='utf8') as f: f.write(page(n, 'travel-polish.js'))
    if len(sys.argv) > 1: alone(n, f'{sys.argv[1]}/{n}')

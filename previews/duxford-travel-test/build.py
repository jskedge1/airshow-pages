#!/usr/bin/env python3
"""Test copy of the live Duxford page with Airshow Travel as its Getting there section.

Reads camping-layout/duxford.html (never writes it) and makes:
  previews/duxford-travel-test/index.html      the test page
  previews/airshow-travel/shows/duxford.js     the travel words for the section, checked against the live page
With a folder name it also writes a stand-alone copy there, with every picture beside it:
  python3 build.py /some/folder
"""
import json, os, re, subprocess, sys, shutil
from bs4 import BeautifulSoup
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(HERE + '/../..'); AT = REPO + '/previews/airshow-travel'
SITE = 'https://jskedge1.github.io/airshow-pages/'
live = open(REPO + '/camping-layout/duxford.html', encoding='utf8').read()
A = '<section class="panel flush" id="travel" role="tabpanel" aria-labelledby="t-travel" hidden>'
assert live.count(A) == 1
start = live.index(A) + len(A); end = live.index('</section>', live.index('<div style="height:88px"></div>', start))
old = live[start:end]
soup = BeautifulSoup(old, 'html.parser')
tx = lambda e: re.sub(r'\s+', ' ', e.get_text(' ')).strip()
one = lambda s: tx(soup.select_one(s))

# the shared travel data for this show
show = json.loads(subprocess.run(['node', '-e', 'global.window={};require(process.argv[1]);console.log(JSON.stringify(window.TRAVEL.find(t=>t.k==="duxford")))', AT + '/travel-data.js'], capture_output=True, text=True, check=True).stdout)

# every way in, read from the page's own topic list so the words, prices and links are always the live ones
raw = json.loads(subprocess.run(['node', HERE + '/topics.js', REPO + '/camping-layout/duxford.html'], capture_output=True, text=True, check=True).stdout)
plain = lambda s: re.sub(r'\s+', ' ', BeautifulSoup(str(s), 'html.parser').get_text(' ')).strip()
norm = lambda s: re.sub(r'[^a-z0-9]+', ' ', plain(s).lower()).strip()
ways = {w['id']: w for l in show['m'].values() for w in l}
off = {}
for o in raw['topics']:
    w = ways[o['id']]  # stops here if the page gains a way in that the section doesn't have
    w.update(n=o['name'], s=plain(o['sub']), x=plain(o['text']), a=plain(o.get('arrive', '')), h=plain(o.get('walk', '')), w=plain(o.get('warn', '')), p=o['place'])
    if o.get('route'): w['r'] = [[plain(x) for x in s[:3]] for s in o['route']]
    if o.get('meta'): w['m'] = [[plain(a), plain(b)] for a, b in o['meta']]
    shown = norm(json.dumps([w.get('d'), w.get('v')], ensure_ascii=False))
    more = [[plain(x[0]), plain(x[1])] for x in o.get('areas', []) if norm(x[1]) not in shown and norm(x[0]) not in shown]
    if more: w['d'] = (w.get('d') or []) + more
    if 'SHUTTLE' in o.get('timesHtml', ''): w['t'] = [dict(t='Free shuttle to Duxford', g=raw['out'], r=[], n='From Cambridge station, stand 5, at the big Air Shows. These are the 2026 times.'), dict(t='Free shuttle back', g=raw['back'], r=[], n='From IWM Duxford to Cambridge station. These are the 2026 times.')] + w['t']
    if o.get('off'): off[o['id']] = [plain(o['off'][0]), o['off'][1]]
save = []
for d in soup.select('.nss-dr'):
    b = tx(d.b).replace(' | ', ', '); save.append([b, tx(d.p)])
q = soup.select_one('.arrive-photo img'); iwm = soup.select_one('.gt-status a')
extra = dict(
    lead=one('.gt-hero .lead'), first=[b['data-topic'] for b in soup.select('.gt-hero .btns .btn')],
    photo=[SITE + 'camping-layout/img/p-4f31792c651aed.webp', 'A Curtiss P-40 Warhawk with a shark mouth taxiing out at Duxford'],
    queue=[q['src'], q['alt']], arrive=one('.arrive-note'), side=one('.side-note'), save=save, off=off,
    iwm=[tx(iwm).replace(' ↗', ''), iwm['href']],
    route={'rail-shuttle': ['Train route details', re.search(r'class="tr-btn" href="([^"]+)"', live)[1]]},
    hand=['Need a hand on the day?', 'If you use a wheelchair, a mobility scooter or just need step free routes, I have put the accessible ways in all in one place.', 'Accessible arrival', 'park-blue'],
    # the board gives the last train from Cambridge; the page's own shuttle details say the shuttle stops long before it
    pre={'rail-shuttle': 'The free shuttle back to Cambridge stops much earlier. The last one left at 18:30 in 2026.'})
assert 'with the last at 18:30' in live
os.makedirs(AT + '/shows', exist_ok=True)
data = '/* Made by previews/duxford-travel-test/build.py from the live Duxford page. Don\'t edit by hand. */\n(window.AT_SHOW=window.AT_SHOW||{}).duxford=' + json.dumps(dict(show=show, extra=extra), ensure_ascii=False, separators=(',', ':')) + ';\n'
open(AT + '/shows/duxford.js', 'w', encoding='utf8').write(data)

# the old section stays in the page, hidden, because other parts of the page's scripts still read it
new = '\n  <airshow-travel show="duxford"></airshow-travel>\n  <div class="at-old" hidden aria-hidden="true">' + old + '</div>\n'
page = live[:start] + new + live[end:]
page = page.replace('</head>', '<meta name="robots" content="noindex">\n<style>.at-old,.at-old *{display:none!important}#pageHeight{display:none!important}.at-test{position:relative;z-index:50;display:flex;flex-wrap:wrap;gap:8px 18px;align-items:center;justify-content:center;background:#FFC23A;color:#13293C;font:600 17px/1.4 Barlow,Arial,sans-serif;padding:9px 16px}.at-test button{border:0;border-radius:12px 12px 0 0;background:#13293C;color:#fff;font:700 16px/22px Barlow,Arial,sans-serif;padding:9px 16px 11px;cursor:pointer}.at-test button:hover{background:#BF3636}</style>\n</head>', 1)
bar = '<div class="at-test"><span>Test copy of the Duxford page. Only Getting there has changed.</span><button type="button" onclick="document.getElementById(\'t-travel\').click()">Go to Getting there</button></div>'
m = re.search(r'<body[^>]*>', page); page = page[:m.end()] + '\n' + bar + page[m.end():]
page = re.sub(r'<title>.*?</title>', '<title>Duxford page test</title>\n<meta name="claude:search" content="A test copy of the Duxford Air Shows visitor page with the Airshow Travel look as its Getting there and parking section. It has a journey planner that takes a town, postcode or station, ring tabs for train, bus, coach, park and ride, driving, walking, taxis and flying in, shuttle times, a saved travel plan, parking, last trains home, prices and questions. The rest of the show page is unchanged.">', page, count=1, flags=re.S)
def finish(base):
    return page.replace('</body>', f'<script src="{base}embed.js" defer></script>\n</body>', 1) if '</body>' in page else page + f'\n<script src="{base}embed.js" defer></script>\n'
open(HERE + '/index.html', 'w', encoding='utf8').write(finish('../airshow-travel/'))
print('test page written', len(page))

if len(sys.argv) > 1:
    out = sys.argv[1]; shutil.rmtree(out, ignore_errors=True); os.makedirs(out)
    miss = set(); todo = ['index.html']; done = set(); name = {}  # pictures get short names in one folder
    def take(m):
        f = m[1]
        if not os.path.isfile(f'{REPO}/{f}'): miss.add(f); return m[0]
        if f not in done:
            done.add(f); todo.append(f)
            if re.search(r'\.(webp|jpe?g|png)$', f) and not f.startswith('home-img/ac/'): name[f] = f'i/{len(name) + 1}' + os.path.splitext(f)[1]
        return name.get(f, f)
    pat = re.compile(re.escape(SITE) + r'([\w./-]+\.(?:webp|jpe?g|png|svg|js|css|mp3|mp4|json|woff2))')
    folder = re.compile(re.escape(SITE) + r'([\w./-]*-img/(?:[\w-]+/)*)(?=[\'"`])')  # a folder the page adds file names to
    def whole(m):
        d = f'{REPO}/{m[1]}'
        if not os.path.isdir(d): return m[0]
        for x in os.listdir(d):
            if os.path.isfile(d + x) and x.endswith(('.webp', '.png', '.jpg', '.svg')) and os.path.getsize(d + x) < 60000: take(re.match(r'(.*)', m[1] + x))
        return m[1]
    def local(t): return pat.sub(take, folder.sub(whole, t)).replace('target="_top"', 'target="_blank" rel="noopener"')
    while todo:
        f = todo.pop(); src = finish('at/') if f == 'index.html' else None
        if src is None and not f.endswith(('.js', '.css')): g = f'{out}/{name.get(f, f)}'; os.makedirs(os.path.dirname(g), exist_ok=True); shutil.copy(f'{REPO}/{f}', g); continue
        os.makedirs(os.path.dirname(f'{out}/{f}') or out, exist_ok=True)
        t = local(src if src is not None else open(f'{REPO}/{f}', encoding='utf8').read()); open(f'{out}/{f}', 'w', encoding='utf8').write(t)
    for f in ['embed.js', 'embed.css', 'page.css', 'travel-engine.js', 'stations-all.js', 'boxes.js', 'kit.js', 'core.js', 'shows/duxford.js', 'img/jet.webp', 'img/red-arrow.webp', 'img/hawk-top.webp']:
        os.makedirs(os.path.dirname(f'{out}/at/{f}'), exist_ok=True)
        if f.endswith('duxford.js'): todo = []; t = local(open(f'{AT}/{f}', encoding='utf8').read()); open(f'{out}/at/{f}', 'w', encoding='utf8').write(t); [shutil.copy(f'{REPO}/{x}', f'{out}/{name.get(x, x)}') for x in todo]
        else: shutil.copy(f'{AT}/{f}', f'{out}/at/{f}')
    n = sum(len(x) for _, _, x in os.walk(out)); size = sum(os.path.getsize(os.path.join(d, x)) for d, _, x in os.walk(out) for x in x)
    print('stand-alone copy:', n, 'files', round(size / 1e6, 1), 'MB; not found:', sorted(miss)[:8])

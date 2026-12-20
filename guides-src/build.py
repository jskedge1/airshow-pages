#!/usr/bin/env python3
"""Put the shared look (guide.css) on the planning guides.

Run:  python3 guides-src/build.py
The words live in the page files themselves (first-airshow-*.html), so edit those directly and the edits are kept.
This script only swaps the styles, and the first time it meets an old page it converts the header and closing blocks.
Running it again is safe."""
import re, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
GH = 'https://jskedge1.github.io/airshow-pages/'; W = 'https://static.wixstatic.com/media/'; S = 'https://www.ukairshowguide.co.uk/'
def wix(i, w=900, h=700): return f'{W}{i}/v1/fill/w_{w},h_{h},al_c,q_80,enc_jpg/x.jpg'

# slug: (name, one line, photo, alt)
GUIDES = {
 'planning-your-first-airshow': ('Your first airshow', 'Start here if you have never been to a show', wix('a0546b_044ac52078dd4636bf5ad34f50a2340b~mv2.jpg')),
 'first-airshow-which-show': ('Which airshow suits you?', 'Military, historic or seaside', wix('a0546b_6318c6cacde542729bf34a45d822fd5e~mv2.jpg')),
 'first-airshow-weather': ('Weather and will it fly?', 'What happens when the cloud comes in', wix('a0546b_1e05ca5a48c94b7fbbd0663e74650a3c~mv2.jpg')),
 'first-airshow-what-to-pack': ('What to pack', 'Top ten lists for every kind of show', wix('a0546b_1151667041d0440c8aa24e7dde623691~mv2.jpeg')),
 'first-airshow-accommodation': ('Places to stay', 'Hotels, camping and the night before', wix('a0546b_d64f9d091e124c7d8ccaa4738b6e6482~mv2.jpg')),
 'airshow-questions': ('Questions and answers', 'Chairs, dogs, tickets and more', GH + 'camping-hub-img/hero-flyby.jpg'),
 'first-airshow-getting-there': ('Getting there', 'Parking, park and ride and the queue to leave', wix('a0546b_3c1eab6498104cc1848afa1f5d6ee0ca~mv2.jpg')),
 'airshow-public-transport': ('Public transport', 'Trains, buses and coaches by show', GH + 'visitor-guides-img/transport-greater-anglia.webp'),
 'airshow-security': ('Security and bag searches', 'How the checks work and what gets through', GH + 'camping-layout/img/p-f70c2586f4f574.webp'),
 'first-airshow-where-to-watch': ('Where to watch', 'Crowd line, enclosures and photo spots', wix('a0546b_9bab7e54680b4633952dccf9fe39b066~mv2.jpg')),
 'first-airshow-on-the-day': ('On the day', 'Arriving, the static show and the flying', GH + 'camping-layout/img/f4d94c722f69bb6e.webp'),
 'first-airshow-safety': ('Safety and show rules', 'What is and is not allowed', GH + 'visitor-guides-img/safety-crowd-fence.webp'),
 'foodanddrinkatairshows': ('Food and drink', 'What is on offer and what to bring', wix('a0546b_2c76345e206e42548daf20ac1178ffa5~mv2.jpg')),
 'visitorplanningguides': ('All 13 planning guides', 'The whole day, stop by stop', wix('a0546b_927a8c5ccba741f88fa74f4429ee5f3b~mv2.jpg')),
}
PAGES = 'which-show weather what-to-pack accommodation getting-there where-to-watch on-the-day safety'.split()

def tile(slug, lead):
    n, d, p = GUIDES[slug]
    return (f'<a class="g-tile" href="{S}{slug}" target="_top"><img src="{p}" alt="" loading="lazy">'
            f'<span><small>{lead}</small><b>{n}</b><small>{d}</small><em>Read more &rarr;</em></span></a>')

def label(a):
    a = a[0] + a[1:].lower()
    for n in ('Red Arrows', 'RIAT', 'Blue Badge', 'RAF'): a = re.sub(n, n, a, flags=re.I)
    return a

def header(s):
    h = re.search(r'(?s)<header class="(?:cover|hd).*?</header>', s)[0]
    g = lambda p, d='': (re.search(p, h) or [0, d])[1]
    img = g(r'(?s)class="bgimg".*?src="([^"]+)"')
    img = re.sub(r'w_\d+,h_\d+', 'w_1800,h_1000', img)
    pos = g(r'(?s)class="bgimg".*?style="([^"]*object-position[^"]*)"')
    name = g(r'(?s)class="crumb.*?<b>(.*?)</b>')
    h1 = re.sub(r'</?span[^>]*>', '', g(r'(?s)<h1[^>]*>(.*?)</h1>')).strip()
    h1 = re.sub(r'\s*<br\s*/?>\s*', ' ', h1)
    facts = re.findall(r'(?s)<span class="l">(.*?)</span>\s*<span class="v">(.*?)</span>', h)
    fx = ''.join(f'<li><span>{label(a)}</span><b>{b}</b></li>' for a, b in facts)
    return f'''<header class="g-head">
<div class="g-photo" aria-hidden="true"><img src="{img}" alt=""{f' style="{pos}"' if pos else ''}></div>
<div class="g-wrap">
<div class="g-crumb"><a href="{S}" target="_top">Home</a><span>/</span><a href="{S}visitorplanningguides" target="_top">Planning guides</a><span>/</span><b>{name}</b></div>
<span class="g-stop">{g(r'class="banner[^"]*">([^<]+)')}</span>
<h1>{h1}</h1>
<p class="g-sub">{g(r'(?s)<p class="sub[^"]*">(.*?)</p>')}</p>
<p class="g-lead">{g(r'(?s)<p class="lead[^"]*">(.*?)</p>')}</p>
<ul class="g-facts" aria-label="Key details">{fx}</ul>
</div>
</header>'''

def convert(s):
    s = re.sub(r'(?s)<header class="(?:cover|hd).*?</header>', lambda m: header(s), s, 1)
    s = re.sub(r'<p class="cap">.*?</p>', '', s)  # no captions on photos (Jack, 12 Dec 2026)
    s = re.sub(r'(?s)(<body[^>]*>)', r'\1\n<div class="g-page">', s, 1)
    s = s.replace('<main class="wrap">', '<main class="g-wrap g-main">', 1)
    s = s.replace('<div class="strip"><div class="wrap">', '<div class="strip"><div class="g-wrap">', 1)
    s = re.sub(r'(?s)<div class="secbtn">.*?</button>\s*</div>', '', s, 1)
    s = re.sub(r'<div id="hh"[^>]*></div>|<div class="hh"[^>]*></div>', '', s)
    # every section starts open, so the advice is on the page and not behind a button
    s = s.replace('<section class="sec" ', '<section class="sec open" ')
    s = re.sub(r'(<button class="bar"[^>]*aria-expanded=")false', r'\1true', s)
    s = s.replace('<span class="tog"><i>+</i><span>Open</span></span>', '<span class="tog"><i>−</i><span>Close</span></span>')
    s = s.replace('<h2>Our view</h2>', '<h2>My view</h2>')
    np = re.search(r'(?s)<div class="nextprev">.*?</div>', s)
    if np:
        a, b = re.findall(r'href="https://www\.ukairshowguide\.co\.uk/([^"]+)"', np[0])[:2]
        s = s.replace(np[0], f'<section class="g-next"><h2>Keep reading</h2><div class="g-tiles">{tile(b, "Next stop")}{tile(a, "Previous stop")}{tile("visitorplanningguides", "Every stop")}</div></section>')
    i = s.rindex('</main>') + 7
    return s[:i] + '\n</div>' + s[i:]

def weather(s):
    """The weather guide had its own switch layout: six chapters, one shown at a time. Make them ordinary sections."""
    tabs = {'shape': 'Rain and cloud', 'tool': 'Will it fly today?', 'limits': 'Pilot limits', 'airfield': 'The airfield', 'warbirds': 'Warbird shows', 'positives': 'Good side of grey days'}
    nav = '<nav class="tabsbar" aria-label="Sections on this page"><div class="tabs">' + ''.join(f'<a href="#{k}">{v}</a>' for k, v in tabs.items()) + '</div></nav>\n<div class="strip"><div class="wrap"><button type="button" id="openall">Open all sections</button><button type="button" id="closeall">Close all sections</button><span id="seccount"></span></div></div>\n<main class="wrap">'
    s = re.sub(r'(?s)<nav class="tabnav.*?</nav>', lambda m: nav, s, 1)
    s = re.sub(r'(?s)<div class="sidefly">.*?(?=<section class="ch)', '', s, 1)
    def bar(m):
        i, t, d = m[1], m[2], m[3]
        return (f'<section class="sec" id="{i}">\n<button class="bar" type="button" aria-expanded="false" aria-controls="{i}-body">\n<span><h2>{t}</h2><p>{d}</p></span>\n'
                f'<span class="tog"><i>+</i><span>Open</span></span>\n</button>\n<div class="body" id="{i}-body"><div class="inner">')
    s = re.sub(r'(?s)<section class="ch[^"]*" id="(\w+)"><div class="wrap">\s*<div class="sg-head">.*?<h2>(.*?)</h2><p>(.*?)</p>.*?<div class="bd sg-body">', bar, s)
    s = re.sub(r'(?s)</div>\s*<div class="sg-next">.*?</div>\s*</div></section>(?:</div>)?', '</div></div>\n</section>', s)
    s = s.replace('<div class="wrap endwrap">', '', 1)
    s = re.sub(r'(?s)(<p class="small">Independent.*?</p>)\s*</div>', r'\1\n</main>', s, 1)
    s = re.sub(r'(?s)<div class="pn">.*?</a></div>', '<div class="nextprev"><a href="https://www.ukairshowguide.co.uk/first-airshow-which-show"></a><a href="https://www.ukairshowguide.co.uk/first-airshow-what-to-pack"></a></div>', s, 1)
    # the tool repeated its own title and a "new" tag under the section title
    s = re.sub(r'<span class="(?:tag|banner)[^"]*">New planning tool</span>\s*', '', s)
    s = re.sub(r'<h1>Will it fly today\?</h1>|<h1>(?:<[^>]+>|Will it|fly today\?|\s)+</h1>', '', s)
    s = s.replace('<h2>Our View</h2>', '<h2>Our view</h2>').replace('<h3>Useful Links</h3>', '<h3>Useful links</h3>')
    # the page's own switch script goes, the shared guide script comes in
    old = [m for m in re.findall(r'(?s)<script>.*?</script>', s) if "querySelector('.chap')" in m][0]
    new = [m for m in re.findall(r'(?s)<script>.*?</script>', open(os.path.join(ROOT, 'first-airshow-safety.html')).read()) if '#secmenu\'' in m or 'secmenu' in m][0]
    return s.replace(old, new)

css = open(os.path.join(HERE, 'guide.css')).read()
for p in PAGES:
    f = os.path.join(ROOT, f'first-airshow-{p}.html'); s = open(f).read()
    if 'class="g-page"' not in s:
        head, rest = s.split('</head>', 1)
        head = re.sub(r'(?s)<style[^>]*>.*?</style>\s*', '', head)
        s = head + '<style id="guide-look"></style>\n</head>' + rest
        if p == 'weather':
            def keep(m):  # the sky drawing, tool and photo grid keep their own styles, without capitals or wide spacing
                if not re.search(r'#wif|\.shapes|\.vgal', m[0]): return m[0] if 'guide-look' in m[0] else ''
                return re.sub(r'letter-spacing:[^;}]+', 'letter-spacing:0', re.sub(r'text-transform:\s*uppercase', 'text-transform:none', m[0]))
            s = weather(re.sub(r'(?s)<style[^>]*>.*?</style>', keep, s))
        else:
            s = re.sub(r'(?s)<style(?! id="guide-look")[^>]*>.*?</style>', '', s)
        s = convert(s)
    s = re.sub(r'(?s)<style id="guide-look">.*?</style>', lambda m: '<style id="guide-look">\n' + css + '</style>', s, 1)
    open(f, 'w').write(s); print('built', os.path.basename(f), len(s))

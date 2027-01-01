#!/usr/bin/env python3
"""Photos for the section boxes on the 12 feature show pages.

Jack, 23 Dec 2026: they must suit the section and be from that show; where there is none, use what suits. So PHOTOS holds photos that are from the show
(a caption or Chris Murgatroyd's folder name says so) and FILL holds photos that suit the section, for the gaps. Only the calendar on Pick your day is AI.
To add a photo: put it in PHOTOS under the show, then run this again.
A name starting 'keep:' uses the page's own file as it is, so the photographer's credit still shows.
"""
import json
import re
from PIL import Image

I = 'camping-layout/img/'
BASE = 'https://jskedge1.github.io/airshow-pages/' + I
PHOTOS = {
    'cosford': {
        'overview': 'home-img/v2/hero-arrows-cosford23.jpg', 'lineup': I + 'p-568a0ea09a2a7a.webp', 'photo': I + '67755424fb9e8e31.webp',
        'facilities': 'food-img/water-station.webp',
        'kids': 'family-quiz-img/cosford.jpg'},
    'duxford': {
        'overview': I + 'p-3d3e529171b795.webp', 'lineup': I + 'p-4f31792c651aed.webp', 'photo': 'home-img/day-12.webp',
        'dayruns': I + 'p-fdba07105978ba.webp', 'flightline': I + 'p-5cb447674bcb25.webp', 'story': I + 'p-9c9a32af89af56.webp'},
    'gransden': {
        'overview': I + 'p-fc39a566a534c6.webp', 'travel': 'home-img/day-07.webp', 'lineup': I + 'p-eaae76d50c93f8.webp',
        'watch': 'first-airshow-img/crowd-line-little-gransden.webp', 'facilities': 'food-img/food-vans.webp',
        'dayruns': I + 'e451b1232f5ef426.webp', 'compare': I + 'p-9905db0f6a063a.webp'},
    'shuttleworth': {
        'overview': I + 'p-7579909bd08955.webp', 'travel': I + 'p-4dbb825ad74390.webp', 'photo': 'keep:cm-sw-speedsix.webp',
        'lineup': I + 'p-2c0f313d23b523.webp', 'facilities': 'food-img/food-stalls.webp', 'flightline': I + 'sw-static-line.webp',
        'flights': 'keep:cm-sw-chipmunk.webp', 'story': I + 'sw-harvard-static.webp'},
    'eastbourne': {
        'overview': I + 'p-69a7b19ce5c4ad.webp', 'lineup': 'home-img/day-15.webp', 'watch': I + 'p-712d4e468bd85c.webp',
        'dayruns': 'home-img/day-19.webp', 'seafront': I + 'p-30a800e8fb6610.webp'},
    'blackpool': {
        'overview': 'keep:p-60dfc8b3662e5d.webp', 'lineup': 'keep:p-ca7c5aa013526f.webp', 'photo': 'keep:p-66031f822b3458.webp'},
    'midlands': {
        'overview': 'keep:p-5ce3c961d0bef3.webp', 'lineup': 'keep:p-7a769b4ddcae8c.webp', 'photo': 'keep:p-e7eaf6cb642900.webp'},
    'headcorn': {}, 'ayr': {}, 'clacton': {}, 'southport': {}, 'wales': {},
}
for show in 'ayr blackpool clacton southport wales'.split():  # each show's own seafront from above, whole and close up
    PHOTOS[show]['seafront'] = I + f'sf-map-{show}.webp'
    PHOTOS[show]['watch'] = I + f'sf-map-{show}.webp'

# photos that suit the section, for shows with none of their own
FILL = {
    'travel': 'home-img/day-07.webp', 'photo': I + 'box-src/tripod.jpg', 'watch': 'blog-img/crowd.jpg', 'facilities': 'food-img/food-stalls.webp',
    'days': 'plan-2027-img/ai-plan.jpg', 'timeline': 'food-img/trolley-cool-box.webp', 'dayruns': 'blog-img/arrival.jpg',
    'stay': 'camping-hub-img/hero-flyby.jpg', 'help': 'visitor-guides-img/safety-crowd-fence.webp', 'matchcheck': 'blog-img/crowdline.jpg',
    'kids': 'home-img/v2/type-family.jpg', 'scores': 'home-img/day-11.webp', 'compare': 'visitor-guides-img/plan-static-display.webp',
    'flights': I + '8827e3da8254277e.webp', 'ground': 'home-img/v2/day-static.jpg',
}
for show, more in {
        'ayr': {'overview': 'keep:p-66031f822b3458.webp', 'lineup': I + 'p-76ec3c0913b40c.webp'},
        'clacton': {'overview': I + 'p-76ec3c0913b40c.webp', 'lineup': I + 'p-510143e6da452a.webp', 'travel': 'visitor-guides-img/transport-greater-anglia.webp'},
        'southport': {'overview': I + 'p-510143e6da452a.webp', 'lineup': I + 'p-e8e5ec33a6cf02.webp'},
        'wales': {'overview': I + 'p-519a2419be8c6f.webp', 'lineup': I + 'p-7d1ea1f307c2eb.webp'},
        'headcorn': {'overview': I + 'p-3d3e529171b795.webp', 'lineup': 'keep:p-89a4f39e67929e.webp', 'story': I + 'p-ead53e6b3012ce.webp'},
        'midlands': {'story': 'keep:p-ca5be87ed27f64.webp'},
        'gransden': {'matchcheck': I + 'p-5a5d5a25f17bb3.webp'}}.items():
    PHOTOS[show] = {**more, **PHOTOS[show]}
for show in PHOTOS:
    PHOTOS[show] = {**FILL, **PHOTOS[show]}

symbols = json.load(open(I + 'box-src/symbols.json'))
symbols.update({  # these shared one 'i' symbol
    'days': '<svg><rect x="4" y="5.5" width="16" height="14.5" rx="1.5"/><path d="M4 10h16M8.500 3.500v4M15.500 3.500v4M9 14.800l2.200 2.200 4-4"/></svg>',
    'matchcheck': '<svg><rect x="5" y="4" width="14" height="16.500" rx="1.500"/><path d="M8 9l1.200 1.200L11.200 8M13.500 9.200H16M8 15l1.200 1.200 2-2.200M13.500 15.200H16"/></svg>',
    'scores': '<svg><path d="M4 20h16M6.500 20v-6M10.200 20V9.500M13.800 20v-8M17.500 20V5"/></svg>',
    'compare': '<svg><path d="M12 4v16M8 20h8M5 7.500l7-1.500 7 1.500M5 7.500l-2.500 6h5zM19 7.500l-2.500 6h5zM2.500 13.500a2.500 2.500 0 0 0 5 0M16.500 13.500a2.500 2.500 0 0 0 5 0"/></svg>',
})
for name, svg in symbols.items():
    inner = re.search(r'<svg[^>]*>(.*)</svg>', svg, re.S)[1].replace('><', '>\n<')
    open(I + f'box-sym-{name}.svg', 'w').write(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500"><rect width="800" height="500" fill="#E3F1F8"/>\n'
        '<g transform="translate(310 160) scale(7.5)" fill="none" stroke="#13293C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">\n'
        + inner + '\n</g></svg>\n')

for show, photos in PHOTOS.items():
    files = {name: f'box-sym-{name}.svg' for name in symbols}
    for topic, src in photos.items():
        if src.startswith('keep:'):
            files[topic] = src[5:]
            continue
        im = Image.open(src).convert('RGB')
        if 'sf-map-' in src:
            w, h = im.size
            im = im.crop((int(w * .14), 0, int(w * .86), h) if topic == 'seafront' else (int(w * .32), int(h * .22), int(w * .68), int(h * .72)))
        im.thumbnail((900, 900))
        files[topic] = f'box-{topic}.webp' if FILL.get(topic) == src else f"box-{show}-{topic}{'-map' if 'sf-map-' in src else ''}.webp"
        im.save(I + files[topic], quality=80, method=6)
    f = f'camping-layout/{show}.html'
    s = open(f, encoding='utf-8').read()
    s = re.sub(r'  /\* topic photos.*?\n', '', s)
    i = s.index('id="jk-foldboxes-js"')
    e = s.index('</script>', i)
    js = s[i:e]
    line = "  /* topic photos, made by tools-topic-photos.py */ var TOPIC=" + json.dumps(files, separators=(',', ':')) + \
           ",topic=function(f){var t=TOPIC[(f.id||'').replace('f-','')];return t?'" + BASE + "'+t:null;};\n"
    js = js.replace('(function(){\n', '(function(){\n' + line, 1)
    if 'topic(f)' not in js:
        if 'var s=own||' in js:
            js = js.replace('var s=own||', 'var s=topic(f)||own||', 1)
        else:  # Duxford has its own list of photos
            js = js.replace("if(!k) return;", "if(!k&&!topic(f)) return;", 1).replace("var src=im&&(", "var src=topic(f)||im&&(", 1)
    if 'Maxar' not in js:  # the seafront photos from above need their credit
        ins = 'w.insertBefore(n,w.firstChild);'
        assert js.count(ins) == 1
        js = js.replace(ins, ins + "if(/-map\\.webp/.test(n.src)){var c=document.createElement('span');c.className='cm-credit';c.style.cssText='position:absolute;right:8px;top:8px;bottom:auto;z-index:3;font:500 11px/1.2 Barlow,Arial,sans-serif;color:#fff;background:rgba(19,41,60,.8);padding:3px 7px;white-space:nowrap;pointer-events:none';c.textContent='\u00a9 Esri, Maxar, Earthstar Geographics';w.appendChild(c);}")
    assert js.count('topic(f)') >= 1 and line in js, show
    open(f, 'w', encoding='utf-8').write(s[:i] + js + s[e:])

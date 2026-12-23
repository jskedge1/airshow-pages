#!/usr/bin/env python3
"""Topic photos for the section boxes on the 12 feature show pages (Jack, 23 Dec 2026: match the photos to the topic).

Each box gets a photo of its own subject. Overview, line-up, story, flight line and experience flights keep the show's own aircraft photos.
Makes the small box copies in camping-layout/img and writes the topic list into each page. Safe to run again.
"""
import re
from PIL import Image

BASE = 'https://jskedge1.github.io/airshow-pages/camping-layout/img/'
# Real photos first (Jack, 23 Dec 2026: "try not to use all them as AI pictures"). The three marked AI have no real photo yet.
SRC = {
    'carpark': 'home-img/day-07.webp', 'train': 'visitor-guides-img/transport-greater-anglia.webp',
    'tripod': 'camping-layout/img/box-src/tripod.jpg', 'crowd': 'blog-img/crowd.jpg', 'food': 'food-img/food-stalls.webp',
    'trolley': 'food-img/trolley-cool-box.webp', 'queue': 'blog-img/arrival.jpg', 'campsite': 'camping-hub-img/hero-flyby.jpg',
    'fence': 'visitor-guides-img/safety-crowd-fence.webp', 'hurricanes': 'blog-img/crowdline.jpg', 'barbus': 'home-img/day-11.webp',
    'static': 'visitor-guides-img/plan-static-display.webp',
    'cosfordwater': 'food-img/water-station.webp', 'cosfordstatic': 'family-quiz-img/cosford.jpg',
    'shuttleworthfood': 'camping-layout/img/sw-food.webp', 'chipmunk': 'camping-layout/img/8827e3da8254277e.webp', 'harvard': 'camping-layout/img/sw-harvard-static.webp',
    'eastbourneprom': 'camping-layout/img/p-712d4e468bd85c.webp', 'eastbournebeach': 'camping-layout/img/p-30a800e8fb6610.webp',
    'calendar': 'plan-2027-img/ai-plan.jpg',        # AI
    'cockpit': 'guide-img/kids-cockpit.jpg',        # AI
    'seafront': 'guide-img/seafront-crowd.jpg',     # AI
}
SRC.update({f'map-{k}': f'camping-layout/img/sf-map-{k}.webp' for k in 'ayr blackpool clacton southport wales'.split()})
ALL = {'travel': 'carpark', 'photo': 'tripod', 'facilities': 'food', 'days': 'calendar', 'timeline': 'trolley', 'dayruns': 'queue',
       'stay': 'campsite', 'help': 'fence', 'matchcheck': 'hurricanes', 'kids': 'cockpit', 'scores': 'barbus', 'compare': 'static'}
PAGES = {k: {**ALL, 'watch': 'crowd'} for k in 'cosford duxford gransden headcorn midlands shuttleworth'.split()}
PAGES.update({k: {**ALL, 'watch': 'seafront', 'seafront': f'map-{k}'} for k in 'ayr blackpool clacton southport wales'.split()})
PAGES['cosford'].update(help='cosfordwater', compare='cosfordstatic')
PAGES['shuttleworth'].update(facilities='shuttleworthfood', flightline='harvard', flights='chipmunk')
PAGES['blackpool'].update(overview='p-66031f822b3458', lineup='p-ca7c5aa013526f')  # the page's own photos, full file names
PAGES['headcorn'].update(overview='p-3d3e529171b795', flights='chipmunk')
PAGES['midlands'].update(flights='chipmunk')
PAGES['gransden'].update(lineup='p-e8e5ec33a6cf02')
PAGES['duxford'].update(flightline='p-084dfe895e5f2a')
PAGES['clacton'].update(travel='train')  # Greater Anglia run the Clacton trains
PAGES['eastbourne'] = {**ALL, 'watch': 'eastbourneprom', 'seafront': 'eastbournebeach'}

for name, src in SRC.items():
    im = Image.open(src).convert('RGB')
    if name.startswith('map-'):
        w, h = im.size
        im = im.crop((int(w * .14), 0, int(w * .86), h))
    im.thumbnail((900, 900))
    im.save(f'camping-layout/img/box-{name}.webp', quality=80, method=6)

for page, topics in PAGES.items():
    f = f'camping-layout/{page}.html'
    s = open(f, encoding='utf-8').read()
    s = re.sub(r'  /\* topic photos.*?\n', '', s)
    i = s.index('id="jk-foldboxes-js"')
    e = s.index('</script>', i)
    js = s[i:e]
    line = "  /* topic photos, made by tools-topic-photos.py */ var TOPIC={" + ','.join(f"{k}:'{v}'" for k, v in topics.items()) + \
           "},topic=function(f){var t=TOPIC[(f.id||'').replace('f-','')];return t?'" + BASE + "'+(/^p-/.test(t)?'':'box-')+t+'.webp':null;};\n"
    js = js.replace('(function(){\n', '(function(){\n' + line, 1)
    if 'topic(f)' not in js:
        if 'var s=own||' in js:
            js = js.replace('var s=own||', 'var s=topic(f)||own||', 1)
        else:  # Duxford has its own list of photos
            js = js.replace("var k=MAP[f.getAttribute('data-panel')]; if(!k) return;", "var k=MAP[f.getAttribute('data-panel')]; if(!k&&!topic(f)) return;", 1)
            js = js.replace("var src=im&&(", "var src=topic(f)||im&&(", 1)
    if 'Maxar' not in js:  # the aerial photos need their credit
        ins = 'w.insertBefore(n,w.firstChild);'
        assert js.count(ins) == 1
        js = js.replace(ins, ins + "if(/box-map-/.test(n.src)){var c=document.createElement('span');c.className='cm-credit';c.style.cssText='position:absolute;right:8px;top:8px;bottom:auto;z-index:3;font:500 11px/1.2 Barlow,Arial,sans-serif;color:#fff;background:rgba(19,41,60,.8);padding:3px 7px;white-space:nowrap;pointer-events:none';c.textContent='\u00a9 Esri, Maxar, Earthstar Geographics';w.appendChild(c);}")
    assert js.count('topic(f)') >= 1 and line in js, page
    open(f, 'w', encoding='utf-8').write(s[:i] + js + s[e:])

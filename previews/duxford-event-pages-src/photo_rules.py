"""Which pictures may go on which show (Jack, 30 December 2026).

- A real photo goes on a show's guide only if it comes from a folder of that same show. Aircraft in the sky too.
- Jack's AI pictures can go anywhere they fit the subject, as long as there is no aircraft in them.
- No picture is better than the wrong one, so a card without a match goes without.

photo_library.json  the photos picked from each show's folders, with the file each one came from (made by tools/work/photo_library.py)
photo_sources.json  the same for the pictures that were already in use, found by matching them to the originals
build.py stops if anything else turns up on a page."""
import os, re, json

HERE = os.path.dirname(os.path.abspath(__file__))
LIB = json.load(open(os.path.join(HERE, 'photo_library.json')))
SRC = json.load(open(os.path.join(HERE, 'photo_sources.json')))
_AI = 'duxford-event-pages-src/photos/'
AI = {'ai_' + f: (_AI + 'ai-' + f + '.webp', alt, '50% 50%', '50% 50%') for f, alt in {
    'crowd': 'Families in camping chairs and on picnic rugs along the seafront lawns', 'icecream': 'A family being handed ice creams from a van',
    'hotday': 'A family in sun hats sitting under a pop up sun shade', 'wetday': 'Four people in waterproofs smiling under a big umbrella',
    'fencefamily': 'A family setting out chairs and a blanket beside the crowd fence', 'photographers': 'Photographers with long lenses on tripods at the crowd fence',
    'platform': 'Visitors on a raised viewing platform with a ramp', 'stalls': 'A father and son looking at models and books on a trade stall',
    'hogroast': 'A chef carving a hog roast', 'coffee': 'Visitors in jackets queuing at a coffee van', 'leaving': 'Families walking out with their trolleys in low golden sun',
    'greateranglia': 'A Greater Anglia train waiting at a station platform', 'platformcrowd': 'Visitors with folding chairs on a railway platform as a train comes in',
    'battery': 'Hands changing the battery in a camera with a long lens', 'kitready': 'Rucksacks, chairs and a cool box packed by the front door at night',
    'plans': 'Someone checking travel plans on a phone beside a packed rucksack', 'campfire': 'Friends sitting by lantern light at a campsite in the evening',
    'pitching': 'A family putting up a tent beside their car', 'wagon': 'A family on the grass with a toddler in a trolley wagon',
    'foodcourt': 'Families at picnic tables in front of food vans', 'cafe': 'Customers at the counter of a cosy cafe'}.items()}
SEASIDE = ('eastbourne', 'blackpool', 'clacton', 'southport', 'ayr', 'wales')
PIER = ('eastbourne', 'blackpool', 'clacton', 'southport')          # the two AI seafront pictures have a pier in them
_KIT = ('light-kit', 'heavy-kit')

# older pictures whose place and date are saved in the original
PLACE = {
    'duxford': 'p-78922e1491d595 p-e8ee5d29918bd6 p-5cb447674bcb25 p-4f31792c651aed p-9c9a32af89af56 p-084dfe895e5f2a p-644ed472a7d9cf p-258ffc8d6e9ce6 chipmunk-low',
    'gransden': 'aero-red tail twin moth-blue p-5b14d2bc35ba18', 'shuttleworth': 'p-7579909bd08955 p-1c40e5e2b42525 p-ef2b0e91e4c609',
    'cosford': 'p-37f3c20583a2eb p-c2c34172d36f7b', 'eastbourne': 'p-30a800e8fb6610 p-69a7b19ce5c4ad p-712d4e468bd85c p-d0d8badd8650b4', 'midlands': 'first-airshow-da72b9311431ea05'}
PLACE = {f: s for s, fs in PLACE.items() for f in fs.split()}
# in the sources by a match, but the place in the original says otherwise
# his AI scenes and the maps already on the live pages
_LIVE_OK = set('p-996429ba3d42a3 p-292ee3d24fd457 p-d21f196ecc0188 p-7eb75898828c56 p-809cb40d0bedd1 p-b7b216fe3b099f p-f44ff7e1a219e0 p-7cf2a7df82d21a p-f9388f4daba549 p-894ce310cd5f82 p-ea78ab4208f78b p-ccf1ae61683905 '
               'p-230782f42d57c5 p-2736d5dee0b23a p-2d57fe782de75d p-225722a046e4cc p-dd707242530460 f0e78ed952f5c2b6 p-2f2add04914582 p-f5256e3cc98791 p-8a67f5e1a9fe7a p-d5f808974e5560 guide-food-fish-and-chips'.split())
PLACE_EXTRA = {'p-3d3e529171b795': 'duxford', 'p-2c0f313d23b523': 'shuttleworth', 'p-b69d60d944bc28': 'cosford', 'p-5ce3c961d0bef3': 'midlands'}
_NOT = {'photos-gransden/i9134.webp', 'photos-gransden/i9143.webp'}


def show_of(path):
    """The show a photo was taken at, or None if that is not known."""
    f = os.path.basename(path.split('?')[0]); k = path.split('duxford-event-pages-src/')[-1]
    m = re.match(r'show-([a-z]+)-', f)
    if m: return m.group(1)
    if k in _NOT: return 'shuttleworth'
    if k in SRC or f in SRC: return (SRC.get(k) or SRC[f])[0]
    b = f.rsplit('.', 1)[0]
    return PLACE.get(b) or PLACE_EXTRA.get(b)


# Jack asked for these himself: Ayr's front picture is an RAF or civilian aircraft with only sky behind it (his comments, 30 December 2026)
ASKED = {'ayr': {'overview': ('cosford', 'vapour')}}


# drawn artwork, for things nobody has a photo of (Jack's comment on Midlands, 30 December 2026). Made by tools/art/midlands-artwork.py
DRAWN = {'midlands': {'the-balloons': ('balloons', 'A drawing of hot air balloons over green hills'), 'balloon-flights': ('flights', 'A drawing of a hot air balloon lifting off with its burner lit'),
                      'ragleys-story': ('ragley', 'A drawing of a grand country house with a balloon behind it'), 'nightfire': ('nightfire', 'A drawing of balloons glowing at night under fireworks')}}
# a different picture on one box, when the page's own one says too little: (page the box is on, page it opens)
BOX = {'midlands': {('things-to-do', 'photography'): 'ai_photographers'}}


def fine(path, show):
    f = os.path.basename(path).rsplit('.', 1)[0]
    if f.startswith('draw-') and 'photos-' + show + '/' in path: return True
    if f in {'show-%s-%s' % x for x in ASKED.get(show, {}).values()}: return True
    if f.startswith('ai-'): return f != 'ai-gate' and not (f in ('ai-crowd', 'ai-seafront') and show not in PIER)
    if f in _KIT or f in _LIVE_OK: return True
    return show_of(path) == show


# ---------- the picture for each page. A name on its own is from the show's folder
TOPIC = {   # Jack's AI pictures by subject, first choice first
    'overview': 'crowd foodcourt', 'tickets': 'fencefamily', 'your-days': 'fencefamily', 'getting-here': 'station', 'where-to-stay': 'hotel', 'line-up': 'viewers', 'where-to-watch': 'hotday',
    'photography': 'photographers', 'on-the-day': 'family', 'things-to-do': 'stalls', 'seafront': 'seafront icecream', 'sun-and-light': 'leaving', 'camera-settings': 'rainphoto', 'kit-and-checklists': 'bigbag',
    'quick-checker': 'plans', 'compare-shows': 'findcar', 'show-scores': 'foodcourt cafe', 'how-the-day-runs': 'wagon', 'help-on-the-day': 'platform', 'food-and-facilities': 'burgers', 'cafes-and-restaurants': 'cafe',
    'kids-corner': 'ears', 'accessibility': 'wheelchair', 'weather': 'rain', 'what-to-pack': 'daybag', 'getting-home': 'shuttle', 'camping': 'camp', 'seats': 'hogroast', 'arrivals-day': 'carpark', 'enclosure': 'hogroast',
    'ground-show': 'coffee', 'experience-flights': 'platformcrowd', 'headcorns-story': 'campfire', 'after-show-party': 'campfire', 'twilight-thursday': 'campfire', 'friday-evening': 'campfire', 'saturday-evening': 'campfire',
    'armed-forces-day': 'coffee', 'festival-village': 'coffee', 'ground-displays': 'coffee', 'air-show-village': 'coffee', 'nightfire': 'campfire', 'the-balloons': 'pitching', 'balloon-flights': 'kitready'}
PAGE = {
    'duxford': dict([('overview', 'trio'), ('line-up', 'pair'), ('where-to-watch', 'buchon'), ('photography', 'warhawk'), ('things-to-do', 'silverfighter'), ('sun-and-light', 'greytrainer'), ('camera-settings', 'wildcat2'), ('compare-shows', 'fight'),
                     ('show-scores', 'sallyb'), ('flightline-walk', 'redtrainer'), ('how-the-day-runs', 'wildcat'), ('experience-flights', 'silvertrainer'), ('duxfords-story', 'trident')]),
    'eastbourne': {'overview': 'five', 'line-up': 'lancty', 'where-to-watch': 'prom', 'photography': 'mustang', 'seafront': 'pier', 'sun-and-light': 'bay', 'camera-settings': 'bronco', 'compare-shows': 'beech', 'show-scores': 'typhoon', 'how-the-day-runs': 'b17side'},
    'cosford': {'overview': 'stripes', 'line-up': 'rafale', 'photography': 'swordfish', 'sun-and-light': 'f35', 'camera-settings': 'chinook', 'compare-shows': 'f5', 'show-scores': 'spit', 'how-the-day-runs': 'arc', 'static-park': 'harrier', 'raf-museum': 'nose', 'where-to-watch': 'load', 'things-to-do': 'jaguar'},
    'shuttleworth': {'overview': 'beech', 'line-up': 'spit', 'photography': 'gladiator', 'where-to-watch': 'rain', 'things-to-do': 'bus', 'sun-and-light': 'stripes', 'camera-settings': 'harvard', 'compare-shows': 'invader', 'show-scores': 'yellows', 'how-the-day-runs': 'trainers',
                     'the-collection': 'blue2', 'flightline-tours': 'silver', 'experience-flights': 'magister', 'shuttleworths-story': 'comet', 'food-and-facilities': 'stalls'},
    'gransden': {'overview': 'biplane', 'line-up': 'invader', 'where-to-watch': 'fence', 'photography': 'spit', 'sun-and-light': 'spartan', 'compare-shows': 'biplanes2', 'show-scores': 'walk', 'how-the-day-runs': 'crowd', 'car-show': 'cobra', 'food-and-facilities': 'food', 'things-to-do': 'stalls', 'tickets': 'queue'},
    'midlands': {'overview': 'arrows', 'line-up': 'seaking', 'photography': 'swordfish', 'sun-and-light': 'mustang', 'camera-settings': 'bronco', 'compare-shows': 'strike', 'show-scores': 'spit2', 'how-the-day-runs': 'b17', 'ragleys-story': 'stampe', 'where-to-watch': 'juno'},
    'blackpool': {'overview': 'wing', 'line-up': 'burner', 'photography': 'red', 'sun-and-light': 'dak', 'camera-settings': 'spit', 'compare-shows': 'hawk', 'show-scores': 'mig2', 'how-the-day-runs': 'team'},
}
# ---------- beside the photo tips, only where the photo shows what the tip is about
TIP = {
    'duxford': {'The shot to go for': 'pair', 'Settings to start with': 'buchon2', 'Side on pass': 'buchon', 'Top of the wings': 'fight', 'Taxiing past': 'wildcat2', 'Propeller blur': 'wildcat', 'Formations': 'trio', 'Get there first': 'thunderbolt', 'Get down low': 'redtrainer', 'Go in close': 'propeller', 'Inside the hangars': 'radial', 'Include the people': 'silverfighter'},
    'eastbourne': {'The shot to go for': 'arrow', 'Settings to start with': 'lancside', 'Side on pass': 'b17side', 'Banking passes': 'lanc', 'Smoke trails': 'redwhite', 'Head on': 'b17front', 'Fast jets': 'hawk', 'Formations': 'five', 'Show the place': 'smoke', 'Watch the brightness': 'above', 'Include the people': 'beach', 'Up on the cliffs': 'bay', 'A morning walk': 'light'},
    'cosford': {'The shot to go for': 'burner', 'Settings to start with': 'spit2', 'Side on pass': 'b17', 'Top of the wings': 'hurricane', 'Propeller blur': 'buchon', 'Formations': 'nine', 'Take offs and landings': 'p47', 'Smoke': 'pitts', 'Get down low': 'jaguar', 'Go in close': 'nose', 'Head on': 'tornado', 'Helicopters': 'apache', 'Say it is Cosford': 'groundchinook'},
    'shuttleworth': {'The shot to go for': 'three', 'Settings to start with': 'hurricane', 'Side on pass': 'spitland', 'Top of the wings': 'harvard2', 'Take offs and landings': 'blue', 'Old propellers': 'anson', 'Before the crowds': 'trainers', 'Get down low': 'silver', 'Head on': 'beech', 'A bit of period': 'bus'},
    'gransden': {'The shot to go for': 'invader', 'Settings to start with': 'spartan', 'Along the runway': 'biplanes2', 'A plane and a car': 'cars', 'Under the bonnet': 'engine', 'Rows of biplanes': 'biplanes', 'Include the people': 'fence'},
    'midlands': {'The shot to go for': 'arrows5', 'Settings to start with': 'harvard', 'Propeller blur': 'swordfish2', 'Jets': 'strike2', 'Get down low': 'raven2'},
    'blackpool': {'The shot to go for': 'red2', 'Settings to start with': 'spit2', 'Propeller blur': 'hurricane', 'Leave room for the smoke': 'team2'},
}
# ---------- the photo page. Titles, then the photos in order
GALLERY = {
    'duxford': [('In the air', 'trio pair buchon fight'), ('Along the flightline', 'warhawk wildcat2 buchon2 thunderbolt sallyb redtrainer silvertrainer wildcat greytrainer silverfighter'), ('Round the museum', 'radial trident york navy whiteliner jetnose tornado exhaust propeller star')],
    'eastbourne': [('The Red Arrows', 'arrow five hawk'), ('Over the sea', 'lancty mustang lanc smoke b17front redwhite b17side bronco beech typhoon lancside above'), ('The seafront', 'light pier prom beach bay')],
    'cosford': [('Fast jets', 'stripes rafale burner f35 f5'), ('Smoke and formations', 'arc nine loop pitts flight'), ('Propellers', 'swordfish spit p47 hurricane buchon catalina lanc b17 spit2 bronco'), ('Helicopters and transport', 'chinook apache wildcats load groundchinook c17'), ('On the ground', 'jaguar harrier tornado nose')],
    'shuttleworth': [('My photos', 'beech invader harvard silver trainers bus rain bar stalls road'), ('By Chris Murgatroyd', 'magister anson harvard2 yellows jet chinook chinook2 blue'), ('By Morgan Fannin', 'gladiator spit blue2 stripes hurricane comet three mig glad2 spitland catalina stearman')],
    'gransden': [('The flying', 'spit invader spartan'), ('On the airfield', 'biplane biplanes biplanes2 crowd fence walk stalls food queue'), ('The car show', 'cobra orange cortina engine white cars')],
    'midlands': [('The Red Arrows', 'arrows arrows4 arrows5 arrows2 arrows3'), ('Warbirds', 'swordfish mustang spit2 b17 catalina harvard2 bronco spit b172 harvard swordfish2 mustang2 bronco2'), ('Jets and helicopters', 'seaking strike mig juno strike2 seaking2'), ('Display teams', 'stampe raven raven2 firecat stearmans para gyro firecat2')],
    'blackpool': [('Teams and wingwalkers', 'wing wing3 wing2 team team2 team3'), ('Fast jets', 'burner typhoon3 typhoon hawk mig2 hawk2 mig typhoon2'), ('Warbirds', 'spit dak spit2 dak2 hurricane yellow harvard yaks'), ('Smoke and parachutes', 'red flag red2 pitts pitts2 solo gyro gyro2')],
}
# ---------- the big photos on the front page
FRONT = {'duxford': 'wildcat2 buchon2 fight thunderbolt radial york', 'eastbourne': 'arrow light b17front redwhite bay above', 'cosford': 'loop jaguar p47 apache catalina burner', 'shuttleworth': 'hurricane bus glad2 chinook three anson',
         'gransden': 'spit cortina engine invader biplanes orange', 'midlands': 'mustang2 arrows4 catalina raven firecat stearmans', 'blackpool': 'wing3 typhoon3 flag spit2 pitts mig'}
# beside the big box on the front page
BIG = {'eastbourne': '@hawk', 'cosford': '@tornado', 'shuttleworth': '@glad2', 'gransden': '@orange', 'midlands': '@gyro', 'blackpool': '@gyro2', 'headcorn': 'ai_pitching', 'clacton': 'ai_icecream', 'southport': 'ai_icecream', 'ayr': 'ai_leaving', 'wales': 'ai_kitready'}
WHOSE = {'midlands': 'Chris Murgatroyd took these at the 2026 show.', 'blackpool': 'Chris Murgatroyd took these at the 2026 show.', 'shuttleworth': 'I took some of these, and Chris Murgatroyd and Morgan Fannin took the rest at the 2026 shows.'}


def apply(S, show):
    """Puts the right picture in every slot of a show file."""
    P = S.PHOTOS; P.update(AI)
    lib = {'@' + p['key']: ('duxford-event-pages-src/' + p['file'], p['alt'], '50% 50%', '50% 50%') for p in LIB.get(show, [])}
    ok = lambda n: n in P and fine(P[n][0], show)
    old = dict(P); P.clear(); P.update(lib); P.update({k: v for k, v in old.items() if fine(v[0], show)})
    for v, (s, k) in ASKED.get(show, {}).items(): P['@asked-' + v] = next(('duxford-event-pages-src/' + q['file'], q['alt'], '50% 50%', '50% 50%') for q in LIB[s] if q['key'] == k)
    for v, (f, alt) in DRAWN.get(show, {}).items(): P['@drawn-' + v] = ('duxford-event-pages-src/photos-%s/draw-%s.webp' % (show, f), alt, '50% 50%', '50% 50%')
    ais = [k for k in P if k.startswith('ai_')]; used = []; page = PAGE.get(show, {})
    def ai(*want):
        for n in ['ai_' + w for w in want]:
            if n in P and n not in used: return n
        raise SystemExit('No picture that suits: %s, %s' % (show, ', '.join(want)))
    for v in S.VIEWS:
        n = '@drawn-' + v['id'] if v['id'] in DRAWN.get(show, {}) else '@' + page[v['id']] if v['id'] in page else '@asked-' + v['id'] if v['id'] in ASKED.get(show, {}) else None
        if n and n not in P: raise SystemExit('Not in the library: %s %s' % (show, n))
        if not n: n = 'ai_greateranglia' if (show, v['id']) == ('clacton', 'getting-here') else ai(*TOPIC.get(v['id'], 'stalls').split())
        v['photo'] = n; used.append(n)
    if getattr(S, 'FEATURE', None) and 'photo' in S.FEATURE: S.FEATURE['photo'] = BIG[show]; used.append(BIG[show])
    S.ROLL = []
    if show in FRONT:   # not one that is already in a box on the front page
        front = {v['photo'] for v in S.VIEWS if not v.get('parent') or v['id'] in [x[0] for x in S.HUBS['overview'][1]]} | {S.FEATURE['photo'] if getattr(S, 'FEATURE', None) and 'photo' in S.FEATURE else ''}
        S.ROLL = [n for n in ['@' + k for k in FRONT[show].split() + ' '.join(k for _, k in GALLERY[show]).split()] if n not in front]; S.ROLL = list(dict.fromkeys(S.ROLL))[:6]
    S.HUB_PHOTO = dict(BOX.get(show, {}))
    tip = TIP.get(show, {}); near = {v['photo'] for v in S.VIEWS if v['id'] in {x[0] for x in S.HUBS['photography'][1]} | {'photography', S.ORDER[S.ORDER.index('photography') - 1], S.ORDER[(S.ORDER.index('photography') + 1) % len(S.ORDER)]} or v.get('parent') == 'photography'}
    seen = set(near)
    def beside(title, was):
        n = '@' + tip[title] if title in tip else was if was in ('light_kit', 'heavy_kit', 'ai_night') else 'ai_viewers' if title == 'Where to stand' and tip else None
        if n in seen: n = None
        if n: seen.add(n)
        return n
    S.CREATE_CARDS = [(c[0], beside(c[0], c[1])) + tuple(c[2:]) for c in S.CREATE_CARDS]
    S.CREATE_GROUPS = [(g, [(x[0], beside(x[0], x[1])) + tuple(x[2:]) for x in items]) for g, items in S.CREATE_GROUPS]
    # a row of tips looks right with photos on most of them, or on none
    S.CREATE_GROUPS = [(g, items if sum(1 for x in items if x[1]) >= .7 * len(items) else [(x[0], None) + tuple(x[2:]) for x in items]) for g, items in S.CREATE_GROUPS]
    S.CREATIVE = [(n if ok(n) else 'ai_viewers', i) for n, i in S.CREATIVE]
    if hasattr(S, 'GALLERY'): del S.GALLERY      # the photo page has them all now
    if hasattr(S, 'SEA_WAYS'):
        took = [v['photo'] for v in S.VIEWS if v['id'] == 'seafront']
        for i, (n, p, c, x) in enumerate(S.SEA_WAYS):
            if not ok(p) or p in took: p = next(a for a in ('ai_icecream', 'ai_hotday', 'ai_cafe', 'ai_fencefamily', 'ai_crowd', 'ai_wagon', 'ai_family') if a in P and a not in took)
            took.append(p); S.SEA_WAYS[i] = (n, p, c, x)
    if show in GALLERY: add_page(S, show, seen | set(S.ROLL))


def add_page(S, show, taken):
    """The photo page: a page of its own under Photography, with a way in from the front page."""
    n = sum(len(k.split()) for _, k in GALLERY[show]); name = {'gransden': 'Little Gransden', 'midlands': 'the Midlands Air Festival'}.get(show, show.title())
    mine = show not in ('midlands', 'blackpool')
    S.VIEWS.append(dict(id='photos', parent='photography', title='Photos from ' + name, panels=[], photo=next(n for n in ['@' + k for _, ks in GALLERY[show] for k in ks.split()] if n not in taken),
                        intro='=%s photos from the show, all taken at %s.|%s' % (n, name, WHOSE.get(show, 'I took every one of these myself.')),
                        tile=('Photos from ' + name, '%d photos, all taken here.' % n), next=['photography', 'line-up']))
    row = ('photos', 'camera', '%d photos, all taken here' % n)
    t, items = S.HUBS['photography']; S.HUBS['photography'] = (t, [row] + list(items))
    if S.PARTS.get('photography'): S.PARTS['photography'] = ['photos'] + list(S.PARTS['photography'])


# ---------- pictures inside the sections that come from the live page
_L = 'https://jskedge1.github.io/airshow-pages/camping-layout/img/'; _W = 'https://static.wixstatic.com/media/'
PANELS = {s: {_L + 'd691ba3adb99f4f4.webp': _AI + 'ai-carpark.webp'} for s in 'duxford eastbourne cosford headcorn gransden midlands blackpool clacton southport ayr wales'.split()}
PANELS['midlands'][_L + 'p-0134bb6ddcd4d7.webp'] = _AI + 'ai-coffee.webp'
PANELS['gransden'][_L + 'p-75dbd93d1fd68d.jpg'] = _AI + 'ai-pitching.webp'
PANELS['headcorn'].update({_W + 'a0546b_030c539dc59a4f6297ed2d4c23b661cf~mv2.jpg': _AI + 'ai-stalls.webp', _W + 'a0546b_2f2859ec73c9471eb1e3858dc1cf9f9c~mv2.jpg': _AI + 'ai-coffee.webp',
    _W + 'a0546b_9bab7e54680b4633952dccf9fe39b066~mv2.jpg': _AI + 'ai-fencefamily.webp', _W + 'a0546b_444ba1499f364ceeac9ac67985e3d281~mv2.jpg': _AI + 'ai-photographers.webp', _W + 'a0546b_58b302b1adf2401a918cf3d8b9a591f6~mv2.jpg': _AI + 'ai-wagon.webp'})


def panels(page, show):
    for a, b in PANELS.get(show, {}).items(): page = page.replace(a, b)
    # the small photos beside each aircraft in the line-up: this show's own, or none
    at = page.find('concat([["'); n = 0
    if at > 0:
        rows, end = json.JSONDecoder().raw_decode(page[at + 7:])
        keep = [r for r in rows if not r[1].startswith('data:') and fine(r[1], show)]
        own = [[p['lineup'], 'duxford-event-pages-src/' + p['file'], p['alt']] + ([p['by']] if p['by'] else []) for p in LIB.get(show, []) if p['lineup']]
        page = page[:at + 7] + json.dumps(own + keep, ensure_ascii=False).replace('</', '<\\/') + page[at + 7 + end:]
    at = page.find('window.LU_EXTRA = [')
    if at > 0:
        rows, end = _array(page, at + 18); rows = [x for x in rows if not x[1].startswith('data:') and fine(x[1], show)]
        page = page[:at + 18] + json.dumps(rows, ensure_ascii=False) + page[end:]
    # any other photo from somewhere else. A figure goes, a spotting card gets this show's own photo of that aircraft if there is one
    U = r'(?:https://jskedge1\.github\.io/airshow-pages/(?!pip/|traders/|sun-map)|https://static\.wixstatic\.com/media/)[^\s"\'()<>\\]+?\.(?:webp|jpe?g|png)'
    bad = lambda u: not fine(u, show) and 'a0546b_e9ac2e401b564c6083fb2a13997c3349' not in u and 'logo' not in u
    def figure(m):
        us = re.findall(U, m.group(0)); return '' if us and all(bad(u) for u in us) and 'nzHdBg' not in m.group(0) else m.group(0)
    page = re.sub(r'<figure\b(?:(?!</figure>).)*</figure>', figure, page, flags=re.S)
    def card(m):
        c = m.group(0); name = re.sub('<[^>]+>', ' ', c).lower(); u = re.search(U, c)
        if not u or not bad(u.group(0)): return c
        for p in LIB.get(show, []):
            if p['lineup'] and re.search(p['lineup'], name): return re.sub(r'<span class="cm-credit[^>]*>.*?</span>', '<span class="cm-credit pk-cm">\u00a9 %s</span>' % p['by'] if p['by'] else '', re.sub(r' alt="[^"]*"', ' alt="%s"' % p['alt'], c.replace(u.group(0), 'duxford-event-pages-src/' + p['file']), 1), flags=re.S)
        return c.replace(u.group(0), 'KEEP' + u.group(0))      # the spotting game needs a picture to tell the aircraft by
    page = re.sub(r'<li class="pk-card.*?</li>', card, page, flags=re.S)
    pool = [k for k in ('ai_viewers', 'ai_photographers', 'ai_hotday', 'ai_family', 'ai_wagon', 'ai_fencefamily', 'ai_stalls', 'ai_foodcourt', 'ai_coffee', 'ai_leaving', 'ai_platform', 'ai_rainphoto')]
    from show import PHOTOS as Q
    ai = {}
    def swap(m):
        u = m.group(0)
        if page[max(0, m.start() - 4):m.start()] == 'KEEP' or re.search(r'--plane\d?:url\("$', page[max(0, m.start() - 20):m.start()]) or not bad(u): return u
        if u not in ai: ai[u] = _AI + 'ai-' + pool[len(ai) % len(pool)][3:] + '.webp'
        return ai[u]
    page = re.sub(U, swap, page).replace('KEEPhttps', 'https')
    words = {v[0]: v[1] for v in list(Q.values()) + list(AI.values())}
    page = re.sub(r'(<img[^>]*?src="(duxford-event-pages-src/photos/ai-[\w-]+\.webp)"[^>]*? alt=")[^"]+(")', lambda m: m.group(1) + words.get(m.group(2), 'Visitors at an air show') + m.group(3), page)
    # line-up photos looked up by a short name: only a real photo from this show counts
    own = "return orig?orig.apply(this,arguments):'';"
    page = page.replace(own, "var h=orig?orig.apply(this,arguments):'';return /ai-[\\w-]+\\.webp/.test(h)?'':h;")
    return page


def _array(page, at):
    """Reads a list written in the page's own script, commas at the end and all."""
    d = 0; q = None; i = at
    while True:
        c = page[i]
        if q:
            if c == '\\': i += 1
            elif c == q: q = None
        elif c in '"\'': q = c
        elif c == '[': d += 1
        elif c == ']':
            d -= 1
            if not d: break
        i += 1
    return json.loads(re.sub(r',\s*([\]}])', r'\1', page[at:i + 1])), i + 1



def check(html, show):
    """Stops the build if a picture in the new pages is not from this show."""
    bad = sorted({m for m in re.findall(r'<img[^>]*? src="([^"]+)"', html) if not m.startswith('data:') and 'poster' not in m and not fine(m, show)})
    if bad: raise SystemExit('%s: not from this show: %s' % (show, ', '.join('%s (%s)' % (os.path.basename(b), show_of(b)) for b in bad)))

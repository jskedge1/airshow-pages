"""Which pictures may go on which show (Jack, 30 December 2026).

- If you can see a place in a picture, it has to be that show. Aircraft with only sky behind them can go on any show.
- Eastbourne's Red Arrows seen from above, and anything with Eastbourne's coast or sea in it, stay on Eastbourne.
- Real photos or Jack's AI pictures only. No stills from the 3D views.

PLACE says where a picture was taken, worked out from the date and position saved in his original files. A file that is not listed counts as sky.
SWAP is what each show uses in place of a picture that broke the rules. build.py stops if one still does."""
import os

_AI = 'duxford-event-pages-src/photos/'
AI = {k: (_AI + f + '.webp', alt, '50% 50%', '50% 50%') for k, f, alt in [
    ('ai_crowd', 'ai-crowd', 'Families in camping chairs and on picnic rugs along the seafront lawns'),
    ('ai_icecream', 'ai-icecream', 'A family being handed ice creams from a van'),
    ('ai_hotday', 'ai-hotday', 'A family in sun hats sitting under a pop up sun shade'),
    ('ai_wetday', 'ai-wetday', 'Four people in waterproofs smiling under a big umbrella'),
    ('ai_fencefamily', 'ai-fencefamily', 'A family setting out chairs and a blanket beside the crowd fence'),
    ('ai_photographers', 'ai-photographers', 'Photographers with long lenses on tripods at the crowd fence'),
    ('ai_platform', 'ai-platform', 'Visitors on a raised viewing platform with a ramp'),
    ('ai_stalls', 'ai-stalls', 'A father and son looking at models and books on a trade stall'),
    ('ai_hogroast', 'ai-hogroast', 'A chef carving a hog roast'),
    ('ai_coffee', 'ai-coffee', 'Visitors in jackets queuing at a coffee van'),
    ('ai_leaving', 'ai-leaving', 'Families walking out with their trolleys in low golden sun'),
    ('ai_greateranglia', 'ai-greateranglia', 'A Greater Anglia train waiting at a station platform'),
    ('ai_platformcrowd', 'ai-platformcrowd', 'Visitors with folding chairs on a railway platform as a train comes in'),
    ('ai_battery', 'ai-battery', 'Hands changing the battery in a camera with a long lens'),
    ('ai_kitready', 'ai-kitready', 'Rucksacks, chairs and a cool box packed by the front door at night'),
    ('ai_plans', 'ai-plans', 'Someone checking travel plans on a phone beside a packed rucksack'),
    ('ai_campfire', 'ai-campfire', 'Friends sitting by lantern light at a campsite in the evening'),
    ('ai_pitching', 'ai-pitching', 'A family putting up a tent beside their car'),
    ('ai_wagon', 'ai-wagon', 'A family on the grass with a toddler in a trolley wagon'),
    ('ai_foodcourt', 'ai-foodcourt', 'Families at picnic tables in front of food vans'),
    ('ai_cafe', 'ai-cafe', 'Customers at the counter of a cosy cafe'),
]}

PLACE = {f: p for p, fs in {
    'duxford': 'p-e8ee5d29918bd6 p-5cb447674bcb25 p-0dcac55a5c25fa p-4f31792c651aed p-9c9a32af89af56 p-084dfe895e5f2a p-258ffc8d6e9ce6 p-644ed472a7d9cf p-78922e1491d595 chipmunk-low '
               'g-phantom g-trident g-american g-radial g-nose g-york g-spinner g-cockpit g-harvard g-spitfire g-prop g-trainer g-canopy spit_taxi spit_land p40_side buchon_grass spit_pair',
    'gransden': 'p-fc39a566a534c6 p-f7424cb50e28fb p-72bfafb2467a74 p-5a5d5a25f17bb3 crowd i9169 i9170 i9172 i9173 i9174 i9176 i9155 i9159 i9160 i9161 i9162 i9163 i9164 aero-red moth-blue tail twin',
    'shuttleworth': 'p-2c0f313d23b523 p-7579909bd08955 p-4dbb825ad74390 p-ef2b0e91e4c609 p-4ded24ef1851a5 p-e46376fa96c3e2 p-d42fb445708b86 p-8332d6e2904486 p-aa775f3695784a i9134 i9143 beech_front',
    'cosford': '24-08 24-09 24-14 25-07 25-09 25-11 26-01 26-04 26-06 26-07 26-08 26-09 26-11 26-13 g-chinook g-engines g-hawk@cosford g-jaguar g-swordfish g-tornado g-typhoon g-typhoon2 g-wildcat',
    'eastbourne': 'p-30a800e8fb6610 p-69a7b19ce5c4ad p-712d4e468bd85c p-d0d8badd8650b4 blue-smoke lighthouse g-nine g-pair g-bbmf g-lancaster g-vampires lanc-typhoon',
    'midlands': 'da72b9311431ea05',
    'riat': 'f16-pan p-75dbd93d1fd68d',
    'unknown': 'edit-beech-after',
    '3d still': 'shore sunset village evening pier@blackpool tower dusk front pier@clacton crowd3d sands bay beach dawn3d evening3d one3d park3d',
}.items() for f in fs.split()}
SEASIDE = ('eastbourne', 'blackpool', 'clacton', 'southport', 'ayr', 'wales')
PIER = ('eastbourne', 'blackpool', 'clacton', 'southport')          # the two AI seafront pictures have a pier in them

SKY = ['reds_five', 'mustang_spit', 'lancaster', 'typhoon_top', 'spit_green', 'chinook', 'hurricane', 'moon', 'b17_front', 'harvard_bank', 'rafale', 'bronco', 'p47', 'swiss', 'reds_nine', 'spit_fly', 'invader',
       'wildcats', 'smoke_tip', 'typhoon_burn', 'reds_colour', 'harvard_fly', 'pc7', 'lanc_over', 'spit', 'beech', 'smoke_line', 'red_single', 'spartan', 'catalina_takeoff', 'harvard_navy', 'dogfight', 'bbmf_trio', 'spit_stripes']
_SEA = dict(ai_burgers='ai_icecream', ai_ears='ai_ears', ai_rainphoto='ai_wetday', blue_smoke='ai_photographers')
SWAP = {   # page or picture name: the new picture
    'duxford': {'view:where-to-watch': 'spitfire_pan', 'view:on-the-day': 'ai_fencefamily', 'view:show-scores': 'g-trainer', 'view:camera-settings': 'g-harvard', 'view:help-on-the-day': 'g-york', 'view:experience-flights': 'harvard_navy',
                'crowdline': 'g-spitfire', 'crowd': 'buchon', 'biplanes': 'wildcat_front', 'takeoff': 'g-spitfire', 'beech_pan': 'spitfire_pan', 'backlit': 'g-prop', 'hangars': 'g-york'},
    'eastbourne': {'view:quick-checker': 'ai_crowd', 'view:food-and-facilities': 'ai_icecream', 'view:weather': 'ai_wetday', 'campsite': 'ai_pitching'},
    'shuttleworth': {'view:tickets': 'harvard_grass', 'view:the-collection': 'old_bus', 'view:shuttleworths-story': 'beech_rain', 'view:experience-flights': 'spit_bank', 'harvard_grass': 'grass_line',
                     'biplanes': 'grass_line', 'chipmunk_low': 'harvard_grass', 'g-spinner': 'fence_rain', 'g-cockpit': 'cars_grass'},
    'headcorn': {'view:overview': 'mustang_spit', 'view:where-to-watch': 'ai_fencefamily', 'view:photography': 'ai_photographers', 'view:things-to-do': 'ai_stalls', 'view:arrivals-day': 'beech', 'view:seats': 'ai_hotday',
                 'view:ground-show': 'ai_wagon', 'view:headcorns-story': 'dogfight', 'spitfire_pan': 'ai_leaving', 'chipmunk_low': 'ai_photographers', 'g-spinner': 'ai_battery', 'g-cockpit': 'ai_stalls', 'p47_ground': 'ai_fencefamily', 'swordfish': 'ai_wagon'},
    'gransden': {'view:where-to-watch': 'backs', 'view:after-show-party': 'ai_campfire'},
    'midlands': {'view:tickets': 'ai_gate', 'view:where-to-watch': 'ai_fencefamily', 'view:photography': 'ai_photographers', 'view:on-the-day': 'ai_stalls', 'view:enclosure': 'ai_hotday', 'view:help-on-the-day': 'ai_wagon',
                 'view:things-to-do': 'ai_foodcourt', 'view:the-balloons': 'ai_leaving', 'view:balloon-flights': 'ai_plans', 'view:ragleys-story': 'lancaster', 'dawn': 'ai_campfire', 'evening': 'ai_stalls', 'one': 'ai_photographers', 'park': 'ai_fencefamily'},
    'blackpool': dict(_SEA, **{'view:where-to-watch': 'ai_crowd', 'view:seafront': 'ai_seafront', 'view:getting-home': 'ai_leaving', 'view:sun-and-light': 'lanc_over', 'view:things-to-do': 'ai_stalls', 'view:air-show-village': 'ai_foodcourt', 'ways:0': 'ai_hotday', 'ways:1': 'ai_cafe'}),
    'clacton': dict(_SEA, **{'view:where-to-watch': 'ai_crowd', 'view:seafront': 'ai_seafront', 'view:getting-home': 'ai_leaving', 'view:photography': 'ai_photographers', 'view:things-to-do': 'ai_stalls', 'view:getting-here': 'ai_greateranglia', 'ways:0': 'ai_icecream', 'ways:1': 'ai_hotday'}),
    'southport': dict(_SEA, **{'view:where-to-watch': 'ai_crowd', 'view:seafront': 'ai_seafront', 'view:getting-home': 'ai_leaving', 'view:sun-and-light': 'lanc_over', 'view:things-to-do': 'ai_stalls', 'view:armed-forces-day': 'typhoon_top', 'view:your-days': 'reds_colour', 'view:compare-shows': 'lancaster', 'ways:1': 'ai_hotday'}),
    'ayr': dict(_SEA, **{'view:where-to-watch': 'ai_hotday', 'view:seafront': 'reds_five', 'view:getting-home': 'ai_leaving', 'view:sun-and-light': 'lanc_over', 'view:things-to-do': 'ai_stalls', 'view:festival-village': 'ai_foodcourt', 'view:how-the-day-runs': 'pc7', 'ways:0': 'ai_fencefamily'}),
    'wales': dict(_SEA, **{'view:where-to-watch': 'ai_hotday', 'view:seafront': 'mustang_spit', 'view:getting-home': 'ai_leaving', 'view:things-to-do': 'ai_stalls', 'view:ground-displays': 'ai_foodcourt', 'view:help-on-the-day': 'red_single', 'ways:0': 'ai_fencefamily', 'ways:1': 'ai_crowdless'}),
}
SWAP['wales']['ways:1'] = 'ai_photographers'
AI['ai_gate'] = (_AI + 'ai-gate.webp', 'A steward helping a family at the entrance gate', '50% 50%', '50% 50%')

_IDEA = {   # beside an idea on the Photography page
    'duxford': dict(beech_pan='p47', biplanes='g-trident', tornado='g-phantom', crowd='ai_wagon', backlit='g-prop', takeoff='g-spitfire'),
    'shuttleworth': {'biplanes': 'harvard_grass', 'chipmunk_low': 'beech_rain', 'g-spinner': 'gransden_corsair', 'g-cockpit': 'spit_green', 'pitts': 'anson'},
    'headcorn': {'wildcat_side': 'sallyb', 'g-prop': 'anson', 'chipmunk_low': 'lancaster', 'g-spinner': 'spitfire_over', 'g-cockpit': 'invader', 'p47_ground': 'dakota', 'swordfish': 'mustang_spit'},
    'midlands': {'dawn': 'ai_campfire', 'one': 'ai_hotday', 'park': 'moon', 'moth': 'invader'},
}
for _s, _d in _IDEA.items():
    SWAP[_s].update({'idea:' + k: v for k, v in _d.items()})


def place(path):
    """Where a picture was taken, or '' for sky, close ups and AI pictures."""
    f = os.path.basename(path).rsplit('.', 1)[0]; d = path.split('photos-')[1].split('/')[0] if 'photos-' in path else ''
    return PLACE.get(f + '@' + d) or ('' if f + '@' in ' '.join(PLACE) and d else PLACE.get(f, ''))


def fine(path, show):
    p = place(path)
    if '3d' in os.path.basename(path) and 'photos-' in path: return False
    if ('ai-crowd' in path or 'ai-seafront' in path) and show not in PIER: return False
    return p in ('', show)


def apply(S, show):
    P = S.PHOTOS; P.update({k: v for k, v in AI.items() if k not in P}); W = SWAP.get(show, {})
    from show_eastbourne import PHOTOS as E
    from seaside import SEA_PHOTOS as Q
    for src in (Q, E):
        for k, v in src.items():
            if k not in P and not k.startswith('ai_') and fine(v[0], show): P[k] = v
    for k in ('mustang_spit',):
        if k in P: P[k] = (P[k][0], P[k][1].replace(' over the sea', '')) + tuple(P[k][2:])
    ok = lambda n: n in P and fine(P[n][0], show)
    def swap(n, used=(), key=None):
        n = W.get(key, W.get(n, n) if not key.startswith('idea:') else n) if key else n
        if not ok(n) or n in W and not key: n = W.get(n, n)
        if ok(n) and n not in used: return n
        files = {P[u][0] for u in used if u in P}
        for m in [k for k in SKY if k in P]:
            if ok(m) and m not in used and P[m][0] not in files: return m
        raise SystemExit('No picture left for %s on %s' % (n, show))
    front = []
    for v in S.VIEWS:
        v['photo'] = swap(v['photo'], (), 'view:' + v['id'])
        if not v.get('parent') or v['id'] in [x[0] for x in S.HUBS['overview'][1]]: front.append(v['photo'])
    if getattr(S, 'FEATURE', None) and 'photo' in S.FEATURE: S.FEATURE['photo'] = swap(S.FEATURE['photo'], front); front.append(S.FEATURE['photo'])
    out = []
    for n in S.ROLL: out.append(swap(n, front + out))
    S.ROLL = out
    S.HUB_PHOTO = {k: swap(n) for k, n in S.HUB_PHOTO.items()}
    o = S.ORDER.index('photography'); near = {x[0] for x in S.HUBS['photography'][1]} | {S.ORDER[o - 1], 'photography', S.ORDER[(o + 1) % len(S.ORDER)]}
    pics = [v['photo'] for v in S.VIEWS if v['id'] in near or v.get('parent') == 'photography']
    cards = []
    for c in S.CREATE_CARDS: cards.append((c[0], swap(c[1], pics + [x[1] for x in cards]))+tuple(c[2:]))
    S.CREATE_CARDS = cards; used = pics + [c[1] for c in cards]
    S.CREATIVE = [(swap(n), i) for n, i in S.CREATIVE]
    G = []
    for title, items in S.CREATE_GROUPS:
        L = []
        for it in items:
            it = list(it); it[1] = swap(it[1], used, 'idea:' + it[1]); used.append(it[1]); L.append(tuple(it))
        G.append((title, L))
    S.CREATE_GROUPS = G
    if hasattr(S, 'GALLERY'): S.GALLERY = {k: (t, [n for n in L if ok(n)]) for k, (t, L) in S.GALLERY.items()}
    for n in list(P):   # anything else that asks for a picture by name
        if n in W and not ok(n): P[n] = P[W[n]]
    if hasattr(S, 'SEA_WAYS'): S.SEA_WAYS = [(n, swap(p, (), 'ways:%d' % i), c, x) for i, (n, p, c, x) in enumerate(S.SEA_WAYS)]


def check(html, show):
    """Stops the build if a picture in the new pages shows another show's place."""
    import re
    bad = sorted({m for m in re.findall(r'<img[^>]*? src="([^"]+)"', html) if not m.startswith('data:') and 'poster' not in m and not fine(m, show)})
    if bad: raise SystemExit('%s: pictures from somewhere else: %s' % (show, ', '.join('%s (%s)' % (os.path.basename(b), place(b)) for b in bad)))


_L = 'https://jskedge1.github.io/airshow-pages/camping-layout/img/'; _W = 'https://static.wixstatic.com/media/'
_CARS = {_L + 'd691ba3adb99f4f4.webp': _AI + 'ai-carpark.webp'}      # cars queuing at Old Warden, on every other show's "Arriving by car"
PANELS = {s: dict(_CARS) for s in 'duxford eastbourne cosford headcorn gransden midlands blackpool clacton southport ayr wales'.split()}
PANELS['midlands'][_L + 'p-0134bb6ddcd4d7.webp'] = _AI + 'ai-coffee.webp'          # Old Warden's food stalls
PANELS['headcorn'].update({_W + 'a0546b_030c539dc59a4f6297ed2d4c23b661cf~mv2.jpg': _AI + 'ai-stalls.webp', _W + 'a0546b_2f2859ec73c9471eb1e3858dc1cf9f9c~mv2.jpg': _AI + 'ai-coffee.webp',
    _W + 'a0546b_9bab7e54680b4633952dccf9fe39b066~mv2.jpg': _AI + 'ai-fencefamily.webp', _L + 'p-e8ee5d29918bd6.webp': _L + 'p-3d3e529171b795.webp'})   # Little Gransden and Duxford
PANELS['wales'].update({_L + 'p-7d1ea1f307c2eb.webp': _AI + 'sky-apache.webp', 'https://jskedge1.github.io/airshow-pages/blog-img/swordfish.jpg': _AI + 'sky-swordfish.webp', _L + 'p-cd3481872c0fbf.webp': _AI + 'sky-swordfish.webp'})   # the same photos with Cosford's trees cropped off


def panels(page, show):
    """Pictures inside the sections that come from the live page."""
    for a, b in PANELS.get(show, {}).items(): page = page.replace(a, b)
    return page

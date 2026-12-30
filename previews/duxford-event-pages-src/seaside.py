"""The parts every free seaside show shares: the page list, the boxes that open other pages, camera advice, weather and packing.

A show file calls seaside(c) with its own words and gets back the settings build.py needs, then changes anything it wants to:

    from seaside import *
    globals().update(seaside(dict(...)))

Aircraft photos are all Jack's own from other shows, so their descriptions never name a place. Pictures of the seafront are cut from his 3D view."""
from show import PHOTOS as _D, SUN_URL, HUB_URL

IMG = 'https://jskedge1.github.io/airshow-pages/camping-layout/img/'
_P = 'duxford-event-pages-src/photos-'
SEA_PHOTOS = {k: v for k, v in _D.items() if k.startswith('ai_') or k in ('light_kit', 'heavy_kit', 'f16_pan', 'spitfire_pan', 'harvard_navy', 'catalina_takeoff', 'backlit')}
SEA_PHOTOS.update({k: (_P + f + '.webp', alt, '50% 50%', '50% 50%') for k, f, alt in [
    ('lanc_typhoon', 'eastbourne/lanc-typhoon', 'A Lancaster bomber and a Typhoon jet flying together over the sea'),
    ('mustang_spit', 'eastbourne/mustang-spitfire', 'A Mustang and a Spitfire flying together over the sea'),
    ('blue_smoke', 'eastbourne/blue-smoke', 'A red aerobatic aircraft trailing thick blue smoke over the sea'),
    ('reds_five', 'eastbourne/reds-five', 'Five red jets in close formation'),
    ('reds_nine', 'eastbourne/reds-nine', 'Nine red jets in a diamond formation against a blue sky'),
    ('red_single', 'eastbourne/red-single', 'A red jet banking to show its white arrow markings'),
    ('reds_smoke', 'eastbourne/g-nine', 'Red jets climbing with white smoke over the sea'),
    ('reds_colour', 'eastbourne/g-arrows', 'Red jets trailing red, white and blue smoke'),
    ('reds_pair', 'eastbourne/g-pair', 'Two red jets crossing low over the sea'),
    ('b17_front', 'eastbourne/b17-front', 'The B-17 Sally B head on with four propellers turning'),
    ('lancaster', 'eastbourne/lancaster', 'A Lancaster bomber flying past side on'),
    ('lanc_bank', 'eastbourne/g-lancaster', 'A Lancaster bomber banking against a grey blue sky'),
    ('bbmf', 'eastbourne/g-bbmf', 'A Lancaster and two fighters flying low over the sea'),
    ('bronco', 'eastbourne/bronco', 'An OV-10 Bronco turning to show its twin tail booms'),
    ('beech', 'eastbourne/beech', 'A dark blue Beech 18 banking to show the underside of its wings'),
    ('vampires', 'eastbourne/g-vampires', 'Two early jets flying low over the sea'),
    ('moon', 'eastbourne/g-moon', 'Two aircraft trailing smoke beneath a full moon'),
    ('lanc_over', 'eastbourne/g-over', 'A bomber and a delta winged jet seen from below against blue sky'),
    ('typhoon_top', 'cosford/24-10', 'A Typhoon in invasion stripes banking to show the top of its wings'),
    ('typhoon_burn', 'cosford/23-07', 'A Typhoon pulling away with its afterburners lit'),
    ('chinook', 'cosford/23-06', 'A Chinook helicopter turning against blue sky'),
    ('apache', 'cosford/26-01', 'An Apache helicopter in the hover'),
    ('wildcats', 'cosford/25-08', 'Two Wildcat helicopters hovering one above the other'),
    ('pitts', 'cosford/24-14', 'A red, white and blue Pitts biplane trailing white smoke'),
    ('hurricane', 'cosford/24-12', 'A Hurricane banking to show its roundels'),
    ('swiss', 'cosford/23-02', 'Four red and white F-5 jets in close formation'),
    ('pc7', 'cosford/25-06', 'Six red and white trainers in tight formation'),
    ('p47', 'cosford/26-12', 'A P-47 Thunderbolt flying past with its propeller blurred'),
    ('rafale', 'cosford/26-03', 'A French Rafale in red, white and blue colours banking'),
    ('swordfish', 'cosford/26-07', 'A Swordfish biplane flying low past the trees'),
    ('invader', 'gransden/invader', 'A silver Invader banking to show the underside of its wings'),
    ('smoke_line', 'gransden/i9178', 'A biplane pulling a long trail of white smoke across grey cloud'),
    ('smoke_tip', 'gransden/i9179', 'A biplane banking with white smoke behind it'),
    ('spit', 'gransden/spit', 'A Spitfire flying past with its propeller turning'),
    ('spartan', 'gransden/corsair', 'A polished silver Spartan Executive turning against dark cloud'),
    ('spit_green', 'headcorn/spit_green', 'A green and grey Spitfire flying past in soft light'),
    ('harvard_bank', 'headcorn/harvard_bank', 'A Harvard banking to show its orange striped wings'),
    ('spit_pair', 'headcorn/spit_pair', 'Two Spitfires flying together against pale sky'),
    ('harvard_fly', 'shuttleworth/harvard_fly', 'A Harvard flying towards the camera with its yellow wings spread'),
]})

TEAL, RED, PURPLE, BLUE, SKY, AMBER = '#32B4AF', '#D74949', '#6950A1', '#1F4FA0', '#00A6E2', '#F2B233'


SEA_TIDES = "How much beach you get depends on the tide. I have worked these out for 2027 and gone by the flying times from past shows. They can be out by about half an hour, so please check the official tide tables nearer the show."

def page(c, id, title, panels=(), parent=None, nav=None, intro=None, hero=None):
    p = c['pages'][id]
    v = dict(id=id, title=p.get('title', title), panels=list(panels), photo=p['photo'], intro=p.get('intro', intro or ''), tile=(p.get('name', p.get('title', title)), p['tile']) if id != 'overview' else ('Overview', ''))
    if nav: v['nav'] = nav
    if parent: v['parent'] = parent
    if hero is False: v['hero'] = False
    if 'callout' in p: v['callout'] = p['callout']
    return v


def seaside(c):
    """c: key, show, path, place, official, sea ('the Irish Sea'), pages {id: photo, intro, tile}, extra [(id, title, parent, panels)], and so on."""
    key, place = c['key'], c['place']
    V = lambda *a, **k: page(c, *a, **k)
    views = [
        V('overview', c['show'], ['overview'], nav='Overview'),
        V('your-days', 'Your days', ['days'], nav='Your days'),
        V('getting-here', 'Getting here', ['travel'], nav='Getting here'),
        V('line-up', 'Aircraft line-up', ['lineup'], nav='Line-up'),
        V('where-to-watch', 'Where to watch', ['watch'], nav='Where to watch'),
        V('seafront', 'The seafront', ['seafront'], nav='Seafront'),
        V('photography', 'Photography at ' + place, ['photo'], nav='Photography'),
        V('on-the-day', 'On the day', ['timeline'], nav='On the day'),
        V('where-to-stay', 'Where to stay', ['stay'], nav='Where to stay', intro='stay'),
        V('things-to-do', 'Things to do', [], nav='Things to do'),
        V('quick-checker', 'Quick checker', ['matchcheck'], 'your-days', intro='part:check'),
        V('compare-shows', 'How it compares', ['compare'], 'your-days', intro='part:cmp'),
        V('show-scores', 'How it scores', ['scores'], 'your-days', intro='part:score'),
        V('getting-home', 'Getting home', [], 'getting-here'),
        V('sun-and-light', 'Sun and light', [], 'photography'),
        V('camera-settings', 'Camera settings', [], 'photography', intro='section:phCalc'),
        V('kit-and-checklists', 'Kit and checklists', [], 'photography', intro='section:phKit'),
        V('accessibility', 'Accessibility and needs', [], 'on-the-day'),
        V('weather', 'Weather', [], 'on-the-day'),
        V('what-to-pack', 'What to pack', [], 'on-the-day'),
        V('how-the-day-runs', 'How the day runs', ['dayruns'], 'on-the-day'),
        V('food-and-facilities', 'Food and facilities', ['facilities'], 'on-the-day', intro='facilities'),
        V('help-on-the-day', 'Help on show days', ['help'], 'on-the-day', intro='help'),
    ] + [V(i, t, p, par) for i, t, par, p in c['extra']] + [V('kids-corner', "Kids' Corner", ['kids'], 'things-to-do', hero=False)]
    photos = dict(SEA_PHOTOS)
    photos.update({k: (_P + key + '/' + f + '.webp', alt, '50% 50%', '50% 50%') for k, f, alt in c['views3d']})
    x0 = c['extra_hub']   # the show's own page, used in several boxes
    S = dict(
        SHOW=c['show'], PATH=c['path'], PLACE=place, SOURCE='previews/duxford-event-pages-src/live-%s.html' % key, OUTPUT='previews/%s-event-pages.html' % key,
        SITE_HEADER=True, KEEP_REMOVED=False, TIDY_CHECKED=True, OFFICIAL=c['official'], PHOTOS=photos, VIEWS=views, PARTS={}, SEA=None, CREATIVE=[], TICKET_ROWS=[], REPLACEMENTS=c.get('replacements', []),
        ORDER=['overview', 'your-days', 'getting-here', 'where-to-stay', 'line-up', 'where-to-watch', 'seafront', 'photography', 'on-the-day', 'things-to-do'],
        REMOVED_PANELS=c.get('removed', {'whatyousee': 'line-up'}), GLANCE=c['glance'],
        GLANCE_BIG={'overview': ('What to know before you plan your day', [('calendar', TEAL), ('ticket', RED), ('clock', PURPLE), ('pin', SKY)])},
        HUBS_X2={'overview', 'your-days', 'getting-here', 'line-up', 'where-to-watch', 'seafront', 'things-to-do', 'on-the-day', 'where-to-stay'}, HUB_PHOTO={},
        HUBS={
            'overview': ('Extras', [x0, ('getting-home', 'swap', 'The last trains and the crowds'), ('food-and-facilities', 'cup', 'Food, toilets and access'), ('kids-corner', 'family', 'A spotting mission'), ('weather', 'sun', 'The live forecast'), ('what-to-pack', 'list', 'A list for a day by the sea')]),
            'your-days': ('Still deciding?', [('quick-checker', 'list', 'Six quick questions'), ('compare-shows', 'eye', 'Next to three other shows'), ('show-scores', 'star', 'My rating out of five')]),
            'getting-here': ('More for your journey', [('getting-home', 'swap', 'The last trains and the crowds'), ('accessibility', 'chair', 'Blue Badge parking and getting about'), ('how-the-day-runs', 'clock', 'When to get there')]),
            'line-up': ('More for your day', [x0, ('camera-settings', 'dial', 'A starting point for any aircraft'), ('kids-corner', 'family', 'Aircraft to spot, with Pip')]),
            'where-to-watch': ('More for your spot', [('sun-and-light', 'sun', 'Where the sun will be'), ('food-and-facilities', 'cup', 'Food, toilets and water'), ('accessibility', 'chair', 'Flat routes and toilets')]),
            'seafront': ('More about the seafront', [('weather', 'sun', 'Sea mist, wind and the forecast'), ('what-to-pack', 'list', 'What to bring to the beach'), ('sun-and-light', 'dial', 'Where the sun will be')]),
            'photography': ('Choose what you need', [('sun-and-light', 'sun', 'Where the sun is from each spot'), ('camera-settings', 'dial', 'A starting point for any aircraft'), ('kit-and-checklists', 'list', 'What to pack, and tick off'),
                                                     ('where-to-watch', 'pin', 'The spots on a map', 'Where to stand', c['points_id']), ('seafront', 'wind', 'The tides, the spots and a map'), (HUB_URL, 'camera', 'My guides for any airshow', 'Photography Hub', None)]),
            'on-the-day': ('Get ready for the day', [('accessibility', 'chair', 'Parking, toilets and who to ask'), ('weather', 'sun', 'The live forecast'), ('what-to-pack', 'list', 'A list to tick off'), ('how-the-day-runs', 'clock', 'A sample day'), ('food-and-facilities', 'cup', 'Food, toilets and access'), ('help-on-the-day', 'question', 'If something goes wrong')]),
            'things-to-do': ('More to do', [x0, ('kids-corner', 'family', 'A spotting mission'), ('photography', 'camera', 'Where to stand, settings and ideas')]),
        },
        GETTING_HERE={'questions': 'Travel questions', 'tiles': [
            {'topic': 'rail', 'title': 'Arriving by train', 'line': c['rail_line'], 'col': RED, 'pos': '100% 62%', 'zoom': 1.6, 'src': IMG + 'p-f5256e3cc98791.webp', 'alt': 'A regional train passing a dry stone wall in green countryside'},
            {'topic': 'car', 'title': 'Driving and parking', 'line': c['car_line'], 'col': AMBER, 'pos': '50% 62%', 'src': IMG + 'd691ba3adb99f4f4.webp', 'alt': 'Rows of cars waiting to leave a grass car park'}]},
        PHOTO_CHOOSE='Tap a box and it opens here on the page. Tap it again to close it.',
        JUMPS={
            'your-days': [('Which day', '#pick'), ('Plan your stay', '#plan'), ('Still deciding?', 'Still deciding?')],
            'getting-here': [('Key places', 'Key places')] + c['jump_park'] + [('Plan your route', 'How to get to')],
            'seafront': [('Spot by spot', '#spots'), ('Tides', '#tides'), ('Pick your pitch', '#pitch'), ('Other views', '#ways'), ('More by the sea', 'More about the seafront')],
            'where-to-watch': ([('Compare the spots', 'Where to watch, on the map')] if c.get('spots_map', True) else []) + [('Photo points in 3D', '#' + c['points_id']), ('More for your spot', 'More for your spot')],
            'on-the-day': [('Get ready', 'Get ready for the day'), ('Important information', '#important'), ('Day planner', '#dayplan')],
            'where-to-stay': [('Find a place', '#stayFind'), ('Before you book', '#staytips')],
            'sun-and-light': [('Sun direction in 3D', 'Sun direction'), ('Each spot', '#light'), ('Haze and glare', '#haze')],
            'food-and-facilities': [('What you can bring', '#gtk'), ('Food and drink', 'Food & drink'), ('Toilets', 'Toilets')],
            'photography': [('Sun dial', '#sunDial'), (place + ' in 3D', '#show3d'), ('Choose what you need', '#phChoose'), ('Get creative', '#creative')],
            'things-to-do': [('On the ground', '#museum'), ("What's there", '#inside'), ('More to do', 'More to do'), ('A longer stay', '#weekend')],
            'kids-corner': [('Planes to spot', 'Planes you might'), ('More to find', 'More things'), ('Quiz', 'Pip’s plane quiz'), ('Games', 'Games to play'), ('For grown-ups', 'For grown-ups')],
        },
        FEATURE=c['feature'], ROLL=c['roll'], FAQS=c['faqs'], CAL_TITLE=c['cal_title'], CAL={'page': 'your-days', 'to': 'pick', 'pick': False, 'tbc': True, 'lines': {}}, DAY_STRIP=c['strip'], DAYS=c['days'],
        TRAIN=c['train'], FACTS=c.get('facts', [[TEAL, 'pin'], [RED, 'swap', '#fff'], ['#00703C', 'arrow', '#fff'], [BLUE, 'P', '#fff'], [PURPLE, 'clock', '#fff'], [AMBER, 'info']]),
        STAY_KINDS=c.get('stay_kinds', [('Search sites', 'search', SKY, 'Search site'), ('Campsites', 'camp', TEAL, 'Campsite'), ('Chain hotels', 'chain', RED, 'Chain hotel'), ('Hotels nearby', '.', PURPLE, 'Hotel')]),
        SUN_END='<section class="ph-sec" id="phCreative"', IDEAS=c['ideas'], SHOW_SUN=False,
        SEA_LINE=c['sea_line'], SEA_TIDES=c.get('sea_tides', SEA_TIDES), SEA_SAY=c.get('sea_say', ''), SEA_WAYS=c['sea_ways'], SEA_BOAT=c['sea_boat'],
        SUN_MAP=key, SUN_LINK=SUN_URL + '#shows', SPOTS_TITLE='Photo points on the seafront', SPOTS_LINE='Tap a number to see what you get from that spot, and the dial moves there to show you the light.', SPOTS_FAR=c['spots_far'], SPOTS=c['spots'],
        LIGHT_LEAD='The light at ' + place, LIGHT_TITLE='The sun at each spot', LIGHT_NOTE=c['light_note'], LIGHT=c['light'], HAZE_TITLE='Haze and glare',
        HAZE=[
            ('Into the sun', 'sun', AMBER, "Aircraft go dark against a bright sky. Add about two thirds of a stop, or do the opposite and expose for the sky to get a clean silhouette."),
            ('Sea haze', 'wind', RED, "Damp air over the water makes distant aircraft look soft and grey. Wait for the closer passes, and add a bit of contrast when you edit."),
            ('Grey sky', 'eye', PURPLE, "Smoke and landing lights stand out better, so don't pack up. Add up to one stop, or the aircraft will come out too dark."),
        ],
        D3_TITLE=place + ' in 3D', D3_HEAD='Stand on the seafront', D3_ALT=c['d3_alt'],
        D3_LINE="Pick your spot, the time and the weather, then watch a pass and see what you'd get through your lens.",
        D3_WHAT="A 3D view of the seafront on show day, with the beach, the buildings and the display line in place. You choose where to stand and when, and it shows you what you'd see from there.",
        D3_WHO="Photographers planning a shot, families working out where to sit, and anyone who has never been to an air show and wants to see what it's like first.",
        D3_FEATURES=[
            ('pin', c['d3_places'][0], c['d3_places'][1]), ('sun', 'The sun on show day', 'Into the sun, side light or behind you, at any time'), ('camera', 'Try different lenses', 'See how much of the frame the aircraft fills'),
            ('plane', 'Watch a pass', 'See aircraft run along the display line over the sea'), ('wind', 'Change the weather', 'Bring the cloud down and see what it does to the view'), ('eye', 'The real seafront', c['d3_real'])],
        D3_NOTE="It's a planning guide, not an official plan. The aircraft are examples, not the 2027 line-up. The button opens my list of shows, so pick %s from there." % place,
        CREATE_NOTE='Pick a part of the day and the first three change to suit it. After that it is each kind of shot, and what to carry. The settings are starting points, so get a safe, sharp photo first and then have a play.',
        CREATE_LABEL='Choose the time of day', CREATE_CARDS=[('The shot to go for', c['cards'][0]), ('Where to stand', 'ai_viewers'), ('Settings to start with', c['cards'][1])],
        CREATE_SHOWS=c['times'],
        CREATE_GROUPS=[
            ('The flying', c['shots'] + []),
            ('Light or heavy setup', [
                ('Travelling light', 'light_kit', "One camera, a 100 to 400mm and a small standard zoom or your phone. It suits the train, and you can move along the seafront as the light changes.", 'Two spare batteries, two cards, a cloth and a rain cover, all in one backpack.'),
                ('Heavy setup', 'heavy_kit', "Two cameras, with a 500 or 600mm on one and a 24 to 70mm or 70 to 200mm on the other. The display line is out over the water, so a longer lens earns its place.", 'A monopod, a double harness and something waterproof to put the bag on.'),
                ('Whatever you bring', 'ai_night', "Salt and sand get everywhere. Keep the bag closed, and change lenses with your back to the wind.", 'A blower, a couple of cloths and a plastic bag for wet kit.'),
            ]),
        ],
        THINGS_LEAD=c['things'], INSIDE_TITLE="What's there", MUSEUM_NOTE_TITLE='Before you plan around it', WEEKEND_TITLE='Make a longer break of it', MUSEUM=c['museum'], MUSEUM_NOTE=c['museum_note'],
        NEARBY_NOTE=c.get('nearby_note', "If you're staying over, these are all worth a look. Please check the opening days before you go."), NEARBY=c['nearby'], PAGES=c['own_pages'],
        ACCESS_NOTE=c['access_note'], ACCESS=c['access'], ACCESS_SMALL_TITLE="What isn't confirmed yet", ACCESS_SMALL=c['access_small'], ACCESS_LINKS=c['access_links'],
        IMPORTANT_URL=c['official'], IMPORTANT_LINK="The show's official page", IMPORTANT_NOTE=c['important_note'], IMPORTANT=c['important'],
        WEATHER_TITLE='Sea mist, cloud and wind', WEATHER=[
            ('Sea mist', 'eye', PURPLE, "It can sit over the water while the town is in sunshine. It often lifts, so don't give up on a grey morning."),
            ('Low cloud', 'wind', BLUE, "Teams fly a full looping display when the cloud is high, and a rolling or flat one when it's lower. If it's very low they may not fly."),
            ('Wind', 'wind', RED, 'Strong gusts can stop parachute drops and the lighter aircraft. It also feels a lot colder by the sea.'),
            ('Sun', 'sun', AMBER, "There's hardly any shade. You burn faster than you think with a sea breeze, so keep the sun cream going."),
        ], WEATHER_NOTE=c['weather_note'], RAINY='https://www.ukairshowguide.co.uk/airshow-rainy-day-plan',
        PACK_NOTE=c['pack_note'], HOME_TITLE='Making it easier', HOME=c['home'], HOME_LINK='https://www.ukairshowguide.co.uk/getting-home-from-an-airshow', STAY_TIPS=c['stay_tips'],
    )
    return S

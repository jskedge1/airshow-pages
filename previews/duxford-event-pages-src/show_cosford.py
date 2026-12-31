"""Everything about the RAF Air Show at Cosford, a one day airfield show. show.py has the notes on what each block does.

Build with: python3 build.py cosford

Facts are from rafairshow.co.uk, the RAF Museum and Jack's live page. The 2027 date, gate times and ticket price are confirmed. Where a
detail is from 2026 it says so."""
from show import PHOTOS as _D, SUN_URL, HUB_URL

SHOW = 'The RAF Air Show, Cosford'
PATH = 'cosfordairshow'
PLACE = 'Cosford'
SOURCE = 'previews/duxford-event-pages-src/live-cosford.html'
OUTPUT = 'previews/cosford-event-pages.html'
SITE_HEADER = True
KEEP_REMOVED = False
OFFICIAL = 'https://rafairshow.co.uk'
FAQ = OFFICIAL + '/frequently-asked-questions/'
TERMS = OFFICIAL + '/terms-conditions-of-entry/'

_IMG = 'https://jskedge1.github.io/airshow-pages/camping-layout/img/'
_OWN = 'duxford-event-pages-src/photos-cosford/'
PHOTOS = {k: v for k, v in _D.items() if k.startswith('ai_') or k in ('light_kit', 'heavy_kit', 'f16_pan', 'spitfire_pan')}
# his own photos from Cosford in 2023, 2024, 2025 and 2026
PHOTOS.update({k: (_OWN + f + '.webp', alt, '50% 50%', '50% 50%') for k, f, alt in [
    ('bbmf', '25-01', 'A Lancaster, a Spitfire and a Hurricane flying in formation against grey cloud'),
    ('spit_under', '23-01', 'A Spitfire in invasion stripes banking to show the underside of its wings'),
    ('swiss', '23-02', 'Four red and white F-5 jets in close formation'),
    ('hawk_red', '23-04', 'A Red Arrows Hawk banking to show its white arrow markings'),
    ('lancaster', '23-05', 'A Lancaster bomber banking overhead'),
    ('chinook_fly', '23-06', 'A Chinook helicopter turning against blue sky'),
    ('typhoon', '23-07', 'A Typhoon pulling away with its afterburners lit'),
    ('f35_hover', '23-12', 'An F-35 flying slowly with its undercarriage and lift fan door open'),
    ('smoke', '23-14', 'Red Arrows trailing red, white and blue smoke in a curve across the sky'),
    ('typhoon_stripes', '24-01', 'A Typhoon painted in black and white invasion stripes flying past'),
    ('b17', '24-03', 'The B-17 Sally B flying past side on'),
    ('f35', '24-06', 'An F-35 climbing away against a pale sky'),
    ('hawk_ground', '24-08', 'A Red Arrows Hawk parked under a cloudy sky'),
    ('jaguar', '24-09', 'A Jaguar parked on the static display with its canopy open'),
    ('typhoon_top', '24-10', 'A Typhoon in invasion stripes banking to show the top of its wings'),
    ('hurricane', '24-12', 'A Hurricane banking to show its roundels'),
    ('pitts', '24-14', 'A red, white and blue Pitts biplane trailing white smoke'),
    ('pc7', '25-06', 'Six red and white trainers in tight formation'),
    ('p47_ground', '25-07', 'A P-47 Thunderbolt with a checked nose rolling across the grass'),
    ('wildcats', '25-08', 'Two Wildcat helicopters hovering one above the other'),
    ('chinook_tilt', '25-09', 'A Chinook pulling up steeply in front of the trees'),
    ('hangar_jets', '25-11', 'Jets parked close together on the static display'),
    ('apache', '26-01', 'An Apache helicopter in the hover'),
    ('spit_stripes', '26-02', 'A Spitfire in invasion stripes showing the top of its wings'),
    ('rafale', '26-03', 'A French Rafale in red, white and blue colours banking'),
    ('harrier', '26-04', 'A Harrier parked nose on under dark cloud'),
    ('c17', '26-05', 'A grey C-17 transport aircraft flying past'),
    ('jaguar_low', '26-06', 'A Jaguar on the grass seen from low down at the nose'),
    ('swordfish', '26-07', 'A Swordfish biplane flying low past the trees'),
    ('tornado_front', '26-08', 'A Tornado parked head on in front of the trees'),
    ('chinook_ground', '26-09', 'A Chinook parked on the grass'),
    ('typhoon_nose', '26-11', 'The nose and cockpit of a parked Typhoon'),
    ('p47', '26-12', 'A P-47 Thunderbolt flying past with its propeller blurred'),
    ('jaguar_dark', '26-13', 'A dark grey Jaguar parked on the grass'),
]})

VIEWS = [
    dict(id='overview', nav='Overview', title='The RAF Air Show', panels=['overview'], photo='bbmf', intro='hero',
         tile=('Overview', ''), next=[], callout=('Sunday 13 June 2027, tickets are on sale', 'Tickets', '#tickets')),
    dict(id='tickets', nav='Tickets', title='Tickets', panels=[], photo='swiss',
         intro="=It's one day, it's advance tickets only, and the 2026 show sold out.|Nothing is sold at the gate, so please don't travel without a ticket. I would buy yours as early as you can.",
         tile=('Tickets', 'What it costs, what is included and how to buy.'),
         callout=('Adults are £50 and under 16s go free with an adult', 'Official ticket page', OFFICIAL + '/tickets-hospitality/')),
    dict(id='getting-here', nav='Getting here', title='Getting here', panels=['travel'], photo='ai_carpark', intro='=The M54, the car parks, Cosford station and the queues, all in one place.',
         tile=('Getting here', 'The M54, the car parks, Cosford station and the queues.')),
    dict(id='line-up', nav='Line-up', title='Aircraft line-up', panels=['lineup'], photo='rafale',
         intro="=The 2027 line-up isn't out yet, so this is the 2026 one to give you an idea.|I'll add aircraft here as they are announced. Line-ups can change right up to show day.",
         tile=('Aircraft line-up', 'The 2026 line-up to give you an idea, until 2027 is announced.')),
    dict(id='where-to-watch', nav='Where to watch', title='Where to watch', panels=['watch'], photo='hawk_red',
         intro='=The crowd line runs along the north side of the runway, so you look south across it to the display.|Think about where you want to be along the line, how much space you need, and how close you would like the food and toilets.',
         tile=('Where to watch', 'The best spots on the crowd line, compared, with a map for photographers.')),
    dict(id='photography', nav='Photography', title='Photography at Cosford', panels=['photo'], photo='swordfish',
         intro="=Cosford is a lovely show for photos, with close displays, a runway and a big static park.|You look towards the sun until early afternoon, so I would do the static aircraft first and save the close ups for later.",
         tile=('Photography', 'When the light comes round, settings for what is flying, and what to bring.'),
         callout=('See where the sun will be before you go', 'Use the sun dial', '#photography', 'sunDial')),
    dict(id='on-the-day', nav='On the day', title='On the day', panels=['timeline'], photo='hawk_ground',
         intro="=All the important information for show day in one place, from what to bring and access to the weather and what to do if something goes wrong.|Answer five quick questions and I'll put together a personal plan for you to print or save.",
         callout=('Got your tickets already?', 'Make my day plan', '#on-the-day', 'dayplan'),
         tile=('On the day', 'Your day planner, the live weather, food, facilities and help.')),
    dict(id='where-to-stay', nav='Where to stay', title='Where to stay', panels=['stay'], photo='ai_hotel', intro='stay',
         tile=('Where to stay', 'Hotels, inns and campsites around Telford and Wolverhampton.')),
    dict(id='things-to-do', nav='Things to do', title='Things to do', panels=[], photo='chinook_ground',
         intro="=There's plenty to do besides the flying, from the static park to the RAF Museum next door.",
         tile=('Things to do', "The static park, the museum, Kids' Corner and ideas for a longer stay.")),
    # sub pages
    dict(id='quick-checker', parent='tickets', title='Quick checker', panels=['matchcheck'], photo='ai_family', intro='part:check',
         tile=('Quick checker', 'Six quick questions to see if this show suits your group.')),
    dict(id='compare-shows', parent='tickets', title='How it compares', panels=['compare'], photo='c17', intro='part:cmp',
         tile=('How it compares', 'Cosford next to three shows people often weigh it up against.')),
    dict(id='show-scores', parent='tickets', title='How it scores', panels=['scores'], photo='spit_under', intro='part:score',
         tile=('How it scores', 'My rating out of five for each part of the day.')),
    dict(id='getting-home', parent='getting-here', title='Getting home', panels=[], photo='ai_findcar', intro='=Everyone leaves the same airfield at about the same time, so it helps to plan it before you go.',
         tile=('Getting home', 'The last trains, the exits, and how to beat the queues.')),
    dict(id='sun-and-light', parent='photography', title='Sun and light', panels=[], photo='f35', intro='=When the sun comes round at each part of the crowd line, and what a hot runway does to your photos.',
         tile=('Sun and light', 'When the sun comes round at each spot.')),
    dict(id='camera-settings', parent='photography', title='Camera settings', panels=[], photo='typhoon', intro='section:phCalc',
         tile=('Camera settings', 'A starting point for the aircraft and the weather.')),
    dict(id='kit-and-checklists', parent='photography', title='Kit and checklists', panels=[], photo='ai_bigbag', intro='section:phKit',
         tile=('Kit and checklists', 'A kit planner, two lists to tick off, and a copy to print.')),
    dict(id='accessibility', parent='on-the-day', title='Accessibility and needs', panels=[], photo='ai_wheelchair', intro='=Parking, toilets, carer tickets and who to ask, for anyone who needs a bit more planning.',
         tile=('Accessibility and needs', 'Parking, toilets, carer tickets and who to ask.')),
    dict(id='weather', parent='on-the-day', title='Weather', panels=[], photo='ai_rain', intro="=The live forecast for the airfield, and what the weather does to the flying.|It's a one day show, so there is no second chance if the weather is poor.",
         tile=('Weather', 'The live forecast, and what it does to the flying.')),
    dict(id='what-to-pack', parent='on-the-day', title='What to pack', panels=[], photo='ai_daybag', intro="=You'll be on an open airfield all day, so pack for sun, wind and a shower. Tick things off as you go.",
         tile=('What to pack', 'A list to tick off, and what to leave at home.')),
    dict(id='how-the-day-runs', parent='on-the-day', title='How the day runs', panels=['dayruns'], photo='chinook_tilt', intro='=This is a sample day for a family arriving by car, based on the 2026 timings.',
         tile=('How the day runs', 'From the M54 in the morning to the last display.')),
    dict(id='food-and-facilities', parent='on-the-day', title='Food and facilities', panels=['facilities'], photo='ai_burgers', intro='facilities',
         tile=('Food and facilities', 'Food, toilets, paying and what you can bring.')),
    dict(id='help-on-the-day', parent='on-the-day', title='Help on show days', panels=['help'], photo='wildcats', intro='help',
         tile=('Help on show days', 'What to do if something goes wrong, and quick answers.')),
    dict(id='static-park', parent='things-to-do', title='The static park', panels=[], photo='harrier', intro="=This is the best way to spend the morning, and it's one of the biggest reasons I like Cosford.|A lot of it comes from the station itself, where RAF engineers learn on real aircraft.",
         tile=('The static park', 'Aircraft up close, the hangars and the RAF Village.')),
    dict(id='raf-museum', parent='things-to-do', title='RAF Museum Midlands', panels=[], photo='tornado_front', intro="=The museum is on the same airfield as the show, and it's worth a visit of its own.",
         tile=('RAF Museum Midlands', 'What to see, and how it works on show day.')),
    dict(id='kids-corner', parent='things-to-do', title="Kids' Corner", panels=['kids'], photo='ai_ears', hero=False, intro='',
         tile=("Kids' Corner", 'A spotting mission for children, and tips for a family day.')),
]
ORDER = ['overview', 'tickets', 'getting-here', 'where-to-stay', 'line-up', 'where-to-watch', 'photography', 'on-the-day', 'things-to-do']
PARTS = {}
REMOVED_PANELS = {'whatyousee': 'line-up'}

GLANCE = {
    'overview': ('At a glance', [('Date', 'Sunday 13 June 2027'), ('Tickets', '£50 for an adult, advance only'), ('Parking', 'Included in your ticket'), ('Station', 'Cosford, under 300 metres away')]),
    'tickets': ('Tickets at a glance', [('Show day', 'Sunday 13 June 2027'), ('Adults', '£50, advance tickets only'), ('Children', 'Under 16s free with a paying adult')]),
    'where-to-watch': ('At a glance', [('First time here', 'Crowd line centre'), ('More room', 'Past the Cosford Club'), ('Easy way out', 'The end nearest the station')]),
    'photography': ('At a glance', [('Best light', 'From about 15:40 at the centre, 13:20 at the south west end'), ('Do first', 'The static park, before 10:00'),
                                    ('Shutter speed for prop blur', '1/160 to 1/250'), ('Watch out for', 'Heat haze over the runway')]),
    'on-the-day': ('At a glance', [('Gates open', '08:00'), ('Flying', 'From about 11:30 in 2026'), ('Showground closes', '19:00'), ('Flying times', 'Only in the £10 programme')]),
}
GLANCE_BIG = {'overview': ('What to know before you plan your day', [('calendar', '#32B4AF'), ('ticket', '#D74949'), ('pin', '#6950A1'), ('swap', '#00A6E2')])}
TICKET_ROWS = []

HUBS_X2 = {'overview', 'tickets', 'getting-here', 'line-up', 'where-to-watch', 'things-to-do', 'on-the-day'}
HUB_PHOTO = {}
HUBS = {
    'overview': ('Extras', [('quick-checker', 'list', 'Does it suit your group?'), ('static-park', 'plane', 'Aircraft up close'), ('food-and-facilities', 'cup', 'Food, toilets and paying'),
                            ('kids-corner', 'family', 'A spotting mission'), ('weather', 'sun', 'The live forecast'), ('help-on-the-day', 'question', 'If something goes wrong')]),
    'tickets': ('Still deciding?', [('quick-checker', 'list', 'Six quick questions'), ('compare-shows', 'eye', 'Next to three other shows'), ('show-scores', 'star', 'My rating out of five')]),
    'getting-here': ('More for your journey', [('getting-home', 'swap', 'The exits and last trains'), ('accessibility', 'chair', 'Blue Badge parking and getting about'), ('how-the-day-runs', 'clock', 'When to leave home')]),
    'line-up': ('More for your day', [('static-park', 'plane', 'See aircraft up close'), ('camera-settings', 'dial', 'A starting point for any aircraft'), ('kids-corner', 'family', 'Aircraft to spot, with Pip')]),
    'where-to-watch': ('More for your spot', [('sun-and-light', 'sun', 'When the sun comes round'), ('food-and-facilities', 'cup', 'Food, toilets and water'), ('accessibility', 'chair', 'Getting about on grass')]),
    'photography': ('Choose what you need', [('sun-and-light', 'sun', 'When the sun comes round, and haze'), ('camera-settings', 'dial', 'A starting point for any aircraft'),
                                             ('kit-and-checklists', 'list', 'What to pack, and tick off'), ('where-to-watch', 'pin', 'Nine spots on a map', 'Where to stand', 'photoMap'),
                                             ('static-park', 'plane', 'Cockpits, noses and engines'), (HUB_URL, 'camera', 'My guides for any airshow', 'Photography Hub', None)]),
    'on-the-day': ('Get ready for the day', [('accessibility', 'chair', 'Parking, toilets and who to ask'), ('weather', 'sun', 'The live forecast'), ('what-to-pack', 'list', 'A list to tick off'),
                                             ('how-the-day-runs', 'clock', 'A sample day'), ('food-and-facilities', 'cup', 'Food, toilets and paying'), ('help-on-the-day', 'question', 'If something goes wrong')]),
    'things-to-do': ('More to do', [('static-park', 'plane', 'Aircraft, hangars and the RAF Village'), ('raf-museum', 'eye', 'Next door to the show'), ('kids-corner', 'family', 'A spotting mission')]),
}
CREATIVE = []
REPLACEMENTS = [
    ('along Newport Road, which is closed to traffic on show day.', 'along Newport Road, which was closed to traffic on show day in 2026.', 1),
    ("steps.push([870,'The light improves','From mid afternoon the sun swings round behind you, giving much better light on the aircraft than around midday.']);",
     "steps.push([940,'The light improves','From about 15:40 the sun is behind you at the middle of the crowd line, giving much better light on the aircraft than around midday.']);", 1),
    ('children love the chance to meet the Red Arrows pilots for stickers and photos.', 'children love meeting the display teams for stickers and photos. The 2027 teams are still to be confirmed.', 1),
    ('<span class="tag">Part 2026</span>', '<span class="tag">2027 travel</span>', 1),
    ("When I last checked, nobody had listed ", "Nobody has listed ", 1),
    ('Once the 2027 show is within forecast range, about two weeks out,', 'Once the 2027 show is within forecast range, about a week out,', 1),
]
GETTING_HERE = {
    'questions': 'Travel questions',
    'tiles': [
        {'topic': 'rail', 'title': 'Arriving by train', 'line': 'Cosford station, under 300 metres from the entrance', 'col': '#D74949', 'pos': '100% 62%', 'zoom': 1.6,
         'src': _IMG + 'p-f5256e3cc98791.webp', 'alt': 'A regional train passing a dry stone wall in green countryside'},
        {'topic': 'car', 'title': 'Driving and parking', 'line': 'M54 junction 3, then follow the air show signs', 'col': '#F2B233', 'pos': '50% 62%',
         'src': _IMG + 'd691ba3adb99f4f4.webp', 'alt': 'Rows of cars waiting to leave a grass car park'},
    ],
}
PHOTO_CHOOSE = 'Tap a box and it opens here on the page. Tap it again to close it.'
JUMPS = {
    'tickets': [('What it covers', '#ticket-info'), ('Before you buy', '#buying'), ('Still deciding?', 'Still deciding?')],
    'getting-here': [('Key places', 'Key places'), ('Arriving', 'How arrival works'), ('Parking', 'Parking at RAF Cosford'), ('Plan your route', 'How to get to')],
    'where-to-watch': [('Compare the spots', 'Where to watch, on the map'), ('Photo points in 3D', '#photoMap'), ('More for your spot', 'More for your spot')],
    'on-the-day': [('Get ready', 'Get ready for the day'), ('Important information', '#important'), ('Day planner', '#dayplan')],
    'where-to-stay': [('Find a place', '#stayFind'), ('Before you book', '#staytips')],
    'sun-and-light': [('Sun direction in 3D', 'Sun direction'), ('Each spot', 'The sun at each'), ('Haze and glare', '#haze')],
    'food-and-facilities': [('What you can bring', '#gtk'), ('Food and drink', 'Food & drink'), ('What to expect', 'What to expect'), ('Toilets', 'Toilets')],
    'photography': [('Sun dial', '#sunDial'), ('Cosford in 3D', '#show3d'), ('Choose what you need', '#phChoose'), ('Get creative', '#creative')],
    'things-to-do': [('The RAF Village', '#museum'), ("What's there", '#inside'), ('More to do', 'More to do'), ('A longer stay', '#weekend')],
    'kids-corner': [('Planes to spot', 'Planes you might'), ('More to find', 'More things'), ('Quiz', 'Pip’s plane quiz'), ('Games', 'Games to play'), ('For grown-ups', 'For grown-ups')],
}
FEATURE = {'photo': 'jaguar', 'title': "Don't miss the static park",
           'words': ['Gates open at 08:00 and the flying starts late in the morning, so you have a few hours to look around first.',
                     "A lot of the aircraft come from the station itself, where the RAF trains its engineers. Some are opened up so you can take a look inside, and children love sitting where a fast jet pilot would."],
           'button': "See what's on the ground", 'page': 'static-park'}
ROLL = ['smoke', 'hurricane', 'chinook_fly', 'typhoon_top', 'pitts', 'apache', 'lancaster']
FAQS = ['Can I buy a ticket on the day?', 'Where can I be dropped off?', 'Can I bring my dog?', 'Can I bring a barbecue?', 'Can I smoke or vape?', 'Is the station step free?']

CAL_TITLE = 'How Sunday 13 June runs'
CAL = {'page': 'tickets', 'to': 'ticket-info', 'pick': False, 'lines': {}}
DAY_STRIP = [('07:30', 'On the M54', 'Aim to be here before the queues build on the A41'), ('08:00', 'Gates open', 'Save your spot, then see the static park'),
             ('11:30', 'Flying starts', 'About this time in 2026'), ('18:00', 'Flying ends', 'About this time'), ('19:00', 'Showground closes', 'Stay a while and let the queues go down')]
TRAIN = ['Trains to Cosford station, with live times', 'Any changes on the way', 'The walk from the platform to the entrance']
FACTS = [['#32B4AF', 'pin'], ['#D74949', 'swap', '#fff'], ['#00703C', 'arrow', '#fff'], ['#1F4FA0', 'P', '#fff'], ['#6950A1', 'clock', '#fff']]
STAY_KINDS = [('Search sites', 'search', '#00A6E2', 'Search site'), ('Campsites', 'camp', '#32B4AF', 'Campsite'), ('Inns and local hotels', 'b&b', '#6950A1', 'Inn or local hotel'), ('Hotel chains', '.', '#D74949', 'Hotel chain')]
SUN_END = '<section class="ph-sec" id="phCreative"'
IDEAS = 5

TICKET_TITLE, BUYING_TITLE = "What it costs and what's included", 'Before you buy'
TICKETS = [
    ('Adult ticket', 'ticket', '#D74949', "£50 for 2027. It's advance only, and it covers the flying display, the static aircraft and the exhibitions."),
    ('Under 16s', 'family', '#32B4AF', "Free with a paying adult. Say how many children are coming when you book, as they won't get a ticket of their own."),
    ('Parking', 'pin', '#1F4FA0', "Included, mostly on grass. There's no permit to buy, just follow the air show signs and the stewards."),
    ('Hospitality', 'chair', '#6950A1', 'The Cosford Club is £95 and the 38 Club, with lunch and its own parking, is £146. Ages 5 to 11 pay £45 or £80, and under 5s go free.'),
    ('Photography enclosure', 'camera', '#F2B233', 'The Jerry Fray enclosure is £95, with raised platforms near the middle of the crowd line. There are 250 places and it is for ages 16 and over.'),
    ('Carers', 'question', '#00A6E2', 'Qualifying disabled visitors can bring a registered carer free of charge. Sort this out when you book.'),
]
BUYING = [
    ('Buy early', 'clock', '#D74949', "The 2026 show sold out before the day. Nothing is sold at the gate or at the museum next door."),
    ("Can't make it any more?", 'swap', '#6950A1', "Tickets aren't refundable. General admission tickets can only be resold through See Tickets, and concessionary tickets can't be resold."),
    ('Bad weather', 'wind', '#1F4FA0', "It's a one day show with no spare day. If the flying is cut back there are no refunds, so keep that in mind when you book."),
]

SUN_MAP = 'cosford'
SUN_LINK = SUN_URL + '#shows'
SPOTS_TITLE, SPOTS_LINE = 'Photo points on the crowd line', 'Tap a number to see what you get from that spot, and the dial moves there to show you the light. The dial looks straight out from most spots. At 4, 6 and 7 it looks along the airfield, the way I would point a camera, so the times are different from the list above.'
SPOTS_FAR = 'Spots 8 and 9 are off the edge of this picture, so their pins only show the direction.'
SPOTS = [
    ('1', 'Crowd line centre', 'Most of the display is flown to here, so the passes run in right in front of you. The parked display aircraft are just beyond the fence.', 'It fills from the moment the gates open. Go here first and save your spot before you look around.'),
    ('2', 'Jerry Fray Photography Enclosure', 'The official photography spot, with raised viewing platforms near the middle of the line.', "It's a paid ticket for adults and the places on the platforms aren't reserved, so get there early."),
    ('3', 'The Cosford Club', 'The same view as the enclosure next door, with seats, a garden and its own toilets.', "I would pick this one if you're bringing under 16s, as they aren't allowed in the photography enclosure."),
    ('4', 'Past the Cosford Club', 'A bit quieter, and aircraft turn here to run in again, so you see a lot of topsides.', 'This is where I would be from mid afternoon, looking back along the runway with the sun behind me.'),
    ('5', 'Behind the crowd, with a step ladder', "A clear view over people's heads to the aircraft and the runway.", 'Ladders can be up to 1.5 metres and must be more than 10 metres from the crowd line. Pace it out, and keep off the walkway.'),
    ('6', 'Nearest the station', 'Arrivals from the east come past you first, and you can be out quickly when the flying finishes.', "It's further from the middle of the display, so I would come here if you need to catch an early train."),
    ('7', 'North east end', 'The nearest public fence to that end of the runway, for aircraft lining up and landing.', 'Keep it for the afternoon, when the sun moves round behind you. Bring water, as the food and toilets are a walk back.'),
    ('8', 'The static park', 'Two rows of parked aircraft, close enough for a wide lens or your phone.', 'Do this as soon as the gates open, before the crowds get into your photos.'),
    ('9', 'Albrighton Trust field', "Outside the airfield, about a mile east. You see the bigger, higher displays but not the low passes.", "In 2026 parking here was £25 a car. There's no static park or commentary, so it's a second choice if you miss out on tickets."),
]
LIGHT_LEAD, HAZE_TITLE = 'The light at Cosford', 'Haze and glare'
LIGHT_NOTE = 'These are for Sunday 13 June, give or take five minutes. They change with the way you look, so each one says which way that is.'
LIGHT = [('Centre, looking straight out', '#D74949', '09:30 to 13:40', '13:40 to 15:40', 'From about 15:40'), ('South west end, back up the runway', '#32B4AF', 'Until about 11:40', '11:40 to 13:20', 'From about 13:20'),
         ('Station end, towards the centre', '#6950A1', '12:35 to 16:30', 'From about 16:30', 'Before 10:25'), ('North east end, along the runway', '#00A6E2', 'Until about 11:50', '11:50 to 13:30', 'From about 13:30')]
HAZE = [
    ('Heat haze', 'wind', '#D74949', 'Hot air over the runway makes take offs look soft, and no lens fixes it. Get them early in the day, or wait until the aircraft is up and away from the ground.'),
    ('Into the sun', 'sun', '#F2B233', 'Around midday the aircraft are dark against a bright sky. Add about two thirds of a stop, or go the other way and expose for a silhouette with smoke.'),
    ('Grey sky', 'eye', '#6950A1', "Don't pack up. Flat light is kind to grey jets and dark paint. Add up to a stop, and wait for vapour when a fast jet turns hard."),
]

D3_TITLE, D3_HEAD, D3_ALT = 'Cosford in 3D', 'Stand on the crowd line', 'The airfield at Cosford in the 3D view, with the runway, the crowd line and the car parks'
D3_LINE = "Pick your spot, the time and the weather, then watch a pass and see what you'd get through your lens."
D3_WHAT = "A 3D view of the airfield on show day, with the runway, the hangars and the crowd line in place. You choose where to stand and when, and it shows you what you'd see from there."
D3_WHO = "Photographers planning a shot, families working out where to sit, and anyone who has never been to an air show and wants to see what it's like first."
D3_FEATURES = [
    ('pin', 'Three places to stand', 'Crowd line centre, past the Cosford Club and nearest the station'),
    ('sun', 'The sun on 13 June', 'Into the sun, side light or behind you, at any time of day'),
    ('camera', 'Try different lenses', 'See how much of the frame the aircraft fills'),
    ('plane', 'Watch a pass', 'See aircraft run along the display line in front of you'),
    ('wind', 'Change the weather', 'Bring the cloud down and see what it does to the view'),
    ('eye', 'The real airfield', 'The runway, taxiways, hangars and roads are laid out from the map'),
]
D3_NOTE = "It's a planning guide, not an official plan. The aircraft are examples, not the 2027 line-up, and the crowd line follows the 2026 map. The button opens my list of shows, so pick Cosford from there."

CREATE_NOTE = 'Pick a part of the day and the first three change to suit it. After that it is where to stand for each kind of shot, the aircraft on the ground, and what to carry. The settings are starting points, so get a safe, sharp photo first and then have a play.'
CREATE_LABEL = 'Choose the time of day'
CREATE_CARDS = [('The shot to go for', 'typhoon_stripes'), ('Where to stand', 'ai_viewers'), ('Settings to start with', 'spit_stripes')]
CREATE_SHOWS = [
    ('gates', 'Gates open', [
        4,
        "Go to the static park first, then along the fence to the parked display aircraft. If you're saving a spot on the crowd line, do that before anything else.",
        "Aperture priority at f/8 with a 24 to 70mm or your phone. For close ups, open up to f/4 so the barriers and bins behind go soft."]),
    ('midday', 'Late morning', [
        "The sun is in front of you, so go for smoke, clean shapes and helicopters. Save your close ups of jets for later on.",
        "The south west end, looking back up the runway. The sun moves off to your side there by about 11:40, two hours before it does at the centre.",
        "Add two thirds of a stop so the aircraft aren't black. 1/320 for propellers and 1/1250 for jets."]),
    ('after', 'Afternoon', [
        "This is the time for close ups and topsides. Wait for a bank, when the light catches the top of the wings.",
        "The centre from about 15:40, when the sun is behind you. The south west end is good for the whole afternoon.",
        "1/1250 or faster for jets, and take your exposure compensation back off. For propellers, start at 1/320 and work down to 1/160."]),
    ('cloud', 'Cloud or showers', [
        "Look for vapour over the wings, landing lights and afterburners, as they all show up better against a dark sky.",
        "Stay near the middle and keep your rain cover on. When a shower comes through, the static aircraft look great with wet paint.",
        "Add up to one stop, as a grey sky makes everything too dark. Let the ISO go up before you drop below 1/1000 for jets."]),
]
CREATE_GROUPS = [
    ('Where to stand for each shot', [
        ('Side on pass', 'b17', "Crowd line centre, where the display passes run straight in front of you. Start following the aircraft early, press the shutter as it comes level and keep moving after you stop.", '1/320, then 1/250 and 1/160 for propellers. 1/1250 for jets.'),
        ('Top of the wings', 'typhoon_top', 1, '1/1250 or faster for jets, in short bursts of three to five.'),
        ('Take offs and landings', 'p47_ground', 0, '1/320 to begin with for propellers, with a few focus points on the nose.'),
        ('Smoke', 'smoke', 2, 'Zoom out more than you think, and leave space in front of the aircraft as well.'),
        ('Propeller blur', 'p47', "Anywhere along the line works, but a clean background helps. Trees behind a low pass give you a real sense of speed.", 'Shutter priority at 1/160 to 1/250, with stabilisation in panning mode.'),
        ('Formations', 'pc7', "Stay near the centre and zoom out before they arrive, so you aren't cutting off a wing tip. Wait until the gaps look even, then take a short burst.", '1/1250 at f/8 for jets, or 1/320 at f/8 for propellers.'),
    ]),
    ('The static park and the airfield', [
        ('Get down low', 'jaguar_low', 'Kneel down and the aircraft looks bigger, with sky behind it in place of barriers and people. Move a step left or right until the background is clean.', 'f/8, and focus on the nose.'),
        ('Go in close', 'typhoon_nose', "Cockpits, intakes, panel lines and unit badges all tell the story. Take one wide photo, then three close ones of the same aircraft, and they make a lovely set.", 'f/4 to f/5.6 to soften what is behind.'),
        ('Rows of jets', 'hangar_jets', 'Stand at the end of a row and use a longer lens, so the noses stack up behind each other.', '70 to 200mm at f/8.'),
        ('Head on', 'jaguar_dark', 'Line yourself up exactly with the nose. A dark sky behind it adds a lot, so go back if the weather changes.', 'f/8, with the camera level with the intakes.'),
        ('Helicopters', 'apache', "They hover in one place, so you have time to get your framing right. Wait for the nose to come round to you.", '1/200 or slower, so the rotor blades blur.'),
        ('Say it is Cosford', 'chinook_ground', 3, 'f/8 at about 1/500, with a standard zoom or your phone.'),
    ]),
    ('Light or heavy setup', [
        ('Travelling light', 'light_kit', "One camera, a 100 to 400mm and a small standard zoom or your phone. It suits the train, and you can move along the crowd line as the light changes.", 'Two spare batteries, two cards, a cloth and a rain cover, all in one backpack.'),
        ('Heavy setup', 'heavy_kit', "Two cameras, with a 500 or 600mm on one and a 24 to 70mm or 70 to 200mm on the other. It can be 800 metres from the furthest car park, so pick one spot and stay put.", 'A monopod, a double harness and a groundsheet for the bag.'),
        ('Whatever you bring', 'ai_night', "A folding chair, water, sun cream, ear defenders and a waterproof. There's almost no shade on the crowd line.", 'Back up your old photos, format your cards and charge everything the night before.'),
    ]),
]

# ---------- Things to do ----------
THINGS_LEAD = ('The RAF Village', "This is the RAF's own show, so the RAF Village is bigger here than anywhere else. It's a great way for your kids to learn about the different roles in the RAF, and if anyone in your group would like to join, it's the place to ask.",
               "Children love to see the display teams on the ground, like the Red Arrows pilots and their ground crew, and they can get stickers and take photos with them when the teams are there. The 2027 teams aren't confirmed yet, but the RAF Typhoon Display Team, the Black Cats and the Battle of Britain Memorial Flight have often been there too.")
INSIDE_TITLE, MUSEUM_NOTE_TITLE, WEEKEND_TITLE = "What's there", 'Before you plan around it', 'Make a weekend of it'
MUSEUM = [
    ('Static aircraft', 'plane', '#32B4AF', 'Training aircraft from the station, aircraft from the museum and visitors from other air forces, all on one airfield.'),
    ('STEM hangars', 'star', '#D74949', 'Hands on activities and technology stands about the engineering that keeps the RAF flying. Good for a teenager thinking about what to do after school.'),
    ('Vintage Village', 'clock', '#6950A1', "It's marked on the 2026 showground map, near the static aircraft. I'm waiting for the 2027 details."),
]
MUSEUM_NOTE = "This is based on the 2026 show. The 2027 plans aren't out yet, so some of it may change."
NEARBY_NOTE = "If you're staying over, these are all worth a look. Please check the opening days before you go."
NEARBY = [
    ('Ironbridge Gorge', 'clock', 'A Victorian town and museums, now with the National Trust', 'https://www.nationaltrust.org.uk/visit/shropshire-staffordshire/ironbridge-gorge'),
    ('Severn Valley Railway', 'swap', 'Steam trains, about 16 miles away', 'https://svr.co.uk/'),
    ('David Austin Roses', 'sun', 'Free rose gardens at Albrighton', 'https://www.davidaustinroses.co.uk/pages/plant-centre-and-gardens'),
    ('Weston Park', 'family', 'A stately house, gardens and parkland', 'https://www.weston-park.com/visit/'),
    ('Boscobel House', 'eye', 'Where Charles II hid, due to reopen in March 2027', 'https://www.english-heritage.org.uk/visit/places/boscobel-house-and-the-royal-oak/'),
    ('Hoo Zoo and Dinosaur World', 'paw', 'A family zoo near Telford', 'https://www.hoo-zoo.com/'),
]
PAGES = {
    'static-park': [
        ('park', "What you'll see", '', [
            ('RAF training aircraft', 'plane', '#32B4AF', 'Cosford is where the RAF trains its engineers, so jets like the Jaguar and Tornado are wheeled out for the day. You get closer to them here than almost anywhere.'),
            ('Take a look inside', 'eye', '#6950A1', 'Some aircraft are opened up. The queues are shortest first thing, so pick the one you want most and go there first.'),
            ('Visiting air forces', 'star', '#D74949', 'Aircraft come in from other countries too. The crews are usually happy to chat, and some sell patches and other merch beside the aircraft.'),
            ('STEM hangars', 'dial', '#00A6E2', 'Hands on engineering and technology, and somewhere to get out of the sun or a shower.'),
            ('RAF stands', 'family', '#F2B233', 'You can talk to the people who do the jobs, from pilots to engineers and medics.'),
            ('Parked display aircraft', 'camera', '#1F4FA0', 'The ones that fly from Cosford park on the grass in front of the crowd line, so you see them start up, roll out and come back.'),
        ]),
        ('when', 'Getting the best of it', '', [
            ('Go early', 'clock', '#32B4AF', 'Gates open at 08:00 and the flying started at about 11:30 in 2026. That gives you around three hours before everyone turns to look at the sky.'),
            ('Or go late', 'moon', '#6950A1', 'The showground stays open until 19:00. A last walk round after the flying is much quieter, and the car park queues go down while you do it.'),
            ('For photos', 'camera', '#D74949', 'I would be there before 10:00 for clean shots. Bring a standard zoom, and kneel down to lose the barriers.'),
        ]),
    ],
    'raf-museum': [
        ('day', 'On show day', '', [
            ('Getting in', 'ticket', '#D74949', 'In 2026 you could only get into the museum on the day with an air show ticket. The 2027 plans are not out yet, but I would expect the same.'),
            ('A good place to shelter', 'wind', '#00A6E2', "It's the best spot to cool off or get out of a shower, so it fills up when the weather turns."),
            ('Changing Places toilet', 'chair', '#6950A1', "There's one inside the museum on show day. Plan your route to it before the flying starts."),
        ]),
        ('visit', 'On any other day', '', [
            ('Free to get in', 'star', '#32B4AF', "The museum is free, and it recommends booking your visit ahead. It's normally open from 10:00 to 17:00 between March and October."),
            ('Parking', 'pin', '#1F4FA0', 'Cars and motorbikes are £7.50 for up to 7 hours. Blue Badge holders pay too.'),
            ('What to see', 'plane', '#F2B233', 'The Cold War exhibition, War in the Air and Test Flight. Hangar 1 is closed until spring 2028, so check first if you are coming for something in particular.'),
        ]),
    ],
}
SEA = None

# ---------- Accessibility, important information, weather, packing, getting home ----------
ACCESS_NOTE = 'This is from the organiser, with the 2026 showground map where 2027 details are not out yet. Please look at the official website again before you travel.'
ACCESS = [
    ('Blue Badge parking', 'pin', '#1F4FA0', "There's a disabled car park with a hard standing route and a team to help. Follow the wheelchair signs. Spaces are limited and first come, first served, so arrive early."),
    ('Coming by train', 'swap', '#D74949', "Cosford station has no step free access. If you can't manage steps, the disabled car park is the better option."),
    ('Getting about', 'chair', '#6950A1', "The showground is mostly grass, and the walk from the car parks is 450 metres on average, or 805 from the furthest. I would bring wheels that cope with it, and allow extra time."),
    ('Scooters and wheelchairs', 'chair', '#00A6E2', "Event Mobility hires out scooters and manual wheelchairs. Book online before you travel. There's nowhere to charge a scooter on site."),
    ('Toilets', 'info', '#32B4AF', "There are disabled toilets across the showground and by the disabled car park. On show day there's a Changing Places toilet inside the RAF Museum."),
    ('Carer tickets', 'ticket', '#F2B233', "Qualifying disabled visitors can bring a registered carer free of charge. Conditions apply, so sort it out when you book."),
    ('Loud aircraft', 'ear', '#D74949', 'The fast jets are very loud. I would bring ear defenders for children and anyone sensitive to noise.'),
    ('Assistance dogs', 'paw', '#6950A1', 'Assistance and guide dogs are welcome. No other pets are allowed, even if they stay in the car.'),
    ('Ask for help', 'phone', '#1F4FA0', 'Call the show on 01902 377922 or email info@rafairshow.co.uk before you go. On the day, ask any steward.'),
]
ACCESS_SMALL_TITLE, ACCESS_SMALL = "What isn't confirmed yet", "I couldn't find anything official on a viewing area, hearing loops, British Sign Language or a quiet area on the showground. I would contact the show before you book if you need any of these."
ACCESS_LINKS = [("The show's accessibility page", OFFICIAL + '/accessibility/'), ("The show's questions page", FAQ)]
IMPORTANT_URL, IMPORTANT_LINK = FAQ, "The show's own questions page"
IMPORTANT_NOTE = "This is the organiser's advice with my own tips added. Rules can change, so please check their page before you set off."
IMPORTANT = [
    ('Your ticket', 'ticket', '#D74949', "Advance only, with nothing sold at the gate. Download or screenshot it before you leave home, as signal can be poor on a busy airfield."),
    ('Arriving', 'clock', '#32B4AF', "Gates open at 08:00. I would try to be on the M54 by 07:30 and follow the air show signs from junction 3, not your satnav."),
    ('Flying times', 'plane', '#6950A1', "They're only published in the £10 souvenir programme, so I would buy one on the way in."),
    ('What to bring', 'list', '#00A6E2', 'A folding chair or blanket, water, sun cream, a hat and a waterproof. Picnics are welcome.'),
    ('What to leave at home', 'info', '#D74949', "Barbecues, cooking equipment, drones, toy guns, fireworks, laser pointers and loudspeakers. Pets too, unless they're assistance dogs."),
    ('Chairs, ladders and shelters', 'chair', '#F2B233', "Folding chairs are fine. Step ladders and shelters can be up to 1.5 metres, but not within 10 metres of the crowd line."),
    ('Paying for things', 'star', '#1F4FA0', 'Card machines can lose signal, so bring some cash. There are cash machines on site, but they charge a fee.'),
    ('If the weather turns', 'wind', '#00A6E2', "Low cloud or wind can change the programme. It's one day only and there are no refunds, so check the official channels on the morning."),
    ('If something goes wrong', 'question', '#6950A1', 'Find the nearest steward, and call 999 in an emergency. Agree a meeting point before you go in. Under 16s must be with an adult.'),
]
WEATHER_TITLE = 'What the weather does to the flying'
WEATHER = [
    ('Low cloud', 'eye', '#6950A1', "Teams like the Red Arrows fly a full looping display when the cloud is high, and a rolling or flat one when it's lower. If it's very low they may not be able to fly."),
    ('Wind', 'wind', '#D74949', 'Strong wind can stop parachute drops and the lighter historic aircraft first.'),
    ('Rain', 'rain', '#00A6E2', 'If the flying is cut back, aircraft may be taxied instead. The museum hangars are the best place to shelter.'),
    ('Sun', 'sun', '#F2B233', "There's almost no shade on the crowd line. Sun cream, a hat and water matter as much as a coat, even on a cloudy day."),
]
WEATHER_NOTE = "It's a one day show with no spare day, and there are no refunds if the flying is cut back."
RAINY = 'https://www.ukairshowguide.co.uk/airshow-rainy-day-plan'
PACK = [
    ('For the crowd line', 'chair', '#32B4AF', [('Folding chairs or a blanket', 'Seats are only provided in hospitality'), ('Binoculars', 'Good for the higher displays'), ('Ear defenders', 'The fast jets are very loud'), ('Tickets on your phone', 'Screenshot them before you leave')]),
    ('Sun, wind and rain', 'sun', '#F2B233', [('Sun cream and a hat', 'There is almost no shade'), ('A waterproof', 'A shower can come from nowhere'), ('A warm layer', 'It gets breezy on an open airfield'), ('Comfortable shoes', 'It can be 800 metres from the car')]),
    ('Food, drink and money', 'cup', '#6950A1', [('Water, and a bottle to refill', 'Bring plenty with you'), ('A picnic', 'The food queues peak at lunchtime'), ('Some cash', 'Card machines can lose signal'), ('A power bank', 'For tickets, photos and finding the car')]),
]
PACK_NOTE = ('What to leave at home', "Barbecues, cooking equipment, drones, toy guns, fireworks, laser pointers and loudspeakers aren't allowed. Tents and gazebos can't go up along the crowd line. No pets, apart from assistance dogs.")
HOME_TITLE = 'Making it easier'
HOME = [
    ('Stay for a while', 'clock', '#32B4AF', "The showground is open until 19:00. I would have a last walk round the static park and something to eat, and let the queues go down."),
    ('Know your gate', 'pin', '#1F4FA0', 'Gate 4, for the A464, opens for leaving at about 18:00. If you need to go earlier, use Gate 2, as the one way system usually turns round at about 13:00.'),
    ('By train', 'swap', '#D74949', "The station is under 300 metres away and gets very busy after the last display. In 2026 there were queues at Cosford and Wolverhampton and the 17:00 trains were often full, so check your last train before you leave home."),
    ('Find your car', 'camera', '#6950A1', 'The car parks are big grass fields. Drop a pin on your phone when you park and take a photo of the nearest sign.'),
]
HOME_LINK = 'https://www.ukairshowguide.co.uk/getting-home-from-an-airshow'

STAY_TIPS = [
    ('Book early', 'calendar', '#D74949', "It's one day with around 50,000 people, so the closest rooms go first. I would book as soon as you have your tickets."),
    ('Stay the Saturday', 'moon', '#6950A1', "Being ten minutes away on the Sunday morning means you can be in the queue before 07:30 without a very early start."),
    ('Coming by train', 'swap', '#1F4FA0', 'Look along the line at Wolverhampton, Telford and Shrewsbury, so you can get to Cosford without driving. Check the Sunday trains first, as they start later.'),
    ('Camping', 'tent', '#32B4AF', "The campsites are a drive away. Check they take your tent, caravan or motorhome, and that they take children, as some are adults only."),
    ('Sunday night too', 'bed', '#F2B233', "If it's a long way home, a second night means you can take your time leaving, and see the museum or Ironbridge on the Monday."),
    ('Check the distance', 'info', '#00A6E2', 'The miles here are a guide. On show morning the last few can take a long time, so look at the route before you book.'),
]


# ---------- his own photos in a grid, by page (Jack, 29 Dec 2026: static for Cosford and Duxford, flying for Eastbourne) ----------
PHOTOS.update({k: ('duxford-event-pages-src/photos-cosford/' + k + '.webp', alt, '50% 50%', '50% 50%') for k, alt in [
    ('g-hawk', 'A red, white and blue jet parked on the grass, seen from the front'),
    ('g-tornado', 'A grey Tornado parked on the tarmac under cloud'),
    ('g-jaguar', 'A Jaguar head on in a dark hangar, lit from above'),
    ('g-typhoon', 'The nose of a Typhoon seen straight on'),
    ('g-chinook', 'A sand coloured Chinook parked under a cloudy sky'),
    ('g-wildcat', 'Crew in camouflage standing beside a navy helicopter on the grass'),
    ('g-typhoon2', 'A Typhoon parked on the tarmac, side on'),
    ('g-swordfish', 'A Swordfish biplane on the grass'),
    ('g-engines', 'The twin engines and tail of a Tornado close up'),
]})
GALLERY = {
    'static-park': ('My photos from the static park', ['g-jaguar', 'g-typhoon', 'g-engines', 'g-hawk', 'g-chinook', 'g-wildcat', 'g-tornado', 'g-swordfish', 'g-typhoon2']),
}

# ---------- where to stay on a map (stay-map/). Run python3 stay-map/make_map.py cosford after changing a town
STAY_MID = 'The airfield'
STAY_LINE = 'Every place I could pin down, with the airfield in the middle. Tap a town to see where you can stay there, or start with what matters most to you.'
STAY_BASES = [   # town, what it is good for, and the places there
    ('Shifnal', 'The closest on my map, with two hotels in the town and one on the M54 at Telford Services.', ['Park House Hotel', 'Haughton Hall Hotel & Leisure Club', 'Days Inn Telford Ironbridge']),
    ('Telford', "The most choice, and it's on the same railway line as Cosford.", ['Severn Gorge Park', 'Holiday Inn Telford Ironbridge', 'Premier Inn Telford Central', 'Travelodge Telford Central', 'Premier Inn Telford International Centre']),
    ('Wolverhampton', "Near the M54 and M6, if you're coming from the north or the east.", ['Premier Inn Wolverhampton North']),
    ('Bridgnorth', 'A touring park south of the airfield.', ['Stanmore Hall Touring Park']),
]
STAY_PICKS = [('I want to be closest', 'Shifnal'), ('I want the most choice', 'Telford'), ("I'm coming by train", 'Telford'), ("I'm coming from the M6", 'Wolverhampton'), ("I'm bringing a caravan", 'Bridgnorth')]
STAY_OFF = "Travelodge Wolverhampton Central is only in the list below, as I couldn't confirm exactly where it is. Albrighton Trust is show parking and not a place to stay."
JUMPS = dict(JUMPS, **{'where-to-stay': [('Pick a base', '#stayMap')] + [j for j in JUMPS['where-to-stay'] if j[1] != '#stayMap']})
# ---------- end of the map

LIGHT_DAY = (6, 13)      # the day the sun times are for

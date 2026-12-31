"""Everything about Headcorn Airshow, one weekend on a grass airfield in Kent, with an arrivals day on the Friday. show.py has the
notes on what each block does.

Build with: python3 build.py headcorn

Facts are from headcornairshow.com, headcornaerodrome.co.uk and Jack's live page. Jack has no photos of his own from Headcorn yet, so
the aircraft are his photos from other shows, and none of the alt text says they were taken here."""
from show import PHOTOS as _D, SUN_URL, HUB_URL

SHOW = 'Headcorn Airshow'
PATH = 'headcorn-air-show'
PLACE = 'Headcorn'
SOURCE = 'previews/duxford-event-pages-src/live-headcorn.html'
OUTPUT = 'previews/headcorn-event-pages.html'
SITE_HEADER = True
KEEP_REMOVED = False
OFFICIAL = 'https://headcornairshow.com'
FAQ = OFFICIAL + '/faq'

_IMG = 'https://jskedge1.github.io/airshow-pages/camping-layout/img/'
_OWN = 'duxford-event-pages-src/photos-headcorn/'
_CF = 'duxford-event-pages-src/photos-cosford/'
_EB = 'duxford-event-pages-src/photos-eastbourne/'
PHOTOS = {k: v for k, v in _D.items() if k.startswith('ai_') or k in ('light_kit', 'heavy_kit', 'f16_pan', 'spitfire_pan', 'harvard_navy', 'catalina_takeoff', 'chipmunk_low', 'wildcat_front', 'wildcat_side', 'sallyb', 'p40_under', 'anson', 'dakota', 'spitfire_over', 'g-spinner', 'g-cockpit', 'g-prop', 'g-radial')}
PHOTOS.update({k: (a, alt, '50% 50%', '50% 50%') for k, a, alt in [
    ('crowd', _D['crowd'][0], 'Two Hurricanes parked on the grass behind visitors in deckchairs'),
    ('stalls', _D['stalls'][0], 'Trade stalls and gazebos in front of a green hangar'),
    ('spit_taxi', _OWN + 'spit_taxi.webp', 'A two seat Spitfire on the ground with its propeller turning'),
    ('spit_land', _OWN + 'spit_land.webp', 'A two seat Spitfire low over the grass with its wheels down'),
    ('spit_fly', _OWN + 'spit_fly.webp', 'A Spitfire flying past against a cloudy sky'),
    ('spit_green', _OWN + 'spit_green.webp', 'A green and grey Spitfire flying past in soft light'),
    ('dogfight', _OWN + 'dogfight.webp', 'A Spitfire and a German style fighter turning together, one trailing smoke'),
    ('p40_side', _OWN + 'p40_side.webp', 'A Curtiss P-40 in desert colours taxiing past'),
    ('harvard_bank', _OWN + 'harvard_bank.webp', 'A Harvard banking to show its orange striped wings'),
    ('p47', _CF + '26-12.webp', 'A P-47 Thunderbolt flying past with its propeller blurred'),
    ('p47_ground', _CF + '25-07.webp', 'A P-47 Thunderbolt with a checked nose rolling across the grass'),
    ('hurricane', _CF + '24-12.webp', 'A Hurricane banking to show its roundels'),
    ('spit_stripes', _CF + '26-02.webp', 'A Spitfire in invasion stripes showing the top of its wings'),
    ('swordfish', _CF + '26-07.webp', 'A Swordfish biplane flying low past the trees'),
    ('pitts', _CF + '24-14.webp', 'A red, white and blue Pitts biplane trailing white smoke'),
    ('chinook', _IMG + 'p-cea698ddd55553.webp', 'A Chinook helicopter flying towards the camera'),
    ('mustang_spit', _EB + 'mustang-spitfire.webp', 'A Mustang and a Spitfire flying together'),
]})

VIEWS = [
    dict(id='overview', nav='Overview', title='Headcorn Airshow', panels=['overview'], photo='spit_taxi', intro='hero',
         tile=('Overview', ''), next=[], callout=('Saturday 26 and Sunday 27 June 2027', 'Tickets and dates', '#tickets')),
    dict(id='tickets', nav='Tickets', title='Tickets and dates', panels=['days'], photo='dogfight',
         intro="=Two show days, plus an arrivals day on the Friday.|Everything is sold in advance, as there are no sales on the gate, and your ticket only works for the day you book.",
         tile=('Tickets and dates', 'What each ticket covers, and help to pick your day.'),
         callout=('Book with Headcorn Airshow', 'Official ticket page', OFFICIAL + '/tickets')),
    dict(id='getting-here', nav='Getting here', title='Getting here', panels=['travel'], photo='ai_carpark', intro="=The M20, the A274, free parking on the grass, and Headcorn station about a mile and a half away.",
         tile=('Getting here', 'The M20 and A274, free parking and Headcorn station.')),
    dict(id='line-up', nav='Line-up', title='Aircraft line-up', panels=['lineup'], photo='p47',
         intro="=The first aircraft for 2027 is confirmed, and there are more to come in the new year.|This show is all about warbirds, so expect fighters from the Second World War and a lot of engine noise.",
         tile=('Aircraft line-up', 'What is confirmed for 2027 so far.')),
    dict(id='where-to-watch', nav='Where to watch', title='Where to watch', panels=['watch'], photo='crowd',
         intro="=The crowd line runs along the south side of a grass runway, with the sun mostly behind you.|You don't need a seat to get a good view, but it helps to know which end suits you before you put your blanket down.",
         tile=('Where to watch', 'The three parts of the crowd line, compared, with a map for photographers.')),
    dict(id='photography', nav='Photography', title='Photography at Headcorn', panels=['photo'], photo='p40_side',
         intro="=The sun is behind you for the flying, and the backdrop is grass, trees and the Kent countryside.|The fighters park near the crowd, so you can photograph them starting up and taxiing as well as in the air.",
         tile=('Photography', 'Where the sun sits, settings for propellers, and what to bring.'),
         callout=('See where the sun will be before you go', 'Use the sun dial', '#photography', 'sunDial')),
    dict(id='on-the-day', nav='On the day', title='On the day', panels=['timeline'], photo='ai_viewers',
         intro="=All the important information for show day in one place, from what to bring and access to the weather and what to do if something goes wrong.|Answer a few quick questions and I'll put together a personal plan for you to print or save.",
         callout=('Know your day already?', 'Make my day plan', '#on-the-day', 'dayplan'),
         tile=('On the day', 'Your day planner, the live weather, food, facilities and help.')),
    dict(id='where-to-stay', nav='Where to stay', title='Where to stay', panels=['stay'], photo='ai_hotel', intro="=You can camp on the airfield, or stay in the villages, Maidstone or Ashford.|There aren't many rooms close by, so I would book one as soon as you have your tickets.",
         tile=('Where to stay', 'Camping on the airfield, and rooms nearby.')),
    dict(id='things-to-do', nav='Things to do', title='Things to do', panels=[], photo='stalls',
         intro="=The flying starts at about 12:00, so you have two hours on the ground first, and there's plenty to fill them.",
         tile=('Things to do', "The ground show, Kids' Corner, flights and places nearby.")),
    # sub pages
    dict(id='arrivals-day', parent='tickets', title='Friday arrivals day', panels=[], photo='spit_land',
         intro="=Come a day early and watch the display aircraft fly in.|It's £10, and I would expect it to be quieter than the weekend. If you like taking photos, I would think hard about this one.",
         tile=('Friday arrivals day', 'What happens on Friday 25 June, and who it suits.')),
    dict(id='quick-checker', parent='tickets', title='Quick checker', panels=['matchcheck'], photo='ai_family', intro='part:check',
         tile=('Quick checker', 'Six quick questions to see if this show suits your group.')),
    dict(id='compare-shows', parent='tickets', title='How it compares', panels=['compare'], photo='spit_stripes', intro='part:cmp',
         tile=('How it compares', 'Headcorn next to three shows people often weigh it up against.')),
    dict(id='show-scores', parent='tickets', title='How it scores', panels=['scores'], photo='hurricane', intro='part:score',
         tile=('How it scores', 'My rating out of five for each part of the day.')),
    dict(id='getting-home', parent='getting-here', title='Getting home', panels=[], photo='ai_findcar', intro="=Everyone leaves by the same country roads when the show closes at 18:00, so have a plan before you set off.",
         tile=('Getting home', 'The last trains, the car park queue, and finding your car.')),
    dict(id='camping', parent='where-to-stay', title='Camping on the airfield', panels=[], photo='ai_camp', intro="=One price covers your pitch and entry to both show days for everyone on the booking.|If the weather spoils one day, you still have the other.",
         tile=('Camping on the airfield', 'What it costs, what is there and the rules.')),
    dict(id='seats', parent='where-to-watch', title='Fighter Row and Mustang Lounge', panels=[], photo='wildcat_front',
         intro="=Two ways to pay more and get a reserved place.|You don't need either to enjoy the show, but one of them puts you right beside the fighters as they start up.",
         tile=('Fighter Row and Mustang Lounge', 'What you get for the extra money.')),
    dict(id='sun-and-light', parent='photography', title='Sun and light', panels=[], photo='spit_green', intro='=Where the sun is from each part of the crowd line, and what to do on a grey or hazy day.',
         tile=('Sun and light', 'Where the sun is from each part of the crowd line.')),
    dict(id='camera-settings', parent='photography', title='Camera settings', panels=[], photo='harvard_bank', intro='section:phCalc',
         tile=('Camera settings', 'A starting point for the aircraft and the weather.')),
    dict(id='kit-and-checklists', parent='photography', title='Kit and checklists', panels=[], photo='ai_bigbag', intro='section:phKit',
         tile=('Kit and checklists', 'A kit planner, two lists to tick off, and a copy to print.')),
    dict(id='accessibility', parent='on-the-day', title='Accessibility and needs', panels=[], photo='ai_wheelchair', intro='=Parking, the viewing area, toilets and carer tickets, for anyone who needs a bit more planning.',
         tile=('Accessibility and needs', 'Parking, the viewing area, toilets and carer tickets.')),
    dict(id='weather', parent='on-the-day', title='Weather', panels=[], photo='ai_rain', intro='=The live forecast for Headcorn, and what the weather does to the flying.|The show goes ahead rain or shine, but historic aircraft are much fussier than you are.',
         tile=('Weather', 'The live forecast, and what it does to the flying.')),
    dict(id='what-to-pack', parent='on-the-day', title='What to pack', panels=[], photo='ai_daybag', intro="=Ten things I would take for a day on an open airfield. Tick them off as you pack.",
         tile=('What to pack', 'Ten things to take, and what to leave at home.')),
    dict(id='how-the-day-runs', parent='on-the-day', title='How the day runs', panels=['dayruns'], photo='dakota', intro='part:day',
         tile=('How the day runs', 'From the car parks opening to the end of the show.')),
    dict(id='food-and-facilities', parent='on-the-day', title='Food and facilities', panels=['facilities'], photo='ai_burgers', intro='facilities',
         tile=('Food and facilities', 'Food, toilets, paying and what you can bring.')),
    dict(id='help-on-the-day', parent='on-the-day', title='Help on show days', panels=['help'], photo='anson', intro='help',
         tile=('Help on show days', 'What to do if something goes wrong, and quick answers.')),
    dict(id='ground-show', parent='things-to-do', title='The ground show', panels=[], photo='p47_ground', intro="=Wartime vehicles, re-enactors, traders and aircraft on the grass, from 10:00.|I would save your place on the crowd line first, then have a good look round before the flying.",
         tile=('The ground show', "What's on the ground, and the best time to see it.")),
    dict(id='kids-corner', parent='things-to-do', title="Kids' Corner", panels=['kids'], photo='ai_ears', hero=False, intro='',
         tile=("Kids' Corner", 'A spotting mission for children, and tips for a family day.')),
    dict(id='experience-flights', parent='things-to-do', title='Experience flights', panels=['flights'], photo='spitfire_over', intro='flights',
         tile=('Experience flights', 'Helicopter rides at the show, and Spitfire flights.')),
    dict(id='headcorns-story', parent='things-to-do', title="Headcorn's story", panels=['story'], photo='mustang_spit', intro='story',
         tile=("Headcorn's story", 'From a wartime landing ground to today.')),
]
ORDER = ['overview', 'tickets', 'getting-here', 'where-to-stay', 'line-up', 'where-to-watch', 'photography', 'on-the-day', 'things-to-do']
PARTS = {}
REMOVED_PANELS = {'postcard': 'things-to-do', 'whatyousee': 'line-up'}

GLANCE = {
    'overview': ('At a glance', [('Dates', 'Saturday 26 and Sunday 27 June 2027'), ('Tickets', 'From £30, booked in advance'), ('Parking', 'Free, on the grass beside the site'), ('Station', 'Headcorn, about 1.5 miles')]),
    'tickets': ('Tickets at a glance', [('Show days', 'Saturday 26 and Sunday 27 June 2027'), ('Adults', 'From £30, booked in advance'), ('Children', '5 and under free with a standard adult booking')]),
    'line-up': ('Confirmed for 2027', [('First aircraft', 'P-47 Thunderbolt, Nellie B'), ('Flown by', 'Ultimate Warbird Flights'), ('More to come', 'Through the new year')]),
    'where-to-watch': ('At a glance', [('First time here', 'The centre of the crowd line'), ('With young children', 'The east end, close to the food'), ('More room', 'The west end')]),
    'photography': ('At a glance', [('Best light', 'Behind you for all the flying, from the centre'), ('Where to stand', 'Clear of the parked fighters'),
                                    ('Shutter speed for propellers', '1/160 to 1/250'), ('Worth a thought', 'Friday arrivals day, £10')]),
    'on-the-day': ('At a glance', [('Car parks open', '09:00'), ('Gates open', '10:00'), ('Flying', 'From about 12:00'), ('Show closes', '18:00')]),
}
GLANCE_BIG = {'overview': ('What to know before you plan your day', [('calendar', '#32B4AF'), ('ticket', '#D74949'), ('pin', '#6950A1'), ('swap', '#00A6E2')])}
TICKET_ROWS = []

HUBS_X2 = {'where-to-stay', 'overview', 'tickets', 'getting-here', 'line-up', 'where-to-watch', 'things-to-do', 'on-the-day'}
HUB_PHOTO = {}
HUBS = {
    'overview': ('Extras', [('arrivals-day', 'plane', 'Watch them fly in on Friday'), ('camping', 'tent', 'Stay on the airfield'), ('ground-show', 'eye', 'What to see before the flying'),
                            ('kids-corner', 'family', 'A spotting mission'), ('weather', 'sun', 'The live forecast'), ('quick-checker', 'list', 'Does it suit your group?')]),
    'tickets': ('Still deciding?', [('arrivals-day', 'plane', 'Friday 25 June, £10'), ('quick-checker', 'list', 'Six quick questions'), ('compare-shows', 'eye', 'Next to three other shows'), ('show-scores', 'star', 'My rating out of five')]),
    'getting-here': ('More for your journey', [('getting-home', 'swap', 'The queue and the last trains'), ('accessibility', 'chair', 'Blue Badge parking and getting about'), ('how-the-day-runs', 'clock', 'When to get there')]),
    'where-to-stay': ('Stay on the airfield', [('camping', 'tent', 'Both show days included'), ('what-to-pack', 'list', 'Ten things to take'), ('arrivals-day', 'plane', 'Come a day early')]),
    'line-up': ('More for your day', [('arrivals-day', 'plane', 'Watch the aircraft fly in'), ('camera-settings', 'dial', 'A starting point for any aircraft'), ('kids-corner', 'family', 'Aircraft to spot, with Pip')]),
    'where-to-watch': ('More for your spot', [('seats', 'star', 'Reserved places on the flightline'), ('sun-and-light', 'sun', 'Where the sun will be'), ('food-and-facilities', 'cup', 'Food, toilets and water')]),
    'photography': ('Choose what you need', [('sun-and-light', 'sun', 'Where the sun is from each spot'), ('camera-settings', 'dial', 'A starting point for any aircraft'),
                                             ('kit-and-checklists', 'list', 'What to pack, and tick off'), ('where-to-watch', 'pin', 'Five spots on a map', 'Where to stand', 'photoPoints'),
                                             ('arrivals-day', 'plane', 'Watch them fly in'), (HUB_URL, 'camera', 'My guides for any airshow', 'Photography Hub', None)]),
    'on-the-day': ('Get ready for the day', [('accessibility', 'chair', 'Parking, viewing and toilets'), ('weather', 'sun', 'The live forecast'), ('what-to-pack', 'list', 'Ten things to take'),
                                             ('how-the-day-runs', 'clock', 'Car parks to close'), ('food-and-facilities', 'cup', 'Food, toilets and paying'), ('help-on-the-day', 'question', 'If something goes wrong')]),
    'things-to-do': ('More to do', [('ground-show', 'eye', 'Vehicles, traders and re-enactors'), ('kids-corner', 'family', 'A spotting mission'), ('experience-flights', 'star', 'Go up yourself'),
                                    ('headcorns-story', 'list', 'How it all began'), ('seats', 'plane', 'Beside the fighters'), ('photography', 'camera', 'Where to stand, settings and ideas')]),
}
CREATIVE = []
REPLACEMENTS = [
    ('alt="A Hispano Buchón taking off" width', 'alt="A Hispano Buchón head on with its propeller turning" width', 1),
    # that photo shows a swastika on the tail, so the children's page has the head on one
    ('https://jskedge1.github.io/airshow-pages/camping-layout/img/p-258ffc8d6e9ce6.webp', 'https://jskedge1.github.io/airshow-pages/camping-layout/img/p-e8ee5d29918bd6.webp', 2),
    ('A Hispano Buchón taking off, panned with the background blurred', 'A Hispano Buchón head on with its propeller turning', 1),
    ("'The display runs to about '+swFmt(f[1])+'.'", "'The show closes at 18:00.'", 1),
    ("weren't clear when I checked", "aren't clear yet", 1),
    ("Child prices for older children weren't published when I checked.", "I couldn't find a price for older children.", 1),
    # no last checked wording
    ('Cost when I last checked', 'Cost', 1),
    (", and when I last checked there was no way to book, so I'd advise arriving early", ", and there’s no way to book, so I'd advise arriving early", 1),
    (', and when I last checked there was no way to book. You', ", and there’s no way to book. You", 1),
    ('"body">When I last checked, no road closures had been published.', '"body">No road closures have been published yet.', 1),
    ('<h4>Paying</h4><p>When I last checked, nothing said which payments the food stands and traders take', '<h4>Paying</h4><p>Nothing official says which payments the food stands and traders take', 1),
    ('<p>When I last checked, nothing was said either way about folding chairs', '<p>The official site doesn&rsquo;t say either way about folding chairs', 1),
    ('When I last checked, the rules didn&rsquo;t mention alcohol', 'The rules don&rsquo;t mention alcohol', 2),
    ("it was marked as coming soon on the tickets page when I last checked, so it wasn't on sale yet", "it's marked as coming soon on the tickets page, so it isn't on sale yet", 1),
    ('jeep rides were marked as coming soon when I last checked', 'jeep rides are marked as coming soon', 1),
    ('When I last checked, the rules didn’t say', 'The rules don’t say', 1),
    ('though when I last checked it wasn&rsquo;t confirmed if they open on show days', 'though it isn&rsquo;t confirmed if they open on show days', 1),
    ('When I last checked, details of the other toilets and baby changing weren&rsquo;t clear', 'Details of the other toilets and baby changing aren&rsquo;t clear', 1),
    ('<h3>Paying</h3><p>When I last checked, nothing said which payments the food stands and traders take', '<h3>Paying</h3><p>Nothing official says which payments the food stands and traders take', 1),
    ('When I last checked, nobody had listed ', 'Nobody has listed ', 1),
    ('<div><dt>Motorway</dt><dd>M20 junction 8</dd></div>', '<div><dt>Motorway</dt><dd>M20, junction 8</dd></div>', 1),
    ("'The flying runs to about '+swFmt(f[1])+'. If", "'The show closes at 18:00. If", 1),
    # there is only one show to choose
    ('<div class="lu-pick">', '<div class="lu-pick" style="display:none!important">', 1),
    ("<b>Not possible when I last checked</b>", "<b>Not needed, so arrive early</b>", 1),
    (" I last checked these facts on 3 November 2026. The 2027 dates and adult prices are out, but the line-up and child prices hadn't been published when I checked.", " The 2027 dates and adult prices are out, and the first aircraft is confirmed. I couldn't find a price for children aged 6 and over.", 1),
    ("When I last checked, the 2027 line-up was due to be revealed in the new year.</p>", "The first aircraft for 2027 is confirmed, and the rest of the line-up should follow in the new year.</p>", 1),
    # the west end faces north east, so the sun is behind you there all afternoon. It is only the view to the left that is into the sun
    ("<li><b>Sun</b>Good in the morning, backlit late in the day</li>", "<li><b>Sun</b>Behind you from late morning, but into the sun if you look left late in the day</li>", 1),
    ("<span>Light:</span> good in the morning, backlit towards the end of the day.", "<span>Light:</span> behind you from late morning, but into the sun if you look left late in the day.", 1),
    ("Morning light is good at this end, but late in the day it becomes backlit.", "The sun is behind you from late morning, but you are looking into it if you turn left late in the day.", 1),
    # sunset is when the top edge of the sun goes, not its middle
    ("if(p.alt<=0){ if(set", "if(p.alt<=-0.833){ if(set", 1),
    ("if(sunAt(s.iso,q).alt<=0) set=q;", "if(sunAt(s.iso,q).alt<=-0.833) set=q;", 1),
    # the first 2027 aircraft is out, on headcornairshow.com/confirmed-aircraft
    ('"No aircraft announced yet";', '"The first aircraft is confirmed";', 1),
    ('"The organisers will reveal the 2027 line-up for the "+s.event+" in the new year. I\'ll add each aircraft here as soon as it\'s confirmed, so I would check back nearer the show.',
     '"It\'s a P-47 Thunderbolt called Nellie B, from Ultimate Warbird Flights. The organisers say more aircraft will be announced through the new year, and I\'ll add each one here as it\'s confirmed.', 1),
]
GETTING_HERE = {
    'questions': 'Travel questions',
    'tiles': [
        {'topic': 'rail-headcorn', 'title': 'Arriving by train', 'line': 'Headcorn station, then a taxi or a walk', 'col': '#D74949', 'pos': '100% 62%', 'zoom': 1.6,
         'src': _IMG + 'p-f5256e3cc98791.webp', 'alt': 'A regional train passing a dry stone wall in green countryside'},
        {'topic': 'park-main', 'title': 'Driving and parking', 'line': 'M20 junction 8, then the A274', 'col': '#F2B233', 'pos': '50% 62%',
         'src': _IMG + 'd691ba3adb99f4f4.webp', 'alt': 'Rows of cars waiting to leave a grass car park'},
    ],
}
PHOTO_CHOOSE = 'Tap a box and it opens here on the page. Tap it again to close it.'
JUMPS = {
    'tickets': [('What it costs', '#ticket-info'), ('Before you buy', '#buying'), ('Pick your day', '#pick'), ('Still deciding?', 'Still deciding?')],
    'getting-here': [('Key places', 'Key places'), ('Arriving', 'How arrival works'), ('Parking', 'Parking at Headcorn'), ('Plan your route', 'How to get to')],
    'where-to-watch': [('Compare the spots', 'Where to watch, on the map'), ('Photo points in 3D', '#photoPoints'), ('More for your spot', 'More for your spot')],
    'on-the-day': [('Get ready', 'Get ready for the day'), ('Important information', '#important'), ('Day planner', '#dayplan')],
    'where-to-stay': [('Find a place', '#stayFind'), ('Before you book', '#staytips')],
    'sun-and-light': [('Sun direction in 3D', 'Sun direction'), ('Each spot', '#light'), ('Haze and glare', '#haze')],
    'food-and-facilities': [('What you can bring', '#gtk'), ('Food and drink', 'Food & drink'), ('What to expect', 'What to expect'), ('Toilets', 'Toilets')],
    'photography': [('Sun dial', '#sunDial'), ('Headcorn in 3D', '#show3d'), ('Choose what you need', '#phChoose'), ('Get creative', '#creative')],
    'things-to-do': [('The ground show', '#museum'), ("What's there", '#inside'), ('More to do', 'More to do'), ('A longer stay', '#weekend')],
    'kids-corner': [('Planes to spot', 'Planes you might'), ('More to find', 'More things'), ('Quiz', 'Pip’s plane quiz'), ('Games', 'Games to play'), ('For grown-ups', 'For grown-ups')],
}
FEATURE = {'photo': 'spitfire_pan', 'title': 'Come on the Friday for the arrivals',
           'words': ['The display aircraft fly in on Friday 25 June, and you can be there to watch for £10.',
                     "You see them land, rehearse and park up, and I would expect it to be quieter than the weekend. You do need to book, and it's a separate ticket."],
           'button': 'See how Friday works', 'page': 'arrivals-day'}
ROLL = ['spit_fly', 'harvard_navy', 'g-cockpit', 'wildcat_side', 'pitts', 'sallyb', 'mustang_spit']
FAQS = ['What time should I get there?', 'Can I buy tickets on the gate?', 'Can I bring my dog?', 'Can I leave and come back?', 'Can I have a barbecue?', 'Is it on if it rains?']

CAL_TITLE = 'How the weekend runs'
CAL = {'page': 'tickets', 'to': 'ticket-info', 'pick': False, 'lines': {}}
DAY_STRIP = [('Friday', 'Arrivals day', 'Gates at 10:00 on 25 June, with a separate £10 ticket'), ('09:00', 'Car parks open', 'Saturday and Sunday, free on the grass'),
             ('10:00', 'Gates open', 'Save your spot, then see the ground show'), ('12:00', 'Flying starts', 'About this time on both days'), ('18:00', 'Show closes', 'Stay a while and let the queues go down')]
TRAIN = ['Trains to Headcorn station, with live times', 'Any changes on the way', 'The taxi or the walk to the aerodrome']
FACTS = [['#32B4AF', 'pin'], ['#32B4AF', 'pin'], ['#1F4FA0', 'arrow', '#fff'], ['#1F4FA0', 'P', '#fff'], ['#D74949', 'swap', '#fff']]
STAY_KINDS = [('On site', 'on site', '#F2B233', 'On the airfield'), ('Campsites', 'camp', '#32B4AF', 'Campsite'), ('Inns and local hotels', 'b&b', '#6950A1', 'Inn or local hotel'), ('Hotel chains', '.', '#D74949', 'Hotel chain')]
SUN_END = '<section class="ph-sec" id="phShows"'
SHOW_SUN = False
IDEAS = 5

TICKET_TITLE, BUYING_TITLE = 'What it costs', 'Before you buy'
TICKETS = [
    ('General Admission', 'ticket', '#D74949', 'From £30 for a day, with the flying and the ground show. Children aged 5 and under go free with a standard adult booking.'),
    ('Fighter Row', 'plane', '#32B4AF', 'From £75. A reserved seat on the flightline, beside the warbirds as they start up and taxi.'),
    ('Mustang Lounge', 'star', '#6950A1', 'From £140. A private lounge with catering, a good view and its own car park.'),
    ('Friday arrivals day', 'calendar', '#00A6E2', "£10 on Friday 25 June. Free for veterans with ID, but you still need to book."),
    ('Camping', 'tent', '#F2B233', '£149 for up to two people or £240 for up to four, at the early bird price. Both show days are included.'),
    ('Parking', 'pin', '#1F4FA0', "Free on the grass beside the site, and there's nothing to book."),
]
BUYING = [
    ('Book in advance', 'calendar', '#D74949', "There are no sales on the gate. Your e-ticket arrives straight away, so take a screenshot of it."),
    ('Pick the right day', 'info', '#32B4AF', "Your ticket is only for the date you book, and it can't be moved to the other one."),
    ('Refunds', 'question', '#6950A1', "There aren't any if you change your mind, or if the flying is cut short. If the whole show is cancelled, the organisers may refund you or move your ticket to a new date."),
    ('Carers', 'family', '#00A6E2', 'A carer ticket is the same price as a child ticket, with one for each disabled visitor. Bring proof, such as a Blue Badge.'),
    ('Children aged 6 and over', 'ticket', '#F2B233', "I couldn't find a child price on the official site, so look at the booking page before you plan your budget."),
    ('Extras', 'star', '#1F4FA0', "Helicopter flights and jeep rides cost more. Prices for 2027 aren't out yet."),
]

PICK_DAY = ('Pick your day', 'Saturday and Sunday run to the same times, so it mostly comes down to what suits your weekend. Answer three questions and I will suggest one.')

SUN_MAP = 'headcorn'
SUN_LINK = SUN_URL + '#shows'
SPOTS_TITLE, SPOTS_LINE = 'Photo points along the fence', 'Tap a number to see what you get from that spot, and the dial moves there to show you the light.'
SPOTS_FAR = "No official layout has been published, so these are my best estimate from the airfield map. Please follow the marshals and the signs on the day."
SPOTS = [
    ('1', 'Crowd line centre', 'The middle of the display, with green fields behind it. Some passes are a good way out, so this is a spot for your longest lens.', 'Stay clear of the parked fighters if you want flying photos, as they can get in the way.'),
    ('2', 'Gap by the parked fighters', 'Fighters rolling past on the grass between you and the runway.', "Stand just past the end of the parked line. The sun is behind you from about 10:30."),
    ('3', 'Behind the warbird line', 'Pilots climbing in, smoke from the exhausts and propellers starting to turn.', 'Be here well before 12:00. You may only see their tails until they move off.'),
    ('4', 'West end, for take offs', 'With a westerly wind, aircraft come towards you as they lift off. With an easterly wind they taxi past here.', 'Looking along the runway, the light is best from about 12:40.'),
    ('5', 'East end, for landings', 'Aircraft on their approach when the wind is from the west, and the display aircraft coming in on the Friday.', 'Looking along the runway, the light is best from about 13:00.'),
]
LIGHT_LEAD, HAZE_TITLE = 'When to shoot', 'Haze, grey skies and glare'
LIGHT_TITLE = 'The sun at each spot'
LIGHT_NOTE = 'I worked these out for Saturday 26 June 2027, facing the runway from my estimate of the crowd line. Sunday is almost the same.'
LIGHT = [('Crowd line centre', '#32B4AF', 'Never', 'Never', '10:00 to 18:00'), ('East end', '#D74949', 'Never', '15:55 to 18:00', '10:00 to 15:55'),
         ('West end', '#6950A1', 'Never', '10:00 to 11:05', '11:05 to 18:00'), ('Gap by the parked fighters', '#00A6E2', 'Never', '10:00 to 10:30', '10:30 to 18:00')]
HAZE = [
    ('Heat haze', 'sun', '#D74949', "It's late June, and warm grass makes the air shimmer. Shoot closer aircraft, or wait for them to climb above it."),
    ('Grey sky', 'eye', '#6950A1', "Keep the sky out of the frame. Go for aircraft on the grass, or low against the trees, and add a little exposure."),
    ('High sun', 'dial', '#F2B233', 'In the middle of the day the sun is high, so the undersides go dark. Wait for a banking turn that shows you the top of the wings.'),
]

D3_TITLE, D3_HEAD, D3_ALT = 'Headcorn in 3D', 'Stand at the fence', 'The airfield at Headcorn in the 3D view, with parked aircraft, the crowd line and the trade stands'
D3_LINE = "Pick your spot, the time and the weather, then watch a pass and see what you'd get through your lens."
D3_WHAT = "A 3D view of the airfield on show day, with the grass runway, the crowd line and the parked aircraft. You choose where to stand and when, and it shows you what you'd see from there."
D3_WHO = "Photographers planning a shot, families working out where to sit, and anyone who has never been to an air show and wants to see what it's like first."
D3_FEATURES = [
    ('pin', 'Different places to stand', 'The centre, the east end and the west end'),
    ('sun', 'The sun on show day', 'Into the sun, side light or behind you, at any time'),
    ('camera', 'Try different lenses', 'See how much of the frame the aircraft fills'),
    ('plane', 'Watch a pass', 'See aircraft run along the grass runway'),
    ('wind', 'Change the weather', 'Bring the cloud down and see what it does to the view'),
    ('eye', 'The real airfield', 'The runway, roads and fields are laid out from the map'),
]
D3_NOTE = "It's a planning guide, not an official plan. The aircraft are examples, not the 2027 line-up. The button opens my list of shows, so pick Headcorn from there."

CREATE_NOTE = 'Pick a part of the weekend and the first three change to suit it. After that it is where to stand for each kind of shot, the aircraft on the ground, and what to carry. The settings are starting points, so get a safe, sharp photo first and then have a play.'
CREATE_LABEL = 'Choose your time'
CREATE_CARDS = [('The shot to go for', 'spit_fly'), ('Where to stand', 'ai_viewers'), ('Settings to start with', 'spit_stripes')]
CREATE_SHOWS = [
    ('friday', 'Friday arrivals', [
        "Landings. You get wheels down, flaps down and the pilot looking straight ahead, with green fields behind.",
        "The east end if the wind is from the west, as they come in over that side. If it's from the east, walk to the other end.",
        "1/250 for a landing fighter, then 1/160 when you have a few safe ones."]),
    ('morning', '10:00 to 12:00', [
        "Aircraft on the grass, before the crowds build. Look for details, pilots and crews at work.",
        "Start at the parked aircraft as soon as the gates open, then get to the fence before 12:00 for the first engines.",
        "f/8 for a whole aircraft, or f/4 to pick out one detail."]),
    ('afternoon', '12:00 to 16:00', [
        "Fighters together. Wait for the formation passes and mock dogfights, and zoom out so both aircraft fit with some sky around them.",
        "The centre of the crowd line, clear of the parked fighters. The sun is behind you.",
        "1/320 for your first safe pass, then 1/250 and 1/160 for more propeller blur."]),
    ('late', '16:00 to 18:00', [
        "Banking turns. The sun is lower and round to your left, so it lights the side and the top of the wings together.",
        "The centre or the west end. At the east end the light has moved round to the side by now.",
        "Keep 1/320 for propellers and let the ISO go up a little if cloud comes over."]),
]
CREATE_GROUPS = [
    ('Where to stand for each shot', [
        ('Top of the wings', 'hurricane', 0, '1/320 to 1/500 for propellers, in short bursts of three to five.'),
        ('Taxiing past', 'wildcat_side', 1, '1/125 or slower, as the propellers turn slowly on the ground.'),
        ('Engine start', 'g-prop', 2, '1/60 to 1/125, and take a burst as the first smoke comes out.'),
        ('Take offs', 'catalina_takeoff', 3, '1/320 to begin with, with a few focus points on the nose.'),
        ('Side on pass', 'harvard_navy', "Start following early, press the shutter as it comes level with you, and keep moving after you stop.", '1/320, then 1/250 and 1/160.'),
        ('Smoke', 'dogfight', "Leave more room than you think, in front of the aircraft and behind it. A clear blue sky makes white smoke stand out.", '1/500 at f/8.'),
    ]),
    ('On the grass', [
        ('Get down low', 'chipmunk_low', 'Kneel down and the aircraft looks bigger, with sky behind it in place of fences and people. Move a step left or right until the background is clean.', 'f/8, and focus on the nose or the nearest propeller blade.'),
        ('Go in close', 'g-spinner', 'Rivets, oil streaks and chipped paint. Take one wide photo, then three close ones of the same aircraft, and they make a lovely set.', 'f/4 to f/5.6 to soften what is behind.'),
        ('In the cockpit', 'g-cockpit', "Pilots strapping in, goggles on, a wave before they go. Ask first if you're taking a photo of someone up close.", 'f/5.6 at 1/250, focused on the eyes.'),
        ('Wheels rolling', 'p47_ground', "Pan with it as it rolls past, and let the grass blur behind.", '1/80 to 1/125.'),
        ('A bit of period', 'swordfish', "Use the wartime vehicles and re-enactors in front of an aircraft, and keep modern cars and barriers out of the frame.", 'f/8, with your phone or a standard zoom.'),
        ('Helicopters', 'chinook', "If a Chinook comes, leave room for the whole of both rotors.", '1/200 for your safe shots, then 1/100 for more blur.'),
    ]),
    ('Light or heavy setup', [
        ('Travelling light', 'light_kit', "One camera, a 100 to 400mm and a small standard zoom or your phone. It suits you if you're walking from the station.", 'Two spare batteries, two cards, a cloth and a rain cover, all in one backpack.'),
        ('Heavy setup', 'heavy_kit', "Two cameras, with a 500mm or 600mm on one and a 70 to 200mm on the other for taxiing and parked aircraft.", "A monopod and a double harness. Tripods are fine as long as they don't block anyone's view."),
        ('Whatever you bring', 'ai_night', "Water, sun cream, ear defenders and a waterproof. Leave the ladder or step stool at home, as they can be taken off you.", 'Back up your old photos, format your cards and charge everything the night before.'),
    ]),
]

THINGS_LEAD = ('The ground show', "It opens with the gates at 10:00, two hours before the flying. There are wartime vehicles, re-enactors, aircraft on the grass, more than 20 food and drink stands and over 100 traders.",
               "I would save your place on the crowd line first, then go round. The queues for food are shortest before the flying starts.")
INSIDE_TITLE, MUSEUM_NOTE_TITLE, WEEKEND_TITLE = "What's there", 'The museum on the airfield', 'Make a weekend of it'
MUSEUM = [
    ('Vehicles and re-enactors', 'eye', '#32B4AF', 'Wartime vehicles on the grass, and people in uniform who are happy to tell you about them.'),
    ('Traders', 'ticket', '#6950A1', 'More than 100, with models, books, clothing and gifts, and the food stands in between.'),
    ('Simulators and stands', 'family', '#D74949', 'Flight simulators and aviation stands you can have a go on, which older children tend to love.'),
]
MUSEUM_NOTE = "The Lashenden Air Warfare Museum is on the aerodrome, and the aerodrome says it reopens in April 2027. I couldn't confirm if it opens on show days, so please check before you plan around it."
NEARBY_NOTE = "If you're staying over, these are all worth a look. Please check the opening days before you go."
NEARBY = [
    ('Leeds Castle', 'star', 'A castle on a lake, just off the M20', 'https://leeds-castle.com/'),
    ('Sissinghurst Castle Garden', 'sun', 'One of the best known gardens in the country', 'https://www.nationaltrust.org.uk/visit/kent/sissinghurst-castle-garden'),
    ('Kent and East Sussex Railway', 'swap', 'Steam trains from Tenterden', 'https://kesr.org.uk/'),
    ('Battle of Britain Memorial', 'plane', 'On the cliffs at Capel, near Folkestone', 'https://www.battleofbritainmemorial.org/plan-your-visit/'),
]
PAGES = {
    'arrivals-day': [
        ('friday', 'How it works', '', [
            ('The day', 'calendar', '#32B4AF', "Friday 25 June 2027, with the gates at 10:00. You see the display aircraft fly in, some rehearsals, and get a chance to meet the crews. I couldn't find a closing time."),
            ('The price', 'ticket', '#D74949', "£10, booked in advance. It's a separate ticket, so a Saturday or Sunday one doesn't cover it."),
            ('Who goes free', 'family', '#6950A1', "Veterans with ID. The Friday page also says schoolchildren go free, but the ticket page doesn't mention them, so check when you book."),
        ]),
        ('fridaytips', 'Getting the best of it', '', [
            ('For photos', 'camera', '#F2B233', "I would stand at the east end when the wind is from the west, as aircraft come in over that side to land."),
            ('Be patient', 'clock', '#1F4FA0', "Aircraft arrive when they're ready and when the weather lets them, so bring a chair and a drink and enjoy the wait."),
            ('Stay for the weekend', 'tent', '#32B4AF', "The campsite opens on the Thursday, so you can already be there when the first one lands. Your camping price covers Saturday and Sunday."),
        ]),
    ],
    'camping': [
        ('camp', 'What you need to know', '', [
            ('The price', 'ticket', '#D74949', "£149 for up to two people or £240 for up to four, at the early bird price. That includes both show days for everyone on the booking."),
            ('Booking', 'calendar', '#6950A1', "You need to book ahead, as there are no camping sales on the gate."),
            ('Arriving', 'clock', '#32B4AF', 'Thursday 12:00 to 21:00, Friday 10:00 to 21:00 or Saturday 08:00 to 18:00.'),
            ('Leaving', 'swap', '#1F4FA0', 'By 12:00 on Monday. Staying Sunday night means you miss the car park queue altogether.'),
            ('Showers and power', 'info', '#00A6E2', "There are toilets, showers and fresh water, but no hook ups, so bring a charged power bank."),
            ('Cooking', 'tent', '#F2B233', "Gas barbecues are fine if you have a fire extinguisher. Open fires, fire pits and charcoal aren't."),
        ]),
    ],
    'seats': [
        ('fighterrow', 'Fighter Row', '', [
            ('What it is', 'plane', '#32B4AF', "Reserved seats on the flightline, beside the warbirds as they start up and taxi."),
            ('The price', 'ticket', '#D74949', 'From £75 for the day you book.'),
            ('Who it suits', 'camera', '#6950A1', "Anyone who wants to be close to the engines without getting up early to save a spot. Bring ear defenders, as it's very loud."),
        ]),
        ('lounge', 'Mustang Lounge', '', [
            ('What it is', 'star', '#32B4AF', "A private lounge with catering, a private bar and a good view of the flying."),
            ('The price', 'ticket', '#D74949', "From £140 for the day you book. It includes its own car park."),
            ('Who it suits', 'cup', '#6950A1', "A treat for a birthday, or for anyone who would struggle with a long day standing on the grass."),
        ]),
        ('freeplace', 'Not paying extra?', '', [
            ('You still get a great view', 'eye', '#F2B233', "The crowd line is long and you can walk along it. Be there when the gates open at 10:00 and put a blanket down."),
            ('Walk to the parked aircraft', 'plane', '#00A6E2', "Go before the flying starts, and you can take your photos before it gets busy."),
            ('Come on the Friday', 'calendar', '#6950A1', "Arrivals day is £10, and I would expect more room at the fence than on the weekend."),
        ]),
    ],
    'ground-show': [
        ('see', "What you'll see", '', [
            ('Aircraft on the grass', 'plane', '#32B4AF', "The display aircraft park near the crowd, so you can look at them up close before they fly."),
            ('Wartime vehicles', 'swap', '#D74949', "Military and classic vehicles from different countries, out on the field."),
            ('Re-enactors', 'family', '#6950A1', "People in wartime uniform with their kit. Ask them about it, as most of them love a chat."),
            ('Traders', 'ticket', '#F2B233', "Over 100, with aviation books, models, clothing and gifts."),
            ('Have a go', 'dial', '#00A6E2', "Flight simulators and aviation stands."),
            ('Food and drink', 'cup', '#1F4FA0', "More than 20 stands, from street food to local producers."),
        ]),
        ('when', 'Getting the best of it', '', [
            ('10:00 to 12:00', 'clock', '#32B4AF', "This is the time to do it. Save your spot, go round the aircraft, then get some food early."),
            ('After the flying', 'swap', '#6950A1', "It's a good way to let the car park queue go down."),
            ('Bring some cash', 'info', '#D74949', "I couldn't find out how each trader takes payment, so I would bring a card and a little cash."),
        ]),
    ],
}

ACCESS_NOTE = "This is from the show's own pages. Please get in touch with them about your access needs before you book, as they ask you to."
ACCESS = [
    ('Blue Badge parking', 'pin', '#1F4FA0', "Near the main entrance, on grass. Show your badge to the marshals and get there early, as there isn't much of it. If you need help but don't have a badge, ask a marshal."),
    ('Viewing area', 'eye', '#32B4AF', "There's an accessible viewing area with a good view of the flying, for wheelchair users and anyone else who needs it."),
    ('Toilets', 'info', '#6950A1', "There are accessible toilets on site. National Rail lists a Changing Places toilet at Headcorn station."),
    ('Carer tickets', 'ticket', '#D74949', "The same price as a child ticket, one for each disabled visitor. Your carer needs to come in with you, and you may be asked for proof."),
    ('Getting about', 'swap', '#F2B233', "It's an open grass airfield, so the ground is uneven and gets soft after rain. There's no wheelchair or scooter hire, so bring your own."),
    ('Assistance dogs', 'paw', '#00A6E2', "Guide and assistance dogs are welcome. Pets can't come in."),
]
ACCESS_SMALL_TITLE, ACCESS_SMALL = "What isn't confirmed yet", "I couldn't find anything official on a Changing Places toilet at the show, hearing loops, British Sign Language or a quiet area. I would ask the show before you book if you need any of these."
ACCESS_LINKS = [('Contact the show', OFFICIAL + '/contact'), ('Official terms, with the access section', OFFICIAL + '/terms-conditions')]
IMPORTANT_URL, IMPORTANT_LINK = FAQ, "The show's own questions page"
IMPORTANT_NOTE = "This is the show's advice with my own tips added. Rules can change, so please check their page before you set off."
IMPORTANT = [
    ('Getting in', 'pin', '#D74949', "Use TN27 9HX to get close, then follow the signs and the marshals. Have your e-ticket ready, as bags are searched too."),
    ('Arriving', 'clock', '#32B4AF', 'I would be there when the car parks open at 09:00, so you can be at the front when the gates open at 10:00.'),
    ('Your wristband', 'ticket', '#6950A1', "Keep it on. You can leave and come back on the same day, but only with your wristband."),
    ('What to bring', 'list', '#00A6E2', "A blanket, sun cream, a hat, a waterproof and plenty of water. There isn't much shade."),
    ('What to leave at home', 'info', '#D74949', "Drones, ladders, step stools, bicycles, balloons, laser pens, and any weapon or replica."),
    ('Ear protection', 'ear', '#F2B233', "The engines are extremely loud close up, so bring ear defenders for children, and ear plugs for yourself."),
    ('Paying for things', 'star', '#1F4FA0', "Bring a card and a little cash, as nobody has said yet which stands take what."),
    ('Dogs', 'paw', '#00A6E2', "Leave them at home. Only guide and assistance dogs are allowed at the show."),
    ('If something goes wrong', 'question', '#6950A1', 'Find the nearest marshal, and call 999 in an emergency. Agree a meeting point when you arrive, such as the entrance.'),
]
WEATHER_TITLE = 'What the weather does to the flying'
WEATHER = [
    ('Wind', 'wind', '#D74949', "Older fighters don't like a strong wind across the runway. The wind also decides which end they take off from, so it can change where you want to stand."),
    ('Rain', 'rain', '#00A6E2', "The show carries on, but some aircraft may stay on the ground. The car parks are grass, so wear boots."),
    ('Low cloud', 'eye', '#6950A1', "Aerobatics and mock dogfights are the first to be cut back. You may get flat, level passes in their place."),
    ('Sun', 'sun', '#F2B233', "It's late June on an open airfield. Sun cream, a hat and water matter as much as a coat."),
]
WEATHER_NOTE = "There are no refunds if the weather changes the flying. If the whole show is cancelled, the organisers may refund your ticket or move it to a new date."
RAINY = 'https://www.ukairshowguide.co.uk/airshow-rainy-day-plan'
PACK_NOTE = ('What to leave at home', "Drones, pets, ladders, step stools, bicycles, scooters, balloons, laser pens and anything that looks like a weapon. Mobility aids are fine.")
HOME_TITLE = 'Making it easier'
HOME = [
    ('Leave early or late', 'clock', '#D74949', "I would expect the longest queue just after 18:00. Go a little before the flying ends, or stay and look round the traders while it clears."),
    ('Expect to be held', 'pin', '#1F4FA0', "Cars may be held in the car parks and let out a few at a time. Follow the marshals, and don't set off across the grass on your own."),
    ('Check your train', 'swap', '#32B4AF', "Headcorn station is about five minutes away in a taxi, or about a mile and a half on foot. I would book a taxi before the day, as everyone wants one at the same time."),
    ('Find your car', 'camera', '#6950A1', 'Big grass fields all look the same at the end of the day. Drop a pin on your phone when you park.'),
]
HOME_LINK = 'https://www.ukairshowguide.co.uk/getting-home-from-an-airshow'
STAY_TIPS = [
    ('Camping on site', 'tent', '#32B4AF', "£149 for up to two people at the early bird price, with both show days included. Two adults would pay from £120 for tickets alone, so it's good value if you like camping."),
    ('Book early', 'calendar', '#D74949', "There aren't many rooms in the villages, so book as soon as you have your tickets."),
    ('Coming by train', 'swap', '#6950A1', 'Look at Ashford. It has trains to Headcorn and plenty of hotels.'),
    ('Coming by car', 'pin', '#1F4FA0', 'Maidstone and M20 junction 8 are handy, and it is about 15 minutes down the A274 from there.'),
    ('Staying for both days', 'star', '#F2B233', 'You need a ticket for each day unless you camp on the airfield.'),
    ('Check the distance', 'info', '#00A6E2', 'Distances on booking sites are often in a straight line. Look at the route to TN27 9HX before you book.'),
]

# ---------- where to stay on a map (stay-map/). Run python3 stay-map/make_map.py headcorn after changing a town
STAY_MID = 'The airfield'
STAY_LINE = 'Every place I could pin down, with the airfield in the middle. Tap a town to see where you can stay there, or start with what matters most to you.'
STAY_BASES = [   # town, what it is good for, and the places there
    ('On the airfield', 'One price covers your pitch and entry to both show days. You need to book it in advance.', ['Headcorn Airshow campsite']),
    ('Headcorn', 'The village next to the airfield, with a B&B and two campsites.', ['Wilderness B&B', 'Go Glamp', 'Far and Away Camping']),
    ('Smarden', 'A village inn and a campsite, east of the airfield.', ['Westover Smarden', 'The Chequers Inn']),
    ('Biddenden', 'A small place to stay south of the airfield.', ['Bloomsburys']),
    ('Frittenden', 'A campsite south west of the airfield.', ['Frittenden Orchard']),
    ('Staplehurst', 'A farm campsite and an inn, to the west and north west.', ['School House Farm', 'The Hawkenbury']),
    ('Sutton Valence', 'Two campsites on the way up towards Maidstone. The Finches is next door in East Sutton.', ['Roundoak Farm', 'The Finches']),
    ('Tenterden', 'Two country hotels south east of the airfield.', ['Little Silver Country Hotel', 'London Beach Country Hotel']),
    ('Lenham', 'A country house hotel to the north east.', ['Chilston Park Hotel']),
    ('Leeds Castle', 'Hotels and a B&B near junction 8 of the M20.', ['Leeds Castle Stable Courtyard B&B', 'Mercure Maidstone Great Danes', 'Days Inn Maidstone', 'Tudor Park Marriott']),
    ('Marden', 'A Club site to the west.', ['Tanner Farm Park']),
    ('Charing', 'An inn in the village, and a chain hotel further along the A20 at Hothfield.', ['Holiday Inn Ashford North A20', 'The Bowl Inn']),
    ('Maidstone', 'The biggest town close by, with four chain hotels.', ['Travelodge Maidstone Central', 'Premier Inn Maidstone Town Centre', 'Village Hotel Maidstone', 'Premier Inn Maidstone (Sandling)']),
    ('Ashford', "The one to pick if you're coming by train, as it has trains to Headcorn.", ['Travelodge Ashford Town Centre', 'Holiday Inn Ashford Central', 'Broadhembury Holiday Park']),
    ('Paddock Wood', 'A big holiday park to the west.', ['Hop Farm']),
    ('Wrotham Heath', "By the M26 and M20, if you're coming from the M25.", ['Holiday Inn Maidstone Sevenoaks']),
]
STAY_PICKS = [("I'm coming by train", 'Ashford'), ("I don't want to drive after", 'On the airfield'), ('I want a B&B close by', 'Headcorn'), ('I want the most choice', 'Maidstone'), ("I'm coming from the M25", 'Wrotham Heath'), ("I'd like a country hotel", 'Tenterden')]
STAY_ON = 'On the airfield'
STAY_OFF = 'Premier Inn Ashford is only in the list below, as there are three of them in the town.'
STAY_SHORT = {'On the airfield': 'On site'}
JUMPS = dict(JUMPS, **{'where-to-stay': [('Pick a base', '#stayMap')] + [j for j in JUMPS['where-to-stay'] if j[1] != '#stayMap']})
# ---------- end of the map

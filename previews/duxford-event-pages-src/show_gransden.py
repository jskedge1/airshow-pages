"""Everything about the Little Gransden Air and Car Show, a one day show on a grass airfield. show.py has the notes on what each block does.

Build with: python3 build.py gransden

Facts are from littlegransdenairshow.co.uk, its 2027 booking page on ticketflex.io and Jack's live page. The 2027 date, the listed hours and the
prices are confirmed. The organiser's information, travel and line-up pages are down, so parking, gate times and rules are from 2026 and say so."""
from show import PHOTOS as _D, SUN_URL, HUB_URL

SHOW = 'Little Gransden Air & Car Show'
PATH = 'little-gransden-air-and-car-show'
PLACE = 'Little Gransden'
SOURCE = 'previews/duxford-event-pages-src/live-gransden.html'
OUTPUT = 'previews/gransden-event-pages.html'
SITE_HEADER = True
KEEP_REMOVED = False
TIDY_CHECKED = True
OFFICIAL = 'https://littlegransdenairshow.co.uk/'
CONTACT = OFFICIAL + 'contact/'
BOOK = 'https://ticketflex.io/tickets/little-gransden-air-car-show-2027'

_IMG = 'https://jskedge1.github.io/airshow-pages/camping-layout/img/'
_OWN = 'duxford-event-pages-src/photos-gransden/'
_CF = 'duxford-event-pages-src/photos-cosford/'
PHOTOS = {k: v for k, v in _D.items() if k.startswith('ai_') or k in ('light_kit', 'heavy_kit', 'f16_pan')}
# his own photos from Little Gransden
PHOTOS.update({k: (_OWN + f + '.webp', alt, '50% 50%', '50% 50%') for k, f, alt in [
    ('invader', 'invader', 'A silver Invader banking to show the underside of its wings'),
    ('spit', 'spit', 'A Spitfire flying past with its propeller turning'),
    ('spartan', 'corsair', 'A polished silver Spartan Executive turning against dark cloud'),
    ('crowd', 'crowd', 'Rows of people in folding chairs with two parked fighters behind them'),
    ('red_nose', 'aero-red', 'The nose and propeller of a red aerobatic aircraft on the grass'),
    ('moth', 'moth-blue', 'A dark blue biplane parked on dry grass'),
    ('twin', 'twin', 'Two polished silver aircraft on the grass with their propellers turning'),
    ('tail', 'tail', 'A fighter parked under a cloudy sky, seen from behind the tail'),
    ('fence', 'i9143', 'Visitors under umbrellas along the wooden crowd fence'),
    ('stalls', 'i9169', 'Trade stalls under gazebos beside a hangar'),
    ('stalls_two', 'i9170', 'Visitors walking between the trade stalls in the sun'),
    ('backs', 'i9172', 'People in deckchairs watching the display'),
    ('cars_line', 'i9155', 'A line of show cars parked on the grass by the trees'),
    ('volvo', 'i9159', 'A silver saloon in a line of show cars'),
    ('cobra', 'i9160', 'A dark red open top sports car at the end of a line of show cars'),
    ('coupe', 'i9161', 'A silver coupe parked on the grass at the car show'),
    ('cortina', 'i9162', 'A white and green Ford Cortina with its bonnet up'),
    ('engine', 'i9163', 'A polished engine under the bonnet of a show car'),
    ('cortina_back', 'i9164', 'A white and green Ford Cortina seen from the back'),
    ('bus_bar', 'i9134', 'A bar built into a green and cream double decker bus'),
    ('row', 'i9174', 'A line of vintage biplanes parked on the grass'),
    ('row_far', 'i9173', 'Biplanes parked on the grass with fields behind them'),
    ('row_yellow', 'i9176', 'The wing tips of parked biplanes in the sun'),
    ('smoke_up', 'i9177', 'A small aircraft climbing on a trail of white smoke'),
    ('smoke_line', 'i9178', 'A biplane pulling a long trail of white smoke across grey cloud'),
    ('smoke_tip', 'i9179', 'A biplane banking with white smoke behind it'),
]})
# and his from other shows
PHOTOS.update({k: (_CF + f + '.webp', alt, '50% 50%', '50% 50%') for k, f, alt in [
    ('hurricane', '24-12', 'A Hurricane banking to show its roundels'),
    ('p47', '26-12', 'A P-47 Thunderbolt flying past with its propeller blurred'),
]})

VIEWS = [
    dict(id='overview', nav='Overview', title='Little Gransden Air & Car Show', panels=['overview'], photo='invader', intro='=A friendly charity show, with wings and wheels in one day.|Vintage aircraft and aerobatics on a grass airfield in Cambridgeshire, with more than 300 classic cars and motorcycles on the ground. It raises money for BBC Children in Need and other charities.',
         tile=('Overview', ''), next=[], callout=('Sunday 29 August 2027, tickets are on sale', 'Tickets', '#tickets')),
    dict(id='tickets', nav='Tickets', title='Tickets', panels=[], photo='crowd',
         intro="=2027 tickets are on sale now, from the show's own booking page.|It's one day, on the Sunday of the August bank holiday weekend, and the money goes to charity.",
         tile=('Tickets', 'What it costs, what else you can book and what to know first.'),
         callout=('Adults are £33, children £23 and under 5s go free', 'Official booking page', BOOK)),
    dict(id='getting-here', nav='Getting here', title='Getting here', panels=['travel'], photo='ai_carpark', intro='=The country lanes, the car parks and the nearest stations, all in one place.',
         tile=('Getting here', 'The country lanes, the car parks and the nearest stations.')),
    dict(id='line-up', nav='Line-up', title='Aircraft line-up', panels=['lineup'], photo='spit',
         intro="=The 2027 flying display hasn't been announced yet.|I'll add aircraft here as they are confirmed. The 2026 list had a Spitfire, two Hurricanes, an A-26 Invader, the RAF Typhoon and the Global Stars, so that gives you a good idea of the mix.",
         tile=('Aircraft line-up', 'What to expect, until the 2027 aircraft are announced.')),
    dict(id='where-to-watch', nav='Where to watch', title='Where to watch', panels=['watch'], photo='fence',
         intro='=Most of the crowd line runs beside the taxiway, so you look over the parked aircraft towards the west.|At the north corner it bends round, and that is one of the few places where you can see along the runway.',
         tile=('Where to watch', 'The spots inside the show, compared, with a map for photographers.')),
    dict(id='photography', nav='Photography', title='Photography at Little Gransden', panels=['photo'], photo='row',
         intro="=It's a small grass airfield, so the aircraft are close and you get wings and wheels in one day.|The sun is behind you until about 14:15, so I would take your main flying photos early in the display.",
         tile=('Photography', 'The best light, settings for what is flying, and what to bring.'),
         callout=('See where the sun will be before you go', 'Use the sun dial', '#photography', 'sunDial')),
    dict(id='on-the-day', nav='On the day', title='On the day', panels=['timeline'], photo='stalls',
         intro="=All the important information for show day in one place, from what to bring and access to the weather and what to do if something goes wrong.|Answer five quick questions and I'll put together a personal plan for you to print or save.",
         callout=('Got your tickets already?', 'Make my day plan', '#on-the-day', 'dayplan'),
         tile=('On the day', 'Your day planner, the live weather, food, facilities and help.')),
    dict(id='where-to-stay', nav='Where to stay', title='Where to stay', panels=['stay'], photo='ai_hotel', intro='stay',
         tile=('Where to stay', 'Hotels and campsites from St Neots and Sandy to Cambridge.')),
    dict(id='things-to-do', nav='Things to do', title='Things to do', panels=[], photo='cobra',
         intro="=There's as much to see on the ground as there is in the air, so it works for people who aren't into planes too.",
         tile=('Things to do', "The car show, the evening party, Kids' Corner and days out nearby.")),
    # sub pages
    dict(id='quick-checker', parent='tickets', title='Quick checker', panels=['matchcheck'], photo='ai_family', intro='part:check',
         tile=('Quick checker', 'Six quick questions to see if this show suits your group.')),
    dict(id='compare-shows', parent='tickets', title='How it compares', panels=['compare'], photo='twin', intro='part:cmp',
         tile=('How it compares', 'Little Gransden next to three shows people often weigh it up against.')),
    dict(id='show-scores', parent='tickets', title='How it scores', panels=['scores'], photo='smoke_line', intro='part:score',
         tile=('How it scores', 'My rating out of five for each part of the day.')),
    dict(id='getting-home', parent='getting-here', title='Getting home', panels=[], photo='ai_findcar', intro='=Everyone leaves along the same few country lanes, so it helps to plan it before you go.',
         tile=('Getting home', 'When to leave, and the last trains from St Neots and Sandy.')),
    dict(id='sun-and-light', parent='photography', title='Sun and light', panels=[], photo='tail', intro='=When the sun is behind you at each part of the crowd line, and what to do when it moves round in front.',
         tile=('Sun and light', 'When the light is best at each spot.')),
    dict(id='camera-settings', parent='photography', title='Camera settings', panels=[], photo='spartan', intro='section:phCalc',
         tile=('Camera settings', 'A starting point for the aircraft and the weather.')),
    dict(id='kit-and-checklists', parent='photography', title='Kit and checklists', panels=[], photo='ai_bigbag', intro='section:phKit',
         tile=('Kit and checklists', 'A kit planner, two lists to tick off, and a copy to print.')),
    dict(id='accessibility', parent='on-the-day', title='Accessibility and needs', panels=[], photo='ai_wheelchair', intro='=Parking, toilets, carer tickets and who to ask, for anyone who needs a bit more planning.',
         tile=('Accessibility and needs', 'Parking, toilets, carer tickets and who to ask.')),
    dict(id='weather', parent='on-the-day', title='Weather', panels=[], photo='ai_rain', intro="=The live forecast for the airfield, and what the weather does to the flying.|It's a one day show on open grass, so it's worth packing for sun and for rain.",
         tile=('Weather', 'The live forecast, and what it does to the flying.')),
    dict(id='what-to-pack', parent='on-the-day', title='What to pack', panels=[], photo='ai_daybag', intro="=You'll be on an open field all day with very little shade, so pack for sun, wind and a shower. Tick things off as you go.",
         tile=('What to pack', 'A list to tick off, and what to leave at home.')),
    dict(id='how-the-day-runs', parent='on-the-day', title='How the day runs', panels=['dayruns'], photo='red_nose', intro='=This is a sample day based on the 2026 timings, as the 2027 flying times are not out yet.',
         tile=('How the day runs', 'From the gates opening to the evening party.')),
    dict(id='food-and-facilities', parent='on-the-day', title='Food and facilities', panels=['facilities'], photo='ai_burgers', intro='facilities',
         tile=('Food and facilities', 'Food, toilets, paying and what you can bring.')),
    dict(id='help-on-the-day', parent='on-the-day', title='Help on show days', panels=['help'], photo='stalls_two', intro='help',
         tile=('Help on show days', 'What to do if something goes wrong, and quick answers.')),
    dict(id='car-show', parent='things-to-do', title='The car show', panels=[], photo='cortina', intro="=Little Gransden is as much a car show as an air show, with more than 300 classic, vintage and specialist cars and motorcycles.|If not everyone in your group is into aircraft, this is the reason to bring them.",
         tile=('The car show', 'More than 300 cars and motorcycles on the airfield.')),
    dict(id='after-show-party', parent='things-to-do', title='After Show Party', panels=[], photo='bus_bar', intro="=When the day show finishes there's a separate evening, with live music, a hog roast and a twilight display.",
         tile=('After Show Party', 'Live music, a hog roast and a twilight display.')),
    dict(id='kids-corner', parent='things-to-do', title="Kids' Corner", panels=['kids'], photo='ai_ears', hero=False, intro='',
         tile=("Kids' Corner", 'A spotting mission for children, and tips for a family day.')),
]
ORDER = ['overview', 'tickets', 'getting-here', 'where-to-stay', 'line-up', 'where-to-watch', 'photography', 'on-the-day', 'things-to-do']
PARTS = {}
REMOVED_PANELS = {'whatyousee': 'line-up'}

GLANCE = {
    'line-up': ('What was announced for 2026', [('Warbirds', 'A Spitfire, two Hurricanes and an A-26 Invader'), ('Fast jet', 'The RAF Typhoon'), ('Aerobatics', 'The Global Stars, based at this airfield'), ('Vintage', 'A Spartan Executive and a Beech Staggerwing')]),
    'overview': ('At a glance', [('Date', 'Sunday 29 August 2027'), ('Tickets', '£33 for an adult, £23 for a child'), ('Listed hours', '10:00 to 17:00'), ('Postcode', 'SG19 3BP')]),
    'tickets': ('Tickets at a glance', [('Show day', 'Sunday 29 August 2027'), ('Adults', '£33, or £27 for 65 and over'), ('Children', '£23, and under 5s go free')]),
    'where-to-watch': ('At a glance', [('First time here', 'Crowd line centre'), ('Take offs', 'The bend at the north corner'), ('More room', 'The south end')]),
    'photography': ('At a glance', [('Best light', 'Until about 14:15 on the crowd line'), ('Do first', 'The parked aircraft and the cars, before 12:00'),
                                    ('Shutter speed for prop blur', '1/125 to 1/250'), ('Watch out for', 'The sun in front of you from about 17:00')]),
    'on-the-day': ('At a glance', [('Listed hours', '10:00 to 17:00'), ('Flying', 'From about 12:30 in 2026'), ('Dogs', 'Welcome on a lead in 2026'), ('Drones', 'Not allowed')]),
}
GLANCE_BIG = {'overview': ('What to know before you plan your day', [('calendar', '#32B4AF'), ('ticket', '#D74949'), ('clock', '#6950A1'), ('pin', '#00A6E2')])}
TICKET_ROWS = []

HUBS_X2 = {'overview', 'tickets', 'getting-here', 'line-up', 'where-to-watch', 'things-to-do', 'on-the-day'}
HUB_PHOTO = {('car-show', 'things-to-do'): 'row'}
HUBS = {
    'overview': ('Extras', [('quick-checker', 'list', 'Does it suit your group?'), ('car-show', 'star', 'More than 300 cars and bikes'), ('after-show-party', 'moon', 'Music and a twilight display'),
                            ('food-and-facilities', 'cup', 'Food, toilets and paying'), ('kids-corner', 'family', 'A spotting mission'), ('weather', 'sun', 'The live forecast')]),
    'tickets': ('Still deciding?', [('quick-checker', 'list', 'Six quick questions'), ('compare-shows', 'eye', 'Next to three other shows'), ('show-scores', 'star', 'My rating out of five')]),
    'getting-here': ('More for your journey', [('getting-home', 'swap', 'When to leave, and the last trains'), ('accessibility', 'chair', 'Blue Badge parking and getting about'), ('how-the-day-runs', 'clock', 'A sample day to plan around')]),
    'line-up': ('More for your day', [('car-show', 'star', 'What to see on the ground'), ('camera-settings', 'dial', 'A starting point for any aircraft'), ('kids-corner', 'family', 'Aircraft to spot, with Pip')]),
    'where-to-watch': ('More for your spot', [('sun-and-light', 'sun', 'When the light is best'), ('food-and-facilities', 'cup', 'Food, toilets and water'), ('accessibility', 'chair', 'Getting about on grass')]),
    'photography': ('Choose what you need', [('sun-and-light', 'sun', 'When the light is best, and haze'), ('camera-settings', 'dial', 'A starting point for any aircraft'),
                                             ('kit-and-checklists', 'list', 'What to pack, and tick off'), ('where-to-watch', 'pin', 'Six spots on a map', 'Where to stand', 'photoPoints'),
                                             ('car-show', 'star', 'Chrome, engines and badges'), (HUB_URL, 'camera', 'My guides for any airshow', 'Photography Hub', None)]),
    'on-the-day': ('Get ready for the day', [('accessibility', 'chair', 'Parking, toilets and who to ask'), ('weather', 'sun', 'The live forecast'), ('what-to-pack', 'list', 'A list to tick off'),
                                             ('how-the-day-runs', 'clock', 'A sample day'), ('food-and-facilities', 'cup', 'Food, toilets and paying'), ('help-on-the-day', 'question', 'If something goes wrong')]),
    'things-to-do': ('More to do', [('car-show', 'star', 'More than 300 cars and bikes'), ('after-show-party', 'moon', 'Music and a twilight display'), ('kids-corner', 'family', 'A spotting mission')]),
}
CREATIVE = []
REPLACEMENTS = [
    ('facing the runway, the sun stays behind you all afternoon, which helps.',
     'looking along the runway, the sun stays behind you until about 14:45, which helps.', 1),
    ('By the runway at the north corner, the sun stays behind you.',
     'Looking along the runway from the north corner, the sun stays behind you until about 14:45.', 1),
    ('The gates open at 10:00, which gives you time to walk the lines of more than 300 classic, vintage and specialist cars and motorcycles before the flying starts at around 12:30.',
     'In 2026 the gates opened at 10:00, which gave you time to walk the lines of more than 300 classic, vintage and specialist cars and motorcycles before the flying started at around 12:30.', 1),
    ('The gates open at 10:00 and the flying starts at about 12:30, so I would suggest',
     'In 2026 the gates opened at 10:00 and the flying started at about 12:30, so I would suggest', 1),
    ('The flying starts around 12:30, so I would suggest an early lunch',
     'The flying started around 12:30 in 2026, so I would suggest an early lunch', 1),
    ('<p>Yes, dogs are welcome on a lead.</p>', '<p>They were welcome on a lead in 2026. The 2027 rules are not out yet, so please check before you travel.</p>', 1),
    ('<p>Yes, re-entry is allowed. I&rsquo;d keep your wristband on, as you&rsquo;ll need it to get back in.</p>', '<p>You could in 2026, as long as you kept your wristband on. The 2027 rules are not out yet.</p>', 1),
    ('<p>Yes, if it&rsquo;s insured and road legal.</p>', '<p>Yes, if it&rsquo;s insured and road legal. I would ask the organisers how to enter for 2027.</p>', 1),
]
GETTING_HERE = {
    'questions': 'Travel questions',
    'tiles': [
        {'topic': 'rail', 'title': 'Arriving by train', 'line': 'St Neots or Sandy, then a taxi', 'col': '#D74949', 'pos': '100% 62%', 'zoom': 1.6,
         'src': _IMG + 'p-f5256e3cc98791.webp', 'alt': 'A regional train passing a dry stone wall in green countryside'},
        {'topic': 'car', 'title': 'Driving and parking', 'line': 'SG19 3BP, then follow the show signs', 'col': '#F2B233', 'pos': '50% 62%',
         'src': _IMG + 'd691ba3adb99f4f4.webp', 'alt': 'Rows of cars waiting to leave a grass car park'},
    ],
}
PHOTO_CHOOSE = 'Tap a box and it opens here on the page. Tap it again to close it.'
JUMPS = {
    'tickets': [('What it costs', '#ticket-info'), ('Before you buy', '#buying'), ('Still deciding?', 'Still deciding?')],
    'getting-here': [('Key places', 'Key places'), ('Arriving', 'How arrival works'), ('Parking', 'Parking at Little Gransden'), ('Plan your route', 'How to get to')],
    'where-to-watch': [('Photo points in 3D', '#photoPoints'), ('More for your spot', 'More for your spot')],
    'on-the-day': [('Get ready', 'Get ready for the day'), ('Important information', '#important'), ('Day planner', '#dayplan')],
    'where-to-stay': [('Find a place', '#stayFind'), ('Before you book', '#staytips')],
    'sun-and-light': [('Sun direction in 3D', 'Sun direction'), ('Each spot', '#light'), ('Haze and glare', '#haze')],
    'food-and-facilities': [('What you can bring', '#gtk'), ('Food and drink', 'Food & drink'), ('What to expect', 'What to expect'), ('Toilets', 'Toilets')],
    'photography': [('Sun dial', '#sunDial'), ('Little Gransden in 3D', '#show3d'), ('Choose what you need', '#phChoose'), ('Get creative', '#creative')],
    'things-to-do': [('On the ground', '#museum'), ("What's there", '#inside'), ('More to do', 'More to do'), ('A longer stay', '#weekend')],
    'kids-corner': [('Planes to spot', 'Planes you might'), ('More to find', 'More things'), ('Quiz', 'Pip’s plane quiz'), ('Games', 'Games to play'), ('For grown-ups', 'For grown-ups')],
}
FEATURE = {'photo': 'cortina_back', 'title': 'Come early for the cars',
           'words': ['The flying started at about 12:30 in 2026, so you have the whole morning to walk the car lines first.',
                     'More than 300 classic, vintage and specialist cars and motorcycles park on the airfield, and the owners are usually happy to chat about them.'],
           'button': 'See the car show', 'page': 'car-show'}
ROLL = ['smoke_tip', 'moth', 'hurricane', 'row_yellow', 'smoke_up', 'row_far', 'engine']
FAQS = ['What time do the gates open?', 'Where does the money go?', 'Can I bring my dog?', 'Can I leave and come back?', 'Can I fly my drone?', 'Can I show my car?']

CAL_TITLE = 'How Sunday 29 August runs'
CAL = {'page': 'tickets', 'to': 'ticket-info', 'pick': False, 'lines': {}}
DAY_STRIP = [('09:00', 'On the lanes', 'I would arrive about an hour before the gates open'), ('10:00', 'Show opens', 'The start time on the 2027 booking page'),
             ('12:30', 'Flying starts', 'About this time in 2026'), ('17:00', 'Show ends', 'The end time on the 2027 booking page'), ('19:00', 'After Show Party', 'The 2026 time, with a separate ticket')]
TRAIN = ['Trains to St Neots and Sandy, with live times', 'Any changes on the way', 'The taxi to the airfield']
FACTS = [['#32B4AF', 'pin'], ['#D74949', 'swap', '#fff'], ['#00703C', 'arrow', '#fff'], ['#1F4FA0', 'P', '#fff'], ['#6950A1', 'clock', '#fff']]
STAY_KINDS = [('Search sites', 'search', '#00A6E2', 'Search site'), ('Campsites', 'camp', '#32B4AF', 'Campsite'), ('Inns and local hotels', 'b&b', '#6950A1', 'Inn or local hotel'), ('Hotel chains', '.', '#D74949', 'Hotel chain')]
SUN_END = '<section class="ph-sec" id="phCreative"'
IDEAS = 5

TICKET_TITLE, BUYING_TITLE = 'What it costs', 'Before you buy'
TICKETS = [
    ('Adults and seniors', 'ticket', '#D74949', '£33 for ages 16 to 64, and £27 for 65 and over. A small booking fee is added to every ticket.'),
    ('Children', 'family', '#32B4AF', '£23 for ages 5 to 15. Under 5s go free, and you can add their free ticket when you book.'),
    ('Family ticket', 'star', '#6950A1', "£100 for two adults and two children. Bought one by one that would be £112, so it saves you £12."),
    ('Motorcycle ticket', 'swap', '#00A6E2', "£20. The booking page doesn't say what it covers, so please ask the organisers before you buy one."),
    ('VIP', 'chair', '#F2B233', '£100 for indoor and outdoor seating, breakfast, lunch with drinks and an afternoon tea.'),
    ('Carers', 'question', '#1F4FA0', "£10, and you'll need to show ID on the way in. I would book it at the same time as your own ticket."),
]
BUYING = [
    ('Early bird prices', 'clock', '#D74949', 'The booking page says these end on Monday 24 August. That date is a Tuesday in 2027, so the deadline needs confirming. I would book well before then to be safe.'),
    ('Parking', 'pin', '#1F4FA0', "The 2027 booking page doesn't mention it. In 2026 it was on the airfield and signposted from the road."),
    ('If the weather is bad', 'wind', '#6950A1', "The show's own terms for 2027 aren't filled in yet. The ticket company says refunds are up to the organiser and booking fees aren't returned."),
]

SUN_MAP = 'gransden'
SUN_LINK = SUN_URL + '#shows'
SPOTS_TITLE, SPOTS_LINE = 'Photo points on the crowd line', 'Tap a number to see what you get from that spot, and the dial moves there to show you the light. Each one looks the way I would point a camera, so the times are a little different from one to the next.'
SPOTS_FAR = 'These are from earlier shows. The 2027 layout may be different, so follow the fences and the marshals on the day.'
SPOTS = [
    ('1', 'The taxi gap at the hedge end', 'Aircraft leave the parking area through this gap on their way to the runway, so you get them close as they turn.', 'The sun stays behind you until about 16:00. Hold on to hats and loose kit, as the propellers are close.'),
    ('2', 'The bend, looking along the runway', 'One of the few places where you can see along the runway for take offs and landings. The hedges hide it from most of the fence.', 'It fills early, so go here when the gates open. The light is best before about 14:45.'),
    ('3', 'North end of the crowd line', 'The main display out in front, and the tops of the wings when a pilot follows the corner round.', 'The sun moves off to your left from about 14:00, so get your main flying photos early.'),
    ('4', 'Quiet south end, looking up the line', 'Passes coming along the display line at an angle, with the cars behind you for a break between displays.', "If you look north from here the sun stays behind you until about 15:50, when it has already moved off to the side at the centre."),
    ('5', 'By the parked aircraft', 'The parked aircraft are just beyond the fence, so you can fill the frame without a big lens.', 'Do these before the flying starts, while the sun is behind you and nothing is moving in front.'),
    ('6', 'The car show lines', 'More than 300 vehicles behind the crowd line, for close ups of badges, engines and chrome between the displays.', 'Go before midday, while the light is softer. Please stay inside the showground, as the fields outside are not safe during the flying.'),
]
LIGHT_LEAD, HAZE_TITLE, LIGHT_TITLE = 'The light at Little Gransden', 'Haze and glare', 'The sun at each spot'
LIGHT_NOTE = 'These are for Sunday 29 August, give or take five minutes. They change with the way you look, so each one says which way that is.'
LIGHT = [('Crowd line centre, looking out', '#D74949', 'From about 17:00', '14:15 to 17:00', 'Until about 14:15'), ('The bend, looking west', '#32B4AF', 'From about 15:35', '13:15 to 15:35', 'Until about 13:15'),
         ('The bend, along the runway', '#6950A1', 'From about 17:45', '14:45 to 17:45', 'Until about 14:45'), ('Quiet south end, up the line', '#00A6E2', 'From about 19:15', '15:50 to 19:15', 'Until about 15:50')]
HAZE = [
    ('Heat haze', 'wind', '#D74949', 'Hot air over dry grass makes low, distant aircraft look soft, and no lens fixes it. Wait until they are closer or higher up.'),
    ('Later in the day', 'sun', '#F2B233', 'From about 14:15 the sun moves round to your left. Look further north along the line, or go for smoke and silhouettes.'),
    ('Grey sky', 'eye', '#6950A1', "Don't pack up. Flat light is kind to polished metal and old paint. Add up to a stop so the aircraft don't go dark."),
]

D3_TITLE, D3_HEAD, D3_ALT = 'Little Gransden in 3D', 'Stand on the crowd line', 'The airfield at Little Gransden in the 3D view, with the parked aircraft, the crowd line and the car show'
D3_LINE = "Pick your spot, the time and the weather, then watch a pass and see what you'd get through your lens."
D3_WHAT = "A 3D view of the airfield on show day, with the grass runway, the hangars and the crowd line in place. You choose where to stand and when, and it shows you what you'd see from there."
D3_WHO = "Photographers planning a shot, families working out where to sit, and anyone who has never been to an air show and wants to see what it's like first."
D3_FEATURES = [
    ('pin', 'Four places to stand', 'The taxiway fence, the bend, the runway fence and the quiet south end'),
    ('sun', 'The sun on 29 August', 'Behind you, side light or into the sun, at any time of day'),
    ('camera', 'Try different lenses', 'See how much of the frame the aircraft fills'),
    ('plane', 'Watch a pass', 'See aircraft run along the display line in front of you'),
    ('wind', 'Change the weather', 'Bring the cloud down and see what it does to the view'),
    ('eye', 'The real airfield', 'The runway, hangars, hedges and lanes are laid out from the map'),
]
D3_NOTE = "It's a planning guide, not an official plan. The aircraft are examples, not the 2027 line-up, and the layout follows earlier shows. The button opens my list of shows, so pick Little Gransden from there."

CREATE_NOTE = 'Pick a part of the day and the first three change to suit it. After that it is where to stand for each kind of shot, the aircraft and cars on the ground, and what to carry. The settings are starting points, so get a safe, sharp photo first and then have a play.'
CREATE_LABEL = 'Choose the time of day'
CREATE_CARDS = [('The shot to go for', 'smoke_tip'), ('Where to stand', 'ai_viewers'), ('Settings to start with', 'moth')]
CREATE_SHOWS = [
    ('gates', 'Gates open', [
        4,
        "Save your pitch on the crowd line first. Then go along the fence to the parked aircraft, and on to the cars behind you.",
        "Aperture priority at f/8 with a 24 to 70mm or your phone. For badges and cockpits, open up to f/4 so the background goes soft."]),
    ('early', 'First displays', [
        "This is the best light of the day, so go for close ups and the tops of the wings now.",
        "The crowd line centre, with the sun behind you until about 14:15. The bend is good for take offs, but it fills early.",
        "1/320 to begin with for propellers, then work down to 1/160. Use 1/1250 or faster for jets."]),
    ('late', 'Later displays', [
        "The sun is off to your left from about 14:15 and in front of you from about 17:00, so look for smoke, clean shapes and light coming through the propeller.",
        "The south end, looking up the line. The sun stays behind you there until about 15:50.",
        "Add about two thirds of a stop so the aircraft aren't black, or expose for the sky and let them go to a silhouette."]),
    ('cloud', 'Cloud or showers', [
        "Polished metal looks lovely under a dark sky. White smoke stands out well too.",
        "Stay near the middle and keep your rain cover on. The parked aircraft are worth another look once the grass is wet.",
        "Add up to one stop, as a grey sky makes everything too dark. Let the ISO go up before you lose your shutter speed."]),
]
CREATE_GROUPS = [
    ('Where to stand for each shot', [
        ('Side on pass', 'hurricane', "Crowd line centre, where the display passes run in front of you. Start following the aircraft early, press the shutter as it comes level and keep moving after you stop.", '1/320, then 1/250 and 1/160 for propellers.'),
        ('Top of the wings', 'invader', "The north end of the crowd line. Pilots follow the corner round, so wait for the bank when the light catches the wings.", '1/320 for propellers, in short bursts of three to five.'),
        ('Take offs and landings', 'twin', 1, '1/250 to begin with, with a few focus points on the nose.'),
        ('Along the runway', 'row_far', 2, 'A longer lens helps here, 200 to 400mm at f/8.'),
        ('Propeller blur', 'p47', 0, 'Shutter priority at 1/125 to 1/250, with stabilisation in panning mode.'),
        ('Smoke', 'smoke_up', "Anywhere on the line works, but leave plenty of space. A trail against grey cloud is better than one against white.", 'Zoom out more than you think, at 1/500 or faster.'),
    ]),
    ('Wings and wheels on the ground', [
        ('A plane and a car', 'cars_line', 3, 'f/8 to keep both sharp, or f/4 to pick one out.'),
        ('Under the bonnet', 'engine', "Ask the owner first and they'll often tell you all about it. Move round until the reflections work for you.", 'f/5.6 with a standard zoom or your phone.'),
        ('Rows of biplanes', 'row_yellow', 'Stand at the end of the line and use a longer lens, so the wings stack up behind each other.', '70 to 200mm at f/8.'),
    ]),
    ('Light or heavy setup', [
        ('Travelling light', 'light_kit', "One camera, a 100 to 400mm and a small standard zoom or your phone. It suits this show well, as you'll be moving between the cars and the fence.", 'Two spare batteries, two cards, a cloth and a rain cover, all in one backpack.'),
        ('Heavy setup', 'heavy_kit', "Two cameras, with a 500 or 600mm on one and a 24 to 70mm or 70 to 200mm on the other. Pick one spot and stay put, as the ground can be bumpy.", 'A monopod, a double harness and a groundsheet for the bag.'),
        ('Whatever you bring', 'ai_night', "A folding chair, water, sun cream, ear defenders and a waterproof. There's very little shade.", 'Back up your old photos, format your cards and charge everything the night before.'),
    ]),
]

# ---------- Things to do ----------
THINGS_LEAD = ('On the ground', "It has a real village fête feel. You can walk the car lines, look at the vintage aircraft parked on the grass, and browse the trade and craft stalls by the hangars.",
               "There's live music through the day as well. The 2027 bands and stalls aren't announced yet, so this is based on earlier shows.")
INSIDE_TITLE, MUSEUM_NOTE_TITLE, WEEKEND_TITLE = "What's there", 'Where your money goes', 'Make a weekend of it'
MUSEUM = [
    ('Aircraft on the grass', 'plane', '#32B4AF', 'Vintage biplanes and visiting aircraft park just over the fence. I would see them in the morning, before the crowds.'),
    ('Trade and craft stalls', 'star', '#D74949', 'Clothes, prints, gifts and pet treats have been here before. Some stalls may only take cash, so bring a little.'),
    ('Live music', 'ear', '#6950A1', 'Bands play through the day, so you can sit back with some food between the displays.'),
]
MUSEUM_NOTE = "The show is run by volunteers. It has raised over £400,000 for BBC Children in Need and other charities since 1991."
NEARBY_NOTE = "It's a bank holiday weekend, so these are all worth a look on the Saturday or the Monday. Please check the opening days before you go."
NEARBY = [
    ('Wimpole Estate', 'family', 'A National Trust house, gardens and a working farm', 'https://www.nationaltrust.org.uk/visit/cambridgeshire/wimpole-estate'),
    ('IWM Duxford', 'plane', 'Hangars full of aircraft, south of Cambridge', 'https://www.iwm.org.uk/visits/iwm-duxford'),
    ('Shuttleworth', 'clock', 'Vintage aircraft and gardens at Old Warden', 'https://www.shuttleworth.org/'),
    ('RSPB The Lodge', 'eye', 'Woodland and heath walks at Sandy', 'https://www.rspb.org.uk/days-out/reserves/the-lodge'),
    ('Cambridge Botanic Garden', 'sun', 'Gardens and glasshouses near the station', 'https://www.botanic.cam.ac.uk/'),
    ('More air shows', 'calendar', 'See what else is on across the UK', 'https://www.ukairshowguide.co.uk/air-shows-guides'),
]
PAGES = {
    'car-show': [
        ('cars', "What you'll see", '', [
            ('Classic and vintage cars', 'star', '#D74949', 'Everything from family saloons to open top sports cars, parked in lines on the grass behind the crowd line.'),
            ('Motorcycles', 'swap', '#6950A1', 'There are bikes in the lines too, so look out for them as you walk round.'),
            ('The owners', 'family', '#32B4AF', "They're usually happy to chat, and a lot of them have their bonnets up. Ask before you touch or lean in."),
        ]),
        ('when', 'Getting the best of it', '', [
            ('Go in the morning', 'clock', '#32B4AF', 'The flying started at about 12:30 in 2026. If 2027 is the same, that gives you more than two hours before everyone turns to look at the sky.'),
            ('Save your pitch first', 'pin', '#1F4FA0', 'Put your chairs down on the crowd line, then walk the cars. You can keep an eye on the time and be back before the first display.'),
            ('For photos', 'camera', '#F2B233', 'The light is softer before midday. Kneel down, and look for a parked aircraft you can get in behind a car.'),
        ]),
        ('bring', 'Bringing your own car', '', [
            ('Who can enter', 'ticket', '#D74949', 'Your car needs to be insured and road legal. I would ask the organisers how to enter for 2027, as the form is not out yet.'),
            ('Who to ask', 'phone', '#00A6E2', 'Email info@lgacs.co.uk or call 07733 121816.'),
            ('Motorcycle ticket', 'question', '#6950A1', "There's a £20 motorcycle ticket on the 2027 booking page. Please check with the organisers what it includes."),
        ]),
    ],
    'after-show-party': [
        ('party', 'What to expect', '', [
            ('Live music', 'ear', '#6950A1', 'The booking page lists The Dead Geoffreys as the main act, with Adam Clements as support.'),
            ('Twilight display', 'moon', '#D74949', 'Mark Jefferies and the Global Stars, the aerobatic team based at this airfield.'),
            ('Food and drink', 'cup', '#32B4AF', "There's a hog roast and a licensed bar."),
        ]),
        ('book', 'Before you book', '', [
            ('Tickets', 'ticket', '#D74949', "£20 plus a booking fee. It's separate from your day ticket, so add both if you want to stay on."),
            ('Times', 'clock', '#F2B233', "The 2027 times aren't on the booking page. In 2026 it started at 19:00."),
            ('Getting back', 'swap', '#1F4FA0', "There's no station nearby and it's dark on the lanes, so book your taxi before the day or agree who is driving."),
        ]),
    ],
}
SEA = None

# ---------- Accessibility, important information, weather, packing, getting home ----------
ACCESS_NOTE = "The organiser hasn't published access details for 2027 yet, so this is from earlier shows. Please get in touch with them before you book if you need something in particular."
ACCESS = [
    ('Blue Badge parking', 'pin', '#1F4FA0', "At a recent show there were signed bays right beside the entry gate. I couldn't find out if you need to book, so ask before the day and bring your badge."),
    ('Getting about', 'chair', '#6950A1', "The whole site is grass. It can be bumpy, and soft after rain, so bring wheels that cope with it."),
    ('Toilets', 'info', '#32B4AF', "There were portable toilets just inside the gate at a recent show, with an accessible one."),
    ('Carer tickets', 'ticket', '#F2B233', "£10 for 2027, plus a small booking fee. Your carer will need to show ID on the way in."),
    ('Loud aircraft', 'ear', '#D74949', 'Most of the flying is fairly quiet, but the RAF Typhoon in 2026 was very loud. Bring ear defenders for children and anyone sensitive to noise.'),
    ('Ask for help', 'phone', '#00A6E2', 'Email info@lgacs.co.uk or call 07733 121816 before you go. On the day, ask any steward.'),
]
ACCESS_SMALL_TITLE, ACCESS_SMALL = "What isn't confirmed yet", "I couldn't find anything official on a viewing area, a Changing Places toilet, hearing loops, British Sign Language or a quiet area. I would contact the show before you book if you need any of these."
ACCESS_LINKS = [("The show's contact page", CONTACT)]
IMPORTANT_URL, IMPORTANT_LINK = CONTACT, "The show's contact page"
IMPORTANT_NOTE = "The organiser's 2027 information page isn't up yet, so where it isn't on the booking page this is from 2026, with my own tips added. Please check with them before you set off."
IMPORTANT = [
    ('Your ticket', 'ticket', '#D74949', "Book ahead on the official booking page. Screenshot your ticket before you leave home, as signal can be poor on a busy airfield."),
    ('Arriving', 'clock', '#32B4AF', "The show is listed as 10:00 to 17:00. I would arrive about an hour before the gates open, as the lanes get busy."),
    ('Finding it', 'pin', '#1F4FA0', "Use SG19 3BP to get close, then follow the show signs and the marshals and not your satnav."),
    ('What to bring', 'list', '#00A6E2', "A folding chair or blanket, water, sun cream, a hat and a waterproof. A picnic is a good way to save money."),
    ('What to leave at home', 'info', '#D74949', "Drones aren't allowed. I would leave gazebos at home too, unless the organisers tell you they're fine."),
    ('Dogs', 'paw', '#F2B233', "They were welcome on a lead in 2026. Bring water for them, as there's very little shade."),
    ('Leaving and coming back', 'swap', '#6950A1', 'You could go in and out in 2026, as long as you kept your wristband on.'),
    ('Stay inside the showground', 'eye', '#D74949', "The fields around the airfield aren't safe during the flying. If people stand in them the display can be stopped."),
    ('If something goes wrong', 'question', '#6950A1', 'Find the nearest steward, and call 999 in an emergency. Agree a meeting point by the car show when you arrive.'),
]
WEATHER_TITLE = 'What the weather does to the flying'
WEATHER = [
    ('Low cloud', 'eye', '#6950A1', "Aerobatic teams need height, so they may fly a flatter display or wait for a gap."),
    ('Wind', 'wind', '#D74949', "The oldest and lightest aircraft are the first to stay on the ground. Parachute drops can be called off too."),
    ('Rain', 'rain', '#00A6E2', "There isn't much shelter and the grass gets soft, so bring a waterproof and sensible shoes."),
    ('Sun', 'sun', '#F2B233', "There's very little shade. Sun cream, a hat and water matter as much as a coat."),
]
WEATHER_NOTE = "In 2026 the show said displays could be changed for safety, but that it would carry on in the rain. I would look at its Facebook page on the morning."
RAINY = 'https://www.ukairshowguide.co.uk/airshow-rainy-day-plan'
PACK = [
    ('For the crowd line', 'chair', '#32B4AF', [('Folding chairs or a blanket', "There's no seating on the grass"), ('Binoculars', 'Good for the aerobatics'), ('Ear defenders', 'For children and louder displays'), ('Tickets on your phone', 'Screenshot them before you leave')]),
    ('Sun, wind and rain', 'sun', '#F2B233', [('Sun cream and a hat', 'There is very little shade'), ('A waterproof', 'A shower can come from nowhere'), ('A warm layer', 'More so if you stay for the evening'), ('Sensible shoes', 'The grass is bumpy, and soft after rain')]),
    ('Food, drink and money', 'cup', '#6950A1', [('Plenty of water', 'No refill points are listed'), ('A picnic', 'The food queues peak at lunchtime'), ('Some cash', 'For stalls and charity collections'), ('A power bank', 'For tickets, photos and finding the car')]),
]
PACK_NOTE = ('What to leave at home', "Drones aren't allowed. Nothing I could find says if gazebos, windbreaks or barbecues are, so I would ask the organisers before you pack one.")
HOME_TITLE = 'Making it easier'
HOME = [
    ('Stay for a while', 'clock', '#32B4AF', "The first half hour after the flying is the slowest. I would walk the car lines again, get something to eat and let the rush clear."),
    ('Or go a little early', 'swap', '#D74949', 'If you have a long drive, leaving just before the last display gets you out ahead of the queue.'),
    ('By train', 'pin', '#1F4FA0', "St Neots and Sandy are both a taxi ride away. Book your return taxi before the day, as there aren't many out here."),
    ('Find your car', 'camera', '#6950A1', 'The car park is a big grass field. Drop a pin on your phone when you park and take a photo of what is near you.'),
]
HOME_LINK = 'https://www.ukairshowguide.co.uk/getting-home-from-an-airshow'

STAY_TIPS = [
    ('Book early', 'calendar', '#D74949', "It's the August bank holiday weekend, so rooms go quickly and cost more. I would book as soon as you have your tickets."),
    ('St Neots or Cambourne', 'pin', '#1F4FA0', 'These are the closest places with a choice of hotels, and both are an easy drive on show morning.'),
    ('Stay in Cambridge', 'star', '#6950A1', "It's a bit further, but there's lots to do in the evening and for the rest of the weekend."),
    ('Camping', 'tent', '#32B4AF', "The campsites are a drive away. Check they take your tent, caravan or motorhome, and that they take children."),
    ('Going to the party?', 'moon', '#F2B233', "Stay on the Sunday night too, and sort out your lift or taxi before the day."),
    ('Check the distance', 'info', '#00A6E2', 'The miles here are a straight line, so expect the drive to be a little further.'),
]

# ---------- his own photos in a grid ----------
GALLERY = {
    'car-show': ('My photos from the car show', ['cobra', 'engine', 'coupe', 'cortina_back', 'volvo', 'cars_line']),
}

# ---------- where to stay on a map (stay-map/). Run python3 stay-map/make_map.py gransden after changing a town
STAY_MID = 'The airfield'
STAY_LINE = 'Every place I could pin down, with the airfield in the middle. Tap a town to see where you can stay there, or start with what matters most to you.'
STAY_BASES = [   # town, what it is good for, and the places there
    ('Gamlingay', "Cottages and rooms in the villages next to the airfield. There aren't many, so search early.", ['Holiday lets around Gamlingay']),
    ('Cambourne', 'The closest hotel on my map.', ['Holiday Inn Express Cambridge West, Cambourne']),
    ('St Neots', 'The nearest town, with hotels, a riverside campsite and a station.', ['St Neots Camping and Caravanning Club Site', 'Premier Inn St Neots (Colmworth Park)', 'Hotels in St Neots', 'Premier Inn St Neots (A1/Wyboston)']),
    ('Shepreth', 'A campsite near Royston, to the south east.', ['Shepreth Mill']),
    ('Fenstanton', 'A caravan park near St Ives, to the north.', ['Crystal Lakes Caravan Park']),
    ('Little Staughton', 'A campsite to the north west.', ['Top End Farm']),
    ('Cambridge', 'The most hotels, and a Club campsite just south of the city.', ['Cambridge Camping and Caravanning Club Site', 'Hotels in Cambridge']),
    ('Bedford', "A hotel and a touring park, if you're coming from the west.", ['Holiday Inn Express Bedford', 'Box End Park']),
]
STAY_PICKS = [('I want to be closest', 'Gamlingay'), ('I want a hotel nearby', 'Cambourne'), ("I'm coming by train", 'St Neots'), ("I'm bringing a tent", 'Shepreth'), ("I'm coming from the west", 'Bedford'), ("I'd like a city break", 'Cambridge')]
STAY_OFF = "Travelodge Cambridge Lolworth is only in the list below, as I couldn't confirm exactly where it is."
JUMPS = dict(JUMPS, **{'where-to-stay': [('Pick a base', '#stayMap')] + [j for j in JUMPS['where-to-stay'] if j[1] != '#stayMap']})
# ---------- end of the map

LIGHT_DAY = (8, 29)      # the day the sun times are for

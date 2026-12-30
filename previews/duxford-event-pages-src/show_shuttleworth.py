"""Everything about the Shuttleworth air shows at Old Warden, a season of seven shows on a grass airfield. show.py has the notes on
what each block does.

Build with: python3 build.py shuttleworth

Facts are from shuttleworth.org and Jack's live page. Only Jack's own photos are used here. The credited gallery on the line-up is from
his live page."""
from show import PHOTOS as _D, SUN_URL, HUB_URL

SHOW = 'Shuttleworth Air Shows'
PATH = 'shuttleworthairshows'
PLACE = 'Old Warden'
SOURCE = 'previews/duxford-event-pages-src/live-shuttleworth.html'
OUTPUT = 'previews/shuttleworth-event-pages.html'
SITE_HEADER = True
KEEP_REMOVED = False
OFFICIAL = 'https://www.shuttleworth.org'
FAQ = OFFICIAL + '/visit/help-faqs/air-shows-events'

_IMG = 'https://jskedge1.github.io/airshow-pages/camping-layout/img/'
_OWN = 'duxford-event-pages-src/photos-shuttleworth/'
_CF = 'duxford-event-pages-src/photos-cosford/'
PHOTOS = {k: v for k, v in _D.items() if k.startswith('ai_') or k in ('light_kit', 'heavy_kit', 'f16_pan', 'spitfire_pan', 'harvard_navy', 'catalina_takeoff', 'chipmunk_low', 'g-spinner', 'g-cockpit', 'g-harvard', 'g-spitfire', 'g-prop')}
PHOTOS.update({k: (_IMG + f, alt, '50% 50%', '50% 50%') for k, f, alt in [
    ('beech_rain', 'p-2c0f313d23b523.webp', 'A silver Beech 18 taxiing in the rain at Old Warden, propellers turning'),
    ('hangars', 'p-7579909bd08955.webp', 'Visitors walking past the hangars at Old Warden'),
    ('cars_grass', 'p-4dbb825ad74390.webp', 'Cars parked on the grass at Old Warden'),
    ('fence_rain', 'p-ef2b0e91e4c609.webp', 'Visitors under umbrellas along the wooden crowd fence'),
    ('invader', 'p-826546563a09c1.webp', 'A silver Invader in US Air Force markings banking overhead'),
    ('harvard_grass', 'p-4ded24ef1851a5.webp', 'A silver Harvard on the grass'),
    ('food_stalls', 'p-8332d6e2904486.webp', 'A row of food stalls under black gazebos, with visitors queuing on the grass'),
    ('bus_bar', 'p-aa775f3695784a.webp', 'A bar built into a green and cream double decker bus'),
    ('grass_line', 'p-e46376fa96c3e2.webp', 'Vintage aircraft parked in a line on the grass'),
    ('old_bus', 'p-d42fb445708b86.webp', 'A white and gold vintage charabanc'),
    ('dakota', 'p-98e89b7ba91a9a.webp', 'A Dakota flying past with its two propellers turning'),
    ('spit_bank', 'p-ead53e6b3012ce.webp', 'A Spitfire banking overhead'),
    ('biplanes', 'p-f7424cb50e28fb.webp', 'Vintage biplanes on the grass'),
    ('chipmunk', 'p-084dfe895e5f2a.webp', 'A red and white Chipmunk trainer parked on the grass'),
    ('anson', 'p-ddd1d54c11e379.webp', 'An Anson trailing white smoke'),
]})
PHOTOS.update({k: (_OWN + k + '.webp', alt, '50% 50%', '50% 50%') for k, alt in [
    ('beech_front', 'A silver twin engined Beech 18 seen head on'),
    ('harvard_fly', 'A Harvard flying towards the camera with its yellow wings spread'),
    ('invader_turn', 'An Invader banking to show its two engines'),
    ('gransden_spit', 'A Spitfire flying past with its propeller turning'),
    ('gransden_corsair', 'A polished silver Spartan Executive banking to show the top of its wings'),
]})
PHOTOS.update({k: (_CF + f + '.webp', alt, '50% 50%', '50% 50%') for k, f, alt in [
    ('swordfish', '26-07', 'A Swordfish biplane flying low past the trees'), ('p47', '26-12', 'A P-47 Thunderbolt flying past with its propeller blurred'),
    ('hurricane', '24-12', 'A Hurricane banking to show its roundels'), ('spit_stripes', '26-02', 'A Spitfire in invasion stripes showing the top of its wings'),
    ('pitts', '24-14', 'A red, white and blue Pitts biplane trailing white smoke'), ('bbmf', '25-01', 'A Lancaster, a Spitfire and a Hurricane flying in formation'),
    ('g-swordfish', 'g-swordfish', 'A Swordfish biplane on the grass')]})

VIEWS = [
    dict(id='overview', nav='Overview', title='Shuttleworth Air Shows', panels=['overview'], photo='beech_front', intro='hero',
         tile=('Overview', ''), next=[], callout=('Seven shows in 2027, from May to September', 'Pick your show', '#tickets', 'pick')),
    dict(id='tickets', nav='Tickets', title='Tickets and dates', panels=['days'], photo='swordfish',
         intro="=Seven shows, each with its own theme, and under 18s go free at all but one of them.|Most have a second display in the evening, which is my favourite part of the day.",
         tile=('Tickets and dates', 'All seven shows, what a ticket covers, and help to pick one.'),
         callout=('Book with Shuttleworth', 'Official air show page', OFFICIAL + '/air-shows')),
    dict(id='getting-here', nav='Getting here', title='Getting here', panels=['travel'], photo='cars_grass', intro='=The Alder Drive entrance, the new car parks, Biggleswade station and the shuttle bus, all in one place.',
         tile=('Getting here', 'The Alder Drive entrance, the car parks and the shuttle bus.')),
    dict(id='line-up', nav='Line-up', title='Aircraft line-up', panels=['lineup'], photo='invader_turn', intro='lineup',
         tile=('Aircraft line-up', "Who's flying at each of the seven shows.")),
    dict(id='where-to-watch', nav='Where to watch', title='Where to watch', panels=['watch'], photo='fence_rain',
         intro="=The fence curves round the grass, so you get close, and you see the tops of the wings.|There are no enclosures, so the whole line is open to everyone. Think about how close you want to be to the middle, and how far from the hangars and food.",
         tile=('Where to watch', 'The best spots along the fence, compared, with a map for photographers.')),
    dict(id='photography', nav='Photography', title='Photography at Old Warden', panels=['photo'], photo='harvard_fly',
         intro="=This is one of the best shows in the country for photos of old aircraft.|They're close, they turn towards you, and the sun is behind you for the flying. Stay for the evening display if you can.",
         tile=('Photography', 'When the light comes round, settings for old propellers, and what to bring.'),
         callout=('See where the sun will be before you go', 'Use the sun dial', '#photography', 'sunDial')),
    dict(id='on-the-day', nav='On the day', title='On the day', panels=['timeline'], photo='ai_viewers',
         intro="=All the important information for show day in one place, from what to bring and access to the weather and what to do if something goes wrong.|Answer a few quick questions and I'll put together a personal plan for you to print or save.",
         callout=('Know your show already?', 'Make my day plan', '#on-the-day', 'dayplan'),
         tile=('On the day', 'Your day planner, the live weather, food, facilities and help.')),
    dict(id='where-to-stay', nav='Where to stay', title='Where to stay', panels=['stay'], photo='ai_hotel', intro='=You can camp on site at the shows, or stay near Biggleswade and the A1.|Rooms go quickly on show weekends, especially for the Festival of Flight, so I would book early.',
         tile=('Where to stay', 'Camping on site, and rooms nearby.')),
    dict(id='things-to-do', nav='Things to do', title='Things to do', panels=[], photo='hangars',
         intro="=There's a lot more here than the flying, from the hangars to the Swiss Garden.",
         tile=('Things to do', "The Collection, the Swiss Garden, Kids' Corner and more.")),
    # sub pages
    dict(id='quick-checker', parent='tickets', title='Quick checker', panels=['matchcheck'], photo='ai_family', intro='part:check',
         tile=('Quick checker', 'Six quick questions to see if this show suits your group.')),
    dict(id='compare-shows', parent='tickets', title='How it compares', panels=['compare'], photo='spit_stripes', intro='part:cmp',
         tile=('How it compares', 'Shuttleworth next to three shows people often weigh it up against.')),
    dict(id='show-scores', parent='tickets', title='How it scores', panels=['scores'], photo='hurricane', intro='part:score',
         tile=('How it scores', 'My rating out of five for each part of the day.')),
    dict(id='getting-home', parent='getting-here', title='Getting home', panels=[], photo='ai_findcar', intro='=Most of these shows go on into the evening, so plan how you are getting home before you go.',
         tile=('Getting home', 'The shuttle bus, the last trains, and finding your car in the dark.')),
    dict(id='camping', parent='where-to-stay', title='Camping at the shows', panels=[], photo='ai_camp', intro="=You can camp on site at all seven shows, so the evening display isn't a rush.|Watch the last aircraft land, then walk back to your tent.",
         tile=('Camping at the shows', 'What it costs, what is there and the rules.')),
    dict(id='flightline-tours', parent='where-to-watch', title='Flightline tours', panels=['flightline'], photo='grass_line',
         intro="=A guide takes you out onto the airfield, among the aircraft taking part.|If you're really into aviation, I think it's worth every penny.",
         tile=('Flightline tours', 'Go out on the airfield with a guide.')),
    dict(id='sun-and-light', parent='photography', title='Sun and light', panels=[], photo='gransden_spit', intro='=When the sun comes round, how late the light lasts at each show, and what to do on a grey day.',
         tile=('Sun and light', 'When the sun comes round, and sunset at each show.')),
    dict(id='camera-settings', parent='photography', title='Camera settings', panels=[], photo='p47', intro='section:phCalc',
         tile=('Camera settings', 'A starting point for the aircraft and the weather.')),
    dict(id='kit-and-checklists', parent='photography', title='Kit and checklists', panels=[], photo='ai_bigbag', intro='section:phKit',
         tile=('Kit and checklists', 'A kit planner, two lists to tick off, and a copy to print.')),
    dict(id='accessibility', parent='on-the-day', title='Accessibility and needs', panels=[], photo='ai_wheelchair', intro='=Parking, toilets, carer tickets and who to ask, for anyone who needs a bit more planning.',
         tile=('Accessibility and needs', 'Parking, toilets, carer tickets and who to ask.')),
    dict(id='weather', parent='on-the-day', title='Weather', panels=[], photo='ai_rain', intro='=The live forecast for Old Warden, and what the weather does to the flying.|The oldest aircraft here only fly on a calm day, so the wind matters more than the rain.',
         tile=('Weather', 'The live forecast, and what it does to the flying.')),
    dict(id='what-to-pack', parent='on-the-day', title='What to pack', panels=[], photo='ai_daybag', intro="=Ten things I would take for a day on a grass airfield. Tick them off as you pack.",
         tile=('What to pack', 'Ten things to take, and what to leave at home.')),
    dict(id='how-the-day-runs', parent='on-the-day', title='How the day runs', panels=['dayruns'], photo='dakota', intro='part:day',
         tile=('How the day runs', 'From the gates opening to the evening display.')),
    dict(id='food-and-facilities', parent='on-the-day', title='Food and facilities', panels=['facilities'], photo='ai_burgers', intro='facilities',
         tile=('Food and facilities', 'Food, toilets, paying and what you can bring.')),
    dict(id='help-on-the-day', parent='on-the-day', title='Help on show days', panels=['help'], photo='anson', intro='help',
         tile=('Help on show days', 'What to do if something goes wrong, and quick answers.')),
    dict(id='the-collection', parent='things-to-do', title='The Collection', panels=[], photo='g-swordfish', intro="=Six hangars, full of aircraft, cars and engines, and most of the aircraft still fly.|I would walk round in the morning, then watch some of the same aircraft in the air after lunch.",
         tile=('The Collection', 'The hangars, the Swiss Garden and what is around them.')),
    dict(id='kids-corner', parent='things-to-do', title="Kids' Corner", panels=['kids'], photo='ai_ears', hero=False, intro='',
         tile=("Kids' Corner", 'A spotting mission for children, and tips for a family day.')),
    dict(id='experience-flights', parent='things-to-do', title='Experience flights', panels=['flights'], photo='biplanes', intro='flights',
         tile=('Experience flights', 'Go up in a vintage aircraft yourself.')),
    dict(id='shuttleworths-story', parent='things-to-do', title="Shuttleworth's story", panels=['story'], photo='chipmunk', intro='story',
         tile=("Shuttleworth's story", 'The young man who loved aeroplanes, and his mother.')),
]
ORDER = ['overview', 'tickets', 'getting-here', 'where-to-stay', 'line-up', 'where-to-watch', 'photography', 'on-the-day', 'things-to-do']
PARTS = {}
REMOVED_PANELS = {'postcard': 'things-to-do', 'whatyousee': 'line-up'}

GLANCE = {
    'overview': ('At a glance', [('Dates', 'Seven shows, 9 May to 25 September 2027'), ('Tickets', 'From £35, under 18s free except the Flying Proms'), ('Parking', 'Free, through Alder Drive'), ('Shuttle bus', '£10 return from Biggleswade station')]),
    'tickets': ('Tickets at a glance', [('Season', '9 May to 25 September 2027'), ('Adults', 'From £35, depending on the show'), ('Children', 'Under 18s free, except at the Flying Proms')]),
    'where-to-watch': ('At a glance', [('First time here', 'Show centre, by the bend in the fence'), ('With young children', 'By the hangars, close to the toilets and café'), ('More room', 'The south end')]),
    'photography': ('At a glance', [('Best light', 'From about 14:00, right through the flying'), ('Where to stand', 'The bend in the fence at show centre'),
                                    ('Shutter speed for old propellers', '1/125 or slower'), ('Softest light', 'The evening displays')]),
    'on-the-day': ('At a glance', [('Gates open', '09:00, or 10:00 for the Flying Proms'), ('Flying', 'From about 14:00, or 18:30 for the Proms'), ('Entrance', 'Alder Drive only, SG18 9DT'), ('Paying', 'Bring a card')]),
}
GLANCE_BIG = {'overview': ('What to know before you plan your day', [('calendar', '#32B4AF'), ('ticket', '#D74949'), ('pin', '#6950A1'), ('swap', '#00A6E2')])}
TICKET_ROWS = []

HUBS_X2 = {'where-to-stay', 'overview', 'tickets', 'getting-here', 'line-up', 'where-to-watch', 'things-to-do', 'on-the-day'}
HUB_PHOTO = {}
HUBS = {
    'overview': ('Extras', [('quick-checker', 'list', 'Does it suit your group?'), ('the-collection', 'plane', 'Hangars and the Swiss Garden'), ('flightline-tours', 'eye', 'Go out on the airfield'),
                            ('kids-corner', 'family', 'A spotting mission'), ('weather', 'sun', 'The live forecast'), ('camping', 'tent', 'At all seven shows')]),
    'tickets': ('Still deciding?', [('quick-checker', 'list', 'Six quick questions'), ('compare-shows', 'eye', 'Next to three other shows'), ('show-scores', 'star', 'My rating out of five')]),
    'getting-here': ('More for your journey', [('getting-home', 'swap', 'The shuttle and last trains'), ('accessibility', 'chair', 'Blue Badge parking and getting about'), ('how-the-day-runs', 'clock', 'When to get there')]),
    'where-to-stay': ('Stay on site', [('camping', 'tent', 'At all seven shows'), ('what-to-pack', 'list', 'Ten things to take'), ('getting-home', 'swap', 'If you are not staying')]),
    'line-up': ('More for your day', [('the-collection', 'plane', 'See the aircraft up close'), ('camera-settings', 'dial', 'A starting point for any aircraft'), ('kids-corner', 'family', 'Aircraft to spot, with Pip')]),
    'where-to-watch': ('More for your spot', [('flightline-tours', 'plane', 'Get even closer'), ('sun-and-light', 'sun', 'When the sun comes round'), ('food-and-facilities', 'cup', 'Food, toilets and water')]),
    'photography': ('Choose what you need', [('sun-and-light', 'sun', 'When the sun comes round, and sunset'), ('camera-settings', 'dial', 'A starting point for any aircraft'),
                                             ('kit-and-checklists', 'list', 'What to pack, and tick off'), ('where-to-watch', 'pin', 'Six spots on a map', 'Where to stand', 'photoPoints'),
                                             ('flightline-tours', 'plane', 'Close ups without the fence'), (HUB_URL, 'camera', 'My guides for any airshow', 'Photography Hub', None)]),
    'on-the-day': ('Get ready for the day', [('accessibility', 'chair', 'Parking, toilets and who to ask'), ('weather', 'sun', 'The live forecast'), ('what-to-pack', 'list', 'Ten things to take'),
                                             ('how-the-day-runs', 'clock', 'Gates to evening display'), ('food-and-facilities', 'cup', 'Food, toilets and paying'), ('help-on-the-day', 'question', 'If something goes wrong')]),
    'things-to-do': ('More to do', [('the-collection', 'plane', 'The hangars and the Swiss Garden'), ('kids-corner', 'family', 'A spotting mission'), ('experience-flights', 'star', 'Go up in one yourself'),
                                    ('shuttleworths-story', 'list', 'How it all began'), ('flightline-tours', 'eye', 'Out on the airfield'), ('photography', 'camera', 'Where to stand, settings and ideas')]),
}
CREATIVE = []
REPLACEMENTS = [
    ('children aged 4 and over pay &pound;22', 'children aged 4 to 16 pay from &pound;22', 3),
    ("vintage bus rides, the Collection's hangars and the Swiss Garden.</p></div>", "vintage bus rides and the Swiss Garden. Check your show's page for the hangars.</p></div>", 1),
    ('age 4 and over', 'age 4 to 16, from', 1),
    # no captions naming what is in a photo
    ('<figcaption>The food village on show day.</figcaption>', '', 1),
    ('<figcaption>The Route 47 Events bar, built into a green and cream double decker bus.</figcaption>', '', 1),
    ('children 4+ £22', 'children 4 to 16 from £22', 1),
    ('children aged 4 and over pay £22', 'children aged 4 to 16 pay from £22', 1),
    ('vintage bus rides and the Swiss Garden are all included.</p></div', 'vintage bus rides and the Swiss Garden are part of the day at most of the shows.</p></div', 1),
    # a script on the live page strips prices out of these boxes, which left this one empty
    ('<dt>Shuttle bus</dt><dd>£10 return, pre-book</dd>', '<dt>Shuttle bus</dt><dd>Book with your tickets</dd>', 1),
    # sunset is when the top edge of the sun goes, not its middle, so these match the times on the light table
    ("if(p.alt<=0){ if(set", "if(p.alt<=-0.833){ if(set", 1),
    ("if(sunAt(s.iso,q).alt<=0) set=q;", "if(sunAt(s.iso,q).alt<=-0.833) set=q;", 1),
    ("When I last checked, nobody had listed ", "Nobody has listed ", 1),
]
GETTING_HERE = {
    'questions': 'Travel questions',
    'tiles': [
        {'topic': 'rail-shuttle', 'title': 'Arriving by train', 'line': 'Biggleswade station, then the shuttle bus', 'col': '#D74949', 'pos': '100% 62%', 'zoom': 1.6,
         'src': _IMG + 'p-f5256e3cc98791.webp', 'alt': 'A regional train passing a dry stone wall in green countryside'},
        {'topic': 'park-main', 'title': 'Driving and parking', 'line': 'Alder Drive off the B658, with free parking', 'col': '#F2B233', 'pos': '50% 62%',
         'src': _IMG + 'd691ba3adb99f4f4.webp', 'alt': 'Rows of cars waiting to leave a grass car park'},
    ],
}
PHOTO_CHOOSE = 'Tap a box and it opens here on the page. Tap it again to close it.'
JUMPS = {
    'tickets': [('What it covers', '#ticket-info'), ('The 2027 calendar', '#calendar'), ('Pick your show', '#pick'), ('Still deciding?', 'Still deciding?')],
    'getting-here': [('Key places', 'Key places'), ('Arriving', 'How arrival works'), ('Parking', 'Parking at Old Warden'), ('Plan your route', 'How to get to')],
    'where-to-watch': [('Compare the spots', 'Where to watch, on the map'), ('Photo points in 3D', '#photoPoints'), ('More for your spot', 'More for your spot')],
    'on-the-day': [('Get ready', 'Get ready for the day'), ('Important information', '#important'), ('Day planner', '#dayplan')],
    'where-to-stay': [('Stay on site', 'Stay on site'), ('Before you book', '#staytips')],
    'sun-and-light': [('Sun direction in 3D', 'Sun direction'), ('Sun at each show', 'The sun at each show'), ('Sunset', '#light'), ('Haze and glare', '#haze')],
    'food-and-facilities': [('What you can bring', '#gtk'), ('Food and drink', 'Food & drink'), ('What to expect', 'What to expect'), ('Toilets', 'Toilets')],
    'photography': [('Sun dial', '#sunDial'), ('Old Warden in 3D', '#show3d'), ('Choose what you need', '#phChoose'), ('Get creative', '#creative')],
    'things-to-do': [('The Collection', '#museum'), ("What's there", '#inside'), ('More to do', 'More to do'), ('A longer stay', '#weekend')],
    'kids-corner': [('Planes to spot', 'Planes you might'), ('More to find', 'More things'), ('Quiz', 'Pip’s plane quiz'), ('Games', 'Games to play'), ('For grown-ups', 'For grown-ups')],
}
FEATURE = {'photo': 'harvard_grass', 'title': 'Stay for the evening display',
           'words': ['Most of the shows have a second display as the sun goes down, and it is my favourite part of the day.',
                     "The light turns warm, the wind usually drops, and that's when the oldest and most delicate aircraft have the best chance of flying. The Season Premiere is the one show without it."],
           'button': 'See which shows have one', 'page': 'tickets', 'to': 'calendar'}
ROLL = ['invader', 'spit_bank', 'pitts', 'harvard_navy', 'g-cockpit', 'gransden_corsair', 'bbmf']
FAQS = ['What time should I get there?', 'Which entrance do I use?', 'Can I bring my dog?', 'Can I bring a tent or gazebo?', 'Do they take cash?', 'Do children go free?']

CAL_TITLE = 'The 2027 calendar'
CAL = {'page': 'tickets', 'to': 'calendar', 'pick': True}
TRAIN = ['Trains to Biggleswade, with live times', 'Any changes on the way', 'The shuttle bus you are likely to catch']
FACTS = [['#32B4AF', 'pin'], ['#32B4AF', 'pin'], ['#1F4FA0', 'P', '#fff'], ['#D74949', 'swap', '#fff'], ['#2BA84A', 'arrow']]
STAY_KINDS = [('On site', 'estate', '#F2B233', 'At Shuttleworth'), ('Campsites', 'camp', '#32B4AF', 'Campsite'), ('Inns and local hotels', 'b&b', '#6950A1', 'Inn or local hotel'), ('Hotel chains', '.', '#D74949', 'Hotel chain')]
SUN_END = '<section class="ph-sec" id="phShows"'
IDEAS = 5

TICKET_TITLE = 'What a ticket covers'
TICKETS = [
    ('Prices', 'ticket', '#D74949', 'From £35 at the Season Premiere and £36 at most of the others. The ticket shop has the Festival of Flight at £49 a day or £88 for both, and the Flying Proms from £62.50.'),
    ('Under 18s', 'family', '#32B4AF', "Free at every show apart from the Flying Proms, where children aged 4 to 16 are from £22."),
    ("What's included", 'star', '#6950A1', 'The flying, and at most shows the fun fair, Discovery Zones and the Swiss Garden. The list changes, so look at the page for your show.'),
    ('Parking', 'pin', '#1F4FA0', "Free at every show, and there's nothing to book."),
    ('Carers', 'question', '#00A6E2', 'Free with the paid ticket of the person they look after. Email enquiries@shuttleworth.org to book it, and bring your paperwork on the day.'),
    ('Bad weather', 'wind', '#F2B233', "Tickets aren't refunded, even if a show is called off, unless you bought ticket protection for £7.50 a ticket when you booked."),
]
PICK_NOTE = "If you're not sure, I would start with the Summer Air Show or the Festival of Flight. Both give you plenty of flying in the afternoon and again in the evening."

SUN_MAP = 'shuttleworth'
SUN_LINK = SUN_URL + '#shows'
SPOTS_TITLE, SPOTS_LINE = 'Photo points along the fence', 'Tap a number to see what you get from that spot, and the dial moves there to show you the light.'
SPOTS_FAR = 'The paddocks can change from show to show, so please follow the stewards and the signs on the day.'
SPOTS = [
    ('1', 'Show centre, at the bend', 'The tops of the wings as aircraft curve round the fence. You can see both display lines from here.', 'Be here when the gates open, as it fills first. The sun is behind you from about 14:00.'),
    ('2', 'By the hangars', "You're up on the slope, looking over the heads of the crowd, with the café and toilets behind you.", "Good if you arrive later or have little ones. It's further back, so bring a longer lens."),
    ('3', 'Middle of the fence', 'Aircraft side on as they run along the grass and lift off.', 'I would try here on the busiest days, when show centre is already full.'),
    ('4', 'South end', 'The quietest part, with room for a picnic and lovely low light in the evening.', "You can't see the second display line as well from here, and vehicles use the track by the fence."),
    ('5', 'Fence corner by the control tower', 'Aircraft taxiing out to the runway. They come into view from behind the tower.', 'Listen for engines on your left, then shoot as they turn towards the runway.'),
    ('6', 'North fence, by the parked aircraft', 'Crews at work, propellers turning and aircraft pulling out of the line.', 'Use this one between displays, and before the flying starts.'),
]
LIGHT_LEAD, HAZE_TITLE = 'When to shoot', 'Wind, grey skies and dusk'
LIGHT_TITLE = 'How late the light lasts'
LIGHT_ROWS = ('Second display', 'Sunset', 'What you get')
LIGHT_NOTE = 'The display times are approximate and can change. The sunset times are for Old Warden on each show day, to the nearest five minutes.'
LIGHT = [('Military, 29 May', '#32B4AF', 'About 19:30 to 20:30', '21:10', 'Low, warm sun'), ('Festival of Flight, 26 and 27 June', '#D74949', 'About 20:00 to 21:00', '21:25', 'Golden light'),
         ('Summer, 24 July', '#6950A1', 'About 19:30 to 20:30', '21:05', 'Golden light'), ('Wings and Wheels, 14 August', '#00A6E2', 'About 19:00 to 20:00', '20:30', 'Golden light'),
         ('Flying Proms, 28 August', '#F2B233', 'About 18:30 to 20:00', '20:00', 'Right up to sunset'), ('Season Finale, 25 September', '#1F4FA0', 'About 19:00 to 19:30', '18:55', 'Dusk, then fireworks')]
HAZE = [
    ('Too windy?', 'wind', '#D74949', "The oldest aircraft won't fly in much wind. It often drops in the evening, so that's when to look out for them."),
    ('Grey sky', 'eye', '#6950A1', "It suits dark green trees and old paintwork. Keep the sky out of the frame and shoot aircraft on the ground, or low against the trees."),
    ('After sunset', 'moon', '#F2B233', "Let the ISO go up and slow the shutter down. Silhouettes, landing lights and fireworks are what you're after, not detail."),
]

D3_TITLE, D3_HEAD, D3_ALT = 'Old Warden in 3D', 'Stand at the fence', 'The airfield at Old Warden in the 3D view, with the hangars, the crowd and the fun fair'
D3_LINE = "Pick your spot, the time and the weather, then watch a pass and see what you'd get through your lens."
D3_WHAT = "A 3D view of the airfield on show day, with the hangars, the curve of the fence and the grass runway in place. You choose where to stand and when, and it shows you what you'd see from there."
D3_WHO = "Photographers planning a shot, families working out where to sit, and anyone who has never been to an air show and wants to see what it's like first."
D3_FEATURES = [
    ('pin', 'Different places to stand', 'Show centre, by the hangars, and along the fence'),
    ('sun', 'The sun at all seven shows', 'Into the sun, side light or behind you, at any time of day'),
    ('camera', 'Try different lenses', 'See how much of the frame the aircraft fills'),
    ('plane', 'Watch a pass', 'See aircraft follow the curve of the crowd line'),
    ('wind', 'Change the weather', 'Bring the cloud down and see what it does to the view'),
    ('eye', 'The real airfield', 'The hangars, roads and fields are laid out from the map'),
]
D3_NOTE = "It's a planning guide, not an official plan. The aircraft are examples, not the 2027 line-up. The button opens my list of shows, so pick Shuttleworth from there."

CREATE_NOTE = 'Pick your show and the first three change to suit it. After that it is where to stand for each kind of shot, the aircraft on the ground, and what to carry. The settings are starting points, so get a safe, sharp photo first and then have a play.'
CREATE_LABEL = 'Choose your show'
CREATE_CARDS = [('The shot to go for', 'bbmf'), ('Where to stand', 'ai_viewers'), ('Settings to start with', 'spit_stripes')]
CREATE_SHOWS = [
    ('premiere', 'Season Premiere', [
        "There's just the one display, so pick three shots before you go. A clean side on pass, a topside round the bend, and a take off from the grass.",
        "Show centre for the whole display. The sun is behind you from about 14:05, so there's no need to move.",
        "1/320 for your first safe pass, then 1/250 and 1/160 for more propeller blur."]),
    ('military', 'Military', [
        "Look for aircraft and vehicles together. The Military Camp gives you a proper period background, so take a wider lens over in the morning.",
        "Show centre in the afternoon, then the south end from about 19:30, when the low sun lights the side of everything.",
        "1/320 in the afternoon. In the evening start at 1/250 and let the ISO go up a little."]),
    ('fof', 'Festival of Flight', [
        "Two days means you can take risks. Get your safe shots on the Saturday, then try really slow shutter speeds on the Sunday.",
        "It's the busiest show, so try the middle of the fence if show centre has gone. The view is straight across the runway.",
        "The sun doesn't set until about 21:25, so you can stay at 1/250 for most of the evening display."]),
    ('summer', 'Summer', [
        "It has an American theme for 2027. If anything flies in polished metal, wait for it, as it picks up the colour of the sky and the grass.",
        "Show centre, then the south end for the second display from about 19:30.",
        "Bare metal gets very bright, so take the exposure down by about a third of a stop and check your histogram."]),
    ('ww', 'Wings and Wheels', [
        "Cars and aircraft in one frame. Get down low beside a classic car with an aircraft on the grass behind it.",
        "The car displays first, before the crowds build. For the flying, show centre and then the south end.",
        "f/8 for the cars and aircraft together, so both are sharp. 1/320 for the flying."]),
    ('proms', 'Flying Proms', [
        "This one is about mood. Go for smoke, silhouettes and the crowd with the orchestra, with an aircraft small in the sky.",
        "Stay near the middle, so you have the stage and the sky to work with. The flying runs up to sunset, at about 20:00.",
        "Start at 1/320 and slow down as the light goes. Below 1/100, take plenty, as a lot will be soft."]),
    ('finale', 'Season Finale', [
        "The second display is after sunset, so look for shapes, lights and sparks. Then there are fireworks to finish.",
        "Get your aircraft shots in the afternoon at show centre. For the fireworks, step back and get the crowd in the frame.",
        "For fireworks, try 2 to 4 seconds at f/8 and ISO 100, with the camera held still on something solid."]),
]
CREATE_GROUPS = [
    ('Where to stand for each shot', [
        ('Top of the wings', 'hurricane', 2, '1/320 to 1/500 for propellers, in short bursts of three to five.'),
        ('Side on pass', 'harvard_navy', "The middle of the fence, where aircraft run along the grass in front of you. Start following early, press the shutter as it comes level and keep moving after you stop.", '1/320, then 1/250 and 1/160.'),
        ('Old propellers', 'dakota', 0, 'Shutter priority, with stabilisation in panning mode. In bright sun you may need an ND filter.'),
        ('Take offs and landings', 'catalina_takeoff', 1, '1/320 to begin with. A 70 to 200mm is often enough here.'),
        ('Evening light', 'spit_bank', 3, '1/250 at f/5.6, and let the ISO go up as the sun drops.'),
        ('Smoke', 'pitts', "Leave more room than you think, in front of the aircraft and behind it. The trees beyond the runway make white smoke stand out.", '1/500 at f/8.'),
    ]),
    ('On the grass and in the hangars', [
        ('Before the crowds', 'biplanes', 4, 'Aperture priority, f/8, with a 24 to 70mm or your phone.'),
        ('Get down low', 'chipmunk_low', 'Kneel down and the aircraft looks bigger, with sky behind it in place of fences and people. Move a step left or right until the background is clean.', 'f/8, and focus on the nose or the nearest propeller blade.'),
        ('Go in close', 'g-spinner', 'Wood, brass, fabric and rivets. Take one wide photo, then three close ones of the same aircraft, and they make a lovely set.', 'f/4 to f/5.6 to soften what is behind.'),
        ('Head on', 'beech_front', 'Line yourself up exactly with the nose and wait for the propellers to start. Two engines give you a lovely even photo.', '1/125 or slower once the propellers are turning.'),
        ('In the cockpit', 'g-cockpit', "Pilots strapping in, goggles on, a wave before they go. Ask first if you're taking a photo of someone up close.", 'f/5.6 at 1/250, focused on the eyes.'),
        ('A bit of period', 'old_bus', "Vintage buses, uniforms and old cars make a great background. Keep modern cars and barriers out of the frame.", 'f/8, with your phone or a standard zoom.'),
    ]),
    ('Light or heavy setup', [
        ('Travelling light', 'light_kit', "One camera, a 100 to 400mm and a small standard zoom or your phone. The aircraft are close, so you don't need the biggest lens, and it suits the train and shuttle.", 'Two spare batteries, two cards, a cloth and a rain cover, all in one backpack.'),
        ('Heavy setup', 'heavy_kit', "Two cameras, with a 500mm on one and a 70 to 200mm on the other. The short one will get more use here than at a jet show.", 'A monopod, a double harness and a groundsheet for the bag.'),
        ('Whatever you bring', 'ai_night', "A folding chair, water, sun cream, ear defenders, and a jumper for the evening. Ladders aren't allowed.", 'Back up your old photos, format your cards and charge everything the night before.'),
    ]),
]

THINGS_LEAD = ('The Collection', "The Shuttleworth Collection lives here all year, with hangars full of aircraft that still fly, from Edwardian pioneers to Second World War fighters. Many of them take part in the display later in the day.",
               "The crews are often working on the aircraft between flights, and in my experience they're usually happy to chat. Children love asking them questions.")
INSIDE_TITLE, MUSEUM_NOTE_TITLE, WEEKEND_TITLE = "What's there", 'Before you plan around it', 'Make a weekend of it'
MUSEUM = [
    ('The hangars', 'plane', '#32B4AF', "Aircraft, cars and engines, all close together. Do this in the morning, before everyone heads for the fence."),
    ('The Swiss Garden', 'sun', '#6950A1', "Calm and shady, with bridges and little buildings to find, and peacocks. It's part of the ticket at most shows, but dogs can't go in."),
    ('Fun fair and Discovery Zones', 'family', '#D74949', 'Listed for every show apart from the Flying Proms, and good for the hours before the flying starts.'),
]
MUSEUM_NOTE = "Shuttleworth only says in writing that the hangars are included for the Flying Proms, so please check the page for your show before you plan your day around them."
NEARBY_NOTE = "If you're staying over, these are all worth a look. Please check the opening days before you go."
NEARBY = [
    ('RSPB The Lodge, Sandy', 'paw', 'Free to walk round, parking £7.50 if you are not a member', 'https://www.rspb.org.uk/days-out/reserves/the-lodge'),
    ('Wrest Park, Silsoe', 'sun', 'A grand house and gardens, run by English Heritage', 'https://www.english-heritage.org.uk/visit/places/wrest-park/'),
    ('Bletchley Park', 'clock', 'Home of the wartime codebreakers, adults £28.75', 'https://www.bletchleypark.org.uk/'),
    ('IWM Duxford', 'plane', 'More historic aircraft, and air shows of its own', 'https://www.iwm.org.uk/visits/iwm-duxford'),
]
PAGES = {
    'camping': [
        ('camp', 'What you need to know', '', [
            ('The price', 'ticket', '#D74949', "£27.50 a pitch for each night, from one to five nights, Wednesday to Sunday. It doesn't include your show ticket."),
            ('Booking', 'calendar', '#6950A1', "Add it when you buy your show tickets. Pitches are first come, first served, so you can't choose one ahead. You can email camping@shuttleworth.org with questions."),
            ('Arriving', 'clock', '#32B4AF', 'Between 10:00 and 20:00. Pitches are 10 by 10 metres.'),
            ('Showers and power', 'info', '#00A6E2', "There are showers at every air show, but no power points, so bring a charged power bank."),
            ('Dogs', 'paw', '#F2B233', "Up to two, on leads. They still can't come to the Flying Proms."),
            ('Fires and gazebos', 'tent', '#1F4FA0', 'No open fires and no gazebos. There are separate rules for barbecues, so check the camping page before you bring one.'),
        ]),
    ],
    'the-collection': [
        ('see', "What you'll see", '', [
            ('Aircraft that still fly', 'plane', '#32B4AF', "This isn't a museum of silent aircraft. Some of what you see in the hangars takes part in the display later in the day."),
            ('From the very beginning', 'clock', '#D74949', "The Collection goes back to the first years of flying. On a calm evening you may see one of the Edwardian aircraft in the air."),
            ('Cars and engines', 'dial', '#6950A1', 'Richard Shuttleworth raced cars before he flew, and there are vintage cars and motorbikes here too.'),
            ('The Swiss Garden', 'sun', '#F2B233', 'A quiet, shady garden from the 1800s, next to the airfield. A lovely break from the noise and the sun.'),
            ('Talk to the crews', 'family', '#00A6E2', "Engineers and pilots are often about, and they know these aircraft inside out. Ask them what it's like to look after one."),
            ('Vintage buses', 'swap', '#1F4FA0', 'At many shows you can hop on a free vintage bus ride.'),
        ]),
        ('when', 'Getting the best of it', '', [
            ('Go early', 'clock', '#32B4AF', "At most shows the gates open at 09:00 and the flying starts at about 14:00, so you get a whole morning. The Flying Proms opens at 10:00 and flies from about 18:30."),
            ('In a shower', 'wind', '#00A6E2', 'If the hangars are open, they are the best shelter on site. Everyone has the same idea, so get in quickly.'),
            ('With a dog', 'paw', '#6950A1', "Dogs can't go in the hangars or the Swiss Garden, so you may want to take turns."),
        ]),
    ],
}

ACCESS_NOTE = "This is from Shuttleworth's own pages. Parking is changing for 2027, so please check again before you travel."
ACCESS = [
    ('Blue Badge parking', 'pin', '#1F4FA0', "On the paddock next to the event site. There's no booking and spaces are limited, so arrive early and tell the stewards at the Alder Drive entrance."),
    ('Getting about', 'swap', '#32B4AF', "It's a grass airfield. There are ramps at the Visitor Centre and the hangars, and accessible paths in the Swiss Garden. By the hangars is a good place to watch from, close to toilets and the café."),
    ('Toilets', 'info', '#6950A1', "There are accessible toilets at the Visitor Centre, the Runway Café, by the middle hangars and in the Swiss Garden."),
    ('Carer tickets', 'ticket', '#D74949', "Free with the paid ticket of the person they look after. Email enquiries@shuttleworth.org, and bring your paperwork, as they do spot checks."),
    ('Assistance dogs', 'paw', '#F2B233', 'Welcome everywhere on site, including the places other dogs cannot go.'),
    ('Ask for help', 'phone', '#00A6E2', 'Call Shuttleworth on 01767 627927 before you go. On the day, ask any steward.'),
]
ACCESS_SMALL_TITLE, ACCESS_SMALL = "What isn't confirmed yet", "I couldn't find anything official on a viewing area, wheelchair hire, a Changing Places toilet, hearing loops, British Sign Language or a quiet area for show days. I would ask Shuttleworth before you book if you need any of these."
ACCESS_LINKS = [("Shuttleworth's accessibility page", OFFICIAL + '/visit/before-you-visit/accessibility'), ("Shuttleworth's air show questions", FAQ)]
IMPORTANT_URL, IMPORTANT_LINK = FAQ, "Shuttleworth's own questions page"
IMPORTANT_NOTE = "This is Shuttleworth's advice with my own tips added. Rules can change, so please check their page before you set off."
IMPORTANT = [
    ('Getting in', 'pin', '#D74949', "Use the Alder Drive entrance, SG18 9DT. You can't come through Old Warden village or Hill Lane on show days."),
    ('Arriving', 'clock', '#32B4AF', 'I would be there about an hour before the gates open, so around 08:00, or 09:00 for the Flying Proms.'),
    ('Display times', 'plane', '#6950A1', "Shuttleworth doesn't publish a time for each aircraft, so don't wander far once the flying starts."),
    ('What to bring', 'list', '#00A6E2', 'A folding chair or blanket, sun cream, a waterproof, and a jumper for the evening. Picnics are welcome.'),
    ('What to leave at home', 'info', '#D74949', "Gazebos, oversized umbrellas, ladders, barbecues, drones, sharp knives and glass bottles. They can take away any alcohol you bring in too."),
    ('Beach tents', 'tent', '#F2B233', "A well tethered beach tent up to 1.2 metres high is fine, and a good idea with little ones."),
    ('Paying for things', 'star', '#1F4FA0', "Bring a card. Cash is only taken where there's no other option, and change isn't guaranteed."),
    ('Dogs', 'paw', '#00A6E2', "Welcome on leads on the paddocks, but not in the hangars, the main café or the Swiss Garden. They can't come to the Flying Proms at all."),
    ('If something goes wrong', 'question', '#6950A1', 'Find the nearest steward, and call 999 in an emergency. Agree a meeting point when you arrive, such as a hangar number.'),
]
WEATHER_TITLE = 'What the weather does to the flying'
WEATHER = [
    ('Wind', 'wind', '#D74949', "This is the big one. The Edwardian aircraft need almost no wind at all, and the older biplanes don't like much. It often drops in the evening."),
    ('Rain', 'ear', '#00A6E2', 'Vintage aircraft and wet weather do not mix, so the line-up can change on the day. The hangars are the best place to wait.'),
    ('Low cloud', 'eye', '#6950A1', "Displays here are fairly low, so some can carry on. Aerobatics are the first to be cut back."),
    ('Sun', 'sun', '#F2B233', "There's very little shade along the fence. Sun cream, a hat and water matter as much as a coat."),
]
WEATHER_NOTE = "Tickets aren't refunded if the weather stops the flying, unless you bought ticket protection when you booked."
RAINY = 'https://www.ukairshowguide.co.uk/airshow-rainy-day-plan'
PACK_NOTE = ('What to leave at home', "Gazebos, oversized umbrellas, ladders, barbecues, drones, sharp knives and glass bottles aren't allowed on show days.")
HOME_TITLE = 'Making it easier'
HOME = [
    ('Check your bus', 'swap', '#D74949', 'The shuttle to Biggleswade is £5 each way and has set times. The last one leaves at 18:15 after the Season Premiere, 20:30 after Wings and Wheels and the Season Finale, 22:15 after the Proms, and 21:30 after the others.'),
    ('Check your train', 'clock', '#32B4AF', "If you're staying for the second display, look at the last train from Biggleswade before you leave home. It's about 10 minutes in a taxi or 45 to 60 minutes on foot, so have a taxi number saved."),
    ('Find your car', 'camera', '#6950A1', 'The car parks look very different in the dark. Drop a pin on your phone when you park, and bring a small torch.'),
    ('Take your time', 'cup', '#F2B233', "Everyone leaves by Alder Drive. I would pack up slowly, have a drink and let the first queue go."),
]
HOME_LINK = 'https://www.ukairshowguide.co.uk/getting-home-from-an-airshow'
STAY_TIPS = [
    ('Camping on site', 'tent', '#32B4AF', "£27.50 a pitch for each night, at all seven shows. You can watch the evening display and walk back to your tent."),
    ('Book early', 'calendar', '#D74949', 'Rooms near the A1 go quickly on show weekends, especially for the Festival of Flight.'),
    ('Evening shows', 'moon', '#F2B233', "Some shows finish at 20:30 or later. A room nearby means you don't have a long drive home in the dark."),
    ('Coming by train', 'swap', '#6950A1', 'Stay in Biggleswade and you can walk to the station for the shuttle bus.'),
    ('Coming by car', 'pin', '#1F4FA0', 'Look along the A1 at Biggleswade and Sandy, or over towards Bedford.'),
    ('Check the distance', 'info', '#00A6E2', 'Distances on booking sites are often in a straight line. Look at the route to Alder Drive before you book.'),
]

# ---------- where to stay on a map (stay-map/). Places are put on it from their postcodes, and the miles on the page are worked out again from the airfield itself
STAY_FROM = ('Shuttleworth', 52.0868, -0.3197)
STAY_AT = {
    'Turnpike Farm Caravan Site': (52.1032, -0.2425),
    'Ashridge Farm Club Campsite': (52.0421, -0.1426),
    'St Neots Camping and Caravanning Club Site': (52.22, -0.2745),
    'Old Warden Guest House': (52.0819, -0.3408),
    'Stratton House Hotel': (52.0863, -0.2563),
    'The Green Man': (52.0555, -0.3113),
    'Premier Inn Bedford (Priory Marina)': (52.1323, -0.4376),
    'Premier Inn Letchworth Garden City': (51.9801, -0.2264),
    'Premier Inn Bedford Town Centre (Riverside)': (52.1347, -0.4691),
    'Premier Inn St Neots (A1/Wyboston)': (52.2081, -0.2905),
    'Premier Inn St Neots (Colmworth Park)': (52.2087, -0.2874),
    'Premier Inn Bedford South (A421)': (52.1051, -0.5086),
    'Premier Inn Hitchin Town Centre': (51.9487, -0.2755),
    'Premier Inn Stevenage North': (51.9241, -0.2163),
    'Premier Inn Huntingdon (A1/A14)': (52.3315, -0.2521),
    'Travelodge Bedford Goldington Road': (52.143, -0.4266),
    'Travelodge Letchworth Garden City': (51.9799, -0.2077),
    'Travelodge Bedford': (52.1508, -0.4747),
    'Travelodge Bedford Marston Moretaine': (52.0642, -0.5519),
    'Travelodge Luton': (51.8927, -0.4674),
    'Travelodge Huntingdon Fenstanton': (52.2936, -0.06),
    'Travelodge Cambridge Swavesey': (52.2707, -0.0064),
    'Holiday Inn Express Bedford': (52.1066, -0.4773),
    'Holiday Inn London Luton North': (51.9124, -0.3878),
    'Holiday Inn Express Stevenage': (51.9018, -0.2035),
    'Holiday Inn Stevenage': (51.901, -0.1984),
    'Holiday Inn Express Cambridge West, Cambourne': (52.22, -0.069),
    'Holiday Inn Express London, Luton Airport': (51.8766, -0.3803),
    'Holiday Inn Milton Keynes East M1 J14': (52.0668, -0.7003),
    'Holiday Inn Express Milton Keynes': (52.0491, -0.7109),
    'Holiday Inn Cambridge': (52.2422, 0.1136),
}
STAY_BASES = [   # town, what it's good for, and the places there
    ('On the estate', "You can walk back after the evening display. Camping is £27.50 a pitch a night, and it's on offer at all seven shows.", ['Camping at Shuttleworth', 'Camping at Shuttleworth on other dates', 'Garden Suite, Shuttleworth']),
    ('Old Warden', 'The closest place to stay off the estate, in the village itself.', ['Old Warden Guest House']),
    ('Biggleswade', "The one to pick if you're coming by train. The shuttle bus goes from the station here on show days and it's £10 return.", ['Turnpike Farm Caravan Site', 'Stratton House Hotel']),
    ('Stanford', 'A village just south of the airfield, with one place on my list.', ['The Green Man']),
    ('Bedford', "The most choice on my list, and it's an easy run from the M1 on the A421.", ['Premier Inn Bedford (Priory Marina)', 'Premier Inn Bedford Town Centre (Riverside)', 'Premier Inn Bedford South (A421)', 'Travelodge Bedford Goldington Road', 'Travelodge Bedford', 'Holiday Inn Express Bedford']),
    ('St Neots', "Right by the A1, so it works well if you're coming down from the north.", ['St Neots Camping and Caravanning Club Site', 'Premier Inn St Neots (A1/Wyboston)', 'Premier Inn St Neots (Colmworth Park)']),
    ('Letchworth', "Just off the A1(M), so it's handy if you're coming up from the south.", ['Premier Inn Letchworth Garden City', 'Travelodge Letchworth Garden City']),
    ('Hitchin', "Another good one if you're coming up from the south.", ['Premier Inn Hitchin Town Centre']),
    ('Stevenage', 'On the A1(M), with a few chain hotels to choose from if places closer in are full.', ['Premier Inn Stevenage North', 'Holiday Inn Express Stevenage', 'Holiday Inn Stevenage']),
    ('Ashwell', 'A Caravan and Motorhome Club site, so you need to be a member.', ['Ashridge Farm Club Campsite']),
    ('Marston Moretaine', 'Right on the A421, between Bedford and the M1.', ['Travelodge Bedford Marston Moretaine']),
    ('Luton', 'By the M1 and the airport, for anyone coming a long way.', ['Travelodge Luton', 'Holiday Inn London Luton North', 'Holiday Inn Express London, Luton Airport']),
    ('Milton Keynes', "By the M1, so it suits you if you're coming from the west or the Midlands.", ['Holiday Inn Milton Keynes East M1 J14', 'Holiday Inn Express Milton Keynes']),
    ('Cambridge side', "North and west of the city, if you're coming from the east.", ['Holiday Inn Express Cambridge West, Cambourne', 'Travelodge Cambridge Swavesey', 'Holiday Inn Cambridge']),
    ('Huntingdon', "Where the A1 and the A14 meet, if you're coming from the north or the east.", ['Premier Inn Huntingdon (A1/A14)', 'Travelodge Huntingdon Fenstanton']),
]
STAY_PICKS = [("I don't want to drive after", 'On the estate'), ("I'm coming by train", 'Biggleswade'), ("I'm coming from the north", 'St Neots'), ("I'm coming from the south", 'Letchworth'), ("I'm coming from the west", 'Milton Keynes'), ('I want the most choice', 'Bedford')]
STAY_SHOWS = [('Season Premiere, 9 May', 'The flying finishes at about 17:30'), ('Military Air Show, 29 May', 'The evening display finishes at about 20:30'), ('Festival of Flight, 26 and 27 June', 'The evening display starts at about 20:00 and the gates close at 21:00'),
              ('Summer Air Show, 24 July', 'The evening display finishes at about 20:30'), ('Wings and Wheels, 14 August', 'The evening display finishes at about 20:00'), ('Flying Proms, 28 August', 'The flying finishes at about 20:00 and the gates close at 22:00'), ('Season Finale, 25 September', 'The evening display finishes at about 19:30, with fireworks after it')]
STAY_LINE = "Every place on my list, with the airfield in the middle. Tap a town to see where you can stay there, or start with what matters most to you."
JUMPS['where-to-stay'] = [('Pick a base', '#stayMap'), ('Find a place', '#stayFind')] + JUMPS['where-to-stay']
STAY_LABEL = {'On the estate': 'up', 'Old Warden': 'dl', 'Marston Moretaine': 'ur', 'Milton Keynes': 'dr', 'Cambridge side': 'dn', 'Stanford': 'dn', 'Hitchin': 'up', 'Luton': 'dn'}   # where a name sits when it would cover another
STAY_ROADS = [(-140, 188, 'M1'), (-228, -98, 'A421'), (140, 40, 'A1')]
STAY_SHORT = {'On the estate': 'On site', 'Marston Moretaine': 'Marston'}   # shorter names for the map

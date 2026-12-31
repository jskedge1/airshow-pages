"""Everything about the Midlands Air Festival, a weekend of balloons and flying at Ragley Hall. show.py has the notes on what each block does.

Build with: python3 build.py midlands

Facts are from midlandsairfestival.com, its 2027 ticket shop on ticketflex.io, Sky High Ballooning and Jack's live page. The 2027 dates, opening
times, prices and first three aircraft are confirmed. The flying times are not. The balloon times are the ones given to the pilots."""
from show import PHOTOS as _D, SUN_URL, HUB_URL

SHOW = 'Midlands Air Festival'
PATH = 'midlandsairfestival'
PLACE = 'Ragley Hall'
SOURCE = 'previews/duxford-event-pages-src/live-midlands.html'
OUTPUT = 'previews/midlands-event-pages.html'
SITE_HEADER = True
KEEP_REMOVED = False
TIDY_CHECKED = True
OFFICIAL = 'https://www.midlandsairfestival.com/'
FAQ = OFFICIAL + 'faq.html'
BOOK = 'https://ticketflex.io/tickets/midlands-air-festival-2027'
FLY = 'https://skyhighballooning.co.uk/product-category/midlands/'

_IMG = 'https://jskedge1.github.io/airshow-pages/camping-layout/img/'
_P = 'duxford-event-pages-src/photos-'
PHOTOS = {k: v for k, v in _D.items() if k.startswith('ai_') or k in ('light_kit', 'heavy_kit', 'f16_pan', 'spitfire_pan', 'harvard_navy', 'chipmunk_low', 'backlit')}
# the balloon pictures are cut from his own 3D view of the field, as he has no balloon photos yet. The aircraft are his photos from other shows
PHOTOS.update({k: (_P + f + '.webp', alt, '50% 50%', '50% 50%') for k, f, alt in [
    ('dawn', 'midlands/dawn3d', 'A 3D view of hot air balloons over woods and fields in soft early light'),
    ('evening', 'midlands/evening3d', 'A 3D view of striped hot air balloons over the parkland in the evening'),
    ('one', 'midlands/one3d', 'A 3D view of a red, white and blue hot air balloon above the grass'),
    ('park', 'midlands/park3d', 'A 3D view of the crowd field, the trees and the open parkland'),
    ('mustang_spit', 'eastbourne/mustang-spitfire', 'A Mustang and a Spitfire flying together'),
    ('moon', 'eastbourne/g-moon', 'Two aircraft trailing smoke beneath a full moon'),
    ('b17_front', 'eastbourne/b17-front', 'The B-17 Sally B head on with four propellers turning'),
    ('bronco', 'eastbourne/bronco', 'An OV-10 Bronco turning to show its twin tail booms'),
    ('spit_green', 'headcorn/spit_green', 'A green and grey Spitfire flying past in soft light'),
    ('spit_taxi', 'headcorn/spit_taxi', 'A two seat Spitfire on the ground with its propeller turning'),
    ('spit_land', 'headcorn/spit_land', 'A two seat Spitfire low over the grass with its wheels down'),
    ('p40_side', 'headcorn/p40_side', 'A Curtiss P-40 in desert colours taxiing past'),
    ('harvard_bank', 'headcorn/harvard_bank', 'A Harvard banking to show its orange striped wings'),
    ('harvard_fly', 'shuttleworth/harvard_fly', 'A Harvard flying towards the camera with its yellow wings spread'),
    ('beech_front', 'shuttleworth/beech_front', 'A silver twin engined Beech 18 seen head on'),
    ('crowd', 'gransden/crowd', 'Rows of people in folding chairs with two parked fighters behind them'),
    ('backs', 'gransden/i9172', 'People in deckchairs watching a display'),
    ('stalls', 'gransden/i9169', 'Trade stalls under gazebos beside a hangar'),
    ('stalls_two', 'gransden/i9170', 'Visitors walking between the trade stalls in the sun'),
    ('invader', 'gransden/invader', 'A silver Invader banking to show the underside of its wings'),
    ('smoke_line', 'gransden/i9178', 'A biplane pulling a long trail of white smoke across grey cloud'),
    ('smoke_tip', 'gransden/i9179', 'A biplane banking with white smoke behind it'),
    ('moth', 'gransden/moth-blue', 'A dark blue biplane parked on dry grass'),
    ('pitts', 'cosford/24-14', 'A red, white and blue Pitts biplane trailing white smoke'),
    ('hurricane', 'cosford/24-12', 'A Hurricane banking to show its roundels'),
    ('swordfish', 'cosford/26-07', 'A Swordfish biplane flying low past the trees'),
    ('p47', 'cosford/26-12', 'A P-47 Thunderbolt flying past with its propeller blurred'),
    ('typhoon_top', 'cosford/24-10', 'A Typhoon in invasion stripes banking to show the top of its wings'),
    ('chinook', 'cosford/23-06', 'A Chinook helicopter turning against blue sky'),
]})

VIEWS = [
    dict(id='overview', nav='Overview', title='Midlands Air Festival', panels=['overview'], photo='mustang_spit',
         intro="=Three days of hot air balloons and aircraft in the grounds of Ragley Hall, with fire and fireworks on the Friday night.|The Big Guide to UK Airshows is working with Midlands Air Festival, so I'll bring you the news, the line-up and the visitor information for 2027 as soon as it's confirmed.",
         tile=('Overview', ''), next=[], callout=('Friday 4 to Sunday 6 June 2027', 'Tickets and days', '#tickets')),
    dict(id='tickets', nav='Tickets', title='Tickets and days', panels=['days'], photo='crowd',
         intro="=Tickets are on sale for one, two or three days, and children aged 12 and under go free.|You have to book ahead, as nothing is sold on the gate. Each day is very different, so have a think about what you most want to see first.",
         tile=('Tickets and days', 'What it costs, and help to pick your day.'),
         callout=('Adults are £35.97 a day', 'Official ticket shop', BOOK)),
    dict(id='getting-here', nav='Getting here', title='Getting here', panels=['travel'], photo='ai_carpark', intro='=The A435 and A46, free parking on the grass, and the train and bus from Redditch.',
         tile=('Getting here', 'The A435 and A46, free parking and the bus from Redditch.')),
    dict(id='line-up', nav='Line-up', title='Aircraft line-up', panels=['lineup'], photo='spit_green',
         intro="=The first three displays for 2027 are confirmed, and there are plenty more to come.|You can expect warbirds, jets, helicopters, aerobatics and parachutists, with the balloons early and late in the day.",
         tile=('Aircraft line-up', 'What is confirmed for 2027 so far.')),
    dict(id='where-to-watch', nav='Where to watch', title='Where to watch', panels=['watch'], photo='backs',
         intro="=The crowd field slopes down from Ragley Hall like a natural amphitheatre, so you can see from nearly anywhere on it.|You look south over the flying field, so the sun is in front of you for the first part of the afternoon.",
         tile=('Where to watch', 'The front, the bank and the enclosure, with a map for photographers.')),
    dict(id='photography', nav='Photography', title='Photography at Ragley', panels=['photo'], photo='pitts',
         intro="=Balloons, aircraft, fire and fireworks, all in one weekend.|The balloons get the soft light at either end of the day. For the flying, the sun comes round to your right through the afternoon.",
         tile=('Photography', 'The light, settings for balloons and aircraft, and what to bring.'),
         callout=('See where the sun will be before you go', 'Use the sun dial', '#photography', 'sunDial')),
    dict(id='on-the-day', nav='On the day', title='On the day', panels=['timeline'], photo='stalls',
         intro="=All the important information for festival days in one place, from what to bring and access to the weather and what to do if something goes wrong.|Answer a few quick questions and I'll put together a personal plan for you to print or save.",
         callout=('Got your tickets already?', 'Make my day plan', '#on-the-day', 'dayplan'),
         tile=('On the day', 'Your day planner, the live weather, food, facilities and help.')),
    dict(id='where-to-stay', nav='Where to stay', title='Where to stay', panels=['stay'], photo='ai_hotel', intro='stay',
         tile=('Where to stay', 'Camping on site, Alcester, Stratford upon Avon and Redditch.')),
    dict(id='things-to-do', nav='Things to do', title='Things to do', panels=[], photo='dawn',
         intro="=The balloons are the big one, but there's plenty more to fill the time between the displays.",
         tile=('Things to do', "The balloons, flights, Kids' Corner and days out nearby.")),
    # sub pages
    dict(id='nightfire', parent='tickets', title='Friday Nightfire', panels=[], photo='moon', intro="=Aircraft with fireworks on their wings, balloons glowing to music and a big firework finale.|It's a proper evening out, and you don't need to get up at dawn for it.",
         tile=('Friday Nightfire', 'What happens on Friday 4 June, and who it suits.')),
    dict(id='quick-checker', parent='tickets', title='Quick checker', panels=['matchcheck'], photo='ai_family', intro='part:check',
         tile=('Quick checker', 'Six quick questions to see if this festival suits your group.')),
    dict(id='compare-shows', parent='tickets', title='How it compares', panels=['compare'], photo='b17_front', intro='part:cmp',
         tile=('How it compares', 'The festival next to three shows people often weigh it up against.')),
    dict(id='show-scores', parent='tickets', title='How it scores', panels=['scores'], photo='harvard_fly', intro='part:score',
         tile=('How it scores', 'My rating out of five for each part of the festival.')),
    dict(id='getting-home', parent='getting-here', title='Getting home', panels=[], photo='ai_findcar', intro="=It's a long walk across the grass and a dark one on the Friday, so it helps to plan it before you go.",
         tile=('Getting home', 'The walk back, the last bus and the last trains.')),
    dict(id='camping', parent='where-to-stay', title='Camping at Ragley', panels=[], photo='ai_camp', intro="=The festival has its own campsite in front of Ragley Hall, and it saves you a very early drive for the balloons.|You need a three day ticket for everyone who is staying.",
         tile=('Camping at Ragley', 'Pitches, prices and what is on the site.')),
    dict(id='enclosure', parent='where-to-watch', title='Slipstream Enclosure', panels=[], photo='beech_front', intro="=There's no seating on the field, so this is the one place where you get a chair and a spot in the middle of the crowd line.",
         tile=('Slipstream Enclosure', 'Seats on the crowd line and a walk round the aircraft.')),
    dict(id='sun-and-light', parent='photography', title='Sun and light', panels=[], photo='backlit', intro='=When the sun is in front of you, and when it comes round to the side.',
         tile=('Sun and light', 'When the light is best at each spot.')),
    dict(id='camera-settings', parent='photography', title='Camera settings', panels=[], photo='harvard_navy', intro='section:phCalc',
         tile=('Camera settings', 'A starting point for the aircraft and the weather.')),
    dict(id='kit-and-checklists', parent='photography', title='Kit and checklists', panels=[], photo='ai_bigbag', intro='section:phKit',
         tile=('Kit and checklists', 'A kit planner, two lists to tick off, and a copy to print.')),
    dict(id='accessibility', parent='on-the-day', title='Accessibility and needs', panels=[], photo='ai_wheelchair', intro='=Parking, toilets, carer tickets and who to ask, for anyone who needs a bit more planning.',
         tile=('Accessibility and needs', 'Parking, toilets, carer tickets and who to ask.')),
    dict(id='weather', parent='on-the-day', title='Weather', panels=[], photo='ai_rain', intro="=The live forecast for Ragley, and what the weather does to the balloons and the flying.|Balloons are far fussier than aircraft, so I would give yourself more than one chance to see them.",
         tile=('Weather', 'The live forecast, and what it does to the balloons.')),
    dict(id='what-to-pack', parent='on-the-day', title='What to pack', panels=[], photo='ai_daybag', intro="=You could see a cold dawn, a hot afternoon and a dark walk back in one weekend, so pack for all three. Tick things off as you go.",
         tile=('What to pack', 'A list to tick off, and what to leave at home.')),
    dict(id='how-the-day-runs', parent='on-the-day', title='How the day runs', panels=['dayruns'], photo='chinook', intro='=The opening times are confirmed for 2027. The flying times are not, so treat the rest as a guide.',
         tile=('How the day runs', 'From the dawn balloons to the last display.')),
    dict(id='food-and-facilities', parent='on-the-day', title='Food and facilities', panels=['facilities'], photo='ai_burgers', intro='facilities',
         tile=('Food and facilities', 'Food, toilets, paying and what you can bring.')),
    dict(id='help-on-the-day', parent='on-the-day', title='Help on festival days', panels=['help'], photo='stalls_two', intro='help',
         tile=('Help on festival days', 'What to do if something goes wrong, and quick answers.')),
    dict(id='the-balloons', parent='things-to-do', title='The balloons', panels=[], photo='evening', intro="=Up to 100 hot air balloons, with four chances to see them all go up together.|Watching them come to life on the grass is half the fun, so get there early and get close.",
         tile=('The balloons', 'The four mass ascents, the Fireglow and the special shapes.')),
    dict(id='balloon-flights', parent='things-to-do', title='Balloon flights', panels=['flights'], photo='one', intro="=You can go up with them. Passenger flights are sold for the festival weekend, flying from the Ragley estate alongside the mass ascents.",
         tile=('Balloon flights', 'What it costs to go up, and what to know first.'), callout=('Shared flights were listed at £275 a person', 'Sky High Ballooning', FLY)),
    dict(id='kids-corner', parent='things-to-do', title="Kids' Corner", panels=['kids'], photo='ai_ears', hero=False, intro='',
         tile=("Kids' Corner", 'A spotting mission for children, and tips for a family day.')),
    dict(id='ragleys-story', parent='things-to-do', title='Ragley’s story', panels=['story'], photo='park', intro='=The balloons take off from the parkland of a house that has stood here for over three hundred years.',
         tile=('Ragley’s story', 'The house, the park and how the festival began.')),
]
ORDER = ['overview', 'tickets', 'getting-here', 'where-to-stay', 'line-up', 'where-to-watch', 'photography', 'on-the-day', 'things-to-do']
PARTS = {}
REMOVED_PANELS = {'postcard': 'things-to-do', 'whatyousee': 'line-up'}

GLANCE = {
    'overview': ('At a glance', [('Dates', 'Friday 4 to Sunday 6 June 2027'), ('Tickets', '£35.97 a day, 12 and under free'), ('Parking', 'Free with your ticket'), ('Postcode', 'B49 5NJ, near Alcester')]),
    'tickets': ('Tickets at a glance', [('Show days', 'Friday 4 to Sunday 6 June 2027'), ('Adults', '£35.97 a day, booked ahead'), ('Children', '12 and under free, but book their ticket too')]),
    'line-up': ('Confirmed for 2027', [('All three days', 'Team Raven'), ('All three days too', 'P-51D Mustang Marinell'), ('Saturday and Sunday', 'Hawker Fury FB.11'), ('Special shape balloons', 'Funny Bunny, Lips, Sonic and Welly Boot')]),
    'where-to-watch': ('At a glance', [('Closest', 'The front of the crowd line'), ('Best overall view', 'Higher up the bank'), ('A seat', 'The Slipstream Enclosure, £50 a day')]),
    'photography': ('At a glance', [('Best for balloons', 'Dawn and the evening'), ('Best for aircraft', 'From about 15:00 at the front'),
                                    ('Shutter speed for propellers', '1/160 to 1/320'), ('Bring on the Friday', 'A tripod and a torch')]),
    'on-the-day': ('At a glance', [('Friday', '11:30 to 23:00'), ('Saturday and Sunday', '05:30 to 21:30'), ('Dogs', 'Not allowed, apart from assistance dogs'), ('Coming back in', 'Yes, with a hand stamp')]),
}
GLANCE_BIG = {'overview': ('What to know before you plan your day', [('calendar', '#32B4AF'), ('ticket', '#D74949'), ('pin', '#6950A1'), ('swap', '#00A6E2')])}
TICKET_ROWS = []

HUBS_X2 = {'where-to-stay', 'overview', 'tickets', 'getting-here', 'line-up', 'where-to-watch', 'things-to-do', 'on-the-day'}
HUB_PHOTO = {}
HUBS = {
    'overview': ('Extras', [('nightfire', 'moon', 'Fire and fireworks on Friday'), ('the-balloons', 'star', 'The four mass ascents'), ('camping', 'tent', 'Stay in front of the hall'),
                            ('kids-corner', 'family', 'A spotting mission'), ('weather', 'sun', 'The live forecast'), ('quick-checker', 'list', 'Does it suit your group?')]),
    'tickets': ('Still deciding?', [('nightfire', 'moon', 'What happens on Friday 4 June'), ('quick-checker', 'list', 'Six quick questions'), ('compare-shows', 'eye', 'Next to three other shows'), ('show-scores', 'star', 'My rating out of five'), ('enclosure', 'chair', 'A seat on the crowd line'), ('camping', 'tent', 'Pitches in front of the hall')]),
    'getting-here': ('More for your journey', [('getting-home', 'swap', 'The walk back and the last bus'), ('accessibility', 'chair', 'Blue Badge parking and getting about'), ('how-the-day-runs', 'clock', 'When to get there')]),
    'where-to-stay': ('Stay at the festival', [('camping', 'tent', 'Pitches in front of the hall'), ('what-to-pack', 'list', 'For a cold dawn and a dark walk'), ('the-balloons', 'star', 'Why an early start is worth it')]),
    'line-up': ('More for your day', [('the-balloons', 'star', 'The mass ascents and special shapes'), ('camera-settings', 'dial', 'A starting point for any aircraft'), ('kids-corner', 'family', 'Balloons and aircraft to spot, with Pip')]),
    'where-to-watch': ('More for your spot', [('enclosure', 'chair', 'A seat on the crowd line'), ('sun-and-light', 'sun', 'Where the sun will be'), ('food-and-facilities', 'cup', 'Food, toilets and water')]),
    'photography': ('Choose what you need', [('sun-and-light', 'sun', 'Where the sun is from each spot'), ('camera-settings', 'dial', 'A starting point for any aircraft'),
                                             ('kit-and-checklists', 'list', 'What to pack, and tick off'), ('where-to-watch', 'pin', 'Six spots on a map', 'Where to stand', 'photoMap'),
                                             ('the-balloons', 'star', 'When and where they go up'), (HUB_URL, 'camera', 'My guides for any airshow', 'Photography Hub', None)]),
    'on-the-day': ('Get ready for the day', [('accessibility', 'chair', 'Parking, toilets and who to ask'), ('weather', 'sun', 'The live forecast'), ('what-to-pack', 'list', 'A list to tick off'),
                                             ('how-the-day-runs', 'clock', 'From dawn to the last display'), ('food-and-facilities', 'cup', 'Food, toilets and paying'), ('help-on-the-day', 'question', 'If something goes wrong')]),
    'things-to-do': ('More to do', [('the-balloons', 'star', 'The four mass ascents'), ('balloon-flights', 'plane', 'Go up yourself'), ('kids-corner', 'family', 'A spotting mission'),
                                    ('ragleys-story', 'list', 'The house and the park'), ('nightfire', 'moon', 'The Friday night show'), ('photography', 'camera', 'Where to stand, settings and ideas')]),
}
CREATIVE = []
REPLACEMENTS = []
GETTING_HERE = {
    'questions': 'Travel questions',
    'tiles': [
        {'topic': 'rail', 'title': 'Arriving by train', 'line': 'Redditch, then the 247 bus', 'col': '#D74949', 'pos': '100% 62%', 'zoom': 1.6,
         'src': _IMG + 'p-f5256e3cc98791.webp', 'alt': 'A regional train passing a dry stone wall in green countryside'},
        {'topic': 'car', 'title': 'Driving and parking', 'line': 'B49 5NJ, then follow the yellow signs', 'col': '#F2B233', 'pos': '50% 62%',
         'src': _IMG + 'd691ba3adb99f4f4.webp', 'alt': 'Rows of cars waiting to leave a grass car park'},
    ],
}
PHOTO_CHOOSE = 'Tap a box and it opens here on the page. Tap it again to close it.'
JUMPS = {
    'tickets': [('What it costs', '#ticket-info'), ('Before you buy', '#buying'), ('Pick your day', '#pick'), ('Still deciding?', 'Still deciding?')],
    'getting-here': [('Key places', 'Key places'), ('Arriving', 'How arrival works'), ('Parking', 'Compare Driving Options'), ('Plan your route', 'How to get to')],
    'where-to-watch': [('Compare the spots', 'Where to watch, on the map'), ('Photo points in 3D', '#photoMap'), ('More for your spot', 'More for your spot')],
    'on-the-day': [('Get ready', 'Get ready for the day'), ('Important information', '#important'), ('Day planner', '#dayplan')],
    'where-to-stay': [('Find a place', '#stayFind'), ('Before you book', '#staytips')],
    'sun-and-light': [('Sun direction in 3D', 'Sun direction'), ('Each spot', '#light'), ('Haze and glare', '#haze')],
    'food-and-facilities': [('What you can bring', '#gtk'), ('Food and drink', 'Food & drink'), ('What to expect', 'What to expect'), ('Toilets', 'Toilets')],
    'photography': [('Sun dial', '#sunDial'), ('Ragley in 3D', '#show3d'), ('Choose what you need', '#phChoose'), ('Get creative', '#creative')],
    'things-to-do': [('On the ground', '#museum'), ("What's there", '#inside'), ('More to do', 'More to do'), ('A longer stay', '#weekend')],
    'kids-corner': [('Things to spot', 'Balloons and planes'), ('More to find', 'More things'), ('Quiz', 'Pip’s plane quiz'), ('Games', 'Games to play'), ('For grown-ups', 'For grown-ups')],
}
FEATURE = {'photo': 'smoke_line', 'title': 'Stay late on the Friday',
           'words': ['Friday is called Nightfire, and few air shows do anything like it.',
                     "You get the afternoon flying and a balloon mass ascent first. Then aircraft fly with fireworks on their wings, up to 15 balloons fire their burners to music, and it all finishes with a big firework display."],
           'button': 'See how Friday works', 'page': 'nightfire'}
ROLL = ['spit_taxi', 'invader', 'harvard_bank', 'p40_side', 'hurricane', 'swordfish', 'bronco']
FAQS = ['What time should I get there?', 'Can I buy tickets on the gate?', 'Can I bring my dog?', 'Can I bring a gazebo?', 'Is parking free?', 'Will the balloons definitely fly?']

CAL_TITLE = 'How the weekend runs'
CAL = {'page': 'tickets', 'to': 'ticket-info', 'pick': False, 'lines': {}}
DAY_STRIP = [('Friday', 'Nightfire', 'Open from 11:30 to 23:00, with fire and fireworks after dark'), ('05:30', 'Gates open', 'Saturday and Sunday, for the balloons at dawn'),
             ('Afternoon', 'The air display', 'The flying times are still to come'), ('Evening', 'Balloons again', 'Friday and Saturday, if the weather allows'), ('21:30', 'Gates close', 'Saturday and Sunday')]
TRAIN = ['Trains to Redditch, with live times', 'Any changes on the way', 'The 247 bus to the Ragley Hall entrance']
FACTS = [['#32B4AF', 'pin'], ['#00703C', 'arrow', '#fff'], ['#1F4FA0', 'P', '#fff'], ['#D74949', 'swap', '#fff'], ['#6950A1', 'arrow', '#fff'], ['#F2B233', 'info']]
STAY_KINDS = [('On site', 'on site', '#F2B233', 'At the festival'), ('Campsites', 'camp', '#32B4AF', 'Campsite'), ('Inns and local hotels', 'b&b', '#6950A1', 'Inn or local hotel'), ('Hotel chains', '.', '#D74949', 'Hotel chain')]
SUN_END = '<section class="ph-sec" id="phShows"'
SHOW_SUN = False
IDEAS = 6

TICKET_TITLE, BUYING_TITLE = 'What it costs', 'Before you buy'
TICKETS = [
    ('Adults', 'ticket', '#D74949', '£35.97 for one day, £64.97 for two or £91.97 for all three. That is for ages 16 and over.'),
    ('Teenagers and children', 'family', '#32B4AF', 'Ages 13 to 15 pay £17.97, £32.47 or £45.97. Children aged 12 and under go free, but add their ticket when you book.'),
    ('Parking', 'pin', '#1F4FA0', 'Standard and disabled parking are free. Premium is £9.97 a day, with its own gate, its own ticket lane and a space in the event field.'),
    ('Slipstream Enclosure', 'chair', '#6950A1', '£50 a day on top of your ticket, for a seat in the middle of the crowd line and a walk round the aircraft.'),
    ('Camping', 'tent', '#F2B233', 'A tent pitch is £134.97 for the weekend. It is only for people with three day tickets.'),
    ('Carers', 'question', '#00A6E2', 'Free alongside a paying adult. You need an Access Card or the free Digital Access Pass, so apply well before you book.'),
]
BUYING = [
    ('Book ahead', 'calendar', '#D74949', "Nothing is sold on the gate, so please don't travel without a ticket."),
    ('Check your order', 'list', '#6950A1', "It can't be changed once you've paid, so look at the days and the ages before you do."),
    ('If the weather is bad', 'wind', '#1F4FA0', "It's sold as an all weather event. Refunds are up to the organiser, and you won't get one for a part you didn't see."),
]
PICK_DAY = ('Pick your day', 'Friday is an evening out, and the weekend starts at dawn. Answer the questions and I will suggest the one that suits you best.')

SUN_MAP = 'midlands'
SUN_LINK = SUN_URL + '#shows'
SPOTS_TITLE, SPOTS_LINE = 'Photo points on the crowd field', 'Tap a number to see what you get from that spot, and the dial moves there to show you the light.'
SPOTS_FAR = "These follow the 2026 layout. The 2027 site map isn't out yet, so please go by the signs and the stewards on the day."
SPOTS = [
    ('1', 'Right end of the fence, by the estate road', 'The best angle for the light, as you look back along the field to the south east.', 'I would be here from about 15:15, when the sun comes round behind you.'),
    ('2', 'The middle, by the commentators', 'Light aircraft and helicopters using the grass strip, with trees behind them and not plain sky.', 'Look a little to your left along the strip. That way you get side light from about 14:05, and the sun is behind you by about 16:25.'),
    ('3', 'Left of the enclosure', 'Aircraft on their approach. They come in from the east, on your left, so you see them head on and then side on.', 'Stand to the right of the clump of trees over the fence, or it gets in the way.'),
    ('4', 'Higher up the bank', "The whole display over people's heads. Low passes can sit against the trees and hills.", "You're a bit further back here, so use a longer lens."),
    ('5', 'Fireglow, from the crowd field', 'The line of balloons firing their burners to music after dark. A little up the slope, you can fit several in one photo.', 'This one is for the Friday night only. Bring a tripod.'),
    ('6', 'Parked aircraft, left end', 'Aircraft on the ground just over the fence, close enough for a standard zoom.', 'Go early or after about 17:00, as the sun is behind them in the middle of the day.'),
]
LIGHT_LEAD, HAZE_TITLE = 'The light at Ragley', 'Haze, grey skies and glare'
LIGHT_TITLE = 'The sun at each spot'
LIGHT_NOTE = 'I worked these out for Saturday 5 June 2027, looking the way it says for each spot. The other two days are almost the same.'
LIGHT = [('Front of the crowd line', '#D74949', '11:20 to 14:55', '14:55 to 17:50', 'From about 17:50'), ('Right end, by the road', '#32B4AF', '08:45 to 13:15', '13:15 to 15:10', 'From about 15:10'),
         ('Left end, by the arena', '#6950A1', '11:55 to 15:35', '15:35 to 19:00', 'From about 19:00'), ('Higher up the bank', '#00A6E2', '10:00 to 13:55', '13:55 to 16:05', 'From about 16:05')]
HAZE = [
    ('Early afternoon', 'sun', '#F2B233', "The sun is in front of you, so aircraft go dark. Add about two thirds of a stop, or go for smoke and silhouettes and let the sky look bright."),
    ('Heat haze', 'wind', '#D74949', "Warm grass makes the air shimmer, and no lens fixes it. Wait for the closer passes, or for aircraft to climb above it."),
    ('Grey sky', 'eye', '#6950A1', "It's good news for the balloons if it means light winds. Keep the sky small in the frame and use the trees behind."),
]

D3_TITLE, D3_HEAD, D3_ALT = 'Ragley in 3D', 'Stand on the crowd field', 'The crowd field at Ragley Hall in the 3D view, with balloons in the sky over the parkland'
D3_LINE = "Pick your spot, the time and the weather, then watch a pass and see what you'd get through your lens."
D3_WHAT = "A 3D view of the festival field, with the bank, the crowd line and the parkland in place. You choose where to stand and when, and it shows you what you'd see from there."
D3_WHO = "Photographers planning a shot, families working out where to sit, and anyone who has never been to an air show and wants to see what it's like first."
D3_FEATURES = [
    ('pin', 'Four places to stand', 'The front, both ends of the line and higher up the bank'),
    ('sun', 'The sun on show day', 'Into the sun, side light or behind you, at any time'),
    ('camera', 'Try different lenses', 'See how much of the frame the aircraft fills'),
    ('plane', 'Watch a pass', 'See aircraft run along the display line in front of you'),
    ('wind', 'Change the weather', 'Bring the cloud down and see what it does to the view'),
    ('eye', 'The real parkland', 'The woods, roads and slopes are laid out from the map'),
]
D3_NOTE = "It's a planning guide, not an official plan. The aircraft and balloons are examples, not the 2027 line-up. The button opens my list of shows, so pick Midlands from there."

CREATE_NOTE = 'Pick a part of the weekend and the first three change to suit it. After that it is each kind of shot, from balloons to jets, and what to carry. The settings are starting points, so get a safe, sharp photo first and then have a play.'
CREATE_LABEL = 'Choose your time'
CREATE_CARDS = [('The shot to go for', 'smoke_tip'), ('Where to stand', 'ai_viewers'), ('Settings to start with', 'spit_land')]
CREATE_SHOWS = [
    ('dawn', 'Dawn balloons', [
        "Balloons filling up on the grass, then the whole sky once they start to go.",
        "As close to the launch field as the stewards let you. Then step back up the bank to fit more of them in.",
        "f/5.6 with a wide lens, and let the ISO go up a little. They move slowly, so 1/250 is plenty once they're in the air."]),
    ('afternoon', 'The air display', [
        "Smoke and clean shapes to begin with, as the sun is in front of you. Save your close ups for later on.",
        "The right end of the fence. The sun comes round to the side there first, from about 13:15.",
        "1/320 for propellers and 1/1250 for jets. Add about two thirds of a stop while you're looking into the sun."]),
    ('evening', 'Evening balloons', [
        "Low, warm light on the sides of the balloons, with the parkland underneath.",
        "Higher up the bank, so you can see over the crowd and get the trees in the bottom of the frame.",
        "f/8 at about 1/250. Take a wide one of the whole sky, then pick out one or two with a longer lens."]),
    ('night', 'Friday after dark', [
        4,
        "A little way up the slope, where you can see the whole line of balloons and nobody walks in front of your tripod.",
        "About 1/60 at f/2.8 to f/4 for the burners. For fireworks, try 2 to 4 seconds at f/8 and ISO 100."]),
]
CREATE_GROUPS = [
    ('The balloons', [
        ('The mass ascent', 'dawn', 0, 'f/5.6 to f/8 at 1/250, with a 24 to 70mm or your phone.'),
        ('Filling up on the grass', 'one', 1, 'A wide lens at f/5.6. Stay behind the ropes and out of the way of the crew.'),
        ('Take your time', 'park', 5, 'Single shots. Look for a gap between two balloons before you press the shutter.'),
    ]),
    ('The flying', [
        ('Propeller blur', 'p47', 2, 'Shutter priority at 1/160 to 1/320, with stabilisation in panning mode.'),
        ('Jets', 'typhoon_top', 3, '1/1250 or faster, in short bursts of three to five.'),
        ('Get down low', 'moth', 'Kneel at the fence by the parked aircraft, so there is sky behind them and not people.', 'f/8, with the focus on the nose.'),
    ]),
    ('Light or heavy setup', [
        ('Travelling light', 'light_kit', "One camera, a 100 to 400mm and a small standard zoom or your phone. The zoom does the balloons and the longer lens does the flying.", 'Two spare batteries, two cards, a cloth and a rain cover, all in one backpack.'),
        ('Heavy setup', 'heavy_kit', "Two cameras, with a 500 or 600mm on one and a 24 to 70mm on the other. It can be a kilometre from the car, so premium parking may be worth it.", 'A monopod, a double harness and a groundsheet for the bag.'),
        ('Whatever you bring', 'ai_night', "A tripod and a head torch for the Friday, and warm layers for the dawn balloons.", 'Charge everything the night before. A weekend this long gets through a lot of batteries.'),
    ]),
]

# ---------- Things to do ----------
THINGS_LEAD = ('On the ground', "There's a families zone, stilt walkers and walkabout characters, trade stands and a food village, so there's plenty to do between the balloons and the flying.",
               "Look out for the model balloons too. You can see them up close, and quite a few have a teddy bear in the basket.")
INSIDE_TITLE, MUSEUM_NOTE_TITLE, WEEKEND_TITLE = "What's there", 'Before you plan around it', 'Make a longer break of it'
MUSEUM = [
    ('Meet the pilots', 'plane', '#32B4AF', "The festival runs a meet the pilots area, so you can say hello and ask about the aircraft."),
    ('Model aircraft', 'dial', '#D74949', 'Big radio controlled models fly as well. Steve Carr and the TJD Model Display team are listed for 2027.'),
    ('Shopping and food', 'cup', '#6950A1', 'Trade stands, aviation stalls and a food village with everything from burgers to wood fired pizza.'),
]
MUSEUM_NOTE = "The full list for 2027 isn't out yet, so some of this may change."
NEARBY_NOTE = "If you're staying over, these are all worth a look. Please check the opening days before you go."
NEARBY = [
    ('Shakespeare’s Birthplace', 'clock', 'In the middle of Stratford upon Avon', 'https://www.shakespeare.org.uk/visit/shakespeares-birthplace/'),
    ('Coughton Court', 'family', 'A National Trust house just north of Alcester', 'https://www.nationaltrust.org.uk/visit/warwickshire/coughton-court'),
    ('Warwick Castle', 'star', 'Towers, shows and a big day out for children', 'https://www.warwick-castle.com/'),
    ('Severn Valley Railway', 'swap', 'Steam trains from Kidderminster', 'https://svr.co.uk/'),
    ('RAF Museum Midlands', 'plane', 'Aircraft and Cold War history at Cosford', 'https://www.rafmuseum.org.uk/midlands/'),
    ('More air shows', 'calendar', 'See what else is on across the UK', 'https://www.ukairshowguide.co.uk/air-shows-guides'),
]
PAGES = {
    'nightfire': [
        ('evening', 'How the evening goes', 'The order is from the festival. The balloon times are the ones given to the 2027 pilots, and they can change on the day.', [
            ('Gates at 11:30', 'clock', '#32B4AF', 'The afternoon starts with an air display. Get your chairs down and have something to eat before the evening rush.'),
            ('Mass ascent, about 19:00', 'star', '#F2B233', "The first of the weekend's four mass ascents, if the wind allows."),
            ('Dusk', 'plane', '#D74949', 'Aircraft fly aerobatics with fireworks on their wings, firing roman candles and waterfalls as they go.'),
            ('Fireglow, about 21:50', 'sun', '#6950A1', 'Up to 15 balloons light up to music, with other burners sending flames 20 metres into the air.'),
            ('Firework finale', 'moon', '#00A6E2', 'A big firework display finishes the night. In 2026 it was at 22:30.'),
            ('Gates close at 23:00', 'swap', '#1F4FA0', "There's some lighting on the way out, but bring a torch and sturdy shoes."),
        ]),
        ('know', 'Is it the day for you?', '', [
            ('It suits', 'family', '#32B4AF', "Anyone who doesn't want a 5am alarm, and older children who can manage a late night."),
            ('It may not suit', 'ear', '#D74949', "Very young children, or anyone who finds bangs and flames hard. It's loud, and it finishes late."),
            ('The bus', 'swap', '#1F4FA0', "Check the last 247 before you rely on it. The fireworks finish late, so I would drive, get a lift or camp."),
        ]),
    ],
    'camping': [
        ('pitches', 'Pitches and prices', 'These are for the 2027 weekend, on top of your three day tickets.', [
            ('Tents', 'tent', '#32B4AF', '£134.97 for a standard or accessible pitch, in the trees by the Polo Field. Your car is parked nearby.'),
            ('Caravans and campervans', 'bed', '#6950A1', '£204.97 without power or £309.97 with it. There are a few extra large pitches as well.'),
            ('Three day tickets only', 'ticket', '#D74949', 'Everyone staying needs one. You can stay for up to four nights, so you can arrive on the Thursday.'),
        ]),
        ('site', "What's on the site", '', [
            ('Washing and water', 'info', '#00A6E2', 'Toilets, showers, running water, a washing up area and elsan points.'),
            ('Safe and connected', 'eye', '#1F4FA0', '24 hour security and a WiFi hotspot.'),
            ('Evenings', 'ear', '#F2B233', "Model balloons on the Thursday, so bring a teddy for a flight. There's a band on the Saturday, a bar, and food all weekend."),
        ]),
        ('before', 'Before you book', '', [
            ('Go early', 'clock', '#D74949', "You pick your own pitch when you book, so the good ones go first."),
            ('Why it suits this one', 'star', '#32B4AF', "The gates open at 05:30 for the balloons. If you're camping, that's a short walk in a warm coat and not a drive in the dark."),
            ('Still to confirm', 'question', '#6950A1', "I couldn't find arrival times, leaving times or the campsite rules for 2027. Check these before you book any time off work."),
        ]),
    ],
    'enclosure': [
        ('get', 'What you get', "It's £50 a day, or £150 for all three. You buy it as well as your normal ticket.", [
            ('A seat', 'chair', '#6950A1', 'Rattan chairs, in the middle of the crowd line.'),
            ('A flightline walk', 'plane', '#32B4AF', 'A walk round the aircraft based at the festival, and a chance to meet the display pilots.'),
            ('Your own way in', 'ticket', '#D74949', 'A separate ticket lane, so you miss the main queue.'),
            ('A goody bag', 'star', '#F2B233', 'With merchandise and snacks.'),
            ('Who it suits', 'family', '#00A6E2', "Anyone who can't carry chairs across the field, or who would struggle to sit on the grass all day."),
            ('For photos', 'camera', '#1F4FA0', "The walk is the real draw. From the seats you're looking towards the sun until about 14:55."),
        ]),
    ],
    'the-balloons': [
        ('ascents', 'The four mass ascents', "These are the times given to the 2027 balloon pilots. They're flexible and always depend on the wind.", [
            ('Friday, about 19:00', 'star', '#D74949', 'Before Nightfire, with the light getting low.'),
            ('Saturday, about 06:00', 'sun', '#F2B233', 'The gates open at 05:30, so you can watch them fill up.'),
            ('Saturday, about 19:00', 'star', '#6950A1', 'Your second chance if the morning was too windy.'),
            ('Sunday, about 06:00', 'sun', '#32B4AF', "The last one of the weekend."),
            ('Special shapes', 'eye', '#00A6E2', 'Funny Bunny, Lips, Sonic the Hedgehog and Welly Boot are listed for 2027.'),
            ('Model balloons', 'family', '#1F4FA0', 'Small ones you can get close to. You may even be able to have a go if the weather is kind.'),
        ]),
        ('see', 'Seeing them at their best', '', [
            ('Get there for the inflation', 'clock', '#32B4AF', 'They lie flat on the grass, fill with cold air, and then the burners stand them up. Children love it.'),
            ("If they can't fly", 'wind', '#D74949', "The team try a tethered or burner display, where the balloons stay on the ground but light up."),
            ('Wrap up', 'info', '#6950A1', "It's cold at 05:30, even in June. Bring a coat, a hat and a flask."),
        ]),
    ],
}
SEA = None

# ---------- Accessibility, important information, weather, packing, getting home ----------
ACCESS_NOTE = "This is from the festival's own pages. Please look at them again before you travel, as the 2027 site map isn't out yet."
ACCESS = [
    ('Blue Badge parking', 'pin', '#1F4FA0', "The disabled car park is opposite the main event field. It's free, but add a disabled parking ticket when you book and show your badge on the day."),
    ('Toilets', 'info', '#32B4AF', "There are disabled toilets around the site and in the disabled car park."),
    ('Getting about', 'chair', '#6950A1', "It's a mix of tarmac roads and grass, on a slope. Bring wheels that cope with it, and allow more time after rain."),
    ('Carer tickets', 'ticket', '#F2B233', "Free alongside a paying adult, for carers over 16. You need an Access Card or a free Digital Access Pass from Nimbus, so apply early."),
    ('Under 16 with a carer', 'family', '#D74949', "If someone under 16 needs a professional carer, get in touch with the festival before you book."),
    ('By bus or taxi', 'swap', '#00A6E2', "The bus stop is about 150 metres from the main entrance, but it's then about 1.5 miles to the house. Taxis use the Public Parking entrance."),
    ('Accessible camping', 'tent', '#32B4AF', "There are accessible tent pitches, at the same price as the standard ones."),
    ('Noise and flames', 'ear', '#D74949', "Burners roar as well as aircraft, and Friday has fireworks. I would bring ear defenders."),
    ('Assistance dogs', 'paw', '#6950A1', "They're the only dogs allowed. The festival's own pages word this differently, so tell them before you travel."),
]
ACCESS_SMALL_TITLE, ACCESS_SMALL = "What isn't confirmed yet", "I couldn't find anything official on an accessible viewing area, a Changing Places toilet, hearing loops, British Sign Language or a quiet area. I would contact the festival before you book if you need any of these."
ACCESS_LINKS = [("The festival's accessibility page", OFFICIAL + 'accessibility.html'), ("Carer tickets and the Access Card", OFFICIAL + 'carers-tickets.html')]
IMPORTANT_URL, IMPORTANT_LINK = FAQ, "The festival's own questions page"
IMPORTANT_NOTE = "This is the festival's advice with my own tips added. Rules can change, so please check their page before you set off."
IMPORTANT = [
    ('Your ticket', 'ticket', '#D74949', "Advance only. Screenshot it before you leave home, as signal can be poor in a big crowd."),
    ('Arriving', 'pin', '#1F4FA0', "Head for Alcester, then follow the yellow signs and not your satnav. The road past the site closes for part of each day, so don't cut through."),
    ('The walk', 'clock', '#32B4AF', "The free car park is on grass, 250 metres to a kilometre from the field. Wear shoes you can walk in."),
    ('Seats and shelters', 'chair', '#F2B233', "Bring your own chairs. Small pop up tents are fine, but gazebos aren't allowed."),
    ('Food and drink', 'cup', '#00A6E2', "You can bring your own, but no glass or cans. Barbecues and open fires aren't allowed."),
    ('What to leave at home', 'info', '#D74949', "Drones, knives, fireworks, smoke canisters, laser pens, air horns and poles. Your bag may be searched."),
    ('Dogs', 'paw', '#6950A1', "Not allowed anywhere on site, including the car parks. Assistance dogs are the only exception."),
    ('Under 17s', 'family', '#32B4AF', "They have to be with a paying adult."),
    ('If something goes wrong', 'question', '#6950A1', 'Find the nearest steward, and call 999 in an emergency. Agree a meeting point when you arrive.'),
]
WEATHER_TITLE = 'What the weather does'
WEATHER = [
    ('Wind and the balloons', 'wind', '#D74949', "They need calm air, which is why they only fly early and late. The pilots decide on the day."),
    ('Low cloud', 'eye', '#6950A1', "Aerobatic teams may fly a flatter display, or wait for a gap."),
    ('Rain', 'rain', '#00A6E2', "The festival carries on, but there isn't much shelter and the slope gets slippery."),
    ('Sun', 'sun', '#F2B233', "There's little shade in the parkland. Bring sun cream, a hat and plenty to drink."),
]
WEATHER_NOTE = "If the balloons can't fly free, the team try a tethered or burner display instead. Look at the festival's social pages before a 05:30 start."
RAINY = 'https://www.ukairshowguide.co.uk/airshow-rainy-day-plan'
PACK = [
    ('For the field', 'chair', '#32B4AF', [('Folding chairs or a blanket', "There's no seating on the field"), ('A torch', 'For Friday night and before dawn'), ('Ear defenders', 'For jets, burners and fireworks'), ('Tickets on your phone', 'Screenshot them before you leave')]),
    ('Cold, sun and rain', 'sun', '#F2B233', [('A warm coat and a hat', "It's cold at 05:30, even in June"), ('Sun cream', 'There is little shade'), ('A waterproof', 'A shower can come from nowhere'), ('Sturdy shoes', 'It can be a kilometre on grass')]),
    ('Food, drink and money', 'cup', '#6950A1', [('Drinks in plastic', 'No glass or cans'), ('A flask', 'For the early balloons'), ('Snacks', 'For before and after the food stalls open'), ('A power bank', 'For tickets, photos and finding the car')]),
]
PACK_NOTE = ('What to leave at home', "No gazebos, barbecues, glass, cans, poles, drones, fireworks, smoke canisters, laser pens or air horns. No dogs, apart from assistance dogs.")
HOME_TITLE = 'Making it easier'
HOME = [
    ('Friday night', 'moon', '#6950A1', "Everyone leaves after the fireworks. I would sit tight for a while, then walk back with a torch."),
    ('Find your car', 'camera', '#1F4FA0', 'The car park is up to a kilometre away. Drop a pin on your phone when you park and take a photo of what is near you.'),
    ('By bus', 'swap', '#D74949', "The 247 goes back to Redditch for the trains. Check the last one, as I couldn't find a regular Sunday service."),
    ('Or stay over', 'tent', '#32B4AF', "The campsite is a short walk from the field. It's the easiest way to do a late Friday and an early Saturday."),
]
HOME_LINK = 'https://www.ukairshowguide.co.uk/getting-home-from-an-airshow'

STAY_TIPS = [
    ('Book early', 'calendar', '#D74949', "Rooms near Alcester and Stratford go quickly for festival weekend. I would book as soon as you have your tickets."),
    ('Think about the balloons', 'star', '#F2B233', "The gates open at 05:30 on the Saturday and Sunday. Being ten minutes away makes a dawn start much easier."),
    ('Camp on site', 'tent', '#32B4AF', "It's in front of the hall, but you need three day tickets for everyone."),
    ('Coming by train', 'swap', '#1F4FA0', "Stay in Redditch and you're on the 247 bus route. Check the Sunday times first."),
    ('Stratford upon Avon', 'pin', '#6950A1', "More choice, more to do in the evening, and a short drive away on a normal day."),
    ('Ask about breakfast', 'cup', '#00A6E2', "You'll be out before it starts on a balloon morning, so see if they do a packed one."),
]

# ---------- where to stay on a map (stay-map/). Run python3 stay-map/make_map.py midlands after changing a town
STAY_MID = 'Ragley Hall'
STAY_LINE = 'Every place I could pin down, with Ragley Hall in the middle. Tap a town to see where you can stay there, or start with what matters most to you.'
STAY_BASES = [   # town, what it is good for, and the places there
    ('On the estate', "The festival's own campsite, in front of Ragley Hall. You need a three day ticket to use it.", ['Camping at Ragley']),
    ('Alcester', 'The nearest town to Ragley, so it saves you a long drive after the late finishes.', ['Travelodge Stratford Alcester', 'Alcester']),
    ('Stratford upon Avon', "Plenty of hotels and B&Bs, and lots to do if you're making a break of it.", ['Stratford upon Avon']),
    ('Redditch', 'Handy for the M42 and the station.', ['Redditch']),
]
STAY_PICKS = [("I don't want to drive after", 'On the estate'), ('I want to be closest', 'Alcester'), ('I want the most choice', 'Stratford upon Avon'), ("I'm coming down the M42", 'Redditch')]
STAY_SHOWS = [('Friday 4 June, Nightfire', 'The festival closes at about 23:00'), ('Saturday 5 June', 'The festival closes at about 21:30'), ('Sunday 6 June', 'The air display finishes at about 18:00')]
STAY_ASK = ('Which day are you going?', 'Pick a day')
STAY_ON = 'On the estate'
STAY_OFF = 'Premier Inn and Holiday Inn are only in the list below, as those links search the whole area.'
STAY_SHORT = {'Stratford upon Avon': 'Stratford', 'On the estate': 'On site'}
JUMPS = dict(JUMPS, **{'where-to-stay': [('Pick a base', '#stayMap')] + [j for j in JUMPS['where-to-stay'] if j[1] != '#stayMap']})
# ---------- end of the map

LIGHT_DAY = (6, 5)      # the day the sun times are for

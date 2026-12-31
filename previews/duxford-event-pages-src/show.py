"""Everything that belongs to this one show. To make another show's pages, copy this file and change it:
build.py, event.css and event.js are shared. The few steps only Duxford needs are marked DUX in build.py."""

SHOW = 'Duxford Air Shows'
PATH = 'duxfordairshows'   # the page's address on the Wix site
PLACE = 'Duxford'
SOURCE = 'previews/duxford-event-pages-src/live-duxford.html'  # a copy of the live page, only ever read
OUTPUT = 'previews/duxford-event-pages.html'    # the preview, the only file the builder writes

# Jack: swap this for the new sun direction page when it is live.
SUN_URL = 'https://claude.ai/artifact/1NXrgbt6RP62h45ywb8Jki'
# The site header above the page is only a stand in, so the preview looks like the live site. Wix supplies the real one:
# set this to False before the page goes on the site. The section bar sticks by itself either way.
SITE_HEADER = True

# Jack took "Make a postcard" and "What you'll see" off the live page on 17 December 2026, so they are off here too.
# True brings both back.
KEEP_REMOVED = False

HUB_URL = 'https://www.ukairshowguide.co.uk/airshow-photography-hub'
TICKETS_URL = 'https://www.iwm.org.uk/airshows'


_IMG = 'https://jskedge1.github.io/airshow-pages/camping-layout/img/'
_HUB = 'https://jskedge1.github.io/airshow-pages/photography-hub-img/'
_FIRST = 'https://jskedge1.github.io/airshow-pages/first-airshow-img/'
# name: (address, alt text, position on wide screens, position on phones)
PHOTOS = {
    # AI pictures Jack made and picked from his Downloads, 29 December 2026. None shows an aircraft
    'ai_shuttle': ('duxford-event-pages-src/photos/ai-shuttle.webp', 'Visitors with rucksacks boarding a blue shuttle bus with a steward beside the door', '50% 50%', '50% 50%'),
    'ai_carpark': ('duxford-event-pages-src/photos/ai-carpark.webp', 'A steward waving cars into a grass car park', '50% 50%', '50% 50%'),
    'ai_findcar': ('duxford-event-pages-src/photos/ai-findcar.webp', 'A woman taking a phone photo of the C7 row sign in a grass car park', '50% 50%', '50% 50%'),
    'ai_wheelchair': ('duxford-event-pages-src/photos/ai-wheelchair.webp', 'A man using a wheelchair on a flat trackway across a showground, with a friend beside him', '50% 50%', '50% 50%'),
    'ai_daybag': ('duxford-event-pages-src/photos/ai-daybag.webp', 'Hands packing a day bag with a flask, waterproof, ear defenders, sandwiches and sun cream', '50% 50%', '50% 50%'),
    'ai_rain': ('duxford-event-pages-src/photos/ai-rain.webp', 'Spectators in waterproofs standing at a barrier in the rain', '50% 50%', '50% 50%'),
    'ai_rainphoto': ('duxford-event-pages-src/photos/ai-rainphoto.webp', 'A photographer in a waterproof using a rain cover on a long lens', '50% 50%', '50% 50%'),
    'ai_station': ('duxford-event-pages-src/photos/ai-station.webp', 'Visitors walking along the platform of a seaside railway station', '50% 50%', '50% 50%'),
    'ai_seafront': ('duxford-event-pages-src/photos/ai-seafront.webp', 'Cars queuing along a seaside road with people walking on the pavement', '50% 50%', '50% 50%'),
    'ai_hotel': ('duxford-event-pages-src/photos/ai-hotel.webp', 'A hotel room at dusk with a camera bag on the bed', '50% 50%', '50% 50%'),
    'ai_camp': ('duxford-event-pages-src/photos/ai-camp.webp', 'Tents in a hedged campsite field with a group having breakfast under a shelter', '50% 50%', '50% 50%'),
    'ai_ears': ('duxford-event-pages-src/photos/ai-ears.webp', 'A father fitting yellow ear defenders on his young daughter', '50% 50%', '50% 50%'),
    'ai_family': ('duxford-event-pages-src/photos/ai-family.webp', 'A mother and son pulling a trolley through a car park towards the show', '50% 50%', '50% 50%'),
    'ai_bigbag': ('duxford-event-pages-src/photos/ai-bigbag.webp', 'A long telephoto lens being packed into a camera backpack', '50% 50%', '50% 50%'),
    'ai_night': ('duxford-event-pages-src/photos/ai-night.webp', 'Hands packing camera batteries and cards by a desk lamp', '50% 50%', '50% 50%'),
    'ai_burgers': ('duxford-event-pages-src/photos/ai-burgers.webp', 'Families eating at picnic tables beside burger and coffee vans', '50% 50%', '50% 50%'),
    'ai_viewers': ('duxford-event-pages-src/photos/ai-viewers.webp', 'Two people looking up through a long lens and binoculars', '50% 50%', '50% 50%'),
    'weather_jet': ('https://jskedge1.github.io/airshow-pages/first-airshow-img/weather-cloud-jet.webp', 'A grey fast jet climbing against heavy cloud', '50% 50%', '50% 50%'),
    'day_pack': ('https://jskedge1.github.io/airshow-pages/guide-img/day-pack-flatlay.jpg', 'A day bag laid out on a tartan blanket with chairs, ear defenders, water, food and waterproofs', '50% 50%', '50% 50%'),
    'going_home': ('https://jskedge1.github.io/airshow-pages/guide-img/getting-home.jpg', 'Visitors walking back to a grass car park at sunset', '50% 60%', '50% 60%'),
    'access_view': ('https://jskedge1.github.io/airshow-pages/guide-img/accessible-viewing.jpg', 'A raised viewing platform with a ramp and a steward beside it', '50% 50%', '50% 50%'),
    'formation': (_IMG + 'e0c95ed4bee341b0.webp', 'A Hispano Buchón, a Spitfire and a P-51 Mustang flying together in formation at Duxford', '50% 38%', '62% 40%'),
    'buchon': (_IMG + 'p-e8ee5d29918bd6.webp', 'A Hispano Buchón head on with its propeller turning', '50% 42%', '50% 50%'),
    'wildcat_front': (_IMG + 'p-0dcac55a5c25fa.webp', 'A Grumman Wildcat in invasion stripes taxiing towards the camera', '50% 45%', '50% 50%'),
    'wildcat_side': (_IMG + 'p-5cb447674bcb25.webp', 'A Grumman Wildcat in invasion stripes taxiing on the airfield with its propeller turning', '50% 45%', '60% 50%'),
    'sallyb': (_IMG + 'p-3fbc63570a6230.webp', 'The B-17 Sally B flying past with four propellers turning', '50% 50%', '50% 50%'),
    'spitfire_pan': (_IMG + 'p-78922e1491d595.webp', 'A Spitfire flying low past the trees with the background blurred by a slow shutter', '50% 45%', '50% 50%'),
    'p40': (_IMG + 'p-4f31792c651aed.webp', 'A Curtiss P-40 Warhawk with a shark mouth taxiing out at Duxford', '50% 35%', '50% 50%'),
    'crowd': (_IMG + 'p-fc39a566a534c6.webp', 'Two Hawker Hurricanes parked behind a crowd of visitors in deckchairs at Little Gransden', '50% 45%', '50% 50%'),
    'campsite': (_IMG + 'p-75dbd93d1fd68d.jpg', 'Tents and cars pitched on an airshow campsite field', '50% 60%', '50% 50%'),
    'tornado': (_IMG + 'p-9c9a32af89af56.webp', 'A grey Tornado GR4 on display inside one of the museum hangars at Duxford', '0% 50%', '0% 50%'),
    'chipmunk': (_IMG + 'p-084dfe895e5f2a.webp', 'A red and white Chipmunk trainer parked on the grass', '50% 50%', '50% 50%'),
    'harvard': (_IMG + 'p-4ded24ef1851a5.webp', 'A silver Harvard in RAF markings on the grass', '50% 50%', '50% 50%'),
    'biplanes': (_IMG + 'p-f7424cb50e28fb.webp', 'Vintage biplanes on the grass at Little Gransden', '50% 55%', '50% 50%'),
    'spitfire_over': (_IMG + 'p-ead53e6b3012ce.webp', 'A Spitfire banking overhead', '50% 45%', '50% 50%'),
    'anson': (_IMG + 'p-ddd1d54c11e379.webp', 'An Avro Anson trailing white smoke', '50% 22%', '50% 50%'),
    'dakota': (_IMG + 'p-98e89b7ba91a9a.webp', 'A Dakota flying past with its two propellers turning', '50% 50%', '50% 50%'),
    'crowdline': (_IMG + 'p-72bfafb2467a74.webp', 'Families on the crowd line watching a parachutist land in red smoke', '50% 70%', '50% 60%'),
    'beech': (_IMG + 'p-2c0f313d23b523.webp', 'A silver Beech 18 taxiing in the rain at Old Warden, propellers turning', '50% 50%', '50% 50%'),
    'hangars': (_IMG + 'p-7579909bd08955.webp', 'Visitors walking past the hangars at Old Warden', '50% 60%', '50% 50%'),
    'stalls': (_IMG + 'p-5a5d5a25f17bb3.webp', 'Trade stalls and gazebos in front of a green hangar', '50% 60%', '50% 50%'),
    'backlit': (_FIRST + 'da72b9311431ea05.webp', 'A four engined bomber climbing over the treetops against a bright sky', '50% 45%', '50% 50%'),
    'takeoff': (_IMG + 'p-258ffc8d6e9ce6.webp', 'A Hispano Buchón taking off, panned with the background blurred', '50% 50%', '50% 50%'),
    'p40_under': (_IMG + 'p-fa5f29b6083935.webp', 'A Curtiss P-40 banking to show the underside of its wings', '50% 50%', '50% 50%'),
    'f16_pan': (_HUB + 'f16-pan.jpg', 'A red and white F-16 landing, with the runway blurred by a slow shutter', '50% 50%', '50% 50%'),
    'beech_pan': (_HUB + 'edit-beech-after.jpg', 'A Beech 18 low over the grass with its propellers blurred', '50% 50%', '50% 50%'),
    'trio': (_IMG + 'p-510143e6da452a.webp', 'Battle of Britain Memorial Flight Dakota flanked by two Spitfires', '50% 50%', '50% 50%'),
    # his own photos, copied small into photos/ (Catalina and Harvard from Duxford, 4 May 2024)
    'catalina_takeoff': ('duxford-event-pages-src/photos/catalina-takeoff.webp', 'A white Catalina flying boat climbing away with its wheels still down', '50% 50%', '50% 50%'),
    'harvard_navy': ('duxford-event-pages-src/photos/harvard-navy.webp', 'A dark blue Harvard in US Navy markings flying past with its propeller blurred', '50% 50%', '50% 50%'),
    'chipmunk_low': ('duxford-event-pages-src/photos/chipmunk-low.webp', 'A Chipmunk trainer seen from down at grass level', '50% 50%', '50% 50%'),
    'light_kit': ('duxford-event-pages-src/photos/light-kit.webp', 'One camera with a standard zoom lens going into a small camera bag', '50% 50%', '50% 50%'),   # AI picture of kit, chosen by Jack from his Downloads
    'heavy_kit': ('duxford-event-pages-src/photos/heavy-kit.webp', 'A large camera backpack open on the floor, filled with a long telephoto lens and a camera', '50% 50%', '50% 50%'),   # AI picture of kit, chosen by Jack from his Downloads
    'trolley': (_FIRST.split('first-airshow-img')[0] + 'food-img/trolley-cool-box.webp', 'A folding trolley loaded with a cool box and a rucksack at the crowd line', '50% 50%', '50% 50%'),
    'hurricane_top': (_FIRST.split('first-airshow-img')[0] + 'home-img/v2/ac-hurricane.jpg', 'A Hurricane banking to show the top of its wings', '50% 50%', '50% 50%'),
    'cockpit': (_IMG + 'p-644ed472a7d9cf.webp', 'Close up of a Spitfire cockpit and canopy beside a hangar', '50% 50%', '50% 50%'),
}

# Every page. panels = the live page's sections it shows. old = other addresses that should land here.
# intro 'lede' uses the live section's own opening paragraph. parent makes it a sub page.
VIEWS = [
    dict(id='overview', nav='Overview', title='Duxford Air Shows', panels=['overview'], photo='formation', intro='hero',
         tile=('Overview', ''), next=[],
         callout=('2027 Air Show tickets are on general sale', 'Tickets and dates', '#tickets')),
    dict(id='tickets', nav='Tickets', title='Tickets and dates', panels=['days'], photo='buchon', intro='days',
         tile=('Tickets and dates', 'All seven 2027 events, what a ticket covers, and a few questions to help you pick your show.'),
         related=['quick-checker', 'compare-shows', 'show-scores'], next=['getting-here', 'where-to-stay'],
         callout=('Book your 2027 tickets with IWM', 'Official ticket page', TICKETS_URL)),
    dict(id='getting-here', nav='Getting here', title='Getting here', panels=['travel'], photo='ai_shuttle', intro='=The M11, parking permits, the free shuttle, trains and taxis, all in one place.',
         tile=('Getting here', 'The M11, parking permits, the free shuttle, trains and taxis.'), next=['on-the-day', 'where-to-watch']),
    dict(id='line-up', nav='Line-up', title='Aircraft line-up', panels=['lineup'], photo='wildcat_side', intro='lineup',
         tile=('Aircraft line-up', "Who's flying at each of the seven events."),
         related=['what-youll-see'] if KEEP_REMOVED else [], next=['photography', 'where-to-watch']),
    dict(id='where-to-watch', nav='Where to watch', title='Where to watch', panels=['watch'], photo='spitfire_pan', intro='watch',
         tile=('Where to watch', 'The best spots on the crowd line, compared, with a map for photographers.'),
         related=['flightline-walk'], next=['photography', 'on-the-day']),
    dict(id='photography', nav='Photography', title='Photography at Duxford', panels=['photo'], photo='p40', intro='photo:first',
         tile=('Photography', 'Where the sun sits, settings for what is flying, and what to bring.'), next=['where-to-stay', 'help-on-the-day'],
         callout=('See where the sun will be before you go', 'Use the sun dial', '#photography', 'sunDial')),
    dict(id='on-the-day', nav='On the day', title='On the day', panels=['timeline'], photo='crowd',
         intro="=All the important information for show day in one place, from gate times and what to bring to access, the weather and what to do if something goes wrong.|Answer five quick questions and I'll put together a personal plan for you to print or save.",
         callout=('Know your show already?', 'Make my day plan', '#on-the-day', 'dayplan'),
         tile=('On the day', 'Your day planner, the live weather, food, facilities and help if something goes wrong.'),
         related=['how-the-day-runs', 'food-and-facilities', 'help-on-the-day'], next=['where-to-watch', 'getting-here']),
    dict(id='where-to-stay', nav='Where to stay', title='Where to stay', panels=['stay'], photo='ai_camp', intro='stay',
         tile=('Where to stay', 'Hotels and campsites within 25 miles.'), next=['getting-here', 'things-to-do']),
    dict(id='things-to-do', nav='Things to do', title='Things to do', panels=[], photo='tornado', intro="=There's plenty to do at Duxford besides the flying, from the museum hangars to a flight of your own.", lead='museum',
         tile=('Things to do', "The museum, Kids' Corner, experience flights and Duxford's story."),
         related=['kids-corner', 'experience-flights', 'duxfords-story'] + (['make-a-postcard'] if KEEP_REMOVED else []), next=['line-up', 'where-to-stay']),
    # sub pages
    dict(id='sun-and-light', parent='photography', title='Sun and light', panels=[], photo='anson', intro='=Where the sun sits at Duxford, the times it changes at each 2027 show, and the wind on the runway.',
         tile=('Sun and light', 'Where the sun sits at each 2027 show.'), next=['camera-settings', 'where-to-watch']),
    dict(id='camera-settings', parent='photography', title='Camera settings', panels=[], photo='takeoff', intro='section:phCalc',
         tile=('Camera settings', 'A starting point for the aircraft and the weather.'), next=['kit-and-checklists', 'sun-and-light']),
    dict(id='kit-and-checklists', parent='photography', title='Kit and checklists', panels=[], photo='ai_bigbag', intro='section:phKit',
         tile=('Kit and checklists', 'A kit planner, two lists to tick off, and a copy to print.'), next=['camera-settings', 'flightline-walk']),
    dict(id='quick-checker', parent='tickets', title='Quick checker', panels=['matchcheck'], photo='ai_family', intro='part:check',
         tile=('Quick checker', 'Six quick questions to see if this show suits your group.'), next=['tickets', 'getting-here']),
    dict(id='compare-shows', parent='tickets', title='How it compares', panels=['compare'], photo='dakota', intro='part:cmp',
         tile=('How it compares', 'Duxford next to three shows people often weigh it up against.'), next=['tickets', 'line-up']),
    dict(id='show-scores', parent='tickets', title='How it scores', panels=['scores'], photo='crowdline', intro='part:score',
         tile=('How it scores', 'My rating out of five for each part of the day.'), next=['tickets', 'line-up']),
    dict(id='what-youll-see', parent='line-up', title="What you'll see", panels=['whatyousee'], photo='sallyb', intro='part:see',
         tile=("What you'll see", 'The kinds of flying and ground displays each event is known for, and how loud they are.'), next=['line-up', 'where-to-watch']),
    dict(id='flightline-walk', parent='where-to-watch', title='Flightline walk', panels=['flightline'], photo='chipmunk', intro='flightline',
         tile=('Flightline walk', 'Get up close to the aircraft before the flying starts.'), next=['where-to-watch', 'photography']),
    dict(id='how-the-day-runs', parent='on-the-day', title='How the day runs', panels=['dayruns'], photo='ai_carpark', intro='part:day',
         tile=('How the day runs', 'From the car parks opening to the end of the flying at the two big Air Shows.'), next=['on-the-day', 'getting-here']),
    dict(id='help-on-the-day', parent='on-the-day', title='Help on show days', panels=['help'], photo='hangars', intro='help',
         tile=('Help on show days', 'What to do if something goes wrong, and quick answers.'), next=['on-the-day', 'getting-here']),
    dict(id='food-and-facilities', parent='on-the-day', title='Food and facilities', panels=['facilities'], photo='ai_burgers', intro='facilities',
         tile=('Food and facilities', 'Food, toilets, accessibility and what you can bring.'), next=['on-the-day', 'where-to-watch']),
    dict(id='kids-corner', parent='things-to-do', title="Kids' Corner", panels=['kids'], photo='ai_ears', hero=False, intro='',
         tile=("Kids' Corner", 'A spotting mission for children, and tips for a family day.'), next=['things-to-do', 'on-the-day']),
    dict(id='experience-flights', parent='things-to-do', title='Experience flights', panels=['flights'], photo='biplanes', intro='flights',
         tile=('Experience flights', 'Fly yourself, on show day or another day.'), next=['things-to-do', 'tickets']),
    dict(id='duxfords-story', parent='things-to-do', title="Duxford's story", panels=['story'], photo='spitfire_over', intro='story',
         tile=("Duxford's story", 'From the first Spitfires to the American fighter pilots, in nine moments.'), next=['things-to-do', 'flightline-walk']),
    dict(id='make-a-postcard', parent='things-to-do', title='Make a postcard', panels=['postcard'], photo='anson', intro='postcard',
         tile=('Make a postcard', 'Turn one of my photos into a postcard to share.'), next=['things-to-do', 'photography']),
]

# Pages that used to be buried inside On the day and Getting here (Jack, 29 Dec 2026: easier to use, and every page flows to the next)
VIEWS += [
    dict(id='accessibility', parent='on-the-day', title='Accessibility and needs', panels=[], photo='ai_wheelchair', intro='=Parking, viewing, toilets, hire and who to ask, for anyone who needs a bit more planning.',
         tile=('Accessibility and needs', 'Parking, viewing, toilets and who to ask.')),
    dict(id='weather', parent='on-the-day', title='Weather', panels=[], photo='ai_rain', intro='=The live forecast for the airfield, and what the weather does to the flying.',
         tile=('Weather', 'The live forecast, and what it does to the flying.')),
    dict(id='what-to-pack', parent='on-the-day', title='What to pack', panels=[], photo='ai_daybag', intro='=Ten things I would take for a comfortable day on an open airfield. Tick them off as you pack.',
         tile=('What to pack', 'Ten things to take, and what to leave at home.')),
    dict(id='getting-home', parent='getting-here', title='Getting home', panels=[], photo='ai_findcar', intro='=Leaving a Duxford Air Show can take a long time, so it helps to plan it before you go.',
         tile=('Getting home', 'The last trains and buses, and how to beat the queues.')),
]
# The order the guide reads in. Next and Previous at the foot of every page follow it, and so does the menu
ORDER = ['overview', 'tickets', 'getting-here', 'where-to-stay', 'line-up', 'where-to-watch', 'photography', 'on-the-day', 'things-to-do']
PARTS = {'on-the-day': ['accessibility', 'weather', 'what-to-pack', 'how-the-day-runs', 'food-and-facilities', 'help-on-the-day']}

if not KEEP_REMOVED:
    VIEWS = [v for v in VIEWS if v['id'] not in ('make-a-postcard', 'what-youll-see')]
REMOVED_PANELS = {'postcard': 'things-to-do', 'whatyousee': 'line-up'}   # old addresses for them land here

# ---------- the yellow i box: title, rows of (label, value), then a paragraph if there is one ----------
# Every fact is already on the live page, and each one appears once on a page.
GLANCE = {
    'overview': ('At a glance', [('Dates', 'Seven events, 8 May to 2 October 2027'), ('Tickets', 'Advance only, adults from £51 at the Big Air Shows'),
                                 ('Parking', 'Permit needed at the Summer and Battle of Britain Air Shows'), ('Free shuttle', 'From Cambridge, at those two shows')]),
    'where-to-watch': ('At a glance', [('First time here', 'Crowd line centre'), ('With young children', 'East end, by the Visitor Centre'), ('Close taxi shots', 'The Tank Bank, west end')]),
    'photography': ('At a glance', [('Best light', 'Morning for the flightline walk, from about 16:00 for the flying'), ('Where to stand', 'The Tank Bank, west end'),
                                    ('Shutter speed for prop blur', '1/160 to 1/250'), ('Softest evening light', 'The Flying Evening, 14 August')]),
    'on-the-day': ('At a glance', [('Car parks open', '07:00 at the Big Air Shows'), ('Site opens', '08:00 at the Big Air Shows'),
                                   ('Flying starts', 'About 13:00 at the Big Air Shows'), ('Cash', 'No cashpoint, so bring a little')]),
}
GLANCE_BIG = {'overview': ('What to know before you plan your day', [('calendar', '#32B4AF'), ('ticket', '#D74949'), ('pin', '#6950A1'), ('swap', '#00A6E2')])}
TICKET_ROWS = [('Season', '8 May to 2 October'), ('Big Air Shows', '19 and 20 June, 11 and 12 September'), ('Children', '15 and under free with a Standard Adult ticket at the Big Air Shows')]

# ---------- hub boxes: (page, icon, short line), or (page, icon, short line, title, part of the page) ----------
HUBS_X2 = {'getting-here', 'overview', 'tickets', 'line-up', 'where-to-watch', 'things-to-do', 'on-the-day'}   # Jack, 29 Dec 2026: photos on these boxes on every page, and on new feature pages
HUB_PHOTO = {}   # a better match than the page's own photo  # pages whose row uses site part X2 in place of the plain boxes
HUBS = {
    'overview': ('Extras', [('quick-checker', 'list', 'Does it suit your group?'), ('how-the-day-runs', 'clock', 'The two Big Air Shows'),
                                     ('food-and-facilities', 'cup', 'Food, toilets and access'), ('kids-corner', 'family', 'A spotting mission'),
                                     ('experience-flights', 'star', 'Fly yourself'), ('help-on-the-day', 'question', 'If something goes wrong')]),
    'tickets': ('Still deciding?', [('quick-checker', 'list', 'Six quick questions'), ('compare-shows', 'eye', 'Next to three other shows'), ('show-scores', 'star', 'My rating out of five')]),
    'line-up': ('More for your day', [('flightline-walk', 'plane', 'See the aircraft up close'), ('camera-settings', 'dial', 'A starting point for any aircraft'), ('duxfords-story', 'list', 'The airfield in nine moments')]),
    'where-to-watch': ('More for your spot', [('flightline-walk', 'plane', 'See the aircraft up close'), ('sun-and-light', 'sun', 'The sun at each show'), ('food-and-facilities', 'cup', 'Food, toilets and access')]),
    'photography': ('Choose what you need', [('sun-and-light', 'sun', 'The sun at each show, and the wind'), ('camera-settings', 'dial', 'A starting point for any aircraft'),
                                             ('kit-and-checklists', 'list', 'What to pack, and tick off'), ('where-to-watch', 'pin', 'Eight spots on a map', 'Where to stand', 'photoMap'),
                                             ('flightline-walk', 'plane', 'Cockpits, nose art and engines'), (HUB_URL, 'camera', 'My guides for any airshow', 'Photography Hub', None)]),
    'getting-here': ('More for your journey', [('getting-home', 'swap', 'Last trains and buses, and the queues'), ('accessibility', 'chair', 'Blue Badge parking and getting about'), ('where-to-stay', 'bed', 'Hotels and campsites nearby')]),
    'on-the-day': ('Get ready for the day', [('accessibility', 'chair', 'Parking, viewing and who to ask'), ('weather', 'sun', 'The live forecast'), ('what-to-pack', 'list', 'Ten things to take'), ('how-the-day-runs', 'clock', 'The two Big Air Shows'), ('food-and-facilities', 'cup', 'Food, toilets and access'), ('help-on-the-day', 'question', 'If something goes wrong')]),
    'things-to-do': ('More to do', [('kids-corner', 'family', 'A spotting mission'), ('experience-flights', 'plane', 'Fly yourself'), ('duxfords-story', 'list', 'The airfield in nine moments'),
                                    ('flightline-walk', 'plane', 'Get close to the aircraft before they fly'), ('sun-and-light', 'sun', 'The airfield and the sun, before you travel', 'Duxford in 3D', 'sun'),
                                    ('photography', 'camera', 'Where to stand, settings and ideas')]
                     + ([('make-a-postcard', 'camera', 'Use one of my photos')] if KEEP_REMOVED else [])),
}

# Photography: three photos, each beside the idea it shows (numbers are his ideas on the live page, counting from 0)
CREATIVE = [('beech_pan', 0), ('trio', 2), ('cockpit', 3)]

# Wording changes to text carried over from the live page. The builder stops if any of these is not found
# exactly the number of times given. (old, new, times)
_CHILD = 'with a Standard Adult ticket'
REPLACEMENTS = [
    ('Parking isn&rsquo;t included, so I would book a permit if you&rsquo;re driving.',
     'Parking needs a permit at the two Big Air Shows, so I would book one with your ticket if you&rsquo;re driving. At the smaller events it&rsquo;s on site with no booking.', 1),
    ('The 132 is the only route that stops at the museum', 'The 132 is the only timetabled bus that stops at the museum', 1),
    # Child tickets: free only with a Standard Adult ticket.
    ('<b>Children</b><span>15 and under free at the Big Air Shows</span>', '<b>Children</b><span>15 and under free ' + _CHILD + ' at the Big Air Shows</span>', 1),
    ('<span>Big Air Shows, 15 and under<b>Free</b></span>', '<span>Big Air Shows, 15 and under, ' + _CHILD + '<b>Free</b></span>', 1),
    ('Children 15 and under go free at the Big Air Shows.', 'Children 15 and under go free ' + _CHILD + ' at the Big Air Shows.', 1),
    ('children aged 15 and under get in free. I would', 'children aged 15 and under get in free ' + _CHILD + '. I would', 1),
    ("price:'Adults from £51, 15 and under free'", "price:'Adults from £51, 15 and under free " + _CHILD + "'", 2),
    ('Children 15 and under go free and there’s plenty', 'Children 15 and under go free ' + _CHILD + ' and there’s plenty', 1),
    ('Children 15 and under go free at the two Big Air Shows, and', 'Children 15 and under go free ' + _CHILD + ' at the two Big Air Shows, and', 1),
    ('with 15 and under free and the museum included', 'with 15 and under free ' + _CHILD + ' and the museum included', 1),
    ('"tags":["15 and under free",', '"tags":["15 and under free ' + _CHILD + '",', 1),
    # Free shuttle: the planner works from 2026 times, so it now says so.
    ("'Catch the '+swFmt(out)+' free shuttle from '+from+'. It takes", "'Going by the 2026 times, catch the '+swFmt(out)+' free shuttle from '+from+'. I would check the 2027 times before you travel. It takes", 1),
    # The old sun path widget has gone from the photography page.
    ("'Use the sun guide in this tab'", "'Use the sun direction page'", 1),
    ('and you can print the list further down.', 'and you can print the list below.', 1),
]

# ---------- Getting here: site parts S6, X1, X2 and C1 on the headings and boxes ----------
# The tiles press the live page's own (hidden) buttons, so they open the right part of the journey planner.
GETTING_HERE = {
    'questions': 'Travel questions',
    'tiles': [
        {'topic': 'rail-shuttle', 'title': 'Arriving by train', 'line': 'Train to Cambridge, then the free Air Show shuttle', 'col': '#D74949', 'pos': '100% 62%', 'zoom': 1.6,
         'src': 'https://jskedge1.github.io/airshow-pages/camping-layout/img/p-f5256e3cc98791.webp', 'alt': 'A regional train passing a dry stone wall in green countryside'},
        {'topic': 'park-main', 'title': 'Driving and parking', 'line': 'The car parks, permits and the way in from the M11', 'col': '#F2B233', 'pos': '50% 62%',
         'src': 'https://jskedge1.github.io/airshow-pages/camping-layout/img/d691ba3adb99f4f4.webp', 'alt': 'Rows of cars waiting to leave a grass car park'},
    ],
}

PHOTO_CHOOSE = 'Tap a box and it opens here on the page. Tap it again to close it.'


# ---------- "On this page" links under the opening: (words on the link, the heading it goes to, or #part) ----------
JUMPS = {
    'tickets': [('Before you book', '#ticket-info'), ('The 2027 calendar', '#calendar'), ('Pick your show', '#pick'), ('Still deciding?', 'Still deciding?')],
    'getting-here': [('Key places', 'Key places'), ('Arriving', 'How arrival works'), ('Parking', 'Parking at IWM'), ('Plan your route', 'How to get to'), ('Questions', 'Travel questions')],
    'where-to-watch': [('Compare the spots', 'Where to watch, on the map'), ("Photo points in 3D", '#photoMap'), ('More for your spot', 'More for your spot')],
    'on-the-day': [('Get ready', 'Get ready for the day'), ('Important information', '#important'), ('Day planner', '#dayplan')],
    'where-to-stay': [('Find a place', '#stayFind'), ('Before you book', '#staytips')],
    'sun-and-light': [('Sun direction in 3D', 'Sun direction'), ('Sun at each show', 'The sun at each'), ('Wind on the runway', 'Wind on the')],
    'food-and-facilities': [('What you can bring', '#gtk'), ('Food and drink', '#food'), ('Shuttle', "Duxford's own shuttle"), ('What to expect', 'What to expect'), ('Food vans', 'Food vans'), ('Accessibility', '#access')],
    'photography': [('Sun dial', '#sunDial'), ('Duxford in 3D', '#duxford3d'), ('Choose what you need', '#phChoose'), ('Get creative', '#creative')],
    'things-to-do': [('The museum', '#museum'), ("What's inside", '#inside'), ('More to do', 'More to do'), ('Make a weekend of it', '#weekend')],
    'kids-corner': [('Planes to spot', 'Planes you might'), ('More to find', 'More things'), ('Quiz', 'Pip’s plane quiz'), ('Games', 'Games to play'), ('For grown-ups', 'For grown-ups')],
}

# ---------- overview extras ----------
ROLL = ['sallyb', 'takeoff', 'trio', 'p40_under', 'cockpit', 'spitfire_over', 'dakota']   # his photos, in a row you can swipe
FAQS = ['What time should I get there?', 'Is my museum entry included?', 'Can I bring my own food?', 'Can I bring chairs and a blanket?', 'Can I bring my dog?', 'Is there a cashpoint?']  # answers come from Help on show days

# The AI pictures on the live page stay (Jack, 29 Dec 2026)


# ---------- the 3D airfield cutout ----------
SUN_MAP = 'duxford'                 # sun-map/duxford.json holds the camera, spots and cut line, sun-map/duxford-0 to 5.webp the pictures
SUN_LINK = SUN_URL + '#shows'       # the 3D page's list of shows, where Duxford is first

# ---------- Things to do. Checked on IWM's own museum pages on 29 December 2026 ----------
MUSEUM = [
    ('Hangar 1', 'plane', '#32B4AF', "Concorde 101, an Avro Vulcan, a Handley Page Victor and a Short Sunderland are all in here. Concorde is normally open from 10:30 to 15:00. The Visit Planning Point is here too, so it's a good place to start."),
    ('American Air Museum', 'star', '#D74949', "You can stand under a giant B-52, get close to a B-17 and see the only SR-71 Blackbird on display outside the USA. It's included in your ticket."),
    ('Hangar 4: Battle of Britain', 'eye', '#6950A1', "Two Hurricanes, a Spitfire and a crash landed Messerschmitt, in a hangar that Duxford's fighter squadrons used during the battle."),
    ('The wartime rooms', 'clock', '#00A6E2', "Take a seat for a D-Day briefing in the Pilots' Briefing Room, then see the Operations Room as it was on 15 September 1940."),
    ('Hangar 3: Working Airfield', 'pin', '#F2B233', "This one is full of aircraft that still fly, with engineers looking after them. Some may be out on the day, which is a good sign on a show day."),
    ('Hangar 5: Conservation in Action', 'dial', '#32B4AF', "See an Avro Shackleton and a rare Crusader II tank being restored. The team normally work Monday to Friday, 10:00 to 15:00, so it may be quieter on a weekend."),
]
MUSEUM_NOTE = ("The museum is changing over the next few years, and IWM hopes to open new Second World War exhibitions in Hangars 3 and 4 in 2027 and 2028. Aircraft can move and hangars can close, "
               'so I would check <a href="https://www.iwm.org.uk/visits/iwm-duxford/whats-here" target="_blank" rel="noopener">what\'s open on the IWM website</a> before you go.')
NEARBY_NOTE = 'If you are staying over, these are all worth a look. Opening days change through the year, so please check each website first.'
NEARBY = [
    ('Cambridge American Cemetery', 'star', 'Free to visit, three miles west of Cambridge', 'https://www.abmc.gov/plan/plan-your-visit-to-cambridge-american-cemetery/'),
    ('Shuttleworth, Old Warden', 'plane', 'Historic aircraft in Bedfordshire, with its own air shows', 'https://www.shuttleworth.org/explore/the-collection/'),
    ('Audley End House and Gardens', 'family', 'A grand house, stables and gardens at Saffron Walden', 'https://www.english-heritage.org.uk/visit/places/audley-end-house-and-gardens/'),
    ('Linton Zoo', 'family', 'A family day out at Linton', 'https://www.lintonzoo.com/prices-and-info'),
]


# ---------- Get creative, on Photography ----------
# Sun times are from the page's own table, shutter speeds from Jack's calculator and beginner's guide, spots from his Airshows in 3D
# planner, and the rules on ladders, flash and tripods from IWM. A number in place of words is one of his five ideas on the live page.
CREATE_NOTE = 'Pick your show and the first three change to suit it. After that it is where to stand for each kind of shot, the aircraft on the ground, and what to carry. The settings are starting points, so get a safe, sharp photo first and then have a play.'
CREATE_CARDS = [('The shot to go for', 'formation'), ('Where to stand', 'crowdline'), ('Settings to start with', 'harvard_navy')]
CREATE_SHOWS = [
    ('ve', 'VE Day', [
        "There are up to two hours of flying, so I would pick three shots before you go. One clean side on pass, one banking turn that shows the top of the wings, and one of the aircraft together if they fly as a group.",
        "Crowd line centre is my pick. The flying is from about 14:00 to 16:00, so you get side light for most of it, and the sun comes round behind you at about 15:40. Save your best spot for that last part.",
        "1/320 for your first safe pass, then 1/250 and 1/160 for more propeller blur. Side light can make one half of the aircraft very bright, so check your histogram early on."]),
    ('dday', 'D-Day', [
        "The theme is the Normandy landings. If anything flies in black and white invasion stripes, I would wait for it to bank, as that is when the stripes show best.",
        "I would start at crowd line centre, where the sun comes round behind you at about 15:25. At the Tank Bank it's behind you for all of the flying, so that is a good second spot if it's open.",
        "1/320 to start, then slower. White stripes are easy to overexpose, so zoom in on your first few photos and bring the exposure down a touch if the white has lost its detail."]),
    ('summer', 'Summer Air Show', [
        "This one has the biggest mix, so you can come home with very different photos. I would go for blurred propellers on the warbirds, a frozen pass of anything fast, and close ups from the flightline walk.",
        "Flightline walk first thing, crowd line centre for the start of the flying at about 13:00, then the M11 end from about 15:00, when the sun has come round to your right.",
        "Save two setups on your camera before you leave home. 1/320 for propellers and 1/1250 for jets. Then it's one turn of the dial when the next aircraft is something completely different."]),
    ('americans', 'The Americans', [
        "If there is a polished metal aircraft flying, that is the one I would wait for. It picks up the colour of the sky and the grass, and it looks different on every pass.",
        "I would try the fence by the airliners for taxi shots, as the aircraft pass side on. The sun is behind you there from about 14:25, which is much earlier than at crowd line centre, where it takes until about 15:45.",
        "Bare metal gets very bright in the sun. I would start at 1/320 with the exposure down by about a third of a stop, then check your histogram. In the American Air Museum, open your aperture up and leave the flash off."]),
    ('evening', 'Flying Evening', [
        "This is the one for warm light, smoke and pyrotechnics. I would get a few normal passes early on, then use the last part for sparks, trails and shapes against a darker sky.",
        "The sun is behind you until it sets at about 20:20, so the aircraft catch the warm light from your side. The last 40 minutes or so of flying are after sunset. I would stay near the centre and leave some space in the frame for the smoke.",
        "Start at 1/320, then go down to 1/160 as the light drops, and let the ISO go above 1250. For the pyrotechnics, try 1/60 to 1/30 so the sparks draw a line. Take plenty, as a lot will be soft."]),
    ('bob', 'Battle of Britain', [
        2,
        "Crowd line centre for the Big Wing. Do the flightline walk early, as it closes at about 12:00. You get side light from about 13:35 and the sun is behind you from about 16:10.",
        "For the big formations I would use f/8 so more of the aircraft are sharp, at about 1/320. For a single Spitfire or Hurricane, go down to 1/250 and then 1/160."]),
    ('finale', 'Flying Finale', [
        "October gives you a lower sun, so look for long shadows on the grass and warm light on the side of the aircraft. I would take a wide photo of the airfield at the end of the day too.",
        "Crowd line centre, and stay to the end. It's side light until about 16:25, then the sun is behind you for the last half hour of flying.",
        "1/320 at f/8 to start. The light fades sooner in October, so watch your ISO after 16:00 and open the aperture before you slow the shutter down."]),
]
CREATE_GROUPS = [
    ('Where to stand for each shot', [
        ('Side on pass', 'sallyb', "Crowd line centre, where the display passes run straight in front of you. Start following the aircraft early, press the shutter as it comes level and keep moving after you stop.", '1/320, then 1/250 and 1/160 for propellers. 1/1250 for jets.'),
        ('Top of the wings', 'hurricane_top', "Near the centre, or down at the M11 end, where aircraft sweep round the end of the display line. The top shows as they turn, so wait for the bank and don't use it all up on the flat pass.", '1/320 to 1/500 for propellers, short bursts of three to five.'),
        ('Take offs', 'catalina_takeoff', 1, '1/320 to begin with. It works best when runway 24 is in use, and after about 15:00 for the light.'),
        ('Taxiing past', 'wildcat_side', "The fence by the airliners gives you a side on view, and the front of the control tower gives you a closer one. Look for a wave from the pilot, and leave space in front of the aircraft.", '1/160 or slower, as they are moving slowly and you want the propeller to blur.'),
        ('Propeller blur', 'beech_pan', 0, 'Shutter priority, stabilisation in panning mode. In bright sun you may need an ND filter.'),
        ('Formations', 'trio', "Stay near the centre and zoom out before they arrive, so you aren't cutting off a wing tip. Wait until the gaps between the aircraft look even, then take a short burst.", '1/320 at f/8, with a few focus points on the lead aircraft.'),
    ]),
    ('The static and the flightline', [
        ('Get there first', 'biplanes', "The flightline walk is on at the Summer and Battle of Britain Air Shows, in the morning only. I would go as soon as it opens, when the light is lower and there are fewer people between the aircraft.", 'Aperture priority, f/7.1 to f/11, with a 24 to 70mm or your phone.'),
        ('Get down low', 'chipmunk_low', 'Kneel down and the aircraft looks bigger, with sky behind it in place of barriers and bins. Move a step left or right until the background is clean. Try including the hangars or the control tower now and then, so the photo says Duxford.', 'f/8, and focus on the nose or the nearest propeller blade.'),
        ('Go in close', 'cockpit', "Cockpits, nose art, rivets, exhaust stains and hands at work all tell the story. Take one wide photo, then three close ones of the same aircraft, and they make a lovely set.", 'f/4 to f/5.6 to soften what is behind.'),
        ('Inside the hangars', 'tornado', "A good plan around midday, when the crowd line is looking into the sun. Look for an aircraft near the doors, where the daylight comes in from one side. IWM doesn't allow flash or tripods in the hangars.", 'Widest aperture you have, and let the ISO go up.'),
        ('Include the people', 'crowd', "Crews getting ready, families on blankets, a pilot walking out. Take a wide shot with the crowd in front and the aircraft behind, as it shows what the day felt like.", '1/250 at f/5.6 is a good place to start.'),
        ('Backlit shapes', 'backlit', "From late morning to about 13:30 the sun is in front of you. That is hard for normal photos, but great for silhouettes and smoke. Look for a clean shape against the bright sky, and keep the sun itself well outside the frame.", 'Exposure down one or two stops for a silhouette. Never point a long lens at the sun or look at it through the viewfinder.'),
    ]),
    ('Light or heavy setup', [
        ('Travelling light', 'light_kit', "One camera, a 100 to 400mm and a small standard zoom or your phone. It suits the train and shuttle, and you can move from the flightline to the centre and then the M11 end as the light changes.", 'Bring two spare batteries, two cards, a cloth and a rain cover, all in one backpack.'),
        ('Heavy setup', 'heavy_kit', "Two cameras, with a 500 or 600mm on one and a 24 to 70mm or 70 to 200mm on the other. It's better by car. Pick one spot and stay put, as moving through a big crowd with it isn't fun.", 'Add a monopod, a double harness and a groundsheet for the bag.'),
        ('Whatever you bring', 'ai_night', "A folding chair, water, sun cream, ear defenders and a waterproof. Stepladders and stools aren't allowed at Duxford, even at the back, and bags are searched on the way in.", 'Back up your old photos, format your cards and charge everything the night before.'),
    ]),
]


# ---------- Duxford in 3D on Photography. Every feature is on Jack's own 3D page ----------
D3_LINE = "Pick your spot, the time and the weather, then watch a pass and see what you'd get through your lens."
D3_WHAT = "A 3D view of Duxford on a show day, with the airfield, the crowd line and the airliners in place. You choose where to stand and when, and it shows you what you'd see from there."
D3_WHO = "Photographers planning a shot, families working out where to sit, and anyone who has never been to an air show and wants to see what it's like first."
D3_FEATURES = [
    ('pin', 'Four places to stand', 'Crowd line centre, the east end, the airliners and the Tank Bank'),
    ('sun', 'The sun for each 2027 show', 'Into the sun, side light or behind you, at any time of day'),
    ('camera', 'Try different lenses', 'See how much of the frame the aircraft fills'),
    ('plane', 'Flying and on the ground', 'Watch a pass, fly alongside, or look round one close up'),
    ('wind', 'Weather and runway', 'Bring the cloud down, or change the wind and the runway in use'),
    ('list', "What's where", 'Toilets, water, food, first aid and parking, with walking times'),
]
D3_NOTE = "It's a planning guide, not an official plan. The aircraft are examples, not the 2027 line-up, and the layout follows the 2025 show, so it may change. The button opens my list of shows, and Duxford is the first one."


# ---------- Accessibility and needs, on On the day. From IWM's air show page (its own date: 11 December 2026) and its Duxford
# access page, both read on 29 December 2026. The free carer ticket is from Jack's own page, checked 3 November 2026 ----------
ACCESS_NOTE = "This is for the two Big Air Shows in June and September, unless it says otherwise. Things can change, so please look at IWM's website again before you travel."
ACCESS = [
    ('Blue Badge parking', 'pin', '#1F4FA0', "Book an accessible parking space when you buy your ticket, and bring your Blue Badge. It has its own area, signposted as you get close, with extra facilities and staff to help."),
    ('Getting about', 'swap', '#00A6E2', "A shuttle bus with wheelchair access runs from the accessible parking to the showground. The site is about a mile from end to end and mostly flat, but it is a mix of tarmac and grass."),
    ('Scooters and wheelchairs', 'chair', '#6950A1', "You can book an electric scooter for £40 or a manual wheelchair for £20 through Event Mobility. I would book before you travel, not on the day."),
    ('Where to watch', 'eye', '#D74949', "There is a wheelchair viewing area for you and your personal assistant. The flightline walk is on level tarmac, and it's open from 09:15 to 12:00."),
    ('Toilets', 'info', '#32B4AF', "The viewing area has a Mobiloo with an accessible toilet and changing facilities. The Changing Places toilet is in Hangar 1, with a hoist and a shower. It needs a Radar key, and staff can lend you one."),
    ('Quiet spaces and noise', 'ear', '#F2B233', "The Accessible Quiet Zone is on the grass behind the American Air Museum, away from the crowd line, and you can still see the flying. There is also an indoor Quiet Room behind the 19 Squadron Restaurant."),
    ('Sensory backpacks', 'star', '#32B4AF', "Free to borrow from the Visitor Centre or Hangar 1. Each one has ear defenders, a sunflower lanyard, fidget toys, a magnifying glass and reading overlays."),
    ('Hearing and sight', 'question', '#00A6E2', "There are induction loops in the Visitor Centre, Hangar 1 and the American Air Museum. Some museum films have British Sign Language, most have subtitles, and Hangars 4 and 5 have large print guides."),
    ('Assistance dogs', 'paw', '#6950A1', "Trained assistance dogs are welcome, and there are water bowls at the Visitor Centre. A harness or ID helps staff but isn't a must. If you are bringing more than one, contact IWM first."),
    ('Carer tickets', 'ticket', '#D74949', "Disabled visitors can bring a carer free of charge. Book the carer ticket at the same time as your own, and bring your documentation with you, dated within the last two years."),
    ('Lifts and seats', 'list', '#F2B233', "Hangar 1 has two wheelchair accessible lifts and the Ops Block has one. Seating around the site is limited, so I would bring a folding chair. There are accessible picnic benches by the cafés."),
    ('Ask for help', 'phone', '#1F4FA0', "Any IWM volunteer or member of staff can point you the right way on the day. Before you go, you can call IWM on 020 7091 3067, Monday to Friday, 09:00 to 17:00."),
]
ACCESS_SMALL = "The Flying Days, Flying Evening and Flying Finale follow IWM's normal museum access. There are 19 Blue Badge bays in the car park, a free site vehicle on request with room for a manual wheelchair, and free wheelchairs and scooters to borrow. There aren't many, so I would book one ahead."
ACCESS_LINKS = [('IWM air show accessibility', 'https://www.iwm.org.uk/airshows/accessibility'), ('IWM Duxford accessibility', 'https://www.iwm.org.uk/visits/iwm-duxford/accessibility'),
                ('Scooter and wheelchair hire, Summer', 'https://www.eventmobility.org.uk/duxford-summer-air-show'), ('Scooter and wheelchair hire, Battle of Britain', 'https://www.eventmobility.org.uk/duxford-battle-of-britain-air-show')]


# ---------- Important information, on On the day. From IWM's advice for on the day page, read on 29 December 2026. The used ticket rule,
# the no refund rule and the meeting point tip are already on Jack's page ----------
IMPORTANT_URL = 'https://www.iwm.org.uk/airshows/advice-for-on-the-day'
IMPORTANT_NOTE = "IWM's advice for the two Big Air Shows, with my own tips added. Rules can change, so please check their page before you set off."
IMPORTANT = [
    ('Arriving', 'clock', '#32B4AF', "IWM advises getting there before 11:00. Expect queues on the roads, when you park, and on the walk to and from the showground, so I would leave more time than your sat nav says."),
    ('Your ticket', 'ticket', '#D74949', "It covers the museum, the showground, the flightline before the flying, and the free shuttle buses. Parking is separate. A used ticket is refused at the gate, so plan to stay in once you're through."),
    ('What to bring', 'list', '#6950A1', "A folding chair or blanket, a refillable water bottle, a waterproof and sun cream. Picnics are welcome, and a windbreak is fine if it's secured and not right by the barriers."),
    ('What to leave at home', 'info', '#D74949', "Barbecues, gazebos, large tents, stepladders, stools, drones, children's scooters, balls, balloons, replica weapons, art supplies and banners. Pets too, even in the car park."),
    ('Paying for things', 'star', '#F2B233', "There's no cashpoint, and some traders only take cash. The shops by the control tower and the American Air Museum only take cards, so bring both. Programmes are £10 on the day, or £8 with your ticket."),
    ('Phone and Wi-Fi', 'phone', '#00A6E2', "The free Wi-Fi is in and around the main buildings, and it slows down with the crowds. I would download your tickets before you leave home and bring a power bank."),
    ('If the weather turns', 'wind', '#1F4FA0', "Wind and low cloud can change or shorten the flying. The hangars are the best shelter. There are no refunds if a show is called off because of the weather, so check the forecast below."),
    ('While you wait', 'family', '#32B4AF', "The 2026 Summer Air Show had free fairground rides, face painting, live music and living history groups. The 2027 list isn't out yet. Going inside the airliners costs extra."),
    ('If something goes wrong', 'question', '#6950A1', "Find the nearest steward or member of IWM staff, and call 999 in an emergency. Agree a meeting point when you arrive, and write your number on younger children's wrists."),
]


# ---------- Where to stay: tips under the list. Nothing here is a new fact, it is all from other parts of the guide ----------
STAY_TIPS = [
    ('Book early', 'calendar', '#D74949', 'Rooms and pitches near Duxford go quickly for the Big Air Shows in June and September. I would book as soon as you have your tickets, and pick one you can cancel if you can.'),
    ('Coming by train', 'swap', '#6950A1', "Stay near Cambridge station and you can walk to the free shuttle, which runs at the two Big Air Shows. That saves you a parking permit too."),
    ('Coming by car', 'pin', '#1F4FA0', "Whittlesford and Hinxton are the closest places on my list, between 1.5 and 2.3 miles away. You can be in the queue early, before the M11 gets busy."),
    ('Flying Evening', 'moon', '#F2B233', "The site closes at 21:30, so a room nearby means you can enjoy the sunset flying without a long drive home in the dark."),
    ('Camping', 'tent', '#32B4AF', "Check the site takes your tent, caravan or motorhome, what time you can arrive, and if there's electric hook up. The small sites fill up first."),
    ('Check the distance', 'info', '#00A6E2', "The miles here are in a straight line from the museum, so the drive will be a bit further. Look at the route on a map before you book."),
]


# ---------- what build.py and event.js need to know, so they can serve any show ----------
CAL_TITLE = 'The 2027 calendar'
CAL = {'page': 'tickets', 'to': 'calendar', 'pick': True}     # where the calendar boxes and the countdown lead
TRAIN = ['Every train into Cambridge, with live times', 'Any changes on the way', 'The free shuttle you are likely to catch']
FACTS = None   # colours and icons for Key places on Getting here. None is the Duxford set
STAY_KINDS = [('Campsites', 'camp', '#32B4AF', 'Campsite'), ('Inns and local hotels', 'b&b', '#6950A1', 'Inn or local hotel'), ('Hotel chains', '.', '#D74949', 'Hotel chain')]
SUN_END = '<section class="ph-sec" id="phShows"'
IDEAS = 5
INSIDE_TITLE, MUSEUM_NOTE_TITLE, WEEKEND_TITLE = "What's inside", 'Check before you go round', 'Make a weekend of it'
IMPORTANT_LINK, ACCESS_SMALL_TITLE = 'IWM advice for on the day', 'At the smaller shows'
D3_TITLE, D3_HEAD, D3_ALT = 'Duxford in 3D', 'Stand on the crowd line', 'Duxford in the 3D view, with airliners, stalls and the crowd beside the runway'


# ---------- Weather, What to pack and Getting home ----------
WEATHER_TITLE = 'What the weather does to the flying'
WEATHER = [
    ('Low cloud', 'eye', '#6950A1', "Displays need room above them, so low cloud can mean a flatter routine or a gap in the programme. It can clear, so I wouldn't leave at the first grey spell."),
    ('Wind', 'wind', '#D74949', 'Historic aircraft are sensitive to wind, especially across the runway. If the wind is strong, the older and lighter types are the first to stay on the ground.'),
    ('Rain', 'rain', '#00A6E2', 'A shower may only delay things. The hangars are the best shelter on site, and there is plenty to see in them while you wait.'),
    ('Sun', 'sun', '#F2B233', "It's an open airfield with very little shade. Sun cream, a hat and water matter as much as a coat, even on a cloudy day."),
]
WEATHER_NOTE = "The pilots and organisers decide what flies on the day. There are no refunds if a show is called off because of the weather."
RAINY = 'https://www.ukairshowguide.co.uk/airshow-rainy-day-plan'
PACK_NOTE = ("What to leave at home", "Barbecues, gazebos, large tents, stepladders, stools and drones aren't allowed at the Big Air Shows, and nor are pets. Bags are searched on the way in, so the less you bring the quicker it is.")
HOME_TITLE = 'Making it easier'
HOME = [
    ('Go early or stay late', 'clock', '#32B4AF', "It's very common to queue out of the car parks and back onto the M11. Either leave before the flying ends, or stay and look round the static displays and museum while it clears."),
    ('Remember where you parked', 'pin', '#6950A1', "Take a photo of your row and anything tall nearby before you walk away. Fields look very different at the end of the day."),
    ('Using the shuttle', 'swap', '#D74949', 'The free shuttle runs back to Cambridge at the two Big Air Shows. Expect a queue straight after the last display, so leave a gap before your train.'),
    ('Have a drink and a snack left', 'cup', '#F2B233', 'You could be sitting in the car for a while. Keep some water back, and make sure everyone goes to the toilet before you set off.'),
]
HOME_LINK = 'https://www.ukairshowguide.co.uk/getting-home-from-an-airshow'


# ---------- his own photos in a grid, by page (Jack, 29 Dec 2026: static for Cosford and Duxford, flying for Eastbourne) ----------
PHOTOS.update({k: ('duxford-event-pages-src/photos-duxford/' + k + '.webp', alt, '50% 50%', '50% 50%') for k, alt in [
    ('g-trident', 'A Trident airliner on the tarmac with steps at its door'),
    ('g-york', 'A silver and red Avro York airliner parked by a hangar'),
    ('g-radial', 'A radial engine with its cover off inside a hangar'),
    ('g-phantom', 'A Phantom jet half in shadow inside a hangar'),
    ('g-american', 'A Thunderbolt hanging above other aircraft in front of tall windows'),
    ('g-nose', 'The nose and canopy of a jet head on in a dark hangar'),
    ('g-canopy', 'The canopy and roundel of a silver jet in a hangar'),
    ('g-cockpit', 'The open cockpit of a Spitfire on the grass'),
    ('g-spinner', 'The red spinner and exhausts of a blue Spitfire'),
    ('g-trainer', 'A silver trainer with yellow bands parked on the grass'),
    ('g-prop', 'A propeller and red engine cowling against dark cloud'),
    ('g-harvard', 'A Harvard in US Navy markings with a yellow and black checked nose'),
    ('g-spitfire', 'A Spitfire on the grass with its propeller turning'),
]})
GALLERY = {
    'things-to-do': ('My photos from round the museum', ['g-phantom', 'g-trident', 'g-american', 'g-radial', 'g-nose', 'g-york']),
    'flightline-walk': ('My photos from up close', ['g-spinner', 'g-cockpit', 'g-harvard', 'g-spitfire', 'g-prop', 'g-trainer']),
}

# ---------- where to stay on a map (stay-map/). Run python3 stay-map/make_map.py duxford after changing a town
STAY_MID = 'The airfield'
STAY_LINE = 'Every place I could pin down, with the airfield in the middle. Tap a town to see where you can stay there, or start with what matters most to you.'
STAY_BASES = [   # town, what it is good for, and the places there
    ('Whittlesford', "The closest one on my map. It's by junction 10 of the M11 and Whittlesford Parkway station.", ['B&B Hotel Cambridge South']),
    ('Cambridge', 'The most choice, and a free shuttle bus runs from Cambridge station for the Summer and Battle of Britain Air Shows.', ['Travelodge Cambridge Central', 'Clayton Hotel Cambridge', 'ibis Cambridge Central Station', 'Holiday Inn Express Cambridge', 'Premier Inn Cambridge City Centre']),
    ('Little Abington', "On the A11, so it works well if you're coming from the east.", ['Travelodge Cambridge Fourwentways']),
    ('Saffron Walden', "Handy if you're coming up from the south and you'd like a town to come back to.", ['Premier Inn Saffron Walden']),
    ('Great Shelford', 'A Camping and Caravanning Club site between Duxford and Cambridge.', ['Cambridge Camping and Caravanning Club Site']),
    ('Shepreth', 'The closest campsite on my map.', ['Shepreth Mill Camping and Caravan Site']),
    ('Chrishall', 'A village inn south of the airfield.', ['The Red Cow, Chrishall']),
    ('Fulbourn', 'A small campsite on the Cambridge side.', ['Bounds Certificated Site']),
    ('Comberton', 'A touring park west of Cambridge.', ['Highfield Farm Touring Park']),
    ('North Cambridge', "By the A14, so it's handy if you're coming down from the north. Gayton Farm is just outside, in Horningsea.", ['Travelodge Cambridge Orchard Park', 'Premier Inn Cambridge (A14 J32)', 'Holiday Inn Cambridge', 'Gayton Farm']),
    ('Cambourne', "On the A428, if you're coming from the west.", ['Holiday Inn Express Cambridge West, Cambourne']),
    ('Cottenham', 'The furthest one on my map, north of Cambridge.', ['The Orchard at Fen End Farm']),
]
STAY_PICKS = [('I want the free shuttle', 'Cambridge'), ('I want to be closest', 'Whittlesford'), ("I'm bringing a tent", 'Shepreth'), ("I'm coming from the north", 'North Cambridge'), ("I'm coming from the south", 'Saffron Walden'), ("I'm coming from the east", 'Little Abington')]
STAY_SHOWS = [('Flying Days, 8 May, 5 June and 30 July', 'The flying finishes at about 16:00'), ('Summer Air Show, 19 and 20 June', 'The flying finishes at about 17:30'), ('Flying Evening, 14 August', 'The flying finishes at about 21:00'), ('Battle of Britain Air Show, 11 and 12 September', 'The flying finishes at about 17:30'), ('Flying Finale, 2 October', 'The flying finishes at about 17:00')]
STAY_ASK = ('Which event are you going to?', 'Pick an event')
STAY_OFF = "The two Red Lions, The British Queen and The Secret Garden are only in the list below, as I couldn't confirm exactly where they are."
JUMPS = dict(JUMPS, **{'where-to-stay': [('Pick a base', '#stayMap')] + [j for j in JUMPS['where-to-stay'] if j[1] != '#stayMap']})
# ---------- end of the map

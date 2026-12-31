"""Everything about Eastbourne (Airbourne), the first seafront feature page. show.py has the notes on what each block does.

Build with: python3 build.py eastbourne

Facts are from Jack's live page, visiteastbourne.com/airshow, and each place's own website. The 2027 dates, free entry and Bandstand seats
are confirmed. Times, prices, access and road closures are the 2026 ones, and say so."""
from show import PHOTOS as _D, SUN_URL, HUB_URL

SHOW = 'Eastbourne Airshow'
PATH = 'eastbourneairshow'
PLACE = 'Eastbourne'
SOURCE = 'previews/duxford-event-pages-src/live-eastbourne.html'
OUTPUT = 'previews/eastbourne-event-pages.html'
SITE_HEADER = True
KEEP_REMOVED = False
OFFICIAL = 'https://www.visiteastbourne.com/airshow'

_IMG = 'https://jskedge1.github.io/airshow-pages/camping-layout/img/'
_OWN = 'duxford-event-pages-src/photos-eastbourne/'
PHOTOS = {k: _D[k] for k in ('campsite', 'light_kit', 'heavy_kit', 'trolley', 'f16_pan', 'spitfire_pan', 'weather_jet', 'day_pack')}
PHOTOS.update({k: v for k, v in _D.items() if k.startswith('ai_')})
PHOTOS.update({
    'fish_chips': ('https://jskedge1.github.io/airshow-pages/guide-img/food-fish-and-chips.jpg', 'A trader handing over a tray of fish and chips from a food van', '50% 40%', '50% 40%'),
    'formation': (_IMG + 'p-510143e6da452a.webp', 'Battle of Britain Memorial Flight Dakota flanked by two Spitfires', '50% 50%', '50% 50%'),
    'dakota': (_IMG + 'p-98e89b7ba91a9a.webp', 'A Battle of Britain Memorial Flight Dakota flying past', '50% 50%', '50% 50%'),
    'spitfire': (_IMG + 'p-ead53e6b3012ce.webp', 'A Spitfire banking overhead to show the tops of its wings', '50% 50%', '50% 50%'),
    'b17side': (_IMG + 'p-3fbc63570a6230.webp', 'The B-17 Sally B flying along the display line', '50% 50%', '50% 50%'),
    'b17under': (_IMG + 'p-c80cca756b4cb0.webp', 'The B-17 Sally B banking to show its four engines', '50% 50%', '50% 50%'),
    'typhoon': (_IMG + 'p-519a2419be8c6f.webp', 'An RAF Typhoon climbing away in full afterburner', '50% 50%', '50% 50%'),
    'tracker': (_IMG + 'p-51c409d7a84e67.webp', 'A red and white French Tracker trailing smoke', '50% 50%', '50% 50%'),
    'beachy': (_IMG + 'p-69a7b19ce5c4ad.webp', 'The view from Beachy Head over Eastbourne, the pier and the bay', '50% 60%', '50% 60%'),
    'pier': (_IMG + 'p-d0d8badd8650b4.webp', 'The view from Eastbourne Pier looking west along the seafront', '50% 55%', '60% 55%'),
    'beach': (_IMG + 'p-30a800e8fb6610.webp', 'A busy shingle beach and promenade on airshow day', '50% 70%', '50% 70%'),
    'prom': (_IMG + 'p-712d4e468bd85c.webp', 'Crowds along the promenade railings, looking towards Beachy Head', '60% 65%', '70% 65%'),
    'wildcat': (_IMG + 'p-a257ef918074dd.webp', 'A Royal Navy Wildcat helicopter banking hard', '50% 50%', '50% 50%'),
    'stalls': (_IMG + 'p-7eb75898828c56.webp', 'Families eating at picnic benches in front of food trucks and stalls', '50% 50%', '50% 50%'),
    # his own photos from Eastbourne in 2023, 2024 and 2026, copied small into photos-eastbourne/
    'lighthouse': (_OWN + 'lighthouse.webp', 'The red and white Beachy Head lighthouse beside the chalk cliffs', '40% 60%', '20% 60%'),
    'lanc_typhoon': (_OWN + 'lanc-typhoon.webp', 'A Lancaster bomber and a Typhoon jet flying together over the sea', '50% 50%', '50% 50%'),
    'mustang_spit': (_OWN + 'mustang-spitfire.webp', 'A Mustang and a Spitfire flying together over the sea', '50% 50%', '55% 50%'),
    'blue_smoke': (_OWN + 'blue-smoke.webp', 'A red aerobatic aircraft trailing thick blue smoke across the bay', '60% 50%', '75% 50%'),
    'reds_five': (_OWN + 'reds-five.webp', 'Five Red Arrows Hawks in close formation', '50% 50%', '55% 50%'),
    'red_single': (_OWN + 'red-single.webp', 'A Red Arrows Hawk banking to show its white arrow markings', '50% 50%', '50% 50%'),
    'reds_nine': (_OWN + 'reds-nine.webp', 'Nine Red Arrows Hawks in a diamond formation against a blue sky', '50% 45%', '50% 45%'),
    'b17_front': (_OWN + 'b17-front.webp', 'The B-17 Sally B head on with four propellers turning', '50% 50%', '50% 50%'),
    'lancaster': (_OWN + 'lancaster.webp', 'A Lancaster bomber flying past side on', '50% 50%', '50% 50%'),
    'bronco': (_OWN + 'bronco.webp', 'An OV-10 Bronco turning to show its twin tail booms', '50% 50%', '50% 50%'),
    'beech': (_OWN + 'beech.webp', 'A dark blue Beech 18 banking to show the underside of its wings', '50% 50%', '50% 50%'),
})

VIEWS = [
    dict(id='overview', nav='Overview', title='Eastbourne Airshow', panels=['overview'], photo='formation', intro='hero',
         tile=('Overview', ''), next=[], callout=('Free to watch, 12 to 15 August 2027', 'Plan your days', '#your-days')),
    dict(id='your-days', nav='Your days', title='Your days', panels=['days'], photo='reds_five',
         intro='=Four days of flying, and it is free to watch every one of them.|You don’t have to come for all of it. Tell me how long you’re staying and what you enjoy, and I’ll sketch out your days.',
         tile=('Your days', 'All four days, which one to pick, and a plan for a short break by the sea.'),
         related=['quick-checker', 'compare-shows', 'show-scores'], next=['getting-here', 'where-to-stay'],
         callout=('Bandstand seats for 2027 are on sale', 'Official seating page', OFFICIAL + '/be-a-vip/seating')),
    dict(id='getting-here', nav='Getting here', title='Getting here', panels=['travel'], photo='ai_station', intro='=Trains, buses, car parks and the seafront road closures, all in one place.',
         tile=('Getting here', 'Trains, buses, car parks and the seafront road closures.'), next=['on-the-day', 'where-to-watch']),
    dict(id='line-up', nav='Line-up', title='Aircraft line-up', panels=['lineup'], photo='tracker',
         intro="=The 2027 line-up isn't out yet, so this is the 2026 one to give you an idea.|Displays usually get announced each spring, and I'll add them here as they are. Aircraft can change right up to show day.",
         tile=('Aircraft line-up', 'The 2026 line-up to give you an idea, until 2027 is announced.'), next=['photography', 'where-to-watch']),
    dict(id='where-to-watch', nav='Where to watch', title='Where to watch', panels=['watch'], photo='prom', intro='watch',
         tile=('Where to watch', 'The beach, the lawns, the prom or the cliffs, compared, with a map for photographers.'), next=['photography', 'getting-here']),
    dict(id='photography', nav='Photography', title='Photography at Eastbourne', panels=['photo'], photo='mustang_spit',
         intro='=You’re looking out over the sea here, and the sun is in front of you until early afternoon.|This section shows when the light comes round, where to stand for it, and the settings I would start with.',
         tile=('Photography', 'When the light comes round, settings for what is flying, and what to bring.'), next=['getting-here', 'food-and-facilities'],
         callout=('See where the sun will be before you go', 'Use the sun dial', '#photography', 'sunDial')),
    dict(id='on-the-day', nav='On the day', title='On the day', panels=['timeline'], photo='beach',
         intro="=All the important information for show day in one place, from what to bring and access to the weather, the tides and what to do if something goes wrong.|Answer five quick questions and I'll put together a personal plan for you to print or save.",
         callout=('Know your day already?', 'Make my day plan', '#on-the-day', 'dayplan'),
         tile=('On the day', 'Your day planner, the live weather and tides, food, facilities and help.'),
         related=['how-the-day-runs', 'food-and-facilities', 'help-on-the-day'], next=['where-to-watch', 'getting-here']),
    dict(id='seafront', nav='Seafront', title='The seafront', panels=['seafront'], photo='blue_smoke',
         intro='=Airbourne is a seaside show, and that changes a lot about how you plan your day.|The tide, the shingle, the sea breeze and the mist rolling in off the Channel all play a part. Have a look round it in 3D before you pick your pitch.',
         callout=('See the tide come in and out', 'Open the 3D seafront', '#seafront', 'beach3d'),
         tile=('The seafront', 'The whole seafront in 3D, the tides on each show day, and a map to pick your pitch.'), next=['photography', 'getting-here']),
    dict(id='where-to-stay', nav='Where to stay', title='Where to stay', panels=['stay'], photo='ai_hotel', intro='stay',
         tile=('Where to stay', 'Hotels near the seafront, budget chains and campsites.'), next=['getting-here', 'things-to-do']),
    dict(id='things-to-do', nav='Things to do', title='Things to do', panels=[], photo='lighthouse',
         intro="=There's plenty to do besides the flying, from the showground on the Western Lawns to the cliffs at Beachy Head.",
         tile=('Things to do', "The showground, Kids' Corner, and ideas for a longer stay."),
         related=['kids-corner'], next=['line-up', 'where-to-stay']),
    # sub pages
    dict(id='sun-and-light', parent='photography', title='Sun and light', panels=[], photo='lanc_typhoon', intro='=When the sun comes round at each spot on the seafront, and what sea haze does to your photos.',
         tile=('Sun and light', 'When the sun comes round at each spot.'), next=['camera-settings', 'where-to-watch']),
    dict(id='camera-settings', parent='photography', title='Camera settings', panels=[], photo='typhoon', intro='section:phCalc',
         tile=('Camera settings', 'A starting point for the aircraft and the weather.'), next=['kit-and-checklists', 'sun-and-light']),
    dict(id='kit-and-checklists', parent='photography', title='Kit and checklists', panels=[], photo='ai_bigbag', intro='section:phKit',
         tile=('Kit and checklists', 'A kit planner, two lists to tick off, and a copy to print.'), next=['camera-settings', 'seafront']),
    dict(id='quick-checker', parent='your-days', title='Quick checker', panels=['matchcheck'], photo='ai_family', intro='part:check',
         tile=('Quick checker', 'Six quick questions to see if this show suits your group.'), next=['your-days', 'getting-here']),
    dict(id='compare-shows', parent='your-days', title='How it compares', panels=['compare'], photo='dakota', intro='part:cmp',
         tile=('How it compares', 'Eastbourne next to three shows people often weigh it up against.'), next=['your-days', 'line-up']),
    dict(id='show-scores', parent='your-days', title='How it scores', panels=['scores'], photo='spitfire', intro='part:score',
         tile=('How it scores', 'My rating out of five for each part of the day.'), next=['your-days', 'line-up']),
    dict(id='how-the-day-runs', parent='on-the-day', title='How the day runs', panels=['dayruns'], photo='wildcat', intro='part:day',
         tile=('How the day runs', 'From a quiet seafront in the morning to the end of the flying.'), next=['on-the-day', 'getting-here']),
    dict(id='help-on-the-day', parent='on-the-day', title='Help on show days', panels=['help'], photo='red_single', intro='help',
         tile=('Help on show days', 'What to do if something goes wrong, and quick answers.'), next=['on-the-day', 'getting-here']),
    dict(id='food-and-facilities', parent='on-the-day', title='Food and facilities', panels=['facilities'], photo='ai_burgers', intro='facilities',
         tile=('Food and facilities', 'Food, toilets, accessibility and what you can bring.'), next=['on-the-day', 'where-to-watch']),
    dict(id='kids-corner', parent='things-to-do', title="Kids' Corner", panels=['kids'], photo='ai_ears', hero=False, intro='',
         tile=("Kids' Corner", 'A spotting mission for children, and tips for a family day.'), next=['things-to-do', 'on-the-day']),
]
# Pages that used to be buried inside On the day, Getting here and The seafront
VIEWS += [
    dict(id='accessibility', parent='on-the-day', title='Accessibility and needs', panels=[], photo='prom', intro='=Parking, toilets, the flat parts of the seafront and who to ask, for anyone who needs a bit more planning.',
         tile=('Accessibility and needs', 'Parking, toilets, flat routes and who to ask.')),
    dict(id='weather', parent='on-the-day', title='Weather and tides', panels=[], photo='ai_rainphoto', intro='=The live forecast and tides for the seafront, and what sea mist and wind do to the flying.',
         tile=('Weather and tides', 'The live forecast, sea mist and wind.')),
    dict(id='what-to-pack', parent='on-the-day', title='What to pack', panels=[], photo='ai_daybag', intro='=A day on the beach needs different kit from a day on an airfield. Tick things off as you pack.',
         tile=('What to pack', 'A list to tick off for a day on the beach.')),
    dict(id='cafes-and-restaurants', parent='on-the-day', title='Cafés and restaurants', panels=[], photo='fish_chips', intro='=Places to eat in town, from the station down to the seafront.',
         tile=('Cafés and restaurants', 'Places to eat in town, near the seafront.')),
    dict(id='getting-home', parent='getting-here', title='Getting home', panels=[], photo='ai_seafront', intro='=The seafront empties all at once, so it helps to know how you are getting home before you go.',
         tile=('Getting home', 'The last trains and buses, and how to beat the queues.')),
]
ORDER = ['overview', 'your-days', 'getting-here', 'where-to-stay', 'line-up', 'where-to-watch', 'seafront', 'photography', 'on-the-day', 'things-to-do']
PARTS = {'on-the-day': ['accessibility', 'weather', 'what-to-pack', 'how-the-day-runs', 'food-and-facilities', 'cafes-and-restaurants', 'help-on-the-day']}
REMOVED_PANELS = {'whatyousee': 'line-up'}

GLANCE = {
    'overview': ('At a glance', [('Dates', 'Thursday 12 to Sunday 15 August 2027'), ('Entry', 'Free, with no ticket needed'),
                                 ('Showground', 'Western Lawns, 10:30 to 17:00 in 2026'), ('Station', 'Eastbourne, a 10 to 15 minute walk')]),
    'your-days': ('What you pay for', [('Watching the show', 'Free, all four days'), ('Bandstand seats', 'On sale now for 2027'), ('Event parking', '£22 or £40 a car booked ahead in 2026'), ('Programme', '£10 in 2026, with the flying times')]),
    'where-to-watch': ('At a glance', [('First time here', 'The Western Lawns'), ('More room', 'Grand Parade, by the Bandstand'), ('Nothing in front of you', 'The beach')]),
    'photography': ('At a glance', [('Best light', 'From about 14:30 on the beach, 15:40 on the lawns'), ('Where to stand', 'The beach below the Western Lawns'),
                                    ('Shutter speed for prop blur', '1/160 to 1/250'), ('Watch out for', 'Sea haze and a very bright sky')]),
    'on-the-day': ('At a glance', [('Showground open', '10:30 to 17:00 in 2026'), ('Flying starts', 'About 13:00, or 11:45 on the Saturday, in 2026'),
                                   ('Live commentary', 'Radio Airbourne, 87.7FM'), ('Cash', 'No cash machines on site, so bring some')]),
}
GLANCE_BIG = {'overview': ('What to know before you plan your day', [('calendar', '#32B4AF'), ('ticket', '#D74949'), ('pin', '#6950A1'), ('swap', '#00A6E2')])}
TICKET_ROWS = []

HUBS_X2 = {'getting-here', 'overview', 'your-days', 'line-up', 'where-to-watch', 'things-to-do', 'on-the-day', 'seafront'}
HUB_PHOTO = {('photography', 'seafront'): 'pier', ('where-to-watch', 'seafront'): 'pier', ('things-to-do', 'seafront'): 'pier'}
HUBS = {
    'overview': ('Extras', [('quick-checker', 'list', 'Does it suit your group?'), ('how-the-day-runs', 'clock', 'From morning to the last display'),
                            ('food-and-facilities', 'cup', 'Food, toilets and access'), ('kids-corner', 'family', 'A spotting mission'),
                            ('camera-settings', 'dial', 'A starting point for any aircraft'), ('help-on-the-day', 'question', 'If something goes wrong')]),
    'your-days': ('Still deciding?', [('quick-checker', 'list', 'Six quick questions'), ('compare-shows', 'eye', 'Next to three other shows'), ('show-scores', 'star', 'My rating out of five')]),
    'line-up': ('More for your day', [('how-the-day-runs', 'clock', 'When things happen'), ('camera-settings', 'dial', 'A starting point for any aircraft'), ('kids-corner', 'family', 'Aircraft to spot, with Pip')]),
    'where-to-watch': ('More for your spot', [('sun-and-light', 'sun', 'When the sun comes round'), ('food-and-facilities', 'cup', 'Food, toilets and access'), ('seafront', 'wind', 'Mist, wind and the beach')]),
    'photography': ('Choose what you need', [('sun-and-light', 'sun', 'When the sun comes round, and haze'), ('camera-settings', 'dial', 'A starting point for any aircraft'),
                                             ('kit-and-checklists', 'list', 'What to pack, and tick off'), ('where-to-watch', 'pin', 'Nine spots on a map', 'Where to stand', 'photoMap'),
                                             ('seafront', 'wind', 'Mist, wind and salt spray'), (HUB_URL, 'camera', 'My guides for any airshow', 'Photography Hub', None)]),
    'getting-here': ('More for your journey', [('getting-home', 'swap', 'Last trains and buses, and the queues'), ('accessibility', 'chair', 'Disabled parking and flat routes'), ('where-to-stay', 'bed', 'Hotels and campsites nearby')]),
    'on-the-day': ('Get ready for the day', [('accessibility', 'chair', 'Parking, toilets and flat routes'), ('weather', 'sun', 'The live forecast and sea mist'), ('what-to-pack', 'list', 'A list to tick off'), ('cafes-and-restaurants', 'cup', 'Places to eat in town'), ('seafront', 'wind', 'High and low tide each day', 'Tides on the show days', 'tides'), ('getting-home', 'swap', 'Last trains and buses'), ('how-the-day-runs', 'clock', 'From morning to the last display'), ('food-and-facilities', 'cup', 'Food, toilets and access'), ('help-on-the-day', 'question', 'If something goes wrong')]),
    'seafront': ('More for a day by the sea', [('weather', 'sun', 'Sea mist, wind and the forecast'), ('cafes-and-restaurants', 'cup', 'Places to eat in town'), ('what-to-pack', 'list', 'A list for a day on the beach')]),
    'things-to-do': ('More to do', [('kids-corner', 'family', 'A spotting mission'), ('photography', 'camera', 'Where to stand, settings and ideas'), ('seafront', 'wind', 'The cliffs, the pier and the beach')]),
}
CREATIVE = []

# Wording that needs putting right on the way over. The live page still has the old words.
REPLACEMENTS = [
    # Eastbourne Borough Council, 22 December 2026: the pier is closed under a prohibition notice until the repairs are done
    ("{id:'pier',short:'The pier',name:'Eastbourne Pier',tag:'Good for families',ll:[50.7664,0.2942],plan:{focus:'both'},\n        text:'<b>Free to walk on,</b> with food, drinks and arcades for the kids. <b>I would get there early if you want the end of the pier,</b> as the west side has a blocked view.',\n        rows:[['Entry','Free'],['Food and drink','On the pier'],['Best spot','The end of the pier'],['Watch out','West side views are blocked']],\n        more:'The clear view of the display line is from the end, and it fills up quickly on show days, so I would claim your space there first, then have a look around. I wouldn’t suggest the west side for photos at all. There’s food and drink on the pier and arcades for the kids, so this will work well if some of your group want a break from the flying without going far.'},",
     "{id:'pier',short:'The pier',name:'Eastbourne Pier',tag:'Closed for repairs',ll:[50.7664,0.2942],\n        text:'<b>The pier is closed at the moment,</b> so please don’t plan to watch from it. In December 2026 the council said it can’t open again until safety repairs are finished, and there’s no date for that yet.',\n        rows:[['Entry','Closed for now'],['Try instead','The beach or the Wish Tower slopes'],['Toilets and food','On the seafront']],\n        more:'If it opens again before the show, the clear view is from the far end, as the west side is blocked. I’ll put it back in here once the council says it’s safe.'},", 1),
    ('like the Bandstand or the pier, and tell a steward',
     'like the Bandstand or the Wish Tower, and tell a steward', 1),
    ('first aid points at the Pier, the Bandstand and the RNLI Museum, and lost persons',
     'first aid points at the Pier, which is closed at the moment, the Bandstand and the RNLI Museum, and lost persons', 1),
    # the forecast covers seven days, not two weeks
    ('Once the 2027 show is within forecast range, about two weeks out,', 'Once the 2027 show is within forecast range, about a week out,', 1),
    # the 2026 fireworks were planned for 21:00 and called off on the night (his own Pick Your Day words)
    ('In 2026 they started at 21:00.', 'In 2026 they were planned for 21:00, but called off because of the weather.', 1),
    # the Redoubt's military museum has closed (visiteastbourne.com/redoubt)
    ('A wander round the town and the Redoubt Fortress.', 'A wander round the town and the Towner art gallery.', 1),
    # a lunchtime arrival on the Saturday comes after the 11:45 start
    ("steps.push([fly-20,'Toilet stop',", "if(fly-20>=at) steps.push([fly-20,'Toilet stop',", 1),
    ("steps.push([fly,'Flying begins',", "if(fly<at) warn.push('In 2026 the flying started at 11:45 on the Saturday, so arriving around lunchtime would mean missing the start.'); else steps.push([fly,'Flying begins',", 1),
    ('&pound;10, with a free pin badge while stocks last. Sales help keep the show free.', 'It was &pound;10 in 2026, with a free pin badge while stocks lasted. Sales help keep the show free.', 1),
    ('<small>&pound;10, with the flying times</small>', '<small>&pound;10 in 2026, with the flying times</small>', 1),
    ('The showground runs from 10:30 to about 17:00 over four days,', 'In 2026 the showground was open from 10:30 to 17:00 on all four days,', 1),
    # the same facts without "when I last checked"
    ('When I last checked, the line-up and parking hadn’t been announced yet, so I’ve based', 'The line-up and parking haven’t been announced yet, so I’ve based', 1),
    ('but when I last checked the travel arrangements hadn’t been published yet.', 'but the travel arrangements haven’t been published yet.', 1),
    ('When I last checked, the public toilets at the Bandstand and the pier cost £1 and took card only', 'In 2026 the public toilets at the Bandstand and the pier cost £1 and took card only', 1),
    ('When I last checked, nobody had listed ', 'Nobody has listed ', 1),
    ('When I last checked it opened 10am', 'It normally opens 10am', 1),
    ("which hadn't been announced when I last checked.", "which hasn't been announced yet.", 1),
    ('When I last checked, rare types like the MiG-17 and the B-17 had appeared recently', 'Rare types like the MiG-17 and the B-17 have appeared recently', 1),
    # Eastbourne Borough Council, statement of 15 December 2026: part of the promenade under the pier closed, repairs ordered at the pier's end
    ('Free to walk on, and it takes you out over the water. I would head straight for the end, as the view from the west side is blocked.',
     'The pier is closed at the moment, so please don’t plan to watch from it. In December 2026 the council said it can’t open again until safety repairs are finished, and there’s no date for that yet.', 1),
    ('Free to walk on, with food and arcades for the kids. I would head straight for the end, as the view from the west side is blocked.',
     'The pier is closed at the moment, so please don’t plan to watch from it. In December 2026 the council said it can’t open again until safety repairs are finished, and there’s no date for that yet.', 1),
    ("'the end of the pier','Grand Parade by the bandstand'", "'the Wish Tower slopes','Grand Parade by the bandstand'", 1),
    # visiteastbourne.com/airshow/be-a-vip/seating: Bandstand seating for 2027 is now on sale
    ('Paid seats near the crowd centre have been sold at past shows. When I last checked, seating for 2027 hadn’t been announced, so I would keep an eye out and book when it goes on sale.',
     'Reserved seats at the Bandstand, in the centre of the display line. Seats for 2027 are on sale now on the official website.', 1),
]

GETTING_HERE = {
    'questions': 'Travel questions',
    'tiles': [
        {'topic': 'rail', 'title': 'Arriving by train', 'line': 'Eastbourne station, then a 10 to 15 minute walk', 'col': '#D74949', 'pos': '100% 62%', 'zoom': 1.6,
         'src': _IMG + 'p-f5256e3cc98791.webp', 'alt': 'A regional train passing a dry stone wall in green countryside'},
        {'topic': 'car', 'title': 'Driving and parking', 'line': 'The car parks, the Park and Bus, and the road closures', 'col': '#F2B233', 'pos': '50% 62%',
         'src': _IMG + 'd691ba3adb99f4f4.webp', 'alt': 'Rows of cars waiting to leave a grass car park'},
    ],
}
PHOTO_CHOOSE = 'Tap a box and it opens here on the page. Tap it again to close it.'

JUMPS = {
    'your-days': [('Which day to pick', '#pick'), ('Plan your stay', '#plan'), ('Still deciding?', 'Still deciding?')],
    'getting-here': [('Key places', 'Key places'), ('Driving options', 'Compare Driving Options'), ('Car parks', 'Car Parks in'), ('Plan your route', 'How to get to')],
    'where-to-watch': [('Compare the spots', 'Pick your spot'), ('Photo points in 3D', '#photoMap'), ('More for your spot', 'More for your spot')],
    'on-the-day': [('Get ready', 'Get ready for the day'), ('Important information', '#important'), ('Day planner', '#dayplan')],
    'seafront': [('The seafront in 3D', '#beach3d'), ('Tides', '#tides'), ('Pick your pitch', '#pitch'), ('Other views', '#ways'), ('More by the sea', 'More for a day by the sea')],
    'where-to-stay': [('Find a place', '#stayFind'), ('Before you book', '#staytips')],
    'sun-and-light': [('Sun direction in 3D', 'Sun direction'), ('Each spot', 'The sun at each'), ('Haze and glare', '#haze')],
    'food-and-facilities': [('What you can bring', '#gtk'), ('Food and drink', 'Food & drink'), ('Toilets', 'Toilets')],
    'photography': [('Sun dial', '#sunDial'), ('Eastbourne in 3D', '#show3d'), ('Choose what you need', '#phChoose'), ('Get creative', '#creative')],
    'things-to-do': [('On the ground', '#museum'), ("What's there", '#inside'), ('More to do', 'More to do'), ('A longer stay', '#weekend')],
    'kids-corner': [('Planes to spot', 'Planes you might'), ('More to find', 'More things'), ('Quiz', 'Pip’s plane quiz'), ('Games', 'Games to play'), ('For grown-ups', 'For grown-ups')],
}

FEATURE = {
    'photo': 'lanc_typhoon', 'title': "Don't miss the RAF Village",
    'words': ['The RAF come in force at Eastbourne, with a large area on the Western Lawns.',
              "Children love to explore it, and you'll often find display teams on the ground, like the Red Arrows pilots and their ground crew. In my experience it's the best way to spend the morning before the flying starts."],
    'button': "See what's on the ground", 'page': 'things-to-do', 'to': 'inside',
}
ROLL = ['b17under', 'reds_nine', 'spitfire', 'bronco', 'b17_front', 'dakota']
FAQS = ['Is it really free?', 'What time does it start?', 'How much is the programme?', 'Can I bring my dog?', 'Where can I park?', 'Can I cycle there?']

SUN_MAP = 'eastbourne'
SUN_LINK = SUN_URL + '#shows'

# ---------- Where to watch: the photo points on the 3D seafront. (number, name, what you get, my tip). The positions are in sun-map/eastbourne.json ----------
SPOTS_TITLE, SPOTS_LINE = 'Photo points on the seafront', 'Tap a number to see what you get from that spot, and the dial moves there to show you the light.'
SPOTS_FAR = 'Spots 7, 8 and 9 are further along the coast than this picture goes, so their pins only show the direction.'
SPOTS = [
    ('1', 'Western Lawns', 'The middle of the show, close to the commentary, the exhibition and the food.', 'Get here early, as the organiser says it is one of the busiest places. I would come for the atmosphere and move for the light.'),
    ('2', 'The beach below the lawns', 'A clear view with nothing in front of you, and as near to the display line as you get on foot.', 'Check the tide, keep clear of the groynes and bring ear protection. The noise may be louder in front of the sea wall.'),
    ('3', 'Wish Tower slopes', 'Height without a ladder, so you can shoot over the crowd and see low passes against the sea.', 'Another busy one, so I would get your pitch before the flying starts.'),
    ('4', 'Promenade by the Bandstand', 'The centre of the display line from the promenade railings, with passes in both directions.', 'The organiser suggests this end if you would like fewer people around you. I would come here for the last part of the afternoon.'),
    ('5', 'Bandstand reserved seats', 'A raised view over the beach, with nobody standing in front and the pier on your left.', 'You need to book these. I would ask about tripods and long lenses first, as you will have people close on both sides.'),
    ('6', 'Military exhibition, Western Lawns', 'Close ups on the ground. In 2026 there was a full size replica Chinook you could step aboard.', 'Do this in the morning, before the lawn fills up. Where each exhibit stands changes each year.'),
    ('7', 'Eastbourne Pier', 'Head on photos looking back down the display line.', 'You look towards the sun for most of the afternoon. It’s closed at the moment. In December 2026 the council said it can’t open again until safety repairs are finished, and there’s no date for that yet.'),
    ('8', 'West end, towards Holywell', 'A view back along the display line towards the pier, with aircraft coming towards you or going away.', 'This is where I would stand for the light, as the sun is behind you for the whole afternoon. The middle of the display is further away.'),
    ('9', 'Beachy Head', 'A high, wide view over the bay and the town. Best for formations, smoke trails and landscape photos.', 'The aircraft are small from here, so I would not come for close ups. Please stay well back from the cliff edge.'),
]

# ---------- Sun and light: worked out with the same sums as the dial, for 12 to 15 August ----------
LIGHT_NOTE = 'These are the same on all four days, give or take five minutes. They assume you face the display line.'
LIGHT = [('The beach', '#32B4AF', 'Until about 12:35', '12:35 to 14:30', 'From about 14:30'), ('Western Lawns', '#D74949', 'Until about 13:30', '13:30 to 15:40', 'From about 15:40'),
         ('Wish Tower slopes', '#6950A1', 'Until about 14:20', '14:20 to 17:05', 'After the flying'), ('Grand Parade', '#00A6E2', '11:30 to 15:30', 'Before 11:30, and from 15:30', 'After the flying')]
HAZE = [
    ('Haze over the sea', 'wind', '#00A6E2', "Sea haze softens detail and flattens the colour, and a longer lens makes it worse. I would wait for the closest passes, then add a little contrast when you edit."),
    ('Bright sea and sky', 'sun', '#F2B233', "They fool the meter, so aircraft come out too dark. Start at plus two thirds of a stop when you're shooting towards the sun, then check your histogram."),
    ('Salt spray and sand', 'camera', '#6950A1', "Change lenses with your back to the wind, or leave one lens on all day. Wipe your kit down with a slightly damp cloth when you get home."),
]

# ---------- The seafront: the beach in 3D and the parts under it. The facts are from his live Seafront tab ----------
SEA_FLY = [(780, 1020), (780, 1020), (705, 1020), (780, 1020)]   # 2026 flying times, as in the show list
SEA_TITLE = 'The seafront in 3D'
SEA_LINE = "This is the seafront from the Western Lawns to the pier, and the beach just past it. Pick a show day and drag along the tide to see how much beach you'll have. Drag the model to turn it, and tap a number to see what it's like there."
SEA_ALT = 'A 3D model of Eastbourne seafront, from the Western Lawns and the Wish Tower to the Bandstand and the pier'
SEA_NOTE = 'This is a model to help you plan, so take the size of the beach as a guide. The tide times are approximate. I have worked them out for the 2027 show days and they can be out by around half an hour. Wind and air pressure can push the sea higher or lower, so please check the official tide tables nearer the time. The purple band is when the flying was on in 2026.'
SEA_SPOTS = [
    ('lawns', 'Western Lawns', "The middle of the show, close to the commentary, the RAF Village and the food. It's grass, so it's the easiest place for chairs and pushchairs. It's also the busiest."),
    ('beach', 'The beach below the lawns', "Nothing between you and the display line. It's shingle, so bring low chairs or cushions, and look at the tide before you set up."),
    ('wish', 'Wish Tower slopes', 'Grass slopes that lift you above the crowd. Free, and one of the busiest places on the seafront, so get here early.'),
    ('prom', 'Grand Parade', 'Flat, with railings to lean on, a raised view out to sea and more room than the lawns. I would pick this if anyone in your group uses a wheelchair or finds shingle hard work.'),
    ('stand', 'The Bandstand', 'The centre of the display line. The balcony seats are reserved and paid for, and 2027 seats are on sale now. In 2026 there were toilets, first aid and a water refill point here too.'),
    ('pier', 'Eastbourne Pier', "It's still a lovely background for photos, but the pier itself is closed at the moment. In December 2026 the council said it can’t open again until safety repairs are finished, and there’s no date for that yet."),
    ('east', 'The beach past the pier', "Further from the middle of the show, and the pier is between you and the display line. I would come this way for a walk, some food and a quieter bit of beach."),
    ('water', "The water's edge", "This moves all afternoon, so look at the tide above before you put a blanket down. Don't swim near the groynes or go in if a red flag is flying, and keep an eye on your bags as the tide comes in."),
]
SEA_VIEWS = [('whole', 'The whole seafront'), ('lawns', 'The lawns side'), ('pier', 'The pier side'), ('above', 'From above')]
SEA_TIP = ('Set up above the line', "Look for the line of seaweed and wet stones. That's roughly where the last high tide reached, so I would pitch above it if the tide is coming in.")
SEA_MIST = [('0', 'Clear', 'A clear day. The aircraft will be easy to follow all the way along the display line.'),
            ('0.45', 'Light mist', 'A light haze over the sea. Aircraft look softer at the far ends of the display line.'),
            ('1', 'Thick mist', 'Thick mist over the water. Some displays may wait for it to lift, or change what they fly.')]
SEA_TIDES = 'The beach is steep shingle, and how much of it you get depends on the tide. These are the times that matter on each day.'
SEA_MIST_LINE = 'A seafront show has its own weather. It can be bright and sunny in town while a bank of mist sits out over the sea, right where the aircraft fly. The display teams and the organisers decide what flies, display by display.'
SEA_WEATHER = [
    ('Why mist forms', 'wind', '#32B4AF', 'When warm, damp air drifts over the cooler sea, it cools down and turns into mist or fog. It often sits just off the coast while the town stays sunny.'),
    ('It can lift quickly', 'sun', '#F2B233', "A misty morning doesn't always mean a misty afternoon. As the day warms up the mist often thins or drifts away, so I would stay put and not give up early."),
    ('Lower cloud, different show', 'plane', '#6950A1', "Teams like the Red Arrows fly a full looping display when the cloud is high, and a rolling or flat display when it's lower. If the cloud is very low they may not be able to fly at all."),
    ('The wind off the sea', 'wind', '#D74949', 'Strong or gusty wind can stop some displays, especially lighter historic aircraft and parachutists. It also makes the beach feel much colder, so I would bring layers.'),
]
SEA_MIST_TIP = "On a misty day, keep an eye on Airbourne's social media for any changes, and look out to sea and not at the sky above you. In my experience the mist is often worse over the water than over the town."
SEA_WAYS = [
    ('From the cliffs', 'beachy', '#32B4AF', "Beachy Head gives you a view over the whole bay. The aircraft look small from up there, so it suits a picnic and a wide landscape photo more than close ups. Please stay well back from the cliff edge."),
    ('From the pier', 'pier', '#6950A1', 'The pier is closed at the moment, so please don’t plan to watch from it. In December 2026 the council said it can’t open again until safety repairs are finished, and there’s no date for that yet.'),
]
# ---------- Cafés and restaurants. Each one is on its own website or The Beacon's, read on 29 December 2026 ----------
EAT_TITLE = 'Cafés and restaurants in town'
EAT_LINE = "Terminus Road is the main shopping street. It runs from the station, past The Beacon shopping centre, down to the seafront near the pier. The last part is called Victoria Place, and it has no traffic and plenty of places to eat."
EAT_NOTE = "The opening days are the usual ones, not special hours for the airshow. Please check with each place before you go, and book ahead for the evening if you can, as the town gets busy that week."
EAT = [
    ('Coffee, breakfast and quick bites', [
        ('Victoria Coffee Lounge', '225 Terminus Road, BN21 3DH', 'Coffee, cakes, paninis and jacket potatoes, at the seafront end.', 'Closed on Mondays', 'https://victoriacoffeelounge.com/'),
        ('Coffee and Carrot', '42 Cornfield Road, BN21 4QH', 'A coffee shop and juice bar, just off the main street.', 'Open every day, closes mid afternoon', 'https://coffeeandcarrot.com/'),
        ('The Art House', '34 Grove Road, BN21 4TR', 'Breakfast and lunch near the station, with plenty for vegetarians and vegans.', 'Closed on Wednesdays', 'https://www.thearthousecafe.co.uk/food'),
        ('Costa', 'The Beacon, Terminus Road, BN21 3NW', "On the first floor, inside Next. The centre has step free entrances and lifts.", 'Open every day, from early on weekdays', 'https://thebeaconeastbourne.com/stores/costa/'),
        ('Wimpy', 'The Beacon, Terminus Road, BN21 3NW', 'Burgers, and an easy one with children.', 'Hours vary, so check first', 'https://thebeaconeastbourne.com/stores/wimpy/'),
        ("Harry Ramsden's", '258 to 260 Terminus Road, BN21 3DE', 'Fish and chips on the corner by the seafront, to sit down or take away. It has step free access.', 'Open every day', 'https://harryramsdens.co.uk/locations/eastbourne'),
    ]),
    ('Sit down meals', [
        ('The Belgian Cafe', '11 to 23 Grand Parade, BN21 3YN', 'Mussels, seafood and Belgian beer, on the seafront.', 'Open every day from 12:00', 'https://thebelgiancafe.co.uk/'),
        ("Gianni's", '247 Terminus Road, BN21 3DH', 'Italian, with pizza, pasta and gelato.', 'Open on all four show days', 'https://gianniseastbourne.co.uk/'),
        ('gr/eat Greek Cuisine', '215 to 217 Terminus Road, BN21 3DH', 'Greek food for lunch and dinner.', 'Closed on Sundays and Mondays', 'https://gr-eat.co.uk/'),
        ('Gao Vietnamese Cuisine', '219 Terminus Road, BN21 3DH', 'Vietnamese food for lunch and dinner.', 'Closed on Mondays', 'https://gaoeastbourne.co.uk/'),
        ("Nando's", 'The Beacon, Terminus Road, BN21 3NW', "Chicken, and handy for a family after the flying. You can't book a table online.", 'Open every day', 'https://www.nandos.co.uk/restaurants/eastbourne'),
    ]),
]
EAT_TIP = ('When to go', "Lunch is busiest just before the flying starts, so I would eat early or bring a picnic. After the last display, a meal in town lets the queue at the station go down. The nearest cash machines to the show are on Terminus Road too.")

SEA_BOAT = "You can anchor off the seafront to watch, but there are strict rules. In 2024 that meant staying south of the safety line, about 800 metres out from the water line, as all the flying stops if a boat comes into the safety zone. The safety boat, call sign Katrina, was on VHF Channel 73, and Sovereign Harbour is on Channel 17. Please check the latest notice to mariners for 2027 before you go out. I haven't found a confirmed public boat trip to watch the show."

THINGS_LEAD = ('The RAF Village',
               "The RAF come in force at Eastbourne. Children love to explore it and learn about the different roles in the RAF, and if anyone in your group is thinking of joining, it's the place to ask.",
               "You'll also find many of the display teams on the ground, and kids can often get stickers and photos with the pilots. In my experience the RAF Typhoon Display Team, the Black Cats and the Battle of Britain Memorial Flight are often there too.")
# From visiteastbourne.com/airshow/attractions and essential-information
MUSEUM = [
    ('Military exhibition', 'star', '#32B4AF', "The Army and the RAF are on the Western Lawns, with recruiting teams, hands on activities and, in past years, a climbing wall and a replica Chinook to step aboard."),
    ('Simulators', 'plane', '#D74949', "Have a go at high speed turns and close formation flying without leaving the ground. They're on the Western Lawns and in the Wish Tower car park."),
    ('Beach play areas', 'family', '#6950A1', "There are two play areas on the beach for children, with giant inflatables and bungee trampolines. They're marked on the map in the programme."),
    ('Big screen', 'eye', '#00A6E2', "It's on the beach and shows live footage, pilot interviews and entertainment between the displays. Good if you're further back."),
    ('Ace and Aimee', 'paw', '#F2B233', "The two Air Bears walk around the site for photos and stickers, and they collect money for the show and its charities."),
    ('Bandstand evenings', 'moon', '#1F4FA0', "The organiser lists tribute shows at 20:00, with doors at 19:00. These are ticketed, so check what's on before you book your room."),
]
INSIDE_TITLE, MUSEUM_NOTE_TITLE, WEEKEND_TITLE = "What's there", 'Before you plan around it', 'Make a break of it'
MUSEUM_NOTE = "This is from the organiser's website and the 2027 programme isn't out yet, so some of it may change. A firework finale is listed for the Sunday night, but in 2026 it was called off because of a severe weather alert."
NEARBY_NOTE = 'If you are staying a few nights, these are all worth a look. Please check the opening days before you go.'
NEARBY = [
    ('Eastbourne RNLI Museum', 'star', 'Free, on the seafront, normally 10:00 to 16:00', 'https://rnli.org/find-my-nearest/museums/eastbourne-museum'),
    ('Towner Eastbourne', 'eye', 'Art gallery, free to enter, closed most Mondays', 'https://townereastbourne.org.uk/your-visit'),
    ('Seven Sisters Country Park', 'pin', 'Chalk cliffs and long walks, a short drive west', 'https://www.sevensisters.org.uk/'),
    ('Drusillas Park', 'family', 'A zoo and play park for younger children', 'https://www.drusillas.co.uk/visitor-information'),
    ('Sovereign Harbour', 'cup', 'Cafés and bars beside the marina', 'https://www.premiermarinas.com/marinas/sovereign-harbour'),
    ('Pevensey Castle', 'clock', 'Roman and Norman ruins, due to reopen in March 2027', 'https://www.english-heritage.org.uk/visit/places/pevensey-castle/'),
]

# ---------- Get creative. The four days have the same light, so the chips are the time of day in place of the show ----------
CREATE_NOTE = 'Pick your light and the first three change to suit it. After that it is where to stand for each kind of shot, ideas that say you were at the seaside, and what to carry. The settings are starting points, so get a safe, sharp photo first and then have a play.'
CREATE_LABEL = 'Choose your light'
CREATE_CARDS = [('The shot to go for', 'reds_five'), ('Where to stand', 'ai_viewers'), ('Settings to start with', 'formation')]
CREATE_SHOWS = [
    ('early', 'First displays', [
        "The sun is still in front of you, so don't fight it. I would go for smoke, clean shapes and wide photos of the beach, and save the close ups for later.",
        "Walk west towards Holywell if you want the light behind you straight away. If you're staying on the lawns, use this time to practise your panning.",
        "Add two thirds of a stop so the aircraft aren't black. I would use 1/320 for propellers and 1/1250 for jets, and keep the sun itself well outside the frame."]),
    ('mid', 'Mid afternoon', [
        "The sun moves round to your side now, which is lovely for shape. Wait for a bank, when the light catches the top of the wings.",
        "The beach below the Western Lawns is my pick, as the sun is behind you there from about 14:30. That is over an hour before it reaches the same place on the lawns.",
        "1/320 for your first safe pass, then 1/250 and 1/160 for more propeller blur. Take your exposure compensation back off as the light comes round."]),
    ('late', 'Last hour', [
        "This is the best light of the day for close ups, with colour in the sea behind the low passes. If the Typhoon or the Red Arrows are on late, I would be ready for them here.",
        "The Western Lawns or the beach. The sun is behind you at both by about 15:40, so pick whichever has more room. The end of the prom by Holywell is good too if you want them coming towards you.",
        "1/1250 or faster for jets, and 1/200 for propellers. Look for the sea in the background, as it shows how low they are."]),
    ('mist', 'Mist or cloud', [
        "Grey days suit smoke, landing lights and vapour. Keep the aircraft small in the frame and let the weather be part of the photo.",
        "Get closer, so the beach is better than the cliffs. If there's mist over the water, wait for the passes nearest to you.",
        "Add up to one stop, as a white sky makes everything too dark. Let the ISO go up before you drop below 1/250."]),
]
CREATE_GROUPS = [
    ('Where to stand for each shot', [
        ('Side on pass', 'b17side', "The beach or the Western Lawns, where the display passes run straight in front of you. Start following the aircraft early, press the shutter as it comes level and keep moving after you stop.", '1/320, then 1/250 and 1/160 for propellers. 1/1250 for jets.'),
        ('Banking passes', 'b17under', 0, '1/320 to 1/500 for propellers, in short bursts of three to five.'),
        ('Smoke trails', 'tracker', 1, 'Zoom out more than you think, and leave space in front of the aircraft as well.'),
        ('Head on', 'b17_front', "Go to either end of the display line in place of the middle. Holywell has the light behind you, and aircraft turn in towards you before they run along the front.", 'Continuous focus with a small group of points. 1/500 is a safe start.'),
        ('Formations', 'reds_nine', "Stay near the middle and zoom out before they arrive, so you aren't cutting off a wing tip. Wait until the gaps look even, then take a short burst.", '1/1250 at f/8 for jets, or 1/320 at f/8 for propellers.'),
        ('Fast jets', 'red_single', "Stay near the middle and pick them up early, as they arrive fast. The turn away from you is where the afterburner shows, so keep shooting after the pass.", '1/1600 or faster if the light allows, with the ISO kept under 1250.'),
    ]),
    ('Photos that say seaside', [
        ('Show the place', 'blue_smoke', 2, 'f/8 at about 1/500, with a 24 to 70mm or your phone.'),
        ('Watch the brightness', 'dakota', 3, 'Start at plus two thirds of a stop. Look for clipping on white paint and smoke.'),
        ('Include the people', 'beach', "Families on the shingle, faces looking up, a line of people along the railings. Take a wide shot with the crowd in front and the aircraft behind, as it shows what the day felt like.", '1/500 at f/8 keeps the people and the aircraft sharp enough.'),
        ('Up on the cliffs', 'beachy', "Beachy Head gives you the whole bay, the pier and the smoke from above. Go for one part of one day, not all of it, as the aircraft are small from there.", 'f/8 and a standard zoom. Please stay well back from the cliff edge.'),
        ('A morning walk', 'lighthouse', "The flying doesn't start until around lunchtime, so use the morning. The lighthouse and the chalk look great with the sun still in the east.", 'f/8 to f/11, and a polarising filter helps the colour of the sea.'),
        ('Helicopters', 'wildcat', "They fly slower than the jets, so you have more time to get your framing right. Wait for the nose to come round to you.", '1/200 or slower, so the rotor blades blur.'),
    ]),
    ('Light or heavy setup', [
        ('Travelling light', 'light_kit', "One camera, a 100 to 400mm and a small standard zoom or your phone. It suits the train and a walk from the station, and you can move along the prom as the light changes.", 'Two spare batteries, two cards, a cloth and a rain cover, all in one backpack.'),
        ('Heavy setup', 'heavy_kit', "Two cameras, with a 500 or 600mm on one and a 24 to 70mm or 70 to 200mm on the other. Pick one spot and stay put, as carrying it over shingle through a crowd isn't fun.", 'A monopod, a double harness, and a groundsheet to keep the bag off the sand.'),
        ('Whatever you bring', 'ai_night', "A low chair or cushion for the shingle, water, sun cream, ear defenders, and a warm layer for the breeze. There's very little shade on the seafront.", 'Back up your old photos, format your cards and charge everything the night before.'),
    ]),
]

D3_TITLE, D3_HEAD, D3_ALT = 'Eastbourne in 3D', 'Stand on the seafront', 'Eastbourne seafront in the 3D view, with the beach, the Western Lawns and the streets behind'
D3_LINE = "Pick your spot, the time and the weather, then watch a pass and see what you'd get through your lens."
D3_WHAT = "A 3D view of the seafront on a show day, with the beach, the pier, the lawns and the climb up to Beachy Head. You choose where to stand and when, and it shows you what you'd see from there."
D3_WHO = "Photographers planning a shot, families working out where to sit, and anyone who has never been to an air show and wants to see what it's like first."
D3_FEATURES = [
    ('pin', 'Five places to stand', 'The lawns, the beach, Grand Parade, the Wish Tower and Beachy Head'),
    ('sun', 'The sun on all four days', 'Into the sun, side light or behind you, at any time of day'),
    ('camera', 'Try different lenses', 'See how much of the frame the aircraft fills'),
    ('plane', 'Watch a pass', 'See aircraft run along the display line, out over the sea'),
    ('wind', 'Change the weather', 'Bring the cloud down and see what it does to the view'),
    ('eye', 'The real seafront', 'The pier, the streets and the beach are laid out from the map'),
]
D3_NOTE = "It's a planning guide, not an official plan. The aircraft are examples, not the 2027 line-up, and the times follow the 2026 show. The button opens my list of shows, so pick Eastbourne from there."

# ---------- Accessibility. From visiteastbourne.com/airshow: accessibility, essential information and car parking ----------
ACCESS_NOTE = "This is what the organiser published for 2026, as the 2027 details aren't out yet. Please look at the official website again before you travel."
ACCESS = [
    ('Disabled parking', 'pin', '#1F4FA0', "Devonshire Place, BN21 4AJ, was first come, first served from 08:00 to 18:30. The car park at Trinity Place, BN21 3BZ, has some disabled bays too."),
    ('Getting about', 'swap', '#00A6E2', "The promenade is flat, and the Western Lawns are close to the town centre. The beach is shingle and hard going with wheels, so I would stick to the prom or the lawns."),
    ('Toilets', 'chair', '#6950A1', "There's a Changing Places toilet at the Bandstand, and the RADAR toilets there are free. Bring your RADAR key if you have one."),
    ('Where to watch', 'eye', '#D74949', "Grand Parade is flat, with railings and more room than the lawns. I couldn't find a viewing area confirmed for 2027, so ask Visitor Services if you need one."),
    ('Loud aircraft', 'ear', '#F2B233', "The fast jets are very loud, and the noise may be louder in front of the sea wall. I would bring ear defenders for children and anyone sensitive to noise."),
    ('Carers', 'ticket', '#32B4AF', "It's free for everyone, so there is no carer ticket to sort out. If you're booking Bandstand seats, ask about carers when you book."),
    ('Town access guides', 'list', '#00A6E2', "Visit Eastbourne has guides to download, with routes round town for wheelchairs and advice on public transport."),
    ('If crowds are hard', 'family', '#D74949', "Thursday and Friday are usually quieter. The organiser suggests heading west towards Holywell, or east to the Bandstand, as the lawns and the Wish Tower get the busiest."),
    ('Ask for help', 'phone', '#1F4FA0', "Call Visitor Services on 01323 415415 or email tic@townereastbourne.org.uk before you go. On the day, find the Information Tent on the Western Lawns."),
]
ACCESS_SMALL_TITLE = "What isn't confirmed yet"
ACCESS_SMALL = "I couldn't find anything official on wheelchair or scooter hire at the show, hearing loops, British Sign Language, a quiet area or rules for assistance dogs. In 2024 there was a viewing area for families with profound and multiple learning disabilities. I would call Visitor Services about any of these before you book."
ACCESS_LINKS = [('Airbourne accessibility', OFFICIAL + '/plan-your-visit/accessibility'), ('Where to park', OFFICIAL + '/plan-your-visit/car-parking')]

IMPORTANT_URL, IMPORTANT_LINK = OFFICIAL + '/plan-your-visit/essential-information', "The organiser's essential information"
IMPORTANT_NOTE = "This is the organiser's 2026 advice with my own tips added, as the 2027 details aren't out yet. Please check their page before you set off."
IMPORTANT = [
    ('Getting there', 'clock', '#32B4AF', "The seafront road is closed for the whole show. In 2026 there was a queue at the station from 16:00 on the Saturday and Sunday, so I would stay for some food and let the crowds clear."),
    ('Flying times', 'plane', '#D74949', "They're in the souvenir programme, which was £10 in 2026. Show it at the Information Stand on the Western Lawns, or the Seafront Office at the Bandstand, for each day's times."),
    ('What to bring', 'list', '#6950A1', "A low chair or cushion, a refillable bottle, sun cream, a hat and a warm layer. There are free water refill points, and picnics are fine."),
    ('What to leave at home', 'info', '#D74949', "Barbecues, drones and balloons are all banned, and that includes barbecues on the beach. You can't cycle through the site, but there are free cycle parks at Wilmington Square and Howard Square."),
    ('Paying for things', 'star', '#F2B233', "There are no cash machines on site, and the nearest are on Terminus Road, so bring some cash. The event car parks only take cards. So do the public toilets, which cost £1."),
    ('Stay safe by the sea', 'wind', '#00A6E2', "Listen to the lifeguards, don't go in the water if a red flag is flying, and keep away from the groynes. Check the tide before you set up on the beach."),
    ('If the weather turns', 'sun', '#1F4FA0', "Sea mist, low cloud or strong wind can change or stop some displays. Listen to Radio Airbourne on 87.7FM and check the show's social media on the morning."),
    ('Children', 'family', '#32B4AF', "Get a free Kidzsafe wristband from the Information Stand, the Lifeguard Station or the Seafront Office, and write your number on it. Lost children are looked after at the Lifeguard Station."),
    ('If something goes wrong', 'question', '#6950A1', "In 2026 first aid was at the pier, the Bandstand and the RNLI Museum. The pier is closed at the moment, so check the map on the day. Find a steward or listen for announcements, and call 999 in an emergency. Agree a meeting point when you arrive."),
]

STAY_TIPS = [
    ('Book early', 'calendar', '#D74949', "The show covers four days in August, when the town is busy anyway. I would book as soon as you know your dates, and pick a room you can cancel if you can."),
    ('Stay near the seafront', 'pin', '#32B4AF', "You can walk to the show and go back for a rest or a coat. It's worth a lot with young children."),
    ('Coming by car', 'swap', '#1F4FA0', "The seafront road was closed from 10 to 18 August in 2026. If your hotel is on it, ask how you get your car in, and where you can park."),
    ('Coming by train', 'clock', '#6950A1', "Most of the hotels on this list are near the seafront, and the station is a 10 to 15 minute walk from the show. You won't need a car at all."),
    ('Which nights', 'moon', '#F2B233', "Thursday and Friday are usually quieter. If you can only do two nights, I would arrive on the Friday and watch on the Saturday too."),
    ('Camping', 'tent', '#00A6E2', "The campsites are a drive away, so plan how you'll get in each day. Check the site takes your tent, caravan or motorhome before you book."),
]

# ---------- Your days: which day to pick, in his own words from the live page ----------
DAYS = [
    ('Thursday 12 August', 'calendar', '#32B4AF', 'Usually one of the quieter days, so I find it easier to get a good spot.'),
    ('Friday 13 August', 'calendar', '#6950A1', "Also on the quieter side, and a good day to arrive if you're staying the weekend."),
    ('Saturday 14 August', 'calendar', '#D74949', 'Busy. In 2026 the flying started earlier on the Saturday, at 11:45.'),
    ('Sunday 15 August', 'calendar', '#F2B233', 'Busy, and the last day. The organiser lists a firework finale for the evening, but the 2026 one was called off on the night after a severe weather alert.'),
]

CAL_TITLE = 'The four days'
CAL = {'page': 'your-days', 'to': 'pick', 'pick': False, 'tbc': True,   # the dates are confirmed. Only the times are still 2026 ones
       'lines': {'thu': 'Usually quieter', 'fri': 'Usually quieter', 'sat': 'Busy, earlier start in 2026', 'sun': 'Busy, the last day'}}
TRAIN = ['Trains to Eastbourne station, with live times', 'Any changes on the way', 'The walk from the station to the seafront']
FACTS = [['#32B4AF', 'pin'], ['#D74949', 'swap', '#fff'], ['#00703C', 'arrow', '#fff'], ['#1F4FA0', 'info', '#fff'], ['#6950A1', 'phone', '#fff']]
STAY_KINDS = [('Search sites', 'search', '#00A6E2', 'Search site'), ('Campsites', 'camp', '#32B4AF', 'Campsite'), ('Chain hotels', 'budget', '#D74949', 'Chain hotel'), ('Hotels in Eastbourne', '.', '#6950A1', 'Hotel')]
SUN_END = '<section class="ph-sec" id="phCreative"'
IDEAS = 4

# ---------- Weather, What to pack and Getting home. Travel facts are from visiteastbourne.com/airshow, for 2026 ----------
WEATHER_TITLE, WEATHER = 'Sea mist and wind', SEA_WEATHER
WEATHER_NOTE = SEA_MIST_TIP
RAINY = 'https://www.ukairshowguide.co.uk/airshow-rainy-day-plan'
PACK_NOTE = ('What to leave at home', "In 2026 barbecues, drones and balloons were banned, and that included barbecues on the beach. You couldn't cycle through the site, but there were free cycle parks at Wilmington Square and Howard Square. The 2027 rules aren't out yet, so please check them before you go.")
HOME_TITLE = 'Making it easier'
HOME = [
    ('Eat in town first', 'cup', '#32B4AF', 'A meal in town lets the queue at the station go down, which has worked well for me. My list of cafés and restaurants has a few close to the station.'),
    ('By train', 'swap', '#D74949', 'In 2026 there was a queuing system at the station from 16:00 on the Saturday and Sunday. I would let the first rush go, and check your last train before you leave home.'),
    ('By bus', 'pin', '#6950A1', "In 2026 buses from Brighton ended at The Beacon and the 99 from Hastings ended in Gildredge Road, not on the seafront. If you're staying for any fireworks, check your last bus first."),
    ('By car', 'clock', '#F2B233', 'Expect slow traffic out of town and a closed seafront road. The Five Acres Park and Bus field was open until 19:00 in 2026, so allow time to get back to it.'),
]
HOME_LINK = 'https://www.ukairshowguide.co.uk/getting-home-from-an-airshow'


# ---------- his own photos in a grid, by page (Jack, 29 Dec 2026: static for Cosford and Duxford, flying for Eastbourne) ----------
PHOTOS.update({k: ('duxford-event-pages-src/photos-eastbourne/' + k + '.webp', alt, '50% 50%', '50% 50%') for k, alt in [
    ('g-bbmf', 'A Lancaster with two fighters flying low over the sea'),
    ('g-vampires', 'Two Vampire jets flying side by side over the sea'),
    ('g-moon', 'Two aerobatic aircraft passing under a full moon'),
    ('g-arrows', 'Red Arrows trailing red, white and blue smoke'),
    ('g-nine', 'Nine Red Arrows trailing white smoke over the bay'),
    ('g-pair', 'Two Red Arrows Hawks turning low over the sea'),
    ('g-lancaster', 'A Lancaster bomber flying over the sea'),
    ('g-over', 'A Lancaster and a Typhoon seen from above, over the water'),
    ('g-hawk', 'A Red Arrows Hawk flying past side on'),
]})
GALLERY = {
    'line-up': ('My flying photos from Eastbourne', ['g-nine', 'g-bbmf', 'g-moon', 'g-arrows', 'g-lancaster', 'g-pair', 'g-hawk', 'g-vampires', 'g-over']),
}

# ---------- where to stay on a map (stay-map/). Run python3 stay-map/make_map.py eastbourne after changing a town
STAY_MID = 'The Western Lawns'
STAY_LINE = 'Every place I could pin down, with the Western Lawns in the middle. Tap a town to see where you can stay there, or start with what matters most to you.'
STAY_BASES = [   # town, what it is good for, and the places there
    ('Eastbourne seafront', 'You can walk to the show from any of these, with the Western Lawns a few minutes away.', ['The Lansdowne Hotel', 'The Grand Hotel', 'The View Hotel', 'Da Vinci Hotel', 'Devonshire Park Hotel', 'Hotel Cumberland', 'Hydro Hotel']),
    ('Royal Parade', 'East of the pier, about a mile along the seafront from the Western Lawns.', ['Best Western York House Hotel', 'East Beach Hotel']),
    ('Out of town', "A chain hotel about 10 minutes' drive from the pier.", ['Premier Inn Eastbourne']),
    ('Pevensey Bay', 'Caravan and camping parks along the coast to the east.', ['Bay View Park', 'Pevensey Bay Holiday Park', 'Fairfields Farm Caravan and Camping Park']),
    ('Polegate', 'North of town by the A27, with a hotel and two campsites.', ['Bramley Park Camping', 'Premier Inn Eastbourne (Polegate)', 'Peel House Farm Caravan Park']),
    ('Hailsham', "Handy for the A22 if you're coming down from the north.", ['Little Downash Farm', 'Travelodge Hellingly Eastbourne']),
    ('Bexhill', "A caravan and camping park, if you're coming from the east.", ['Cobbs Hill Farm Caravan and Camping Park']),
    ('Brighton', "The furthest one on my map, if you'd like to make more of a trip of it.", ['Holiday Inn Brighton Seafront']),
]
STAY_PICKS = [('I want to walk to the show', 'Eastbourne seafront'), ("I'm bringing a tent", 'Pevensey Bay'), ("I'm coming from the north", 'Hailsham'), ("I'm coming from the west", 'Brighton'), ("I'm coming from the east", 'Bexhill'), ("I'd rather stay out of town", 'Polegate')]
STAY_SHORT = {'Eastbourne seafront': 'Seafront'}
JUMPS = dict(JUMPS, **{'where-to-stay': [('Pick a base', '#stayMap')] + [j for j in JUMPS['where-to-stay'] if j[1] != '#stayMap']})
# ---------- end of the map

LIGHT_DAY = (8, 14)      # the day the sun times are for

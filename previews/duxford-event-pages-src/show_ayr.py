"""Everything about the International Ayr Show, a free two day seafront show with an evening on the Friday. seaside.py holds what every seaside show shares.

Build with: python3 build.py ayr

Facts are from destinationsouthayrshire.co.uk and Jack's live page. The 2027 dates, the place, free entry and the Friday night and Saturday afternoon
pattern are confirmed. Clock times, parking prices, rules and aircraft are from 2026 and say so."""
from seaside import *

AIR = 'https://destinationsouthayrshire.co.uk/ayrshow/'
_c = dict(
    key='ayr', show='International Ayr Show', path='international-ayr-show', place='Ayr', official=AIR, points_id='photoMap', ideas=5, spots_map=False,
    views3d=[('village', 'village', 'A 3D view of tents and funfair rides on the grass beside the sea'), ('sunset', 'sunset', 'A 3D view of the low sun shining on the sea beyond the seafront'),
             ('shore', 'shore', 'A 3D view of the seafront, the narrow beach and the open green')],
    extra=[('friday-evening', 'Friday evening', 'your-days', []), ('festival-village', 'The Festival Village', 'things-to-do', ['ground'])], extra_hub=('friday-evening', 'moon', 'Flying into the sunset'),
    pages={
        'overview': dict(photo='bronco', tile='', intro="=Two free days of flying over the Firth of Clyde, with the Friday night into the sunset and the Saturday afternoon.|There are no tickets for the main viewing areas on the Low Green and the Esplanade. The dates are confirmed, and the times and aircraft are still to come.",
                         callout=('Friday 3 and Saturday 4 September 2027', 'Pick your day', '#your-days')),
        'your-days': dict(photo='reds_nine', tile='Friday night, Saturday afternoon, or both.', intro="=It's really two different shows, so think about what you'd enjoy most.|Friday is a summer evening by the sea. Saturday is an afternoon show, with more time for the Festival Village."),
        'getting-here': dict(photo='ai_station', tile='The train from Glasgow, the A77, booked car parks and the shuttle.', intro='=The train from Glasgow, the car parks, the shuttle and the seafront roads, all in one place.|The 2027 travel plans are not out yet, so this is how it worked in 2026.'),
        'line-up': dict(photo='chinook', tile='The 2026 displays to give you an idea, until 2027 is announced.', intro="=No aircraft have been announced for 2027 yet, so this is the 2026 line-up to give you an idea.|I'll add aircraft here as they are confirmed. Line-ups can change right up to show day."),
        'where-to-watch': dict(photo='shore', tile='The stretches of the seafront, compared, with a map for photographers.', intro="=The Esplanade looks west over the water towards Arran, with the display out in front of the Low Green.|The beach was closed on both show days in 2026, so everyone watches from the seafront above it."),
        'seafront': dict(photo='blue_smoke', tile='The best spots, the closed beach, the tide times and a map.', intro="=This is a seaside show, and that changes a lot about how you plan your day.|The beach was shut on both show days in 2026, the wind comes straight off the Clyde, and it can get cold on the Friday night."),
        'photography': dict(photo='smoke_tip', tile='The light, the sunset, settings and what to bring.', intro="=You get two very different kinds of light here, the afternoon on the Saturday and the sunset on the Friday.|On the Saturday I would start in the middle and walk south as the sun comes round.",
                            callout=('See where the sun will be before you go', 'Use the sun dial', '#photography', 'sunDial')),
        'on-the-day': dict(photo='wildcats', tile='Your day planner, the live weather, food, facilities and help.', intro="=All the important information for show day in one place, from what to bring and access to the weather and what to do if something goes wrong.|Answer a few quick questions and I'll put together a personal plan for you to print or save.",
                           callout=('Know which day you are coming?', 'Make my day plan', '#on-the-day', 'dayplan')),
        'where-to-stay': dict(photo='ai_hotel', tile='Hotels near the display, budget chains and campsites.'),
        'things-to-do': dict(photo='pitts', tile="The Festival Village, Kids' Corner and days out nearby.", intro="=The Festival Village fills the Low Green right behind the crowd, so there's plenty to do between the displays."),
        'quick-checker': dict(photo='ai_family', tile='Six quick questions to see if this show suits your group.'),
        'compare-shows': dict(photo='lancaster', tile='Ayr next to three shows people often weigh it up against.'),
        'show-scores': dict(photo='swiss', tile='My rating out of five for each part of the day.'),
        'getting-home': dict(photo='ai_seafront', tile='The last trains, the shuttle and the walk back in the dark.', intro='=The seafront empties all at once, and on the Friday you may be heading back in the dark, so sort this out before you go.'),
        'sun-and-light': dict(photo='sunset', tile='When the light is best at each spot.', intro='=When the sun is behind you at each part of the seafront, and when it moves round in front.'),
        'camera-settings': dict(photo='typhoon_top', tile='A starting point for the aircraft and the weather.'),
        'kit-and-checklists': dict(photo='ai_bigbag', tile='A kit planner, two lists to tick off, and a copy to print.'),
        'accessibility': dict(photo='ai_wheelchair', tile='Free Blue Badge parking, viewing areas, toilets and who to ask.', intro='=Parking, viewing areas, toilets and who to ask, for anyone who needs a bit more planning.'),
        'weather': dict(photo='ai_rainphoto', tile='The live forecast, sea mist and wind.', intro='=The live forecast for the seafront, and what mist, cloud and wind do to the flying.'),
        'what-to-pack': dict(photo='ai_daybag', tile='A list to tick off for a day by the sea.', intro='=A day on the seafront needs different kit from a day on an airfield. Tick things off as you go.'),
        'how-the-day-runs': dict(photo='apache', tile='A sample day, based on the 2026 timings.', intro='=This is a sample day based on the 2026 timings, as the 2027 ones are not out yet.'),
        'food-and-facilities': dict(photo='ai_burgers', tile='Food, toilets, access and what you can bring.'),
        'help-on-the-day': dict(photo='red_single', tile='What to do if something goes wrong, and quick answers.'),
        'friday-evening': dict(photo='moon', tile='The sunset flying, what to bring and getting home after.', intro="=The Friday flying runs into the evening, with the sun going down over the sea in front of you.|In 2026 it finished with pyrotechnics from the air."),
        'festival-village': dict(photo='village', tile='The armed forces, the funfair, the family zone and food.', intro="=The village takes over the Low Green, right behind the crowd line, and it's free to walk round.|This is all from 2026. The 2027 plans aren't out yet."),
        'kids-corner': dict(photo='ai_ears', tile='A spotting mission for children, and tips for a family day.'),
    },
    glance={
        'overview': ('At a glance', [('Dates', 'Friday 3 and Saturday 4 September 2027'), ('Tickets', 'None needed, it is free'), ('Flying', 'Friday night and Saturday afternoon'), ('Satnav', 'KA7 2UP, the Low Green')]),
        'your-days': ('What you pay for', [('Watching the show', 'Free, both days'), ('Booked parking', '£18 to £28 a car in 2026'), ('Adults only zones', '£25 Friday, £15 Saturday in 2026'), ('Programme', '£5 in 2026')]),
        'line-up': ('Who was in the 2026 line-up', [('Both days', 'Red Arrows, RAF Typhoon, Chinook and the Battle of Britain Memorial Flight'), ('Friday', 'RAF Falcons parachute team'), ('Saturday', 'Red Devils, Irish Air Corps Silver Swallows and Navy Wings'), ('Aerobatics', 'Wingwalkers and the Jet Pitts')]),
        'where-to-watch': ('At a glance', [('First time here', 'The Esplanade, by the Low Green'), ('Best for photos', 'The south green promenade'), ('Closest to the station', 'The north end by the playpark')]),
        'photography': ('At a glance', [('Saturday light', 'Behind you until about 14:05 in the middle'), ('Then move to', 'The south end, good until about 16:55'), ('Friday sunset', 'Just before 20:10, out over the sea'), ('Shutter speed for propellers', '1/160 to 1/250')]),
        'on-the-day': ('At a glance', [('Friday flying', 'About 18:10 to 20:40 in 2026'), ('Saturday flying', '13:30 to 17:30 in 2026'), ('The beach', 'Closed on both show days in 2026'), ('Cash', 'No cash machines on site in 2026')]),
    },
    rail_line='Ayr station, about 10 minutes on foot', car_line='The A77, with car parks booked ahead in 2026', jump_park=[('Parking', 'Compare Driving Options')],
    feature={'photo': 'smoke_line', 'title': 'Stay for the sunset', 'words': ['Few shows let you watch fast jets with the sun going down behind them.',
             "On the Friday in 2026 the flying ran from about 18:10 to 20:40 and finished with pyrotechnics. If you can manage a late one, I would pick this over the Saturday."], 'button': 'See how Friday works', 'page': 'friday-evening'},
    roll=['reds_five', 'lanc_typhoon', 'mustang_spit', 'typhoon_burn', 'vampires', 'invader', 'hurricane'],
    faqs=['Is it really free?', 'What time does it start?', 'Do I need to book parking?', 'Can I meet the Red Arrows?', 'Can I fly my drone?', 'Is there accessible viewing?'],
    cal_title='How the weekend runs',
    strip=[('Friday', 'Village opens', 'At 16:00 in 2026'), ('Evening', 'Friday flying', 'From about 18:10 in 2026'), ('Saturday', 'Village opens', 'At 12:00 in 2026'), ('13:30', 'Saturday flying', 'The 2026 start time'), ('17:32', 'Last display', 'The Typhoon on the Saturday, as listed in 2026')],
    days=[('Friday 3 September', 'moon', PURPLE, "An evening by the sea, with the flying running into the sunset. It can get cold, and you may be leaving in the dark, so it suits adults and older children best."),
          ('Saturday 4 September', 'sun', AMBER, "An afternoon of flying. In 2026 the village was open from 12:00 to 18:00 as well. This is the one for younger children, and you can be home for bedtime.")],
    train=['Trains to Ayr, with live times', 'Any changes on the way', 'The walk from the station to the Low Green'],
    stay_kinds=[('Search sites', 'search', SKY, 'Search site'), ('Campsites', 'camp', TEAL, 'Campsite'), ('Chain hotels', 'chain', RED, 'Chain hotel'), ('Close to the display', '.', PURPLE, 'Near the display')],
    spots_far="These follow the 2025 and 2026 layouts. The 2027 map isn't out yet, so please go by the signs and the stewards on the day.",
    spots=[
        ('1', 'Middle of the Esplanade', 'Straight out to the display, with the village behind you. On the Friday the sun goes down almost in front of you.', 'On the Saturday the sun is behind you until about 14:05. On the Friday, let the aircraft go dark against the sky.'),
        ('2', 'South end of the Esplanade', 'Side on passes, still close to the food and the toilets.', "Good for the first hour on the Saturday. The sun moves off to the side from about 14:35."),
        ('3', 'South green promenade', 'Aircraft coming towards you and turning, looking up the coast to the north west.', "This is my pick for the Saturday. Look right up the coast and the sun stays behind you until about 16:55."),
        ('4', 'North end by the playpark', 'The closest spot to the town and the station, with toilets nearby.', "You're looking closer to the sun here, so come early on the Saturday if you want photos."),
        ('5', 'Friday Flightline', 'A paid area with raised seats for the Friday evening, if they run it again.', "It was for over 18s in 2026. Ask if you can use a long lens before you book."),
    ],
    light_note='I worked these out for Saturday 4 September 2027, looking the way it says for each spot. The Friday is almost the same, and sunset is just before 20:10.',
    light=[('Middle of the Esplanade', RED, 'From about 16:40', '14:05 to 16:40', 'Until about 14:05'), ('South end, looking up the coast', TEAL, 'Not before sunset', 'From about 16:55', 'Until about 16:55'),
           ('North end, looking down the coast', PURPLE, 'From about 14:00', '11:40 to 14:00', 'Until about 11:40'), ('South end of the Esplanade, side on', SKY, 'From about 17:30', '14:35 to 17:30', 'Until about 14:35')],
    d3_alt='The seafront at Ayr in the 3D view, with the Low Green, the Esplanade and the sea', d3_places=('Three places to stand', 'The Esplanade, the north end and the south end'), d3_real='The Low Green, the Esplanade and the town are laid out from the map',
    cards=('smoke_line', 'spitfire_pan'),
    times=[
        ('friday', 'Friday evening', [0, "The middle of the Esplanade, where the sun drops almost straight ahead of you.", "Expose for the sky, not the aircraft. Start at 1/1000 for jets and let the ISO go up as it gets darker."]),
        ('early', 'Saturday, early on', ["Close ups and the tops of the wings, while the sun is behind you.", "The middle of the Esplanade until about 14:05, or the south end until about 14:35.", "1/1250 or faster for jets. 1/320 for propellers, then work down to 1/160."]),
        ('late', 'Saturday, later on', [2, "The south green promenade, looking right up the coast.", "Add about two thirds of a stop if you're looking near the sun."]),
        ('cloud', 'Cloud or mist', ["Smoke, landing lights and afterburners, as they all stand out against a dull sky.", "Stay near the middle, where the closest passes are.", "Add up to one stop, and let the ISO go up before you lose your shutter speed."]),
    ],
    shots=[
        ('Silhouettes', 'reds_smoke', 1, 'Expose for the sky, then take off another half a stop.'),
        ('Leave room for the smoke', 'reds_colour', 3, 'Zoom out more than you think, at 1/1000 or faster.'),
        ('Say it is Ayr', 'reds_pair', 4, 'f/8 at about 1/1000, with a standard zoom.'),
        ('Propeller blur', 'p47', "Pan smoothly with the aircraft and keep moving after you press the shutter. A clear sky hides mistakes, so it's a good place to practise.", 'Shutter priority at 1/160 to 1/250, with stabilisation in panning mode.'),
        ('Big and slow', 'lanc_bank', "Transports and bombers fill the frame for longer than you'd think. Wait for the turn, when you see the whole shape.", '1/320 at f/8 for propellers.'),
        ('Formations', 'pc7', "Zoom out before they arrive, so you aren't cutting off a wing tip. Wait until the gaps look even.", '1/1250 at f/8, in a short burst.'),
    ],
    sea_line="These are the places I would choose from along the front. The numbers match the map further down, and the beach is on there so you know to leave it out.",
    sea_tides="The beach was closed on both show days in 2026, so the tide won't change where you stand. It does change how the seafront looks in your photos. I have worked these times out for the 2027 show days and they can be out by about half an hour, so please check the official tide tables nearer the show.",
    sea_say='-',   # the beach is closed, so there is nothing to say about how big it is
    sea_ways=[('A booked seat', 'village', '#32B4AF', "The Friday Flightline and the Saturday Chill Out Zone are adults only zones with seats, booked ahead. In 2026 they were £25 and £15. They could suit you if you'd rather not sit on the Esplanade all day."),
              ('The accessible seating', 'ai_wheelchair', '#6950A1', 'In 2026 there were two free accessible seating areas at ground level, one at each end of the Esplanade, for a disabled visitor and one companion. They were first come, first served, so I would get there early.')],
    sea_boat="In 2026 there was an exclusion zone for all boats off the Port of Ayr, from 15:00 to 21:00 on the Friday and 11:00 to 18:00 on the Saturday, with the police patrolling it. Fishing from the pier wasn't allowed during the show either. I haven't found a confirmed boat trip to watch it, so I wouldn't plan your day around one.",
    things=('The Festival Village', "The RAF, Army and Navy, a STEM village, a funfair, a family zone, food and local traders were all on the Low Green in 2026.", "It opened well before the flying on both days, so you can see it before the crowds arrive. The town centre is a few minutes' walk as well."),
    museum=[('The armed forces', 'plane', TEAL, "Children love the stands, and it's a good place to ask if anyone in your group is thinking of joining."),
            ('The funfair', 'star', RED, 'It stayed open later than the flying in 2026, until 21:30 on the Friday and 19:30 on the Saturday. Rides cost extra.'),
            ('STEM village', 'dial', PURPLE, 'Hands on science and engineering, and a planetarium in 2026.')],
    museum_note="This is based on the 2026 show. The 2027 plans aren't out yet, so some of it may change.",
    nearby=[('Burns Birthplace Museum', 'clock', "Robert Burns's cottage and museum in Alloway", 'https://www.nts.org.uk/visit/places/robert-burns-birthplace-museum'), ('Culzean Castle', 'star', 'A cliff top castle and country park down the coast', 'https://www.nts.org.uk/visit/places/culzean'),
            ('Isle of Arran', 'eye', 'The ferries that cross to the island you can see from the seafront', 'https://www.calmac.co.uk/'), ('Scottish Maritime Museum', 'info', 'Ships and engines at Irvine, up the coast', 'https://www.scottishmaritimemuseum.org/'),
            ('More in South Ayrshire', 'family', 'Beaches, walks and days out from the local tourist board', 'https://destinationsouthayrshire.co.uk/'), ('More air shows', 'calendar', 'See what else is on across the UK', 'https://www.ukairshowguide.co.uk/air-shows-guides')],
    own_pages={'friday-evening': [
        ('happens', 'How it ran in 2026', '', [
            ('16:00', 'clock', TEAL, 'The Festival Village opened, with two hours to look round before the flying.'),
            ('About 18:10', 'plane', RED, 'The Red Arrows opened the evening. The RAF Falcons parachuted in as well.'),
            ('About 20:40', 'moon', PURPLE, 'It finished with Airborne Pyrotechnics, as the last of the light went.')]),
        ('plan', 'Planning your evening', '', [
            ('Wrap up', 'wind', SKY, "It's September in Scotland with the wind off the sea. Bring a proper coat, a hat and a flask."),
            ('Where to stand', 'pin', AMBER, "The middle of the Esplanade looks almost straight at the sunset, which is just before 20:10. Sunglasses help more than you'd think."),
            ('Little ones', 'family', TEAL, "It's a late finish, and jets sound louder in the evening air. Ear defenders and a blanket make a big difference.")]),
        ('home', 'Getting back', '', [
            ('By train', 'swap', RED, "ScotRail ran extra trains in 2026. Look up your last one before you settle in for the finale."),
            ('By car', 'pin', BLUE, "The car parks closed at 22:00 on the Friday in 2026, and you couldn't leave a car overnight."),
            ('Stay over', 'bed', PURPLE, "If you book a room for the Friday night, you can do both days and not rush off in the dark.")]),
    ]},
    access_note="There's no access guide for the 2027 show yet. This is from the 2026 show's own access page, so please check again before you travel.",
    access=[
        ('Blue Badge parking', 'pin', BLUE, "In 2026 there were 400 free spaces at Blackburn Drive, KA7 2XW, right by the village. You couldn't book, so get there early."),
        ('Viewing areas', 'eye', TEAL, "There were two free viewing areas with seats in 2026. They had no roof and were first come, first served, with one companion each."),
        ('How far it is', 'chair', PURPLE, "The two areas were about 125 and 670 metres from the Blue Badge car park in 2026. The Esplanade is flat and paved."),
        ('Toilets', 'info', SKY, "There were accessible toilets on site, RADAR toilets at the Low Green Pavilion and a Changing Places toilet beside the public ones."),
        ('Quiet space', 'ear', AMBER, "There was one in the welfare marquee in 2026. I would find it when you arrive, before you need it."),
        ('Loud aircraft', 'ear', RED, 'Fast jets are very loud. Bring ear defenders for children and anyone sensitive to noise.'),
        ('Assistance dogs', 'paw', PURPLE, "Dogs were allowed in 2026. Only assistance dogs could go into the paid Chill Out Zone."),
        ('Coming by train', 'swap', RED, "It's under a mile from the station to the Low Green. Book help with your train company before you travel."),
        ('Ask for help', 'phone', BLUE, "Use the contact form on the official website before you go. On the day, ask any steward."),
    ],
    access_small="I couldn't find anything official on beach wheelchairs, hearing loops, British Sign Language or a separate carer scheme. I would contact the organisers if you need any of these.",
    access_links=[("The show's accessibility page", AIR + 'ayr-show-accessibility-information/')],
    important_note="The dates and free entry are confirmed for 2027. The rules here are from the 2026 show, with my tips added, so please check the official page before you set off.",
    important=[
        ('Tickets', 'ticket', RED, "You don't need one for the main viewing areas. The adults only zones with seats cost extra in 2026."),
        ('Parking', 'pin', BLUE, "In 2026 it cost £7 more if you turned up without booking, and only if there was space left. I would book as soon as the 2027 ones go on sale."),
        ('The beach', 'wind', SKY, "It was closed to the public on both show days in 2026, as it's too close to the display. Watch from the Esplanade or the Low Green."),
        ('Money', 'star', AMBER, "There were no cash machines on site in 2026, so bring a card and some cash."),
        ('Drink', 'cup', RED, "You could bring your own food and soft drinks in 2026. Alcohol was only allowed in the bar area."),
        ('What to leave at home', 'list', RED, "No barbecues, gas stoves or drones in 2026. The organisers also advised against tents and windbreaks."),
        ('Bikes and scooters', 'swap', PURPLE, "They weren't allowed inside the site in 2026. There was parking for them at the Citadel Leisure Centre."),
        ('Children', 'family', TEAL, "Pick up a free wristband for each child when you arrive, and write your phone number on it. They did these in 2026."),
        ('If something goes wrong', 'question', PURPLE, 'Find the nearest steward, and call 999 in an emergency. Ask them for the first aid or lost person point too.'),
    ],
    weather_note="It's a two day show, so if one day is poor you may get a better one on the other. I would look at the show's social pages before you set off.",
    pack_note=('What to leave at home', "Barbecues, gas stoves and drones weren't allowed in 2026. Alcohol was only for the bar area, so leave your own at home. The organisers advised against tents and windbreaks as well."),
    home=[
        ('By train', 'swap', RED, "It's under a mile to the station. Buy your return on the way in, and expect a queue."),
        ('Park and ride', 'arrow', TEAL, "The shuttles ran every 5 to 10 minutes in 2026. The car parks closed at 22:00 on the Friday and 20:00 on the Saturday."),
        ('Let it clear', 'clock', PURPLE, "The funfair and the food stayed open after the flying in 2026, so there's no need to rush for the first bus."),
        ("Don't get towed", 'info', BLUE, "It was £200 to get your car back from a restricted street in 2026. Use a proper car park."),
    ],
    stay_tips=[
        ('Book early', 'calendar', RED, "Rooms close to the Low Green go first. I would book as soon as you know which day you want."),
        ('Stay the Friday night', 'moon', PURPLE, "You can watch the sunset flying, walk back, and be on the seafront again for the Saturday."),
        ('Try Prestwick or Troon', 'pin', BLUE, "Both are a short train ride up the line, with sea views of their own."),
        ('Glasgow works too', 'swap', TEAL, "The train is just over 50 minutes from Glasgow Central. Check the last one back on the Friday."),
        ('Parking', 'star', SKY, "Ask if your hotel has a space, and how you'll get to it when the roads by the seafront close."),
        ('Motorhomes', 'tent', AMBER, "You couldn't stay overnight in the show car parks in 2026, so book a proper site."),
    ],
)
globals().update(seaside(_c))
HUBS['things-to-do'] = ('More to do', [('festival-village', 'star', 'The armed forces, the funfair and food'), ('friday-evening', 'moon', 'Flying into the sunset'), ('kids-corner', 'family', 'A spotting mission')])
HUBS['line-up'] = ('More for your day', [('festival-village', 'star', 'What to see on the ground')] + HUBS['line-up'][1][1:])

# ---------- where to stay on a map (stay-map/). Run python3 stay-map/make_map.py ayr after changing a town
STAY_MID = 'The Low Green'
STAY_LINE = 'Every place I could pin down, with the Low Green in the middle. Tap a town to see where you can stay there, or start with what matters most to you.'
STAY_BASES = [   # town, what it is good for, and the places there
    ('Ayr seafront', 'About 300 metres from the Low Green, so you can walk back after the Friday night.', ['Fairfield House Hotel']),
    ('Ayr Racecourse', 'By the park and ride, with a hotel and a Club site.', ['The Western House Hotel', 'Ayr Craigie Gardens Club Campsite']),
    ('A77 at Ayr', "On the edge of town, so it's easy to get to by car.", ['Travelodge Ayr', 'Premier Inn Ayr A77/Racecourse', 'Crofthead Holiday Park']),
    ('Heads of Ayr', 'Two holiday parks down the coast.', ['Haven Craig Tara', 'Heads of Ayr Holiday Park']),
    ('Prestwick', 'A short train ride up the line from Ayr.', ['Prestwick Holiday Park', 'Premier Inn Ayr/Prestwick Airport']),
    ('Coylton', 'A holiday park inland, to the east.', ['Sundrum Castle Holiday Park']),
    ('Culzean', 'A Club site by the castle, down the coast.', ['Culzean Castle Camping and Caravanning Club Site']),
    ('Kilmarnock', "On the A77, if you're coming down from Glasgow.", ['Travelodge Kilmarnock']),
    ('Turnberry', 'The furthest one on my map, down the coast.', ['Turnberry Holiday Park']),
]
STAY_PICKS = [('I want to walk back', 'Ayr seafront'), ('I want the park and ride', 'Ayr Racecourse'), ('I want a holiday park', 'Heads of Ayr'), ("I'm getting the train in", 'Prestwick'), ("I'm coming from Glasgow", 'Kilmarnock')]
STAY_SHOWS = [('Friday 3 September', 'In 2026 the flying finished at about 20:40'), ('Saturday 4 September', 'In 2026 the last display was listed for 17:32')]
STAY_ASK = ('Which day are you going?', 'Pick a day')
JUMPS = dict(JUMPS, **{'where-to-stay': [('Pick a base', '#stayMap')] + [j for j in JUMPS['where-to-stay'] if j[1] != '#stayMap']})
# ---------- end of the map

# until there are real photos from this show
AI_NOTE = ('AI images are used in this guide', [
    "I haven't got any photos of my own from this show yet, so the pictures of people and places on these pages are AI images. They're only here to help with the look of the guide.",
    "I don't want to keep using AI. I'd much rather show you what the show really looks like, so if you have any photos you'd like to share on the site, please email them to me."], 'Email your photos')

LIGHT_DAY = (9, 4)      # the day the sun times are for

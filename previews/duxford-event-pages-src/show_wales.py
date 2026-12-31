"""Everything about the Wales Airshow in Swansea, a free two day seaside show. seaside.py holds what every seaside show shares.

Build with: python3 build.py wales

Facts are from walesnationalairshow.com and Jack's live page. The 2027 dates, free entry and the 10:00 to 18:00 ground displays are on the official
site for 2027. Flying times, the evening show, parking and road closures are from 2026 and say so."""
from seaside import *

AIR = 'https://www.walesnationalairshow.com/'
_c = dict(
    key='wales', show='Wales Airshow', path='walesairshow', place='Swansea', official=AIR, points_id='photoPoints', ideas=4,
    replacements=[('into the sun around 12:00 to 14:00, side light from your right from about 14:20.', 'into the sun from about 10:15 to 14:15, then side light from your right until about 16:35.', 1), ('from about 17:20 the sun is behind your right shoulder, the best light of the day.', 'side light from about 13:10, and the sun is behind you from about 14:55, the best light of the day.', 1),
                  ('Yes, Civic Centre</em>', 'In 2026, check first</em>', 1), ('<p>The Civic Centre Changing Places toilet is about 50 metres from the accessible viewing area there.', '<p>The show lists the Civic Centre Changing Places toilet, about 50 metres from the accessible viewing area there, but a council notice suggests it has closed, so please check before you rely on it.', 1),
                  ('<span>Llansamlet, near M4 junction 44', '<span>Llandarcy, by the M4', 1), ('I last checked them in October 2026, and they are all within 25 miles of the seafront.', 'They are all within 25 miles of the seafront.', 1)],
    views3d=[('bay', 'bay', 'A 3D view of the promenade, the sand and the curve of the bay'), ('evening', 'evening', 'A 3D view of the bay and a far headland in soft evening light'),
             ('beach', 'beach', 'A 3D view of a long sandy beach with the city behind it')],
    extra=[('saturday-evening', 'Saturday evening', 'your-days', []), ('ground-displays', 'The ground displays', 'things-to-do', [])], extra_hub=('ground-displays', 'star', 'What to see along the promenade'),
    pages={
        'overview': dict(photo='typhoon_burn', tile='', intro="=Two free days of flying over Swansea Bay, at the start of the school summer holidays.|The bay curves right round to Mumbles, so you get a big open view from anywhere along the promenade. The dates are confirmed, and the flying times and aircraft are still to come.",
                         callout=('Saturday 24 and Sunday 25 July 2027', 'Pick your day', '#your-days')),
        'your-days': dict(photo='reds_five', tile='Saturday or Sunday, and whether there is an evening show.', intro="=It's free on both days, so it mostly comes down to how late you want to stay.|In 2026 the Saturday carried on into the night, and the Sunday started earlier and finished mid afternoon."),
        'getting-here': dict(photo='ai_station', tile='Park and Ride, the car parks, the train and the road closures.', intro='=The Park and Ride, the car parks, the train and the seafront road closures, all in one place.|The 2027 travel plans are not out yet, so this is how it worked in 2026.'),
        'line-up': dict(photo='spit', tile='The 2026 displays to give you an idea, until 2027 is announced.', intro="=No aircraft have been announced for 2027 yet, so this is the 2026 line-up to give you an idea.|I'll add aircraft here as they are confirmed. Line-ups can change right up to show day."),
        'where-to-watch': dict(photo='bay', tile='The promenade, the beach and the hills, compared, with a map for photographers.', intro="=The middle of the show is by the Cenotaph, and the busy stretch runs from there to the Civic Centre.|You look south east over the bay, so the sun is in front of you around lunchtime and comes round to your right through the afternoon."),
        'seafront': dict(photo='beach', tile='The best spots, the huge tides and a map to pick your pitch.', intro="=Swansea Bay has one of the biggest tides in the world, up to 10.4 metres, so the beach you see at lunchtime may not be there later.|Have a look at the spots, the tide times and the map here before you pick your pitch."),
        'photography': dict(photo='smoke_tip', tile='The light, settings for what is flying, and what to bring.', intro="=The light gets better as the afternoon goes on.|You're looking towards the sun at lunchtime. By about 16:35 it's behind you at the Cenotaph, and earlier than that at the Brynmill end.",
                            callout=('See where the sun will be before you go', 'Use the sun dial', '#photography', 'sunDial')),
        'on-the-day': dict(photo='chinook', tile='Your day planner, the live weather, food, facilities and help.', intro="=All the important information for show day in one place, from what to bring and access to the weather and what to do if something goes wrong.|Answer a few quick questions and I'll put together a personal plan for you to print or save.",
                           callout=('Know which day you are coming?', 'Make my day plan', '#on-the-day', 'dayplan')),
        'where-to-stay': dict(photo='ai_hotel', tile='Hotels in the city, budget chains and campsites.'),
        'things-to-do': dict(photo='blue_smoke', tile="The ground displays, Kids' Corner, Mumbles and Gower.", intro="=The ground displays run along the promenade, with the city behind you and Mumbles just round the bay."),
        'quick-checker': dict(photo='ai_family', tile='Six quick questions to see if this show suits your group.'),
        'compare-shows': dict(photo='b17_front', tile='Swansea next to three shows people often weigh it up against.'),
        'show-scores': dict(photo='harvard_bank', tile='My rating out of five for each part of the day.'),
        'getting-home': dict(photo='ai_seafront', tile='The last trains, the Park and Ride and the crowds.', intro='=Everyone leaves the seafront together, and the main road was shut in 2026, so it helps to know your way home before you go.'),
        'sun-and-light': dict(photo='lanc_over', tile='When the light is best at each spot.', intro='=When the sun is in front of you at each part of the bay, and when it comes round behind.'),
        'camera-settings': dict(photo='spit_green', tile='A starting point for the aircraft and the weather.'),
        'kit-and-checklists': dict(photo='ai_bigbag', tile='A kit planner, two lists to tick off, and a copy to print.'),
        'accessibility': dict(photo='ai_wheelchair', tile='Viewing areas, parking, toilets and who to ask.', intro='=Viewing areas, parking, toilets and who to ask, for anyone who needs a bit more planning.'),
        'weather': dict(photo='ai_rainphoto', tile='The live forecast, sea mist and wind.', intro='=The live forecast for the bay, and what mist, cloud and wind do to the flying.'),
        'what-to-pack': dict(photo='ai_daybag', tile='A list to tick off for a day by the sea.', intro='=A day by the sea needs different kit from a day on an airfield. Tick things off as you go.'),
        'how-the-day-runs': dict(photo='wildcats', tile='A sample day, based on the 2026 timings.', intro='=This is a sample day based on the 2026 timings, as the 2027 flying times are not out yet.'),
        'food-and-facilities': dict(photo='ai_burgers', tile='Food, toilets, access and what you can bring.'),
        'help-on-the-day': dict(photo='reds_pair', tile='What to do if something goes wrong, and quick answers.'),
        'saturday-evening': dict(photo='moon', tile='What Afterburn was, and if it is coming back.', intro="=In 2026 the Saturday had a new evening show called Afterburn, with jets, pyrotechnics, drones and fireworks.|The council is thinking about doing it again. It isn't confirmed for 2027, so please don't book around it yet."),
        'ground-displays': dict(photo='pitts', tile='Simulators, the armed forces, music and a funfair.', intro="=The ground displays run along the promenade and Oystermouth Road, from the Civic Centre to Brynmill Lane.|They're free to walk round, and the official site has them open from 10:00 to 18:00 on both days."),
        'kids-corner': dict(photo='ai_ears', tile='A spotting mission for children, and tips for a family day.'),
    },
    glance={
        'overview': ('At a glance', [('Dates', 'Saturday 24 and Sunday 25 July 2027'), ('Tickets', 'None needed, it is free'), ('Ground displays', '10:00 to 18:00 on both days'), ('Middle of the show', 'By the Cenotaph, near SA1 4PQ')]),
        'your-days': ('What you pay for', [('Watching the show', 'Free, both days'), ('Park and Ride', '£10 a car in 2026, bus included'), ('Event car parks', '£10 to £25 in 2026'), ('Official app', '£1.99 in 2026')]),
        'line-up': ('Who flew in 2026', [('Fast jet', 'RAF Typhoon, on both days'), ('Historic', 'Navy Wings, a Dakota and the Strikemaster Pair'), ('Aerobatics', 'Wingwalkers, The Starlings, Firebirds and the Jet Pitts'), ('Saturday evening', 'Typhoon, Firebirds and Otto the Helicopter')]),
        'where-to-watch': ('At a glance', [('First time here', 'By the Cenotaph'), ('More room', 'Towards Brynmill'), ('Best for photos', 'The Brynmill end, from about 14:55')]),
        'photography': ('At a glance', [('Best light', 'From about 16:35 at the Cenotaph'), ('Earlier light', 'From about 14:55 at the Brynmill end'), ('Shutter speed for propellers', '1/160 to 1/250'), ('Bring', 'Your longest lens, as the display is well out')]),
        'on-the-day': ('At a glance', [('Ground displays', '10:00 to 18:00'), ('Saturday flying', '13:45 to about 17:30 in 2026'), ('Sunday flying', '12:26 to about 15:30 in 2026'), ('Barbecues', 'Not allowed')]),
    },
    rail_line='Swansea station, about 2 miles from the middle', car_line='Park and Ride or a booked car park in 2026', jump_park=[('Parking', 'Compare Driving Options')],
    feature={'photo': 'smoke_line', 'title': 'Check the tide first', 'words': ['The sea in Swansea Bay goes out for a very long way, and it comes back just as far.',
             "The range is up to 10.4 metres. If you want to watch from the sand, look up the times before you put your blanket down, and keep the children and the picnic above the tide line."], 'button': 'More about the seafront', 'page': 'seafront'},
    roll=['reds_nine', 'lanc_typhoon', 'mustang_spit', 'swordfish', 'bronco', 'vampires', 'invader'],
    faqs=['Is it really free?', 'What time does it start?', 'Is there an evening show?', 'Where can I park?', 'Is there an official app?', 'Will the tide cover the beach?'],
    cal_title='How a show day runs',
    strip=[('10:00', 'Ground displays open', 'Along the promenade, on both days'), ('12:26', 'Sunday flying', 'The 2026 start time'), ('13:45', 'Saturday flying', 'The 2026 start time'), ('18:00', 'Ground displays close', 'On both days'), ('20:55', 'Saturday evening', 'In 2026. Not confirmed for 2027')],
    days=[('Saturday 24 July', 'moon', PURPLE, 'In 2026 the flying ran from 13:45 to about 17:30, with the Afterburn evening show after it. The evening is not confirmed for 2027.'),
          ('Sunday 25 July', 'sun', AMBER, 'In 2026 it started at 12:26 and finished at about 15:30. That suits younger children, and gives you an easier journey home.')],
    train=['Trains to Swansea, with live times', 'Any changes on the way', 'The bus or the walk from the station to the seafront'],
    stay_kinds=[('Search sites', 'search', SKY, 'Search site'), ('Campsites', 'camp', TEAL, 'Campsite'), ('Chain hotels', 'chain|budget', RED, 'Chain hotel'), ('Hotels nearby', '.', PURPLE, 'Hotel')],
    spots_far="These follow the 2026 layout. The 2027 map isn't out yet, and spot 6 is off the edge of this picture, so its pin only shows the direction.",
    spots=[
        ('1', 'The promenade by the Cenotaph', "The main crowd view, close to the commentary and the ground displays. The display line is over 700 metres out.", "Use your longest lens. The sun moves off to your right from about 14:15 and is behind you from about 16:35."),
        ('2', 'The Flight Deck', 'A paid area on the crowd line. In 2026 it had seats, a bar, food and its own toilets.', "The official site is offering it for 2027 but hasn't put a price up. Ask about tripods before you book."),
        ('3', 'By the Secret Bar and Café', 'The most square on view of the middle of the display, for crossing passes and breaks.', "Come here later on. The sun is in front of you until about 14:20 and behind you from about 16:45."),
        ('4', 'West end, by Brynmill Lane', 'A view along the display line, so aircraft come towards you and not only across.', "This is where I would stand for the light. It's side on from about 13:10 and behind you from about 14:55."),
        ('5', 'The sand by the Civic Centre', 'Lots of room and nothing in front of you, with a view across to Mumbles.', "You face the sun from about 13:05 to 17:35, so it's better for watching than for close ups. Check the tide first."),
        ('6', 'Civic Centre promenade, for the evening', 'Looking west along the bay for any evening show, with the last of the light behind the aircraft.', "Sunset is at about 21:15. Check the evening show is on before you wait for it."),
    ],
    light_note='I worked these out for Saturday 24 July 2027, looking the way it says for each spot. The Sunday is almost the same.',
    light=[('The Cenotaph', RED, '10:15 to 14:15', '14:15 to 16:35', 'From about 16:35'), ('The Flight Deck', TEAL, '09:30 to 13:50', '13:50 to 15:55', 'From about 15:55'),
           ('West end, by Brynmill Lane', PURPLE, 'Until about 13:10', '13:10 to 14:55', 'From about 14:55'), ('The sand by the Civic Centre', SKY, '13:05 to 17:35', 'From about 17:35', 'Until about 11:05')],
    d3_alt='Swansea Bay in the 3D view, with the promenade, the sand and the ground displays', d3_places=('Four places to stand', 'The Cenotaph, the Flight Deck, the café and the beach'), d3_real='The bay, the promenade and the roads are laid out from the map',
    cards=('smoke_line', 'spitfire_pan'),
    times=[
        ('lunch', 'Lunchtime', ["Smoke and clean shapes, as the sun is in front of you.", "The Brynmill end, where it comes round to the side first.", "Add about two thirds of a stop so the aircraft aren't black. 1/1250 for jets and 1/320 for propellers."]),
        ('after', 'Afternoon', [0, "Brynmill from about 14:55, or the Cenotaph from about 16:35, with the sun behind you.", "Take your exposure compensation back off. Work down to 1/160 for propellers once you have some safe ones."]),
        ('night', 'If there is an evening show', [2, "The Civic Centre promenade, looking west into the last of the light.", "Start at 1/500 and f/4 for a jet in reheat. For drones and fireworks, use a tripod and try 1 to 4 seconds."]),
        ('cloud', 'Cloud or mist', ["Landing lights and smoke, as they both stand out against a dull sky.", "Stay near the middle, where the closest passes are.", "Add up to one stop, and let the ISO go up before you lose your shutter speed."]),
    ],
    shots=[
        ('Say it is Swansea', 'reds_smoke', 1, 'f/8 at about 1/1000, with a standard zoom.'),
        ('Top of the wings', 'hurricane', "Wait for the turn at the west end, when aircraft roll to run back in and the light catches the wings.", '1/320 for propellers or 1/1250 for jets, in short bursts.'),
        ('Leave room for the smoke', 'reds_colour', "Zoom out more than you think, and leave more space behind the aircraft than in front.", '1/1000 or faster at f/8.'),
        ('Propeller blur', 'p47', "Pan smoothly with the aircraft and keep moving after you press the shutter. A clear sky hides mistakes, so it's a good place to practise.", 'Shutter priority at 1/160 to 1/250, with stabilisation in panning mode.'),
        ('Helicopters', 'apache', "They hover in one place, so you have time to get your framing right. Wait for the nose to come round to you.", '1/200 or slower, so the rotor blades blur.'),
        ('Drones and fireworks', 'typhoon_top', 3, 'ISO 100 to 400 at f/8 on a tripod, for a few seconds.'),
    ],
    sea_line="These are the places I would choose from, right round the bay from Mumbles to the Marina. The numbers match the map further down.",
    sea_ways=[('From Mumbles', 'evening', '#32B4AF', "This looks back across the whole bay from about 5 km away, with the city behind the aircraft. They'll look small, so it suits a picnic and wide photos more than close ups."),
              ('Along the promenade', 'bay', '#6950A1', "In summer the Swansea Bay Rider land train runs along the promenade between Mumbles and Blackpill. It's a gentle way to get along the bay with little ones, so check if it's running on the show weekend.")],
    sea_boat="The water in front of the crowd is part of the display area. There's a maritime exclusion zone, and swimming isn't allowed during the show. Please read the official sailing restrictions for 2027 before you go out. I haven't found a confirmed boat trip to watch the show.",
    things=('The ground displays', "Simulators, military displays, cadets, live music, a funfair and lots of food, all along the promenade.", "When you need a break, the city centre, the marina and the museums are a short walk behind you."),
    museum=[('Up close', 'plane', TEAL, 'Static aircraft and military displays, with people on hand to answer questions.'),
            ('Simulators and rides', 'star', RED, 'A good one for children between displays. Go early, as the queues build.'),
            ('Food and music', 'cup', PURPLE, 'Stalls, bars and live music along the front. There are water refill points as well.')],
    museum_note="This is from the official site's ground displays page, which doesn't have a full 2027 list yet.",
    nearby=[('Mumbles Pier', 'star', 'A Victorian pier at the far end of the bay', 'https://www.mumbles-pier.co.uk/'), ('National Waterfront Museum', 'clock', 'Free, in the marina', 'https://museum.wales/swansea/'),
            ('Rhosili and Gower', 'sun', 'One of the best beaches in Wales', 'https://www.nationaltrust.org.uk/visit/wales/rhosili-and-south-gower-coast'), ('Plantasia', 'paw', 'An indoor rainforest in the city', 'https://www.plantasiaswansea.co.uk/'),
            ('The LC', 'family', 'A water park near the seafront', 'https://www.thelcswansea.com/'), ('More air shows', 'calendar', 'See what else is on across the UK', 'https://www.ukairshowguide.co.uk/air-shows-guides')],
    own_pages={
        'saturday-evening': [
            ('happens', 'What Afterburn was in 2026', '', [
                ('20:55', 'plane', RED, 'The RAF Typhoon opened it, with its afterburners glowing against the evening sky.'),
                ('After that', 'moon', PURPLE, 'The Firebirds, and Otto the Helicopter with pyrotechnics.'),
                ('21:50', 'star', AMBER, 'A 200 drone display about Swansea and its history, with fireworks to finish.')]),
            ('plan', 'If it comes back', '', [
                ('Break up the day', 'clock', TEAL, "It's a long time to be on the seafront. Have a proper meal in town, and check the start time before you head back."),
                ('Get home', 'swap', BLUE, "In 2026 the Park and Ride ran until 22:30 on the Saturday. The finale started at 21:50, so you had to go straight to the bus."),
                ('Seats', 'chair', SKY, "There were paid seats for the evening in 2026. You could still watch for free from the promenade.")]),
        ],
        'ground-displays': [
            ('there', "What's there", '', [
                ('Military displays', 'plane', TEAL, 'Vehicles, kit and crews to talk to. If anyone in your group is thinking of joining up, ask them what the job is really like.'),
                ('Static aircraft and simulators', 'dial', PURPLE, 'Aircraft and cockpits you can get close to.'),
                ('Funfair, music and food', 'star', RED, 'Rides, live music, bars and stalls from one end to the other. Rides cost extra.')]),
            ('when', 'Getting the best of it', '', [
                ('Go at 10:00', 'clock', AMBER, "You get a good couple of hours before the flying, if the 2027 times are like the 2026 ones."),
                ('It is a long line', 'pin', BLUE, "It runs from the Civic Centre to Brynmill Lane, so do one half before the flying and the other half after."),
                ('Free wristbands', 'family', SKY, "Ask for a child wristband at an information point, by the Cenotaph or the Civic Centre.")]),
        ],
    },
    access_note="This is from the official website's page for disabled visitors. It isn't dated for 2027, so please check it again before you travel.",
    access=[
        ('Viewing areas', 'eye', TEAL, "There's one by the Cenotaph and one at the Civic Centre, with a steward, an accessible toilet and chairs for companions. They're first come, first served."),
        ('Parking', 'pin', BLUE, "Every event car park had accessible spaces in 2026. You couldn't reserve one, so get there early."),
        ('Changing Places', 'info', SKY, "The official site lists several, including the Quadrant bus station, the LC, the National Waterfront Museum and Swansea station."),
        ('Civic Centre toilets', 'question', AMBER, "The show lists a Changing Places toilet here, but a council notice suggests these toilets have closed. Please check before you rely on them."),
        ('Hiring a scooter', 'chair', PURPLE, "You can hire mobility equipment at the city bus station. Email swanseamobilityhire@swansea.gov.uk to book."),
        ('Getting about', 'chair', TEAL, "The promenade is flat and paved. The beach is sand, and the tide can cover a lot of it."),
        ('Loud aircraft', 'ear', RED, "The Typhoon is very loud. The show doesn't hand out ear defenders, so bring your own."),
        ('Assistance dogs', 'paw', PURPLE, "The organisers advise against bringing dogs because of the noise. Think about how yours copes with jets."),
        ('Ask for help', 'phone', BLUE, 'Email special.events@swansea.gov.uk or call 01792 637300 before you go. On the day, ask any steward.'),
    ],
    access_small="I couldn't find anything official on beach wheelchairs, hearing loops, British Sign Language or a quiet area. I would contact the organisers if you need any of these.",
    access_links=[("The show's page for disabled visitors", AIR + 'information/visitor-information/disabled-visitors/')],
    important_note="The dates and free entry are confirmed for 2027. The rest is from the official website or the 2026 show, with my tips added, so please check before you set off.",
    important=[
        ('Tickets', 'ticket', RED, "You don't need one. The Flight Deck is a paid extra with seats, and its 2027 price isn't out yet."),
        ('Parking', 'pin', BLUE, "In 2026 the car parks were £10 to £25 and most could be booked ahead. I would do that as soon as the 2027 ones open."),
        ('Road closures', 'swap', PURPLE, "Oystermouth Road and Mumbles Road were closed for the whole weekend in 2026, so plan a way in that doesn't use the seafront."),
        ('The tide', 'wind', SKY, "It can cover most of the beach. Look up the times and don't leave your things on the sand."),
        ('Swimming and boats', 'info', RED, "There's an exclusion zone on the water during the show, so no swimming and no boats in front of the crowd."),
        ('Barbecues and drones', 'list', RED, "Neither is allowed. Bring a picnic, and leave the drone at home."),
        ('Water', 'cup', TEAL, "There are refill points along the front, so bring a bottle."),
        ('The app', 'phone', AMBER, "The official one is £1.99, or a free update if you've bought it before. It has the timetable and live updates."),
        ('If something goes wrong', 'question', PURPLE, 'First aid and lost children points are by the Cenotaph and the Civic Centre. Call 999 in an emergency.'),
    ],
    weather_note="It's a two day show, so if one day is poor you may get a better one on the other. I would look at the show's social pages before you set off.",
    pack_note=('What to leave at home', "No barbecues and no drones, and the organisers would rather you left the dog at home. I couldn't find a rule on gazebos, so please check before you bring one."),
    home=[
        ('Park and Ride', 'swap', RED, "In 2026 the last buses were at 22:30 on the Saturday and 20:00 on the Sunday. The car park shuts, so don't miss it."),
        ('By train', 'arrow', TEAL, "The organisers say to allow an hour to get back to the station. It's about 2 miles, so check your train before you set off."),
        ('Let it clear', 'clock', PURPLE, "The ground displays stay open until 18:00. Have another look round, or walk into town for something to eat."),
        ('By car', 'pin', BLUE, "The main seafront road didn't reopen until early on the Monday in 2026. Know your way out before you start the engine."),
    ],
    stay_tips=[
        ('Book early', 'calendar', RED, "It's the first weekend of the summer holidays, so rooms go quickly."),
        ('City centre', 'pin', BLUE, "You can walk to the seafront and the station, and leave the car where it is."),
        ('Mumbles', 'star', PURPLE, "It's lovely, but the road along the bay was closed in 2026. Ask how you'd get in and out."),
        ('Check the parking', 'info', AMBER, "Ask if road closures could stop you getting to the hotel car park over the weekend."),
        ('Gower', 'tent', TEAL, "Lots of campsites and some of the best beaches in Wales. It's a slow drive in, so leave early."),
        ('Cardiff works too', 'swap', SKY, "It's about an hour by train. Check the last one back, more so on a Saturday."),
    ],
)
globals().update(seaside(_c))
HUBS['things-to-do'] = ('More to do', [('ground-displays', 'star', 'What to see along the promenade'), ('kids-corner', 'family', 'A spotting mission'), ('saturday-evening', 'moon', 'Afterburn, and if it is coming back')])
HUBS['your-days'] = ('Still deciding?', HUBS['your-days'][1])
D3_NOTE = "It's a planning guide, not an official plan. The aircraft are examples, not the 2027 line-up. The button opens my list of shows, so pick Wales from there."
JUMPS['food-and-facilities'] = [('What you can bring', '#gtk'), ('Food and drink', 'Food & drink'), ('What to expect', 'What to expect')]

# ---------- where to stay on a map (stay-map/). Run python3 stay-map/make_map.py wales after changing a town
STAY_MID = 'The Cenotaph'
STAY_LINE = 'Every place I could pin down, with the Cenotaph in the middle. Tap a town to see where you can stay there, or start with what matters most to you.'
STAY_BASES = [   # town, what it is good for, and the places there
    ('Swansea centre', "You can walk down to the seafront from here, and there's the most choice.", ['Swansea Marriott Hotel', 'Travelodge Swansea Central', 'Premier Inn Swansea City Centre', 'Morgans Hotel']),
    ('SA1 Waterfront', 'Just east of the city centre, by the docks.', ['Village Hotel Swansea', 'Premier Inn Swansea Waterfront']),
    ('Morriston', 'A caravan park on the north side of the city.', ['Riverside Caravan Park']),
    ('Llandarcy', "By the M4, if you're coming from the east.", ['Holiday Inn Express Swansea East']),
    ('Penmaen', 'Two campsites out on the Gower.', ['Three Cliffs Bay Holiday Park', 'Nicholaston Farm Caravan and Camping']),
    ('Horton', 'A holiday park on the south Gower coast.', ['Bank Farm Leisure Park']),
    ('Rhossili', 'A campsite near the end of the Gower.', ['Pitton Cross Caravan and Camping Park']),
    ('Llangennith', 'The furthest one on my map, out on the west of the Gower.', ['Hillend Camping Park']),
]
STAY_PICKS = [('I want to walk to the show', 'Swansea centre'), ("I'm coming down the M4", 'Llandarcy'), ("I'm bringing a tent", 'Penmaen'), ('I want a longer break', 'Rhossili')]
STAY_SHOWS = [('Saturday 24 July', 'In 2026 the drones and fireworks started at about 21:50, and the 2027 evening is not confirmed yet'), ('Sunday 25 July', 'In 2026 the flying finished at about 15:30')]
STAY_ASK = ('Which day are you going?', 'Pick a day')
STAY_SHORT = {'Swansea centre': 'City centre'}
JUMPS = dict(JUMPS, **{'where-to-stay': [('Pick a base', '#stayMap')] + [j for j in JUMPS['where-to-stay'] if j[1] != '#stayMap']})
# ---------- end of the map

LIGHT_DAY = (7, 24)      # the day the sun times are for

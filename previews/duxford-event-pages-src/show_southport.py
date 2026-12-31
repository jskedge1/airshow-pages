"""Everything about Southport Air Show, which joins the Armed Forces Day National Event on Saturday 26 June 2027. seaside.py holds what every seaside show shares.

Build with: python3 build.py southport

Facts are from visitsouthport.com, sefton.gov.uk, armedforcesday.org.uk and Jack's live page. The council has confirmed the date, the place, a flypast and
"elements of the Southport Air Show". Entry, times and aircraft are not confirmed, so those are from August 2026 and say so."""
from seaside import *

AIR = 'https://www.visitsouthport.com/whats-on/top-events/armed-forces-day/'
OLD = 'https://www.visitsouthport.com/whats-on/top-events/southport-airshow/'
_c = dict(
    key='southport', show='Southport Air Show', path='southport-air-show', place='Southport', official=AIR, points_id='photoMap', ideas=4, removed={'whatyousee': 'line-up', 'postcard': 'things-to-do'},
    views3d=[('sands', 'sands', 'A 3D view of the pier crossing a wide sandy beach'), ('crowd3d', 'crowd3d', 'A 3D view of the crowd along the edge of the sand'),
             ('shore', 'shore', 'A 3D view of the shoreline with small boats out at sea')],
    extra=[('armed-forces-day', 'Armed Forces Day', 'your-days', [])], extra_hub=('armed-forces-day', 'star', 'What is different for 2027'),
    pages={
        'overview': dict(photo='typhoon_burn', tile='', intro="=Southport hosts the Armed Forces Day National Event on Saturday 26 June 2027, with elements of the air show as part of it.|There'll be a parade, a flypast and military displays on the seafront and in the town. The times, the aircraft and whether you need a ticket are still to come.",
                         callout=('Saturday 26 June 2027', 'What is different this time', '#armed-forces-day')),
        'your-days': dict(photo='reds_smoke', title='Your day', tile='The one confirmed day, and what happened over two days in 2026.', intro="=Saturday 26 June is the only day confirmed for 2027, so that's the one to put in your diary.|The air show normally runs over a weekend. I've kept the 2026 details here to give you an idea of what to expect."),
        'getting-here': dict(photo='ai_station', tile='Merseyrail, Northern, the car parks and the event signs.', intro='=The trains, the car parks, the buses and the event signs, all in one place.'),
        'line-up': dict(photo='rafale', tile='The 2026 displays to give you an idea, until 2027 is announced.', intro="=No aircraft have been named for 2027 yet, so this is the 2026 line-up to give you an idea.|I'll add aircraft here as they are confirmed. Line-ups can change right up to show day."),
        'where-to-watch': dict(photo='crowd3d', tile='Six stretches of the seafront, compared, with a map for photographers.', intro="=The crowd lines the seawall, Marine Drive and the sand, looking out to the north west.|These spots are from the 2026 layout. The site could be different for Armed Forces Day, so check the map when it comes out."),
        'seafront': dict(photo='sands', tile='The best spots, the tide times and a map to pick your pitch.', intro="=Southport has a huge beach, and the sea goes a very long way out.|That gives you lots of room, but the sand stays wet and the tide comes back quickly, so have a read of this before you set up on it."),
        'photography': dict(photo='blue_smoke', tile='The light, settings for what is flying, and what to bring.', intro="=The sun is behind you until early afternoon, then it moves round over the sea.|I would start in the middle of the seawall, then walk to the slipway end from about 15:00.",
                            callout=('See where the sun will be before you go', 'Use the sun dial', '#photography', 'sunDial')),
        'on-the-day': dict(photo='chinook', tile='Your day planner, the live weather, food, facilities and help.', intro="=All the important information for show day in one place, from what to bring and access to the weather and what to do if something goes wrong.|Answer a few quick questions and I'll put together a personal plan for you to print or save.",
                           callout=('Coming on the Saturday?', 'Make my day plan', '#on-the-day', 'dayplan')),
        'where-to-stay': dict(photo='ai_hotel', tile='Hotels in Southport, budget chains and campsites.'),
        'things-to-do': dict(photo='pitts', tile="The Military Village, Kids' Corner and days out nearby.", intro="=There was plenty on the ground in 2026, and Armed Forces Day should mean even more of it."),
        'quick-checker': dict(photo='ai_family', tile='Six quick questions to see if this show suits your group.'),
        'compare-shows': dict(photo='lanc_bank', tile='Southport next to three shows people often weigh it up against.'),
        'show-scores': dict(photo='harvard_fly', tile='My rating out of five for each part of the day.'),
        'getting-home': dict(photo='ai_seafront', tile='The last trains, the car parks and the crowds.', intro='=Everyone leaves the seafront together, so it helps to know how you are getting home before you go.'),
        'sun-and-light': dict(photo='shore', tile='When the light is best at each spot.', intro='=When the sun is behind you at each part of the seafront, and when it moves round in front.'),
        'camera-settings': dict(photo='spit', tile='A starting point for the aircraft and the weather.'),
        'kit-and-checklists': dict(photo='ai_bigbag', tile='A kit planner, two lists to tick off, and a copy to print.'),
        'accessibility': dict(photo='ai_wheelchair', tile='Parking, viewing areas, toilets and who to ask.', intro='=Parking, viewing areas, toilets and who to ask, for anyone who needs a bit more planning.'),
        'weather': dict(photo='ai_rainphoto', tile='The live forecast, sea mist and wind.', intro='=The live forecast for the seafront, and what mist, cloud and wind do to the flying.'),
        'what-to-pack': dict(photo='ai_daybag', tile='A list to tick off for a day by the sea.', intro='=A day on the beach needs different kit from a day on an airfield. Tick things off as you go.'),
        'how-the-day-runs': dict(photo='wildcats', tile='A sample day, based on the 2026 timings.', intro='=This is a sample day based on the 2026 timings, as the 2027 ones are not out yet.'),
        'food-and-facilities': dict(photo='ai_burgers', tile='Food, toilets, access and what you can bring.'),
        'help-on-the-day': dict(photo='red_single', tile='What to do if something goes wrong, and quick answers.'),
        'armed-forces-day': dict(photo='apache', tile='What is confirmed, and what is still to come.', intro="=Southport is hosting the Armed Forces Day National Event on Saturday 26 June 2027.|Visit Southport says it will feature elements of the air show. Nothing has been announced about the usual weekend at the end of August."),
        'kids-corner': dict(photo='ai_ears', tile='A spotting mission for children, and tips for a family day.'),
    },
    glance={
        'overview': ('At a glance', [('Date', 'Saturday 26 June 2027'), ('Entry', 'Not confirmed. £13 plus a fee in 2026'), ('Flying', 'About 12:00 to 17:00 in 2026'), ('Station', 'Southport, about 10 minutes on foot')]),
        'your-days': ('What you pay for', [('Entry in 2027', 'Not confirmed. £13 plus a fee in 2026'), ('Under 16s', 'Free in 2026'), ('Official car parks', '£10 a car in 2026')]),
        'line-up': ('Who was in the 2026 line-up', [('Display team', 'The Red Arrows'), ('Fast jet', 'RAF Typhoon, on the Sunday'), ('Historic', 'P-51 Mustang, A-26 Invader and the Battle of Britain Memorial Flight'), ('Aerobatics', 'Wingwalkers, The Starlings and the Jet Pitts')]),
        'where-to-watch': ('At a glance', [('First time here', 'The middle of the seawall'), ('More room', 'On the sand'), ('Firm ground', 'The viewing areas by the pier')]),
        'photography': ('At a glance', [('Best light', 'Until about 14:10 from the seawall'), ('Then move to', 'The slipway end, good until about 16:40'), ('Shutter speed for propellers', '1/160 to 1/250'), ('Watch out for', 'Wet sand and salt on your kit')]),
        'on-the-day': ('At a glance', [('Car parks open', '09:00 in 2026'), ('Gates open', '10:00 in 2026'), ('Flying', 'About 12:00 to 17:00 in 2026'), ('Barbecues', 'Not allowed on the beach')]),
    },
    rail_line='Southport station, about 10 minutes on foot', car_line='PR8 1RY and the event signs, in 2026', jump_park=[('Parking', 'Car Parks in Southport')],
    feature={'photo': 'smoke_line', 'title': "It's in June this time", 'words': ['The date to save is Saturday 26 June, when parts of the air show join Armed Forces Day.',
             "The air show is usually at the end of August, but nothing has been announced about that weekend for 2027. I wouldn't book anything for the bank holiday yet."], 'button': "See what's confirmed", 'page': 'armed-forces-day'},
    roll=['reds_nine', 'mustang_spit', 'invader', 'lanc_typhoon', 'beech', 'bronco', 'hurricane'],
    faqs=['When is it in 2027?', 'Do I need a ticket?', 'Is Armed Forces Day the same event?', 'Can I bring my dog?', 'Can I have a BBQ?', 'Is there anything for the kids?'],
    cal_title='How the day ran in 2026',
    strip=[('09:00', 'Car parks open', 'Pay on arrival'), ('10:00', 'Gates open', 'Save your spot, then look round'), ('12:00', 'Flying starts', 'About this time'), ('17:00', 'Flying ends', 'About this time'), ('2027', 'Still to come', 'The parade, flypast and display times')],
    days=[('Saturday 26 June', 'calendar', TEAL, "This is the confirmed day, with the parade, the flypast and the displays. I would plan everything around it."),
          ('What about the Sunday?', 'question', AMBER, "Nothing is confirmed for Sunday 27 June. Please don't book a room for two days of flying until the council says there will be some.")],
    train=['Trains to Southport, with live times', 'Any changes on the way', 'The walk from the station to the seafront'],
    spots_far="These follow the 2026 site. The 2027 layout isn't out yet, so please go by the signs and the stewards on the day.",
    spots=[
        ('1', 'Middle of the seawall', "The whole display, over the heads of people on the sand. The wall is about two metres up, so it works like a grandstand.", 'Shoot from here first. The sun stays behind you until about 14:10.'),
        ('2', 'Pier end of the seawall', 'Wider photos with the pier under the aircraft.', "The pier is closed for restoration, so there may be work going on in your background."),
        ('3', 'Front of the crowd, on the sand', 'The closest view, with nothing in front of you.', "Bring something waterproof to sit on. Watch the tide, and move when the stewards ask."),
        ('4', 'Slipway end of the seawall', 'You look up the coast, so aircraft come towards you with the sun off to your left.', "This is my pick from about 15:00 to the end. The sun doesn't move off to the side until about 16:40."),
        ('5', 'Viewing areas by the pier', 'Two fenced areas on firm ground in 2026, with accessible toilets and stewards.', "They're for disabled visitors and were first come, first served. You face the sun from about 14:50, so bring a hat."),
    ],
    light_note='I worked these out for Saturday 26 June 2027, looking the way it says for each spot.',
    light=[('Middle of the seawall', RED, 'From about 16:30', '14:10 to 16:30', 'Until about 14:10'), ('On the sand', TEAL, 'From about 17:40', '14:55 to 17:40', 'Until about 14:55'),
           ('Slipway end', PURPLE, 'From about 20:20', '16:40 to 20:20', 'Until about 16:40'), ('Viewing areas by the pier', SKY, 'From about 14:50', '13:05 to 14:50', 'Until about 13:05')],
    d3_alt='The seafront at Southport in the 3D view, with the pier crossing the sand', d3_places=('Four places to stand', 'The seawall, the sand, the slipway end and the viewing area'), d3_real='The pier, the beach and Marine Drive are laid out from the map',
    cards=('smoke_tip', 'spitfire_pan'),
    times=[
        ('morning', 'Before the flying', ["Anything on the ground, from parked vehicles to people in uniform, while the light is soft.", "The displays on the ground first, then the seawall before it fills up. The parade time isn't out yet.", "Aperture priority at f/8 with a standard zoom or your phone. Open up to f/4 to lose a busy background."]),
        ('early', '12:00 to 14:10', [0, "The middle of the seawall, with the sun behind you.", "1/1250 or faster for jets. 1/320 for propellers, then work down to 1/160."]),
        ('late', '14:10 onwards', [3, "The slipway end, where the sun stays behind you until about 16:40.", "Add about two thirds of a stop to lift the aircraft, or expose for the sky and let them go dark."]),
        ('cloud', 'Cloud or mist', ["Smoke, landing lights and afterburners, as they all stand out against a dull sky.", "Stay near the middle, where the closest passes are.", "Add up to one stop, and let the ISO go up before you lose your shutter speed."]),
    ],
    shots=[
        ('Leave room for the smoke', 'reds_colour', 1, 'Zoom out more than you think, at 1/1000 or faster.'),
        ('Say it is Southport', 'reds_pair', 2, 'f/8 at about 1/1000, with a standard zoom.'),
        ('Top of the wings', 'typhoon_top', "Wait for the turn at either end of the display line, when the light catches the top of the wings.", '1/1250 for jets or 1/320 for propellers, in short bursts.'),
        ('Propeller blur', 'p47', "Pan smoothly with the aircraft and keep moving after you press the shutter. A clear sky hides mistakes, so it's a good place to practise.", 'Shutter priority at 1/160 to 1/250, with stabilisation in panning mode.'),
        ('Formations', 'swiss', "Zoom out before they arrive, so you aren't cutting off a wing tip. Wait until the gaps look even.", '1/1250 at f/8, in a short burst.'),
        ('Silhouettes', 'moon', "Late in the day, let the aircraft go dark against bright water. It works best with a clean, simple shape.", 'Expose for the sky, then take off another half a stop.'),
    ],
    sea_line="These are the places I would choose from, from the Pier to the far ends of the site. The numbers match the map further down.",
    sea_ways=[('Near the Pier', 'ai_viewers', '#32B4AF', 'This is the north end of the site, with one of the two accessible viewing areas close by. You get a different angle, looking back along the display line.'),
              ('Towards the ends', 'crowd3d', '#6950A1', "It's quieter here, with more room to spread out, though you're further from the middle of the display line and the food traders. It could suit your group if you want a calmer day.")],
    sea_boat="I haven't found any published boating rules for the Southport show. The area over the sea always has to be kept clear of boats, jet skis, paddle boards and swimmers, and the tide goes out a long way here. Please ask Sefton Council about any notice to mariners for 2027. I haven't found a confirmed boat trip to watch the show.",
    things=('The Military Village', "In 2026 it had a replica Chinook, the RAF Typhoon Display Team stand, military vehicles, Second World War displays and a veterans' museum.", "The council says there'll be military displays on Armed Forces Day, so I would expect plenty of this again. If anyone in your group is thinking of joining up, it's a good place to ask."),
    museum=[('Vehicles and crews', 'plane', TEAL, 'You can get up close and talk to the people who use them. Children love it.'),
            ('Flight simulators', 'dial', RED, 'They were on the seafront in 2026. Go early, as the queue builds.'),
            ('Rides and traders', 'star', PURPLE, 'There were bungee trampolines, bumper cars and food stalls along Marine Drive in 2026.')],
    museum_note="This is based on the 2026 air show. The 2027 plans aren't out yet, so some of it may change.",
    nearby=[('The Atkinson', 'eye', 'A museum, gallery and theatre on Lord Street', 'https://www.theatkinson.co.uk/'), ('Southport Market', 'cup', 'Food and drink from local kitchens', 'https://www.southportmarket.com/'),
            ('Formby', 'paw', 'Red squirrels, pine woods and dunes', 'https://www.nationaltrust.org.uk/visit/liverpool-lancashire/formby'), ('RSPB Marshside', 'sun', 'Birdwatching just north of the town', 'https://www.rspb.org.uk/days-out/reserves/marshside'),
            ('Martin Mere', 'family', 'A big wetland centre near Burscough', 'https://www.wwt.org.uk/wetland-centres/martin-mere'), ('More air shows', 'calendar', 'See what else is on across the UK', 'https://www.ukairshowguide.co.uk/air-shows-guides')],
    own_pages={'armed-forces-day': [
        ('known', "What's confirmed", '', [
            ('The date', 'calendar', TEAL, 'Saturday 26 June 2027.'),
            ('The place', 'pin', BLUE, 'Southport seafront and the town centre.'),
            ('The day', 'star', PURPLE, "A parade, a flypast and military displays, with elements of the Southport Air Show.")]),
        ('waiting', "What we're waiting for", "I'll update this as soon as the council or the Ministry of Defence confirms it.", [
            ('Tickets', 'ticket', RED, "You may have read that it's free. I couldn't find that on an official page yet. In 2026 the air show was £13 plus a booking fee for an adult, and free for under 16s."),
            ('Aircraft and times', 'plane', SKY, "Nothing has been named, and that includes the Red Arrows. They were here in 2026."),
            ('A second day', 'question', AMBER, "The air show normally runs on a Saturday and Sunday. Only the Saturday is confirmed.")]),
        ('plan', 'What I would do now', '', [
            ('Book a room', 'bed', TEAL, "It's a national event, so I would expect Southport to be very full. Pick one you can cancel for free."),
            ('Plan on the train', 'swap', RED, "It's a short walk from the station to the seafront, and the car parks will be under pressure."),
            ('Check nearer the time', 'info', PURPLE, "The official page will have the timetable first. I would look again in the spring.")]),
    ]},
    access_note="There's no access guide for 2027 yet. This is from the 2026 air show's own guide, so please check again before you travel.",
    access=[
        ('Viewing areas', 'eye', TEAL, "There were two fenced areas on the seawall in 2026, on firm ground, with stewards and accessible toilets. They were first come, first served."),
        ('Blue Badge parking', 'pin', BLUE, "In 2026 it was £10, the same as everyone else, and you couldn't book. The Esplanade and Marine Drive are hard standing. Princes Park and Victoria Park are grass."),
        ('Getting about', 'chair', PURPLE, "The seawall and Marine Drive are firm. The beach is soft sand, and wet in places."),
        ('By train', 'swap', RED, "Southport station is step free to every platform, and it's about 10 to 15 minutes to the seafront."),
        ('Toilets', 'info', SKY, "There were accessible toilets on site in 2026. The Changing Places toilets are nearby, at Victoria Park, Southport Market and The Atkinson."),
        ('Carers', 'ticket', AMBER, "One carer went free in 2026 with proof, such as Carer's Allowance, Attendance Allowance, DLA or PIP."),
        ('Seats', 'chair', TEAL, "There's very little public seating, so bring a chair if you can."),
        ('Loud aircraft', 'ear', RED, 'Fast jets are very loud. Bring ear defenders for children and anyone sensitive to noise.'),
        ('Ask for help', 'phone', BLUE, 'Email tourism@sefton.gov.uk before you go. On the day, ask any steward.'),
    ],
    access_small="Nothing is confirmed for 2027. I couldn't find anything official on beach wheelchairs, hearing loops, British Sign Language or a quiet area either. I would email the council if you need any of these.",
    access_links=[("The air show's official page", OLD), ('Southport station', 'https://www.merseyrail.org/journey-planning/stations/southport/')],
    important_note="The date, the place, the parade and the flypast are confirmed for 2027. The rules here are from the 2026 air show, with my tips added. Please check the official page before you set off.",
    important=[
        ('Tickets', 'ticket', RED, "Not confirmed for 2027. Please don't buy one from anywhere but a link on the official page."),
        ('The date', 'calendar', TEAL, "It's Saturday 26 June, not the August bank holiday."),
        ('Arriving', 'clock', PURPLE, "The car parks opened at 09:00 and the gates at 10:00 in 2026. I would be there for the car parks opening."),
        ('The beach', 'wind', SKY, "The sea goes a long way out and comes back quickly. Stay near the crowd and do what the stewards ask."),
        ('Barbecues', 'info', RED, "No barbecues or fires on any Sefton beach. Bring a picnic instead."),
        ('What to leave at home', 'list', RED, "Drones, fireworks, lasers and smoke canisters were all banned in 2026, and bags could be searched."),
        ('Dogs', 'paw', AMBER, "Allowed on a lead in 2026, but not recommended. They're banned from the beach just south of the pier from May to September."),
        ('The pier', 'star', BLUE, "It's closed, and the council expects it to reopen in 2028. Don't plan to watch from it."),
        ('If something goes wrong', 'question', PURPLE, 'Find the nearest steward, and call 999 in an emergency. Agree a meeting point when you arrive.'),
    ],
    weather_note="Only one day is confirmed for 2027, so there may not be a second chance. In 2026 a thunderstorm cut one display short, so I would look at the forecast on the morning.",
    pack_note=('What to leave at home', "No barbecues, drones, fireworks, lasers or smoke canisters. I couldn't find a rule on gazebos, so please check before you bring one."),
    home=[
        ('Let it clear', 'clock', TEAL, "Lord Street is a short walk away and full of places to eat. An hour there makes the journey a lot easier."),
        ('By train', 'swap', RED, "Expect a queue at the station. Buy your return on the way in, and check your last train before you leave home."),
        ('By car', 'pin', BLUE, "Everyone comes out of the same few car parks. Know if you want the A565 or the A570 before you pull out."),
        ('Find your car', 'camera', PURPLE, "Take a photo of the car park name. There were four in 2026, and two of them are big fields."),
    ],
    stay_tips=[
        ('Book early', 'calendar', RED, "It's a national event in a seaside town in June. Rooms will go quickly, so pick one you can cancel."),
        ('Don\'t book the wrong weekend', 'info', AMBER, "It's Saturday 26 June 2027. The usual air show weekend at the end of August isn't confirmed for 2027."),
        ('Near Lord Street', 'pin', BLUE, "You can walk to the seafront, the station and plenty of places to eat."),
        ('Along the train line', 'swap', PURPLE, "Birkdale, Formby and Liverpool are all on the Merseyrail line, so you don't have to stay in Southport."),
        ('Parking', 'star', SKY, "Ask if your hotel has its own space, and if any road closures could stop you getting to it."),
        ('Camping', 'tent', TEAL, "Check they take your tent, caravan or motorhome, and how you'll get in on the day."),
    ],
)
globals().update(seaside(_c))

# ---------- where to stay on a map (stay-map/). Run python3 stay-map/make_map.py southport after changing a town
STAY_MID = 'The seafront'
STAY_LINE = 'Every place I could pin down, with the show in the middle. Tap a town to see where you can stay there, or start with what matters most to you.'
STAY_BASES = [   # town, what it is good for, and the places there
    ('Southport seafront', 'You can walk to the show from any of these, and two of them are for motorhomes and caravans.', ['Southport Club Campsite', 'Adventure Coast motorhome parking', 'Waterfront Southport Hotel', 'Premier Inn Southport Central']),
    ('Lord Street', 'In the middle of town, and still an easy walk to the seafront.', ['Travelodge Southport', 'The Vincent Hotel', 'Lord Street Hotel']),
    ('Ainsdale', 'A holiday park down the coast.', ['Willowbank Holiday Park']),
    ('Scarisbrick', "A hotel on the road to Ormskirk, if you're coming from the south or the east.", ['Premier Inn Southport (Ormskirk)']),
    ('Banks', "A holiday park on the A565, if you're coming from Preston.", ['Riverside Holiday Park']),
    ('Burscough', 'A small campsite to the east.', ['Moss Lane']),
    ('Lytham', "It's across the estuary, so the drive is a lot longer than the straight line.", ['Eastham Hall']),
    ('Blackpool', "Another one across the estuary, so it only makes sense if you're staying up there anyway.", ['Marton Mere']),
    ('Wrightington', 'A campsite near the M6.', ['Charity Farm']),
]
STAY_PICKS = [('I want to walk to the show', 'Southport seafront'), ('I want to be in town', 'Lord Street'), ("I'm bringing a caravan", 'Ainsdale'), ("I'm coming from the M6", 'Wrightington'), ("I'm coming from Preston", 'Banks')]
STAY_OFF = 'Martin Lane Farm is only in the list below, as I found two addresses for it.'
STAY_SHORT = {'Southport seafront': 'Seafront'}
JUMPS = dict(JUMPS, **{'where-to-stay': [('Pick a base', '#stayMap')] + [j for j in JUMPS['where-to-stay'] if j[1] != '#stayMap']})
# ---------- end of the map

LIGHT_DAY = (6, 26)      # the day the sun times are for

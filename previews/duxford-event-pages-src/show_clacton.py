"""Everything about Clacton Airshow, a free two day seaside show on a Thursday and Friday. seaside.py holds what every seaside show shares.

Build with: python3 build.py clacton

Facts are from clactonairshow.com, tendringdc.gov.uk and Jack's live page. Only the 2027 dates are confirmed, so the hours, the twilight display,
parking and the Park and Ride are from 2026 and say so."""
from seaside import *

AIR = 'https://clactonairshow.com/'
_c = dict(
    key='clacton', show='Clacton Airshow', path='clactonairshow', place='Clacton', official=AIR, points_id='photoPoints', ideas=4,
    views3d=[('pier', 'pier', 'A 3D view of the pier, the beach and the gardens along the seafront'), ('front', 'front', 'A 3D view of show tents on the grass above a sandy beach'),
             ('dusk', 'dusk', 'A 3D view of the pier and the sea at dusk')],
    extra=[('twilight-thursday', 'Thursday twilight', 'your-days', [])], extra_hub=('twilight-thursday', 'moon', 'Lights and pyrotechnics over the sea'),
    replacements=[('into the sun around 11:00 to 13:00, side light from your right from about 13:45.', 'into the sun until about 13:45, then side light from your right until about 16:15.', 1), ('from about 17:00 the sun is behind your right shoulder, the best light of the day.', 'from about 16:40 you get side light from your right, the best light of the day here.', 1), ('<li><b>Premier Inn Clacton-on-Sea</b><span>Clacton-on-Sea', '<li><b>Premier Inn Clacton-on-Sea</b><span>Weeley', 1), ('From about 17:00 the sun is behind your right shoulder', 'From about 16:40 you get side light from your right', 2)],
    pages={
        'overview': dict(photo='mustang_spit', tile='', intro="=Two free days of flying along the Essex seafront, on a Thursday and a Friday at the end of August.|It feels calmer than the big weekend shows. The 2027 dates are confirmed, and the times, the aircraft and the evening plans are still to come.",
                         callout=('Thursday 26 and Friday 27 August 2027', 'Pick your day', '#your-days')),
        'your-days': dict(photo='reds_nine', tile='Thursday or Friday, and how late you want to stay.', intro="=The two days feel quite different, so it's worth picking the right one.|In 2026 the Thursday went on into the evening, and the Friday was a straight daytime show."),
        'getting-here': dict(photo='ai_station', tile='The A133, the Park and Ride, the car parks and the train.', intro='=The Park and Ride, the car parks, the train and the seafront road closures, all in one place.'),
        'line-up': dict(photo='spit_green', tile='The 2026 displays to give you an idea, until 2027 is announced.', intro="=No aircraft have been announced for 2027 yet, so this is the 2026 line-up to give you an idea.|I'll add aircraft here as they are confirmed. Line-ups can change right up to show day."),
        'where-to-watch': dict(photo='front', tile='Six stretches of the seafront, compared, with a map for photographers.', intro="=The middle of the show is the West Greensward, on top of the slope to the west of the pier.|You look south east over the sea, so the sun is in front of you around lunchtime and comes round to your right through the afternoon."),
        'seafront': dict(photo='pier', tile='The best spots, the tide times and a map to pick your pitch.', intro="=The beach is a lovely place to watch from, but the tide decides how much of it you get.|Have a look at the spots, the tide times and the map here before you pick your pitch."),
        'photography': dict(photo='pitts', tile='The light, settings for what is flying, and what to bring.', intro="=The light gets better as the day goes on, which suits an afternoon show.|You're looking towards the sun at lunchtime. By about 16:15 it's behind you on the West Greensward.",
                            callout=('See where the sun will be before you go', 'Use the sun dial', '#photography', 'sunDial')),
        'on-the-day': dict(photo='wildcats', tile='Your day planner, the live weather, food, facilities and help.', intro="=All the important information for show day in one place, from what to bring and access to the weather and what to do if something goes wrong.|Answer a few quick questions and I'll put together a personal plan for you to print or save.",
                           callout=('Know which day you are coming?', 'Make my day plan', '#on-the-day', 'dayplan')),
        'where-to-stay': dict(photo='ai_hotel', tile='Hotels and guest houses in town, chains and campsites.'),
        'things-to-do': dict(photo='blue_smoke', tile="The Airshow Village, the pier, Kids' Corner and days out.", intro="=The show has its own village on the West Greensward, and the pier and the beach are right there too."),
        'quick-checker': dict(photo='ai_family', tile='Six quick questions to see if this show suits your group.'),
        'compare-shows': dict(photo='lancaster', tile='Clacton next to three shows people often weigh it up against.'),
        'show-scores': dict(photo='swiss', tile='My rating out of five for each part of the day.'),
        'getting-home': dict(photo='ai_seafront', tile='The last bus back to the car, the trains and the crowds.', intro='=Everyone leaves the seafront together, and on the Thursday it can be dark, so sort this out before you go.'),
        'sun-and-light': dict(photo='lanc_over', tile='When the light is best at each spot.', intro='=When the sun is in front of you at each part of the seafront, and when it comes round behind.'),
        'camera-settings': dict(photo='harvard_bank', tile='A starting point for the aircraft and the weather.'),
        'kit-and-checklists': dict(photo='ai_bigbag', tile='A kit planner, two lists to tick off, and a copy to print.'),
        'accessibility': dict(photo='ai_wheelchair', tile='Parking, toilets, level ground and who to ask.', intro='=Parking, toilets, level ground and who to ask, for anyone who needs a bit more planning.'),
        'weather': dict(photo='ai_rainphoto', tile='The live forecast, sea mist and wind.', intro='=The live forecast for the seafront, and what mist, cloud and wind do to the flying.'),
        'what-to-pack': dict(photo='ai_daybag', tile='A list to tick off for a day by the sea.', intro='=A day on the beach needs different kit from a day on an airfield. Tick things off as you go.'),
        'how-the-day-runs': dict(photo='chinook', tile='A sample day, based on the 2026 timings.', intro='=This is a sample day based on the 2026 timings, as the 2027 ones are not out yet.'),
        'food-and-facilities': dict(photo='ai_burgers', tile='Food, toilets, access and what you can bring.'),
        'help-on-the-day': dict(photo='red_single', tile='What to do if something goes wrong, and quick answers.'),
        'twilight-thursday': dict(photo='moon', tile='The evening flying, the fireworks and getting home after.', intro="=In 2026 the Thursday carried on into the evening, with lit up aircraft, pyrotechnics and fireworks at the pier.|It hasn't been confirmed for 2027, so please check before you plan your day around it."),
        'kids-corner': dict(photo='ai_ears', tile='A spotting mission for children, and tips for a family day.'),
    },
    glance={
        'overview': ('At a glance', [('Dates', 'Thursday 26 and Friday 27 August 2027'), ('Tickets', 'None needed, it is free'), ('Flying', 'Afternoons, and Thursday evening in 2026'), ('Showground', 'West Greensward, by the pier')]),
        'your-days': ('What you pay for', [('Watching the show', 'Free, both days'), ('Event parking', '£10 a car in 2026'), ('Park and Ride', '£6 an adult or £16 a group in 2026'), ('Programme', '£6 in 2026')]),
        'line-up': ('Who was in the 2026 line-up', [('Display team', 'The Red Arrows, on both days'), ('Historic', 'Battle of Britain Memorial Flight, Spitfire MH434 and a MiG-17'), ('Friday only', 'P-51D Mustang'), ('Thursday evening', 'Desert Spitfire, Firebirds and Otto the Helicopter')]),
        'where-to-watch': ('At a glance', [('First time here', 'The West Greensward'), ('Level ground', 'The promenade towards the pier'), ('Best for photos', 'The west end, by Martello Bay')]),
        'photography': ('At a glance', [('Best light', 'From about 13:45 on the West Greensward'), ('Even better', 'From about 13:05 at the west end'), ('Shutter speed for propellers', '1/160 to 1/250'), ('Bring on the Thursday', 'A fast lens and a tripod')]),
        'on-the-day': ('At a glance', [('Village opens', '11:00 in 2026'), ('Thursday closes', '22:00 in 2026'), ('Friday closes', '17:00 in 2026'), ('Dogs', 'Not on the main beaches, on a lead on the prom')]),
    },
    rail_line='Clacton-on-Sea, about a mile from the show', car_line='Park and Ride or West Road in 2026', jump_park=[('Parking', 'Compare Driving Options')],
    feature={'photo': 'smoke_line', 'title': 'If you can only do one day', 'words': ['I would look at the Thursday first.',
             "In 2026 you got the afternoon flying, then a twilight display over the sea with pyrotechnics, and fireworks at the pier to finish. I'm waiting to hear if it's back for 2027."], 'button': 'See how Thursday works', 'page': 'twilight-thursday'},
    roll=['reds_five', 'lanc_typhoon', 'b17_front', 'spit', 'vampires', 'invader', 'beech'],
    faqs=['Is it free?', 'What time does it start?', 'Is there a twilight display in 2027?', 'How much is the programme?', 'Can I bring my dog?', 'Can I go for a swim?'],
    cal_title='How a show day runs',
    strip=[('11:00', 'Village opens', 'On the West Greensward, in 2026'), ('Afternoon', 'The flying', 'The 2027 times are still to come'), ('17:00', 'Friday finishes', 'The 2026 closing time'), ('Evening', 'Thursday twilight', 'If it is back for 2027'), ('22:00', 'Thursday finishes', 'The 2026 closing time')],
    days=[('Thursday 26 August', 'moon', PURPLE, 'The long day. In 2026 it ran from 11:00 to 22:00, with a twilight display and pier fireworks. The evening is not confirmed for 2027.'),
          ('Friday 27 August', 'sun', AMBER, "The simple one. In 2026 it ran from 11:00 to 17:00, so you're home for tea. It suits little ones who flag by late afternoon.")],
    train=['Trains to Clacton-on-Sea, with live times', 'Any changes on the way', 'The walk from the station to the seafront'],
    spots_far='Spots 5 and 6 are off the edge of this picture, so their pins only show the direction.',
    spots=[
        ('1', 'The railing on the West Greensward', "The main view, from the top of the slope above the beach. It's close to the middle of the display.", "Save a place when you arrive. The sun is off to your side from about 13:45 and behind you from about 16:15."),
        ('2', 'The beach', 'Nothing between you and the aircraft, and the low passes really feel low from down here.', "Check the tide first. High water leaves a lot less sand to sit on."),
        ('3', 'The promenade towards the pier', 'A level view along the railings, with the pier off to your left.', "You're into the sun from about 11:55 to 16:40 here, so it's better for watching than for close ups."),
        ('4', 'Clacton Pier, west side', 'A view straight down the display line, so aircraft come towards you and pairs cross in front.', "You face the sun from about 12:30 to 17:30. Turn round for aircraft banking over the pier and heading east. Check the pier's own hours first."),
        ('5', 'West end, by Martello Bay', 'The display line from the other end, looking back east towards the pier.', "This is where I would stand for the light. The sun is behind you from about 13:05, so you get it for the whole afternoon."),
        ('6', 'East promenade, for the evening', 'The pier in the foreground, with any fireworks beyond it.', "Get there in daylight and focus on the pier while you can see it. Sunset is at about 19:55."),
    ],
    light_note='I worked these out for Thursday 26 August 2027, looking the way it says for each spot. The Friday is almost the same.',
    light=[('West Greensward', RED, '08:55 to 13:45', '13:45 to 16:15', 'From about 16:15'), ('The beach', TEAL, '10:30 to 14:55', '14:55 to 18:05', 'From about 18:05'),
           ('The promenade', PURPLE, '11:55 to 16:40', 'From about 16:40', 'Until about 09:20'), ('Clacton Pier', SKY, '12:30 to 17:30', 'From about 17:30', 'Until about 10:05')],
    d3_alt='The seafront at Clacton in the 3D view, with the beach and the show tents on the grass', d3_places=('Four places to stand', 'The West Greensward, the beach, the promenade and the pier'), d3_real='The pier, the beach and the gardens are laid out from the map',
    cards=('smoke_tip', 'spitfire_pan'),
    times=[
        ('lunch', 'Lunchtime', ["Smoke and clean shapes, as the sun is in front of you.", "The west end by Martello Bay, where it comes round to the side first.", "Add about two thirds of a stop so the aircraft aren't black. 1/1250 for jets and 1/320 for propellers."]),
        ('after', 'Afternoon', [0, "The West Greensward from about 13:45. It keeps getting better, and the sun is behind you by about 16:15.", "Take your exposure compensation back off. Work down to 1/160 for propellers once you have some safe ones."]),
        ('night', 'Thursday evening', [3, "East of the pier if there are fireworks, or stay on the Greensward for the aircraft.", "Start at 1/125 and f/2.8 to f/4 for the last of the light. For pyrotechnics, try half a second on a tripod."]),
        ('cloud', 'Cloud or mist', ["Landing lights and smoke, as they both stand out against a dull sky.", "Stay near the middle, where the closest passes are.", "Add up to one stop, and let the ISO go up before you lose your shutter speed."]),
    ],
    shots=[
        ('Leave room for the smoke', 'reds_colour', 1, 'Zoom out more than you think, at 1/1000 or faster.'),
        ('Say it is Clacton', 'reds_smoke', 2, 'f/8 at about 1/1000, with a standard zoom.'),
        ('Top of the wings', 'hurricane', "Wait at the west end, where aircraft turn to run back in. The light is on the top of the wings through the afternoon.", '1/320 for propellers or 1/1250 for jets, in short bursts.'),
        ('Propeller blur', 'p47', "Pan smoothly with the aircraft and keep moving after you press the shutter. A clear sky hides mistakes, so it's a good place to practise.", 'Shutter priority at 1/160 to 1/250, with stabilisation in panning mode.'),
        ('Pairs crossing', 'reds_pair', "The pier looks straight down the line, so you see both aircraft coming together. Focus on the nearer one early.", '1/1600, with continuous focus and a short burst.'),
        ('Helicopters', 'apache', "They hover in one place, so you have time to get your framing right. Wait for the nose to come round to you.", '1/200 or slower, so the rotor blades blur.'),
    ],
    sea_line="These are the places I would choose from, with the crowd centre at the West Greensward. The numbers match the map further down.",
    sea_ways=[('From the pier', 'dusk', '#32B4AF', "East of the crowd centre, with food, rides and arcades right there. It could work for your family if you want plenty to do between displays, though you'll be further from the commentary."),
              ('Towards Martello Bay', 'front', '#6950A1', "West of the Greensward it's quieter, with more room to spread out. You'll be further from the crowd centre, so I would listen to the commentary on the radio.")],
    sea_boat="In 2026 there was a Maritime Safety Zone off the seafront, and boats, jet skis, sailboards and canoes weren't allowed inside it during the displays. Please ask the council's Seafronts team about the navigation warning for 2027 before you go out. I haven't found a confirmed boat trip to watch the show.",
    things=('The Airshow Village', "It's on the West Greensward, right behind the crowd line, with trade stands, food and the armed forces.", "The programme was £6 in 2026 and has the flight times in it. Donations help to keep the show free too."),
    museum=[('Meet the RAF', 'plane', TEAL, "In 2026 there was a replica Typhoon cockpit to sit in and a reaction challenge. Go at opening time, before the queue builds."),
            ('Clacton Pier', 'star', RED, 'Rides, arcades and food, right beside the show. Good if some of your group want a break from the flying.'),
            ('The beach', 'sun', AMBER, "Sand, and room for buckets and spades. The council advises against swimming at West Beach, so I would keep children out of the water.")],
    museum_note="This is based on the 2026 show. The 2027 plans aren't out yet, so some of it may change.",
    nearby=[('Clacton Pier', 'star', 'Rides, arcades and an aquarium', 'https://www.clactonpier.co.uk/'), ('Colchester Zoo', 'paw', 'A big zoo about half an hour inland', 'https://www.colchesterzoologicalsociety.com/'),
            ('The Naze Tower', 'eye', 'Cliffs, fossils and a big view at Walton', 'https://www.nazetower.co.uk/'), ('Beth Chatto Gardens', 'sun', 'Lovely gardens on the way from Colchester', 'https://www.bethchatto.co.uk/'),
            ('Colchester Castle', 'family', 'A Norman castle built on a Roman temple', 'https://colchester.cimuseums.org.uk/visit/colchester-castle/'), ('More air shows', 'calendar', 'See what else is on across the UK', 'https://www.ukairshowguide.co.uk/air-shows-guides')],
    own_pages={'twilight-thursday': [
        ('happens', 'What happened in 2026', '', [
            ('Afternoon flying', 'plane', TEAL, 'A full afternoon first, with the Red Arrows on both days.'),
            ('Twilight display', 'moon', PURPLE, 'The Desert Spitfire, the Firebirds and Otto the Helicopter flew as the light went, with pyrotechnics.'),
            ('Pier fireworks', 'star', RED, 'Free fireworks from Clacton Pier, straight after the evening flying.')]),
        ('plan', 'Planning a late one', '', [
            ('Come later', 'clock', AMBER, "You don't have to do the whole day. Arrive mid afternoon, have your tea in town and stay for the evening."),
            ('Bring layers', 'wind', SKY, "Sunset is at about 19:55. It gets cool on the front once the sun has gone, even in August."),
            ('Get home', 'swap', BLUE, "The last Park and Ride bus left the seafront at 22:00 in 2026. Check that, or your last train, before you settle in for the fireworks.")]),
    ]},
    access_note="There's no access guide for the 2027 show yet. This is from the council, National Rail and the 2026 show, so please check again before you travel.",
    access=[
        ('Blue Badge parking', 'pin', BLUE, "In 2026 it was at West Road, at the normal price. There was also a shuttle for the badge holder and one other person."),
        ('In town', 'info', SKY, "The council's own car parks give badge holders 3 hours free. Set your clock and leave the badge where it can be seen."),
        ('Getting about', 'chair', PURPLE, "The promenade towards the pier is the level bit. The beach is down a slope or steps, and the Greensward is grass."),
        ('By train', 'swap', RED, "Clacton-on-Sea station is step free to every platform, and it has accessible and Changing Places toilets."),
        ('Toilets', 'info', TEAL, "There are Changing Places toilets at the West Greensward and the West Promenade. You need to apply to the council for a key, so do it early."),
        ('Loud aircraft', 'ear', RED, 'Bring ear defenders for children and anyone sensitive to noise. The Thursday evening can have bangs as well.'),
        ('Assistance dogs', 'paw', PURPLE, "Guide dogs are exempt from the summer beach ban."),
        ('Seats', 'chair', AMBER, "There isn't much public seating near the middle, so bring your own chair."),
        ('Ask for help', 'phone', BLUE, 'Call Tendring District Council on 01255 686868 before you go. On the day, ask any steward.'),
    ],
    access_small="I couldn't find anything official on an accessible viewing area, beach wheelchairs, hearing loops, British Sign Language or a quiet area. I would contact the council if you need any of these.",
    access_links=[("The council's Changing Places page", 'https://www.tendringdc.gov.uk/public-conveniences/changing-places'), ('Clacton-on-Sea station', 'https://www.nationalrail.co.uk/stations/clacton-on-sea/')],
    important_note="The dates and free entry are confirmed for 2027. The rest is from the 2026 show and the council's own rules, with my tips added. Please check the official page before you set off.",
    important=[
        ('Tickets', 'ticket', RED, "You don't need one. It's free to watch, and donations help to keep it that way."),
        ('Arriving', 'clock', TEAL, "The village opened at 11:00 in 2026. I would be there by then for a good place on the Greensward."),
        ('Parking', 'pin', BLUE, "The seafront car parks were shut to the public in 2026. The Park and Ride, West Road and the train were the ways in, and I'm waiting for the 2027 plan."),
        ('The sea', 'wind', SKY, "Check the tide before you put your blanket down. In 2026 people were asked to stay out of the water during the flying."),
        ('Barbecues', 'info', RED, "Gas barbecues aren't allowed on the beach. Bring a picnic instead."),
        ('Dogs', 'paw', AMBER, "They're banned from the main beaches from May to September, and have to be on a lead on the promenade."),
        ('Drones', 'info', RED, "Unauthorised drones were banned in 2026, so leave yours at home."),
        ('Bikes', 'swap', PURPLE, "You had to get off and walk at the pier or the lifeboat station in 2026."),
        ('If something goes wrong', 'question', PURPLE, 'Find the nearest steward, and call 999 in an emergency. Agree a meeting point when you arrive.'),
    ],
    weather_note="It's a two day show, so if one afternoon is poor you may get a better one the next day. I would look at the show's social pages on the morning.",
    pack_note=('What to leave at home', "No gas barbecues on the beach, and I would leave the drone at home. I couldn't find a rule on gazebos or alcohol for 2027, so please check before you pack either."),
    home=[
        ('Park and Ride', 'swap', RED, "In 2026 the last buses left the seafront at 22:00 on the Thursday and 18:30 on the Friday. Check the 2027 times when they come out."),
        ('By train', 'arrow', TEAL, "The station is about a mile from the show. Look up your last train before you leave home, more so on the Thursday."),
        ('Let it clear', 'clock', PURPLE, "Have fish and chips and a walk along the prom. The roads by the seafront take a while to open again."),
        ('By taxi', 'phone', BLUE, "Book it before the day and agree a pick up point away from the front, as the closest roads were shut in 2026."),
    ],
    stay_tips=[
        ('Book early', 'calendar', RED, "It's the last week of the school holidays, so rooms near the front go quickly."),
        ('Stay on the Thursday', 'moon', PURPLE, "If the evening show is back, you won't have to rush for the last bus or train."),
        ('Near the station', 'swap', BLUE, "You can leave the car at home and walk to the show."),
        ('Try Frinton or Walton', 'pin', TEAL, "Both are a short way up the coast, and quieter in the evening."),
        ('Colchester', 'star', SKY, "There's more choice, and you can come in by train or bus."),
        ('Camping', 'tent', AMBER, "Use a proper site. In 2026 a court order stopped people camping along parts of the seafront."),
    ],
)
globals().update(seaside(_c))

# ---------- where to stay on a map (stay-map/). Run python3 stay-map/make_map.py clacton after changing a town
STAY_MID = 'The West Greensward'
STAY_LINE = 'Every place I could pin down, with the West Greensward in the middle. Tap a town to see where you can stay there, or start with what matters most to you.'
STAY_BASES = [   # town, what it is good for, and the places there
    ('Clacton', 'You can walk to the show from any of these.', ['Premier Inn Clacton-on-Sea (Seafront)', 'Travelodge Clacton-on-Sea Central', 'Esplanade Hotel']),
    ('Valley Farm', 'A holiday park on the east side of town.', ['Valley Farm Holiday Park']),
    ('Highfield Grange', 'A holiday park on the north side of town.', ['Highfield Grange Holiday Park']),
    ('Jaywick', 'A holiday park by the beach, west of the show.', ['Martello Beach Holiday Park']),
    ('St Osyth', 'Two holiday parks by the sea, a bit further west.', ['Seawick Holiday Park', 'St Osyth Beach Holiday Park']),
    ('Great Holland', 'A campsite near Frinton, to the north east.', ['Great Holland Campsite']),
    ('Thorpe le Soken', 'A campsite inland, to the north.', ['Grange Farm Campsite']),
    ('Weeley', 'A hotel by the A133, on the way into Clacton.', ['Premier Inn Clacton-on-Sea']),
    ('Brightlingsea', 'A touring park along the coast to the west.', ['Brightlingsea Touring Park']),
    ('West Mersea', 'A holiday park on Mersea Island, so the drive is a lot longer than the straight line.', ['West Mersea Holiday Park']),
    ('Bradfield', 'A holiday park near Manningtree.', ['Strangers Holiday Park']),
    ('Harwich', 'A hotel by the port, up the coast.', ['Premier Inn Harwich']),
    ('Colchester', 'More choice, and you can come in by train or bus.', ['Premier Inn Colchester (Cowdray Avenue)', 'Premier Inn Colchester (A12)', 'Holiday Inn Colchester']),
]
STAY_PICKS = [('I want to walk to the show', 'Clacton'), ('I want a holiday park', 'St Osyth'), ("I'm bringing a tent", 'Great Holland'), ("I'm driving in on the A133", 'Weeley'), ("I'm coming by train", 'Colchester')]
STAY_SHOWS = [('Thursday 26 August', 'In 2026 the evening ran until about 22:00, and the 2027 evening is not confirmed yet'), ('Friday 27 August', 'In 2026 the flying finished at about 17:00')]
STAY_ASK = ('Which day are you going?', 'Pick a day')
JUMPS = dict(JUMPS, **{'where-to-stay': [('Pick a base', '#stayMap')] + [j for j in JUMPS['where-to-stay'] if j[1] != '#stayMap']})
# ---------- end of the map

LIGHT_DAY = (8, 26)      # the day the sun times are for

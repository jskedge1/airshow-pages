"""Everything about Blackpool Air Show, a free two day seaside show. seaside.py holds what every seaside show shares.

Build with: python3 build.py blackpool

Facts are from visitblackpool.com, blackpool.gov.uk, blackpooltransport.com and Jack's live page. Only the 2027 dates are confirmed, so times, road
closures, trams and prices are from 2026 and say so."""
from seaside import *

AIR = 'https://www.visitblackpool.com/airshow'
_c = dict(
    key='blackpool', show='Blackpool Air Show', path='blackpool-air-show', place='Blackpool', official=AIR, piers=True, points_id='photoMap', ideas=5,
    views3d=[('tower', 'tower', 'A 3D view of the tower, the beach and the pier from above the town'), ('evening', 'evening', 'A 3D view of low sun on the sea beyond the promenade'),
             ('pier', 'pier', 'A 3D view of a pier stretching out from a sandy beach')],
    replacements=[('role="cell">Same as Central, open 24 hours', 'role="cell">Same prices as Central, open 24 hours', 1), ('<span>Newton with Scales, about 5 miles', '<span>Staining, about 5 miles', 1), ('<span>Weeton, adults only, about 7 miles', '<span>Peel Road, near Lytham St Annes, about 7 miles', 1),
                  ('<span>Elswick, about 10 miles', '<span>Weeton, about 10 miles', 1), ('<span>Great Eccleston, about 12 miles', '<span>Greenhalgh, about 12 miles', 1)],
    extra=[('air-show-village', 'The Air Show Village', 'things-to-do', [])], extra_hub=('air-show-village', 'star', 'Stalls, food and the armed forces'),
    pages={
        'overview': dict(photo='lancaster', tile='', intro="=Two free days of flying over the Irish Sea, right in front of the Tower.|There are no tickets and no gates, so you can just turn up and find a spot on the promenade. The 2027 dates are confirmed, and the times and aircraft are still to come.",
                         callout=('Saturday 7 and Sunday 8 August 2027', 'Plan your days', '#your-days')),
        'your-days': dict(photo='reds_five', tile='Both days, which one to pick, and a plan for a weekend away.', intro="=It's free on both days, so you can come for one afternoon or make a weekend of it.|The flying was in the afternoon in 2026. If 2027 is the same, your mornings are free for the Tower, the piers or the Pleasure Beach."),
        'getting-here': dict(photo='ai_station', tile='The trains, the M55, the car parks and the split trams.', intro='=Trains, trams, the M55, the car parks and the promenade closure, all in one place.'),
        'line-up': dict(photo='typhoon_top', tile='The 2026 displays to give you an idea, until 2027 is announced.', intro="=The 2027 aircraft haven't been announced yet, so this is the 2026 line-up to give you an idea.|I'll add aircraft here as they are confirmed. Line-ups can change right up to show day."),
        'where-to-watch': dict(photo='tower', tile='Six stretches of the seafront, compared, with a map for photographers.', intro="=The display is centred in front of the Tower, between North Pier and Central Pier, and the whole promenade looks out to the west.|Think about how close you want to be, how much room you need, and which way you're going home."),
        'seafront': dict(photo='pier', callout=('See the tide come in and out', 'Open the 3D seafront', '#seafront', 'beach3d'), tile='The seafront in 3D, the best spots and the tide times.', intro="=This is a seaside show through and through, and that changes how you plan your day.|The tide decides how much sand you get, and part of the beach closes for the flying, so have a look before you pick your spot."),
        'photography': dict(photo='blue_smoke', tile='The light, settings for what is flying, and what to bring.', intro="=You look west over the sea, so the light is behind you until lunchtime and in front of you by late afternoon.|I would start by the Tower, then move south towards Central Pier as the sun comes round.",
                            callout=('See where the sun will be before you go', 'Use the sun dial', '#photography', 'sunDial')),
        'on-the-day': dict(photo='chinook', tile='Your day planner, the live weather, food, facilities and help.', intro="=All the important information for show day in one place, from what to bring and access to the weather and what to do if something goes wrong.|Answer a few quick questions and I'll put together a personal plan for you to print or save.",
                           callout=('Know which day you are coming?', 'Make my day plan', '#on-the-day', 'dayplan')),
        'where-to-stay': dict(photo='ai_hotel', tile='Hotels near the display, budget chains and campsites.'),
        'things-to-do': dict(photo='bbmf', tile="The Air Show Village, Kids' Corner and the rest of the resort.", intro="=You have the whole of Blackpool around you, so it works well for a group who aren't all there for the aircraft."),
        'quick-checker': dict(photo='ai_family', tile='Six quick questions to see if this show suits your group.'),
        'compare-shows': dict(photo='b17_front', tile='Blackpool next to three shows people often weigh it up against.'),
        'show-scores': dict(photo='harvard_fly', tile='My rating out of five for each part of the day.'),
        'getting-home': dict(photo='ai_seafront', tile='The last trains, the trams and how to beat the crowds.', intro='=The promenade empties all at once when the flying ends, so it helps to know how you are getting home before you go.'),
        'sun-and-light': dict(photo='evening', tile='When the light is best at each spot.', intro='=When the sun is behind you at each part of the seafront, and when it moves round in front.'),
        'camera-settings': dict(photo='typhoon_burn', tile='A starting point for the aircraft and the weather.'),
        'kit-and-checklists': dict(photo='ai_bigbag', tile='A kit planner, two lists to tick off, and a copy to print.'),
        'accessibility': dict(photo='ai_wheelchair', tile='Parking, toilets, flat routes and who to ask.', intro='=Parking, toilets, trams and who to ask, for anyone who needs a bit more planning.'),
        'weather': dict(photo='ai_rainphoto', tile='The live forecast, sea mist and wind.', intro='=The live forecast for the seafront, and what mist, cloud and wind do to the flying.'),
        'what-to-pack': dict(photo='ai_daybag', tile='A list to tick off for a day on the prom.', intro='=A day on the promenade needs different kit from a day on an airfield. Tick things off as you go.'),
        'how-the-day-runs': dict(photo='wildcats', tile='A sample day for a family coming by train.', intro='=This is a sample day for a family arriving by train, based on the 2026 timings.'),
        'food-and-facilities': dict(photo='ai_burgers', tile='Food, toilets, access and what you can bring.'),
        'help-on-the-day': dict(photo='red_single', tile='What to do if something goes wrong, and quick answers.'),
        'air-show-village': dict(photo='pitts', tile='Stalls, food, the armed forces and things for children.', intro="=The village sits on the Tower Festival Headland, right behind the best viewing on the promenade.|It's free to walk round, and before the flying is the time to do it."),
        'kids-corner': dict(photo='ai_ears', tile='A spotting mission for children, and tips for a family day.'),
    },
    glance={
        'overview': ('At a glance', [('Dates', 'Saturday 7 and Sunday 8 August 2027'), ('Tickets', 'None needed, it is free'), ('Flying', 'About 14:00 to 17:40 in 2026'), ('Satnav', 'FY1 4BJ, the Tower')]),
        'your-days': ('What you pay for', [('Watching the show', 'Free, both days'), ('North Pier', '£5 to go on during the 2026 show'), ('Council car parks', '£7.20 to £9.30 for 6 hours in October 2026')]),
        'line-up': ('Who flew in 2026', [('Fast jet', 'RAF Typhoon'), ('Historic', 'Battle of Britain Memorial Flight, MiG-17 and US fighters'), ('Aerobatics', 'Wingwalkers, The Ravens and XtremeAir'), ('Parachutes', 'The Red Devils, on the Saturday')]),
        'where-to-watch': ('At a glance', [('First time here', 'The Tower and the headland'), ('Best for photos', 'Towards Central Pier'), ('Easy way home', 'By North Pier, for the station')]),
        'photography': ('At a glance', [('Best light', 'Until about 15:15 by the Tower'), ('Then move to', 'Towards Central Pier, good until about 18:10'), ('Shutter speed for propellers', '1/160 to 1/250'), ('Watch out for', 'Glare off the sea later on')]),
        'on-the-day': ('At a glance', [('Flying', 'About 14:00 to 17:40 in 2026'), ('Promenade closed', '10:30 to 19:00 in 2026'), ('Alcohol', 'No drinking on the promenade'), ('Dogs', 'Not on the main beach, on a lead on the prom')]),
    },
    rail_line='Blackpool North, about 15 minutes on foot', car_line='The M55 to the end, then a council car park', jump_park=[('Parking', 'Compare Driving Options')],
    feature={'photo': 'smoke_line', 'title': 'Come for the morning too', 'words': ['The flying started at about 14:00 in 2026, but the Air Show Village was open before that.',
             "You get stalls, food and armed forces stands on the headland by the Tower. I would save your spot on the prom first, then walk round it before the crowds arrive."], 'button': 'See the village', 'page': 'air-show-village'},
    roll=['reds_nine', 'mustang_spit', 'bronco', 'lanc_bank', 'vampires', 'beech', 'hurricane'],
    faqs=['Is it really free?', 'What time does the flying start?', 'Can I watch from the beach?', 'Can I watch from North Pier?', 'Are the trams running?', 'Can I bring my dog?'],
    cal_title='How a show day runs',
    strip=[('10:30', 'Promenade closes', 'To traffic, in 2026'), ('11:00', 'Village opens', 'Or 12:00, as 2026 had two sets of hours'), ('14:00', 'Flying starts', 'About this time in 2026'), ('17:40', 'Flying ends', 'About this time in 2026'), ('19:00', 'Roads reopen', 'In 2026')],
    days=[('Saturday 7 August', 'calendar', TEAL, 'In 2026 the Red Devils parachute team jumped on the Saturday as well as the flying. It gives you the Sunday as a spare if the weather is poor.'),
          ('Sunday 8 August', 'calendar', PURPLE, "The second day of flying. Check your last train before you plan to stay to the end, as Sunday services finish earlier on some lines.")],
    train=['Trains to Blackpool North, with live times', 'Any changes on the way', 'The walk from the station to the Tower'],
    spots_far='Spots 5 and 6 are off the edge of this picture, so their pins only show the direction.',
    spots=[
        ('1', 'Steps in front of the Tower', 'Close to the middle of the display, where the formations line up. The wide steps let you see over the people in front.', 'Use this one for the first hour. The sun moves in front of you from about 15:55 if you look a little to the right.'),
        ('2', 'Promenade towards Central Pier', 'Passes coming towards you up the coast, with the sun off to your left.', 'This is my pick for photos on the free promenade. The sun stays behind you until about 15:10.'),
        ('3', 'Promenade by North Pier', 'The nearest good spot to Blackpool North station, looking back along the display to the south west.', "Looking this way you face the sun from about 13:45, so come here for silhouettes and smoke."),
        ('4', 'Central Pier deck', 'A view from over the water, looking north along the display line.', "Keep to the north side, as rides and buildings block part of the view. Ring the pier first, as I couldn't find its show day rules."),
        ('5', 'Middle Walk, north of North Pier', 'Higher ground with more room, looking down the coast at the whole formation.', "It's over 800 metres from the display, so this one is for wide photos and a quieter afternoon."),
        ('6', 'South of Central Pier', 'Aircraft running in and turning at the south end, with the pier in the same photo.', 'Bring your longest lens, as you are further from the middle. The sun is behind you until about 15:30.'),
    ],
    light_note='I worked these out for Saturday 7 August 2027, looking the way it says for each spot. The Sunday is almost the same.',
    light=[('The Tower and headland', RED, 'From about 15:15', '13:15 to 15:15', 'Until about 13:15'), ('By North Pier', TEAL, '13:25 to 18:40', '11:20 to 13:25', 'Until about 11:20'),
           ('Towards Central Pier', PURPLE, 'From about 18:10', '15:10 to 18:10', 'Until about 15:10'), ('On Central Pier', SKY, 'From about 19:55', '16:25 to 19:55', 'Until about 16:25')],
    d3_alt='The seafront at Blackpool in the 3D view, with the Tower, the beach and Central Pier', d3_places=('Four places to stand', 'The Tower, both piers and the promenade between them'), d3_real='The piers, the Tower and the promenade are laid out from the map',
    cards=('smoke_tip', 'spit'),
    times=[
        ('morning', 'Before the flying', ["The Tower, the piers and the crowds coming in, so you have photos that say Blackpool.", "Out on the headland, looking back at the Tower. The village is there too, so you can do both.", "Aperture priority at f/8 with a standard zoom or your phone."]),
        ('early', '14:00 to 15:15', ["Topsides and close ups. This is the best light you get on the aircraft.", "By the Tower, in the middle of the display.", "1/1250 or faster for jets. 1/320 for propellers, then work down to 1/160."]),
        ('late', '15:15 onwards', [2, "Walk south towards Central Pier. If you'd rather stay put, this is the time for silhouettes.", "Add about two thirds of a stop to lift the aircraft, or expose for the sky and let them go dark."]),
        ('cloud', 'Cloud or mist', ["Smoke, landing lights and afterburners, as they all stand out against a dull sky.", "Stay near the middle, where the closest passes are.", "Add up to one stop, and let the ISO go up before you lose your shutter speed."]),
    ],
    shots=[
        ('Looking back from a pier', 'reds_smoke', 0, '1/1250 at f/8, zoomed out enough to keep the Tower in.'),
        ('Silhouettes', 'moon', 1, 'Expose for the sky, then take off another half a stop.'),
        ('Leave room for the smoke', 'reds_colour', 3, 'Zoom out more than you think, at 1/1000 or faster.'),
        ('Say it is Blackpool', 'reds_pair', 4, 'f/8 at about 1/1000, with a standard zoom.'),
        ('Propeller blur', 'p47', "Pan smoothly with the aircraft and keep moving after you press the shutter. A clear sky hides mistakes, so it's a good place to practise.", 'Shutter priority at 1/160 to 1/250, with stabilisation in panning mode.'),
        ('Helicopters', 'apache', "They hover in one place, so you have time to get your framing right. Wait for the nose to come round to you.", '1/200 or slower, so the rotor blades blur.'),
    ],
    sea_line="These are the places I would choose from, all the way from North Shore to the Pleasure Beach. The numbers match the map further down.",
    sea_ways=[('From the piers', 'tower', '#32B4AF', "North Pier and Central Pier sit at each end of the display line and take you out over the water. North Pier charged £5 on show days in 2026, searched bags and didn't allow your own food and drink. For Central Pier, I would check on the day."),
              ('From a seafront window', 'ai_seafront', '#6950A1', 'A sea view table in a cafe, bar or hotel along the front is a comfortable way to watch, especially if someone in your group needs a seat. These fill up fast, so book ahead where you can.')],
    sea_boat="The area over the sea has to be kept clear of boats and swimmers while the aircraft fly. I haven't found a public notice to mariners for the show, or a confirmed boat trip to watch it, so I wouldn't plan your day around one. If you have your own boat, please check the latest local notices before you go out.",
    things=('The Air Show Village', "It's the place to go before the flying starts, with stalls, food, armed forces stands and activities for children.", "After that you have the Tower, three piers, the beach and the Pleasure Beach, all along one seafront."),
    museum=[('Armed forces stands', 'plane', TEAL, "You can talk to the crews and find out about their jobs. If anyone in your group is thinking of joining, it's the place to ask."),
            ('Stalls and food', 'cup', RED, 'Stalls and food on the headland, with cafés and chip shops across the road.'),
            ('For children', 'family', PURPLE, 'There were activities in the village in 2026. Print off my spotting mission before you go as well.')],
    museum_note="This is based on the 2026 show. The 2027 plans aren't out yet, so some of it may change.",
    nearby=[('Blackpool Tower', 'star', 'The ballroom, the circus and the view from the top', 'https://www.theblackpooltower.com/'), ('Pleasure Beach', 'family', 'Rides and rollercoasters on the south shore', 'https://www.blackpoolpleasurebeach.com/'),
            ('Sandcastle Waterpark', 'wind', 'Slides and pools, and all indoors', 'https://www.sandcastle-waterpark.co.uk/'), ('Blackpool Zoo', 'paw', 'A big zoo a short drive inland', 'https://www.blackpoolzoo.org.uk/'),
            ('Showtown', 'eye', "The town's museum of fun and entertainment", 'https://www.showtownblackpool.co.uk/'), ('More air shows', 'calendar', 'See what else is on across the UK', 'https://www.ukairshowguide.co.uk/air-shows-guides')],
    own_pages={'air-show-village': [
        ('there', "What's there", 'This is based on 2026, as the 2027 plans are not out yet.', [
            ('Armed forces stands', 'plane', TEAL, "Crews and equipment you can see up close. Children love it, and it's a good way to learn what people in uniform actually do."),
            ('Stalls', 'star', RED, 'Trade stands and air show merch along the headland.'),
            ('Food and drink', 'cup', AMBER, 'Food stalls on site, with cafés, chip shops and pubs just across the road.')]),
        ('when', 'Getting the best of it', '', [
            ('Go between 12:00 and 14:00', 'clock', PURPLE, "Visit Blackpool gave two sets of hours for 2026, 11:00 to 18:00 and 12:00 to 19:00. Both agree on this part, and it's before the flying."),
            ('Save your spot first', 'pin', BLUE, "Put your chairs down on the prom, then take it in turns to look round."),
            ('Keep the headland in mind', 'eye', SKY, "It gets very busy once the crowds arrive. If you have a pushchair, go early.")]),
    ]},
    access_note="There's no access guide for the 2027 show yet. This is from Visit Blackpool, the council and the 2026 show, so please check again before you travel.",
    access=[
        ('Blue Badge parking', 'pin', BLUE, "Central has 42 Blue Badge spaces in the multi storey, and Bloomfield Road has 25. Some council car parks give badge holders 3 hours free with a clock, but check the board."),
        ('No parking on the prom', 'info', RED, "You can't park on the promenade between Talbot Square and New Bonny Street at any time, even with a badge."),
        ('Getting about', 'chair', PURPLE, "The promenade is flat and paved. It gets packed near the Tower in the afternoon, so I would find your spot early."),
        ('Trams', 'swap', SKY, "The modern trams are wheelchair accessible. The heritage ones mostly have steps, and in 2026 no trams stopped by the Tower or Central Pier."),
        ('By train', 'arrow', TEAL, "Blackpool North has level access to the platforms and an accessible toilet."),
        ('Toilets', 'info', AMBER, "The council's seafront toilets have accessible cubicles that need a RADAR key. There are Changing Places toilets at the Holiday Inn on Talbot Road and at the Solaris Centre, which is well south of the show."),
        ('Loud aircraft', 'ear', RED, 'The Typhoon was very loud in 2026. Bring ear defenders for children and anyone sensitive to noise.'),
        ('Assistance dogs', 'paw', PURPLE, "Guide dogs are exempt from the summer beach ban."),
        ('Ask for help', 'phone', BLUE, 'Call Visit Blackpool on 01253 478222 or email information@visitblackpool.com before you go. On the day, ask any steward.'),
    ],
    access_small="I couldn't find anything official on a viewing area for the show, beach wheelchairs, hearing loops, British Sign Language or a quiet area. I would contact Visit Blackpool if you need any of these.",
    access_links=[("Visit Blackpool's accessibility page", 'https://www.visitblackpool.com/plan-your-trip/accessibility/'), ('Council toilets', 'https://www.blackpool.gov.uk/Residents/Planning-environment-and-community/Public-toilets.aspx')],
    important_note="Only the dates are confirmed for 2027, so the rest is from the 2026 show and the council's own rules, with my tips added. Please check the official page before you set off.",
    important=[
        ('Tickets', 'ticket', RED, "You don't need one. It's free to watch from the promenade."),
        ('Arriving', 'clock', TEAL, "I would be there before 11:00. The closest car parks fill first and the promenade closed to traffic at 10:30 in 2026."),
        ('The beach', 'wind', SKY, "The sand between North Pier and Central Pier is cleared before the flying. If you want to be on the beach, go south of Central Pier."),
        ('North Pier', 'star', PURPLE, "The pier says a charge may apply on air show days. You couldn't take your own food and drink on when I last went."),
        ('Drinking and glass', 'cup', RED, "You can't drink alcohol in public on the promenade. Glass isn't allowed on the beach or the sea wall."),
        ('Dogs', 'paw', AMBER, "They're banned from the beach between North Pier and the Mirror Ball from May to September, and have to be on a lead on the prom."),
        ('Drones', 'info', RED, "Leave it at home. The airspace over the display is restricted."),
        ('Gulls', 'eye', BLUE, "Please don't feed them. The airport asks people not to, as birds are a danger to low aircraft."),
        ('If something goes wrong', 'question', PURPLE, 'Find the nearest steward, and call 999 in an emergency. Pick a meeting point that is easy to see, but not the Tower, as everyone uses that one.'),
    ],
    weather_note="It's a two day show, so if one afternoon is poor you may get a better one the next day. I would look at Visit Blackpool's social pages on the morning.",
    pack_note=('What to leave at home', "No glass on the beach or the sea wall, no drinking alcohol in public on the promenade and no drones. I couldn't find a rule on gazebos, but there isn't room for one near the Tower."),
    home=[
        ('Let it clear', 'clock', TEAL, "Have something to eat and wait an hour. The roads didn't reopen until 19:00 in 2026, so there's no point rushing to the car."),
        ('By train', 'swap', RED, "Walk to Blackpool North rather than waiting for a tram. Check your last train before you leave home."),
        ('By tram', 'arrow', PURPLE, "In 2026 they ran in two halves, from Starr Gate to Manchester Square and from North Pier to Fleetwood. Know which half you need."),
        ('Find your car', 'camera', BLUE, "Take a photo of the car park name and your row. There are a lot of them, and they look the same when you're tired."),
    ],
    stay_tips=[
        ('Book early', 'calendar', RED, "It's an August weekend with a big free show, so the good places go first. Prices go up as well."),
        ('Close to the display', 'pin', BLUE, "Anywhere between North Pier and Central Pier puts you a few minutes from the middle. Ask about parking, as the promenade closed to traffic in 2026."),
        ('Coming by train', 'swap', PURPLE, "Look near Blackpool North, and you can walk to the show and back to your room."),
        ('Want it quieter?', 'moon', TEAL, "Try North Shore, Bispham or Lytham St Annes, then come in by tram, bus or train."),
        ('A sea view', 'eye', SKY, "Ask which floor and which side you're on. It could be your best seat for the flying."),
        ('Camping', 'tent', AMBER, "There are parks inland. You can't put a tent up on the beach overnight."),
    ],
)
globals().update(seaside(_c))

# ---------- the seafront in 3D (seafront-3d-blackpool/, made in Blender)
SEA_3D = dict(base='duxford-event-pages-src/seafront-3d-blackpool/', phone='tower', poster='poster-tower.webp', y=[.5, 13], boat='From the water', shut='The sand between the piers is closed for the flying.')
JUMPS['seafront'] = [('The seafront in 3D', '#beach3d'), ('Tides', '#tides'), ('Pick your pitch', '#pitch'), ('Other views', '#ways'), ('More by the sea', 'More about the seafront')]
SEA_FLY = [(840, 1060), (840, 1060)]   # 14:00 to 17:40, about when it flew in 2026
SEA_TITLE = 'The seafront in 3D'
SEA_LINE = "This is the seafront from North Pier to just past Central Pier, with the Tower in the middle. Pick a show day and drag along the tide line to see how much sand there will be. Drag the model to turn it, and tap a number to see what it's like there."
SEA_ALT = 'A 3D model of Blackpool seafront, with the Tower, the promenade, the beach, North Pier and Central Pier'
SEA_NOTE = "This is a model to help you plan, so take the size of the beach as a guide. The tide times are approximate. I have worked them out for the 2027 show days and they can be out by about half an hour, so please check the official tide tables nearer the show. The purple band is when the flying was on in 2026."
SEA_SPOTS = [
    ('north', 'By North Pier', "Handy for Blackpool North station and the Undercroft toilets, and you're still right on the display line."),
    ('npier', 'On North Pier', "You're out over the water at the end of the display line. In 2026 it charged £5 on show days, searched bags and didn't allow your own food and drink."),
    ('centre', 'The Tower and the Festival Headland', "Right at the crowd centre, next to the Air Show Village. It's the busiest part of the prom, so I would get there early."),
    ('central', 'Between the Tower and Central Pier', 'Close to the display line, with the sun more to your side later on. This is my pick for photos, and Central car park is close by.'),
    ('cpier', 'On Central Pier', "A view from over the water, looking back along the display line to the Tower. I couldn't find its show day rules, so ring the pier first."),
    ('beach', 'The sand between the piers', "Lovely for the morning, but it's cleared and closed a bit before the flying starts. Move up to the prom before then."),
    ('south', 'The sand past Central Pier', 'This part of the beach stays open during the flying. Keep an eye on the tide, as it comes right in on both afternoons.'),
]
SEA_VIEWS = [('whole', 'The whole seafront'), ('tower', 'The Tower'), ('north', 'North Pier'), ('central', 'Central Pier'), ('above', 'From above')]
SEA_TIP = ('The tide comes in fast', 'The beach is so flat that the water can cover a lot of sand quite quickly. I tend to check it every half hour or so.')
SEA_MORE = ('Further along the front', "North Shore, towards Gynn Square, has much more room and a side on view. South Shore is a good backup if the middle is packed, but it's about two miles from the Tower.")
SEA_MIST = [('0', 'Clear', 'A clear day. The aircraft will be easy to follow all the way along the display line.'),
            ('0.45', 'Light mist', 'Some haze over the sea. You may lose sight of the aircraft at the far ends of the display line.'),
            ('1', 'Thick mist', 'A bank of mist over the water. It can still be bright in town, and it can lift quickly, so have a look before you give up on the day.')]

# ---------- where to stay on a map (stay-map/). Run python3 stay-map/make_map.py blackpool after changing a town
STAY_MID = 'The Tower'
STAY_LINE = 'Every place I could pin down, with the Tower in the middle. Tap a town to see where you can stay there, or start with what matters most to you.'
STAY_BASES = [   # town, what it is good for, and the places there
    ('North Pier', 'Right by the display, so you can leave the car where it is.', ['Premier Inn Blackpool (North Pier)', 'Holiday Inn Blackpool']),
    ('South Shore', 'By the Pleasure Beach and South car park, further along the front.', ['Premier Inn Blackpool (Beach)', 'Travelodge Blackpool South Promenade']),
    ('Squires Gate', 'By the airport, on the south side of town.', ['Premier Inn Blackpool Airport']),
    ('Marton', 'Two parks and a hotel on the M55 side of town.', ['Haven Marton Mere', 'Blackpool South Club Campsite', 'Premier Inn Blackpool East']),
    ('Bispham', 'North Shore, on the tram line.', ['Premier Inn Blackpool (Bispham)']),
    ('Staining', 'A holiday park just inland.', ['Newton Hall Holiday Park']),
    ('Peel Road', 'A family park between Blackpool and Lytham St Annes, with a playpark for the children.', ['Pipers Height']),
    ('Weeton', 'A park out in the country, away from the seafront.', ['Ream Hills']),
    ('St Annes', "Down the coast, if you'd like a calmer seafront to come back to.", ['Travelodge Lytham St Annes']),
    ('Greenhalgh', 'A farm campsite inland.', ['Stanley Villa Farm']),
    ('Preston', 'By the M6, with trains to Blackpool North.', ['Holiday Inn Preston', 'Holiday Inn Express Preston South']),
    ('Lancaster', "By the M6, if you're coming down from the north.", ['Holiday Inn Lancaster']),
]
STAY_PICKS = [('I want to walk to the show', 'North Pier'), ("I'm coming down the M55", 'Marton'), ("I'm bringing a caravan", 'Peel Road'), ("I'd like it calmer", 'St Annes'), ("I'm happy to get the train in", 'Preston'), ("I'm coming from the north", 'Lancaster')]
STAY_OFF = "Premier Inn Preston North and Preston Central is one entry for two hotels, so it's only in the list below."
JUMPS = dict(JUMPS, **{'where-to-stay': [('Pick a base', '#stayMap')] + [j for j in JUMPS['where-to-stay'] if j[1] != '#stayMap']})
# ---------- end of the map

LIGHT_DAY = (8, 7)      # the day the sun times are for

window.STUDIO_IDEAS = (window.STUDIO_IDEAS || []).concat([

  /* ---------------------------------------------------------------
     Series: photo-film
     --------------------------------------------------------------- */
  {
    id: "airshow-camera-settings",
    title: "Airshow camera settings for jets, props and helicopters",
    series: "photo-film",
    show: "all",
    topic: "photo",
    format: "long",
    minutes: 12,
    where: "At the show",
    filmWhen: "Show day, during the flying, ideally a day with a fast jet, a warbird and a helicopter on the programme",
    difficulty: 2,
    hook: "If your Spitfire photos look like a model hanging from the ceiling, it is your shutter speed, and it takes ten seconds to fix.",
    why: "Settings are the biggest worry for anyone bringing a camera to their first airshow. One video that covers stills and video for every kind of aircraft saves them a card full of frozen propellers.",
    page: { label: "Airshow Photography Hub", url: "https://www.ukairshowguide.co.uk/airshow-photography-hub" },
    titleIdeas: [
      "Airshow camera settings for jets, props and helicopters",
      "Stop freezing the propellers: airshow settings that work",
      "The shutter speeds I use at every UK airshow"
    ],
    thumbnail: "Split image of the same warbird, frozen prop on the left and a blurred prop disc on the right, with the text 'ONE SETTING'.",
    script: [
      { part: "Hook", cam: "A", say: "This is a Spitfire at a fast shutter speed. The propeller has stopped dead. It looks like a model on a string. This is the same Spitfire at a slower shutter speed. Now the engine is running. That difference is one setting, and today I'll show you which one." },
      { part: "Intro", cam: "A", say: "I'm on the crowd line, and I'm going to share the settings I start with for fast jets, propeller aircraft and helicopters. Stills first, then video, because video works a little differently. These are starting points, not rules. Take a shot, check it, and change one thing at a time." },
      { part: "1. The set-up that does most of the work", cam: "A", say: "Before anything flies, I set three things. Shutter priority. That's S on Nikon and Sony, or Tv on Canon. I pick the shutter speed and the camera picks the aperture. Then continuous autofocus, so AF-C, or AI Servo on Canon. And a burst mode. I leave ISO on auto, with the top limit at about 1200, so the pictures stay clean. Then practise changing the shutter speed without looking. The aircraft won't wait while you search the menus.", cutaways: "Close-ups of the mode dial, the AF-C setting and the Auto ISO menu, then hands changing shutter speed by feel." },
      { part: "2. Fast jets", cam: "A", say: "Jets are the easy ones to start with, because you want to freeze everything. I start at 1/1000 of a second. For a really fast pass, 1/1600 to 1/2000. A simple rule I use is that the shutter speed should be at least your focal length. So at 500mm, I'm at 1/1000 or faster. Start tracking before the jet reaches the spot you want. Then fire short bursts of three or four frames. Holding the button down fills the buffer just as the jet reaches the best bit.", cutaways: "Long lens tracking a fast jet pass from two angles, then three sharp frames on screen with the settings written underneath." },
      { part: "3. Propellers and prop blur", cam: "A", say: "Now the propeller aircraft, and here's what's going on. A propeller spins many times every second. At 1/2000, the shutter is open for such a tiny moment that the blades barely move. So they look stopped. Slow the shutter down and the blades travel further while it's open. That's what turns them into a blur. I start at about 1/320. Once I have a sharp frame, I drop to 1/250, then 1/200, then 1/160. The catch is that every step down makes your panning matter more. So swing smoothly with the aircraft, and keep following it after you press the button. A bit of blur on a sharp aircraft beats a perfect disc on a soft one.", cutaways: "The same warbird at 1/2000, 1/320 and 1/160, shown one after the other, then the panning movement from behind the photographer." },
      { part: "4. Helicopters", cam: "A", say: "Helicopters are the same idea, but the rotors turn more slowly than a propeller. So you need a slower shutter again. I start at 1/125. Any faster and the blades look frozen. When I have a sharp one, I try 1/100, then down towards 1/60. Big helicopters can need slower still. Check a frame when it's safe, and adjust.", cutaways: "Helicopter display at 1/125 and at 1/80, rotor blur close-up." },
      { part: "5. Video is different", cam: "A", say: "Video works another way. You're not freezing a moment, you're recording movement. In the UK I film at 25 or 50 frames per second. My starting point is the 180 degree rule. The shutter is double the frame rate. So 1/50 at 25 frames, or 1/100 at 50. That gives natural motion blur, and props and rotors turn the way your eyes see them. Film a warbird at 1/2000 and the prop looks stopped or bends into odd shapes. The problem is bright sun. At 1/50 the picture is far too bright. That's what an ND filter is for. It's sunglasses for your lens, and it lets you keep that slow shutter.", cutaways: "Side by side clip of a warbird filmed at 1/50 and at 1/2000, then the ND filter going onto the Z6." },
      { part: "6. Two cameras, no menu diving", cam: "A", say: "One last tip. If you carry two bodies, leave one on a fast shutter for the jets and one on a slow shutter for the props. When a Typhoon is followed by a Spitfire, you just swap cameras." },
      { part: "Call to action", cam: "A", say: "All these speeds are on the photography hub on The Big Guide to UK Airshows website, with a settings calculator and a propeller blur tester. The link is below. If this helped, subscribe, and tell me in the comments what you're hoping to shoot this summer." }
    ],
    shots: [
      { cam: "A", what: "Pieces to camera on the crowd line with the display line behind", how: "Mini tripod at chest height on the barrier side of your pitch, wide view, wireless mic on, back to the wind", must: true },
      { cam: "D", what: "Fast jet pass, stills bursts and a few seconds of video", how: "Long lens, 1/1600 for stills; for video 1/50 at 25fps with ND", must: true },
      { cam: "B", what: "The same warbird shot at 1/2000, 1/320, 1/250 and 1/160 for the comparison", how: "Long lens, shutter priority, change one stop per pass and note which pass was which", must: true },
      { cam: "B", what: "Warbird filmed at 1/50 with ND, and a few seconds at 1/2000 without", how: "25fps, variable ND, pan smoothly and keep following past the pass", must: true },
      { cam: "D", what: "Helicopter display at 1/125 and 1/80", how: "Crop sensor for reach, short bursts as it turns towards the crowd", must: true },
      { cam: "P", what: "Hands changing the mode dial, focus mode and Auto ISO limit", how: "Close insert on the gimbal or handheld, 4K 25fps, do this before the flying starts", must: false },
      { cam: "C", what: "Wide of the crowd line with photographers tracking a pass", how: "Tripod, wide lens, locked off, keep faces small in frame", must: false },
      { cam: "P", what: "Over the shoulder shot of the camera screen after a pass, showing a sharp frame", how: "Handheld, focus on the rear screen, shade it from the sun", must: false },
      { cam: "G", what: "Shutter speed card: jets 1/1000 and up, props 1/320 then down, helicopters 1/125 then down, video 1/50 at 25fps", how: "Text card made on the Mac mini, match the numbers to the website", must: true },
      { cam: "G", what: "Split screen of frozen prop against blurred prop", how: "Build in the edit from the B footage", must: false },
      { cam: "B", what: "ND filter being fitted to the Z6 on the static park", how: "On the RS4 Pro gimbal or handheld, slow push in", must: false }
    ],
    notes: "Keep display commentary and PA music low or out of the audio to avoid copyright claims. Don't hold up the people around you while filming yourself, and pack the tripod away before a busy pass. With some mirrorless bodies the electronic shutter can bend propellers into odd shapes, so mention the mechanical shutter if you see it happen."
  },

  {
    id: "film-airshow-on-phone",
    title: "How to film an airshow on your phone",
    series: "photo-film",
    show: "all",
    topic: "photo",
    format: "long",
    minutes: 10,
    where: "At the show",
    filmWhen: "Show day, from gates open through the afternoon flying",
    difficulty: 1,
    hook: "Most airshow phone videos are shaky, zoomed in too far and full of wind, and all three are easy to fix.",
    why: "Almost everyone at an airshow films on their phone. Simple fixes that make their clips look and sound better are useful to every visitor, not just photographers.",
    page: { label: "Airshow Photography Hub", url: "https://www.ukairshowguide.co.uk/airshow-photography-hub" },
    titleIdeas: [
      "How to film an airshow on your phone",
      "Better airshow videos on your phone: 7 simple fixes",
      "Stop zooming! Filming an airshow on a phone"
    ],
    thumbnail: "Phone on a gimbal held up at a jet crossing the sky, with the text 'PHONE ONLY'.",
    script: [
      { part: "Hook", cam: "A", say: "Most airshow phone videos look the same. Shaky. Zoomed in too far. And drowned out by wind. All three are easy to fix. I'll show you how, with the phone I use at every show." },
      { part: "Intro", cam: "A", say: "Your phone is a very good camera, as long as you work with it rather than against it. Here are the settings and habits that make the biggest difference. Most of them cost nothing at all." },
      { part: "1. Set it up the night before", cam: "A", say: "Do this at home, not on the crowd line. Set the video to 4K. For the frame rate, pick 25 frames per second, or 50 if you want to slow things down a little later. That matches how video is shown in the UK. Then decide your shape. Landscape for YouTube. Upright for Shorts and TikTok. Pick before you press record, because you can't easily change it afterwards.", cutaways: "Screen recording of the phone camera settings: resolution and frame rate." },
      { part: "2. Stop zooming", cam: "A", say: "This is the big one. Your phone has a few lenses. Zoom past the longest one and you're just enlarging the picture, and it turns to mush. So stop at the longest lens and let the aircraft be small in a big sky. It still looks good. And save the close-ups for the static display, where you can walk right up to the aircraft.", cutaways: "The same flypast at the longest lens, then pushed into digital zoom, side by side." },
      { part: "3. Hold it steady", cam: "A", say: "Use two hands and tuck your elbows into your sides. Start moving before the aircraft arrives, and keep going after it passes. I use a small phone gimbal for walking shots and the static park. But no gimbal will follow a fast jet for you. That's still your arms.", cutaways: "Phone on the Hohem gimbal walking past static aircraft; a smooth pan following a flypast." },
      { part: "4. Lock the exposure", cam: "A", say: "A jet against a bright sky confuses the phone. The picture keeps getting brighter and darker. Press and hold on the screen to lock the focus and exposure, then slide it down a touch. One more thing. In bright sun the phone picks a very fast shutter, so propellers look frozen. A clip-on ND filter or a manual video app lets you set 1/50 and get the blur back.", cutaways: "Screen recording of the exposure lock; warbird clip with frozen prop, then with natural blur." },
      { part: "5. Sound and wind", cam: "A", say: "Wind across the phone's microphone sounds terrible. Turn your back to it, and use the wind noise setting if your phone has one. If you talk to camera, clip on a small wireless mic. And keep the commentary and the PA music low. Music in the background can bring a copyright claim on YouTube.", cutaways: "Wireless mic being clipped on, with its furry windshield." },
      { part: "6. Film the whole day", cam: "A", say: "The best videos tell the story of the day. Walking in, the static, the food, the crowd, the flying, then the walk out. Keep each clip short, five to ten seconds. Wide crowd shots are fine, but ask before filming anyone close up, and take extra care with children. And please never bring a drone. Airshows sit inside restricted airspace." },
      { part: "Call to action", cam: "A", say: "Take a power bank and the cable, because 4K eats battery and storage. My kit lists are on the photography hub on The Big Guide to UK Airshows website, linked below. And clear some space on the phone the night before. Subscribe if you'd like more airshow how-tos." }
    ],
    shots: [
      { cam: "A", what: "Pieces to camera on the crowd line and walking the showground", how: "Pocket on its mini tripod for the static pieces, handheld for walk and talk, wireless mic on", must: true },
      { cam: "P", what: "Walking in through the gate with the showground ahead", how: "Hohem gimbal, 4K 25fps, landscape, keep people as backs of heads", must: true },
      { cam: "P", what: "Flypast at the longest lens, then the same kind of pass pushed into digital zoom", how: "Handheld, elbows tucked, for the comparison", must: true },
      { cam: "P", what: "Slow reveal along a static aircraft wing", how: "Gimbal, walk slowly, 50fps so it can be slowed later", must: true },
      { cam: "G", what: "Screen recording of the phone's video settings and exposure lock", how: "Record on the phone at home, add arrows on the Mac mini", must: true },
      { cam: "B", what: "Over the shoulder shot of the phone filming a flypast, screen readable", how: "Z6, mid length lens, focus on the phone screen", must: true },
      { cam: "C", what: "Wide of the crowd line with lots of phones raised for a display", how: "Tripod, locked off, keep faces small", must: false },
      { cam: "P", what: "Warbird with a frozen prop, then at 1/50 with an ND or manual app", how: "Upright and landscape versions, one pass each", must: false },
      { cam: "P", what: "Food stalls, queues and the walk out at the end", how: "Short 5 to 10 second clips, gimbal", must: false },
      { cam: "A", what: "Wireless mic being clipped on, wind noise test", how: "Close-up, then a few seconds with and without the windshield", must: false }
    ],
    notes: "No drones, ever. Ask before filming anyone close up and take extra care with children. Keep PA music and commentary low to avoid copyright claims."
  },

  {
    id: "my-filming-kit",
    title: "My airshow filming kit and how I use it on my own",
    series: "photo-film",
    show: "all",
    topic: "photo",
    format: "long",
    minutes: 12,
    where: "Both",
    filmWhen: "Kit laid out at home the week before a show, then the same kit in use on show day",
    difficulty: 2,
    hook: "I film every airshow on my own with five cameras, and the trick is that most of them are working while I'm not touching them.",
    why: "Viewers who want to start a channel or film their own day out want to see real kit and how one person actually runs it, not a wish list.",
    page: { label: "Photography equipment", url: "https://www.ukairshowguide.co.uk/photography-equipment" },
    titleIdeas: [
      "My airshow filming kit and how I use it on my own",
      "Filming an airshow alone: everything in my bag",
      "One person, five cameras: my airshow set-up"
    ],
    thumbnail: "Top-down shot of the whole kit laid out on a table, with the text 'MY FULL KIT'.",
    script: [
      { part: "Hook", cam: "A", say: "I film every airshow on my own. People see the bag and think it's a crew. It isn't. The trick is that most of these cameras are working while I'm not touching them." },
      { part: "Intro", cam: "A", say: "So here's everything I take, what each piece does, and how I run it all by myself on the day. You don't need all of this. I'll tell you which bits I'd buy first. Most of this I built up slowly, over a few seasons." },
      { part: "1. Me on camera", cam: "A", say: "This is the one I talk to. It's a DJI Osmo Pocket, the small one with the gimbal built in, and the kit comes with a wireless mic. It's my main source of sound, so it's on whenever I'm speaking. I use it walking and talking, and on its mini tripod for pieces like this one. If you only buy one thing for filming yourself, make it a good mic.", cutaways: "Close-ups of the Pocket, the mic clipped on and the mini tripod." },
      { part: "2. The flying", cam: "A", say: "For the flying I use two Nikons. The Z6 goes on a long lens and tracks the displays. I bought it second hand. The D500 is a crop sensor, so it gives me more reach for a tight second angle. Two bodies means I never change lenses when a display team turns up from nowhere. On the static park, the Z6 goes on a DJI RS4 Pro gimbal for smooth moves past the aircraft.", cutaways: "Z6 tracking a display; D500 tight angle of the same pass; Z6 on the gimbal gliding along a fuselage." },
      { part: "3. The camera that works on its own", cam: "A", say: "The D850 is my set and forget camera. It goes on a tripod at my pitch, locked off and wide. Crowd line, display area, the whole scene. It also has a timelapse built in, so I start it, walk away, and come back to the gates filling up, or the sky changing. That's the first thing I set up every show.", cutaways: "Timelapse of the crowd line filling, from the D850." },
      { part: "4. The phone", cam: "A", say: "My iPhone sits on a small Hohem gimbal. It's my roaming camera. Food stalls, walking through the showground, slow motion, and all the upright clips for Shorts. It's light, so it's always in my hand.", cutaways: "Phone on the gimbal filming food stalls and a slow motion clip." },
      { part: "5. The Apple bits that help", cam: "A", say: "Three things make filming alone easier. My iPad is my teleprompter at home and my run sheet on the day, so I know which shots I still need. My Apple Watch buzzes me before a display, and it works as a remote for the phone camera. And everything gets edited on the Mac mini at home.", cutaways: "iPad showing the run sheet; watch on the wrist used as a camera remote." },
      { part: "6. How I run a show day alone", cam: "A", say: "Here's my order. The D850 goes up first and starts the timelapse. Then I do my pieces to camera while the static park is quiet. Before the flying, the long lenses come out and I stay put. Between displays I check the run sheet, swap batteries and cards. At the end, I stay for the hour after the finale, when the aircraft taxi in and the light goes warm. And I never bring a drone. Airshows sit inside restricted airspace. If you're starting out, buy a mic first, then a phone gimbal. That's most of a video right there." },
      { part: "Call to action", cam: "A", say: "If you want to build your own kit, my photography equipment guide on The Big Guide to UK Airshows website covers cameras, lenses and gimbals. It's linked below. Subscribe, and tell me what's in your bag." }
    ],
    shots: [
      { cam: "C", what: "Top-down of all the kit laid out on a table at home", how: "Tripod overhead or high angle, locked off, even window light, then items lifted out one at a time", must: true },
      { cam: "A", what: "Pieces to camera at home and at the show", how: "Pocket on its mini tripod, wireless mic on", must: true },
      { cam: "B", what: "Slow detail moves over each camera and lens", how: "Z6 on the RS4 Pro, close focus, at home", must: true },
      { cam: "P", what: "Behind the scenes of the D850 being set up on the tripod at your pitch", how: "Gimbal, wide, 4K 25fps", must: true },
      { cam: "C", what: "The timelapse it produces: crowd line filling up", how: "Built-in timelapse, one frame every 2 to 3 seconds for 30 minutes", must: true },
      { cam: "D", what: "Tight second angle of a display", how: "Crop sensor, long lens, short clips", must: false },
      { cam: "B", what: "Z6 on the gimbal gliding along a static aircraft", how: "RS4 Pro, slow walk, 1/50 with ND", must: true },
      { cam: "P", what: "Watch on wrist triggering the phone camera", how: "Close-up, then the phone recording in the background", must: false },
      { cam: "P", what: "iPad run sheet being ticked off between displays", how: "Over the shoulder, shade the screen", must: false },
      { cam: "G", what: "Labels for each camera and what it does", how: "Text cards on the Mac mini laid over the top-down shot", must: false },
      { cam: "A", what: "Swapping batteries and cards between displays", how: "Handheld close, quick cut", must: false }
    ],
    notes: "Keep the tripod inside your own pitch and away from walkways. Don't quote detailed Pocket specs. Remove any serial numbers or receipts from view."
  },

  /* ---------------------------------------------------------------
     Series: planning
     --------------------------------------------------------------- */
  {
    id: "plan-2027-season",
    title: "My 2027 airshow season: the shows I am picking and why",
    series: "planning",
    show: "all",
    topic: "planning",
    format: "long",
    minutes: 12,
    where: "At home",
    filmWhen: "Winter, between December and February, at home",
    difficulty: 1,
    hook: "RIAT has a brand new home for 2027, and that changes how I'm planning my whole summer.",
    why: "Winter is when people pick their shows and book. A clear run-through of the confirmed 2027 dates, and how to choose between them, helps them get tickets and beds before they go.",
    page: { label: "UK Airshow Dates 2027", url: "https://www.ukairshowguide.co.uk/uk-airshow-calendar" },
    titleIdeas: [
      "My 2027 airshow season: the shows I'm picking and why",
      "UK airshow dates 2027 and how I'm choosing",
      "Planning the 2027 airshow season (RIAT's new home)"
    ],
    thumbnail: "Wall planner with show dates circled in red and a pen in hand, with the text '2027 PICKS'.",
    script: [
      { part: "Hook", cam: "A", say: "RIAT has a brand new home for 2027. That changes how I'm planning my whole summer. So let's go through the dates that are confirmed, and the ones I'm picking." },
      { part: "Intro", cam: "A", say: "Winter is when I plan. The dates come out, the early tickets go on sale, and the beds near the big shows go fast. I'm not covering line-ups today, because nobody knows those yet. This is about dates and the kind of day each show gives you." },
      { part: "1. The big one: RIAT", cam: "A", say: "The Royal International Air Tattoo is 16 to 18 July 2027. And it's moving from RAF Fairford to MOD Boscombe Down. After 2026 was cancelled, everyone's watching this one. The travel plan for the new airfield isn't out yet, so I'm not booking anything except the date. When it is out, I'll put it all on the website.", cutaways: "Map of the south of England showing the new airfield, and last year's RIAT B-roll." },
      { part: "2. A busy June", cam: "A", say: "June is packed. Midlands Air Festival at Ragley Hall is 4 to 6 June, with the hot air balloons. The RAF Air Show at Cosford is Sunday 13 June. Remember, those tickets are online only, so there's nothing at the gate. Duxford's Summer Air Show is 19 and 20 June. And Headcorn is 26 and 27 June, warbirds on a grass airfield in Kent. That's four weekends in a row.", cutaways: "Calendar graphic filling in each June weekend." },
      { part: "3. Grass and vintage", cam: "A", say: "Shuttleworth's season at Old Warden starts on Sunday 9 May. Their evening shows, with the sun behind the crowd, are my favourite light of the whole year. And Little Gransden is Sunday 29 August, a charity air and car show on a grass airfield." },
      { part: "4. The seaside", cam: "A", say: "Eastbourne Airbourne is 12 to 15 August, four days on the seafront, and it's free to watch. Clacton is 26 and 27 August. Ayr is 3 and 4 September. Blackpool, Southport and Wales haven't confirmed yet. The seaside ones often wait until the councils have set their budgets, so I'm being patient." },
      { part: "5. What I'm picking and why", cam: "A", say: "I can't do them all, so here's how I choose. One main show, then smaller ones around it. RIAT is my main show, because it's the first year at a new airfield and I want to film that. Cosford and Duxford give me June. Shuttleworth gives me an evening show for the light. Then one seaside show in August, for a completely different kind of day. Watch for clashes. Clacton and Little Gransden are in the same week, so that's a choice." },
      { part: "6. What I book first", cam: "A", say: "Early tickets save the most, and some days sell out. Book the bed before the ticket rush, especially around the big shows. And put the date tickets go on sale in your phone calendar. That one reminder has saved me more than anything else." },
      { part: "Call to action", cam: "A", say: "Every confirmed date is on the 2027 airshow calendar on The Big Guide to UK Airshows website, with an add to calendar button. The link is below. Tell me in the comments which shows you're picking, and subscribe for the rest of the season." }
    ],
    shots: [
      { cam: "A", what: "Pieces to camera at the desk or kitchen table", how: "Pocket on its mini tripod, warm lamp behind, wireless mic on, iPad as teleprompter", must: true },
      { cam: "G", what: "Screen recording of the 2027 calendar page, scrolling through the months", how: "Record on the Mac mini, zoom in on each date as it's mentioned", must: true },
      { cam: "G", what: "UK map with each 2027 show pinned and its date", how: "Map graphic built in the edit, RIAT pin moving from Fairford to Boscombe Down", must: true },
      { cam: "C", what: "Timelapse of the wall planner being filled in with show dates", how: "Tripod, locked off, built-in timelapse while you write", must: true },
      { cam: "B", what: "Close details: pen circling dates, ticket confirmation email, last year's programmes", how: "Z6, close focus, shallow depth, soft lamp light", must: false },
      { cam: "P", what: "Setting a ticket on-sale reminder in the phone calendar", how: "Over the shoulder, then a screen recording for clarity", must: false },
      { cam: "B", what: "Archive B-roll from last season for each show mentioned", how: "From your own library, only shows you filmed yourself", must: false },
      { cam: "P", what: "Kettle, mug and the planner on the table, a cosy winter cutaway", how: "Gimbal, slow move, 50fps", must: false },
      { cam: "G", what: "Clash card: Clacton 26 to 27 Aug and Little Gransden 29 Aug", how: "Simple text card", must: false }
    ],
    notes: "Re-check every date against the show pages the week you film, as plans change over winter. Don't mention 2027 flying line-ups; they aren't known yet. Swap section 5 for your real picks before you record."
  },

  {
    id: "public-transport-airshows",
    title: "Getting to an airshow without a car",
    series: "planning",
    show: "all",
    topic: "arrivals",
    format: "long",
    minutes: 10,
    where: "Both",
    filmWhen: "A real show day journey by train and shuttle, plus a screen recording at home",
    difficulty: 2,
    hook: "The slowest part of most airshow days is the last two miles in the car, and you can skip it.",
    why: "Plenty of people don't drive, or hate the car park queue. Showing that the train and shuttle really work, and how to plan it, opens up shows they thought they couldn't reach.",
    page: { label: "Public transport to UK airshows", url: "https://www.ukairshowguide.co.uk/airshow-public-transport" },
    titleIdeas: [
      "Getting to an airshow without a car",
      "Airshows by train and bus: how I do it",
      "Skip the car park queue: airshows by public transport"
    ],
    thumbnail: "Shuttle bus pulling up with aircraft tails in the background, with the text 'NO CAR NEEDED'.",
    script: [
      { part: "Hook", cam: "A", say: "The slowest part of most airshow days is the last two miles in the car. You can skip it. I came today by train, and I'll show you how." },
      { part: "Intro", cam: "A", say: "Going without a car isn't just for people who don't drive. You skip the traffic, you can have a drink at the show, and you can sleep on the way home. You don't need to find a car park pass either. It does need a bit more planning than jumping in the car, and you have to be a bit more organised about the way home. So here's how I do it, step by step." },
      { part: "1. Some shows are easy by train", cam: "A", say: "A few shows are made for this. At Cosford, the station sits right beside the airfield. At Eastbourne, it's a short, flat walk from the station to the seafront. For Duxford's bigger air shows, you take the train into Cambridge and pick up the free Air Show shuttle. And for Shuttleworth, a shuttle bus runs from Biggleswade station on show days. Always check this year's times, as they change. The seaside shows are often easy too, because the station is in the town. Just remember roads near the seafront close on show days, so bus stops can move.", cutaways: "Train arriving, platform signs, the walk from station to gate." },
      { part: "2. Plan it before you go", cam: "A", say: "I use the public transport page on my website. Pick your show, pick where you're starting from, and it shows every way in, where to get off and the walk to the gate. Then check the train company for your actual day. Weekend engineering work is common, and a replacement bus adds a lot of time. And for RIAT at its new home, the travel plan isn't out yet. I'll add it when it is.", cutaways: "Screen recording of the public transport page." },
      { part: "3. Check the last train home", cam: "A", say: "This is the bit people miss. Look up the last train or bus home before you set off. Then take a screenshot of the times. Phone signal can be poor with thousands of people in one field. And save a local taxi number, just in case. I also take a photo of the stop name when I get off the shuttle. At the end of a long day, every field looks the same." },
      { part: "4. Pack for the bus", cam: "A", say: "You carry everything, so pack light. Take low chairs that fold small enough for a bus or a train. One bag each if you can. If you've got a bus pass or a railcard, check the rules, because some show shuttles are run separately and don't take passes.", cutaways: "Folding chairs in a bag on the train, shuttle bus queue." },
      { part: "5. Getting home", cam: "A", say: "Everyone leaves at the finale, so the first trains and buses are rammed. I stay a little longer. The static is quieter, aircraft are taxiing in, and the queue has gone down by the time I walk out. Just keep an eye on that last departure. And on a hot day, keep some water back for the queue. There's often no shade at the bus stop." },
      { part: "Call to action", cam: "A", say: "Every show, every station and every shuttle I've mapped is on the public transport page on The Big Guide to UK Airshows website. It's linked below. If you've done a show by train, tell me how it went in the comments, and subscribe for more." }
    ],
    shots: [
      { cam: "A", what: "Walk and talk from the train to the gate", how: "Pocket handheld, wireless mic, keep other passengers out of close frame", must: true },
      { cam: "P", what: "Train window B-roll and the station sign", how: "Gimbal, 4K 25fps, handheld only at the station", must: true },
      { cam: "P", what: "Shuttle bus queue and the bus pulling up", how: "Wide, from the side, people as backs of heads", must: true },
      { cam: "C", what: "Locked-off wide of people walking from the shuttle stop to the gate", how: "Tripod inside the showground, not on a footpath, timelapse optional", must: true },
      { cam: "G", what: "Screen recording of the public transport page: choosing a show and a start point", how: "Record on the Mac mini, highlight the last bus warning", must: true },
      { cam: "B", what: "Tight shots of the departure board and the shuttle sign", how: "Z6 handheld, mid lens", must: false },
      { cam: "P", what: "Screenshot of last train times being taken on the phone", how: "Over the shoulder close-up", must: false },
      { cam: "B", what: "Folding low chairs being packed into a bag", how: "At home, close detail", must: false },
      { cam: "P", what: "Walk back to the station after the finale, the queue at the stop", how: "Gimbal, wide, evening light", must: false },
      { cam: "A", what: "Piece to camera on the platform for the ending", how: "Pocket handheld, behind the yellow line", must: false }
    ],
    notes: "Railway stations usually need permission for tripods and anything beyond personal filming, so keep it handheld and small. Stand well back from the platform edge. Ask before filming anyone close up on the bus or train. Don't quote bus numbers or times on screen unless they are this year's."
  },

  {
    id: "night-before-checklist",
    title: "The night before an airshow: my checklist",
    series: "planning",
    show: "all",
    topic: "planning",
    format: "long",
    minutes: 9,
    where: "At home",
    filmWhen: "The evening before a real show, straight after tea",
    difficulty: 1,
    hook: "An airshow morning goes wrong the night before, usually at ten o'clock when someone asks where the tickets are.",
    why: "Early starts are stressful, especially with children. A calm, practical checklist they can copy makes the morning easy and nothing gets left on the kitchen table.",
    page: { label: "The night before an airshow", url: "https://www.ukairshowguide.co.uk/night-before-an-airshow" },
    titleIdeas: [
      "The night before an airshow: my checklist",
      "What I do the night before every airshow",
      "Airshow tomorrow? Do these 9 things tonight"
    ],
    thumbnail: "Bag, chairs and cool box lined up by a front door at night, with the text 'DO THIS TONIGHT'.",
    script: [
      { part: "Hook", cam: "A", say: "An airshow morning goes wrong the night before. Usually at about ten o'clock, when someone asks where the tickets are. So here's what I do tonight, so tomorrow is calm." },
      { part: "Intro", cam: "A", say: "I've got a show in the morning, so I'm going to run through my list for real. Do the checks tonight, pack the bag tonight, and put it by the front door before you go to bed." },
      { part: "1. Everything on charge first", cam: "A", say: "Straight after tea, I plug everything in. Phones, the power bank, camera batteries, the kids' tablet. Things that start charging at eleven at night are never full by six. And I put the cables in the bag now. A full power bank with no lead is just a heavy brick.", cutaways: "Batteries and phones charging in a row, the cable going into the bag." },
      { part: "2. Tickets, three ways", cam: "A", say: "Open every ticket and save it to the phone. Then screenshot each one, barcode and all. Then a printed copy, folded in the bag. Thousands of people at a gate on one phone mast means pages don't load. Check you've got every ticket you need too, like a car park or an enclosure pass. And tomorrow, turn your screen brightness up before the gate.", cutaways: "Screenshot being taken, printed ticket folded into the bag." },
      { part: "3. Travel and weather", cam: "A", say: "I check the show's own traffic page, not just the sat nav. Then I save the postcode for the car park entrance, which is often miles from the airfield. Going by train? Check the times for your actual day, including the last one home. Then the forecast. Airfields are flat, open and windy, so pack for a bit worse than it says. I lay out a pile for each of us. T-shirt, fleece, waterproof. Sun cream goes in whatever the sky looks like.", cutaways: "Phone showing a weather app, clothes piles on the sofa." },
      { part: "4. Food and kids", cam: "A", say: "Water bottles filled and in the fridge. Sandwiches made. Ice packs in the freezer, with a note on the cool box so I don't forget them. For the kids, ear defenders, one pair each, tried on tonight so they fit. A spare set of clothes. And my phone number on each child, on a wristband or inside a sleeve.", cutaways: "Note stuck to the cool box, ear defenders on the table." },
      { part: "5. Camera kit", cam: "A", say: "Back up last show's footage, then clear the cards. Clean the lenses. Reset the settings for the flying, so shutter, focus mode and burst. Pack a rain cover even if it looks dry. And because I film, I load tomorrow's shot list onto the iPad and charge the mic." },
      { part: "6. Before bed", cam: "A", say: "Two alarms. One on the phone, one somewhere else. Agree an out of the door time with everyone, not a wake up time. Check the show's banned items list one last time. Then the bag, chairs and blanket go by the front door. Car loaded too, if it's safe to leave it. Done. Now I can actually sleep." },
      { part: "Call to action", cam: "A", say: "The full checklist is on The Big Guide to UK Airshows website, and you can tick it off and print it. The link is below. Subscribe, and I'll see you on the crowd line." }
    ],
    shots: [
      { cam: "C", what: "Timelapse of the whole kit going from scattered to packed by the door", how: "Tripod in the hallway or living room, locked off, built-in timelapse for the whole evening", must: true },
      { cam: "A", what: "Pieces to camera at the kitchen table and by the front door", how: "Pocket on its mini tripod, warm lamp, wireless mic", must: true },
      { cam: "B", what: "Detail shots: batteries charging, cables, memory cards, lens being cleaned", how: "Z6, close focus, slow slide on the gimbal", must: true },
      { cam: "P", what: "Screenshot of a ticket being taken and the brightness slider", how: "Screen recording plus an over the shoulder shot", must: true },
      { cam: "P", what: "Cool box with the ice pack note", how: "Handheld close-up", must: false },
      { cam: "B", what: "Clothes piles laid out on the sofa, one per person", how: "High angle, still", must: false },
      { cam: "G", what: "Checklist graphic with each section ticking off", how: "Built on the Mac mini to match the website sections", must: true },
      { cam: "G", what: "Screen recording of the night before page and its print button", how: "Mac mini screen recording", must: false },
      { cam: "P", what: "Two alarms being set", how: "Phone close-up, then a second alarm clock", must: false },
      { cam: "A", what: "Final piece by the packed bag at the door, lights low", how: "Pocket on the mini tripod", must: false }
    ],
    notes: "Keep children out of close shots unless they're your own and happy to be filmed. Blur or hide ticket barcodes and booking references on screen."
  },

  {
    id: "aircraft-you-will-see",
    title: "The aircraft you will see at UK airshows, and how to tell them apart",
    series: "aircraft",
    show: "all",
    topic: "showday",
    format: "long",
    minutes: 12,
    where: "At the show",
    filmWhen: "Show day: the static park in the first hour, then the flying display",
    difficulty: 2,
    hook: "By the end of this video you'll be able to tell a Spitfire from a Hurricane before you even see it.",
    why: "Most first-time visitors can only tell a jet from a propeller. A few easy ways to recognise aircraft by sound and shape make the whole day more fun, especially for children.",
    page: { label: "Airshow aircraft A to Z", url: "https://www.ukairshowguide.co.uk/airshow-aircraft-a-to-z" },
    titleIdeas: [
      "How to tell airshow aircraft apart (even by ear)",
      "Spitfire or Hurricane? A beginner's guide to airshow aircraft",
      "The aircraft you'll see at UK airshows"
    ],
    thumbnail: "Spitfire and Hurricane side by side on the static with arrows to the wing and the hump, with the text 'SPOT THE DIFFERENCE'.",
    script: [
      { part: "Hook", cam: "A", say: "By the end of this video, you'll be able to tell a Spitfire from a Hurricane before you even see it. You'll know a Typhoon from a Rafale. And you'll be the one shouting out the answer first." },
      { part: "Intro", cam: "A", say: "If you're new to airshows, you might only tell a jet from a propeller. That's fine. You pick it up quicker than you think, and it makes the day a lot more fun. Children love it, because they can shout out the answer first. The commentator names every display as it starts, so you're never left guessing for long. But here's what I look and listen for in the meantime." },
      { part: "1. Listen before you look", cam: "A", say: "A Merlin engine has a smooth, deep growl. You'll hear it in Spitfires, Hurricanes, Mustangs and the Lancaster. Big radial engines sound rougher and lumpier. And the Harvard has a harsh rasp all of its own. That comes from the tips of its propeller going faster than sound. Once you can name a Merlin by ear coming round behind the crowd, every show feels different.", cutaways: "Spitfire flypast with clean engine sound, Harvard pass, crowd heads turning." },
      { part: "2. Count the engines and rotors", cam: "A", say: "It sounds too simple, but it narrows things down fast. Two rotors means a Chinook. You feel that one in your chest. A Lancaster has four engines. A Dakota has two. And if you see a big helicopter with three engines and five blades, that's a Merlin, the helicopter, not the engine. Count them as it comes past.", cutaways: "Chinook display, Lancaster or Dakota flypast." },
      { part: "3. Look at the wing shape", cam: "A", say: "The Spitfire has that rounded wing. That's the giveaway. The Hurricane is chunkier, with a hump behind the cockpit. With modern jets, the Typhoon has its air intake under the nose, and little canard wings by the cockpit. The Rafale has intakes on each side. The Gripen looks similar, but it's smaller, with one engine.", cutaways: "Static close-ups of a Spitfire wing and a Hurricane's hump, then a Typhoon's intake and canards." },
      { part: "4. Watch the smoke", cam: "A", say: "Red, white and blue smoke is the Red Arrows. Green, white and red is the Frecce Tricolori from Italy. Most civil teams and solo aerobatic pilots use white, so then you look at the aircraft itself.", cutaways: "Display team smoke trails across the sky." },
      { part: "5. Use the static", cam: "A", say: "The best way to learn is on the ground. Walk the static display in the morning, while it's quiet. Seeing an aircraft up close first makes it much easier to pick out in the air later. And talk to the crews. They're standing right by their aircraft, and they have the best stories.", cutaways: "Walk through the static park, crew chatting to visitors." },
      { part: "6. Line-ups change", cam: "A", say: "One honest note. Every line-up moves about. Aircraft go unserviceable and crews get called away. The 2027 line-ups aren't out yet, so check your show's page the week before you go. Use this video to learn what you're looking at, and use the show pages to see who's booked. Then pick two or three to spot. It's a great game for the long drive too." },
      { part: "Call to action", cam: "A", say: "My Airshow Aircraft A to Z on The Big Guide to UK Airshows website lists the aircraft you can actually see at UK shows, with what to listen and look for. There are printable spotter cards for children too. Links below, and subscribe for more." }
    ],
    shots: [
      { cam: "A", what: "Pieces to camera on the static park beside a warbird", how: "Pocket on its mini tripod or handheld, wireless mic, ask the crew first", must: true },
      { cam: "B", what: "Spitfire wing shape and Hurricane hump, side by side if parked near each other", how: "Z6 on the RS4 Pro gimbal, slow move along the wing, 1/50 with ND", must: true },
      { cam: "B", what: "Typhoon intake and canards on the static, or another jet if there isn't one", how: "Z6, close detail, then a slow reveal", must: true },
      { cam: "D", what: "Flypasts of a Merlin-engined warbird and a Harvard, with clean engine sound", how: "Long lens, video at 1/50, record a few seconds before and after", must: true },
      { cam: "D", what: "Chinook or multi-engine aircraft passing", how: "Long lens, track smoothly, count the engines in frame", must: false },
      { cam: "C", what: "Wide of the display line with smoke from a display team", how: "Tripod, locked off, wide, timelapse between displays", must: true },
      { cam: "P", what: "Walk through the static park in the first hour", how: "Hohem gimbal, 4K 25fps, keep people as backs of heads", must: true },
      { cam: "P", what: "Crew member talking about their aircraft", how: "Only with a clear yes on camera, gimbal or handheld", must: false },
      { cam: "G", what: "Silhouette cards comparing wing shapes", how: "Drawn on the iPad or Mac mini, simple outlines", must: false },
      { cam: "G", what: "Screen recording of the A to Z search and spotter cards", how: "Mac mini screen recording", must: false },
      { cam: "C", what: "Crowd turning heads towards an approaching warbird", how: "Tripod, wide, faces small in frame", must: false }
    ],
    notes: "Use whatever aircraft are at your show as examples, and re-record lines if a named type isn't there. Don't promise 2027 line-ups. Ask crews before filming them close up."
  },

  /* ---------------------------------------------------------------
     Series: shorts (vertical, under 60s, work with no sound)
     Each script part has an onScreen line for silent viewing.
     --------------------------------------------------------------- */
  {
    id: "short-low-chairs",
    title: "Why low chairs matter on the crowd line",
    series: "shorts",
    show: "all",
    topic: "showday",
    format: "short",
    minutes: 1,
    where: "At the show",
    filmWhen: "Show day, on the crowd line before the flying starts",
    difficulty: 1,
    hook: "This chair is why the family behind you can't see the Red Arrows.",
    why: "A quick, practical tip that saves arguments on the crowd line and gets shared by people who've sat behind a tall chair.",
    page: { label: "What to pack for your first airshow", url: "https://www.ukairshowguide.co.uk/first-airshow-what-to-pack" },
    titleIdeas: [
      "Why low chairs matter at airshows",
      "The airshow chair rule",
      "Don't be the tall chair"
    ],
    thumbnail: "Tall camping chair next to a low folding chair on the crowd line, with the text 'WHICH ONE?'.",
    script: [
      { part: "Hook", cam: "A", say: "This chair is why the family behind you can't see the display.", onScreen: "Your chair might be blocking someone" },
      { part: "1. The problem", cam: "P", say: "On the crowd line, everyone sits in rows. A tall camping chair puts your head right where the people behind are looking. Kids on the grass behind you see nothing but the back of your seat.", onScreen: "Tall chair = blocked view behind you" },
      { part: "2. The fix", cam: "P", say: "A low folding chair keeps you down, so everyone gets to see. It's lighter to carry from the car park too. Put a blanket in front and the kids have their own spot.", onScreen: "Low chair + blanket = everyone sees" },
      { part: "Call to action", cam: "A", say: "My full packing list is on The Big Guide to UK Airshows website. Follow for more airshow tips.", onScreen: "Packing list: ukairshowguide.co.uk" }
    ],
    shots: [
      { cam: "P", what: "Eye-level view from behind a tall chair, the display line hidden", how: "Upright, low angle, from where a child would sit", must: true },
      { cam: "P", what: "Same view from behind a low chair, display line clear", how: "Upright, same position for a clean before and after", must: true },
      { cam: "A", what: "Piece to camera sitting in the low chair", how: "Pocket on its mini tripod, upright framing, wireless mic", must: true },
      { cam: "P", what: "Blanket being rolled out in front of the chairs", how: "Top-down, gimbal", must: false },
      { cam: "P", what: "Wide of crowd line rows from the side", how: "Upright, faces small, no close-ups of strangers", must: false }
    ],
    notes: "Use your own chairs for the comparison. Don't single out other visitors' chairs on camera."
  },

  {
    id: "short-prop-blur",
    title: "Prop blur in 20 seconds",
    series: "shorts",
    show: "all",
    topic: "photo",
    format: "short",
    minutes: 1,
    where: "At the show",
    filmWhen: "Show day, during a warbird or propeller display",
    difficulty: 1,
    hook: "Same Spitfire, same camera, one setting changed.",
    why: "Frozen propellers are the most common airshow photo mistake. A fast before and after makes the fix stick.",
    page: { label: "Airshow Photography Hub", url: "https://www.ukairshowguide.co.uk/airshow-photography-hub" },
    titleIdeas: [
      "Prop blur in 20 seconds",
      "Why your propellers look frozen",
      "One setting for better warbird shots"
    ],
    thumbnail: "Frozen prop on top, blurred prop below, with the text 'ONE SETTING'.",
    script: [
      { part: "Hook", cam: "P", say: "Same aircraft. Same camera. One setting changed.", onScreen: "Frozen prop vs spinning prop" },
      { part: "1. Why it happens", cam: "A", say: "A fast shutter speed freezes everything, including the propeller. So the aircraft looks like a model on a string. Slow the shutter and the blades blur, so you can see the engine is running.", onScreen: "Fast shutter freezes the propeller" },
      { part: "2. The numbers", cam: "A", say: "For photos, start at about 1/320 of a second, then try 1/250 and 1/160 once you've got a sharp one. Pan smoothly with the aircraft. For video, use 1/50 at 25 frames per second, with an ND filter in bright sun.", onScreen: "Photos: 1/320, then slower. Video: 1/50 at 25fps" },
      { part: "Call to action", cam: "A", say: "More settings are on The Big Guide to UK Airshows website. Follow for more.", onScreen: "Settings guide: ukairshowguide.co.uk" }
    ],
    shots: [
      { cam: "P", what: "Warbird pass at a fast shutter, prop frozen", how: "Upright, manual video app set to 1/2000, no ND", must: true },
      { cam: "P", what: "Same kind of pass at 1/50 with a clip-on ND, prop blurred", how: "Upright, 25fps, pan smoothly and follow through", must: true },
      { cam: "A", what: "Piece to camera on the crowd line", how: "Pocket on its mini tripod, upright framing, wireless mic", must: true },
      { cam: "P", what: "Close-up of the shutter setting being changed in the app", how: "Screen in shade, upright", must: false }
    ],
    notes: "Keep the commentary low in the background to avoid copyright claims. If no warbird is flying, a propeller aircraft taxiing works for the comparison."
  },

  {
    id: "short-ear-defenders",
    title: "The one thing to pack for children",
    series: "shorts",
    show: "all",
    topic: "planning",
    format: "short",
    minutes: 1,
    where: "At the show",
    filmWhen: "Show day, before the first fast jet display",
    difficulty: 1,
    hook: "If you only pack one thing for the kids, make it these.",
    why: "Parents worry about the noise. A clear, kind tip on ear defenders is easy to share in family groups.",
    page: { label: "What to pack for your first airshow", url: "https://www.ukairshowguide.co.uk/first-airshow-what-to-pack" },
    titleIdeas: [
      "The one thing to pack for children at an airshow",
      "Airshows with kids: pack these first",
      "Protect little ears at airshows"
    ],
    thumbnail: "Bright children's ear defenders held up against a blue sky with a jet passing, with the text 'PACK THESE'.",
    script: [
      { part: "Hook", cam: "A", say: "If you only pack one thing for the kids, make it these.", onScreen: "Bringing children? Pack these first" },
      { part: "1. Why", cam: "P", say: "Fast jets like the Typhoon are very loud, even from the back of the crowd. A Chinook passing low isn't far behind. Children's ears are delicate, so it's worth protecting them.", onScreen: "Fast jets are very loud, even at the back" },
      { part: "2. How", cam: "A", say: "One pair each, that fit snugly. Try them on the night before. And put them on before the display starts, not when the jet arrives, because it's there before you know it.", onScreen: "One pair each. On BEFORE the jet arrives" },
      { part: "Call to action", cam: "A", say: "My packing lists are on The Big Guide to UK Airshows website. Follow for more family tips.", onScreen: "Family packing list: ukairshowguide.co.uk" }
    ],
    shots: [
      { cam: "A", what: "Piece to camera holding up a pair of ear defenders", how: "Pocket on its mini tripod, upright framing", must: true },
      { cam: "P", what: "Ear defenders held up against the sky as a jet passes", how: "Upright, focus on the ear defenders, jet soft behind", must: true },
      { cam: "P", what: "Ear defenders laid out on a picnic blanket with the kit", how: "Top-down, gimbal", must: false },
      { cam: "P", what: "Wide of the crowd line as a fast jet roars past", how: "Upright, faces small in frame", must: false }
    ],
    notes: "Don't film other people's children. Only show your own family if they are happy to be filmed, or keep the ear defenders as the subject."
  },

  {
    id: "short-flat-display",
    title: "What a flat display means",
    series: "shorts",
    show: "all",
    topic: "showday",
    format: "short",
    minutes: 1,
    where: "At the show",
    filmWhen: "Show day with low cloud, during a jet or team display",
    difficulty: 1,
    hook: "The commentator just said flat display, so here's what that means.",
    why: "Visitors hear 'flat display' and think the show is spoiled. Explaining it turns a grey day into something to look forward to.",
    page: { label: "Airshow rainy day plan", url: "https://www.ukairshowguide.co.uk/airshow-rainy-day-plan" },
    titleIdeas: [
      "What a flat display means at an airshow",
      "Full, rolling or flat? Airshow displays explained",
      "Low cloud at an airshow? Here's what happens"
    ],
    thumbnail: "Jets in formation under a grey cloud base, with the text 'FLAT DISPLAY?'.",
    script: [
      { part: "Hook", cam: "A", say: "The commentator just said flat display. Here's what that means.", onScreen: "What is a 'flat display'?" },
      { part: "1. It's about the cloud", cam: "P", say: "Airshows aren't stopped by rain. They're shaped by cloud. With plenty of clear sky, you get a full display with loops. With lower cloud, a rolling display. Lower still, a flat display.", onScreen: "Full = loops. Rolling = under the cloud. Flat = low passes" },
      { part: "2. The Red Arrows", cam: "P", say: "For the Red Arrows, a flat display is when the cloud is below 2,500 feet. They'll fly it down to about 1,000 feet. You get passes, crossovers and formation changes along the display line.", onScreen: "Red Arrows: flat below 2,500ft" },
      { part: "Call to action", cam: "A", say: "It's loud, close, and great for photos. My wet weather tips are on The Big Guide to UK Airshows website.", onScreen: "Loud, close, great for photos" }
    ],
    shots: [
      { cam: "A", what: "Piece to camera under a grey sky", how: "Pocket on its mini tripod, upright, waterproof on", must: true },
      { cam: "P", what: "Low cloud base over the airfield", how: "Upright, slow tilt up from the crowd line to the cloud", must: true },
      { cam: "P", what: "Formation pass along the display line under the cloud", how: "Upright, pan smoothly, longest lens, no digital zoom", must: true },
      { cam: "P", what: "Crossover or formation change", how: "Upright, hold wide so both sides are in frame", must: false },
      { cam: "P", what: "Crowd staying put in waterproofs", how: "Wide from behind, faces small", must: false }
    ],
    notes: "Film this on a real low cloud day. The numbers are for the Red Arrows; other teams and jets have their own limits, so keep the wording to them."
  },

  {
    id: "short-arrive-early",
    title: "Why I arrive when the gates open",
    series: "shorts",
    show: "all",
    topic: "showday",
    format: "short",
    minutes: 1,
    where: "At the show",
    filmWhen: "Show day, the first hour after the gates open",
    difficulty: 1,
    hook: "The first hour of an airshow is the best hour, and most people miss it.",
    why: "Arriving early changes the whole day. A quick tour of the empty showground makes the point better than any list.",
    page: { label: "Your first airshow: on the day", url: "https://www.ukairshowguide.co.uk/first-airshow-on-the-day" },
    titleIdeas: [
      "Why I arrive when the gates open",
      "The best hour of an airshow",
      "Get to the airshow early. Here's why"
    ],
    thumbnail: "Empty crowd line in soft morning light with one chair set up, with the text 'BE FIRST'.",
    script: [
      { part: "Hook", cam: "A", say: "The first hour of an airshow is the best hour. Most people miss it.", onScreen: "The best hour of the day" },
      { part: "1. Your spot", cam: "P", say: "I head straight to the crowd line and save my pitch with chairs and a blanket. Everything else can wait ten minutes. The spot can't.", onScreen: "1. Save your pitch first" },
      { part: "2. The static", cam: "P", say: "Then I walk the static display while it's quiet. No queues, room to look, and the crews have time to talk. By lunchtime it's busy. Find the toilets and pick a meeting point while you're at it.", onScreen: "2. Static display, no queues. Then toilets and a meeting point" },
      { part: "Call to action", cam: "A", say: "My full show day plan is on The Big Guide to UK Airshows website.", onScreen: "Show day plan: ukairshowguide.co.uk" }
    ],
    shots: [
      { cam: "P", what: "Walking in as the gates open", how: "Upright, gimbal, people as backs of heads", must: true },
      { cam: "P", what: "Empty crowd line with your chairs going down", how: "Upright, low angle, morning light", must: true },
      { cam: "P", what: "Quiet static display with an aircraft and hardly anyone around", how: "Upright, slow gimbal reveal", must: true },
      { cam: "A", what: "Piece to camera at your pitch", how: "Pocket on its mini tripod, upright framing", must: true },
      { cam: "P", what: "Same static display busy at lunchtime, for contrast", how: "Upright, same angle as the early shot", must: false }
    ],
    notes: "Film the lunchtime contrast shot from the same spot later in the day. Keep faces small in crowd shots."
  },

  {
    id: "short-static-crews",
    title: "Talk to the crews on the static",
    series: "shorts",
    show: "all",
    topic: "showday",
    format: "short",
    minutes: 1,
    where: "At the show",
    filmWhen: "Show day, the static display in the morning",
    difficulty: 1,
    hook: "Everyone walks past the best part of the static display.",
    why: "New visitors don't realise they can chat to the crews. It's a friendly nudge that makes their day better.",
    page: { label: "Airshow aircraft A to Z", url: "https://www.ukairshowguide.co.uk/airshow-aircraft-a-to-z" },
    titleIdeas: [
      "Talk to the crews at airshows",
      "The best part of the static display",
      "Don't walk past the crews"
    ],
    thumbnail: "Visitor chatting to a crew member beside a parked aircraft, with the text 'JUST ASK'.",
    script: [
      { part: "Hook", cam: "A", say: "Everyone walks straight past the best part of the static display.", onScreen: "You're missing the best bit" },
      { part: "1. The crews", cam: "P", say: "The crews are usually standing right by their aircraft, and they're happy to talk. Ask what it's like to fly, or what the aircraft does. They often have the best stories of the day.", onScreen: "The crews are right there. Just ask" },
      { part: "2. Look inside", cam: "P", say: "Some aircraft are opened up so you can look inside. Some sell merch you can't get anywhere else. Go in the morning, before it gets busy.", onScreen: "Some aircraft open up. Go early" },
      { part: "Call to action", cam: "A", say: "What you can see at each show is on The Big Guide to UK Airshows website. Follow for more.", onScreen: "Aircraft A to Z: ukairshowguide.co.uk" }
    ],
    shots: [
      { cam: "A", what: "Piece to camera beside a static aircraft", how: "Pocket on its mini tripod or handheld, upright framing", must: true },
      { cam: "P", what: "Crew member chatting with you beside their aircraft", how: "Upright, only after a clear yes on camera", must: true },
      { cam: "P", what: "Open door or ramp of a static aircraft with people looking in", how: "Upright, wide, faces small", must: true },
      { cam: "P", what: "Slow reveal along the static line in the morning", how: "Upright, gimbal", must: false }
    ],
    notes: "Ask the crew before filming them, and get a clear yes on camera. Don't film anyone close up without asking."
  },

  {
    id: "short-golden-hour",
    title: "The best light of the airshow day",
    series: "shorts",
    show: "all",
    topic: "photo",
    format: "short",
    minutes: 1,
    where: "At the show",
    filmWhen: "Gates open in the morning and the hour after the finale, or an evening show",
    difficulty: 1,
    hook: "The best photos of an airshow day aren't taken at midday.",
    why: "Photographers chase the flying and miss the light. A simple tip on when to shoot gives them better pictures at any show.",
    page: { label: "Airshow Photography Hub", url: "https://www.ukairshowguide.co.uk/airshow-photography-hub" },
    titleIdeas: [
      "The best light at an airshow",
      "When to take your best airshow photos",
      "Stay after the finale. Here's why"
    ],
    thumbnail: "Aircraft on the static glowing in low evening sun, with the text 'STAY LATE'.",
    script: [
      { part: "Hook", cam: "A", say: "The best photos of an airshow day aren't taken at midday.", onScreen: "Midday isn't the best light" },
      { part: "1. Midday", cam: "P", say: "In the middle of the day, the sun is high and harsh. Aircraft get dark undersides and hard shadows.", onScreen: "Midday: harsh light, dark undersides" },
      { part: "2. Early and late", cam: "P", say: "Get there at gates open and the light is soft and low. Stay an hour after the finale and you get warm light, aircraft taxiing in, and the static almost to yourself. Shuttleworth's evening shows are made for this.", onScreen: "Gates open + after the finale = soft, warm light" },
      { part: "Call to action", cam: "A", say: "More photo tips are on The Big Guide to UK Airshows website. Follow for more.", onScreen: "Photo tips: ukairshowguide.co.uk" }
    ],
    shots: [
      { cam: "P", what: "Static aircraft in harsh midday sun", how: "Upright, same angle as the evening shot", must: true },
      { cam: "P", what: "Same aircraft in low evening light", how: "Upright, slow gimbal move, 50fps", must: true },
      { cam: "P", what: "Aircraft taxiing in after the finale", how: "Upright, longest lens, warm light", must: true },
      { cam: "A", what: "Piece to camera with the low sun behind or to the side", how: "Pocket on its mini tripod, upright framing", must: true },
      { cam: "P", what: "Morning mist or dew on the static line at gates open", how: "Upright, low angle", must: false }
    ],
    notes: "Plan the same angle for the midday and evening shots so the comparison is clean. Check the show's closing time so you aren't asked to leave mid-shot."
  },

  {
    id: "short-wind-noise",
    title: "Why your airshow videos sound bad (and the fix)",
    series: "shorts",
    show: "all",
    topic: "photo",
    format: "short",
    minutes: 1,
    where: "At the show",
    filmWhen: "Show day on a breezy crowd line",
    difficulty: 1,
    hook: "This is what your airshow video sounds like, and this is the fix.",
    why: "Wind roar ruins more phone videos than shaky hands. A quick before and after shows the fix in seconds.",
    page: { label: "Photography equipment", url: "https://www.ukairshowguide.co.uk/photography-equipment" },
    titleIdeas: [
      "Why your airshow videos sound bad",
      "Fix wind noise in 30 seconds",
      "The airshow sound fix nobody tells you"
    ],
    thumbnail: "Furry windshield on a tiny mic held up to camera, with the text 'WIND FIX'.",
    script: [
      { part: "Hook", cam: "P", say: "This is what your airshow video sounds like. And this is the fix.", onScreen: "Wind noise ruins airshow videos" },
      { part: "1. The problem", cam: "P", say: "Airfields are flat and open, and the wind never stops. It blows straight across the tiny mic on your phone and drowns everything out.", onScreen: "Wind + phone mic = roar" },
      { part: "2. The fix", cam: "A", say: "Turn your back to the wind. Use your phone's wind noise setting if it has one. If you talk to camera, clip on a small wireless mic with its furry windshield. And keep the commentary and music low, because they can bring a copyright claim.", onScreen: "Back to the wind. Furry windshield. Music low" },
      { part: "Call to action", cam: "A", say: "My filming kit guide is on The Big Guide to UK Airshows website. Follow for more.", onScreen: "Filming kit: ukairshowguide.co.uk" }
    ],
    shots: [
      { cam: "P", what: "Piece to camera into the wind with the phone mic only", how: "Upright, handheld, let the wind roar for the before clip", must: true },
      { cam: "A", what: "Same piece with the wireless mic and furry windshield, back to the wind", how: "Pocket on its mini tripod, upright framing", must: true },
      { cam: "P", what: "Close-up of the windshield going onto the mic", how: "Upright, handheld", must: true },
      { cam: "P", what: "Flag or windsock blowing on the airfield", how: "Upright, longest lens", must: false }
    ],
    notes: "Keep the bad audio clip short and turn it down a little in the edit, so it isn't painful to listen to."
  }

]);

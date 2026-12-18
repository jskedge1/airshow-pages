/* Airshow Photography School: modules p8 to p13 */
window.PHOTO_SCHOOL = (window.PHOTO_SCHOOL || []).concat([

  { id: "p8", num: 8, title: "Light, weather and the sky", level: "Core",
    summary: "Light shapes every airshow picture, and UK weather can change by the hour. This module shows you how to read the sun against the crowd line, cope with grey days and rain, and make the most of evening light and dramatic cloud.",
    outcomes: [
      "By the end you can work out where the sun will be against a show's crowd line before you go.",
      "By the end you can set exposure for grey skies, backlight and white aircraft.",
      "By the end you can protect your kit in rain and use cloud and evening light to your advantage."
    ],
    lessons: [
      { id: "p8l1", title: "The sun and the crowd line", minutes: 7,
        diagram: "sun-position",
        body: "<p>Light decides more about an airshow photo than any setting on the camera. Before I think about shutter speeds, I look at where the sun is and which way the crowd line faces.</p>" +
          "<h4>How the sun moves over a UK show</h4>" +
          "<p>In the UK the sun rises in the east, swings round through the south at midday and sets in the west. Most displays are flown along a line in front of the crowd, so the direction you face stays the same all day while the sun moves behind, beside or in front of you.</p>" +
          "<ul><li><strong>Sun behind you:</strong> the side of the aircraft facing you is lit. Colours are rich, the sky is a deeper blue and the camera finds exposure easy.</li>" +
          "<li><strong>Sun to one side:</strong> side light gives shape and shadow. It can look great, but one wing may be bright and the other dark.</li>" +
          "<li><strong>Sun in front of you:</strong> you are shooting into the light. Undersides go dark, the sky goes pale and flare creeps in. This is the hardest light, but also the best for silhouettes and vapour.</li></ul>" +
          "<h4>Reading a show before you go</h4>" +
          "<p>Look at the show map and work out roughly which way the crowd faces. A crowd line facing north has the sun behind it for most of the day. A crowd line facing south looks towards the sun for much of the day. Seafront shows are the same: the direction of the bay matters more than you might think. A free sun position app on your phone will show where the sun will be at any time on show day.</p>" +
          "<p>If the sun will be in front of you, I would not give up. Plan for it. Use the morning and evening, when the sun is lower and further round, look for banking turns where the top of the aircraft catches the light, and treat strong backlight as a chance for silhouettes.</p>" +
          "<h4>Exposure when the light changes</h4>" +
          "<p>Exposure compensation is a control that tells the camera to make the picture a little brighter or darker than it thinks it should be. With the sun behind you, start at 0. When an aircraft is against a bright sky or lit from behind, the camera will make it too dark, so add +0.3 to +1. For white or shiny aircraft in full sun, start at 0 and try -0.3 or -0.7 so the paint keeps its detail.</p>",
        kit: {
          phone: "Phones handle backlight well with automatic HDR, but the aircraft can still look grey. Tap on it and slide the brightness up a little when the sun is in front of you.",
          entry: "Shutter priority with exposure compensation is all you need here. Keep the lens hood on, as it cuts flare when you face the sun.",
          keen: "With a long lens, flare and haze get stronger when you shoot towards the sun, so a clean front element and the hood matter. Judge white aircraft with the highlight warning rather than the rear screen."
        },
        settings: [["Sun behind you", "Exposure compensation 0"], ["Aircraft against a bright sky", "+0.3 to +1"], ["White or shiny aircraft in sun", "0, then -0.3 or -0.7"], ["Mode", "Shutter priority (S or Tv)"]],
        tryIt: "Before your next show, find the site on a map, work out which way the crowd faces and use a sun position app to note where the sun will be at 11am, 2pm and 5pm. Write down which part of the day should give you the best light.",
        checklist: ["I know which way the crowd line faces", "I have checked where the sun will be through the day", "Lens hood fitted", "Exposure compensation set for the light I am facing", "Highlight warning turned on"] },

      { id: "p8l2", title: "Grey days, rain and protecting your kit", minutes: 8,
        diagram: "histogram",
        body: "<p>UK airshows rarely get a whole day of blue sky. Grey cloud, drizzle and the odd downpour are part of the season, and I would not pack the camera away when they arrive. Some of the most atmospheric pictures come from days like this.</p>" +
          "<h4>Dull, grey days</h4>" +
          "<p>Flat grey cloud gives soft light with no harsh shadows, which can bring out panel lines and markings. The problem is that the aircraft becomes a dark shape against a pale sky, and the camera makes it too dark.</p>" +
          "<ul><li>Use shutter priority with Auto ISO. You choose the shutter speed, and the camera raises ISO, its sensitivity to light, as the light drops.</li>" +
          "<li>Keep fast jets at 1/1000s if you can. I would let ISO rise rather than drop to a speed that makes every frame soft. Noise can be cleaned up later. Blur cannot.</li>" +
          "<li>Add +0.3 to +1 exposure compensation so the aircraft is not too dark.</li>" +
          "<li>Check the histogram, the small graph of brightness on the back of the camera. If it is pressed hard against the right hand edge, the cloud has gone pure white, so pull compensation back a little.</li></ul>" +
          "<p>Broken cloud is the trickiest, because the light can change between one pass and the next. Auto ISO handles most of that for you.</p>" +
          "<h4>Rain</h4>" +
          "<p>Rain brings spray off the runway, vapour over the wings, reflections on the tarmac and dark skies that make afterburner and lights stand out. These are pictures you simply cannot get on a sunny day.</p>" +
          "<h4>Protecting your kit</h4>" +
          "<ul><li>Carry a proper rain cover or a dry bag, even when the forecast looks fine. A clear plastic bag and an elastic band will do in an emergency.</li>" +
          "<li>Keep the lens hood on. It keeps drops off the front glass.</li>" +
          "<li>Keep a dry microfibre cloth in a sealed pocket, and a separate one for wiping wet hands.</li>" +
          "<li>Change lenses and memory cards under cover, or with your back to the wind.</li>" +
          "<li>When you get home, take everything out of the bag to dry. Do not seal a damp camera in a bag overnight.</li></ul>" +
          "<p>Heat haze is the other weather problem. On warm days the air above the runway shimmers and softens everything far away. Editing cannot put back detail the moving air has removed, so I would photograph closer subjects where possible and shoot early, before the runway heats up.</p>",
        kit: {
          phone: "Phones do well in grey light because they blend several frames for you, but water on the lens is the usual problem. Wipe it often and slide the brightness up a touch for dark aircraft.",
          entry: "Kit lenses are often not weather sealed, so a cover matters more. Shutter priority with Auto ISO keeps you sharp as the light drops.",
          keen: "Even sealed bodies and lenses are not waterproof, so cover them in heavy rain. Long lenses catch the wind, so a monopod or a firm stance with elbows tucked in helps."
        },
        settings: [["Mode", "Shutter priority (S or Tv) with Auto ISO"], ["Fast jets", "1/1000s if possible"], ["Propellers", "Around 1/320s, then slower"], ["Exposure compensation", "+0.3 to +1 against pale cloud"], ["Auto ISO maximum", "1200 as a guide"]],
        tryIt: "On the next grey day, photograph birds, aircraft leaving a local airport or cars passing at 1/1000s with Auto ISO and +0.7 compensation. Check the histogram after each burst and adjust until the subject shows detail and the sky is not flashing on the highlight warning.",
        checklist: ["Rain cover or dry bag packed", "Two clean microfibre cloths", "Auto ISO turned on", "Exposure compensation added for a grey sky", "Histogram checked after the first pass", "Kit unpacked to dry at home"] },

      { id: "p8l3", title: "Golden hour, evening shows and cloud that helps", minutes: 7,
        body: "<p>The light changes through the day, and the hour after sunrise and the hour before sunset are usually the most flattering of all. Photographers call this golden hour, because the low sun turns everything warm.</p>" +
          "<h4>Golden hour and evening shows</h4>" +
          "<p>Some shows run evening or twilight displays, and many day shows still have aircraft flying late in the afternoon. Low evening sun gives warm side light, often the best colour of the day when it is behind you. Static aircraft look especially good, with long shadows and glowing paintwork.</p>" +
          "<ul><li>The light fades quickly, so keep an eye on your shutter speed. Let Auto ISO climb before you drop below the speed the aircraft needs.</li>" +
          "<li>Jets still want 1/1000s or faster. Propellers can sit around 1/320s and slower, and the dimmer light makes slower speeds easier to reach.</li>" +
          "<li>Warm light can look odd if the camera tries to correct it. If you shoot JPEG, try the daylight white balance setting so the glow stays. If you shoot RAW, you can set this later.</li>" +
          "<li>As the sun sets, lights, flares and afterburner glow stand out more. Watch for them.</li></ul>" +
          "<p>Morning golden hour is just as good. Arriving early for the static park gets you the same warm light with far fewer people in the way.</p>" +
          "<h4>When cloud makes a better picture</h4>" +
          "<p>A plain blue sky is fine, but it can look empty. Some texture behind the aircraft adds drama and a sense of place.</p>" +
          "<ul><li>Dark storm cloud with the sun on the aircraft is one of the best combinations there is. The aircraft glows against a slate grey sky.</li>" +
          "<li>Broken white cloud gives a background with depth, so even a tight shot says something about the day.</li>" +
          "<li>Gaps in the cloud let shafts of light through. Watch where the aircraft will fly through them.</li>" +
          "<li>Vapour forms over wings in damp air, especially in hard turns. Humid, cloudy days are when it appears most.</li></ul>" +
          "<p>With dramatic cloud, expose for the aircraft but keep checking the bright gaps in the sky, as they can lose detail quickly. I would look for the picture the weather is actually offering, rather than waiting for the weather you hoped for.</p>",
        kit: {
          phone: "Phones love golden hour light. Tap on the aircraft and slide the brightness down slightly so the warm colours stay rich rather than washed out.",
          entry: "Watch the shutter speed as the light fades and let Auto ISO do the work. A little noise is fine, a blurred aircraft is not.",
          keen: "A newer body copes well with high ISO in evening light, so keep jet speeds up. Try a wider lens for the sky and cloud around the display, not just tight shots."
        },
        settings: [["Mode", "Shutter priority with Auto ISO"], ["Jets", "1/1000s or faster"], ["Propellers", "Around 1/320s, then slower"], ["White balance", "Auto, or Daylight to keep the warm glow"]],
        tryIt: "Go out in the last hour before sunset and photograph the same subject, such as a parked car or a building, every ten minutes. Compare the colour and shadows at home and note the time the light looked best.",
        checklist: ["I know when sunset is on show day", "Auto ISO on with a sensible maximum", "Shutter speed checked as the light fades", "Wide lens or phone ready for big skies", "Eyes open for vapour and dark cloud"] }
    ] },

  { id: "p9", num: 9, title: "Composition and telling the story of the day", level: "Core",
    summary: "A sharp aircraft is only half a picture. This module covers where to place it in the frame, how to keep the frame clean, and how to tell the story of the whole day, not just the flying.",
    outcomes: [
      "By the end you can use the rule of thirds and leave room for an aircraft to fly into.",
      "By the end you can spot and remove clutter, including crowd line fences.",
      "By the end you can plan and choose a short set of pictures that tells the story of a show."
    ],
    lessons: [
      { id: "p9l1", title: "Rule of thirds, room to fly and a tidy frame", minutes: 8,
        diagram: "thirds",
        body: "<p>Composition just means how you arrange things in the frame. A sharp aircraft is a good start, but where you put it decides whether the picture feels balanced or cramped.</p>" +
          "<h4>The rule of thirds</h4>" +
          "<p>Picture the frame split by two lines across and two lines down, like a noughts and crosses grid. Most cameras and phones can show this grid on the screen. Placing the aircraft on one of the lines, or near where two lines cross, usually looks more natural than putting it dead centre.</p>" +
          "<p>That said, autofocus often works best with the aircraft near the middle. I would keep it central while tracking, shoot a little wider than you need, and adjust the position with a gentle crop later. It is a guide, not a law. A head on shot or a symmetrical formation often looks best centred.</p>" +
          "<h4>Give it room to fly</h4>" +
          "<p>Leave more space in front of the aircraft than behind it, in the direction it is travelling. This is often called lead room. An aircraft pressed against the edge it is flying towards looks as if it is about to leave the picture. Also try not to zoom so tight that wingtips or the tail get clipped. A whole aircraft slightly smaller is better than a big one with a missing wing.</p>" +
          "<h4>Keep the frame tidy</h4>" +
          "<ul><li>Check the edges before you press the shutter. Lamp posts, flags, tent poles and the tops of heads creep in.</li>" +
          "<li>Keep the horizon level when it is in the shot. A tilted horizon is easy to fix later, but even easier to keep straight while you pan.</li>" +
          "<li>Watch what is behind static aircraft. Moving a step left or right can put a hangar wall behind the aircraft instead of a burger van.</li></ul>" +
          "<h4>Crowd line fences</h4>" +
          "<p>Most crowd lines have a fence or barrier. With a long lens you can often make it disappear.</p>" +
          "<ul><li>Put the front of the lens close to the fence, never through it, and shoot through a gap in the mesh.</li>" +
          "<li>A long focal length and a wide aperture blur the fence until it almost vanishes.</li>" +
          "<li>For taxiing aircraft, a small step back and a slightly higher angle can lift the fence out of the bottom of the frame.</li>" +
          "<li>Do not climb on barriers to get above them. Stewards will rightly stop you.</li></ul>",
        kit: {
          phone: "Turn on the grid in your camera settings. Phones keep a nearby fence sharp, so look for a gap in the mesh at eye level instead of trying to blur it.",
          entry: "A kit zoom at its longest end can soften a fence if you stand close to it. Shoot a little wide to leave room for cropping.",
          keen: "With a 100 to 400mm or 150 to 600mm type zoom, fences vanish easily. Keep the aircraft near the centre while tracking and place it on a third when you crop."
        },
        tryIt: "Turn on the grid and photograph 20 passing cars or birds, placing each on a third line with space in front. At home, pick your best five and check each has room ahead and nothing poking in at the edges.",
        checklist: ["Grid turned on", "Space left in the direction of travel", "No wingtips or tails clipped", "Edges checked for poles and heads", "Horizon level", "Lens close to the fence, never through it"] },

      { id: "p9l2", title: "Context shots: the day around the aircraft", minutes: 6,
        body: "<p>When most people look back at their airshow photos, they find a hundred tight shots of aircraft and nothing that shows what the day felt like. The shots that bring the memories back are often the wide ones.</p>" +
          "<h4>Why context matters</h4>" +
          "<p>A tight shot of a jet could have been taken anywhere. Show the crowd, the flags, the tents and the runway, and it becomes a picture of a particular day at a particular show. Context shots also give scale. A large transport aircraft only looks huge when there are people standing beneath it.</p>" +
          "<h4>Ideas to try</h4>" +
          "<ul><li><strong>The crowd watching:</strong> stand behind the crowd and photograph rows of people looking up, with the aircraft small in the sky above them.</li>" +
          "<li><strong>Reactions:</strong> hands over ears as a fast jet goes by, children on shoulders, people pointing. These moments last a second, so keep the camera ready.</li>" +
          "<li><strong>The showground:</strong> the queue at the gate, the static park from a distance, rows of chairs and windbreaks, the commentary position.</li>" +
          "<li><strong>People and aircraft together:</strong> visitors under a wing, a pilot walking out, ground crew waiting with chocks.</li>" +
          "<li><strong>Small details:</strong> a hand painted name on a nose, a patch on a flying suit, rain on a canopy.</li></ul>" +
          "<h4>How to frame them</h4>" +
          "<p>Go wider than you think. A phone or a kit lens at its wide end is perfect. Use the rule of thirds to place the main point of interest, and try lower or higher angles. Kneeling makes a crowd look bigger and the aircraft above more dramatic.</p>" +
          "<p>Shoot from behind or to the side when photographing people, so faces are not the main subject. If you want a close photo of someone, ask first. There is more on this in the safety and etiquette module.</p>" +
          "<h4>Timing</h4>" +
          "<p>Quiet moments between displays are ideal for context shots. So is the start of the day when the gates open, and the end when the crowd heads home with the light low behind them.</p>",
        kit: {
          phone: "This is where a phone shines. The wide lens fits the crowd, the sky and the aircraft into one frame.",
          entry: "The wide end of your kit zoom is ideal. Switch to aperture priority around f/8 so everything from the crowd to the aircraft is sharp.",
          keen: "Carry a small wide or standard lens as well as the long one, or use your phone. A long lens can pick out people watching, as long as you keep it respectful."
        },
        tryIt: "At your next show, take ten context shots before the first display: the gate, the crowd, the static park, someone watching and one small detail among them. At home, put them alongside your best flying shots and see how much more of the day they tell.",
        checklist: ["Wide lens or phone to hand", "At least one crowd shot", "At least one showground shot", "People for scale beside a big aircraft", "Asked before any close portrait"] },

      { id: "p9l3", title: "A sequence that tells the story", minutes: 7,
        body: "<p>One great photo is lovely. A short set of photos that runs from arrival to the last display tells the whole story, and it is far more interesting to share or print.</p>" +
          "<h4>Think like a picture editor</h4>" +
          "<p>Magazines rarely use a single shot. They mix wide, medium and close pictures so the eye has something new to look at. You can do the same with your day.</p>" +
          "<ul><li><strong>Wide:</strong> sets the scene. The showground, the crowd, the sky.</li>" +
          "<li><strong>Medium:</strong> the main action. An aircraft on a pass with a bit of sky or ground around it.</li>" +
          "<li><strong>Close:</strong> the detail. A pilot's helmet, a propeller spinner, nose art.</li></ul>" +
          "<h4>A simple story shape</h4>" +
          "<ol><li>Arriving: the gate, the queue, the first glimpse of aircraft.</li>" +
          "<li>Getting ready: crews checking aircraft, pilots walking out, engines starting.</li>" +
          "<li>The display: take off, passes and the best moments of the routine.</li>" +
          "<li>People: the crowd reacting, families, friends.</li>" +
          "<li>Going home: a landing, the crowd leaving, the evening light.</li></ol>" +
          "<h4>One display's story</h4>" +
          "<p>You can tell a smaller story inside a single display: start up, taxi, take off, a pass, a landing and the crew climbing out. A sequence like this needs planning. Read the programme, work out when your favourite aircraft flies, and be in position for the take off rather than rushing back from the food stalls. Remember that the programme can change on the day, so listen to the commentary.</p>" +
          "<h4>Choosing the set</h4>" +
          "<p>When you edit, pick eight to twelve pictures, no more. Every picture should add something new. If two shots show the same thing, keep the stronger one. Vary the size of the aircraft in the frame so the set does not feel repetitive, and keep colour and brightness consistent so the photos sit well together.</p>" +
          "<p>A good test is to show the set to someone who was not there. If they can tell you what kind of day it was, the sequence works.</p>",
        kit: {
          phone: "A phone album or a short slideshow is a natural way to tell the story. Many phones can build one for you, but I would choose the pictures yourself.",
          entry: "One kit zoom covers wide, medium and close if you move your feet. Note the times of key displays so you are in place for them.",
          keen: "If you have two bodies, keep the long lens on one and a wide or standard lens on the other, so you can switch between the display and the scene without changing lenses."
        },
        tryIt: "Before your next show, write a ten picture shot list that runs from the gate to going home. Tick the shots off on the day, then share the set of ten in order.",
        checklist: ["Shot list written before the show", "Wide, medium and close shots taken", "Take off and landing of one display", "At least two shots of people", "Final set cut to 8 to 12 pictures"] }
    ] },

  { id: "p10", num: 10, title: "Airshow photography on a phone", level: "Foundation",
    summary: "A phone can take airshow pictures you will treasure if you play to its strengths. This module shows you what it does well and badly, how to use zoom, burst and video, and how to get exposure and battery life right.",
    outcomes: [
      "By the end you can tell which zoom steps on your phone are real lenses and when to use them.",
      "By the end you can use burst, live or motion photos, video and slow motion at the right moments.",
      "By the end you can fix a dark aircraft against a bright sky and keep your phone going all day."
    ],
    lessons: [
      { id: "p10l1", title: "What a phone does well, and the truth about zoom", minutes: 6,
        body: "<p>You do not need a camera to come home with photos you love. Phones are very good at some parts of an airshow and genuinely weak at others. Knowing which is which saves a lot of frustration.</p>" +
          "<h4>What a phone does well</h4>" +
          "<ul><li><strong>Wide shots:</strong> the crowd, the showground, big skies and formations passing overhead.</li>" +
          "<li><strong>Static aircraft:</strong> you can get close, so the small lens is no handicap. Try low angles and details.</li>" +
          "<li><strong>Tricky light:</strong> phones blend several frames together automatically, which helps in backlight and dull weather.</li>" +
          "<li><strong>Video:</strong> phones film smoothly, and the sound of a display can be as memorable as the pictures.</li>" +
          "<li><strong>Sharing:</strong> your pictures are ready to send straight away.</li></ul>" +
          "<h4>What a phone does badly</h4>" +
          "<ul><li><strong>Distance:</strong> a jet on the display line can be several hundred metres away. To a phone it is a dot.</li>" +
          "<li><strong>Fast movement:</strong> some phones take a moment to fire after you tap, and the aircraft has moved on.</li>" +
          "<li><strong>Propeller blur:</strong> in bright light the phone picks a very fast shutter speed, so propellers can look frozen, as if the engine has stopped.</li></ul>" +
          "<h4>Zoom and its limits</h4>" +
          "<p>Most phones have more than one lens. You will see buttons such as 0.5x, 1x, 2x, 3x or 5x. The steps that match a real lens on your phone give <strong>optical zoom</strong>, which keeps full quality. Go beyond the longest real lens and the phone uses <strong>digital zoom</strong>, which simply enlarges part of the picture. It looks fine on the phone screen but falls apart when viewed larger.</p>" +
          "<p>I would find out which steps on your phone are real lenses. The maker's guide or a quick search for your model will tell you. Use the longest optical lens for flying shots, and treat anything beyond it as a bonus for sharing small, not for printing.</p>" +
          "<p>Clip on zoom lenses are available for phones, but they are hard to keep lined up while you follow a moving aircraft. I would rather work with the phone's own lenses and accept that a small aircraft in a big sky can still make a good picture.</p>" +
          "<h4>Play to its strengths</h4>" +
          "<p>Let the phone do the wide shots, the static park and the atmosphere, and save the frame filling shots for close flypasts and taxiing aircraft.</p>",
        kit: {
          phone: "Use the longest optical lens for flying, the main lens for crowds and the static park, and the ultra wide for big skies and formations overhead.",
          entry: "Even with a camera, a phone in your pocket is a handy second lens for wide shots and video.",
          keen: "A phone covers the wide end while the long lens stays on the camera, so you never need to change lenses in a dusty or wet field."
        },
        tryIt: "Find out which zoom steps on your phone are real lenses. Then photograph a distant sign at each step and compare them at full size at home. Note the step where the quality drops away.",
        checklist: ["I know my phone's optical zoom steps", "Longest optical lens used for flying shots", "Digital zoom kept for small sharing only", "Wide lens used for crowds and big skies", "Static aircraft photographed up close"] },

      { id: "p10l2", title: "Burst, live photos, video and slow motion", minutes: 7,
        diagram: "burst-timing",
        body: "<p>A fast jet crosses your view in a few seconds. Taking one photo at a time on a phone, you will often miss the moment. Burst mode and video change that.</p>" +
          "<h4>Burst mode</h4>" +
          "<p>Burst takes a rapid run of photos while you hold the button. On many phones you hold the shutter button, or slide it to one side, depending on the make and the camera app. Check how yours works before the show, as it can change between models and software updates.</p>" +
          "<ul><li>Start the burst just before the aircraft reaches the best position and stop shortly after.</li>" +
          "<li>Short bursts of two or three seconds are plenty. Holding it down for the whole display fills your storage and drains the battery.</li>" +
          "<li>Afterwards, open the burst and keep only the best one or two frames.</li></ul>" +
          "<h4>Live photos and motion photos</h4>" +
          "<p>Some phones record a second or so of movement around each photo. Apple calls this Live Photos, and many Android phones call it motion photos. It is handy at an airshow because you can often pick a better frame from the clip afterwards. The chosen frame is usually lower quality than a normal photo, so I would treat it as a back up rather than the main way to shoot.</p>" +
          "<h4>Video</h4>" +
          "<p>Video catches the sound, the speed and the whole manoeuvre. A few tips:</p>" +
          "<ul><li>Hold the phone sideways for most displays. It suits the shape of a pass along the crowd line.</li>" +
          "<li>Tuck your elbows in and turn from your hips to follow the aircraft smoothly.</li>" +
          "<li>Start filming before the aircraft arrives and keep going after it passes.</li>" +
          "<li>Wind noise can drown the engines. Some phones have a wind reduction setting worth turning on.</li></ul>" +
          "<h4>Slow motion</h4>" +
          "<p>Slow motion records many frames each second and plays them back slowly. It suits short moments: a take off, a low pass, smoke trails peeling apart. Clips get large quickly, so use it for highlights. Slow motion usually needs good light, so it works best on brighter days.</p>" +
          "<h4>Choosing between them</h4>" +
          "<p>I would not try to do everything on every pass. Decide before each display: photos for this one, video for the next. You will come home with better results from both.</p>",
        kit: {
          phone: "Practise burst and slow motion on passing cars before the show so your thumb knows exactly where to go.",
          entry: "Your camera's continuous shooting works the same way. Use short bursts of three to five frames and keep the phone for video.",
          keen: "Many photographers keep the camera for stills and use a phone on a small grip or gimbal for video, so they never have to switch modes mid display."
        },
        tryIt: "Stand by a road and capture ten passing cars: five with short bursts and five as short videos. At home, pick the sharpest burst frame and the smoothest clip, and decide which suits you better.",
        checklist: ["I know how to start a burst on my phone", "Bursts kept to two or three seconds", "Live or motion photos on as a back up", "Wind reduction on for video", "Slow motion saved for short highlights", "Plan made: photos or video for each display"] },

      { id: "p10l3", title: "Exposure with a bright sky, and keeping the battery going", minutes: 7,
        body: "<p>The most common problem with phone photos at airshows is a dark grey aircraft against a pale sky. The second is a flat battery by mid afternoon. Both are easy to fix.</p>" +
          "<h4>Why the aircraft comes out dark</h4>" +
          "<p>The phone tries to make the whole picture a medium brightness. When most of the frame is bright sky, it darkens everything to protect the sky, and the aircraft turns into a silhouette.</p>" +
          "<h4>Fixing it</h4>" +
          "<ul><li><strong>Tap the aircraft</strong> on the screen. This tells the phone what matters, and most phones set focus and brightness from that point.</li>" +
          "<li><strong>Slide the brightness.</strong> After tapping, most phones show a sun symbol or a slider. Drag it up for a dark aircraft against a bright sky, and down for a white aircraft in strong sun.</li>" +
          "<li><strong>Lock it</strong> if your phone allows. On many phones a long press on the screen locks focus and exposure, so they do not change as the aircraft moves across the sky.</li>" +
          "<li><strong>Leave HDR on.</strong> HDR, short for high dynamic range, blends several frames to keep detail in both bright and dark areas. Most phones do this automatically.</li></ul>" +
          "<p>If your phone has a Pro or manual mode, you can set the shutter speed yourself. Use the same starting points as a camera: 1/1000s for jets, around 1/320s for propellers and 1/125s for helicopters, going slower as you get the hang of it. Slow speeds need a steady pan, so expect some misses.</p>" +
          "<h4>Keeping the battery going</h4>" +
          "<p>Airshow days are long. You are checking the programme, maps, messages and weather as well as taking photos, and the screen is on full brightness in the sun.</p>" +
          "<ul><li>Start the day fully charged, and carry a power bank and the right cable.</li>" +
          "<li>Turn on low power or battery saver mode between displays.</li>" +
          "<li>Close apps you are not using.</li>" +
          "<li>Video and slow motion use the most power and storage, so save them for highlights.</li>" +
          "<li>Keep the phone out of direct sun when you are not using it. Heat drains batteries faster, and some phones dim the screen or close the camera when they get too hot.</li>" +
          "<li>Download the show map and programme before you leave, in case mobile signal is poor in a big crowd.</li></ul>",
        kit: {
          phone: "Everything in this lesson is aimed at you. Practise tap, slide and lock until you can do it without looking.",
          entry: "Your camera's exposure compensation does the same job as the phone's slider: +0.3 to +1 against a bright sky, and 0 to -0.7 for white aircraft in sun.",
          keen: "Camera batteries drain fast when a long lens is stabilising all day. Carry at least two spares and keep the phone on a power bank for everything else."
        },
        settings: [["Focus and brightness", "Tap the aircraft, then use the slider"], ["Dark aircraft, bright sky", "Slide brightness up a little"], ["White aircraft in sun", "Slide brightness down a little"], ["Pro mode, jets", "1/1000s"], ["Pro mode, propellers", "Around 1/320s, then slower"]],
        tryIt: "Photograph a bird or a plane against a bright sky three times: once as the phone sets it, once after tapping it, and once after tapping and sliding the brightness up. Compare the three and remember how far you had to slide.",
        checklist: ["Phone fully charged", "Power bank and cable packed", "Tap to focus on the aircraft", "Brightness slider used against a bright sky", "Battery saver on between displays", "Show map and programme downloaded"] }
    ] },

  { id: "p11", num: 11, title: "Lenses, reach and kit choices", level: "Core",
    summary: "Your lens decides how big an aircraft looks, and where you stand decides what it does in front of you. This module explains focal length, crop sensors and teleconverters in plain terms, what to upgrade first and how to pick your spot on the crowd line.",
    outcomes: [
      "By the end you can predict roughly how big an aircraft will look at a given focal length.",
      "By the end you can explain crop sensors and teleconverters and decide what to upgrade first.",
      "By the end you can choose a spot on the crowd line using display centre, wind and sun."
    ],
    lessons: [
      { id: "p11l1", title: "Focal length and how big an aircraft looks", minutes: 8,
        diagram: "focal-reach",
        body: "<p>Focal length is the number in millimetres on your lens, such as 55mm, 300mm or 600mm. The bigger the number, the narrower the view and the bigger the aircraft appears. For flying displays, it matters more than anything else in your bag.</p>" +
          "<h4>What the numbers mean in practice</h4>" +
          "<p>Double the focal length and the aircraft appears twice as long in the frame. So a jet at 600mm looks twice the length it does at 300mm, from the same spot. These rough guides are for a full frame camera at a typical UK display:</p>" +
          "<ul><li><strong>Around 50mm:</strong> roughly what your eyes see. Good for the crowd and big formations overhead. Flying aircraft are tiny.</li>" +
          "<li><strong>Around 100 to 200mm:</strong> large aircraft and close flypasts start to fill part of the frame. Ideal for taxiing aircraft and the static park.</li>" +
          "<li><strong>Around 300mm:</strong> a common first long lens. Large aircraft on passes look good. Smaller jets are still quite small and need cropping.</li>" +
          "<li><strong>Around 400 to 600mm:</strong> where many keen photographers end up for flying displays. Fighters and small aerobatic aircraft fill a good part of the frame on a pass.</li></ul>" +
          "<p>Distance matters as much as the lens. An aircraft twice as far away looks half the size. At seafront shows and big airfields the display line is often further out, which is why some people bring extra reach there.</p>" +
          "<h4>More is not always better</h4>" +
          "<p>A longer lens is heavier, harder to hold steady and harder to keep on a moving aircraft. If the aircraft keeps leaving the frame, too much focal length is often the problem. I begin at the wider end of the zoom, find the aircraft and only zoom in once tracking is secure. A sharp shot taken slightly wider is far more useful than a tight one where the focus missed.</p>" +
          "<h4>Focal length and shutter speed</h4>" +
          "<p>Longer lenses show every bit of shake. A useful rule is a shutter speed of at least double your focal length, so at least 1/800s at 400mm. For jets I use 1/1000 to 1/1250s as a benchmark anyway, and go faster above 600mm.</p>" +
          "<h4>Check your own photos</h4>" +
          "<p>Look back at your pictures. Are you cropping heavily because the aircraft is too small, or zooming out to fit it in? Your own photos will tell you more about the lens you need than anyone else's kit list.</p>",
        kit: {
          phone: "A phone's longest optical lens is usually a short telephoto in camera terms, so think of it as a lens for close flypasts, taxiing aircraft and the static park.",
          entry: "A zoom that reaches 200 or 300mm is a good start. Use the long end for flying and expect to crop smaller aircraft.",
          keen: "A 100 to 400mm or 150 to 600mm type zoom covers most displays. Zoom out to find the aircraft, then zoom in once you are tracking."
        },
        settings: [["Jets", "1/1000 to 1/1250s"], ["Long lens rule", "At least double your focal length"], ["Example at 400mm", "1/800s or faster"], ["Above 600mm", "Faster than 1/1250s"]],
        tryIt: "At your next show, photograph the same aircraft at three focal lengths during one display, such as 200mm, 300mm and your longest. At home, compare how much you had to crop and how many frames were sharp at each.",
        checklist: ["I know the focal length range of my lens", "Shutter speed at least double my focal length", "Start wide, zoom in once tracking", "Old photos checked for heavy cropping", "Extra reach planned for seafront shows"] },

      { id: "p11l2", title: "Crop sensors and teleconverters in plain terms", minutes: 7,
        body: "<p>Two things change how much reach you get without changing the lens itself: the size of the camera's sensor, and a small add on called a teleconverter. Both are often explained in a confusing way, so here is the plain version.</p>" +
          "<h4>Full frame and crop sensors</h4>" +
          "<p>The sensor is the part of the camera that records the picture. A full frame sensor is about the size of an old 35mm film frame. Many cameras, especially entry level and mid range ones, use a smaller sensor, often called APS-C or simply a crop sensor. Micro Four Thirds cameras use a smaller one again.</p>" +
          "<p>A smaller sensor only sees the middle of the picture the lens makes, so the result looks as if you zoomed in. This is described with a crop factor:</p>" +
          "<ul><li>Most APS-C cameras: about 1.5x (Canon's are about 1.6x).</li>" +
          "<li>Micro Four Thirds: 2x.</li></ul>" +
          "<p>So a 300mm lens on a 1.5x crop camera gives a view like a 450mm lens on full frame. That is why a used crop sensor body with a 70 to 300mm lens is plenty for a first season.</p>" +
          "<h4>What is the catch?</h4>" +
          "<p>The lens is not really longer. You are using a smaller part of the picture. Full frame sensors usually handle low light a little better, with less noise at high ISO, and give a wider view in the static park. Crop sensors give reach in a smaller, lighter and cheaper package. For flying displays on a budget, reach usually wins.</p>" +
          "<h4>Teleconverters</h4>" +
          "<p>A teleconverter fits between the camera and the lens and multiplies the focal length. The common ones are 1.4x and 2x.</p>" +
          "<ul><li>A 1.4x turns a 400mm lens into 560mm, but you lose one stop of light. An f/5.6 lens becomes f/8.</li>" +
          "<li>A 2x turns 400mm into 800mm, but you lose two stops. An f/5.6 lens becomes f/11.</li>" +
          "<li>Autofocus can slow down, and some cameras struggle to focus at all with a slower lens and a converter.</li>" +
          "<li>They only fit certain lenses. Always check the maker's compatibility list.</li></ul>" +
          "<p>Less light means a higher ISO for the same shutter speed. On a bright day a 1.4x works well on a good lens. On a dull day, I would often take it off and crop instead.</p>" +
          "<h4>Cropping as reach</h4>" +
          "<p>Cropping when you edit is the same idea as a crop sensor, done afterwards. More megapixels, the millions of dots that make up the picture, give you more room to crop, though a 20 megapixel camera is fine for most people.</p>",
        kit: {
          phone: "Phones have very small sensors, which is why they rely on clever processing. The idea of reach still applies: stick to the longest real lens.",
          entry: "If your camera has a crop sensor, your lens already reaches further than its number suggests. Multiply by about 1.5 to find the full frame equivalent.",
          keen: "A 1.4x on a good long zoom or prime can help at seafront shows on bright days. Test autofocus with it at home before relying on it at a show."
        },
        tryIt: "Look up your camera's sensor size and crop factor. Multiply your longest focal length by it and write the full frame equivalent on a sticky note in your camera bag.",
        checklist: ["I know if my camera is full frame or crop sensor", "I know my crop factor", "Full frame equivalent of my longest lens worked out", "Teleconverter compatibility checked before buying", "Teleconverter left off on dull days"] },

      { id: "p11l3", title: "What to upgrade first, and carrying it all day", minutes: 7,
        body: "<p>It is tempting to think a new camera will fix everything. In my experience, the right lens and good technique make a bigger difference than the newest body.</p>" +
          "<h4>Use what you have first</h4>" +
          "<p>Shoot a show or two with your current kit. Then look honestly at your misses, and upgrade the thing that held you back, not the thing an advert says you need.</p>" +
          "<h4>A sensible order</h4>" +
          "<ol><li><strong>Technique and settings.</strong> Free, and the biggest improvement of all: shutter priority, continuous autofocus, short bursts and smooth panning.</li>" +
          "<li><strong>Batteries and memory cards.</strong> At least two spare batteries per camera, and a fast, reliable card. Running out mid display is a common first season mistake.</li>" +
          "<li><strong>A longer lens.</strong> If your aircraft are always small, more reach helps most. A 70 to 300mm is a good first step, and a 100 to 400mm or 150 to 600mm type zoom is where many people settle.</li>" +
          "<li><strong>The camera body.</strong> Upgrade when the body itself is the limit: slow autofocus, a small buffer (the memory that holds photos before they are written to the card), or a burst slower than about five frames per second.</li></ol>" +
          "<p>Buying used is a good way to stretch a budget. A used body often leaves more money for the lens, and the lens usually makes the bigger difference.</p>" +
          "<h4>Carrying it all day</h4>" +
          "<p>A long lens feels light at nine in the morning and heavy at four in the afternoon. Plan for comfort:</p>" +
          "<ul><li>Use a comfortable strap, or a sling or harness that takes the weight on your body rather than your neck.</li>" +
          "<li>A backpack style camera bag spreads the load better than a shoulder bag on the long walk from the car park.</li>" +
          "<li>A monopod takes the lens weight on the crowd line while leaving you free to pan.</li>" +
          "<li>Take only what you will use. Many people shoot the whole day on one long zoom and a phone.</li>" +
          "<li>Think about weight when you upgrade. Mirrorless bodies and their lenses have become much lighter than the DSLR kit of a few years ago, and plenty of airshow photographers are switching to a lighter set-up so they can carry it all day.</li>" +
          "<li>Rest the camera between displays instead of holding it ready for hours.</li>" +
          "<li>A small folding stool, where the show allows it, saves your back between displays.</li></ul>" +
          "<p>A lighter kit you carry happily all day will take better pictures than a heavy one left in the car.</p>",
        kit: {
          phone: "Your first upgrade might not be a camera at all. A power bank, a wrist strap and learning your phone's zoom steps can make a real difference.",
          entry: "A longer telephoto zoom is usually the best first upgrade for flying displays. Keep the kit lens for the static park and the crowd.",
          keen: "Before buying another lens, look at support and carrying. A harness, a monopod and another battery often help more than extra reach."
        },
        tryIt: "Go through your last show's photos and sort the misses into piles: too small, blurred, out of focus and wrong exposure. The biggest pile tells you whether to upgrade a lens, a body or your technique.",
        checklist: ["Misses sorted by cause", "Two spare batteries", "Fast, reliable memory card", "Comfortable strap or harness", "Bag packed with only what I will use"] },

      { id: "p11l4", title: "Where to stand on the crowd line", minutes: 7,
        diagram: "crowd-line-spots",
        body: "<p>Where you stand changes your pictures as much as your lens does. Two people with the same kit can come home with very different shots because one was in the right place.</p>" +
          "<h4>Display centre</h4>" +
          "<p>Most displays are flown around a central point in front of the crowd, and the commentary position is often close to it. Many manoeuvres, such as loops, rolls and crossovers, are lined up on it. Standing near the centre gives you the most action, though it is also where the crowd is thickest.</p>" +
          "<h4>The ends of the crowd line</h4>" +
          "<p>Further along, you see aircraft turning back towards the crowd, which shows the top of the aircraft as it banks. Some regulars prefer these spots for that reason, and because there is often more room.</p>" +
          "<h4>Take off and landing</h4>" +
          "<p>Aircraft take off and land into the wind, so the wind direction on the day tells you which end of the runway they will use. Standing near the end where they lift off gives you gear coming up and afterburner glow on jets. At some shows taxiing aircraft pass close to the crowd line, which gives great shots even with a shorter lens.</p>" +
          "<h4>The sun</h4>" +
          "<p>Combine all of this with where the sun will be. A spot where the sun is behind you for the afternoon is often worth more than being dead centre.</p>" +
          "<h4>Practical tips</h4>" +
          "<ul><li>Arrive early. The front of the crowd line fills quickly at bigger shows.</li>" +
          "<li>Check the show map for crowd areas, viewing enclosures and where you are allowed to stand. These change from year to year.</li>" +
          "<li>Look at what will be behind the aircraft from your spot. Trees, a hangar or the sea can make a better background than a car park.</li>" +
          "<li>If you cannot get to the front, a spot slightly back with a clear view of the sky still works well for flying displays.</li>" +
          "<li>Do not hop up and down the line during a display. Pick a spot and learn it.</li></ul>",
        kit: {
          phone: "Get as close to the front as you can for flying, and near the taxiway if there is one, where a phone can fill the frame.",
          entry: "With a 200 to 300mm lens, spots near the take off end and the taxiway give you bigger aircraft than the main display line.",
          keen: "A long lens works well a little back from the front too. Think about the sun and the background first, then display centre."
        },
        tryIt: "Before your next show, mark on the show map where you think display centre, the runway and any taxiway are. Choose two spots, one for the morning and one for the afternoon sun, and see how the plan works on the day.",
        checklist: ["Show map checked for crowd areas", "Display centre found", "Wind direction checked for take offs", "Afternoon sun position noted", "Arrived early for my chosen spot"] }
    ] },

  { id: "p12", num: 12, title: "Editing and sharing your shots", level: "Core",
    summary: "Good editing turns a card full of near misses into a handful of pictures you are proud of. This module covers fast culling, simple fixes for straightening, exposure and colour, and sharing your work fairly.",
    outcomes: [
      "By the end you can cull hundreds of airshow photos down to your best in three quick passes.",
      "By the end you can straighten, crop and correct exposure and colour without overdoing it.",
      "By the end you can use noise reduction and sharpening sensibly and share and credit photos properly."
    ],
    lessons: [
      { id: "p12l1", title: "Culling hundreds of photos fast", minutes: 6,
        body: "<p>Culling just means sorting the keepers from the rest. After a show it is normal to have hundreds or even thousands of frames, many of them nearly identical. If you try to edit them all, you will never finish.</p>" +
          "<h4>Back up first</h4>" +
          "<p>Before you delete anything, copy the photos from the memory card to your computer and, ideally, to a second place such as an external drive. Only format the card once you know the copies are safe.</p>" +
          "<h4>Pass one: quick rejects</h4>" +
          "<p>Go through quickly at screen size. Reject anything clearly wrong: blurred, out of focus, the aircraft cut off, badly exposed or the back of someone's head. Do not linger. A second or two per frame is enough. Most editing programs let you flag a reject with one key.</p>" +
          "<h4>Pass two: the best of each burst</h4>" +
          "<p>Group shots of the same pass together. Compare them side by side and zoom in to 100 percent, which shows the real detail, on the cockpit. Keep the sharpest one or two and reject the rest. Look for:</p>" +
          "<ul><li>Sharp detail on the cockpit and nose.</li>" +
          "<li>Propeller blur that looks natural, not frozen.</li>" +
          "<li>The best angle. An aircraft banking towards you usually beats one flying straight away.</li>" +
          "<li>Nothing distracting at the edges.</li></ul>" +
          "<h4>Pass three: star your favourites</h4>" +
          "<p>From the keepers, give your very best a star rating or a favourite mark. These are the ones you edit first and share. Everything else stays in the folder, safe but out of the way.</p>" +
          "<h4>Tips that save hours</h4>" +
          "<ul><li>Cull on the evening of the show or the day after, while you still remember what was good.</li>" +
          "<li>Be ruthless. If you have to think hard about whether a shot is good, it is probably not one of your best.</li>" +
          "<li>Delete the rejects once you are happy. Thousands of unwanted files fill your storage.</li>" +
          "<li>Shorter bursts on the day mean fewer frames to sort later.</li></ul>" +
          "<p>A sensible target is ten to thirty finished pictures from a full show. Quality beats quantity every time.</p>",
        kit: {
          phone: "Use the favourites mark for keepers, then select and delete the rest of each burst in one go. Many phones suggest a best frame from a burst, but check it yourself.",
          entry: "Free editing software and the camera maker's own app both have rating and reject flags. Learn the keyboard shortcut for each.",
          keen: "With large RAW files from a fast body, software that shows previews quickly saves a lot of time. Rate in passes rather than editing as you go."
        },
        tryIt: "Take your last batch of event photos and cull them in three passes. Time yourself, and aim to finish with no more than thirty keepers.",
        checklist: ["Photos backed up in two places", "Pass one rejects done", "Best frame of each burst picked", "Favourites starred", "Rejects deleted"] },

      { id: "p12l2", title: "Straightening, cropping, exposure and colour", minutes: 8,
        diagram: "histogram",
        body: "<p>Good editing makes a photo look the way the day felt. It is not about changing what was there. A few simple steps fix most airshow photos.</p>" +
          "<h4>Straighten</h4>" +
          "<p>A tilted horizon is the first thing people notice. Use the straighten or rotate tool and line it up with the horizon, the runway or a hangar roof. With no horizon in the shot, leave the aircraft at the angle it was flying. Do not level the wings of a banking aircraft, or it loses the sense of movement.</p>" +
          "<h4>Crop</h4>" +
          "<ul><li>Crop to place the aircraft on a third line with space in front of it.</li>" +
          "<li>Remove distractions at the edges, such as a stray wingtip or the top of a fence.</li>" +
          "<li>Do not crop so far that the picture goes soft. Check it at full size.</li>" +
          "<li>Stick to a few shapes, such as 3:2 or 4:5, so a set looks consistent.</li></ul>" +
          "<h4>Exposure</h4>" +
          "<p>Use the histogram, the graph of brightness running from dark on the left to bright on the right. If it is bunched to the left, the picture is too dark. If it is pressed against the right hand edge, highlights are lost.</p>" +
          "<ul><li>Brighten the overall exposure a little if the aircraft is dark against the sky.</li>" +
          "<li>Pull back the highlights to bring detail into bright cloud and white paint.</li>" +
          "<li>Lift the shadows to show the underside of an aircraft.</li>" +
          "<li>Add a touch of contrast on hazy days, rather than pushing a dehaze slider hard.</li></ul>" +
          "<p>RAW files, the unprocessed files straight from the sensor, give much more room for this than JPEGs. That is why I suggest shooting RAW, or RAW plus JPEG, if your camera offers it.</p>" +
          "<h4>Colour</h4>" +
          "<ul><li>If the picture looks too blue or too orange, adjust the white balance until white paint or grey cloud looks neutral.</li>" +
          "<li>Keep warm golden hour light warm. Do not correct away the reason you took the picture.</li>" +
          "<li>Go easy on saturation. Blue skies and red paint get garish quickly. Vibrance is usually gentler.</li></ul>" +
          "<p>Edit one picture from a pass, then copy those settings to the others from the same pass. It saves time and keeps the set consistent.</p>",
        kit: {
          phone: "The phone's own editor has straighten, crop, exposure, highlights, shadows and warmth controls. That covers everything in this lesson.",
          entry: "If your camera can shoot RAW plus JPEG, edit the RAW file of a dark aircraft and compare it with the JPEG to see the extra room you get.",
          keen: "Build a simple starting preset for your camera and lens, then fine tune each picture. Use a mask to brighten just the aircraft if the sky is already right."
        },
        tryIt: "Pick five favourite photos from a show. Straighten, crop, fix the exposure and check the white balance on each, then put the before and after versions side by side.",
        checklist: ["Horizon straight", "Cropped with space in front", "Histogram checked", "Highlights and shadows adjusted", "White balance neutral, or warm where the light was", "Saturation kept natural"] },

      { id: "p12l3", title: "Noise, sharpening and sharing online", minutes: 7,
        body: "<p>The last stage is cleaning up the picture and getting it in front of people. Both are easy to overdo.</p>" +
          "<h4>Noise</h4>" +
          "<p>Noise is the grainy speckle you see in photos taken at high ISO, especially in dark areas and plain skies. A little is fine and looks natural. Most editing programs have a noise reduction slider.</p>" +
          "<ul><li>Zoom to 100 percent on a plain area of sky to judge it.</li>" +
          "<li>Add noise reduction slowly. Too much makes the aircraft look smooth and waxy, with fine detail smeared away.</li>" +
          "<li>Remember that a little noise in a sharp picture is better than a clean but blurred one. That is why I keep the shutter speed up and let ISO rise.</li></ul>" +
          "<h4>Sharpening</h4>" +
          "<p>Sharpening adds crispness to edges. It cannot rescue a blurred photo, but it helps a sharp one look its best.</p>" +
          "<ul><li>Add a small amount and check at 100 percent.</li>" +
          "<li>Stop when you see bright outlines, called halos, around the aircraft against the sky.</li>" +
          "<li>Reduce noise first and sharpen after, or you end up sharpening the noise.</li>" +
          "<li>Pictures resized small for the web often need a touch more sharpening than prints.</li></ul>" +
          "<h4>Sharing online</h4>" +
          "<ul><li>Export a copy at a sensible size for the web. Around 2000 pixels on the long edge is plenty for most sites.</li>" +
          "<li>Say what the aircraft is, and where and when you took it. People enjoy the story behind a picture.</li>" +
          "<li>Tag the show and the display team if they have accounts. Many share visitors' photos.</li>" +
          "<li>Add a short description for people who use screen readers, if the site allows it.</li></ul>" +
          "<h4>Crediting and copyright</h4>" +
          "<p>Your photos are your copyright, and so are everyone else's. Never repost someone else's photo without asking, and always credit them by name when they say yes. If a picture shows a friend or a stranger close up, think about whether they would be happy to see it online. A small name in the corner is fine if you want one, but a big watermark across the aircraft spoils the picture.</p>" +
          "<p>Photo groups and competitions often have their own rules about editing, so check before you enter. Many do not allow adding or removing objects.</p>",
        kit: {
          phone: "Phones apply noise reduction and sharpening automatically, so I would usually leave those sliders alone and spend the time on a clear caption.",
          entry: "Entry level bodies can look noisy at high ISO. Use moderate noise reduction and accept a little grain rather than a waxy finish.",
          keen: "Modern noise reduction for RAW files cleans high ISO shots very well, but check that fine detail such as rivets and panel lines survives."
        },
        tryIt: "Take one high ISO photo from a dull day and make three versions: no noise reduction, a moderate amount and a heavy amount. Compare them at 100 percent and pick the most natural. Then share it with a caption naming the aircraft, the show and the date.",
        checklist: ["Noise checked at 100 percent", "Noise reduction before sharpening", "No halos around the aircraft", "Web copy exported at a sensible size", "Aircraft, show and date in the caption", "Permission asked before sharing anyone else's photo"] }
    ] },

  { id: "p13", num: 13, title: "Safety, etiquette and the rules", level: "Foundation",
    summary: "Airshows are busy shared spaces with their own rules. This module covers crowd line manners, what kit is welcome, photographing people with care, why drones are never allowed, and looking after yourself in sun and rain.",
    outcomes: [
      "By the end you can share the crowd line considerately and get on well with the regulars.",
      "By the end you can check a show's rules on ladders, stools, tripods and drones and pack to match.",
      "By the end you can photograph people, children and crews respectfully and stay safe all day."
    ],
    lessons: [
      { id: "p13l1", title: "Crowd line manners and the regulars", minutes: 6,
        body: "<p>The crowd line is shared space. Families, enthusiasts and photographers all want a good view, and a little thought keeps the day pleasant for everyone.</p>" +
          "<h4>Crowd line manners</h4>" +
          "<ul><li>Arrive early if you want the front. Do not push in once people are settled.</li>" +
          "<li>Keep your space tidy, with bags and cases at your feet rather than spread across a metre of grass.</li>" +
          "<li>Do not hold a long lens or a phone above other people's heads for a whole display. A quick shot is fine, but a raised arm for ten minutes blocks the view behind you.</li>" +
          "<li>Do not stand up suddenly in front of people sitting behind you.</li>" +
          "<li>Keep walkways and emergency routes clear.</li>" +
          "<li>Stay behind barriers and follow stewards' instructions, even if it costs you a shot.</li>" +
          "<li>Take your rubbish home or use the bins.</li></ul>" +
          "<h4>Respecting the regulars</h4>" +
          "<p>At most shows you will find enthusiasts who come every year. Some arrive very early to get their favourite spot, and they may have stood there for years. Do not squeeze in front of them or set up so your lens blocks their view.</p>" +
          "<p>In my experience, regulars are usually friendly and generous with tips: where the aircraft turn, which end they take off from, what is flying later. Photographers who are patient and friendly tend to pick up the best advice from the people beside them. Say hello, share the space, and you may learn more in a day than from any guide.</p>" +
          "<h4>Families and children</h4>" +
          "<p>Remember that many people are there for a family day out. A child at the front does not need to understand why you want that exact spot. Make room where you can. You were new once too.</p>" +
          "<h4>Stewards and volunteers</h4>" +
          "<p>Many shows rely on stewards and volunteers. If they ask you to move, fold a stool or keep a gap clear, do so politely. They are keeping everyone safe, including you.</p>",
        kit: {
          phone: "Hold your phone at chest height rather than above your head, and lower it between passes so the people behind you can see.",
          entry: "Keep your bag closed and at your feet. A small bag is much easier to manage in a crowd than a large one.",
          keen: "Long lenses take up space and can knock people. Point the lens down when you turn round, and keep a monopod upright and close to you."
        },
        tryIt: "At your next show, introduce yourself to the people either side of you on the crowd line. Ask one of them for a tip about the show and try it during the day.",
        checklist: ["Arrived early rather than pushing in", "Bag and kit tidy at my feet", "Phone or lens not held above heads", "Walkways kept clear", "Said hello to my neighbours", "Rubbish taken home"] },

      { id: "p13l2", title: "Ladders, stools, tripods, monopods and drones", minutes: 7,
        body: "<p>Each show sets its own rules about what you can bring to the crowd line, and they can change from year to year. Please check the show's official guide before you go rather than relying on what you remember.</p>" +
          "<h4>Stepladders and tall stools</h4>" +
          "<p>Some photographers use a small stepladder or a tall stool to see over the crowd. Many shows ban or restrict them on the crowd line, because they block the view of the people behind and can be a trip hazard. Check the show's rules first. If a show does allow them:</p>" +
          "<ul><li>Use them at the back of the crowd, not at the front.</li>" +
          "<li>Keep it small and stable, on firm, level ground.</li>" +
          "<li>Do not leave one standing to reserve a spot.</li>" +
          "<li>Step down straight away if a steward asks.</li></ul>" +
          "<p>A small, low folding stool to sit on between displays is a different thing and is usually welcome. Please never block a walkway with it.</p>" +
          "<h4>Tripods and monopods</h4>" +
          "<p>A tripod takes up a lot of room, and its legs spread out where people walk. On a busy crowd line it is often unwelcome, and some shows do not allow them. Handheld suits most aviation photography anyway, because you need to turn freely to follow the aircraft.</p>" +
          "<p>A monopod is much kinder to the people around you. It is a single leg that takes the weight of a heavy lens, stands in a small space and still lets you pan. If you use a long lens all day, I would try a monopod before a tripod. Tripods are more useful in a quiet corner of the static park or at an evening shoot, where the rules allow.</p>" +
          "<h4>Drones: never</h4>" +
          "<p>Never fly a drone at or near an airshow. Airshows take place inside restricted airspace, and a drone there puts display pilots and the crowd at real risk. Flying one is against the law and the penalties are serious. That applies on the showground and in nearby fields, car parks and beaches at seafront shows. If you see one, tell a steward.</p>" +
          "<h4>Other things to check</h4>" +
          "<ul><li>Bag size limits and searches at the gate.</li>" +
          "<li>Chairs and windbreaks: some shows have areas where they are allowed and areas where they are not.</li>" +
          "<li>Any rules about camera kit in grandstands and paid enclosures.</li></ul>",
        kit: {
          phone: "Phone users rarely need any of this kit. A small grip or a lanyard is all you need, and it is welcome everywhere.",
          entry: "Most entry level kit is light enough to hold all day, so leave the tripod at home for the crowd line.",
          keen: "A monopod is the crowd friendly way to support a long lens. Check the show's rules before packing a tripod or a stepladder."
        },
        tryIt: "Find your next show's official rules page. Write down what it says about stepladders, stools, tripods, chairs, bags and drones, and pack to match.",
        checklist: ["Show rules read this year", "Stepladder only if allowed, and at the back", "Tripod left at home for a busy crowd line", "Monopod packed if I need support", "No drone anywhere near the show", "Stool kept out of walkways"] },

      { id: "p13l3", title: "Photographing people, children and crews", minutes: 6,
        body: "<p>People make airshow pictures come alive. They also have a right to feel comfortable, so a little care goes a long way.</p>" +
          "<h4>Crowds</h4>" +
          "<p>Photographing the crowd as a whole is fine and part of recording the day. Wide shots of people watching, queues and busy showgrounds are normal at a public event.</p>" +
          "<h4>Close portraits</h4>" +
          "<p>If one person is the main subject of the picture, ask first. A smile and a simple question, such as whether they mind you taking a photo of them with the aircraft, usually gets a yes. If they say no, thank them and move on. If you catch someone by chance and they ask you to delete it, do so.</p>" +
          "<h4>Children</h4>" +
          "<p>Take extra care with children.</p>" +
          "<ul><li>Never photograph someone else's child close up without asking the parent or carer first.</li>" +
          "<li>Do not share pictures online where a child who is not yours can be clearly identified, unless the parent has agreed.</li>" +
          "<li>Your own children are a lovely part of the story. Check who else is in the background before you share.</li></ul>" +
          "<h4>Crews on the static</h4>" +
          "<p>Pilots, engineers and ground crew on the static display are usually happy to chat, and many enjoy talking about their aircraft. Still, ask before you photograph them close up, and before you step under a wing or near an open panel.</p>" +
          "<ul><li>Never touch an aircraft unless you are invited to.</li>" +
          "<li>Do not step over barriers or ropes.</li>" +
          "<li>Some crews may ask you not to photograph certain equipment or areas. Respect that without argument.</li>" +
          "<li>If they are busy preparing for a display, let them work and come back later.</li></ul>" +
          "<h4>Pilots and display teams</h4>" +
          "<p>Some teams hold signing sessions or meet and greet events. These are a good chance for a friendly photo, but follow the team's own rules on queues and photography.</p>" +
          "<h4>Sharing respectfully</h4>" +
          "<p>Before posting, ask yourself whether the people in the picture would be happy to see it. Avoid unflattering shots of strangers, and never add mocking captions. A good airshow photo makes people want to go next year.</p>",
        kit: {
          phone: "A phone feels less intimidating than a big camera, so people tend to relax. Still ask before taking close photos.",
          entry: "With a kit lens at its wide end you need to be close for a portrait, which makes asking feel natural.",
          keen: "A long lens can pick out faces from a long way off. That makes asking even more important, as people may not realise they are being photographed."
        },
        tryIt: "At your next show, ask a crew member on the static if you can photograph them with their aircraft. Thank them, and if they would like it, offer to send them a copy.",
        checklist: ["Crowd shots kept wide", "Asked before close portraits", "Parent asked before photographing their child", "Did not touch aircraft or cross barriers", "Photos checked before sharing"] },

      { id: "p13l4", title: "Staying safe and comfortable in sun and rain", minutes: 6,
        body: "<p>A long day on an open airfield can wear you out, and a tired, thirsty photographer takes worse pictures. Looking after yourself is part of getting good shots.</p>" +
          "<h4>Never look at the sun through a lens</h4>" +
          "<p>This is the most important rule in this lesson. Looking at the sun through an optical viewfinder or a long lens can damage your eyes in an instant. When an aircraft flies close to the sun, stop tracking and look away. Pointing any camera or phone straight at the sun for long can also damage its sensor.</p>" +
          "<h4>Sun and heat</h4>" +
          "<ul><li>Drink water regularly, before you feel thirsty. Bring a refillable bottle and use any water points.</li>" +
          "<li>Wear sun cream, a hat and sunglasses, even on a hazy day. Airfields have very little shade. Put more sun cream on every few hours.</li>" +
          "<li>Wipe sun cream off your hands before touching the lens.</li>" +
          "<li>Take breaks in the shade between displays if you can.</li>" +
          "<li>Know the signs of heat exhaustion, such as headache, dizziness and feeling sick. Stop, find shade, drink water and go to a first aider if you feel unwell.</li></ul>" +
          "<h4>Rain and wind</h4>" +
          "<ul><li>Pack a waterproof jacket and something warm, even in summer. The wind on an open airfield can feel cold.</li>" +
          "<li>Wear comfortable, waterproof footwear. Grass car parks and showgrounds get muddy quickly.</li>" +
          "<li>In strong wind, keep a hand on tall kit such as a monopod, and secure loose covers and straps.</li>" +
          "<li>If there is thunder and lightning, put the long lens and monopod away and follow the show's instructions.</li></ul>" +
          "<h4>Noise</h4>" +
          "<p>Fast jets are very loud. Ear defenders or earplugs protect your hearing and make the day more comfortable, especially for children.</p>" +
          "<h4>Know where help is</h4>" +
          "<p>When you arrive, note where the first aid point, toilets and water are. Agree a meeting point with your group in case you get separated, as mobile signal can be poor in a big crowd.</p>",
        kit: {
          phone: "Heat can make a phone dim its screen or close the camera. Keep it in a pocket or bag out of the sun between displays.",
          entry: "Keep the camera in its bag between displays on hot days, and wipe sun cream off your fingers before you touch the lens.",
          keen: "Dark bodies and long lenses get very hot in direct sun. Keep them in the shade or under a light coloured cover between displays."
        },
        tryIt: "Make a personal show day list of water, sun cream, hat, waterproof, warm layer, ear protection and snacks. Pack it the night before your next show and tick it off as you leave.",
        checklist: ["Never looked at the sun through the lens", "Water bottle filled", "Sun cream, hat and sunglasses", "Waterproof and warm layer packed", "Ear protection for everyone", "First aid point and meeting place noted"] }
    ] }
]);

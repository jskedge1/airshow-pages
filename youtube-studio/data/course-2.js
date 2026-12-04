window.STUDIO_COURSE = (window.STUDIO_COURSE || []).concat([
  {
    id: "m9", num: 9, title: "Sound at an airshow", level: "Core",
    summary: "An airshow is one of the hardest places on earth to record a clear voice. This module shows you how to keep your words clean, capture the aircraft properly and stay clear of copyright claims.",
    outcomes: [
      "By the end you can explain why jet noise and wind wreck camera audio.",
      "By the end you can fit, place and set the level of a wireless mic for a piece to camera on a windy airfield.",
      "By the end you can record room tone and wild tracks that make the edit easier.",
      "By the end you can avoid, and deal with, copyright claims from PA music and commentary."
    ],
    lessons: [
      {
        id: "m9l1", title: "Why airshows wreck audio", minutes: 5,
        body: "<p>Most airshow videos fail on sound before they fail on pictures. People forgive a wobbly shot. They click away from a voice they cannot hear.</p>" +
          "<h4>Jet noise</h4>" +
          "<p>A fast jet on a full-power pass is one of the loudest things you will ever record. If the camera is on automatic levels, it hears the jet coming and turns the gain right down. When the jet has gone, it slowly turns back up, so your voice dips and then the hiss creeps back. If the level was set for your voice instead, the jet overloads the recording and you get harsh, crackly distortion. No edit can repair that.</p>" +
          "<h4>Wind</h4>" +
          "<p>Airfields are flat and open, and there is nearly always a breeze. Wind hitting a bare microphone makes a low rumble and loud pops. A breeze you barely feel on your face can ruin a piece to camera. Foam covers help a little. Furry covers, often called dead cats, help a lot.</p>" +
          "<h4>Everything else</h4>" +
          "<ul><li>The PA plays music and commentary across the whole site, and every microphone you own will pick it up.</li>" +
          "<li>Generators, food vans and the crowd add a constant hum and chatter.</li>" +
          "<li>Sound travels at roughly 340 metres a second. A jet a kilometre away is heard about three seconds after you see it, so on distant passes the roar and the picture do not line up.</li></ul>" +
          "<h4>What good looks like</h4>" +
          "<p>Your voice is clear and steady, close to the mic and well above the background. Aircraft noise is recorded on its own, at a sensible level, so you can bring it up in the gaps when you edit. Music from the PA is low or absent. The rest of this module shows you how to get there.</p>",
        yourKit: "The Pocket with its wireless mic is your main voice source, so it decides whether a video works. The built-in mics on the Z6, D850, D500 and iPhone will all record the jets and the PA, which makes them useful for syncing and atmosphere but poor for speech.",
        tryIt: "On a breezy day, record the same 30-second piece to camera on the Pocket twice: once with the Pocket's own mics and once with the wireless mic clipped on under its furry cover. Listen back on headphones and write one line on the difference. You are done when you can hear it clearly.",
        checklist: [
          "I know why automatic levels pump up and down",
          "I know a jet can overload a recording",
          "I always fit a furry cover outdoors",
          "I know distant aircraft sound arrives late",
          "I treat camera mics as atmosphere, not voice"
        ]
      },
      {
        id: "m9l2", title: "Mic choice, placement and levels", minutes: 7,
        diagram: "audio-chain",
        body: "<p>Think of your sound as a chain: your voice, the mic, its cover, the transmitter, the receiver, the camera and the card. A weak link anywhere spoils the lot. Here is how to make each link strong.</p>" +
          "<h4>The right mic for the job</h4>" +
          "<ul><li><strong>Your voice:</strong> a clip-on wireless mic, close to your mouth. Closeness is everything. Each time you halve the distance, your voice gets about 6 dB louder compared with the jets and the crowd.</li>" +
          "<li><strong>Atmosphere and aircraft:</strong> a camera's built-in mic or the iPhone. These are for background, not speech.</li></ul>" +
          "<h4>Placement</h4>" +
          "<ul><li>Clip the transmitter in the middle of your chest, about a hand's width below your chin.</li>" +
          "<li>Fit the furry cover before you leave the car, and keep it on all day.</li>" +
          "<li>Keep it clear of zips, bag straps and rustly waterproofs.</li>" +
          "<li>Stand with your back to the wind so your body shields the mic.</li></ul>" +
          "<h4>Levels in plain terms</h4>" +
          "<p>Digital audio has a ceiling at 0 on the meter. Anything that hits it gets cut off and sounds harsh. Set the level so your normal speaking voice peaks around minus 12. That leaves room for a laugh or a raised voice.</p>" +
          "<p>Set the level by hand if you can, then leave it alone. Automatic gain is what makes the background pump up and down.</p>" +
          "<h4>Limiters and safety tracks</h4>" +
          "<p>A limiter is a safety net that stops sudden peaks hitting the ceiling. Switch it on. Some wireless mics can also record a second safety track at a lower level, or keep a backup recording on the transmitter. If yours offers either, turn it on. When a jet goes over mid-sentence, that quieter copy can save the take.</p>" +
          "<h4>Pause, do not shout</h4>" +
          "<p>If a jet arrives while you are talking, stop. Wait for it to pass, then start the sentence again. Shouting over it never sounds good, and the pause gives you a clean edit point.</p>" +
          "<h4>Use your ears</h4>" +
          "<p>Check the sound with headphones at the start of every session. Meters tell you about level. Only your ears tell you about wind and rustle.</p>",
        yourKit: "Set the wireless mic level once on the Pocket, turn on any limiter or safety track it offers, and check it with earphones before your first piece to camera. Keep a spare furry cover in your bag, because they are easy to lose on a windy airfield. Let the Z6, D850 and D500 record their own audio as a scratch track for syncing later.",
        tryIt: "In your garden or a park, record a minute of yourself talking on the Pocket with the wireless mic. Halfway through, clap loudly once. Check that your voice peaks around minus 12 and the clap does not distort. You are done when you have a level you can write down and reuse at the show.",
        checklist: [
          "Furry cover on before leaving the car",
          "Transmitter centred, a hand below my chin",
          "Voice peaking around minus 12",
          "Limiter or safety track switched on",
          "Headphone check at the start of each session",
          "I pause for jets instead of shouting"
        ]
      },
      {
        id: "m9l3", title: "Room tone and wild tracks", minutes: 6,
        body: "<p>Two simple habits make the edit far easier: recording room tone wherever you speak, and recording aircraft sound on its own.</p>" +
          "<h4>Room tone</h4>" +
          "<p>Room tone is 30 seconds of the background sound at the spot where you just spoke, with you saying nothing. Outdoors it is the breeze, distant chatter and the hum of a generator. It sounds pointless, but it saves you in the edit. When you cut out a stumble or a long pause, the background suddenly drops out and the viewer hears a hole. A slice of room tone fills it so nobody notices.</p>" +
          "<ul><li>Record it straight after each piece to camera, from the same position.</li>" +
          "<li>Keep the mic on and stay still. Do not fiddle with your jacket.</li>" +
          "<li>Say 'room tone' at the start so you can find it later.</li></ul>" +
          "<h4>Wild tracks</h4>" +
          "<p>A wild track is sound recorded without caring about the picture. At an airshow these are gold. A clean, well-levelled engine start or flypast lets you build a big, clear soundtrack later instead of relying on whatever the camera caught while you were talking.</p>" +
          "<p>Useful wild tracks to collect:</p>" +
          "<ul><li>Piston engine start-ups and taxiing on the static or the flight line.</li>" +
          "<li>Fast jet passes, from the moment you first hear them until the sound fades.</li>" +
          "<li>Helicopter rotor noise, which carries a long way.</li>" +
          "<li>Crowd applause and general chatter at the crowd line.</li>" +
          "<li>Gentle ambience between displays, with no PA music playing.</li></ul>" +
          "<h4>How to record them</h4>" +
          "<ol><li>Speak a short label first: what it is and roughly how far away.</li>" +
          "<li>Set the level lower than for speech. Loud sources need lots of room under the ceiling.</li>" +
          "<li>Hold still for the whole recording and keep your own voice out of it.</li>" +
          "<li>Record during gaps in the commentary and music where you can.</li></ol>" +
          "<p>Over a season you will build a sound library. A clean pass recorded at one show can lift a quiet moment in a video from another, as long as you only use it with aircraft of the same type.</p>",
        yourKit: "The iPhone 16 Pro Max is a handy wild track recorder: film a clip pointed at the sound, or use a voice recording app, and keep it in your pocket ready. The D850 on its tripod is already recording atmosphere during displays, so check its level is set low enough not to distort on the loudest passes.",
        tryIt: "At your next show, collect five labelled wild tracks: one engine start, one fast pass, one helicopter, one crowd reaction and one quiet ambience. Add room tone after every piece to camera. You are done when all of it sits in a 'Wild sound' folder on the Mac mini, named by type.",
        checklist: [
          "30 seconds of room tone after each piece to camera",
          "Every wild track labelled out loud",
          "Wild track levels set lower than speech",
          "Recorded between commentary and music",
          "Saved to a named wild sound folder"
        ]
      },
      {
        id: "m9l4", title: "PA music and commentary copyright claims", minutes: 6,
        body: "<p>Display teams often fly to music played over the PA, and the commentator talks through most displays. Both can land your video with a copyright claim.</p>" +
          "<h4>How claims happen</h4>" +
          "<p>YouTube scans every upload and compares the audio with a huge library of music. It is very good at spotting a song, even quietly in the background under jet noise. A claim can mean adverts on your video pay the music owner instead of you, the video is blocked in some countries, or in some cases it is blocked everywhere. It does not matter that you caught the music by accident.</p>" +
          "<p>Commentary is someone's work too. The commentator and the show may not mind a few seconds in the background, but long stretches of their words used as your soundtrack is a different matter.</p>" +
          "<h4>Prevent it at the show</h4>" +
          "<ul><li>Record your voice close and clean on the wireless mic, so the PA is far below you.</li>" +
          "<li>Stand away from the PA speaker towers when you film pieces to camera.</li>" +
          "<li>Collect wild tracks of aircraft between music and commentary.</li>" +
          "<li>Note which displays fly to music, so you know which clips need care in the edit.</li></ul>" +
          "<h4>Prevent it in the edit</h4>" +
          "<ul><li>Turn camera audio right down, or off, wherever music is audible.</li>" +
          "<li>Replace it with wild tracks of the same aircraft type and licensed music.</li>" +
          "<li>If you want a commentator's words in your video, ask them or the show first, and credit them.</li></ul>" +
          "<h4>If a claim arrives</h4>" +
          "<p>Check the details in YouTube Studio. It shows which song and where. Studio usually lets you trim out the segment, mute the song or replace it, without uploading again. Only dispute a claim if you genuinely have the rights, such as a track you licensed. Upload as private first and wait for the checks to finish before you publish, so you can fix problems before anyone sees them.</p>",
        yourKit: "The Pocket's wireless mic is your best protection, because it records your voice far louder than the PA. The Z6, D850 and D500 audio will usually carry the music, so plan to mute or replace it in the edit on the Mac mini.",
        tryIt: "Take one past airshow video, upload it to your channel as private and wait for the copyright check to finish. Note any claims and where they sit. You are done when you have fixed each one with trim, mute or replace, or confirmed there are none.",
        checklist: [
          "Pieces to camera filmed away from PA speakers",
          "Displays flown to music noted at the show",
          "Camera audio muted under any music",
          "Permission asked before using commentary",
          "Every upload checked as private first"
        ]
      }
    ]
  },
  {
    id: "m10", num: 10, title: "Light and weather", level: "Core",
    summary: "You cannot choose the weather or where the crowd line faces, but you can plan around both. This module covers reading the sun, exposing aircraft against a bright sky, using grey days and golden hour, and keeping kit working in the rain.",
    outcomes: [
      "By the end you can predict where the sun will be over an airfield at any time of day.",
      "By the end you can expose an aircraft correctly against a bright sky while keeping a cinematic shutter.",
      "By the end you can get good footage on an overcast day and in golden hour.",
      "By the end you can protect your kit in the rain and keep filming."
    ],
    lessons: [
      {
        id: "m10l1", title: "Reading the sun on an airfield", minutes: 6,
        diagram: "sun-position",
        body: "<p>The single biggest factor in how your flying footage looks is where the sun sits compared with the crowd line. Work it out before you travel.</p>" +
          "<h4>The UK summer sun</h4>" +
          "<ul><li>In midsummer it rises in the north-east and sets in the north-west.</li>" +
          "<li>It is due south and highest at around 1pm in British Summer Time.</li>" +
          "<li>Across the afternoon it swings round to the west.</li></ul>" +
          "<h4>Which way does the crowd line face?</h4>" +
          "<p>Open a satellite map of the airfield and find the crowd line. The display flies in front of it, along the runway or the coast. Then ask which way you will be looking.</p>" +
          "<ul><li><strong>Facing north:</strong> the sun is behind you. Aircraft are well lit and colours look rich. Lucky you.</li>" +
          "<li><strong>Facing south:</strong> you are looking into the sun for most of the afternoon. Aircraft turn into dark shapes against a glaring sky. Plan for it.</li>" +
          "<li><strong>Facing east or west:</strong> one half of the day is easy and the other is hard. Morning or afternoon tells you which.</li></ul>" +
          "<p>A sun-path app shows the sun's direction for any date and time over a map. Check the show day, then sketch it into your run sheet.</p>" +
          "<h4>When you are shooting into the sun</h4>" +
          "<ul><li>Lean into it. Silhouettes against a bright sky can look striking, especially formations and smoke.</li>" +
          "<li>Look for moments when aircraft bank and show their top side to the crowd, catching the light.</li>" +
          "<li>Use a lens hood and keep the sun just out of frame to avoid flare washing out the picture.</li>" +
          "<li>Never point a long lens straight at the sun, for the sake of your eyes and your sensor.</li></ul>" +
          "<h4>The static display</h4>" +
          "<p>Parked aircraft are lit differently through the day. Walk round to the sunny side for clean shots. If one side is in shade in the morning, come back in the afternoon when the sun has moved.</p>",
        yourKit: "Put the sun direction on your iPad run sheet so you know which side of the static to film first. When the crowd line faces south, give the D850 locked-off wide a lower angle with more ground in frame, so the sky does not swamp the exposure.",
        tryIt: "Pick one show from the 2027 calendar. Using a satellite map and a sun-path app, work out which way the crowd line faces and where the sun will be at 11am, 2pm and 5pm. You are done when you have written one sentence on what that means for your flying footage.",
        checklist: [
          "Crowd line direction checked on a map",
          "Sun position noted for morning and afternoon",
          "Plan for shooting into the sun if needed",
          "Static order planned around the light",
          "Lens hoods packed for every lens"
        ]
      },
      {
        id: "m10l2", title: "Exposing for a bright sky", minutes: 7,
        diagram: "shutter-props",
        body: "<p>Your camera's meter sees a huge bright sky and a small aircraft. It averages the scene, darkens everything, and the aircraft comes out murky. You need to correct it.</p>" +
          "<h4>Expose for the aircraft</h4>" +
          "<ul><li>Against a white or bright grey sky, add exposure compensation of about plus 0.7 to plus 1.3.</li>" +
          "<li>Against a deep blue sky, you need less, often none.</li>" +
          "<li>Use zebras or the highlight warning. A little sky blowing out is fine. The aircraft blowing out is not.</li>" +
          "<li>Check the histogram on a test clip of a passing aircraft before the display starts.</li></ul>" +
          "<h4>Keep the shutter steady</h4>" +
          "<p>UK video runs at 25 or 50 frames per second. The cinematic default is a shutter of about double the frame rate: 1/50 at 25fps, or 1/100 at 50fps. This gives natural motion blur, so movement looks smooth rather than jittery.</p>" +
          "<p>On a sunny day, 1/50 lets in far too much light. Closing the aperture right down softens the image, so instead fit an ND filter. It is sunglasses for your lens, and it lets you keep the shutter where you want it.</p>" +
          "<h4>Propellers and rotors</h4>" +
          "<p>This matters most with propeller aircraft and helicopters. At a fast shutter, props freeze or look bent and strange, and the aircraft seems to glide with a stopped engine. A slower shutter gives a natural blur disc. If you must choose, keep the shutter slow for props and helicopters, and let it rise for jets.</p>" +
          "<h4>Lock everything you can</h4>" +
          "<ul><li>Set white balance by hand, for example daylight. On auto, the colour shifts as an aircraft crosses from blue sky to cloud.</li>" +
          "<li>Use manual exposure where possible. If you use auto ISO, fix the shutter and aperture and watch for noise when you pan towards the ground.</li>" +
          "<li>Shoot a test clip during an early display and play it back before the one you care about.</li></ul>",
        yourKit: "Put ND filters on the Z6 and the D500 for flying, set 1/50 at 25fps, and fix white balance on both so their footage matches. The D850 locked-off wide needs its exposure set for the scene as a whole, so check it again whenever cloud comes and goes. Set the iPhone's camera to lock exposure on the subject when you film the static.",
        tryIt: "At a show, film the same propeller aircraft twice: once at 1/50 with an ND filter and once at 1/1000 without. Watch both on the Mac mini side by side. You are done when you can see the difference in the props and have chosen your default settings.",
        checklist: [
          "Exposure compensation set for the sky",
          "Zebras or highlight warning on",
          "ND filter fitted to keep 1/50 at 25fps",
          "Slow shutter for props and helicopters",
          "White balance set by hand on every camera",
          "Test clip checked before the key display"
        ]
      },
      {
        id: "m10l3", title: "Overcast days and golden hour", minutes: 6,
        body: "<p>British summers bring plenty of grey days. Learn to use them, and catch the warm light at either end of the day when you can.</p>" +
          "<h4>Overcast days</h4>" +
          "<p>Cloud acts like a giant softbox. Shadows are gentle and faces look kind. That is great for the static display, interviews and pieces to camera. The problem is the sky: a flat white backdrop that makes flying footage look dull and pulls exposure the wrong way.</p>" +
          "<ul><li>Frame aircraft tighter so there is less white sky in shot.</li>" +
          "<li>On the static, shoot from a lower angle with hangars, trees or other aircraft behind the subject, not the sky.</li>" +
          "<li>Add exposure for the flying, as in the last lesson.</li>" +
          "<li>Look for smoke, lights and vapour, which show up well against grey cloud.</li>" +
          "<li>In the edit, add a little contrast and saturation. Grey footage takes it well.</li></ul>" +
          "<h4>Golden hour</h4>" +
          "<p>Golden hour is roughly the first hour after sunrise and the last hour before sunset. The light is low, warm and soft, and it rakes across aircraft and faces. At most airshows the flying happens in the middle of the day, so golden hour footage comes from the edges.</p>" +
          "<ul><li>Arriving early: the first light on the static and the car parks filling up.</li>" +
          "<li>Campsites in the evening: tents, barbecues and the airfield in warm light.</li>" +
          "<li>Evening or twilight displays at shows that run them. Check the show's website for this year's programme.</li>" +
          "<li>Leaving the show: long shadows and people walking out.</li></ul>" +
          "<h4>After sunset</h4>" +
          "<p>Just after sunset the sky goes deep blue and lights stand out. If a show runs a night display, protect the highlights. Let the background go dark rather than raising the exposure until it turns noisy.</p>",
        yourKit: "Grey days are a good time to use the RS4 Pro with the Z6 for smooth moves past parked aircraft, because the soft light flatters detail. For golden hour, the iPhone on the iSteady 7 is quick to get out for walk-throughs, and the D850 can run a timelapse of the light changing over the airfield.",
        tryIt: "Plan three golden hour shots for your next show: one on arrival, one at the campsite or car park, and one as you leave. You are done when all three are on your shot list with a time and a camera letter next to each.",
        checklist: [
          "Tighter framing on grey sky days",
          "Static shot against backgrounds, not sky",
          "Early arrival planned for first light",
          "Evening displays checked on the show's website",
          "Highlights protected after sunset"
        ]
      },
      {
        id: "m10l4", title: "Rain and protecting your kit", minutes: 6,
        body: "<p>Shows usually keep flying in light rain. Low cloud and poor visibility are what cancel displays. So expect to film wet days, and be ready.</p>" +
          "<h4>Weather sealed is not waterproof</h4>" +
          "<p>Many cameras and lenses have seals against dust and drizzle. That buys you time, not immunity. Water gets in round buttons, battery doors and lens mounts. Treat gimbals and anything with motors and open ports as not waterproof at all.</p>" +
          "<h4>What to pack</h4>" +
          "<ul><li>A proper rain cover for the long lens camera.</li>" +
          "<li>Clear plastic bags or shower caps for cameras on tripods.</li>" +
          "<li>Lens hoods on everything, to keep drops off the front glass.</li>" +
          "<li>Several microfibre cloths, kept dry in a zip bag.</li>" +
          "<li>A small umbrella, and a bin bag to sit your camera bag on.</li></ul>" +
          "<h4>While filming</h4>" +
          "<ul><li>Check the front of each lens before every shot. One drop ruins a clip.</li>" +
          "<li>Shoot slightly downwind so rain hits your back, not your lens.</li>" +
          "<li>Keep cameras covered between displays rather than out on the tripod.</li>" +
          "<li>Watch for rain hitting the furry mic cover. It sounds like crackling, so cover it or move under shelter.</li></ul>" +
          "<h4>Afterwards</h4>" +
          "<p>Cold, damp kit taken into a warm car or tent fogs up inside. Put it in a sealed bag before you go into the warm and let it come up to temperature slowly. At home, open the bag, take the batteries and cards out, and let everything dry overnight. A few silica gel sachets in the camera bag help.</p>" +
          "<h4>Rain is a story</h4>" +
          "<p>Wet days give you shots sunny days cannot: reflections in puddles, umbrellas along the crowd line, vapour off wings on humid passes, spray from wheels. Film them. The airshow rainy day plan guide on the website makes a natural link for a wet-day video.</p>",
        yourKit: "The iPhone 16 Pro Max copes with rain better than the iSteady 7 it sits on, so protect the gimbal first. The Z6, D850 and D500 are sealed bodies, but give the D850 on its tripod a cover, since it stays out longest. Keep the Pocket in a pocket between pieces to camera.",
        tryIt: "Build a rain kit in one zip bag: covers, cloths, shower caps, silica gel and a bin bag. You are done when it lives in your camera bag permanently and you have practised fitting the cover on the long lens camera in under a minute.",
        checklist: [
          "Rain cover for the long lens camera",
          "Shower caps or bags for tripod cameras",
          "Dry microfibre cloths in a zip bag",
          "Gimbals kept dry at all times",
          "Kit bagged before going into the warm",
          "Wet-day shots on the list"
        ]
      }
    ]
  },
  {
    id: "m11", num: 11, title: "Running a solo multicam shoot", level: "Advanced",
    summary: "You have more cameras than hands, so each one needs a clear job and a routine. This module turns your kit into a one-person crew, with syncing, logging and power habits that hold up across a long show day.",
    outcomes: [
      "By the end you can give every camera a job before a display starts.",
      "By the end you can sync several cameras with a clap or a flash.",
      "By the end you can log good moments and run a battery and card routine without missing the action.",
      "By the end you can use the Apple Watch and iPad as your crew."
    ],
    lessons: [
      {
        id: "m11l1", title: "Give each camera a job", minutes: 7,
        diagram: "rig-solo",
        body: "<p>A solo multicam shoot works on one rule: <strong>one camera in your hands, the rest doing a job they can do alone.</strong> Try to operate two cameras at once and you get two poor shots.</p>" +
          "<h4>Two kinds of camera</h4>" +
          "<ul><li><strong>Operated:</strong> the one you are holding and steering. It gets the hardest shot, usually tracking the flying.</li>" +
          "<li><strong>Set and forget:</strong> locked on a tripod, framed once, left recording. It covers a shot that does not need a person.</li></ul>" +
          "<h4>Jobs that work alone</h4>" +
          "<ul><li>A locked-off wide of the display area and the crowd line, so you always have something to cut to.</li>" +
          "<li>A tighter locked-off frame on crowd centre, where displays usually make their main passes and crossing moves.</li>" +
          "<li>A camera on you, for reactions and pieces to camera between displays.</li>" +
          "<li>A timelapse of the crowd, the car park or the sky.</li></ul>" +
          "<h4>Decide before the display</h4>" +
          "<p>Before each display, answer three questions. Which camera is in my hands? What is each locked camera framing? Which display is worth the effort? Not every display needs every camera. Save the full rig for the ones that matter to the video.</p>" +
          "<h4>Practical points</h4>" +
          "<ul><li>Start all the locked cameras recording before the display begins and leave them running.</li>" +
          "<li>Some cameras stop recording at just under 30 minutes. Restart them between displays.</li>" +
          "<li>Frame locked cameras a little wider than you think. Aircraft rarely go where you expect.</li>" +
          "<li>Keep the tripods together in your footprint so you are not running between them.</li>" +
          "<li>Check every locked camera after each display: still recording, still level, lens still clean.</li></ul>",
        yourKit: "A typical split: B, the Z6 with the long lens, in your hands tracking the flying. C, the D850, locked off wide. D, the D500, locked off tighter on crowd centre, using its crop for reach. A, the Pocket, on its mini tripod pointed at you for reactions, with the iPhone on the iSteady 7 ready for roaming B-roll between displays.",
        tryIt: "For your next show, write a camera plan for three displays: which camera you operate and what each locked camera frames. You are done when the plan fits on one screen of the iPad and you have followed it for at least one display.",
        checklist: [
          "One camera in my hands at a time",
          "Every locked camera has a written job",
          "Locked cameras rolling before the display",
          "Recordings restarted between displays",
          "Locked cameras checked after each display"
        ]
      },
      {
        id: "m11l2", title: "Syncing cameras with a clap or flash", minutes: 6,
        diagram: "sync-clap",
        body: "<p>When four cameras record the same moment, the edit needs to line them up exactly. A clear sync point at the start of each recording saves hours.</p>" +
          "<h4>Match the settings first</h4>" +
          "<ul><li>Every camera on the same frame rate: 25fps, or 50fps for slow motion you will conform later.</li>" +
          "<li>Set every camera's clock to the same time, using your iPhone as the master. It makes clips easy to find and roughly line up.</li></ul>" +
          "<h4>The clap</h4>" +
          "<p>Stand where every camera can see you and hear you. Hold your hands up in shot and clap once, sharp and loud. In the edit, the frame where your hands meet lines up with the spike in each audio track.</p>" +
          "<p>Most editing apps can line up clips automatically using the sound, as long as every camera recorded some audio. The clap gives them a clear, matching spike to find.</p>" +
          "<h4>The flash</h4>" +
          "<p>Sound is slow: about 3 milliseconds for every metre. A camera 50 metres away hears your clap several frames late. For cameras spread out, or when the PA drowns your clap, use light instead. A camera flash or a quick burst from a phone torch, seen by every camera, arrives at the same instant everywhere.</p>" +
          "<h4>Do not sync on the jets</h4>" +
          "<p>It is tempting to line cameras up on the roar of a fast pass. Do not. Cameras at different distances from the aircraft hear it at different times. Sync on your own clap or flash, then let the aircraft sound fall where it falls.</p>" +
          "<h4>When to sync</h4>" +
          "<ul><li>At the start of every recording you plan to cut together.</li>" +
          "<li>After every battery or card change.</li>" +
          "<li>If you forget, do an end clap before you stop recording. It works just as well.</li></ul>",
        yourKit: "The Z6, D850 and D500 all record scratch audio, so a clap gives every one a waveform to match, and the Pocket's wireless mic catches it cleanly. For the D850 or D500 if they are set further away, use a flash from the iPhone's torch in their view.",
        tryIt: "Set up all four cameras in your garden, start recording, clap once and flash the iPhone torch once. Sync the clips on the Mac mini. You are done when every camera lines up to the same frame on both the clap and the flash.",
        checklist: [
          "Same frame rate on every camera",
          "Camera clocks matched to the iPhone",
          "Clap visible and audible to every camera",
          "Flash used for distant cameras",
          "Re-synced after every battery or card change"
        ]
      },
      {
        id: "m11l3", title: "Logging moments, batteries and cards", minutes: 7,
        body: "<p>After a show you might have six hours of footage across five devices. Without notes, finding the best ten seconds takes longer than the edit. Without a power routine, the best ten seconds never get recorded.</p>" +
          "<h4>Log as you go</h4>" +
          "<ul><li><strong>Mark good takes on camera.</strong> At the end of a piece to camera you are happy with, give a thumbs-up to the lens and say 'that's the one'. You will spot it instantly in the edit.</li>" +
          "<li><strong>Note the time.</strong> When something special happens in the flying, check your watch and jot the time with a two-word note. Because the camera clocks match, you can jump straight there.</li>" +
          "<li><strong>Keep one running list</strong> on the iPad or phone. Time, camera letter, what happened.</li>" +
          "<li><strong>Write your top five</strong> before you leave the show, while it is fresh.</li></ul>" +
          "<h4>Battery routine</h4>" +
          "<ul><li>Charge everything the night before, including power banks and the Watch.</li>" +
          "<li>Number your batteries. Full ones live in one pocket, flat ones go in another. Never mix them.</li>" +
          "<li>Swap in the gaps between displays, never during one.</li>" +
          "<li>Locked cameras recording all day eat batteries. Swap them on a timer, not when they die.</li>" +
          "<li>Cold and wind drain batteries faster. Keep spares warm inside your jacket.</li></ul>" +
          "<h4>Card routine</h4>" +
          "<ul><li>Format every card in its own camera the night before, but only after the footage is safely copied.</li>" +
          "<li>Label cards by camera letter so footage never gets muddled.</li>" +
          "<li>Full cards go in a wallet, face down, so you never reuse one by mistake.</li>" +
          "<li>Never format a card at the show.</li></ul>" +
          "<h4>The evening copy</h4>" +
          "<p>That night, copy every card to the Mac mini and to a second drive. Two copies in two places before any card is formatted. It takes twenty minutes and saves a season.</p>",
        yourKit: "Five recording devices means five power plans: the Pocket and iPhone charge from a power bank, while the Z6, D850 and D500 need their own spare batteries. The D850 and D500 each have two card slots, so where you can, record to both for an instant backup. Give every card a sticker with its camera letter from the shot lists.",
        tryIt: "Make a battery and card kit: numbered batteries, lettered cards, a card wallet and a 'full and flat' pocket system. Then run a practice day at home, swapping on a timer. You are done when every device has been swapped and every card copied twice to the Mac mini and a second drive.",
        checklist: [
          "Thumbs-up to camera on good takes",
          "Running log with time and camera letter",
          "Top five moments written before leaving",
          "Numbered batteries, full and flat kept apart",
          "Cards lettered by camera, never formatted at the show",
          "Two copies made the same evening"
        ]
      },
      {
        id: "m11l4", title: "The Apple Watch and iPad as your crew", minutes: 6,
        body: "<p>You have no runner and no producer, but you do have two devices that can do some of their jobs.</p>" +
          "<h4>The Watch as an alert system</h4>" +
          "<p>At a loud show, you will not hear your phone. You will feel the Watch tap your wrist.</p>" +
          "<ul><li>Set alarms or timers a few minutes before each display you plan to film, taken from the day's programme.</li>" +
          "<li>Set a repeating timer for battery checks on the locked cameras.</li>" +
          "<li>Add a reminder to record room tone after each piece to camera.</li>" +
          "<li>Drop a compass waypoint where you parked. On a huge car park, the Watch can guide you back to the car at the end of a long day.</li></ul>" +
          "<h4>The Watch as a camera remote</h4>" +
          "<p>The Camera Remote app on the Watch shows the iPhone's view and starts and stops recording. That lets you put the iPhone somewhere useful, such as low on the ground or on a tripod pointing back at you, and control it from where you stand. It only works within Bluetooth range and only controls the iPhone's own camera, so test it before you rely on it.</p>" +
          "<h4>The iPad as a teleprompter</h4>" +
          "<ul><li>Load the script for each piece to camera the night before.</li>" +
          "<li>Use large text and a slow scroll. Read a line, look up, and say it to the lens.</li>" +
          "<li>In bright sun, turn the brightness up and stand in shade, or hold the iPad under your hat brim.</li>" +
          "<li>Keep pieces short. Three or four sentences, then stop and record.</li></ul>" +
          "<h4>The iPad as a run sheet</h4>" +
          "<p>Your run sheet is the whole day on one screen: display times, the camera plan for each, the must-have shots and the pieces to camera. Tick things off as you go. At lunchtime, look at what is left and decide what to drop. Something always has to go, and it is better to choose than to find out at home.</p>",
        yourKit: "Use the Apple Watch Ultra 3 for display alarms, battery timers and a car park waypoint, and as a remote for the iPhone 16 Pro Max when it is off the gimbal on a stand. Keep the iPad Pro for the teleprompter and run sheet, with the episode's shot list from this Studio open alongside.",
        tryIt: "Before your next show, set three display alarms and a battery timer on the Watch, load one piece to camera into a teleprompter on the iPad, and test the Watch's Camera Remote with the iPhone ten metres away. You are done when all three work without you touching the phone.",
        checklist: [
          "Display alarms set on the Watch",
          "Battery check timer running",
          "Waypoint dropped at the car",
          "Camera Remote tested before use",
          "Scripts loaded on the iPad the night before",
          "Run sheet reviewed at lunchtime"
        ]
      }
    ]
  },
  {
    id: "m12", num: 12, title: "Editing on the Mac", level: "Core",
    summary: "A good edit starts with tidy files and a clear story, and only then turns to polish. This module gives you an app-neutral routine for Final Cut Pro, DaVinci Resolve or Premiere, from importing cards to a balanced mix with licensed music.",
    outcomes: [
      "By the end you can organise a show's footage and use proxies for smooth editing.",
      "By the end you can build a story edit before adding any B-roll.",
      "By the end you can pace an edit with J and L cuts and mix your voice over jet noise.",
      "By the end you can apply a simple colour routine and use only licensed music."
    ],
    lessons: [
      {
        id: "m12l1", title: "Organising footage and proxies", minutes: 6,
        body: "<p>Ten minutes of organising saves hours of searching. Do it the same way every time.</p>" +
          "<h4>A folder system</h4>" +
          "<ul><li>One folder per show, named with the year and show, for example 2027 Duxford.</li>" +
          "<li>Inside it, one folder per camera letter: A Pocket, B Z6, C D850, D D500, P iPhone.</li>" +
          "<li>Copy whole cards into those folders. Never pick and choose clips from a card.</li>" +
          "<li>Add folders for Wild sound, Graphics and Music.</li></ul>" +
          "<h4>Inside your editing app</h4>" +
          "<p>Mirror the same shape. Then sort clips by what they are, not where they came from:</p>" +
          "<ul><li>Pieces to camera</li><li>Flying</li><li>Static</li><li>Crowd and atmosphere</li><li>Food, stalls and arrivals</li><li>Wild sound</li></ul>" +
          "<p>Mark your favourites as you go. Go through it once, quickly, marking anything good. Do not try to edit yet.</p>" +
          "<h4>Proxies</h4>" +
          "<p>Proxies are small, light copies of your footage made for editing. 4K files from several cameras can make playback stutter. With proxies on, editing is smooth, and the app swaps back to the full files when you export.</p>" +
          "<ul><li><strong>Final Cut Pro:</strong> organise with events and keywords. Tick to create proxy media on import, or select clips and transcode later. Switch the viewer to proxy when editing.</li>" +
          "<li><strong>DaVinci Resolve:</strong> organise with bins. Select clips in the media pool and generate proxy media. Turn proxy playback on in the Playback menu.</li>" +
          "<li><strong>Premiere:</strong> organise with bins. Turn on ingest settings to create proxies, then use the toggle proxies button in the viewer.</li></ul>" +
          "<h4>Sync early</h4>" +
          "<p>Before editing, sync any multicam clips using your claps and flashes. Every app can sync by audio waveform or by a marker you set on the clap frame. Do it now, while you still remember the plan.</p>",
        yourKit: "The Mac mini does the heavy lifting, but footage from the Z6, D850, D500, iPhone and Pocket together is a lot to play back at once, so proxies are worth making for any multicam display. Keep the original cards' folders on a separate drive from the Mac mini's internal one so you always have two copies.",
        tryIt: "Take footage from one past show and organise it: camera folders on disk, subject groups in your editing app, favourites marked and proxies made. You are done when you can find any type of shot in under ten seconds.",
        checklist: [
          "Show folder named with year and show",
          "One folder per camera letter",
          "Clips sorted by subject in the app",
          "Favourites marked on a first pass",
          "Proxies made for multicam footage",
          "Multicam clips synced before editing"
        ]
      },
      {
        id: "m12l2", title: "The story edit first", minutes: 7,
        diagram: "script-shape",
        body: "<p>The biggest editing mistake is starting with the prettiest shots. Start with the story instead. Pictures come second.</p>" +
          "<h4>Build a radio edit</h4>" +
          "<ol><li>Lay all your pieces to camera on the timeline in script order.</li>" +
          "<li>Cut out fluffs, false starts and repeats. Keep the best take of each line.</li>" +
          "<li>Close up the gaps so it flows.</li>" +
          "<li>Now close your eyes and listen. Does it make sense as a radio programme? Would someone understand it without any pictures?</li></ol>" +
          "<p>If something does not make sense, fix it now. Record a short voice over at home to bridge a gap. It is far easier to fix the story before you have laid B-roll over it.</p>" +
          "<h4>Check the shape</h4>" +
          "<ul><li><strong>Hook:</strong> the first 15 to 30 seconds give the reason to keep watching.</li>" +
          "<li><strong>Intro:</strong> a short line on what this video is and who it helps.</li>" +
          "<li><strong>Main parts:</strong> each one a single idea, in an order that builds.</li>" +
          "<li><strong>Payoff:</strong> the big moment, such as the display everyone came for.</li>" +
          "<li><strong>Call to action:</strong> the guide on the website and subscribing, short and natural.</li></ul>" +
          "<h4>Then the pictures</h4>" +
          "<p>Only now lay B-roll over your voice. Each shot should show what you are saying at that moment. When you talk about the queue at the gate, we see the queue. Leave the big flying moments for gaps where your voice stops and the aircraft take over.</p>" +
          "<h4>Be ruthless</h4>" +
          "<p>You will love shots that do not serve the story. Viewers do not need every pass of every display. One great pass beats five good ones. If a section drags when you watch it back, cut it, even if it took all morning to film.</p>" +
          "<p>Watch the whole edit once at normal speed, as a viewer, before you touch colour or sound.</p>",
        yourKit: "Your pieces to camera mostly come from A, the Pocket, so that track is the backbone of the radio edit. The flying from B and D and the wides from C go on top afterwards. Use the script you read from the iPad as your checklist of what the story should say.",
        tryIt: "Build a radio edit of your last video from pieces to camera only. Listen to it with the screen off. You are done when it makes sense without pictures and you have noted any gaps to fill with voice over.",
        checklist: [
          "Pieces to camera laid out in script order",
          "Fluffs and repeats removed",
          "Listened with eyes closed",
          "Gaps fixed with voice over",
          "B-roll matches what is being said",
          "One full watch-through before polishing"
        ]
      },
      {
        id: "m12l3", title: "Pacing, J and L cuts, and mixing voice over jets", minutes: 8,
        body: "<p>Pacing is how a video feels to watch. Sound has more to do with it than you might expect.</p>" +
          "<h4>Pacing</h4>" +
          "<ul><li>Cut shots of you talking when the point is made, not when the shot ends.</li>" +
          "<li>Hold the big flying moments longer. Let a pass finish before you cut.</li>" +
          "<li>Vary shot length. Quick cuts for busy moments, long holds for calm ones.</li>" +
          "<li>Watch for any part where your attention drifts. That is where to trim.</li></ul>" +
          "<h4>J and L cuts</h4>" +
          "<p>These split the sound from the picture at a cut. They make an edit feel smooth and professional.</p>" +
          "<ul><li><strong>J cut:</strong> the sound of the next shot starts before its picture. We hear the jet coming, then we see it. This builds anticipation.</li>" +
          "<li><strong>L cut:</strong> the sound of a shot carries on after the picture has changed. Your voice continues over a shot of the aircraft you are describing.</li></ul>" +
          "<p>In Final Cut Pro, expand the audio from the clip to drag it separately. In DaVinci Resolve and Premiere, turn off linked selection, or hold the modifier key, to move audio and video edges separately.</p>" +
          "<h4>Mixing your voice over jets</h4>" +
          "<p>Your voice always comes first. The aircraft are the music behind it.</p>" +
          "<ul><li>Put voice, aircraft sound, ambience and music on separate tracks.</li>" +
          "<li>Use a high-pass filter on your voice, around 80 to 100 Hz, to cut wind rumble.</li>" +
          "<li>Use speech cleanup gently. Too much makes you sound underwater.</li>" +
          "<li>Lower the aircraft sound while you talk. Bring it up in the gaps.</li>" +
          "<li>Give the big pass a moment with no voice at all. Let it be loud.</li></ul>" +
          "<p>Final Cut Pro has voice isolation and audio roles. Resolve's Fairlight page has voice isolation in the Studio version. Premiere has Enhance Speech and the Essential Sound panel.</p>" +
          "<h4>Loudness</h4>" +
          "<p>YouTube turns loud videos down to a standard level, so making yours louder gains nothing. Aim for an overall loudness of about minus 14 LUFS, with peaks below minus 1. Every app has a loudness meter. Check the whole mix on headphones and on a phone speaker before you export.</p>",
        yourKit: "The Pocket's wireless mic recording is your voice track. Use wild tracks from the iPhone and the D850's atmosphere for the aircraft and crowd tracks. Check the mix on the Mac mini's speakers, on headphones and on the iPhone, because most viewers will hear it on a phone.",
        tryIt: "Take a one-minute section of your last video. Add one J cut where we hear an aircraft before we see it, and one L cut where your voice runs over flying footage. Then mix it to about minus 14 LUFS. You are done when your voice is clear on a phone speaker while the jets still feel big.",
        checklist: [
          "Talking shots cut when the point is made",
          "At least one J cut and one L cut",
          "Voice, aircraft, ambience and music on separate tracks",
          "High-pass filter on the voice",
          "A big pass left with no voice over it",
          "Mix checked at about minus 14 LUFS"
        ]
      },
      {
        id: "m12l4", title: "A simple colour routine and licensed music", minutes: 7,
        body: "<p>Colour and music are where edits get stuck for hours. Keep both simple and repeatable.</p>" +
          "<h4>A four-step colour routine</h4>" +
          "<ol><li><strong>Correct each shot.</strong> Fix exposure so the subject is bright enough, then white balance so white things look white. Use the scopes, not just your eyes.</li>" +
          "<li><strong>Match the cameras.</strong> Your cameras each see colour slightly differently. Pick a hero shot, then match the others to it. A shot of the same aircraft or sky from two cameras makes this easy.</li>" +
          "<li><strong>Add one gentle look over everything.</strong> A touch of contrast and saturation. Apply it once, across the whole timeline, so every shot gets the same treatment.</li>" +
          "<li><strong>Check on a phone.</strong> Most people watch on phones. If it looks too heavy there, pull it back.</li></ol>" +
          "<p>In Final Cut Pro, use an adjustment clip for the look. In DaVinci Resolve, use an adjustment clip or a shared node. In Premiere, use an adjustment layer.</p>" +
          "<p>Go easy on skies. Pushing a pale sky to deep blue creates blotchy bands and noise. Real looks better than dramatic.</p>" +
          "<h4>Licensed music only</h4>" +
          "<p>Never use commercial music you have not licensed, not even ten seconds. YouTube will find it. Your choices are:</p>" +
          "<ul><li><strong>The YouTube Audio Library</strong>, free inside YouTube Studio. Check each track's terms, as some ask for a credit.</li>" +
          "<li><strong>A music subscription service</strong> that licenses tracks for YouTube. Many ask you to register your channel so claims are cleared automatically.</li></ul>" +
          "<p>Keep a note of every track you use and where its licence came from. If a claim ever appears, you have the proof.</p>" +
          "<h4>Using music well</h4>" +
          "<ul><li>Keep it low under your voice, a background, not a rival.</li>" +
          "<li>Cut to the beat for montages of arrivals or the static.</li>" +
          "<li>Drop it out completely for big flying moments. The aircraft are the soundtrack.</li></ul>",
        yourKit: "Your Z6, D850 and D500 share Nikon colour, so matching them is quick; the iPhone and Pocket will need more adjustment to sit alongside them. Grade on the Mac mini, then send a test export to the iPhone and the iPad to see how it looks on the screens your viewers use.",
        tryIt: "Grade one display sequence from three cameras using the four steps, and add one licensed track under an arrivals montage. You are done when the cameras match on a phone screen and you have saved the track's licence details in your show folder.",
        checklist: [
          "Exposure and white balance corrected per shot",
          "Cameras matched to a hero shot",
          "One gentle look over the whole timeline",
          "Checked on a phone screen",
          "Only licensed music used",
          "Licence details saved with the project"
        ]
      }
    ]
  },
  {
    id: "m13", num: 13, title: "Titles, thumbnails, chapters and search", level: "Core",
    summary: "A great video still needs to be found and clicked. This module covers titles that match what people search for, thumbnails that read on a phone, and descriptions, chapters and end screens that lead viewers to the website and your next video.",
    outcomes: [
      "By the end you can write a clear title built around a real search.",
      "By the end you can design a thumbnail that reads at phone size.",
      "By the end you can add chapters, a useful description with website links, and end screens."
    ],
    lessons: [
      {
        id: "m13l1", title: "Clear titles people search for", minutes: 6,
        body: "<p>Most people find airshow videos by searching. Your title should use their words, not clever ones.</p>" +
          "<h4>Find the words people use</h4>" +
          "<ul><li>Start typing in YouTube's search box and look at the suggestions. They show real searches.</li>" +
          "<li>People search for the show name and the year, such as an airshow name followed by 2027.</li>" +
          "<li>They search for problems: parking, what to bring, best place to watch, camping, getting home.</li>" +
          "<li>They search for aircraft and teams by name.</li></ul>" +
          "<p>Watch for changes people will search for. From 2027, RIAT moves from RAF Fairford to MOD Boscombe Down, so people will search for both names together. A title that uses both helps them find you.</p>" +
          "<h4>A simple title shape</h4>" +
          "<p><strong>What it is, where, and why it helps.</strong></p>" +
          "<ul><li>Put the most searched words first.</li>" +
          "<li>Keep the main idea within about 60 characters so it is not cut off on phones.</li>" +
          "<li>Make a clear promise the video keeps.</li></ul>" +
          "<h4>Clear beats clever</h4>" +
          "<ul><li>Weak: My Big Day Out!</li>" +
          "<li>Better: First airshow tips: what I wish I had known</li>" +
          "<li>Weak: Blue Sky Thinking at the Seaside</li>" +
          "<li>Better: Where to watch a seafront airshow, and where not to</li></ul>" +
          "<h4>Stay honest</h4>" +
          "<ul><li>Do not promise aircraft that are not in the video.</li>" +
          "<li>Do not claim a 2027 line-up before the show announces it.</li>" +
          "<li>Avoid all capitals and shouting words. They look like spam and put people off.</li></ul>" +
          "<h4>Match the website</h4>" +
          "<p>Use the same words as the matching guide on the website. If the page is about planning your first airshow, the video title should say first airshow too. Search engines and viewers both notice when they line up.</p>",
        yourKit: "Draft three title options for each video on the iPad while you edit, then check each one in YouTube search on the iPhone to see what suggestions appear. Choose the one that matches a real search and the guide page the video links to.",
        tryIt: "Write three titles for your next video. Test each in YouTube's search suggestions and pick one. You are done when your chosen title starts with a real search phrase and is under about 60 characters.",
        checklist: [
          "Checked YouTube search suggestions",
          "Most searched words first",
          "Main idea within about 60 characters",
          "Promise matches the video",
          "No unconfirmed line-up claims",
          "Same words as the matching website guide"
        ]
      },
      {
        id: "m13l2", title: "Thumbnails that read on a phone", minutes: 7,
        diagram: "thirds",
        body: "<p>Your thumbnail is usually seen at the size of a postage stamp on a phone. If it does not read at that size, it does not work.</p>" +
          "<h4>The basics</h4>" +
          "<ul><li>Size it at 1280 by 720 pixels, in 16 by 9.</li>" +
          "<li>One clear subject. One aircraft, one face, or one scene. Not a collage.</li>" +
          "<li>Two to four words of text at most, large and bold.</li>" +
          "<li>Strong contrast between subject and background.</li></ul>" +
          "<h4>Layout</h4>" +
          "<ul><li>Place the subject on a third, with the text on the opposite side.</li>" +
          "<li>Keep the bottom right corner clear. YouTube puts the video length there.</li>" +
          "<li>Let the aircraft point into the frame, not out of it.</li>" +
          "<li>If you appear, show a real expression. Faces draw the eye.</li></ul>" +
          "<h4>Text that earns its place</h4>" +
          "<p>The text should add to the title, not repeat it. If the title says what to pack, the thumbnail might say Don't forget these. Keep wording short and direct.</p>" +
          "<h4>Get the picture at the show</h4>" +
          "<p>A thumbnail cut from video often looks soft. Better to take a proper photo on purpose. Plan one thumbnail shot per video: you looking at something, pointing at an aircraft, or a clean, sharp aircraft against plain sky with room for text.</p>" +
          "<h4>Check at small size</h4>" +
          "<p>Shrink your design to the size of a fingernail on screen. Can you still tell what it is? Can you read the words? Look at it next to other airshow videos. Does yours stand out, or blend in?</p>" +
          "<h4>Keep a style</h4>" +
          "<p>Use the same font and one or two colours across the channel. Over time, viewers will recognise your videos in a busy feed.</p>" +
          "<h4>Stay truthful</h4>" +
          "<p>Only show aircraft and scenes that are in the video. A misleading thumbnail gets clicks and then loses viewers fast, which hurts the video more than it helps.</p>",
        yourKit: "Shoot thumbnail photos on purpose with the D850 for maximum detail, or the Z6 with the long lens for aircraft, and use the iPhone for quick shots of you. Design on the iPad or the Mac mini, then check the result at phone size on the iPhone before you upload.",
        tryIt: "Design two thumbnails for one video: one with you in it and one with an aircraft. View both at fingernail size on the iPhone, next to other airshow videos in search. You are done when you have chosen one that reads clearly and kept the other for testing later.",
        checklist: [
          "1280 by 720, one clear subject",
          "Two to four words of large text",
          "Bottom right corner kept clear",
          "Thumbnail photo planned and shot at the show",
          "Checked at phone size",
          "Only shows what is in the video"
        ]
      },
      {
        id: "m13l3", title: "Chapters, descriptions and end screens", minutes: 7,
        body: "<p>Once someone clicks, the description, chapters and end screen help them get what they came for, then lead them to the website and your next video.</p>" +
          "<h4>Descriptions</h4>" +
          "<ul><li>The first two lines show before the 'more' link. Use them to say what the video covers and give the most useful website link.</li>" +
          "<li>Link to the matching guide, for example https://www.ukairshowguide.co.uk/planning-your-first-airshow or https://www.ukairshowguide.co.uk/first-airshow-what-to-pack.</li>" +
          "<li>Add a few lines in plain words about what is covered, using the words people search for.</li>" +
          "<li>Credit licensed music as its licence asks.</li>" +
          "<li>Say clearly that show times and details change, and to check the show's own website.</li></ul>" +
          "<h4>Chapters</h4>" +
          "<p>Chapters split the video into named sections on the progress bar. They help people jump to the part they need, and they show up in search.</p>" +
          "<ul><li>Type timestamps in the description, each on its own line, followed by a short title.</li>" +
          "<li>The first must be 0:00.</li>" +
          "<li>You need at least three, in time order, each at least 10 seconds long.</li>" +
          "<li>Name them like search phrases: Parking, Best place to watch, Getting home.</li></ul>" +
          "<h4>End screens</h4>" +
          "<p>An end screen adds clickable boxes over the last 5 to 20 seconds of a video. The video must be at least 25 seconds long.</p>" +
          "<ul><li>Use one video box and one subscribe button. More choices means fewer clicks.</li>" +
          "<li>Pick the next video that fits, such as the next part of a series.</li>" +
          "<li>Plan the last 20 seconds in the edit: a simple background and your voice pointing to the next video, with nothing important under the boxes.</li></ul>" +
          "<h4>A pinned comment</h4>" +
          "<p>Pin a comment with the website guide link and a question for viewers, such as which show they are going to this year. It starts the conversation.</p>",
        yourKit: "Write chapters while you edit on the Mac mini: drop a marker at the start of each section and copy the times into the description. Build a short end screen background on the Mac mini or iPad once and reuse it on every video.",
        tryIt: "Write the full description for your next video: two strong opening lines with a guide link, at least three chapters from 0:00, a music credit and a pinned comment. Add an end screen with one video and a subscribe button. You are done when chapters show on the progress bar in a private preview.",
        checklist: [
          "Guide link in the first two lines",
          "Chapters starting at 0:00, at least three",
          "Each chapter at least 10 seconds",
          "Music credited as required",
          "End screen with one video and subscribe",
          "Pinned comment with link and question"
        ]
      }
    ]
  },
  {
    id: "m14", num: 14, title: "Shorts and vertical video", level: "Core",
    summary: "Shorts reach people who have never heard of your channel, but they only work if they are planned for a tall, sound-off phone screen. This module covers shooting vertical, safe areas, hooks, captions and cutting Shorts from long videos.",
    outcomes: [
      "By the end you can plan and shoot vertical footage at a show.",
      "By the end you can keep text and action inside the Shorts safe area.",
      "By the end you can write a first-second hook and add captions for sound-off viewing.",
      "By the end you can cut several Shorts from one long video."
    ],
    lessons: [
      {
        id: "m14l1", title: "Planning vertical from the start", minutes: 6,
        body: "<p>A Short cut as an afterthought usually looks like it. Plan which moments will be Shorts before the show, and shoot for them on purpose.</p>" +
          "<h4>Which moments suit vertical</h4>" +
          "<p>Aircraft are wide shapes, so the flying does not always fit a tall frame. Look for moments that are tall or close:</p>" +
          "<ul><li>Vertical climbs, loops and formations pulling up.</li>" +
          "<li>Close-ups on the static: propellers, tails, nose art, cockpits from outside.</li>" +
          "<li>You on camera with one quick tip.</li>" +
          "<li>Walk-throughs: the gate, the food stalls, the crowd line.</li>" +
          "<li>People reacting, filmed with permission.</li></ul>" +
          "<h4>Two ways to get vertical footage</h4>" +
          "<ul><li><strong>Shoot vertical.</strong> Turn the phone or gimbal to portrait. Best quality and framing, but the footage is hard to use in a long video.</li>" +
          "<li><strong>Shoot 4K horizontal and crop.</strong> A 9 by 16 slice of a 4K frame is about 1215 by 2160 pixels, more than enough for a 1080 by 1920 Short. You keep the footage for both versions.</li></ul>" +
          "<p>For cropping, keep your subject near the middle of the frame. If you track an aircraft on the left third, the crop loses it.</p>" +
          "<h4>Plan a Shorts list</h4>" +
          "<p>For each show, plan three to five Shorts, each built on one idea. Write them on the run sheet with the shots they need, just like the long video. For example: a 30-second tip, one great pass with a caption, a walk-through of the food area, and a piece to camera answering one question.</p>" +
          "<h4>Frame rates</h4>" +
          "<p>Keep to 25 or 50fps, like your long videos. Use the iPhone's slow motion for props and vapour, which look great in a short loop.</p>",
        yourKit: "The iPhone 16 Pro Max on the iSteady 7 in portrait mode is your main vertical camera, for walk-throughs, close-ups and slow motion. The Z6 and D850 shooting 4K horizontal give you footage to crop for vertical, as long as you keep subjects central.",
        tryIt: "Write a Shorts list for your next show: four Shorts, each with one idea, a hook line and the shots it needs with camera letters. You are done when the list is on the iPad run sheet next to the long video plan.",
        checklist: [
          "Shorts planned before the show",
          "One idea per Short",
          "Vertical shots on the iPhone in portrait",
          "Subjects kept central in 4K horizontal",
          "Slow motion clips for props and vapour"
        ]
      },
      {
        id: "m14l2", title: "Safe areas in a tall frame", minutes: 5,
        diagram: "vertical-safe",
        body: "<p>A Short plays full screen on a phone, but YouTube lays its own buttons and text over the top. Anything important underneath is hidden.</p>" +
          "<h4>What covers your video</h4>" +
          "<ul><li><strong>The bottom:</strong> your channel name, the title, the subscribe button and the music line. This takes up a large strip.</li>" +
          "<li><strong>The right side:</strong> the like, dislike, comment, share and remix buttons stacked up the edge.</li>" +
          "<li><strong>The top:</strong> a thin band for the search and menu icons.</li></ul>" +
          "<h4>The safe area</h4>" +
          "<p>Keep faces, text and key action in the central part of the frame. As a rule of thumb, stay clear of roughly the bottom fifth, a strip down the right edge, and a thin band at the top. The exact covers change between phones and app updates, so leave a margin.</p>" +
          "<h4>Framing tips</h4>" +
          "<ul><li>Put your eyes about a third of the way down the frame on a piece to camera.</li>" +
          "<li>Place captions in the middle or upper middle, above the bottom strip.</li>" +
          "<li>For climbs, leave space above the aircraft for it to move into.</li>" +
          "<li>Do not crop so tight that the aircraft leaves the safe area as it moves.</li></ul>" +
          "<h4>Make a guide</h4>" +
          "<p>Create a simple overlay in your editing app: a 1080 by 1920 frame with the unsafe areas shaded. Turn it on while you edit and off before you export. It takes five minutes to make and saves every Short after.</p>" +
          "<h4>Always test</h4>" +
          "<p>Upload as private and watch it on your phone in the Shorts player. Check that nothing important is hidden behind the buttons or the title.</p>",
        yourKit: "Make the safe area overlay once on the Mac mini and reuse it for every Short. Check private uploads on the iPhone 16 Pro Max, and on the iPad too, because the buttons sit differently on a bigger screen.",
        tryIt: "Make a safe area overlay at 1080 by 1920 in your editing app. Reframe one existing vertical clip with a caption inside the safe area. You are done when a private upload shows the caption and subject clear of every button on your phone.",
        checklist: [
          "Bottom fifth kept clear",
          "Right edge clear of key action",
          "Captions in the middle or upper middle",
          "Safe area overlay made and reused",
          "Private upload checked on a phone"
        ]
      },
      {
        id: "m14l3", title: "Hooks and captions for sound-off viewing", minutes: 6,
        body: "<p>A Short has about one second to stop a thumb scrolling past. Many people watch with the sound off. Plan for both.</p>" +
          "<h4>Hooks in the first second</h4>" +
          "<ul><li>Start in the middle of the action: an aircraft already filling the frame, or you already mid-sentence.</li>" +
          "<li>No logo, no greeting, no 'in this video'.</li>" +
          "<li>Put a short line of text on screen from frame one that makes a promise or asks a question.</li>" +
          "<li>Show the payoff first, then explain. The loud pass, then why it matters.</li></ul>" +
          "<p>Hook lines that work for airshow Shorts:</p>" +
          "<ul><li>The one thing I always pack for an airshow</li>" +
          "<li>Stand here, not there</li>" +
          "<li>Why the propellers look frozen in your videos</li>" +
          "<li>Wait for the sound</li></ul>" +
          "<h4>Captions for sound off</h4>" +
          "<p>If your Short has speech, it needs captions burned into the picture. Automatic captions struggle with jet noise and aircraft names, so write your own or correct them line by line.</p>" +
          "<ul><li>Two to five words on screen at a time.</li>" +
          "<li>Large, bold text with a dark outline or box behind it.</li>" +
          "<li>Inside the safe area, above the bottom strip.</li>" +
          "<li>Spell aircraft names correctly. Check the website's aircraft A to Z if unsure.</li></ul>" +
          "<h4>Make it loop</h4>" +
          "<p>Shorts replay automatically. If the last frame flows into the first, people often watch twice without noticing, which helps the Short. End on a line or shot that leads back to the start.</p>" +
          "<h4>Keep it short</h4>" +
          "<p>Aim for under 60 seconds. One idea, said once, then stop. If you find yourself adding a second tip, save it for another Short. A run of single-idea Shorts from one show does far more than one crowded one.</p>",
        yourKit: "Record hook lines on the Pocket with the wireless mic so they are clean enough to caption accurately. Write and check captions on the Mac mini, and preview the finished Short on the iPhone with the sound off.",
        tryIt: "Write three hook lines for Shorts from your next show and pick the strongest. Edit one Short with on-screen text from the first frame and hand-checked captions. You are done when someone can understand it fully on a phone with the sound off.",
        checklist: [
          "Action or text on screen from the first frame",
          "No intros or greetings",
          "Captions written or corrected by hand",
          "Aircraft names spelled correctly",
          "Ending loops back to the start",
          "Under 60 seconds"
        ]
      },
      {
        id: "m14l4", title: "Cutting Shorts from long videos", minutes: 6,
        body: "<p>Every long video you make holds several Shorts. Cutting them is quicker than shooting new ones, and each one points viewers back to the full video.</p>" +
          "<h4>What to look for</h4>" +
          "<ul><li><strong>One tip:</strong> a piece to camera that gives one useful piece of advice.</li>" +
          "<li><strong>One moment:</strong> the best pass, the loudest jet, a big reaction.</li>" +
          "<li><strong>One surprise:</strong> a fact or sight most people do not know.</li>" +
          "<li><strong>One question answered:</strong> where to park, what time to arrive, what to bring.</li></ul>" +
          "<h4>How to cut one</h4>" +
          "<ol><li>Duplicate the long project or make a new 1080 by 1920 timeline.</li>" +
          "<li>Copy across only the section you need.</li>" +
          "<li>Reframe each shot for vertical, keeping the subject in the safe area.</li>" +
          "<li>Rewrite the start so it hooks in the first second. The long video's opening rarely works.</li>" +
          "<li>Add captions and on-screen text.</li>" +
          "<li>Check the music. Use only licensed tracks.</li></ol>" +
          "<h4>Reframing tools</h4>" +
          "<p>Final Cut Pro can reframe a project to vertical with Smart Conform. DaVinci Resolve Studio has Smart Reframe. Premiere has Auto Reframe. They give you a starting point, but check every shot by hand. They often follow the wrong object, such as a cloud instead of the aircraft.</p>" +
          "<h4>Link them up</h4>" +
          "<p>When you upload a Short, you can add a link to a related video. Point each Short at the long video it came from, so viewers who like the clip can watch the whole story.</p>" +
          "<h4>Spread them out</h4>" +
          "<p>Do not post them all on the same day. Release one every few days after the long video, so each one gets its own chance.</p>",
        yourKit: "Cut Shorts on the Mac mini straight after the long edit, while the project is fresh. Footage shot in 4K horizontal on the Z6 and D850 crops well, and anything shot vertically on the iPhone can go straight in.",
        tryIt: "Take your latest long video and cut three Shorts from it: one tip, one moment and one question answered. You are done when all three are uploaded as private, linked to the long video, and scheduled a few days apart.",
        checklist: [
          "Three Shorts found in each long video",
          "New hook written for each Short",
          "Every shot checked after auto reframe",
          "Captions and licensed music only",
          "Each Short linked to the full video",
          "Releases spread a few days apart"
        ]
      }
    ]
  },
  {
    id: "m15", num: 15, title: "Safety, permissions and etiquette", level: "Foundation",
    summary: "Filming at an airshow means working in a crowd, on private land, under restricted airspace and around people who did not ask to be on camera. This module covers how to stay safe, stay welcome and get the permissions that open doors.",
    outcomes: [
      "By the end you can film on a busy crowd line without getting in anyone's way.",
      "By the end you can explain why drones are never used at airshows.",
      "By the end you can film the public and children responsibly and get clear consent for interviews.",
      "By the end you can approach show organisers for media access and treat crews on the static with respect."
    ],
    lessons: [
      {
        id: "m15l1", title: "Crowd safety, tripods and no drones", minutes: 6,
        body: "<p>You are one of thousands of people at a show. Your filming must never make anyone else's day worse or less safe.</p>" +
          "<h4>On the crowd line</h4>" +
          "<ul><li>Never climb or lean on the crowd line fence, and never stand on anything to get a higher view unless the show allows it.</li>" +
          "<li>Follow stewards' instructions straight away, even mid-shot.</li>" +
          "<li>Set up early, so you are not pushing in once people have settled.</li>" +
          "<li>Do not hold a gimbal or selfie stick up over other people's heads.</li></ul>" +
          "<h4>Tripods on a busy crowd line</h4>" +
          "<ul><li>Check the show's rules first. Some restrict tripods, stepladders or poles in certain areas.</li>" +
          "<li>Set up at the back of your space or the end of a row, not in front of people who were there first.</li>" +
          "<li>Keep the legs tucked in. Spread legs are a trip hazard, especially for children.</li>" +
          "<li>Hang your bag from the centre hook so the wind cannot tip it.</li>" +
          "<li>Keep the camera at a height that does not block the view behind you.</li></ul>" +
          "<h4>Walking and filming</h4>" +
          "<p>Watching a screen while walking through a crowd is how people get hurt. Stop, look around, then film. If you need to walk and film, keep it short and look up often.</p>" +
          "<h4>No drones, ever</h4>" +
          "<p>Airshows sit inside restricted airspace set up for the display. Flying a drone there is against the law, puts display aircraft and crews at risk, and can stop the whole show. There is no such thing as a quick drone shot at an airshow. For a high view, use raised ground or a grandstand where the show allows it, or a wide timelapse from the crowd line.</p>" +
          "<h4>If something goes wrong</h4>" +
          "<p>If there is an incident, stop filming people who are hurt and follow the stewards. Do not post footage of an accident online. If investigators ask for footage, they will say how to send it.</p>",
        yourKit: "Your tripods for the D850 and the Pocket are the main space-takers, so keep them together in a tight footprint at the back of your spot. Use the iPhone on the iSteady 7 at chest height in a crowd, not raised over heads.",
        tryIt: "Before your next show, read its rules on tripods, stepladders and filming on its website, and the airshow security guide on ukairshowguide.co.uk. Then set up your full rig in a space the size of a picnic blanket at home. You are done when everything fits and nothing sticks out to trip over.",
        checklist: [
          "Show rules on tripods and poles checked",
          "Tripod legs tucked, bag on the hook",
          "Set up behind, not in front of, others",
          "Stop and look before walking with a camera",
          "No drones, ever",
          "No posting of accident footage"
        ]
      },
      {
        id: "m15l2", title: "Filming the public and children", minutes: 6,
        body: "<p>People go to airshows to enjoy themselves, not to appear in your video. A little care keeps everyone comfortable and keeps your channel trusted.</p>" +
          "<h4>Wide shots are fine</h4>" +
          "<p>Wide shots of the crowd line, the queues and the stalls are a normal part of airshow filming. Nobody is singled out and nobody expects privacy in a crowd of thousands.</p>" +
          "<h4>Close-ups need a yes</h4>" +
          "<ul><li>If one person or one group fills the frame, ask first.</li>" +
          "<li>If you filmed someone and they ask you to stop or delete it, do so politely.</li>" +
          "<li>Avoid filming anyone who looks upset, unwell or embarrassed.</li>" +
          "<li>Remember the showground is private land. The show's terms may cover filming, so read them.</li></ul>" +
          "<h4>Extra care with children</h4>" +
          "<ul><li>Never film a child close up without a clear yes from their parent or carer.</li>" +
          "<li>Never film a child who is on their own.</li>" +
          "<li>Avoid anything that shows a child's name, school or where they live, such as a name on a bag or a uniform.</li>" +
          "<li>If in doubt, leave it out, or blur the face in the edit.</li></ul>" +
          "<h4>In the edit</h4>" +
          "<p>Look through your footage with fresh eyes. Is anyone identifiable in a way they might not like? A person in the background pulling a face, a couple having a private moment, a child in close-up you forgot to ask about. Cut it or blur it.</p>" +
          "<h4>Car parks and campsites</h4>" +
          "<p>Number plates and tents with people in them are other people's private things. Keep them out of frame or blur them.</p>",
        yourKit: "The iPhone on the iSteady 7 and the Pocket are small and easy to forget about, which makes it easy for people not to notice them, so be the one who asks. Every editing app on the Mac mini can blur a face or a number plate with a tracked mask.",
        tryIt: "Watch your last airshow video and list every person who appears close enough to recognise. For each one, decide whether you had a yes, and blur or cut anyone you did not. You are done when every recognisable person in the video was asked or is now hidden.",
        checklist: [
          "Wide crowd shots only, unless I have asked",
          "Close-ups only with a clear yes",
          "No child close up without a parent's yes",
          "Deleted footage when someone asked",
          "Faces and number plates blurred in the edit where needed"
        ]
      },
      {
        id: "m15l3", title: "Interviews and consent", minutes: 6,
        body: "<p>Short chats with visitors, volunteers and traders bring a video to life. They only work if the person is genuinely happy to take part.</p>" +
          "<h4>Before you press record</h4>" +
          "<ol><li>Say who you are and that you make airshow videos for The Big Guide to UK Airshows on YouTube.</li>" +
          "<li>Say what you will ask and roughly how long it will take.</li>" +
          "<li>Make it easy to say no. Many people will, and that is fine.</li></ol>" +
          "<h4>The yes on camera</h4>" +
          "<p>Once recording, ask clearly: 'Are you happy to be in a YouTube video?' Wait for a clear yes on camera. Keep that clip with the interview. It is your record that they agreed.</p>" +
          "<ul><li>Use first names only, unless they want their full name used.</li>" +
          "<li>For anything longer, or a sponsored video, use a simple written release form as well.</li>" +
          "<li>For children, the parent or carer must say yes on camera, and should be present for the whole interview.</li></ul>" +
          "<h4>Staff, volunteers and crews</h4>" +
          "<p>People working at the show may need permission from their organisation before they appear. Military personnel usually need their unit's media team to agree. Traders may want to check with their boss. Ask, and accept the answer.</p>" +
          "<h4>During the interview</h4>" +
          "<ul><li>Clip the wireless mic on them, or hold it close. Good sound matters more than the picture.</li>" +
          "<li>Pause if a jet comes over. Then ask the question again.</li>" +
          "<li>Keep it short and friendly. Three questions is plenty.</li></ul>" +
          "<h4>Afterwards</h4>" +
          "<p>Thank them and tell them when the video might go up. If they change their mind later, take them out. Using someone's words against their wishes is never worth it.</p>",
        yourKit: "Clip the Pocket's wireless mic transmitter on your guest and keep the Pocket on its mini tripod for a steady two-shot, or handheld for a quick walk-and-talk. Keep a simple release form on the iPad for longer interviews, so people can sign with a finger.",
        tryIt: "Write your interview opener, consent question and three questions, and save them on the iPad. Practise on a friend with the Pocket and wireless mic. You are done when the clip shows a clear yes on camera and your guest's voice is clean.",
        checklist: [
          "Explained who I am and what it is for",
          "Clear yes recorded on camera",
          "Parent's yes for any child",
          "Organisation's permission for staff and crews",
          "Wireless mic on the guest",
          "Removed anyone who changed their mind"
        ]
      },
      {
        id: "m15l4", title: "Press passes, organisers and crews on the static", minutes: 7,
        body: "<p>Being known as a polite, helpful creator opens doors over time. It starts with how you ask and how you behave on the ground.</p>" +
          "<h4>Media and press passes</h4>" +
          "<ul><li>Many shows have a media or press page on their website. Look there first.</li>" +
          "<li>Apply early. Media places are limited and often close weeks or months before the show.</li>" +
          "<li>Be honest about your channel size and what you will make. A clear plan matters more than big numbers.</li>" +
          "<li>Link to your best video and the website, so they can see your work.</li>" +
          "<li>Expect a no, especially at first. Buy a ticket anyway, make good videos, and ask again next year.</li>" +
          "<li>If you get a pass, read its rules carefully and follow them exactly. Breaking them can lose you the pass for good.</li></ul>" +
          "<h4>Asking organisers for anything else</h4>" +
          "<p>If you want to film somewhere unusual, interview someone official or film before gates open, email the show's press or marketing contact well ahead. Keep it short: who you are, what you want, why it helps the show. Then thank them, and send a link when the video is live.</p>" +
          "<h4>Respecting crews on the static</h4>" +
          "<p>The aircraft on the static are looked after by crews who are often at work, or giving up their weekend.</p>" +
          "<ul><li>Never touch an aircraft, climb on steps or go under a rope without being invited.</li>" +
          "<li>Ask before filming inside a cockpit or a working area, even if it is open.</li>" +
          "<li>If a crew member asks you not to film something, stop straight away. There is usually a good reason.</li>" +
          "<li>Do not film crews while they are eating or on a break.</li>" +
          "<li>Wait for a quiet moment to ask questions. Many crews love to talk about their aircraft when they are not busy.</li>" +
          "<li>Thank them, and mention them kindly in the video.</li></ul>",
        yourKit: "Keep a short media pitch and links to your best video and the website ready on the iPad and iPhone, so you can send it the moment applications open. On the static, the Z6 on the RS4 Pro looks professional, so be extra careful to ask first and give way to crews and visitors.",
        tryIt: "Pick two shows you plan to film in 2027. Find their media or press pages and note when applications open. Draft a short, honest request email for each. You are done when both drafts are saved and the opening dates are in your calendar with an Apple Watch reminder.",
        checklist: [
          "Show media pages found and dates noted",
          "Honest pitch with links ready",
          "Pass rules read and followed",
          "Never touch aircraft or cross ropes",
          "Ask before filming cockpits or working areas",
          "Thank crews and organisers"
        ]
      }
    ]
  }
]);

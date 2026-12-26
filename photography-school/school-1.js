/* Airshow Photography School: modules 1 to 7 (Foundation and Core) */
window.PHOTO_SCHOOL = (window.PHOTO_SCHOOL || []).concat([

  /* ---------------- Module 1 ---------------- */
  { id: "p1", num: 1, title: "Start here: your camera and an airshow day", level: "Foundation",
    summary: "This module shows what the camera you already own can do at an airshow, from a phone to a long zoom. It also walks through how a show day runs for a photographer and the five settings worth learning first.",
    outcomes: [
      "By the end you can say what your camera is good at on a show day and where it will struggle.",
      "By the end you can plan your day around the static park, the flying display and arrivals.",
      "By the end you can find the five settings that matter on your own camera without hunting through menus."
    ],
    lessons: [
      { id: "p1l1", title: "What any camera can do at a show", minutes: 7,
        diagram: "focal-reach",
        body: "<p>I see every kind of camera on the crowd line, from phones held up over the fence to lenses as long as an arm. Every one of them can come home with good photos. The trick is knowing what yours does well, and pointing it at those things first.</p>" +
          "<h4>Reach is the big difference</h4>" +
          "<p>Displaying aircraft are often hundreds of metres away. Focal length, measured in millimetres, tells you how much a lens magnifies. A phone's main camera is wide, so a jet on a flypast becomes a small dot. A kit zoom of around 18 to 55mm is similar. A 70 to 300mm zoom starts to fill the frame on closer passes, and a 100 to 400 or 150 to 600 type zoom lets you frame most of the display.</p>" +
          "<p>Sensor size changes this too. Many entry cameras use a crop sensor, called APS-C, which makes a lens frame around 1.5 times tighter than the same lens on a full frame body. So a 300mm lens on a crop body frames like 450mm. That is a real help when you are starting out.</p>" +
          "<h4>What each type of camera is good at</h4>" +
          "<ul><li><strong>Phone:</strong> the static park, crowd scenes, the flight line, big formations, smoke and short video. Avoid pinching in to heavy digital zoom on distant aircraft, as it only enlarges the dot.</li>" +
          "<li><strong>Compact or bridge camera:</strong> a bridge camera's long zoom reaches further than many people expect. Its smaller sensor gets noisy, or grainy, in dull light, so bright days suit it best.</li>" +
          "<li><strong>Entry DSLR or mirrorless with a kit lens:</strong> excellent on the static, and fine for take-offs, landings and taxiing aircraft that pass close to you.</li>" +
          "<li><strong>Long zoom on a faster body:</strong> the whole flying display, close crops of the cockpit and fast continuous shooting. It can be heavy, so think about carrying it all day. That matters less than it used to: modern mirrorless bodies and lenses are much lighter than the old DSLR set-ups, and many people are moving to a lighter kit for exactly that reason.</li></ul>" +
          "<h4>Use what you have first</h4>" +
          "<p>I would shoot a show or two with your current camera before you buy anything. You will quickly find out what held you back, and that is the thing worth upgrading. For most people it is the lens, not the camera body.</p>",
        kit: {
          phone: "Play to its strengths: the static park, crowds, smoke trails and wide formation shots. Keep to the main camera or the phone's built-in telephoto lens rather than heavy digital zoom.",
          entry: "A kit lens is ideal on the static and for anything taxiing close by. For the flying, a 70 to 300mm type zoom is the most useful first upgrade. It is also a good set-up if you are on a budget, or simply want better memories of the day than a phone can give.",
          keen: "Your long lens covers the display, so the risk is going too tight. Carry a wider lens or a phone as well, because the best scenes on the ground rarely need 600mm."
        },
        tryIt: "Take your camera to a road, park or airport viewing area and photograph something moving at three focal lengths: widest, middle and longest. At home, decide which gave a usable picture, and write down the longest focal length you would trust at a show. Knowing how far your lens really reaches means you only shoot when an aircraft is close enough to fill the frame, instead of holding the shutter button down on every pass. That saves your memory card and your battery, and leaves you far fewer photos to sort through.",
        checklist: [
          "I know the focal length range of my lens or phone cameras",
          "I know whether my camera has a crop or full frame sensor",
          "I have listed what my camera does well at a show",
          "I have listed one thing it struggles with",
          "I will shoot a show before buying anything new"
        ] },

      { id: "p1l2", title: "How a show day runs for a photographer", minutes: 7,
        diagram: "crowd-line-spots",
        body: "<p>An airshow day has a rhythm, and photographers who know it get more from the day. Every show is different, so I would always check the show's own website and programme, but most follow a similar pattern.</p>" +
          "<h4>Morning: the static park</h4>" +
          "<p>When the gates open, the flying has usually not started. This is the time for the static display, the aircraft parked on the ground for you to walk around. The crowds are thinner, the light is often softer and you can take your time. I head there first.</p>" +
          "<h4>Before the flying: find your spot</h4>" +
          "<p>Before the display starts, I pick a place on the crowd line, the fence or barrier that separates the public from the display area. Look at where the sun is. If it is behind you, the aircraft will be lit on the side facing you. If you are facing into it, undersides go dark and the sky glares. The sun moves through the day, so a spot that is perfect at lunchtime may face into the light by late afternoon.</p>" +
          "<p>The RAF Air Show at Cosford is a good example. There you are photographing into the sun for most of the day. By late afternoon the sun has moved round to your left, and the light works well for shots facing east.</p>" +
          "<h4>Afternoon: the flying display</h4>" +
          "<p>The flying programme often runs for several hours, with a mix of fast jets, propeller aircraft, helicopters and display teams. Each type needs slightly different settings, which later modules cover. Short gaps between displays are your chance to check photos, swap cards and change batteries.</p>" +
          "<h4>Preparation is key</h4>" +
          "<p>Those gaps are short, so a quick change depends on how you pack. People spend a lot on the camera and lens, then very little on cases and the small accessories that keep the day running.</p>" +
          "<ul><li><strong>Memory cards:</strong> keep them in a card holder, not loose in a pocket.</li>" +
          "<li><strong>Spare batteries:</strong> keep them charged in a battery bag or case.</li>" +
          "<li><strong>Keep them handy:</strong> put cards and batteries at the top of your bag, or somewhere you can reach straight away. You never know when you will need them, and I have been caught out a few times myself.</li>" +
          "<li><strong>Everything within reach:</strong> keep all your accessories in one easy-to-reach place, so a change takes seconds rather than minutes.</li></ul>" +
          "<h4>Arrivals and departures days</h4>" +
          "<p>Some larger shows have days before or after the main event when display and static aircraft fly in or out. These can be quieter, and they give you take-offs and landings you will not see during the display. Access, tickets and timings vary a lot, so check with each show rather than assuming.</p>" +
          "<p>An arrivals day is also a great chance to try out your gear the day before the airshow and make sure your settings are dialled in. When you find settings that work for you, write them down so you remember them for the next day.</p>" +
          "<h4>A few rules worth knowing</h4>" +
          "<ul><li>Drones are never allowed. Airshows sit inside restricted airspace.</li>" +
          "<li>Many shows ban or restrict stepladders and tall stools on the crowd line. Check the show's rules before you pack one.</li>" +
          "<li>Tripods are often unwelcome on a busy crowd line. A monopod takes up far less room and is kinder to your neighbours.</li></ul>",
        kit: {
          phone: "Charge it fully and bring a power bank, because a long day of photos and video drains it fast. The static park in the morning is where a phone shines.",
          entry: "Spend the morning on the static with your kit lens, then swap to your longest lens before the flying starts.",
          keen: "Arrivals days can reward a long lens with take-offs and landings you would not otherwise see. Bring a second body or a wider lens for the static so you are not changing lenses in a dusty field."
        },
        tryIt: "Pick a show you plan to attend and read its website or programme. Write a simple plan for the day: when you will visit the static, where you will stand for the flying and where the sun will be when the display starts.",
        checklist: [
          "I have checked the show's rules on stepladders, tripods and bags",
          "I know roughly when the flying starts",
          "I plan to visit the static park first",
          "I know which way the crowd line faces",
          "I have checked whether there is an arrivals day"
        ] },

      { id: "p1l3", title: "The five settings that matter", minutes: 8,
        body: "<p>Modern cameras have hundreds of settings. For an airshow, five do almost all the work. Learn where these live on your camera and you are ready for your first show.</p>" +
          "<ol><li><strong>Shooting mode.</strong> This decides what you control and what the camera controls. I start in shutter priority, usually marked S, or Tv on Canon. You choose the shutter speed and the camera works out the rest. It is normally on the main mode dial.</li>" +
          "<li><strong>Shutter speed.</strong> How long the shutter stays open, in fractions of a second. 1/1000 is fast and freezes a jet. 1/320 is slower and lets a propeller blur. In shutter priority you change it with the main control dial.</li>" +
          "<li><strong>Auto ISO.</strong> ISO is how sensitive the camera is to light. Auto ISO lets the camera raise or lower it as the light changes, so your shutter speed stays where you set it. I set a maximum of 1250, which keeps files clean. Look in the shooting menu, often under ISO settings.</li>" +
          "<li><strong>Focus mode.</strong> Continuous autofocus keeps adjusting focus as the aircraft moves. It is called AF-C on many cameras and AI Servo on Canon. You may find it on a button, a switch or the quick menu.</li>" +
          "<li><strong>Drive mode.</strong> This decides how many photos the camera takes while you hold the shutter button. Set continuous high, sometimes called burst, and take short bursts of 3 to 5 frames. Look for a button marked with stacked rectangles, or a drive dial. If you are in the market for a new camera, look for one that shoots at least 5 frames per second. That gives you a better chance of getting the shot on take-off, as a display team crosses in front of you, or in those tight turns. If yours is slower, that's fine: there's no right or wrong, it just helps.</li></ol>" +
          "<h4>Two more worth a look</h4>" +
          "<p>Exposure compensation brightens or darkens the picture. It is usually a button or dial marked with plus and minus. Image quality set to RAW, or RAW plus JPEG, gives you more room to fix a dark underside later. Module 2 covers both.</p>" +
          "<h4>Finding them on your camera</h4>" +
          "<p>Menus differ between brands and even between models. Many cameras have a quick menu button, often marked Q or i, that shows most of these on one screen. Your camera's manual, or the maker's free online version, will show exactly where each setting lives. I would find all five at home, not on the crowd line with a jet on its way.</p>",
        kit: {
          phone: "Most phones choose these for you. Holding or sliding the shutter button usually takes a burst, and some phones have a pro or manual mode where you can set the shutter speed yourself.",
          entry: "Your camera has all five. Find them at home with the manual open, and save them to a custom setting if your camera offers one.",
          keen: "Set up one custom mode for jets and another for propellers, so you can switch in a second when the display changes."
        },
        settings: [
          ["Mode", "Shutter priority (S or Tv)"],
          ["Shutter", "1/1000s for jets, 1/320s for propellers"],
          ["ISO", "Auto ISO, maximum 1250"],
          ["Focus", "Continuous (AF-C or AI Servo)"],
          ["Drive", "Continuous high, bursts of 3 to 5"]
        ],
        tryIt: "At home, find and set all five settings, then write each one on a small card to keep in your bag. Change them back and repeat until you can set all five in under two minutes without looking at the card.",
        checklist: [
          "Mode set to shutter priority (S or Tv)",
          "I can change shutter speed with the dial",
          "Auto ISO on with a maximum of 1250",
          "Continuous autofocus on",
          "Drive set to continuous high",
          "I know where exposure compensation is"
        ] }
    ] },

  /* ---------------- Module 2 ---------------- */
  { id: "p2", num: 2, title: "Exposure made simple", level: "Foundation",
    summary: "Exposure is how bright or dark a photo turns out, and three settings control it. This module shows how they fit together, why shutter priority with Auto ISO suits an airshow, and how to stop a bright sky turning every aircraft into a dark shape.",
    outcomes: [
      "By the end you can explain what shutter speed, aperture and ISO each do to a photo.",
      "By the end you can set up shutter priority with Auto ISO and a sensible ISO limit.",
      "By the end you can read a histogram and use exposure compensation against a bright sky."
    ],
    lessons: [
      { id: "p2l1", title: "Shutter, aperture and ISO as one picture", minutes: 8,
        diagram: "exposure-triangle",
        body: "<p>Exposure is the amount of light that reaches the sensor. Too little and the photo is dark. Too much and it is washed out. Three settings control it, and each one has a side effect. Once you see them as a team, the rest of this course makes sense.</p>" +
          "<h4>Shutter speed: how long</h4>" +
          "<p>The shutter opens and closes to let light in. A fast speed such as 1/1000 of a second lets in less light but freezes movement. A slow speed such as 1/250 lets in more light, but anything moving, including your hands, can blur. At an airshow, shutter speed is the setting that matters most, because it decides whether a jet is sharp and whether a propeller blurs.</p>" +
          "<h4>Aperture: how wide</h4>" +
          "<p>The aperture is an opening inside the lens. It is written as an f-number, such as f/5.6 or f/8. A smaller number means a wider opening and more light. A bigger number means less light but more of the scene in focus from front to back, called depth of field. Many zoom lenses open no wider than around f/5.6 or f/6.3 at the long end, and for flying aircraft around f/7.1 to f/8 is a good middle ground.</p>" +
          "<h4>ISO: how sensitive</h4>" +
          "<p>ISO is how much the camera amplifies the light it collected. Low numbers like 100 or 200 give clean files. Higher numbers make the photo brighter but add noise, a speckled grain that shows most in shadows. I keep ISO at 1250 or below, so files stay clean.</p>" +
          "<h4>Seeing them together</h4>" +
          "<p>Think of filling a bucket from a tap. Shutter speed is how long the tap runs. Aperture is how wide the tap is open. ISO is how much you boost what landed in the bucket. You can reach the same result in many ways. If you make the shutter faster for a jet, you need a wider aperture or a higher ISO to keep the same brightness.</p>" +
          "<p>Every change is a trade. That is why I choose the one that matters most at an airshow, the shutter speed, and let the camera balance the other two. The next lesson shows how.</p>",
        kit: {
          phone: "Your phone sets all three for you, and its aperture is usually fixed. In bright light it picks a very fast shutter, which is why phone photos of jets are often sharp but small.",
          entry: "Your kit lens probably opens no wider than f/5.6 or so at the long end, so on a dull day the camera will need a higher ISO to keep a fast shutter.",
          keen: "A lens that reaches f/5.6 at its long end gathers more light than one at f/8, so on a cloudy day it can keep the same shutter speed at a lower ISO."
        },
        tryIt: "Set your camera to aperture priority and photograph the same scene at f/5.6, f/8 and f/11. Then switch to shutter priority and photograph something moving at 1/60, 1/250 and 1/1000. Compare the six photos and note what changed in each.",
        checklist: [
          "I can say what shutter speed changes",
          "I can say what aperture changes",
          "I can say what ISO changes",
          "I know a bigger f-number means less light",
          "I know my lens's widest aperture at the long end"
        ] },

      { id: "p2l2", title: "Shutter priority and Auto ISO: your starting point", minutes: 7,
        body: "<p>At an airshow the light changes all the time. A cloud drifts over, the aircraft banks from bright sky to dark cloud, the sun drops in the afternoon. You need a setup that keeps the most important setting fixed while the camera copes with the rest. For me, that is shutter priority with Auto ISO.</p>" +
          "<h4>How it works</h4>" +
          "<p>In shutter priority you choose the shutter speed. The camera then picks the aperture to suit the light. Turn on Auto ISO as well and the camera can also raise the ISO when the light drops, instead of letting the photo go dark. Your shutter speed stays put, which is what keeps jets sharp and propellers blurred.</p>" +
          "<h4>Setting it up</h4>" +
          "<ol><li>Turn the mode dial to S or Tv.</li>" +
          "<li>Set the shutter speed. I start at 1/1000 for jets and 1/320 for propeller aircraft.</li>" +
          "<li>Find Auto ISO in the menu and switch it on.</li>" +
          "<li>Set the maximum ISO to 1250. If your camera has no 1250 setting, use the nearest step below it.</li>" +
          "<li>Set the minimum ISO to 100, or your camera's lowest normal value.</li></ol>" +
          "<p>Some cameras also ask for a minimum shutter speed inside the Auto ISO menu. In shutter priority your own shutter speed takes over, so you can leave it.</p>" +
          "<h4>When it runs out of light</h4>" +
          "<p>On a grey day the camera may reach ISO 1250 with the aperture fully open and still want more light. Photos will start to come out dark. I would rather accept a slightly darker file and brighten it later than drop to a shutter speed that blurs every frame. Noise can be cleaned up in editing. A blurred aircraft cannot.</p>" +
          "<h4>What about manual mode?</h4>" +
          "<p>Some photographers use manual mode with Auto ISO, where you set the shutter speed and the aperture and the camera sets the ISO. It gives more consistent results when the light on the aircraft is steady. I would only move to it once shutter priority feels natural. Shutter priority will take you a long way.</p>",
        kit: {
          phone: "Some phones offer a pro mode where you can fix the shutter speed and leave ISO on auto. If yours does not, the phone's own auto mode is doing a similar job for you.",
          entry: "Entry cameras handle this setup well. Kit lenses gather less light, so on a dull day you may reach the ISO limit sooner, and the brighter parts of the day will give you cleaner files.",
          keen: "Many keen photographers move to manual with Auto ISO to fix the aperture as well. Try it at a quieter show once shutter priority is second nature."
        },
        settings: [
          ["Mode", "Shutter priority (S or Tv)"],
          ["Shutter", "1/1000s for jets, 1/320s for propellers"],
          ["Auto ISO", "On, minimum 100, maximum 1250"],
          ["Metering", "Matrix or evaluative"]
        ],
        tryIt: "Set up shutter priority with Auto ISO at 1/1000 and a maximum of 1250. Photograph passing cars or birds outdoors, then move into shade or wait for a cloud, and check how the ISO changed in each photo's information display.",
        checklist: [
          "Mode dial on S or Tv",
          "Auto ISO switched on",
          "Maximum ISO set to 1250",
          "Starting shutter speed chosen for the aircraft",
          "I know how to see the ISO a photo used"
        ] },

      { id: "p2l3", title: "Exposure compensation, bright skies and the histogram", minutes: 8,
        diagram: "histogram",
        body: "<p>Your camera's meter tries to make every scene a middle grey. Point it at a small aircraft against a big bright sky and it sees mostly brightness, so it darkens the whole picture. The result is a dark, muddy aircraft against a grey sky. Exposure compensation is how you tell the camera to do better.</p>" +
          "<h4>What exposure compensation does</h4>" +
          "<p>It nudges the camera's chosen exposure brighter or darker, in steps written as plus or minus numbers, such as +0.3 or -0.7. In shutter priority with Auto ISO, the camera makes the change through the aperture or ISO, and your shutter speed stays where you set it. On some cameras, compensation in manual with Auto ISO needs a setting switched on, so check your manual.</p>" +
          "<h4>Starting points</h4>" +
          "<ul><li><strong>Aircraft against a bright or pale sky:</strong> start around +0.3, and go to +0.7 or +1 if the aircraft is still too dark.</li>" +
          "<li><strong>Dark aircraft against pale cloud:</strong> +0.3 to +1, checking that the sky keeps some detail.</li>" +
          "<li><strong>White or shiny aircraft in strong sun:</strong> start at 0, then try -0.3 or -0.7 if highlights are flashing.</li></ul>" +
          "<h4>Reading the histogram</h4>" +
          "<p>The rear screen is a poor judge of brightness. In sunshine it can look darker than the real file, which tempts you to make photos too bright. The histogram is a graph of every tone in the photo, from black on the left to white on the right. The height shows how much of the picture sits at each tone.</p>" +
          "<ul><li>A graph piled up on the left means a dark photo. Add compensation.</li>" +
          "<li>A graph pressed hard against the right edge means highlights have turned pure white and lost detail. Reduce compensation.</li>" +
          "<li>For an aircraft in the sky, a big hump from the sky is normal. What matters is that nothing important is jammed against either edge.</li></ul>" +
          "<p>Turn on the highlight warning too, often called blinkies. Areas that have gone pure white flash on playback, which makes problems with white paint easy to spot.</p>" +
          "<p>I check the histogram after the first pass of each display and adjust from there. It takes a few seconds and can save a whole display of dark photos.</p>",
        kit: {
          phone: "Tap the aircraft on screen, then slide the brightness control up or down. That is your phone's version of exposure compensation.",
          entry: "Find the plus and minus button, and set your playback screen to show the histogram. Shoot RAW so a slightly dark underside can be lifted later.",
          keen: "Many mirrorless bodies show a live histogram in the viewfinder, so you can set compensation before the aircraft arrives rather than after the first pass."
        },
        settings: [
          ["Bright or pale sky", "+0.3 to +1"],
          ["White aircraft in sun", "0, then -0.3 to -0.7"],
          ["Metering", "Matrix or evaluative"],
          ["Playback", "Histogram and highlight warning on"]
        ],
        tryIt: "On a bright day, photograph a bird, an aircraft or a lamp post against the sky at 0, +0.3, +0.7 and +1. Look at each histogram and pick the one where the subject shows detail without the sky pressed against the right edge.",
        checklist: [
          "I know where exposure compensation is",
          "Histogram shown on playback",
          "Highlight warning switched on",
          "I start at +0.3 against a bright sky",
          "I reduce compensation for white aircraft in sun",
          "I check the histogram after the first pass"
        ] }
    ] },

  /* ---------------- Module 3 ---------------- */
  { id: "p3", num: 3, title: "Focus that keeps up", level: "Foundation",
    summary: "A sharp photo depends on the camera focusing on the aircraft, not the sky behind it. This module explains focus modes and focus areas, back-button focus, and how to use burst mode with good timing.",
    outcomes: [
      "By the end you can choose between single and continuous autofocus and pick a suitable focus area.",
      "By the end you can decide whether back-button focus suits you and set it up.",
      "By the end you can time short bursts to catch the moment instead of filling your card."
    ],
    lessons: [
      { id: "p3l1", title: "Single or continuous, and which focus area", minutes: 8,
        diagram: "af-areas",
        body: "<p>Autofocus has two big choices: how the camera focuses, and where in the frame it looks. Get both right and most of your missed shots disappear.</p>" +
          "<h4>Single or continuous</h4>" +
          "<p>Single autofocus, called AF-S or One Shot, focuses once and then locks. That is perfect for a parked aircraft, but no use for one moving at speed, because the focus stays where the aircraft was.</p>" +
          "<p>Continuous autofocus, called AF-C, AI Servo or Continuous AF, keeps adjusting for as long as you half press the shutter button or hold the focus button. For anything flying or taxiing, this is the one to use.</p>" +
          "<h4>Focus areas</h4>" +
          "<p>The focus area decides which part of the frame the camera uses. Names vary between brands, but most cameras offer something like these:</p>" +
          "<ul><li><strong>Single point:</strong> one small box. Very precise, but hard to keep on a fast aircraft.</li>" +
          "<li><strong>Small group or dynamic area:</strong> a point with helpers around it, so if you slip off the aircraft for a moment, focus holds. A good starting choice.</li>" +
          "<li><strong>Zone:</strong> a larger block of points. Useful for unpredictable aerobatics, but it can grab cloud or smoke.</li>" +
          "<li><strong>Wide area or tracking:</strong> the camera follows the subject around the frame. Excellent against a clear sky, less reliable with busy cloud, crowds or buildings.</li></ul>" +
          "<p>If your camera has subject detection with an aircraft setting, try it before a show so you know how quickly it finds and holds an aircraft. It helps, but you still need to keep the aircraft inside the focus area.</p>" +
          "<h4>Tracking well</h4>" +
          "<ul><li>Find the aircraft at the wider end of the zoom, then zoom in once tracking is secure.</li>" +
          "<li>Start following early and let focus settle before you press the shutter fully.</li>" +
          "<li>Keep the point on the body of the aircraft, near the cockpit, not on a wingtip.</li>" +
          "<li>If your lens has a focus limiter, set it to the far range so it does not hunt close up.</li></ul>" +
          "<p>A sharp photo taken slightly wider is worth far more than a tight one where the focus missed.</p>",
        kit: {
          phone: "Phones focus continuously by themselves. Tap the aircraft on screen to help, and keep to the main or telephoto camera so the aircraft is big enough to lock on to.",
          entry: "Older entry cameras may have fewer focus points, so use a small group or the centre point and keep the aircraft near the middle of the frame.",
          keen: "Try aircraft detection with wide tracking on a clear day, and switch to zone or small group when cloud or smoke confuses it. Save each as a custom setting."
        },
        settings: [
          ["Flying aircraft", "Continuous (AF-C or AI Servo)"],
          ["Focus area", "Small group, dynamic area or zone"],
          ["Static aircraft", "Single (AF-S or One Shot)"],
          ["Focus limiter", "Far range, if your lens has one"]
        ],
        tryIt: "Set continuous autofocus and a small group area. Follow cars on a road or birds in a park for ten minutes, taking short bursts. At home, count how many frames are sharp, then repeat with zone or tracking and compare.",
        checklist: [
          "Continuous autofocus for anything moving",
          "Single autofocus for the static",
          "Small group or zone as my starting area",
          "I know if my camera has aircraft detection",
          "Focus limiter set to far, if fitted"
        ] },

      { id: "p3l2", title: "Back-button focus, explained simply", minutes: 7,
        body: "<p>On most cameras, the shutter button does two jobs. Half pressing it starts the autofocus, and pressing fully takes the photo. Back-button focus splits those jobs. A button on the back of the camera, under your right thumb, runs the autofocus. The shutter button only takes the picture.</p>" +
          "<h4>Why bother?</h4>" +
          "<ul><li><strong>Tracking without shooting.</strong> You can follow an aircraft with focus running for as long as you like, then fire a burst only at the moment you want. Your shutter finger is free to choose the moment.</li>" +
          "<li><strong>One mode for everything.</strong> Leave the camera in continuous autofocus. Hold the button and focus tracks a moving aircraft. Press once and let go, and focus stays put for a parked one. You rarely need to switch modes.</li>" +
          "<li><strong>No refocusing between shots.</strong> On the static, you can focus once and then take several photos as you adjust the framing.</li></ul>" +
          "<h4>Setting it up</h4>" +
          "<ol><li>Find the custom controls menu. It may be called custom buttons, button customisation or something similar.</li>" +
          "<li>Assign autofocus on, often shown as AF-ON, to a rear button. Some cameras have a button already labelled AF-ON.</li>" +
          "<li>Turn off autofocus from the shutter button. Look for a setting about the shutter half press or shutter button AF.</li>" +
          "<li>Check it works. Half press the shutter and nothing should focus. Press the rear button and it should.</li></ol>" +
          "<h4>Is it for you?</h4>" +
          "<p>It takes a few hours to feel natural, and on your first day you will probably forget to press it at least once. I would practise at home and on local walks well before a show, not on the crowd line. If it never clicks for you, that is fine. Continuous autofocus on the shutter button works well, and plenty of good aviation photos are taken that way.</p>" +
          "<p>One more tip. If you share the camera with someone else, tell them. A camera that will not focus when you half press the shutter is very confusing if you do not know why.</p>",
        kit: {
          phone: "Phones do not have this, but many let you press and hold on the screen to lock focus and exposure, which is handy on the static.",
          entry: "Most entry cameras can do back-button focus through the custom menu, even without a dedicated AF-ON button. The exposure lock button is a common choice.",
          keen: "Your body probably has a dedicated AF-ON button, and some let you set a second rear button to a different focus area so you can switch in an instant."
        },
        tryIt: "Set up back-button focus and use it for a whole week of everyday photos. You are done when you can follow a moving car or bird, fire a short burst, and then focus on something still, without thinking about which button to press.",
        checklist: [
          "Autofocus assigned to a rear button",
          "Autofocus removed from the shutter half press",
          "Camera left in continuous autofocus",
          "Practised well before the show",
          "Anyone sharing the camera knows about it"
        ] },

      { id: "p3l3", title: "Burst mode and timing", minutes: 7,
        diagram: "burst-timing",
        body: "<p>Burst mode, also called continuous shooting or continuous high, takes several photos a second while you hold the shutter button. It is a great help at an airshow, but holding the button for a whole pass fills your card and the camera's buffer with near identical photos.</p>" +
          "<h4>The buffer</h4>" +
          "<p>The buffer is a small, fast memory inside the camera. Photos wait there while they are written to the card. When it fills, the camera slows down or stops, often just as the aircraft reaches the best position. Fast cards help, and so do shorter bursts.</p>" +
          "<h4>Short bursts, well timed</h4>" +
          "<p>I follow the aircraft with focus running, start a short burst of 3 to 5 frames just before the moment I want, and let go shortly afterwards. Then I keep panning and wait for the next moment. Good moments to watch for:</p>" +
          "<ul><li>The aircraft passing straight in front of you, side on.</li>" +
          "<li>A bank towards you, showing the top of the wings.</li>" +
          "<li>Wheels leaving the runway on take-off, or touching down on landing.</li>" +
          "<li>Two aircraft crossing, which happens in a split second.</li>" +
          "<li>Vapour or smoke appearing in a hard turn.</li></ul>" +
          "<h4>Anticipate, do not react</h4>" +
          "<p>By the time you see a moment and press the button, it has often gone. Start the burst a fraction early, as the aircraft approaches the spot. Watching a display once from start to finish, or watching videos of it beforehand, helps you learn where these moments happen.</p>" +
          "<h4>How fast does your camera need to be?</h4>" +
          "<p>Around 5 frames per second or more is very useful, but if your camera only manages 3, that is completely fine. Timing matters more than speed. A faster camera gives you more choice within a moment, not better moments.</p>" +
          "<p>As you gain experience you will take fewer photos, because you know what you want. Fewer frames means less sorting at home, more battery and more card space for the end of the day.</p>",
        kit: {
          phone: "Hold the shutter button, or slide it on some phones, to take a burst. Phones can slow down on long bursts too, so keep them short.",
          entry: "Entry cameras often have smaller buffers, so short bursts matter even more. A fast card helps the camera clear the buffer between passes.",
          keen: "If your camera offers very high frame rates, use a lower rate for most displays and keep the fastest for crosses and touchdowns, or you will spend evenings sorting."
        },
        settings: [
          ["Drive", "Continuous high"],
          ["Burst length", "3 to 5 frames"],
          ["Cards", "Fast write speed, at least two"]
        ],
        tryIt: "At your next show, or beside a busy road, limit yourself to 40 photos for one display or one ten minute session. You are done when you have three frames you would happily share, all taken in short bursts.",
        checklist: [
          "Drive set to continuous high",
          "Short bursts of 3 to 5 frames",
          "Burst started just before the moment",
          "Fast card in the camera, spare in the bag",
          "Keep panning after the burst"
        ] }
    ] },

  /* ---------------- Module 4 ---------------- */
  { id: "p4", num: 4, title: "Fast jets", level: "Core",
    summary: "Fast jets move quickly and are often far away, so the job is a sharp aircraft framed with room to fly into. This module covers the shutter speeds that freeze them, framing, and the special moments: take-offs, vapour, afterburner and heat haze.",
    outcomes: [
      "By the end you can choose a shutter speed for a jet based on your focal length and the light.",
      "By the end you can frame a jet with lead room and without clipping the wingtips.",
      "By the end you can plan for take-offs, vapour and afterburner and work around heat haze."
    ],
    lessons: [
      { id: "p4l1", title: "Freezing the jet", minutes: 7,
        body: "<p>A jet has no propeller to blur, so there is nothing to gain from a slow shutter. What you want is a sharp aircraft from nose to tail. That comes from a fast shutter speed, good tracking and a steady pan.</p>" +
          "<h4>The shutter speed</h4>" +
          "<p>I start at 1/1000 of a second and use 1/1250 as my benchmark. For very fast, close passes, 1/1600 helps. There is one more rule: use at least double your focal length. At 400mm that means 1/800 or faster, and at 600mm, 1/1250 or faster. Longer lenses show every bit of shake, so above 600mm I go faster again.</p>" +
          "<h4>Aperture and ISO</h4>" +
          "<p>In shutter priority, the camera picks the aperture. In good light it will often land around f/7.1 to f/8, which gives enough depth of field to keep the whole aircraft sharp. With Auto ISO capped at 1250, the camera raises the ISO as the light falls. On a grey day, let the ISO rise rather than dropping the shutter speed. A little noise is easy to clean up. Blur is not.</p>" +
          "<h4>Why jets still come out soft</h4>" +
          "<ul><li><strong>Camera shake:</strong> keep panning smoothly before, during and after the burst, turning from your hips rather than your arms.</li>" +
          "<li><strong>Focus on the wrong thing:</strong> use continuous autofocus with a small area on the body of the aircraft.</li>" +
          "<li><strong>Too far away:</strong> no setting fixes distance. Haze and air soften distant jets, so wait for the closer passes.</li>" +
          "<li><strong>Cropping too hard:</strong> a small aircraft cropped heavily will never look as sharp as one that filled more of the frame.</li></ul>" +
          "<h4>Stabilisation</h4>" +
          "<p>Leave image stabilisation on. If your lens has a sport mode, it suits fast jets. If it only has a panning mode, that works too, as it corrects up and down shake while you swing sideways.</p>" +
          "<p>Get the safe, sharp shot first on every display. Once you have one, you can experiment with framing and timing for the rest of the passes.</p>",
        kit: {
          phone: "A phone will freeze a jet easily in good light, but the jet will be small in the frame. Go for take-offs, taxiing and close passes, and use video for the noise and spectacle.",
          entry: "With a 70 to 300mm type zoom, 1/1000 is a comfortable start that covers the double focal length rule. Wait for the closer passes rather than cropping distant ones.",
          keen: "At 500 or 600mm, keep to at least double your focal length and go faster if fewer frames come out sharp. Good tracking lets you work tighter crops of the cockpit."
        },
        settings: [
          ["Mode", "Shutter priority (S or Tv)"],
          ["Shutter", "1/1000 to 1/1250s, at least double your focal length"],
          ["ISO", "Auto ISO, maximum 1250"],
          ["Focus", "AF-C or AI Servo, small group or zone"],
          ["Stabilisation", "On, sport mode if your lens has it"]
        ],
        tryIt: "At your next show, photograph one jet display at 1/1000 and the next at 1/1600. At home, check the frames at full size and decide which speed gave you more sharp photos with your lens and your panning.",
        checklist: [
          "Shutter at 1/1000 or faster",
          "At least double my focal length",
          "Auto ISO capped at 1250",
          "Stabilisation on",
          "Panning from the hips",
          "Safe, sharp shot first"
        ] },

      { id: "p4l2", title: "Framing and lead room", minutes: 6,
        diagram: "lead-room",
        body: "<p>A sharp jet in an awkward frame still looks wrong. A few simple habits make your photos feel as if the aircraft is going somewhere.</p>" +
          "<h4>Lead room</h4>" +
          "<p>Lead room is the space in front of the aircraft, in the direction it is flying. Leave more space ahead of the nose than behind the tail. The eye follows the aircraft into that space, and the photo feels as if it is moving. With the nose jammed against the edge of the frame, the aircraft looks as if it is about to fly out of the picture.</p>" +
          "<p>When the camera is tracking with a central focus point, the aircraft ends up in the middle. That is fine. I would frame slightly wider than you need, then crop later to give the nose room.</p>" +
          "<h4>Do not clip the wings</h4>" +
          "<p>It is tempting to zoom right in. But jets move fast and change angle, and a frame with a missing wingtip or tail is hard to use. You can always crop later. You cannot add back a missing wing. If the aircraft keeps leaving the frame, zoom out.</p>" +
          "<h4>Angles that work</h4>" +
          "<ul><li><strong>Side on:</strong> the classic flypast profile. Clean and clear.</li>" +
          "<li><strong>Topside:</strong> when the jet banks towards you, you see the top of the wings and the markings. These are often the best frames of a display.</li>" +
          "<li><strong>Head on or going away:</strong> harder for focus, but dramatic when it works.</li>" +
          "<li><strong>Underside:</strong> common when the jet is overhead. Fine, but add a little exposure compensation, as the underside is in shadow.</li></ul>" +
          "<h4>Using the sky</h4>" +
          "<p>A plain blue sky is fine, but cloud texture adds drama. If the horizon or the ground is in the frame, keep it level. A tilted horizon looks like a mistake, while a banked aircraft against a level horizon shows the movement.</p>" +
          "<h4>Vertical frames</h4>" +
          "<p>A jet climbing steeply, or a take-off with a long trail behind it, can suit a vertical frame. Turn the camera when the shape of the action is tall rather than wide.</p>",
        kit: {
          phone: "Lead room matters just as much with a phone. Leave space in front of the aircraft when you shoot, because cropping a small phone photo further costs a lot of detail.",
          entry: "Your crop sensor helps with reach, but resist zooming all the way in on every pass. A slightly wider frame gives you room to crop for lead room later.",
          keen: "With a long lens you can fill the frame, so watch the wingtips closely and leave a margin. Pull back for topside passes, where the wingspan suddenly grows."
        },
        tryIt: "Go through photos from your last show, or from a walk where you photographed cars or birds. Crop five of them twice: once with the subject centred and once with lead room in front. Decide which version you prefer and why.",
        checklist: [
          "More space in front of the nose than behind",
          "Wingtips and tail inside the frame",
          "Zoom out if the aircraft keeps leaving the frame",
          "Horizon level when it is in shot",
          "Watch for the topside bank"
        ] },

      { id: "p4l3", title: "Take-offs, flypasts, vapour, afterburner and heat haze", minutes: 8,
        body: "<p>Some of the most memorable jet photos come from moments that last a second or two. Knowing when they happen means you are ready with the camera up.</p>" +
          "<h4>Take-offs and landings</h4>" +
          "<p>A take-off is often the closest view you get of a jet. Watch the wheels and fire a short burst as they lift. The moment the gear starts to fold away makes a strong photo. Landings are a good way to start the day, as the aircraft is slower, with the flaps and gear down. The wind on the day decides which way aircraft take off, so watch the first few departures and work out where they lift off.</p>" +
          "<h4>Flypasts</h4>" +
          "<p>A flypast is a straight, level pass along the crowd line. It is the simplest jet photo to get right, so it is a good test of your settings. Pan with the aircraft from well before it reaches you, and fire short bursts as it passes in front.</p>" +
          "<h4>Vapour</h4>" +
          "<p>When a jet pulls a hard turn in damp air, clouds of vapour can form over the wings. It needs humid conditions and good timing. Watch the wingtips as the jet starts to turn and be ready to fire. Grey, damp days that seem disappointing are often the best for vapour.</p>" +
          "<h4>Afterburner</h4>" +
          "<p>Afterburner, also called reheat, is the bright glow from the back of the engine when extra fuel is burned for more thrust. It shows most on take-off and on some fast passes. It is easier to capture on a grey day or later in the afternoon, when the glow stands out against a darker sky. Keep your fast shutter, as the flame is bright.</p>" +
          "<h4>Heat haze</h4>" +
          "<p>On a warm day, hot air rising from the runway and grass makes distant aircraft shimmer. Photos look soft however good your focus. Editing cannot put back detail that moving air has removed. What helps:</p>" +
          "<ul><li>Photograph the jet when it is higher and closer, not low and far away over the runway.</li>" +
          "<li>Look for passes against the sky rather than across hot tarmac.</li>" +
          "<li>Earlier and later in the day are often better than the hottest part of the afternoon.</li>" +
          "<li>Sea haze at coastal shows behaves in a similar way, so wait for the closer passes there too.</li></ul>",
        kit: {
          phone: "Video of a take-off with afterburner is where a phone can shine. For stills, take-offs and landings close to you are your best chance.",
          entry: "Take-offs are your closest views of a jet, so they suit a kit or budget zoom. Be ready with the camera up as soon as the aircraft starts its take-off run.",
          keen: "For vapour, track the jet through the whole turn and fire short bursts at the tightest point. In heat haze, resist the longest focal length and wait for closer passes."
        },
        tryIt: "At your next show, aim to tick off three of these four: a take-off with the gear coming up, a sharp flypast, afterburner glow and vapour in a turn. Note the weather for each one.",
        checklist: [
          "Camera up before the take-off run",
          "Short burst as the wheels lift",
          "Watch the wingtips for vapour in turns",
          "Look for afterburner on grey days",
          "Wait for closer passes in heat haze"
        ] }
    ] },

  /* ---------------- Module 5 ---------------- */
  { id: "p5", num: 5, title: "Props and helicopters: blur and panning", level: "Core",
    summary: "A propeller frozen solid makes an aircraft look as if its engine has stopped. This module shows how a slower shutter and smooth panning give propellers and rotors natural blur, and how to work down to slower speeds without losing sharp photos.",
    outcomes: [
      "By the end you can explain why propellers and rotors need a slower shutter than jets.",
      "By the end you can pan smoothly enough to get sharp frames at 1/320 and slower.",
      "By the end you can plan your shutter speeds through the day for warbirds, trainers and helicopters."
    ],
    lessons: [
      { id: "p5l1", title: "Why propellers need a slower shutter", minutes: 7,
        diagram: "shutter-props",
        body: "<p>A propeller spins very quickly. At 1/1000 of a second your camera freezes the blades in place, so a Spitfire looks as if it is gliding with the engine off. It is a sharp photo, but it looks wrong. To show the propeller turning, you need a slower shutter speed, so the blades move while the shutter is open and blur into an arc or a disc.</p>" +
          "<h4>How slow is slow enough?</h4>" +
          "<ul><li><strong>Around 1/500:</strong> a little blur in the blades. A good start for fast aerobatic aircraft.</li>" +
          "<li><strong>Around 1/320:</strong> clear movement in the blades. My usual starting point for propeller aircraft.</li>" +
          "<li><strong>1/250 to 1/200:</strong> more of a disc.</li>" +
          "<li><strong>1/160 and slower:</strong> a fuller disc on many aircraft, but much harder to keep the aircraft itself sharp.</li></ul>" +
          "<p>Every aircraft is different. A large, slow turning propeller needs a slower shutter than a small, fast one, and engine power changes through a display. Treat these as starting points and check your photos.</p>" +
          "<h4>The catch</h4>" +
          "<p>At slower speeds, the aircraft also moves while the shutter is open, and so do your hands. That is why propeller photos depend on panning, which the next lesson covers. It is also why I start faster and work slower. A photo with some blur in the blades and a sharp aircraft beats a full disc on a blurred aircraft every time.</p>" +
          "<h4>Bright days</h4>" +
          "<p>On a sunny day, a slow shutter lets in a lot of light. The camera will close down the aperture and drop to its lowest ISO. If that is still not enough, the photo comes out too bright. For a distant aircraft, an aperture of f/11 or even f/16 is fine. A neutral density filter, a dark glass filter that cuts the light, helps if you often shoot slow speeds in bright sun.</p>",
        kit: {
          phone: "Most phones pick a very fast shutter in daylight, so propellers freeze. A pro mode that lets you set the shutter speed is the way to get blur, and video always shows the blades turning.",
          entry: "Start at 1/320 and only go slower when sharp frames come easily. On bright days, check the camera has room to stop down to f/11 or f/16 so the photos do not come out too light.",
          keen: "At 500 or 600mm you will be well below the double focal length guide, so stabilisation in panning mode and a smooth pan do the work. Zooming out a little makes slow passes easier."
        },
        settings: [
          ["Mode", "Shutter priority (S or Tv)"],
          ["Shutter", "Start at 1/320s, then 1/250s and slower"],
          ["Fast aerobatic aircraft", "Start around 1/500s"],
          ["ISO", "Auto ISO, as low as the light allows"],
          ["Focus", "Continuous (AF-C or AI Servo)"]
        ],
        tryIt: "Photograph a desk fan at home, or a propeller aircraft at a show, at 1/1000, 1/500, 1/320 and 1/250. Line the four photos up side by side and decide which amount of blur you like best.",
        checklist: [
          "Start at 1/320 for propeller aircraft",
          "Start around 1/500 for fast aerobatic aircraft",
          "Get a sharp frame before going slower",
          "Stop down to f/11 or f/16 on bright days if needed",
          "Check the blades as well as the airframe"
        ] },

      { id: "p5l2", title: "Panning, step by step", minutes: 8,
        diagram: "panning",
        body: "<p>Panning means swinging the camera smoothly to follow the aircraft as you take the photo. Done well, the aircraft stays sharp while the background and the propeller blur. It is the most useful skill in aviation photography, and it gets better with every display.</p>" +
          "<h4>Step by step</h4>" +
          "<ol><li><strong>Stand steady.</strong> Feet about shoulder width apart, pointing at the spot where you expect the best photo, usually straight in front of you.</li>" +
          "<li><strong>Turn from your hips.</strong> Tuck your elbows in against your body and let your upper body rotate as one unit. Swinging just your arms makes a wobbly pan.</li>" +
          "<li><strong>Pick it up early.</strong> Find the aircraft well before it reaches you, with focus tracking.</li>" +
          "<li><strong>Match its speed.</strong> Follow smoothly so the aircraft stays in the same place in the viewfinder.</li>" +
          "<li><strong>Shoot a short burst</strong> as it passes in front of you.</li>" +
          "<li><strong>Follow through.</strong> Keep panning after you let go of the button. Stopping the moment the burst ends is the most common cause of blur.</li></ol>" +
          "<h4>Stabilisation</h4>" +
          "<p>Switch image stabilisation on. Many lenses have a panning mode, often called Mode 2, which corrects up and down shake but leaves your sideways swing alone. Some cameras and lenses detect panning by themselves. Check your manual to see which you have.</p>" +
          "<h4>Building up</h4>" +
          "<p>Start at 1/320. Once you are getting sharp frames reliably, step down to 1/250, then 1/200, then 1/160. If every photo starts coming out blurred, go back up to 1/250 or 1/320, practise the movement and try again. Expect fewer sharp frames at slower speeds. That is normal, even for experienced photographers.</p>" +
          "<h4>Practise anywhere</h4>" +
          "<p>You do not need an airshow to practise. Cars on a road, cyclists, trains and birds all work. Ten minutes of panning a week before a show makes a real difference. A monopod can help with a heavy lens at slow speeds, as long as it lets you swing freely, and it takes up far less room than a tripod on a busy crowd line.</p>",
        kit: {
          phone: "Panning works with a phone too. Hold it in both hands, elbows in, and turn your whole upper body as you follow the aircraft.",
          entry: "Many budget zooms have stabilisation without a separate panning mode. Leave it on, keep your swing smooth and level, and check the manual to see whether it detects panning by itself.",
          keen: "A heavy lens is easier to pan on a monopod, as long as it swivels freely. A slightly shorter focal length at slow speeds makes small wobbles less obvious."
        },
        settings: [
          ["Stabilisation", "On, panning mode (Sport or Mode 2)"],
          ["Shutter", "1/320s to start"],
          ["Drive", "Continuous high, short bursts"]
        ],
        tryIt: "Stand beside a road and pan with passing cars at 1/320 for ten minutes, then at 1/160. You are done when at least one frame in four at 1/160 has a sharp car and a streaked background.",
        checklist: [
          "Feet set towards the best spot",
          "Elbows tucked, turning from the hips",
          "Stabilisation on, panning mode if available",
          "Follow through after the burst",
          "Step down one speed at a time"
        ] },

      { id: "p5l3", title: "Stepping the shutter down through the day", minutes: 7,
        body: "<p>Panning at slow speeds is a skill that needs warming up. Your first display of the day is rarely your best, and nerves, cold hands and a long walk from the car park do not help. I plan my shutter speeds so they get slower as I settle in.</p>" +
          "<h4>Warm up first</h4>" +
          "<p>Before the first display, take some test shots of anything moving: arrivals, a passing gull or a support aircraft. Pan at your starting speed and check the results. It is far better to find a mistake here than during the display you came to see.</p>" +
          "<h4>A simple plan</h4>" +
          "<ol><li><strong>First propeller display:</strong> start at 1/320 and make sure you get some sharp frames. If the display has several passes, try 1/250 for the later ones.</li>" +
          "<li><strong>Middle of the day:</strong> move to 1/250 or 1/200 as your panning settles.</li>" +
          "<li><strong>Later displays:</strong> try 1/160 for a fuller disc, but always grab a few frames at a safer speed first.</li></ol>" +
          "<p>On each display, I get the safe shot first and then experiment. If one display goes badly, go back up a step for the next. There is no prize for the slowest speed, only for photos you like.</p>" +
          "<h4>Light through the day</h4>" +
          "<p>On a bright afternoon, slow speeds let in a lot of light, so check the histogram for washed out skies and stop down if needed. As the light fades into the evening, the camera will raise the ISO. Because propeller speeds let in more light than jet speeds, you have more room before reaching the 1250 limit, which is one advantage propeller aircraft have late in the day.</p>" +
          "<h4>Mixed programmes</h4>" +
          "<p>Displays often swap between jets and propellers. Learn to change the shutter speed by feel with the dial, or save jet and propeller setups to custom modes. Before each new display, check what is about to fly and set the shutter before it takes off. A jet at 1/250 rarely works, and a propeller at 1/1000 always looks frozen.</p>",
        kit: {
          phone: "If your phone has a pro mode, you can follow the same plan. If not, enjoy propeller aircraft on the static and in video, where the blades always look alive.",
          entry: "Write your plan of speeds on a small card in your bag. It is easy to forget you left the camera at 1/200 when a jet suddenly appears.",
          keen: "Save jet and propeller setups to custom modes, and set the propeller one a step slower as the day goes on and your panning settles."
        },
        settings: [
          ["Warm up", "1/320s"],
          ["After sharp frames", "1/250s, then 1/200s"],
          ["Later displays", "1/160s, with safe frames first"],
          ["Fast aerobatic aircraft", "Start around 1/500s"]
        ],
        tryIt: "At your next show, note the shutter speed you used for each propeller display. At home, mark which displays gave you sharp frames, and choose the starting speed for your next show from the results.",
        checklist: [
          "Warm up on arrivals or birds",
          "Start the first display at 1/320",
          "Safe frames before slower ones",
          "Check the programme before each display",
          "Change the shutter before a jet takes off"
        ] },

      { id: "p5l4", title: "Helicopters and rotor blur", minutes: 7,
        body: "<p>Helicopter rotor blades turn much more slowly than propellers. At a shutter speed that blurs a propeller, the rotors can still look almost frozen, and a helicopter with stiff, frozen blades looks as if it is about to drop out of the sky. So helicopters usually need a slower shutter again.</p>" +
          "<h4>Starting points</h4>" +
          "<p>I start at 1/200 as my safe shot. The tail rotor will blur, but the main blades can still look almost frozen. Then I drop to 1/125, which shows some rotor movement while still giving a fair chance of a sharp helicopter. Once I have a sharp frame, I try 1/60 to 1/100 for more rotor blur. A larger helicopter with slower looking rotors may need a slower shutter than a small one. The tail rotor is smaller and spins faster, so it usually blurs before the main rotor does.</p>" +
          "<h4>Kinder than they look</h4>" +
          "<p>Helicopters often move slowly, hover and turn on the spot, which makes panning at slow speeds easier than with a fast propeller aircraft. During a hover you hardly need to pan at all. That makes them a great place to practise slow shutter speeds before trying them on warbirds.</p>" +
          "<h4>What to watch for</h4>" +
          "<ul><li><strong>Hovers and turns:</strong> a helicopter turning to face the crowd shows off its shape and the rotor disc.</li>" +
          "<li><strong>Rotor wash:</strong> dust, grass and spray kicked up below can add drama.</li>" +
          "<li><strong>Nose down passes:</strong> as it speeds up, the helicopter tips forwards, which looks purposeful.</li>" +
          "<li><strong>Role demonstrations:</strong> some displays show what the helicopter does in service, so stay with it, as the action changes quickly.</li></ul>" +
          "<h4>Light and exposure</h4>" +
          "<p>At 1/125 or slower on a bright day, the camera may struggle to keep the photo dark enough, even at its lowest ISO. Stop down to f/11 or f/16, or use a neutral density filter. Many helicopters are dark, so against a bright sky add a little exposure compensation, around +0.3 to +0.7, and check the histogram.</p>" +
          "<h4>Keep it steady</h4>" +
          "<p>At these speeds every wobble shows. Use stabilisation, tuck your elbows in and breathe out gently as you shoot. A monopod helps with a heavy lens, and is kinder to your neighbours than a tripod on the crowd line.</p>",
        kit: {
          phone: "Helicopters are slower and often closer than jets, so they suit a phone better than most flying displays. Video shows the rotors turning beautifully.",
          entry: "A helicopter hovering in front of the crowd is a great subject for a kit or budget zoom, and the best place to practise slow shutter speeds.",
          keen: "With a long lens, try tight frames of the cockpit and crew at 1/200, then zoom out and go slower for a full rotor disc."
        },
        settings: [
          ["Mode", "Shutter priority (S or Tv)"],
          ["Shutter", "1/200s to begin, then 1/125s, then 1/100s to 1/60s"],
          ["ISO", "Auto ISO, maximum 1250"],
          ["Focus", "Continuous (AF-C or AI Servo)"],
          ["Stabilisation", "On, panning mode if available"]
        ],
        tryIt: "At your next show, photograph a helicopter display at 1/200 first, then at 1/125, then 1/80 and 1/60. You are done when you have one frame with a sharp cockpit and clearly blurred rotors.",
        checklist: [
          "Start at 1/200, then 1/125",
          "Go slower once you have a sharp frame",
          "Stop down on bright days",
          "A little compensation for dark helicopters",
          "Elbows in, smooth movements"
        ] }
    ] },

  /* ---------------- Module 6 ---------------- */
  { id: "p6", num: 6, title: "Display teams, formations and smoke", level: "Core",
    summary: "Display teams fill the sky with shapes, crosses and smoke, and they reward photographers who read the display rather than chase it. This module covers framing formations wide and tight, anticipating the key moments, and using smoke and sky well.",
    outcomes: [
      "By the end you can choose between a wide and a tight frame for each part of a team display.",
      "By the end you can anticipate crosses and breaks and be ready before they happen.",
      "By the end you can expose and frame smoke trails so they add to the photo."
    ],
    lessons: [
      { id: "p6l1", title: "Wide or tight", minutes: 7,
        diagram: "thirds",
        body: "<p>A display team gives you two very different photos: the whole formation as a shape in the sky, and a close view of one or two aircraft. Both are worth having, and switching between them is half the skill.</p>" +
          "<h4>Going wide</h4>" +
          "<p>Wide shots show the shape of a formation, the pattern of the smoke and sometimes the ground, crowd or coast below. They tell the story of the day. A shorter focal length is easier to hold steady and tracking is less critical, so wide frames are the easier ones to get sharp. Leave space around the formation, as the shape can change quickly.</p>" +
          "<h4>Going tight</h4>" +
          "<p>Tight shots pick out detail: the pilot's helmet, close formation spacing, the markings. With a long lens, this is where the drama is. Keep your focus point on the lead aircraft, or the one nearest the middle, and use a small group or zone area so focus does not jump to the smoke.</p>" +
          "<h4>The rule of thirds</h4>" +
          "<p>Imagine two lines across the frame and two lines down, splitting it into nine. Placing the formation, or the lead aircraft, near where those lines cross often looks better than dead centre. With a formation climbing into a big sky, put it in the lower third and let the sky and smoke fill the rest. It is a guide, not a rule, and a symmetrical formation coming head on often looks best centred.</p>" +
          "<h4>When to switch</h4>" +
          "<ul><li>Big formation shapes: go wide.</li>" +
          "<li>Close pairs and mirror passes, where two aircraft fly one above the other: go tight.</li>" +
          "<li>Crosses: go wider than you think.</li>" +
          "<li>Loops and big smoke patterns: go wide and include the trail.</li>" +
          "<li>Arrivals in formation: start wide, then tighten as they come closer.</li></ul>" +
          "<p>If you have a zoom, the habit to build is zooming out before the moment, not during it. Zooming during a burst usually leaves you with a wingtip at the edge of the frame.</p>",
        kit: {
          phone: "A phone is made for wide formation shots and smoke patterns. Hold it steady, wait for the shape to form and take a short burst.",
          entry: "A kit or budget zoom is ideal for formations, which are often big enough to fill the frame without a long lens.",
          keen: "With a long lens it is easy to stay tight for the whole display. Zoom out on purpose for the big shapes, or carry a second body or a phone for the wide views."
        },
        tryIt: "During your next team display, aim for three wide frames that show the formation shape and three tight frames of one or two aircraft. At home, crop one wide frame using the rule of thirds and compare it with a centred version.",
        checklist: [
          "Zoom out before big shapes and crosses",
          "Leave space around the formation",
          "Focus on the lead aircraft for tight frames",
          "Try the formation on a third",
          "Include the smoke when it tells the story"
        ] },

      { id: "p6l2", title: "Reading the display: crosses and breaks", minutes: 7,
        body: "<p>Team displays follow a pattern, and the moments everyone wants, like crosses and breaks, happen in a split second. If you only react when you see them, you will usually miss them. The answer is to read the display and be ready before they happen.</p>" +
          "<h4>Learn the shape of the display</h4>" +
          "<p>Teams fly a planned sequence, adjusted for the weather. Many have different versions of their display for high and low cloud. Often the main group flies formation shapes while a smaller group flies opposition passes in front of the crowd. If you can watch a display once before photographing it, or watch videos of the team, you will start to recognise what comes next.</p>" +
          "<h4>Crosses</h4>" +
          "<p>In an opposition pass, two aircraft or groups fly towards each other and cross in front of the crowd. The cross point is usually near the centre of the display line. I watch where the aircraft are coming from, pick a point in the sky between them, and start my burst a fraction before they meet. Shoot wider than you think, as two aircraft closing fast are hard to frame.</p>" +
          "<h4>Breaks</h4>" +
          "<p>A break is when the formation splits apart, often fanning out with smoke. It usually comes at the top of a climb or a loop. When the formation is climbing in a tight shape, be ready. Frame wide enough for the fan, and keep shooting as the aircraft separate.</p>" +
          "<h4>Listen as well as watch</h4>" +
          "<p>Most shows have a commentator who explains each display and often tells you what is coming next. Keep one ear on the commentary, especially for crosses that come from behind the crowd or from either end of the line.</p>" +
          "<h4>Keep the camera up</h4>" +
          "<ul><li>Track the aircraft between manoeuvres instead of lowering the camera.</li>" +
          "<li>When one group leaves the frame, look for the other coming in.</li>" +
          "<li>Do not chase every aircraft. Pick one group and stay with it for a sequence.</li>" +
          "<li>After a big moment, keep watching. The best frame is often just after the obvious one.</li></ul>",
        kit: {
          phone: "Start a burst a little earlier than feels natural, and point at the spot where the aircraft will meet rather than following one of them in.",
          entry: "Shoot crosses with the zoom part way back rather than at its longest. You will catch both aircraft in the frame far more often.",
          keen: "Pre-focus at roughly the right distance, then pick up the aircraft as they close. A high burst rate gives you more choice at the moment of the cross."
        },
        tryIt: "Watch one team display from start to finish without taking a photo, and write down roughly where the crosses and breaks happened. Photograph the team's next display, at the same show or another one, using your notes.",
        checklist: [
          "Watch or research the display first",
          "Know where the cross point is likely to be",
          "Shoot wider for crosses",
          "Be ready during climbs for the break",
          "Listen to the commentary"
        ] },

      { id: "p6l3", title: "Smoke, sky and the big teams", minutes: 8,
        diagram: "sun-position",
        body: "<p>Coloured smoke is what makes a team display feel like a show. It also changes how you should expose and frame the photo.</p>" +
          "<h4>Exposing for smoke</h4>" +
          "<p>White smoke against a pale sky can trick the camera into darkening everything, so the aircraft come out dark. Start with +0.3 to +0.7 of exposure compensation and check the histogram. Coloured smoke in strong sun can be very bright, so if the reds and blues lose all their texture, pull back a little. I would protect the colour in the smoke and lift the aircraft's shadows later from a RAW file.</p>" +
          "<h4>Using the sky</h4>" +
          "<ul><li><strong>Blue sky:</strong> the cleanest background for coloured smoke. Colours look rich with the sun behind you.</li>" +
          "<li><strong>Broken cloud:</strong> adds depth and texture. Watch for the formation passing in front of a dark cloud, which makes the smoke stand out.</li>" +
          "<li><strong>Grey sky:</strong> smoke can look flat. Go tighter on the aircraft, add exposure compensation and look for patterns rather than colour.</li>" +
          "<li><strong>Backlight:</strong> with the sun behind the formation, the smoke glows and the aircraft become dark shapes. It can make striking silhouettes.</li></ul>" +
          "<h4>Framing the trail</h4>" +
          "<p>Smoke shows where the aircraft have been. Leave room for the trail behind them as well as lead room in front. In a loop, the whole shape is the photo, so go wide. When smoke drifts across the display line it can hide the next pass, so be patient.</p>" +
          "<h4>The big teams</h4>" +
          "<p>The Red Arrows are the best known team at UK shows, flying red jets with red, white and blue smoke. Their display is fast and tight, so the jet settings from Module 4 apply: 1/1000 or faster. Visiting teams from other countries, and civilian teams flying propeller aircraft, appear at many shows too. Check what each team flies. Jets need jet settings, while propeller teams need the slower shutter speeds from Module 5. Line-ups change, so check what is booked at your show rather than assuming.</p>" +
          "<p>Whatever the team, put the camera down for part of a display now and then. Enjoying it helps you learn its rhythm, and that makes the next one easier to photograph.</p>",
        kit: {
          phone: "Smoke patterns and big shapes are perfect for a phone. Tap on the formation and lower the brightness slider slightly if the smoke loses its colour.",
          entry: "Keep a wider zoom setting ready for loops and smoke patterns, and shoot RAW so you can balance the smoke and the aircraft later.",
          keen: "Try the formation against a dark cloud with a long lens, and use the extra reach for smoke trailing from individual aircraft in close pairs."
        },
        settings: [
          ["Jet teams", "1/1000s or faster"],
          ["Propeller teams", "Start at 1/320s"],
          ["Smoke against a pale sky", "+0.3 to +0.7"],
          ["Image quality", "RAW, or RAW plus JPEG"]
        ],
        tryIt: "At your next show, photograph one team display and aim for three kinds of frame: a smoke pattern in a wide view, a tight pair with smoke behind them, and one backlit or silhouette frame. Check each histogram on the day.",
        checklist: [
          "Compensation for white smoke on a pale sky",
          "Protect the colour in bright smoke",
          "Room for the trail as well as lead room",
          "Jet or propeller settings to match the team",
          "Enjoy part of the display without the camera"
        ] }
    ] },

  /* ---------------- Module 7 ---------------- */
  { id: "p7", num: 7, title: "The static display", level: "Foundation",
    summary: "The static park gives you time, close access and aircraft that stay still, which makes it the best place to learn. This module covers getting clean shots early, finding angles, using wide lenses well, and photographing details and the people who look after the aircraft.",
    outcomes: [
      "By the end you can plan an early visit to the static park for clean photos.",
      "By the end you can use angles and wide lenses without unwanted distortion.",
      "By the end you can photograph details with the right depth of field and photograph crews politely."
    ],
    lessons: [
      { id: "p7l1", title: "Arrive early for clean shots", minutes: 7,
        diagram: "sun-position",
        body: "<p>The static park is where aircraft are parked on display for you to walk around. By the middle of the day it is full of people, barriers, pushchairs and queues. Early in the day, you can often photograph an aircraft with no one in front of it. That is reason enough to head there first.</p>" +
          "<h4>Plan your route</h4>" +
          "<p>Look at the show map, if there is one, and decide which aircraft matter most to you. Go to those first. Large aircraft and anything you can climb into draw queues, so get them early, then work through the smaller ones as it gets busier.</p>" +
          "<h4>Light in the morning</h4>" +
          "<p>Morning light is often softer and lower, with gentler shadows. Notice where the sun is. With it behind you, colours are rich and the aircraft is evenly lit. With it to one side, shadows show shape and texture. Facing into it gives silhouettes and glare. If an aircraft faces the wrong way for the light, come back later when the sun has moved round.</p>" +
          "<h4>Dealing with clutter</h4>" +
          "<ul><li>Barriers, signs and cones are part of most static parks. Get low and shoot slightly upwards so they drop out of the frame.</li>" +
          "<li>Step closer and fill the frame, so the background is the aircraft itself.</li>" +
          "<li>Be patient. People move on, and a gap often opens if you wait a minute.</li>" +
          "<li>Others want the same photo. Take yours and move aside.</li></ul>" +
          "<h4>Settings for the static</h4>" +
          "<p>Parked aircraft do not move, so switch from shutter priority to aperture priority, marked A or Av. You choose the aperture and the camera chooses the shutter speed. An aperture of f/7.1 to f/11 keeps a whole aircraft sharp. Switch autofocus to single, AF-S or One Shot. Keep ISO low, around 100 to 400 in good light, and check the shutter stays at around 1/250 or faster when you are hand holding.</p>" +
          "<h4>Be respectful</h4>" +
          "<p>Do not touch aircraft or cross barriers, and keep bags clear of walkways. Tripods are awkward in a busy static park, so check the show's rules before you bring one.</p>",
        kit: {
          phone: "The static park is where a phone shines. Use the main camera rather than digital zoom, and get low for clean backgrounds.",
          entry: "Your kit lens is perfect here. Its wide end fits a whole aircraft in, and its long end picks out the nose or the tail.",
          keen: "Swap the long lens for something wider before you go in, or carry a second body. A long lens still works for stacked rows of aircraft from the edge of the park."
        },
        settings: [
          ["Mode", "Aperture priority (A or Av)"],
          ["Aperture", "f/7.1 to f/11 for the whole aircraft"],
          ["ISO", "100 to 400 in good light"],
          ["Shutter", "1/250s or faster in hand"],
          ["Focus", "Single (AF-S or One Shot)"]
        ],
        tryIt: "At your next show, arrive when the gates open and photograph three aircraft on the static with no people in front of them. Finish before the flying starts.",
        checklist: [
          "Arrive when the gates open",
          "Most wanted aircraft first",
          "Aperture priority, f/7.1 to f/11",
          "Single autofocus",
          "Get low to lose the barriers",
          "No touching, no crossing barriers"
        ] },

      { id: "p7l2", title: "Angles, wide lenses and distortion", minutes: 7,
        body: "<p>Most visitors photograph a parked aircraft from head height, straight on, from the same spot by the barrier. Moving a few steps, or crouching down, often makes a far better photo.</p>" +
          "<h4>Angles to try</h4>" +
          "<ul><li><strong>Three quarter view:</strong> from the front corner, showing the nose and one side. It gives the aircraft depth and is the classic static photo.</li>" +
          "<li><strong>Low down:</strong> crouch and shoot slightly upwards. The aircraft looks powerful, and barriers and people drop out of the frame.</li>" +
          "<li><strong>Head on:</strong> works well for aircraft with a striking nose or big engine intakes. Get centred and level.</li>" +
          "<li><strong>From the tail:</strong> looking along the fuselage towards the nose, with the tail fin large in the frame.</li>" +
          "<li><strong>Rows of aircraft:</strong> from the end of a line, a longer focal length stacks them together.</li></ul>" +
          "<h4>Wide lenses</h4>" +
          "<p>A wide lens, such as the short end of a kit zoom or a phone's main or ultra wide camera, lets you stand close and still fit the whole aircraft in. Standing close also keeps people out of the frame. But wide lenses have a side effect called distortion.</p>" +
          "<h4>Understanding distortion</h4>" +
          "<p>Things close to a wide lens look much bigger than things further away. Stand near the nose and it looks huge, while the tail shrinks away. Used on purpose, this is dramatic. Used by accident, it makes aircraft look odd. Straight lines near the edges of the frame can also bend or lean, especially when you tilt the camera up or down.</p>" +
          "<ul><li>For a natural look, step back and zoom in a little.</li>" +
          "<li>For drama, get close to one feature and let it dominate.</li>" +
          "<li>Keep important straight lines away from the very edges of the frame.</li>" +
          "<li>Hold the camera level if you want hangars and buildings to stay upright.</li></ul>" +
          "<h4>Check the background</h4>" +
          "<p>Before you press the button, look past the aircraft. Food vans, portable toilets and car parks spoil many good static photos. A step to the left or right, or a lower angle, often swaps them for sky.</p>",
        kit: {
          phone: "The ultra wide camera on many phones is great for cockpits and close views but distorts strongly. Step back and use the main camera for a natural shape.",
          entry: "Use the wide end of your kit zoom for close, dramatic views and the middle of the range for natural shapes. Try the same aircraft both ways.",
          keen: "A long lens from the edge of the park compresses rows of aircraft and hides clutter. Pair it with a wide zoom for close views."
        },
        tryIt: "Choose one aircraft on the static and photograph it from five angles: three quarter, low, head on, from the tail and one of your own. Pick your favourite and write down why it works.",
        checklist: [
          "Move before you shoot",
          "Try a low angle",
          "Step back for a natural shape",
          "Get close for drama on purpose",
          "Check behind the aircraft"
        ] },

      { id: "p7l3", title: "Details, depth of field and people", minutes: 7,
        diagram: "depth-of-field",
        body: "<p>Once you have the whole aircraft, look closer. Nose art, squadron badges, rivets, worn paint and wheels all tell a story. Detail photos also suit the static on a grey day, when the light is too flat for the big picture.</p>" +
          "<h4>Depth of field</h4>" +
          "<p>Depth of field is how much of the photo, from front to back, looks sharp. It depends mainly on the aperture, how close you are and your focal length.</p>" +
          "<ul><li><strong>A wide aperture, such as f/4 to f/5.6,</strong> gives shallow depth of field. The detail is sharp and the background melts into a soft blur, which hides clutter.</li>" +
          "<li><strong>A narrower aperture, such as f/7.1 to f/11,</strong> keeps more in focus. Use it for the whole aircraft, or for a detail with depth, such as a row of propeller blades.</li>" +
          "<li>Getting closer, or zooming in further, makes depth of field shallower at the same aperture.</li></ul>" +
          "<p>For details, I use aperture priority at around f/4 to f/5.6, or as wide as my lens allows, and focus carefully on the part that matters most.</p>" +
          "<h4>Photographing people and crews</h4>" +
          "<p>Pilots, engineers and ground crews are a big part of the static park, and they are usually happy to chat about their aircraft. Always ask before taking a close photo of someone, and respect a no. Wide crowd scenes are fine, but take extra care around children and never single out other people's children. Crews may also ask you not to photograph certain parts of an aircraft, so please do as they ask.</p>" +
          "<h4>Telling the story</h4>" +
          "<p>A set of photos from one aircraft often works better than one perfect shot. Try a wide view, a three quarter view, two or three details and a photo of the crew with their aircraft, if they agree. Together they show what it was like to be there.</p>",
        kit: {
          phone: "Portrait mode on many phones imitates a shallow depth of field, which can work for badges and nose art. Check the edges, as it sometimes blurs the wrong part.",
          entry: "At the long end of a kit zoom, stand back a little and zoom in on a detail at the widest aperture. That gives the softest background your lens can manage.",
          keen: "A long lens at its widest aperture from a few metres away isolates details beautifully. A fast prime is a lighter option for a day on the static."
        },
        settings: [
          ["Mode", "Aperture priority (A or Av)"],
          ["Details", "f/4 to f/5.6"],
          ["Whole aircraft", "f/7.1 to f/11"],
          ["ISO", "100 to 400 in good light"],
          ["Focus", "Single (AF-S or One Shot), point on the detail"]
        ],
        tryIt: "Photograph one detail on a parked aircraft, or an object at home, at your widest aperture, then at f/8 and f/11. Compare how the background changes and choose the aperture you would use next time.",
        checklist: [
          "Look for nose art, badges and textures",
          "Wide aperture for soft backgrounds",
          "Focus point on the detail",
          "Ask before close photos of people",
          "Extra care around children",
          "Follow crew requests"
        ] }
    ] }

]);

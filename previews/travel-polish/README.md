# Travel polish

The live Getting there layouts, kept as they are, with a light polish on top. One file, `travel-polish.js`, loaded last. It only adds styles and a few small pictures, and `TravelPolish.on(false)` gives the page back exactly as it is live.

- Show pages: the travel tabs (train, bus, coach, road, parking, on foot, fuel, taxis) in their own colours with a small vehicle, the key places cards, the option rows, the train sign, fares, last way home, questions and the normal buttons.
- Getting there guide: the buttons, box headings, travel plan, tick buttons and the park and ride line.
- Square stays square. Curves are only where the live site has them.

`duxford.html` and `getting-there.html` are test copies with a strip at the top to swap between Polished and Live now. `python3 build.py` makes them again from the live pages, which it only reads. `python3 build.py FOLDER` also makes stand-alone copies.

To put it live, load `travel-polish.js` after `transport-look.js` on the show pages and at the end of the guide. No live page loads it yet.

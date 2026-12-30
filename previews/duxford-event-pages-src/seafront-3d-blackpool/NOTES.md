# Blackpool seafront model

Private preview. A cut block of the front, 1,210 m long (just north of North Pier to about 150 m south of Central Pier) and about 545 to 610 m deep (deeper at the north end).

## Using it
Load `../seafront-3d/three-lite.js`, then `seafront-3d.js`, then `Seafront3D.make(el, {base, spots, start, onpick, onfail, onready})`. `model.bin`, `ground0.webp` and `ground1.webp` load from `base`.
- Spots, in order: north, npier, centre, central, cpier, beach, south. `spots` is `[{id, n, label}]`. `spot(null)` goes back to the starting view.
- Views: whole, tower, north, central, above. Without `start`, boxes under 600 px wide open on tower, wider ones on whole.
- `tide(0 to 9.6)` metres above chart datum, `mist(0 to 1)`, `time(540 to 1260)` minutes, `resize()`, `stop()`, `ready`.
- Drag turns it, two fingers, shift and drag or shift and arrows slide along the shore, pinch, ctrl and wheel or plus and minus zoom. Up and down swipes scroll the page.
- The sun is worked out for 53.816 N, 3.055 W, 7 August 2027. Facing out to sea, north is on the right. From the sea looking in, north is on the left.
- `poster.webp` (whole) and `poster-tower.webp` (900 square) are both at 14:30 with the sea at 5.25 m.

## Rebuilding
`Blender --background --factory-startup --python build_model.py -- <work folder>` (add `quick` for a rough one). Writes model.bin, ground0.png, ground1.png and seafront.blend. Turn each ground PNG into webp, 3072 wide, quality 0.82. The viewer was copied from Eastbourne; the main changes are the sun, tide range, views, spots, fitting the Tower in, flat sand and wash.

## Heights
Ground, sand, sea and pier decks are drawn at 1.35 times real height. Buildings, the Tower (158 m from the pavement) and the Big Wheel are not stretched. Foot of the sea wall is 8.53 m above chart datum, and chart datum is taken as 4.9 m below Ordnance Datum.

## Real map data (source.json, from the Airshows in 3D Blackpool data)
Sea wall line, roads, paving, lawns, tram strip, building footprints, the Tower's footprint, both pier outlines and the footprints of the buildings on them, 119 stalls, 6 vans, 2 tents, trees inland, cars in the car park, North Pier tram stop, 10 m ground heights. Building heights come from the same data and are unchecked.

## By eye
- Tower: every shape above the footprint (leg taper, bracing, platforms, crown). Only the overall height is a known figure. Tower building: brick, arches, 18 m height.
- North Pier: deck height, legs, all building shapes, domes, colours, kiosks, shelters. Kiosks sit on the bays in the real outline.
- Central Pier: deck height, building shapes, heights and colours, both roundabouts and where they stand. The Big Wheel stands on the round building outline in the map data, which is where Airshows in 3D also puts it. Its size (about 31 m across), direction and 20 cabins are by eye.
- Stepped sea wall: step count, width and colour, and it is carried on north of North Pier and south of Central Pier. The slipway north of North Pier is not modelled.
- Beach slope (about 1 in 30 at the top to 1 in 50), ridges, damp patches and seabed. Low water at 1.1 m comes out about 305 m from the wall.
- The paved panel in front of the Tower stands for the Comedy Carpet. It has plain blocks of colour, no words. Its place is from a gap in the map's paving, not a named outline.
- War memorial obelisk: the lawn is on the map, the stone's place, size and shape are by eye.
- Building fronts, shop canopies, windows, roofs, roof plant and colours. Nothing copies a real shop front.
- The two trams (one modern, one cream and green) wait at the North Pier stop, because trams don't run between the piers on show afternoons. Poles, lamps, benches, railings, beach things, donkeys and people are set dressing.
- Lifeboat station and the building north of the headland: footprints real, looks and heights by eye (10.5 m and 13.5 m, the map data said 15.8 m and 17 m).

## Added after the first build
- `api.shut(true)` clears the people, deckchairs, parasols, windbreaks and donkeys from the sand between the piers. The page calls it from half an hour before the flying until it ends.
- On a tall phone box the `tower` view sits further back, so the sea and the tide are in the picture.
- Both posters were retaken from the page at 14:30 on the Saturday, with the sea at 7.9 m.

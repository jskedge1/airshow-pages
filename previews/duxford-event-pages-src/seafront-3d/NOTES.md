# Eastbourne seafront 3D model, long version

Runs from the Western Lawns to about 130 m past the pier: 1,235 m long, 270 to 480 m deep.

**To use it**
Load `three-lite.js`, then `seafront-3d.js`. `model.bin`, `ground0.webp` and `ground1.webp` load from `base`. Same calls as before, plus:
- Spots: lawns, beach, wish, prom, stand, pier, east, water.
- Views: whole, lawns, pier, above, shore.
- `start: 'whole' | 'lawns' | 'pier'`. If left out, elements under 600 px wide start on the pier and wider ones on the whole view. `spot(null)` goes back to the starting view.
- Two fingers, shift and drag, or shift and the arrow keys slide along the shore.

`poster.webp` is the whole view and `poster-pier.webp` the pier view, both at 11:00 with the sea at 4.4 m.

**To rebuild**
1. `Blender --background --factory-startup --python build_model.py -- /some/output/folder` (about a minute). Add `quick` for a rough version.
2. This writes `model.bin`, `ground0.png`, `ground1.png` and `seafront.blend`.
3. Turn each ground PNG into webp, 3072 wide, quality about 0.82.

**Heights**
Ground, beach, sea and the pier deck are drawn 1.6 times their real height, so the pier legs look taller than life. Buildings are not stretched. The Wish Tower is 1.35 times its data height.

**From the real map data** (`source.json`)
Coast line, roads, paths, lawns, building footprints, the pier outline and the footprints of the buildings on it, the Bandstand's outline and stage, the Wish Tower, 36 trees, and the 2026 and 2027 stalls and tents. Building heights come from the same data and have not been checked.

**Shaped or placed by eye**
- Pier: all building shapes, domes, gold and blue colours, windows, flags, legs and bracing, lamps, shelters, benches, and the deck height (11.9 m above chart datum).
- Bandstand: dome, columns, steps, balcony, arches, seating and heights. The blue dome is from general knowledge.
- Grand Parade: the heights of the lower, middle and upper promenades, their walls and steps. The ground survey is too coarse there.
- Hotels: windows, bays, balconies, turrets, roofs and colours.
- Carpet Gardens: the lawn is in the data. The beds, flowers and palms are not.
- Beach slope, seabed, chart datum (3.6 m below Ordnance Datum), Wish Tower mound, groynes, beach steps, railings, lamps, extra trees, people and beach things.
- Sea wall: small projections in the sea wall are smoothed off, apart from the Bandstand.
- Low shelters on the lower promenade are held to 3.1 m high.

**Where the data runs out**
The map picture stops just short of the north east corner. There the promenade and road strips by the shore are carried on in a straight line, and side streets behind are plain paving. Building footprints there are real.

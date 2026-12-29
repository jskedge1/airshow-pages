# Eastbourne seafront 3D model

**To use it**
Load `three-lite.js`, then `seafront-3d.js`. `model.bin` and `ground.webp` load from `base`. If the page is on another site from the files, that site must allow cross-origin loading.
`poster.webp` is the whole view at 11:00 with the sea at 4.4 m, taken from the viewer. `test.html` has sliders. Open it through a local web server, not as a file.

**To rebuild**
1. `Blender --background --factory-startup --python build_model.py -- /some/output/folder` (about 20 seconds). Add `quick` for a rough version.
2. This writes `model.bin`, `ground.png` and `seafront.blend`.
3. Turn `ground.png` into `ground.webp`, 2048 wide, quality about 0.62.

**Heights**
Ground, beach and sea are drawn 1.6 times their real height. Buildings are not stretched. The Wish Tower is drawn 1.35 times its data height, and people are about 1.25 times real size. `tide()` takes real metres above chart datum.

**From the real map data** (`source.json`, trimmed from Airshows in 3D)
- Coast line, roads, paths, lawns and building footprints. Building heights come from the same data and have not been checked.
- Wish Tower position and width.
- Ten metre ground survey for the land.
- Four of the trees.
- Stalls and tents, from the 2026 and 2027 site maps. Some were placed by eye in that data.

**Estimated or set dressing**
- Beach slope: 8.35 m at the wall to about 1.0 m at 85 m out. The real slope is not in the data, so how far the water moves is a guide only.
- Chart datum taken as 3.6 m below Ordnance Datum. Not confirmed.
- Lower promenade: level, 9.5 m width, bank and sea wall.
- Extra 3.4 m mound under the Wish Tower, because the survey grid is too coarse to show it.
- Groynes, steps, railings, lamps, benches, shrubs, other trees, beach things and people.
- Windows, roofs, bays and colours of the buildings.
- Very small buildings are capped at 4.4 m high.
- Soil, shingle and chalk layers on the cut sides.

Left out: one marquee at the west edge, because the edge of the block cuts through it.

/* Show posters: one per airshow in the site's calendar, each with a scene of the place and that show's own advice.
   A show is { slug, name (one or two lines), sub (where and when), tips (three or four, 56 characters at most),
   pose (Pip in the footer), from (where the facts came from), scene (draws the place), ac (the aircraft, one of
   Jack's traced photos) }. Feature shows take their facts from their own page on this site. The rest were
   researched from the organiser, the council or tourism body and the train company in November 2026.
   The aircraft is a picture, not a promise: it does not say that aircraft is booked for that show. */
module.exports = function (k) {
  const { C, r1, rng, plane, aircraft, person } = k;
  const S = require('./scenery.js')(k), X = S.colours, INK = X.INK;
  const st = (w, col) => ` stroke="${col || INK}" stroke-width="${w || 6}" stroke-linejoin="round" stroke-linecap="round"`;
  /* red, white and blue smoke behind a traced formation that flies to the left */
  function smoke(name, ang, len) {
    const a = aircraft(name), cols = [C.red, C.white, C.blue, C.white, C.red];
    return a.parts.slice().sort((p, q) => p[1] - q[1]).map((b, i) => `<path d="M0-13L${len || 2600}-46V46L0 13Z" transform="translate(${r1(b[2] - 40)} ${r1(b[1] + (b[3] - b[1]) * 0.36)}) rotate(${ang == null ? -17 : ang})" fill="${cols[i % 5]}"/>`).join('');
  }
  const SHOWS = [];
  let G = 'feature';   /* which part of the gallery the next shows go in: feature, sea, air or estate */
  const add = s => SHOWS.push(Object.assign({ group: G }, s));

  /* ================= feature shows (facts from each show's page on this site) ================= */
  add({ slug: 'duxford', name: ['DUXFORD'], sub: 'IWM Duxford, Cambridgeshire. May to October 2027.', pose: 'hello', from: 'camping-layout/duxford.html',
    tips: ['The two big air shows need a parking permit. Book early.', 'Big shows run a free shuttle from Cambridge station.', 'Every ticket also gets you into the museum hangars.', 'At the big shows, walk the flightline in the morning.'],
    scene: () => S.sky('day') + S.clouds(4, 3) + S.trees(3, 612) + S.hangar(30, 300, 190, 692, '#DDE7EC', C.glass) + S.gabled(372, 150, 150, 692, X.BRICK, 3) + S.control(900, 692, 0.5) + S.land(686, C.tealDk, 10) + S.stripes(690) + S.fence(772, 30),
    ac: { name: 'b17', x: 490, y: 300, w: 700, rot: -4 } });

  add({ slug: 'shuttleworth', name: ['SHUTTLEWORTH'], sub: 'Old Warden, Bedfordshire. Seven air shows in 2027.', pose: 'hello', from: 'camping-layout/shuttleworth.html',
    tips: ['Walk the hangars first. Most of what you see flies later.', 'Stay late. The Edwardian aircraft fly on calm evenings.', 'No car? A shuttle bus runs from Biggleswade station.', 'Parking is free, and under 18s go free at most shows.'],
    scene: () => S.sky('gold') + S.sun(770, 592, 96) + S.trees(8, 640) + S.shed(70, 170, 84) + S.shed(250, 150, 72) + S.shed(410, 130, 62) + S.windsock(608, 690, 130) + S.land(690, C.tealDk, 6) + `<path d="M0 716Q500 690 1000 726V830H0Z" fill="${C.teal}" opacity=".28"/>` + S.fence(770, 50),
    ac: { name: 'hurricane', x: 470, y: 296, w: 590, rot: -6 } });

  add({ slug: 'midlands-air-festival', name: ['MIDLANDS', 'AIR FESTIVAL'], sub: 'Ragley Hall, Warwickshire. 4 to 6 June 2027.', pose: 'cheer', from: 'camping-layout/midlands.html',
    tips: ['Balloons at dawn and dusk, aircraft in the afternoon.', 'Standard parking is free and included with your ticket.', 'Tickets are advance only. None are sold on the gate.', 'Staying for Friday Nightfire? Bring a torch.'],
    scene: () => S.sky('dawn') + S.sun(210, 560, 80) + S.trees(5, 590, C.tealDk, 18) + S.house(520, 606, 400, 'palladian') + S.land(600, C.tealDk, 60) + S.lake(676, 40) + S.land(724, '#0B4F4B', 14) + S.balloon(150, 210, 0.95, [C.red, C.yellow, C.red]) + S.balloon(850, 250, 0.85, [C.blue, C.cream, C.teal]) + S.balloon(300, 400, 0.5, [C.teal, C.cream, C.teal]) + S.balloon(700, 420, 0.42, [C.yellow, C.red, C.yellow]) + S.balloon(905, 470, 0.34, [C.purple, C.cream, C.purple]),
    ac: { name: 'biplane', x: 520, y: 250, w: 250, rot: 8 } });

  add({ slug: 'raf-cosford', name: ['THE RAF', 'AIR SHOW'], sub: 'RAF Cosford, Shropshire. 13 June 2027.', pose: 'marshal', from: 'camping-layout/cosford.html',
    tips: ['The station is under 300 metres from the entrance.', 'Parking on the airfield is included in your ticket.', 'Nothing is sold at the gate, so book tickets early.', 'Under 16s go free with a paying adult.'],
    scene: () => S.sky('blue') + S.clouds(6, 3) + S.trees(2, 620) + S.hangar(40, 230, 150, 690) + S.hangar(286, 230, 150, 690) + `<path d="M560 690L600 560 820 520 880 690Z" fill="#C7D2DA"${st(6)}/><path d="M600 560L700 690M820 520L760 690" stroke="${INK}" stroke-width="4" opacity=".4"/>` + S.control(940, 690, 0.5) + S.land(686, C.tealDk, 6) + S.runway(716),
    ac: { name: 'typhoon', x: 480, y: 300, w: 600, rot: 2 } });

  add({ slug: 'headcorn', name: ['HEADCORN'], sub: 'Headcorn Aerodrome, Kent. 26 to 27 June 2027.', pose: 'point', from: 'camping-layout/headcorn.html',
    tips: ['Parking is free on grass, with no booking needed.', 'No sales on the gate. Every ticket is booked ahead.', 'Headcorn station is about 1.5 miles away.', 'Walk away from the hangars for a quieter spot.'],
    scene: () => S.sky('day') + S.clouds(9, 3) + S.trees(11, 628) + S.oast(790, 692, 0.9) + S.shed(70, 170, 70) + S.shed(256, 140, 60) + S.windsock(470, 690, 120) + S.land(686, C.tealDk, 8) + S.stripes(690) + S.fence(772, 30),
    ac: { name: 'thunderbolt', x: 470, y: 300, w: 640, rot: -5 } });

  add({ slug: 'riat', name: ['ROYAL INTERNATIONAL', 'AIR TATTOO'], sub: 'MOD Boscombe Down, Wiltshire. 16 to 18 July 2027.', pose: 'map', from: 'camping-layout/riat.html and big-guide-to-riat/',
    tips: ['The show is moving from Fairford to Boscombe Down.', 'Under 18s go free with a ticket holding adult.', 'Wait for the transport plan before you book travel.'],
    scene: () => S.sky('blue') + S.clouds(12, 4) + S.downs(640, '#3F8F6B') + S.hangar(60, 280, 150, 690) + S.hangar(360, 280, 150, 690) + S.control(800, 690, 0.55) + S.land(686, C.tealDk, 4) + S.runway(712),
    ac: { name: 'danishf16', x: 480, y: 290, w: 620, rot: -6 } });

  add({ slug: 'eastbourne', name: ['EASTBOURNE'], sub: 'Airbourne, East Sussex. 12 to 15 August 2027.', pose: 'sun', from: 'camping-layout/eastbourne.html',
    tips: ['Free to watch from the beach, the prom or the lawns.', 'The station is a 10 to 15 minute walk away.', 'The seafront road is closed, so come by train or bus.', 'Thursday and Friday are usually the quieter days.'],
    scene: () => S.sky('day') + S.clouds(14, 2) + S.sea(486) + S.headland(1, 612, 380, 190, C.tealDk, X.CHALK) + S.lighthouse(590, 616, 92, { bands: C.red }) + S.pier(-10, 400, 556, { pav: 1, dome: 1, roof: C.yellow, mid: 120, legs: 80 }) + S.beach(650, X.SHINGLE) + S.land(736, C.tealDk, 14),
    ac: { name: 'reds', x: 400, y: 250, w: 380, rot: 11, before: () => smoke('reds') } });

  add({ slug: 'clacton', name: ['CLACTON'], sub: 'Clacton Airshow, Essex. 26 to 27 August 2027.', pose: 'hello', from: 'camping-layout/clacton.html',
    tips: ['Free to watch from anywhere along the seafront.', 'Use the Park and Ride from Clacton Shopping Village.', 'The station is about a 15 minute walk from the seafront.', 'Quieter by the Martello Tower, with room for chairs.'],
    scene: () => S.sky('day') + S.clouds(16, 3) + S.sea(486) + [90, 170, 250, 330].map(x => `<path d="M${x} 486V444M${x} 444l-16-10M${x} 444l16-10M${x} 444v18" stroke="${C.white}" stroke-width="4" stroke-linecap="round"/>`).join('') + S.pier(520, 1010, 556, { legs: 84 }) + S.wheel(860, 470, 74) + `<path d="M640 556L662 430H690L712 556Z" fill="${C.cream}"${st(6)}/><path d="M650 520H702M656 484H696M660 452H692" stroke="${C.red}" stroke-width="10"/><path d="M660 430L676 404 692 430Z" fill="${C.red}"${st(5)}/>` + S.beach(650) + [140, 380, 620].map(x => `<path d="M${x} 652L${x - 30} 730" stroke="${INK}" stroke-width="8" stroke-linecap="round" opacity=".55"/>`).join('') + S.land(730, C.tealDk, 30) + `<path d="M60 742Q60 690 130 690T200 742Z" fill="${X.STONE_DK}"${st(6)}/><rect x="118" y="716" width="24" height="26" fill="${INK}" opacity=".6"/>`,
    ac: { name: 'pair', x: 400, y: 250, w: 640, rot: -4 } });

  add({ slug: 'little-gransden', name: ['LITTLE GRANSDEN'], sub: 'Air & Car Show, Cambridgeshire. 29 August 2027.', pose: 'cheer', from: 'camping-layout/gransden.html',
    tips: ['Walk the car lines first. Over 300 cars and bikes.', 'Every ticket helps children’s charities.', 'Nearest stations are St Neots and Sandy, by taxi.', 'Dogs are welcome on a lead.'],
    scene: () => S.sky('day') + S.clouds(18, 3) + S.trees(21, 620) + S.shed(60, 170, 70) + S.marquee(560, 690, 330) + S.windsock(470, 690, 120) + S.land(686, C.tealDk, 8) + S.stripes(690) + S.car(170, 764, 0.9, C.red) + S.car(410, 764, 0.9, C.cream) + S.car(650, 764, 0.9, C.blueLt) + S.car(880, 764, 0.9, C.yellow) + S.bunting(52, 34, 1),
    ac: { name: 'extra', x: 500, y: 320, w: 600, rot: -8 } });

  add({ slug: 'ayr', name: ['INTERNATIONAL', 'AYR SHOW'], sub: 'Ayr seafront, South Ayrshire. 3 to 4 September 2027.', pose: 'hello', from: 'camping-layout/ayr.html',
    tips: ['Free to watch, with no gates and no tickets.', 'Ayr station is under a mile from the Low Green.', 'The beach is closed on show days. Use the Esplanade.', 'Driving? Official car parks must be booked ahead.'],
    scene: () => S.sky('dusk') + S.stars(3, 16) + S.sun(700, 600, 70) + S.hills(604, [[150, 150, 110], [300, 230, 100], [430, 170, 110], [560, 90, 120]], '#2A2350') + S.sea(600, ['#6950A1', '#4A3D7A', '#2A2350']) + S.beach(672, '#C9A27A') + S.land(730, '#0B4F4B', 12) + S.house(820, 742, 240, 'towers', C.cream),
    ac: { name: 'f16', x: 450, y: 270, w: 580, rot: 4 } });

  add({ slug: 'wales-national-airshow', name: ['WALES NATIONAL', 'AIRSHOW'], sub: 'Swansea Bay. July 2027, dates to be confirmed.', pose: 'sun', from: 'camping-layout/wales.html',
    tips: ['Free to watch from the promenade and the beach.', 'Seafront roads close. Use the Fabian Way Park and Ride.', 'Check the tide times. High tide leaves far less beach.', 'More room west of the Cenotaph, towards Brynmill Lane.'],
    scene: () => S.sky('day') + S.clouds(22, 3) + S.sea(486) + S.headland(1, 560, 420, 150, C.tealDk) + `<path d="M470 566Q500 520 540 566Z" fill="${C.tealDk}"/><path d="M380 568Q404 536 436 568Z" fill="${C.tealDk}"/>` + S.lighthouse(404, 542, 56, { cap: C.navy }) + S.beach(640) + S.land(742, C.tealDk, 16) + `<rect x="120" y="640" width="26" height="110" fill="${X.STONE}"${st(6)}/><path d="M112 640H154L133 606Z" fill="${X.STONE}"${st(6)}/>`,
    ac: { name: 'chinook', x: 420, y: 260, w: 420, rot: -4 } });

  add({ slug: 'blackpool', name: ['BLACKPOOL'], sub: 'Blackpool seafront, Lancashire. August 2027, date to come.', pose: 'cheer', from: 'camping-layout/blackpool.html',
    tips: ['Free to watch, with no tickets and no gates.', 'Blackpool North station is about 15 minutes on foot.', 'The beach by the Tower closes. Go south of Central Pier.', 'Much quieter at North Shore, towards Gynn Square.'],
    scene: () => S.sky('day') + S.clouds(24, 2) + S.terrace(300, 600, 12, 1) + S.tower(640, 600, 430) + S.wheel(140, 520, 66) + `<rect y="596" width="1000" height="40" fill="${X.STONE_DK}"/><rect y="596" width="1000" height="8" fill="${INK}" opacity=".35"/>` + `<rect x="330" y="560" width="170" height="38" rx="8" fill="${C.cream}"${st(6)}/><rect x="330" y="578" width="170" height="20" fill="${C.tealDk}"/><rect x="346" y="566" width="138" height="12" fill="${C.glass}"/>` + S.beach(650) + S.sea(716, [C.teal, '#2C9CA8', C.blue]) + S.pier(700, 1010, 664, { legs: 70, pav: 1, end: 700 }),
    ac: { name: 'redarrow', x: 330, y: 250, w: 250, rot: 12, before: () => `<path d="M40 470L-1700 440V520Z" fill="${C.white}" opacity=".95"/>` } });

  add({ slug: 'southport', name: ['SOUTHPORT'], sub: 'Southport Air Show, Merseyside. August 2027, date to come.', pose: 'tip', from: 'camping-layout/southport.html',
    tips: ['Southport station is about a ten minute walk away.', 'This is a ticketed show, not a free seafront one.', 'Marine Drive closes on show days. Come by train.', 'The sea comes in quickly. Check the tide times.'],
    scene: () => S.sky('day') + S.clouds(26, 3) + `<rect y="520" width="1000" height="40" fill="${C.teal}"/>` + S.tower(120, 522, 60) + `<path d="M0 548Q500 536 1000 552V840H0Z" fill="${X.SAND}"/><path d="M80 590H420M560 620H900M200 700H520" stroke="${C.cream}" stroke-width="6" stroke-linecap="round" opacity=".7"/>` + `<path d="M800 600L850 330 870 600Z" fill="${C.white}"${st(6)}/>` + [0, 1, 2, 3, 4].map(i => `<path d="M${852 - i * 3} ${370 + i * 34}L${720 - i * 26} 600M${854 - i * 3} ${370 + i * 34}L${930 + i * 14} 600" stroke="${C.white}" stroke-width="3"/>`).join('') + S.pier(-10, 1010, 606, { legs: 56, mid: 420 }) + S.land(744, C.tealDk, 10),
    ac: { name: 'a400m', x: 430, y: 260, w: 380, rot: 0 } });

  /* ================= shows without a feature page ================= */
  G = 'sea';
  add({ slug: 'english-riviera', name: ['ENGLISH RIVIERA', 'AIRSHOW'], sub: 'Paignton Green, Devon. 4 to 6 June 2027. Free to watch.', pose: 'sun', from: 'Torbay Council, English Riviera, GWR',
    tips: ['Paignton station is about six minutes away on foot.', 'Trains home are busiest from five until eight.', 'For a quieter view, try Roundham Head or the pier end.'],
    scene: () => S.sky('day') + S.clouds(30, 2) + S.sea(452) + `<path d="M560 452Q700 396 860 420T1000 404V452Z" fill="${C.tealDk}"/>` + S.sail(430, 500, 0.8) + S.sail(700, 540, 1) + S.pier(-10, 460, 536, { pav: 1, mid: 260, end: 190 }) + S.beach(640, X.REDSAND) + S.huts(60, 706, 7) + S.land(758, C.tealDk, 22) + S.palm(846, 786, 1),
    ac: { name: 'spitfire', x: 430, y: 236, w: 430, rot: 12 } });

  G = 'air';
  /* a model flyer with a transmitter */
  const flyer = (x, y, s, fill) => person(x, y, s, fill || INK) + `<rect x="${r1(x - 22 * s)}" y="${r1(y - 130 * s)}" width="${r1(44 * s)}" height="${r1(28 * s)}" rx="${r1(6 * s)}" fill="${C.cream}"${st(Math.max(3, 5 * s))}/><path d="M${r1(x + 10 * s)} ${r1(y - 130 * s)}L${r1(x + 26 * s)} ${r1(y - 190 * s)}" stroke="${INK}" stroke-width="${Math.max(2, 4 * s)}"/>`;
  /* a 1930s clubhouse: long, low and white, with rounded ends */
  const deco = (x, base, w) => `<rect x="${x - w / 2}" y="${base - 70}" width="${w}" height="70" rx="34" fill="${C.white}"${st(6)}/><rect x="${x - w * 0.16}" y="${base - 124}" width="${w * 0.32}" height="124" fill="${C.white}"${st(6)}/><rect x="${x - w * 0.16 - 8}" y="${base - 132}" width="${w * 0.32 + 16}" height="12" fill="${C.teal}"${st(5)}/><rect x="${x - w * 0.42}" y="${base - 50}" width="${w * 0.22}" height="18" rx="9" fill="${C.glass}"${st(4)}/><rect x="${x + w * 0.2}" y="${base - 50}" width="${w * 0.22}" height="18" rx="9" fill="${C.glass}"${st(4)}/><rect x="${x - w * 0.1}" y="${base - 104}" width="${w * 0.2}" height="20" fill="${C.glass}"${st(4)}/><rect x="${x - 14}" y="${base - 44}" width="28" height="44" fill="${INK}" opacity=".6"/><rect x="${x - 3}" y="${base - 190}" width="6" height="60" fill="${INK}"/><path d="M${x + 3} ${base - 190}h44l-10 12 10 12h-44Z" fill="${C.red}"/>`;

  add({ slug: 'east-kirkby', name: ['EAST KIRKBY'], sub: 'Lincolnshire Aviation Heritage Centre. Summer 2027, date to come.', pose: 'point', from: 'Lincolnshire Aviation Heritage Centre',
    tips: ['Lancaster Just Jane taxis but does not fly. Stay for it.', 'Book ahead. Tickets are capped and it has sold out.', 'Bring a chair. The site only has about 700 seats.'],
    scene: () => S.sky('day') + S.clouds(41, 4) + S.trees(42, 640, C.tealDk, 26) + S.hangar(60, 330, 170, 692, '#5F6B3A') + S.watch(560, 692, 1) + S.windsock(800, 690, 130) + S.land(686, C.tealDk, 4) + S.stripes(690) + S.fence(772, 26),
    ac: { name: 'spitfire', x: 480, y: 290, w: 460, rot: 10 } });

  add({ slug: 'rochester-airport', name: ['ROCHESTER', 'AIRPORT AIRSHOW'], sub: 'Rochester Airport, Kent. 14 to 15 August 2027.', pose: 'hello', from: 'Rochester Airport',
    tips: ['Book parking ahead. Last time spaces were limited.', 'No car? Arriva bus 101 from Chatham passes the airport.', 'By road it is close to M2 junction 3 and the A229.'],
    scene: () => S.sky('day') + S.clouds(43, 3) + S.trees(44, 628) + S.wheel(820, 590, 80) + S.shed(60, 220, 96) + S.marquee(330, 690, 240) + S.windsock(640, 690, 120) + S.land(686, C.tealDk, 8) + S.stripes(690) + S.fence(772, 30) + S.bunting(52, 34, 2),
    ac: { name: 'stearman', x: 440, y: 300, w: 560, rot: -4 } });

  add({ slug: 'aero-legends-battle-of-britain', name: ['BATTLE OF BRITAIN', 'AIRSHOW'], sub: 'Aero Legends, Kent. Date and venue for 2027 to come.', pose: 'map', from: 'Kent press coverage of the 2026 show',
    tips: ['It has left Headcorn. Check the venue before you travel.', 'Buy ahead. No tickets were sold on the gate last time.', 'Expect a 1940s feel, with military vehicles and music.'],
    scene: () => S.sky('gold') + S.sun(800, 590, 80) + S.trees(46, 636) + S.land(686, C.tealDk, 8) + S.stripes(690) + S.tent(120, 740, 1) + S.tent(250, 748, 0.8) + S.tank(560, 762, 0.9) + S.tent(850, 744, 1) + S.bunting(52, 34, 0),
    ac: { name: 'pair', x: 470, y: 290, w: 660, rot: -4 } });

  add({ slug: 'elvington-large-model-airshow', name: ['ELVINGTON'], sub: 'Large Model Association Airshow, York. 7 to 8 August 2027.', pose: 'tip', from: 'Large Model Association',
    tips: ['These are giant radio controlled models, not full size.', 'The gate is card only, and booking early costs less.', 'You can camp on site and watch the night flying.', 'Show tickets get money off the air museum next door.'],
    scene: () => S.sky('blue') + S.clouds(48, 3) + S.trees(49, 640, C.tealDk, 26) + S.watch(170, 692, 0.9) + S.hangar(620, 300, 150, 692) + S.land(686, C.tealDk, 4) + S.runway(704) + flyer(250, 766, 0.56) + flyer(330, 766, 0.5, C.navy2) + flyer(760, 766, 0.56),
    ac: { name: 'lancaster', x: 540, y: 420, w: 380, rot: 4 } });

  add({ slug: 'henstridge', name: ['HENSTRIDGE'], sub: 'Wings & Wheels, Somerset. 28 August 2027.', pose: 'cheer', from: 'Henstridge Wings & Wheels',
    tips: ['A fly in, not a display. Visiting aircraft are the show.', 'The air park opens after lunch. Go and meet the pilots.', 'Parking is free, and you can pay on the gate.', 'Dogs are welcome on a lead. Register them on arrival.'],
    scene: () => S.sky('day') + S.clouds(50, 3) + S.downs(650, '#3F8F6B') + S.shed(70, 180, 70) + S.windsock(330, 690, 120) + S.land(686, C.tealDk, 6) + S.runway(704) + S.car(160, 764, 0.9, C.teal) + S.car(400, 764, 0.9, C.red) + S.car(640, 764, 0.9, C.cream) + S.car(870, 764, 0.9, C.yellow),
    ac: { name: 'biplane', x: 560, y: 310, w: 360, rot: 6 } });

  add({ slug: 'laa-rally', name: ['LAA RALLY'], sub: 'Usually Leicester Airport. Date for 2027 to come.', pose: 'hello', from: 'Light Aircraft Association (2026 rally pages)',
    tips: ['A fly in, not a display. Hundreds of light aircraft.', 'Pay extra for airside access to walk the aircraft park.', 'Parking is free. Follow the Rally car park signs.', 'Dogs on leads are welcome, but not in the aircraft park.'],
    scene: () => S.sky('day') + S.clouds(52, 4) + S.trees(53, 636) + S.control(140, 692, 0.6) + S.marquee(300, 690, 420) + S.windsock(820, 690, 130) + S.land(686, C.tealDk, 6) + S.stripes(690) + S.tent(170, 764, 0.7, C.red) + S.tent(300, 764, 0.7, C.yellow) + S.tent(720, 764, 0.7, C.teal) + S.tent(850, 764, 0.7, C.cream),
    ac: { name: 'extra', x: 500, y: 300, w: 600, rot: -6 } });

  add({ group: 'estate', slug: 'icons-of-the-sky', name: ['ICONS OF', 'THE SKY'], sub: 'Longleat, Wiltshire. September 2027.', pose: 'cheer', from: 'Longleat and the BBC guide to the 2026 event',
    tips: ['Hot air balloons share the sky with the aircraft here.', 'It is part of a Longleat day ticket. Book ahead.', 'Balloons go up morning and evening, so stay late.', 'No car? Frome, Warminster or Westbury, then a taxi.'],
    scene: () => S.sky('dawn') + S.sun(800, 566, 80) + S.trees(55, 596, C.tealDk, 18) + S.house(470, 640, 460, 'towers', X.STONE) + S.land(634, C.tealDk, 30) + S.lake(716, 36) + S.balloon(140, 220, 0.9, [C.teal, C.cream, C.teal]) + S.balloon(860, 230, 0.95, [C.red, C.yellow, C.red]) + S.balloon(300, 420, 0.45, [C.yellow, C.red, C.yellow]) + S.balloon(690, 400, 0.5, [C.blue, C.cream, C.blue]) + S.balloon(900, 480, 0.34, [C.purple, C.cream, C.purple]),
    ac: { name: 'spitfire', x: 510, y: 230, w: 300, rot: 8 } });

  add({ slug: 'sywell-classic', name: ['SYWELL CLASSIC'], sub: 'Pistons & Props, Northamptonshire. September 2027.', pose: 'cheer', from: 'Sywell Classic: Pistons & Props',
    tips: ['Racing cars and bikes run on the runway all weekend.', 'Own a classic? Book Pole Position Parking in the show.', 'Parking is free. Bring cash if you pay on the gate.', 'Dogs on leads are fine, but not in the paddock.'],
    scene: () => S.sky('gold') + S.trees(57, 636) + deco(300, 692, 420) + S.windsock(700, 690, 130) + S.land(686, C.tealDk, 4) + `<path d="M-20 730H1020V800H-20Z" fill="#33404D"/>` + S.car(250, 766, 1.1, C.red, true) + S.car(620, 766, 1.1, C.tealDk, true) + S.bales(820, 766, 3),
    ac: { name: 'blenheim', x: 540, y: 290, w: 520, rot: -6 } });

  /* ---------- seaside shows ---------- */
  G = 'sea';
  const islet = (x, y, w, h) => `<path d="M${x - w / 2} ${y}Q${x - w * 0.3} ${y - h} ${x} ${y - h * 0.9}T${x + w / 2} ${y}Z" fill="#6B6257"/>`;
  const stoneArm = (x0, x1, y, h) => `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="${h || 26}" fill="${X.STONE_DK}"${st(5)}/>`;
  const whiteSmoke = `<path d="M40 470L-1700 440V520Z" fill="${C.white}" opacity=".95"/>`;

  add({ slug: 'morecambe', name: ['MORECAMBE'], sub: 'Armed Forces Weekend, Lancashire. 18 to 20 June 2027.', pose: 'marshal', from: 'Lancaster City Council and the 2026 programme',
    tips: ['Morecambe station is about five minutes from the prom.', 'Displays are flown over the bay. Watch from the prom.', 'Saturday is the main day, with the parade and flying.'],
    scene: () => S.sky('day') + S.clouds(61, 3) + S.hills(522, [[130, 110, 120], [300, 170, 110], [460, 120, 120], [640, 150, 120], [830, 100, 130]], '#6F9FB0') + S.sea(516) + stoneArm(560, 1010, 606, 30) + S.lighthouse(620, 606, 78, { cap: C.navy }) + S.beach(660) + S.land(744, C.tealDk, 12) + deco(250, 742, 360),
    ac: { name: 'chinook', x: 470, y: 250, w: 400, rot: -4 } });

  add({ slug: 'scarborough', name: ['SCARBOROUGH'], sub: 'Armed Forces Day, North Yorkshire. 26 June 2027.', pose: 'marshal', from: 'Scarborough Armed Forces Day and the 2026 programme',
    tips: ['Park and ride runs on the day, with a South Bay stop.', 'Foreshore Road and the harbour car parks close all day.', 'South Cliff, above the Spa, has wide views of the bay.'],
    scene: () => S.sky('day') + S.clouds(63, 2) + S.sea(500) + S.headland(-1, 604, 440, 200, C.tealDk, '#B9A98A') + S.castle(170, 408, 0.85) + stoneArm(400, 600, 596, 24) + S.lighthouse(580, 596, 84, { cap: C.navy }) + S.sail(720, 560, 0.9) + S.beach(660) + S.land(744, C.tealDk, 14),
    ac: { name: 'typhoon', x: 560, y: 250, w: 500, rot: 3 } });

  add({ slug: 'withernsea', name: ['WITHERNSEA'], sub: 'Blue Light Weekend, East Yorkshire. 31 July to 1 August 2027.', pose: 'hello', from: 'Blue Light Weekend and past year reports',
    tips: ['No trains here. Buses 75 and X7 run from Hull.', 'Park at Station Road and avoid residential streets.', 'Most of the action is along South Promenade.'],
    scene: () => S.sky('day') + S.clouds(65, 3) + S.lighthouse(760, 600, 330) + S.terrace(40, 600, 15, 1) + `<rect y="596" width="1000" height="40" fill="${X.STONE_DK}"/><rect y="596" width="1000" height="8" fill="${INK}" opacity=".35"/>` + S.gateTowers(330, 640, 1.15) + S.beach(652) + S.sea(716),
    ac: { name: 'hurricane', x: 380, y: 250, w: 480, rot: -6 } });

  add({ slug: 'swanage', name: ['SWANAGE', 'CARNIVAL'], sub: 'Swanage Bay, Dorset. 31 July to 7 August 2027.', pose: 'cheer', from: 'Swanage Carnival',
    tips: ['No mainline station. Use Wareham, then the 40 bus.', 'Or park at Norden and take the steam train in.', 'Air displays are one part of an eight day carnival.', 'Peveril Point and Ballard Down give wide bay views.'],
    scene: () => S.sky('day') + S.clouds(67, 2) + S.sea(486) + S.headland(-1, 596, 360, 150, C.tealDk, X.CHALK) + `<rect x="376" y="536" width="24" height="60" fill="${X.CHALK}"/><rect x="420" y="552" width="16" height="44" fill="${X.CHALK}"/>` + S.pier(620, 1010, 566, { legs: 76 }) + S.sail(520, 560, 0.9, C.red) + S.beach(652) + S.land(742, C.tealDk, 14) + S.bunting(52, 34, 3),
    ac: { name: 'redarrow', x: 520, y: 280, w: 250, rot: 12, before: () => whiteSmoke } });

  add({ slug: 'falmouth-week', name: ['FALMOUTH WEEK'], sub: 'Falmouth, Cornwall. Air display on 11 August 2027.', pose: 'sun', from: 'Falmouth Week visitor information',
    tips: ['On the day, use Falmouth Docks. Falmouth Town is shut.', 'Cliff Road and the seafront close from mid afternoon.', 'Try Pendennis Point, Castle Beach or Gyllyngvase.'],
    scene: () => S.sky('day') + S.clouds(69, 2) + S.sea(486) + S.headland(1, 600, 420, 170, C.tealDk, '#8E8676') + S.castle(820, 432, 0.7) + S.sail(120, 560, 1, C.red) + S.sail(250, 600, 1.2, C.cream) + S.sail(400, 548, 0.8, C.yellow) + S.sail(520, 610, 1.1, C.teal) + S.sail(60, 630, 0.9, C.cream) + S.beach(668) + S.land(748, C.tealDk, 12),
    ac: { name: 'reds', x: 360, y: 250, w: 380, rot: 11, before: () => smoke('reds') } });

  add({ slug: 'whitby-regatta', name: ['WHITBY REGATTA'], sub: 'Whitby harbour, North Yorkshire. 14 to 16 August 2027.', pose: 'hello', from: 'Whitby Regatta and North Yorkshire Council',
    tips: ['Park and ride on the A171 runs to the bus station.', 'Watch from the West Cliff or the harbour piers.', 'Air displays are on one or two of the three days.'],
    scene: () => S.sky('day') + S.clouds(71, 2) + S.sea(500) + S.headland(1, 620, 460, 210, C.tealDk, '#8E8676') + S.abbey(790, 420, 0.9) + S.terrace(620, 640, 7, 0.7) + stoneArm(-10, 300, 600, 24) + S.lighthouse(280, 600, 110, { fill: X.STONE, cap: C.navy }) + stoneArm(380, 520, 630, 22) + S.lighthouse(396, 630, 70, { fill: X.STONE, cap: C.red }) + S.beach(680) + S.land(752, C.tealDk, 10),
    ac: { name: 'lancaster', x: 360, y: 250, w: 520, rot: 2 } });

  add({ slug: 'cromer-carnival', name: ['CROMER', 'CARNIVAL'], sub: 'Cromer seafront, Norfolk. 18 August 2027.', pose: 'cheer', from: 'Cromer Carnival and North Norfolk District Council',
    tips: ['Cromer station is near the town centre and beach.', 'Flying is over the sea by the pier.', 'Park and ride has run from the A148 Holt Road.'],
    scene: () => S.sky('day') + S.clouds(73, 2) + S.sea(500) + `<path d="M-10 610V520Q200 496 420 540L460 610Z" fill="#C9A27A"/><path d="M-10 540V520Q200 496 420 540Q200 520 -10 540Z" fill="${C.tealDk}"/>` + S.church(250, 524, 0.8) + S.terrace(20, 528, 3, 0.6) + S.pier(440, 880, 590, { pav: 1, legs: 80, end: 880 }) + S.beach(668) + [200, 420, 640, 860].map(x => `<path d="M${x} 670L${x - 26} 742" stroke="${INK}" stroke-width="8" stroke-linecap="round" opacity=".5"/>`).join('') + S.land(750, C.tealDk, 12) + S.bunting(52, 34, 4),
    ac: { name: 'biplane', x: 620, y: 290, w: 330, rot: 6 } });

  add({ slug: 'jersey', name: ['JERSEY', 'AIR DISPLAY'], sub: 'St Aubin’s Bay, St Helier. 9 September 2027.', pose: 'sun', from: 'Jersey International Air Display and Visit Jersey',
    tips: ['The bay is a natural amphitheatre with wide views.', 'The display runs from one until five over the bay.', 'Lower Park has the food fair and ground events.'],
    scene: () => S.sky('day') + S.clouds(75, 2) + S.sea(486) + S.headland(-1, 560, 300, 110, C.tealDk) + islet(520, 600, 300, 70) + S.castle(520, 548, 0.8) + S.beach(668) + `<rect y="716" width="1000" height="22" fill="${X.STONE_DK}"/>` + S.land(736, C.tealDk, 6) + S.palm(880, 790, 0.9),
    ac: { name: 'rafale', x: 500, y: 260, w: 480, rot: -6 } });

  add({ slug: 'guernsey', name: ['GUERNSEY', 'AIR DISPLAY'], sub: 'St Peter Port, Guernsey. Date for 2027 to come.', pose: 'hello', from: 'Guernsey Air Display (2025 and 2026 events)',
    tips: ['Recent displays have been in the early evening.', 'Flying is over St Peter Port harbour and seafront.', 'Crown Pier has had the food and drink village.'],
    scene: () => S.sky('dusk') + S.stars(7, 14) + S.sea(560, ['#6950A1', '#4A3D7A', '#2A2350']) + islet(760, 640, 260, 60) + S.castle(760, 596, 0.8, '#B9A98A') + stoneArm(300, 660, 640, 20) + S.lighthouse(310, 640, 70, { fill: X.STONE, cap: C.red }) + S.sail(480, 690, 0.9) + S.sail(180, 700, 1) + S.land(748, '#0B4F4B', 8) + S.terrace(40, 760, 5, 0.9),
    ac: { name: 'blenheim', x: 470, y: 270, w: 500, rot: -5 } });

  add({ slug: 'lyme-regis', name: ['LYME REGIS', 'LIFEBOAT WEEK'], sub: 'Lyme Regis, Dorset. August 2027.', pose: 'tip', from: 'Lyme Regis Town Council and past lifeboat weeks',
    tips: ['No station here. Buses run from Axminster station.', 'Park and ride runs from Charmouth Road in summer.', 'Flying is a small part of a nine day lifeboat week.'],
    scene: () => S.sky('day') + S.clouds(79, 2) + S.sea(486) + S.headland(1, 600, 440, 190, C.tealDk, '#9A9488') + `<path d="M-10 640Q260 640 420 590Q520 556 560 500" fill="none" stroke="${INK}" stroke-width="44" stroke-linecap="round"/><path d="M-10 640Q260 640 420 590Q520 556 560 500" fill="none" stroke="${X.STONE_DK}" stroke-width="32" stroke-linecap="round"/>` + S.lifeboat(300, 590, 1) + S.sail(150, 600, 0.8) + S.beach(680, X.SHINGLE) + S.land(752, C.tealDk, 10),
    ac: { name: 'swordfish', x: 440, y: 260, w: 520, rot: 0 } });

  add({ slug: 'sidmouth-regatta', name: ['SIDMOUTH', 'REGATTA'], sub: 'Sidmouth seafront, Devon. 27 to 29 August 2027.', pose: 'sun', from: 'Sidmouth Town Council and Visit Sidmouth',
    tips: ['No station in Sidmouth. Buses run from Exeter.', 'The Esplanade closes to traffic from midday to nine.', 'Connaught Gardens gives a higher view of the bay.', 'Flying has been on the Friday afternoon.'],
    scene: () => S.sky('day') + S.clouds(81, 2) + S.sea(500) + S.headland(1, 640, 330, 250, C.tealDk, X.REDSAND) + S.headland(-1, 640, 280, 200, C.tealDk, X.REDSAND) + S.terrace(300, 650, 7, 0.75) + S.beach(668, X.SHINGLE) + S.land(752, C.tealDk, 8) + S.sail(520, 560, 0.9),
    ac: { name: 'pair', x: 500, y: 250, w: 560, rot: -4 } });

  add({ slug: 'weymouth', name: ['WEYMOUTH', 'AIR FESTIVAL'], sub: 'Weymouth seafront, Dorset. Proposed for August 2027.', pose: 'map', from: 'Organiser statements, Weymouth Town Council and First Bus',
    tips: ['This is still a proposal. Check before you travel.', 'Weymouth station is about five minutes from the beach.', 'Park and ride runs from Mount Pleasant to the seafront.'],
    scene: () => S.sky('day') + S.clouds(83, 2) + S.terrace(20, 600, 16, 1) + `<rect y="596" width="1000" height="36" fill="${X.STONE_DK}"/><rect y="596" width="1000" height="8" fill="${INK}" opacity=".35"/>` + S.clock(520, 632, 0.9) + S.beach(648) + S.sea(716) + S.sail(180, 760, 1) + S.sail(820, 764, 0.9, C.red),
    ac: { name: 'typhoon', x: 440, y: 250, w: 480, rot: 3 } });

  /* ---------- country houses, fairs and festivals ---------- */
  G = 'estate';
  add({ slug: 'weston-park', name: ['WESTON PARK'], sub: 'International Model Air Show. 18 to 20 June 2027.', pose: 'tip', from: 'Weston Park International Model Air Show',
    tips: ['Flying starts at ten, so arrive early for a front spot.', 'Bring a camping chair or picnic rug to sit on.', 'The park is on the A5, three miles from M54 junction 3.', 'Saturday has a dusk show with fireworks from 8.30pm.'],
    scene: () => S.sky('day') + S.clouds(85, 3) + S.trees(86, 600, C.tealDk, 18) + S.house(500, 650, 520, 'palladian', '#C97A5A') + S.land(644, C.tealDk, 20) + S.stripes(650) + flyer(180, 764, 0.6) + flyer(270, 766, 0.52, C.navy2) + flyer(820, 764, 0.6),
    ac: { name: 'extra', x: 520, y: 300, w: 420, rot: -8 } });

  add({ slug: 'heveningham-hall', name: ['HEVENINGHAM', 'HALL'], sub: 'Country Fair & Concours, Suffolk. 26 to 27 June 2027.', pose: 'hello', from: 'Heveningham Hall Country Fair',
    tips: ['Concours entry is not included in the fair ticket.', 'Parking is free and dogs on leads are welcome.', 'The flying display has been at 3.30pm on both days.', 'Gates are open from ten until five.'],
    scene: () => S.sky('day') + S.clouds(87, 3) + S.trees(88, 590, C.tealDk, 18) + S.house(500, 650, 600, 'palladian') + S.land(644, C.tealDk, 26) + S.lake(700, 30) + S.land(740, '#0B4F4B', 8) + S.car(200, 764, 0.8, C.red) + S.car(420, 766, 0.8, C.cream) + S.car(640, 766, 0.8, C.tealPale) + S.car(850, 764, 0.8, C.yellow),
    ac: { name: 'swordfish', x: 500, y: 210, w: 480, rot: 0 } });

  add({ slug: 'capel-military-show', name: ['CAPEL', 'MILITARY SHOW'], sub: 'Aldhurst Farm, Surrey. 2 to 4 July 2027.', pose: 'marshal', from: 'Capel Military Show',
    tips: ['The flying is flypasts, so check the timetable first.', 'Parking is free, on grass, and opens at seven.', 'Follow the event signs from the A24, not your sat nav.'],
    scene: () => S.sky('gold') + S.sun(220, 590, 80) + S.downs(650, '#3F8F6B') + S.trees(90, 650) + S.land(690, C.tealDk, 8) + S.stripes(694) + S.tent(110, 742, 1) + S.tent(230, 752, 0.8) + S.tank(520, 764, 1) + S.tent(800, 744, 1) + S.tent(910, 754, 0.8),
    ac: { name: 'spitfire', x: 520, y: 260, w: 440, rot: 10 } });

  add({ slug: 'battle-proms', name: ['BATTLE PROMS'], sub: 'Burghley, Hatfield and Highclere. July 2027.', pose: 'cheer', from: 'Battle Proms',
    tips: ['The Spitfire flies as the orchestra starts playing.', 'Come early for the cavalry and parachute displays.', 'Bring your own chairs, picnic and drinks.', 'Parking is free and the car parks open at 2pm.'],
    scene: () => S.sky('dusk') + S.stars(11, 16) + S.firework(160, 190, 70, C.yellow) + S.firework(860, 240, 60, C.cream) + S.firework(720, 130, 46, C.tealPale) + S.trees(92, 610, '#0B4F4B', 18) + S.house(330, 650, 420, 'towers', X.STONE) + S.land(644, '#0B4F4B', 16) + S.stage(770, 700, 300) + S.cannon(120, 740, 0.9) + S.crowd(93, 782, 26, INK),
    ac: { name: 'spitfire', x: 480, y: 300, w: 420, rot: 12 } });

  add({ slug: 'goodwood-festival-of-speed', name: ['GOODWOOD', 'FESTIVAL OF SPEED'], sub: 'Goodwood Estate, West Sussex. 15 to 18 July 2027.', pose: 'hello', from: 'Goodwood and National Rail',
    tips: ['Air displays are few here. Check the timetable first.', 'Chichester station has a paid shuttle bus to the gate.', 'Parking is free. Follow event signs, not your sat nav.'],
    scene: () => S.sky('day') + S.clouds(95, 3) + S.downs(620, '#3F8F6B') + S.trees(96, 610, C.tealDk, 18) + S.house(480, 650, 440, 'palladian') + [260, 700].map(x => `<rect x="${x - 26}" y="560" width="52" height="90" fill="${X.STONE}"${st(6)}/><path d="M${x - 30} 560Q${x} 514 ${x + 30} 560Z" fill="${C.teal}"${st(5)}/>`).join('') + S.land(644, C.tealDk, 12) + `<path d="M-20 720Q500 690 1020 726V790H-20Z" fill="#33404D"/>` + S.bales(40, 716, 4) + S.bales(700, 718, 4) + S.car(470, 772, 1.1, C.red, true),
    ac: { name: 'f35', x: 500, y: 280, w: 500, rot: -4 } });

  add({ slug: 'goodwood-revival', name: ['GOODWOOD', 'REVIVAL'], sub: 'Goodwood Motor Circuit. 17 to 19 September 2027.', pose: 'hello', from: 'Goodwood and National Rail',
    tips: ['Tickets are advance only. None are sold on the day.', 'Period dress is optional, but most visitors wear it.', 'Wartime fighters have flown early each morning.', 'Chichester station has a paid shuttle. Parking is free.'],
    scene: () => S.sky('gold') + S.sun(790, 590, 80) + S.downs(640, '#3F8F6B') + S.watch(190, 692, 0.9) + S.nissen(420, 150, 692) + S.land(686, C.tealDk, 4) + `<path d="M-20 716H1020V790H-20Z" fill="#33404D"/>` + Array.from({ length: 13 }, (_, i) => `<rect x="${i * 80 - 10}" y="708" width="40" height="10" fill="${i % 2 ? C.red : C.white}"/><rect x="${i * 80 + 30}" y="708" width="40" height="10" fill="${i % 2 ? C.white : C.red}"/>`).join('') + S.car(280, 772, 1.1, C.tealDk, true) + S.car(680, 772, 1.1, C.red, true) + S.bunting(52, 34, 0),
    ac: { name: 'hurricane', x: 540, y: 290, w: 520, rot: -6 } });

  add({ slug: 'bristol-balloon-fiesta', name: ['BRISTOL', 'BALLOON FIESTA'], sub: 'Ashton Court Estate, Bristol. 13 to 15 August 2027.', pose: 'cheer', from: 'Bristol International Balloon Fiesta',
    tips: ['Mass ascents are at about 6am and 6pm, weather allowing.', 'Night glows are on Friday and Saturday evenings.', 'Entry is free, but parking must be booked in advance.', 'Walk in over Clifton Suspension Bridge or Festival Way.'],
    scene: () => S.sky('dawn') + S.sun(500, 600, 90) + S.balloon(170, 180, 1.05, [C.red, C.yellow, C.red]) + S.balloon(520, 230, 1.2, [C.blue, C.cream, C.teal]) + S.balloon(850, 170, 0.95, [C.teal, C.cream, C.teal]) + S.balloon(330, 400, 0.55, [C.yellow, C.red, C.yellow]) + S.balloon(720, 390, 0.6, [C.purple, C.cream, C.purple]) + S.balloon(60, 440, 0.4, [C.cream, C.red, C.cream]) + S.balloon(940, 420, 0.42, [C.red, C.cream, C.blue]) + S.headland(-1, 800, 300, 210, '#3F6B4F', '#B9A98A') + S.headland(1, 800, 300, 210, '#3F6B4F', '#B9A98A') + S.bridge(610) + `<rect y="770" width="1000" height="40" fill="${C.teal}"/>` });

  add({ slug: 'military-odyssey', name: ['MILITARY', 'ODYSSEY'], sub: 'Kent Showground, Detling. 28 to 30 August 2027.', pose: 'marshal', from: 'Military Odyssey',
    tips: ['Flying is not confirmed for 2027. Check before you go.', 'Arena displays run from 10.30am to about 3.30pm.', 'Parking is free. Leave the M20 at junction 7.', 'No bus serves the showground, so plan to drive.'],
    scene: () => S.sky('day') + S.clouds(99, 4) + S.downs(640, '#3F8F6B') + S.trees(100, 650) + S.land(690, C.tealDk, 8) + S.stripes(694) + S.tent(100, 730, 0.9, C.cream) + S.tent(210, 738, 0.8) + S.tent(320, 730, 0.9, C.red) + S.tank(600, 764, 1.05) + S.tank(860, 740, 0.7, '#7A6A45') + `<path d="M770 640q30-40 70-20t70-30" fill="none" stroke="${C.white}" stroke-width="16" stroke-linecap="round" opacity=".8"/>` + S.bunting(52, 34, 1) });

  add({ slug: 'chatsworth-country-fair', name: ['CHATSWORTH', 'COUNTRY FAIR'], sub: 'Chatsworth House, Derbyshire. 3 to 5 September 2027.', pose: 'hello', from: 'Chatsworth',
    tips: ['Parking is free. Your ticket also covers the house.', 'Balloons fly at 6am and early evening, weather allowing.', 'Flying here is modest. Expect flypasts and parachutes.'],
    scene: () => S.sky('gold') + S.hills(640, [[180, 150, 200], [520, 190, 220], [860, 150, 200]], '#3F6B4F') + S.house(400, 660, 460, 'palladian', '#E3C98A') + S.marquee(700, 660, 250) + S.land(654, C.tealDk, 10) + S.lake(712, 34) + `<path d="M330 700H670V720H330Z" fill="${X.STONE}"${st(6)}/>` + [380, 480, 580].map(x => `<path d="M${x} 748V728Q${x + 20} 712 ${x + 40} 728V748" fill="${C.teal}"${st(5)}/>`).join('') + `<rect x="330" y="718" width="340" height="12" fill="${X.STONE}"${st(5)}/>` + S.balloon(170, 240, 0.8, [C.red, C.yellow, C.red]) + S.balloon(880, 300, 0.6, [C.teal, C.cream, C.teal]),
    ac: { name: 'stearman', x: 540, y: 250, w: 420, rot: -4 } });

  /* ---------- smaller airfields ---------- */
  G = 'air';
  add({ slug: 'abingdon', name: ['ABINGDON'], sub: 'Air & Country Show, Oxfordshire. 12 June 2027.', pose: 'hello', from: 'Abingdon Air & Country Show',
    tips: ['It is a country show now. Expect flypasts, not displays.', 'Take the A415 off the A34. Follow Dalton Barracks signs.', 'On foot, use the Faringdon Road gate. Allow 15 minutes.', 'Dogs are welcome but must stay on a lead at all times.'],
    scene: () => S.sky('day') + S.clouds(103, 3) + S.trees(104, 632) + S.hangar(50, 260, 150, 692) + S.marquee(380, 690, 330) + S.windsock(800, 690, 130) + S.land(686, C.tealDk, 6) + S.stripes(690) + S.car(170, 764, 0.9, C.cream) + S.car(420, 766, 0.9, C.red) + S.car(670, 766, 0.9, C.tealPale) + S.car(890, 764, 0.9, C.blueLt) + S.bunting(52, 34, 2),
    ac: { name: 'a400m', x: 520, y: 270, w: 330, rot: 0 } });

  add({ slug: 'wallop-wheels-and-wings', name: ['WALLOP', 'WHEELS & WINGS'], sub: 'Army Flying Museum, Hampshire. 10 July 2027.', pose: 'point', from: 'Army Flying Museum',
    tips: ['No dogs. It is a live airfield, so assistance dogs only.', 'Book ahead. It has sold out before the day.', 'The museum is shut on the day. Entry is a booked extra.', 'No car? Buses from Andover stop outside the museum.'],
    scene: () => S.sky('day') + S.clouds(105, 3) + S.downs(650, '#3F8F6B') + S.hangar(60, 300, 150, 692, '#5F6B3A') + S.hangar(380, 220, 120, 692, '#8FA3B0') + S.windsock(700, 690, 130) + S.land(686, C.tealDk, 4) + S.stripes(690) + S.car(200, 764, 0.9, C.red) + S.car(470, 766, 0.9, C.yellow) + S.car(740, 766, 0.9, C.cream),
    ac: { name: 'apache', x: 560, y: 290, w: 520, rot: -3 } });

  add({ slug: 'breighton', name: ['BREIGHTON'], sub: 'G-George 1940s event, East Yorkshire. 14 August 2027.', pose: 'hello', from: 'Breighton Aerodrome',
    tips: ['Named after a Lancaster that flew from here in the war.', 'Spot the original T2 hangar north of the grass runway.', 'Expect reenactors and military vehicles on the ground.'],
    scene: () => S.sky('gold') + S.sun(820, 590, 80) + S.trees(108, 640, C.tealDk, 26) + S.hangar(60, 340, 180, 692, '#3A4450') + S.shed(450, 150, 64) + S.windsock(680, 690, 120) + S.land(686, C.tealDk, 4) + S.stripes(690) + S.tent(180, 760, 0.8) + S.tent(300, 764, 0.7, C.cream) + S.car(640, 766, 0.9, X.OLIVE) + S.bunting(52, 34, 0),
    ac: { name: 'lancaster', x: 520, y: 280, w: 620, rot: 2 } });

  add({ slug: 'sleap-1940s-weekender', name: ['SLEAP 1940s', 'WEEKENDER'], sub: 'Sleap Airfield, Shropshire. 14 to 15 August 2027.', pose: 'cheer', from: 'Sleap 1940s Weekender',
    tips: ['More than flying. Expect a battle skirmish and vehicles.', 'Nearest stations are Wem and Yorton. You need a taxi.', 'The Saturday big band dance needs a separate ticket.'],
    scene: () => S.sky('day') + S.clouds(109, 3) + S.hills(650, [[160, 100, 160], [420, 140, 180], [760, 110, 180]], '#6F9FB0') + S.trees(110, 656, C.tealDk, 24) + S.watch(190, 694, 0.95) + S.nissen(420, 150, 694) + S.marquee(620, 692, 230) + S.land(688, C.tealDk, 4) + S.runway(706) + S.tank(700, 772, 0.8) + S.bunting(52, 34, 3),
    ac: { name: 'spitfire', x: 520, y: 270, w: 440, rot: 10 } });

  add({ slug: 'the-victory-show', name: ['THE VICTORY', 'SHOW'], sub: 'Foxlands Farm, Cosby, Leicestershire. 3 to 5 September 2027.', pose: 'marshal', from: 'The Victory Show',
    tips: ['The air display follows the afternoon battle. Stay on.', 'Cars in some car parks are off limits during the flying.', 'Dogs on leads are fine. Expect bangs with no warning.', 'It is a family farm. Expect uneven fields underfoot.'],
    scene: () => S.sky('gold') + S.trees(112, 640) + S.land(686, C.tealDk, 8) + S.stripes(690) + `<path d="M120 650q30-50 80-26t80-40" fill="none" stroke="${C.white}" stroke-width="18" stroke-linecap="round" opacity=".8"/>` + S.tent(120, 740, 1) + S.tent(240, 750, 0.8, C.cream) + S.tank(520, 766, 1) + S.tank(840, 744, 0.75, '#7A6A45'),
    ac: { name: 'thunderbolt', x: 500, y: 290, w: 620, rot: -5 } });

  add({ slug: 'popham-model-show', name: ['POPHAM', 'MODEL SHOW'], sub: 'Popham Airfield, Hampshire. 8 to 9 May 2027.', pose: 'tip', from: 'Popham Airfield',
    tips: ['No car? Micheldever station is a 15 minute walk away.', 'Put Popham Airfield in the sat nav, not the postcode.', 'One ticket covers both days. Booking early costs less.', 'Full size aircraft are grounded. Models have the runway.'],
    scene: () => S.sky('day') + S.clouds(113, 3) + S.downs(650, '#3F8F6B') + S.trees(114, 652) + S.shed(70, 170, 66) + S.marquee(300, 690, 240) + S.windsock(640, 690, 120) + S.land(686, C.tealDk, 6) + S.stripes(690) + flyer(200, 764, 0.6) + flyer(760, 764, 0.6, C.navy2) + flyer(850, 766, 0.5),
    ac: { name: 'extra', x: 500, y: 330, w: 400, rot: -8 } });

  add({ slug: 'stow-maries', name: ['STOW MARIES'], sub: 'Great War Aerodrome, Essex. 23 May and 15 August 2027.', pose: 'point', from: 'Stow Maries Great War Aerodrome',
    tips: ['Book ahead. Air events here usually sell out.', 'By train, go to South Woodham Ferrers and book a taxi.', 'Do not use the postcode. Sat navs find the wrong gate.', 'Leave time for the original Great War buildings.'],
    scene: () => S.sky('gold') + S.sun(800, 590, 80) + S.trees(116, 640) + S.gabled(60, 130, 100, 692, X.BRICK, 4) + S.windsock(660, 690, 120) + S.land(686, C.tealDk, 6) + S.stripes(690) + S.tent(720, 756, 0.9, C.cream) + S.tent(840, 762, 0.8, C.cream) + S.fence(772, 26),
    ac: { name: 'stearman', x: 480, y: 290, w: 560, rot: -4 } });

  add({ slug: 'old-buckenham', name: ['OLD BUCKENHAM'], sub: 'Norfolk. No airshow in 2027. Back in 2028.', pose: 'oops', from: 'Old Buckenham Airshow',
    tips: ['Two museums on site tell the airfield’s wartime story.', 'Ignore the sat nav. Follow the yellow signs off the A11.', 'Do not drive through Attleborough. It jams on show days.'],
    scene: () => S.sky('blue') + S.clouds(117, 4) + S.trees(118, 644, C.tealDk, 26) + S.nissen(80, 190, 692) + S.shed(320, 160, 66) + S.windsock(560, 690, 130) + S.land(686, C.tealDk, 4) + S.runway(708),
    ac: { name: 'b17', x: 500, y: 290, w: 680, rot: -4 } });

  add({ slug: 'north-coates', name: ['NORTH COATES'], sub: 'Wings & Wheels, Lincolnshire. 17 to 18 July 2027.', pose: 'hello', from: 'North Coates Flying Club',
    tips: ['It is a fly in, not an air display. Watch the arrivals.', 'Look for the Bloodhound missile in the viewing area.', 'Find the memorial board to the 521 who never returned.'],
    scene: () => S.sky('day') + S.clouds(119, 4) + `<rect y="596" width="1000" height="60" fill="${C.teal}"/>` + S.land(650, '#3F8F6B', 6) + S.hangar(60, 260, 130, 692, '#3A4450') + S.windsock(400, 690, 120) + `<g transform="translate(600 690)"><path d="M-40 0L0-50 40 0Z" fill="${X.OLIVE}"${st(6)}/><g transform="rotate(-38 0 -50)"><rect x="-110" y="-66" width="220" height="30" rx="15" fill="${C.white}"${st(6)}/><path d="M110-51l34-0-34 15Z" fill="${C.red}"${st(5)}/><path d="M-110-66l-26-22v66l26-14Z" fill="${C.white}"${st(5)}/></g></g>` + S.land(686, C.tealDk, 4) + S.stripes(690) + S.car(220, 764, 0.9, C.red) + S.car(800, 764, 0.9, C.cream),
    ac: { name: 'biplane', x: 520, y: 280, w: 340, rot: 6 } });

  /* ---------- the photograph on each poster ----------
     One of Jack's own photos fills the top of the poster. Where he has a photo from the show itself it is used
     (Old Warden, Little Gransden, Duxford, Midlands, RIAT, Cosford and others). A show with no entry here falls
     back to the drawn scene above. None of the Blackpool page photos are used: those are Chris Murgatroyd's,
     and nor is any photo whose source could not be traced to one of Jack's pages. No photo is used twice.
     Each entry is the file and, if the subject is off centre, where to hold the crop (an SVG align word). */
  const A = 'camping-layout/img/', H2 = 'home-img/v2/', Y = 'youtube-img/';
  const PHOTO = {
    'duxford': [A + 'p-5cb447674bcb25.webp'], 'shuttleworth': [A + 'ee7fdc69f7cce9d7.webp'], 'midlands-air-festival': [A + '3baeea0db7b2312e.webp'],
    'raf-cosford': [H2 + 'hero-arrows-cosford23.jpg'], 'headcorn': [A + 'p-258ffc8d6e9ce6.webp'], 'riat': [H2 + 'hero-arrows-riat23.jpg'],
    'eastbourne': [A + '19d94005ffd0de48.webp'], 'clacton': [A + 'p-76ec3c0913b40c.webp'], 'little-gransden': [A + '29db0b2a05f4c004.webp'],
    'ayr': [A + '7278ff14045911d1.webp'], 'wales-national-airshow': [A + 'p-cea698ddd55553.webp'], 'blackpool': [H2 + 'band-arrows.jpg'],
    'southport': [Y + 'a400m-bank.jpg'],
    'english-riviera': [H2 + 'hero-arrows-riat18.jpg'], 'morecambe': [Y + 'raf-c17.jpg'], 'scarborough': [H2 + 'guide-photo-typhoon.jpg'],
    'withernsea': [A + '217e79a0fa7f6267.webp'], 'swanage': [A + '35b53c4d74dbe68c.webp'], 'falmouth-week': ['home-img/day-15.webp'],
    'whitby-regatta': [A + '17ad1039db6346c1.webp'], 'cromer-carnival': [H2 + 'type-military-riat25.jpg'], 'jersey': [A + 'd294837ff443f13e.webp'],
    'guernsey': [A + '2e25b1fa66371c04.webp'], 'lyme-regis': [Y + 'a400m-topside.jpg'], 'sidmouth-regatta': [A + '9a24cdcaaabbb8c7.webp'],
    'weymouth': [H2 + 'hero.jpg'],
    'east-kirkby': [A + 'p-89a4f39e67929e.webp'], 'rochester-airport': [A + 'c845a159c4eba4e4.webp'], 'aero-legends-battle-of-britain': [A + 'p-e8ee5d29918bd6.webp'],
    'elvington-large-model-airshow': [A + 'riat-hornet-finnish.webp'], 'henstridge': [A + 'p-9905db0f6a063a.webp'], 'laa-rally': [A + 'd413809d8164c11f.webp'],
    'sywell-classic': [A + 'p-762c8d88d9fb9c.webp'], 'abingdon': [Y + 'c27j.jpg'], 'wallop-wheels-and-wings': [Y + 'apache.jpg'],
    'breighton': ['find-img/bbmf.jpg'], 'sleap-1940s-weekender': [A + 'p-78922e1491d595.webp'], 'the-victory-show': [A + '9665ac7c0b4a983d.webp'],
    'popham-model-show': [A + 'p-084dfe895e5f2a.webp'], 'stow-maries': [A + 'p-eaae76d50c93f8.webp'], 'old-buckenham': [A + 'a341fa4307a24d7b.webp'],
    'north-coates': [A + 'p-f7424cb50e28fb.webp'],
    'icons-of-the-sky': [A + 'p-e8e5ec33a6cf02.webp'], 'weston-park': [Y + 'bronco.jpg'], 'heveningham-hall': [A + '86464637e73fcfd7.webp'],
    'capel-military-show': [Y + 'wildcat.jpg'], 'battle-proms': [A + 'efcf15b014547919.webp'], 'goodwood-festival-of-speed': [H2 + 'riat-hornet.jpg'],
    'goodwood-revival': [A + 'e0c95ed4bee341b0.webp'], 'military-odyssey': [Y + 'tornado.jpg'], 'chatsworth-country-fair': [A + 'p-72bfafb2467a74.webp']
    /* bristol-balloon-fiesta: no balloon photo yet, so it keeps its drawn scene */
  };
  SHOWS.forEach(sh => { const ph = PHOTO[sh.slug]; if (ph) { sh.photo = ph[0]; sh.align = ph[1] || 'xMidYMid'; } });
  return SHOWS;
};

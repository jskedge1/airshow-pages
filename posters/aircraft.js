// Aircraft fact posters: one entry per poster, using Jack's own photos from the site.
// top = outlined first title line, big = solid second line.
// pos = CSS object-position for cropping the landscape photo into the portrait poster.
module.exports = [
  {
    id: 'apache', photo: 'youtube-img/apache.jpg', pos: '42% 45%',
    name: 'AH-64 Apache', top: 'AH-64', big: 'Apache', maker: 'Boeing', role: 'Attack helicopter',
    stats: [['First flight', '30 Sep 1975'], ['Top speed', '182 mph'], ['Engines', '2 × T700 turboshaft'], ['Crew', '2']],
    facts: [
      'The dome on top of the rotor mast is the Longbow radar, letting the Apache peek over trees and hills while staying hidden.',
      'The pilot sits in the back seat and the co-pilot gunner in the front, and both have a full set of flying controls.',
      'Its 30 mm chain gun under the nose turns to follow wherever the gunner looks, aimed through a sight on the helmet.',
      'The British Army now flies the latest AH-64E version from Wattisham Flying Station in Suffolk.',
      'More than 2,500 Apaches have been built for over 15 countries.',
    ],
  },
  {
    id: 'a400m', photo: 'youtube-img/a400m-bank.jpg', pos: '50% 50%',
    name: 'A400M Atlas', top: 'A400M', big: 'Atlas', maker: 'Airbus', role: 'Military transport',
    stats: [['First flight', '11 Dec 2009'], ['Cruise speed', 'Mach 0.72'], ['Engines', '4 × TP400 turboprop'], ['Crew', '3']],
    facts: [
      'Each TP400 engine makes around 11,000 horsepower, the most powerful turboprops ever built in the West.',
      'The two propellers on each wing turn in opposite directions, which balances the forces and makes it easier to fly.',
      'It can lift up to 37 tonnes, from armoured vehicles and helicopters to as many as 116 paratroopers.',
      'It can be fitted out as a tanker to refuel other aircraft in mid air, including fast jets.',
      'The RAF calls it the Atlas C1 and has flown it from RAF Brize Norton since 2014.',
    ],
  },
  {
    id: 'tornado', photo: 'youtube-img/tornado.jpg', pos: '50% 55%',
    name: 'Tornado', top: 'Panavia', big: 'Tornado', maker: 'Panavia', role: 'Swing wing strike jet',
    stats: [['First flight', '14 Aug 1974'], ['Top speed', 'Mach 2.2'], ['Engines', '2 × RB199 turbofan'], ['Crew', '2']],
    facts: [
      'It was built by Britain, West Germany and Italy working together as one company, Panavia.',
      'Its wings swing from 25° for slow flying and landing to 67° swept right back for high speed.',
      'It is one of very few fast jets with thrust reversers, so it can stop on a short runway.',
      'It was designed to fly very fast and very low at night and in bad weather, following the shape of the ground.',
      '992 were built, and the RAF retired its last Tornado GR4s in 2019 after almost 40 years.',
    ],
  },
  {
    id: 'bronco', photo: 'youtube-img/bronco.jpg', pos: '50% 50%',
    name: 'OV-10 Bronco', top: 'OV-10', big: 'Bronco', maker: 'North American Rockwell', role: 'Light attack and spotter',
    stats: [['First flight', '16 Jul 1965'], ['Top speed', '288 mph'], ['Engines', '2 × T76 turboprop'], ['Crew', '2']],
    facts: [
      'It was built to spot targets and support troops on the ground, and flew with the US Marines, Air Force and Navy in Vietnam.',
      'The twin boom shape leaves room for a cargo bay behind the cockpit that can carry five paratroopers or two stretchers.',
      'The crew sit under a huge bubble canopy, giving them a great view of the ground below.',
      'West Germany bought it as the OV-10B to tow targets for gunnery practice, which is why you see German crosses.',
      'In 2015 two Broncos flew combat missions against ISIS, 50 years after its first flight.',
    ],
  },
  {
    id: 'jaguar', photo: 'youtube-img/jaguar.jpg', pos: '42% 55%',
    name: 'Jaguar', top: 'SEPECAT', big: 'Jaguar', maker: 'SEPECAT', role: 'Ground attack jet',
    stats: [['First flight', '8 Sep 1968'], ['Top speed', 'Mach 1.6'], ['Engines', '2 × Adour turbofan'], ['Crew', '1 or 2']],
    facts: [
      'It was a joint project between Britain and France, built by BAC and Breguet under the name SEPECAT.',
      'It was designed to fly fast and very low to slip in under enemy radar.',
      'RAF Jaguars carried their Sidewinder missiles on rails above the wings, a rare and eye catching layout.',
      'It flew with the RAF from 1974 until 2007, including in the 1991 Gulf War.',
      'India built its own Jaguars under licence and kept flying them long after Britain and France.',
    ],
  },
  {
    id: 'c17', photo: 'youtube-img/raf-c17.jpg', pos: '45% 50%',
    name: 'C-17 Globemaster III', top: 'C-17', big: 'Globemaster III', maker: 'Boeing', role: 'Heavy transport',
    stats: [['First flight', '15 Sep 1991'], ['Cruise speed', 'Mach 0.76'], ['Engines', '4 × F117 turbofan'], ['Crew', '3']],
    facts: [
      'It can carry 77 tonnes of cargo, enough for a main battle tank.',
      'Its thrust reversers are so strong it can reverse backwards on the ground, even up a slight slope, fully loaded.',
      'It can land on short, rough runways only 3,500 feet (about 1,060 m) long.',
      '279 were built between 1991 and 2015.',
      'The RAF has eight, flown by No. 99 Squadron from RAF Brize Norton since 2001.',
    ],
  },
  {
    id: 'typhoon', photo: 'photography-hub-img/typhoon-pan.jpg', pos: '62% 50%',
    name: 'Typhoon', top: 'Eurofighter', big: 'Typhoon', maker: 'Eurofighter', role: 'Multirole fighter',
    stats: [['First flight', '27 Mar 1994'], ['Top speed', 'Mach 2'], ['Engines', '2 × EJ200 turbofan'], ['Crew', '1']],
    facts: [
      'It was built by a team from Britain, Germany, Italy and Spain.',
      'It can supercruise, flying faster than the speed of sound without using its afterburners.',
      'It is deliberately unstable to make it agile, and its computers adjust the controls many times a second to keep it flying.',
      'The pilot can work some of the systems by voice command.',
      'RAF Typhoons stand ready 24 hours a day, every day of the year, to protect UK airspace.',
    ],
  },
  {
    id: 'f16', photo: 'photography-hub-img/f16-burner.jpg', pos: '30% 50%',
    name: 'F-16 Fighting Falcon', top: 'F-16', big: 'Fighting Falcon', maker: 'General Dynamics / Lockheed Martin', role: 'Multirole fighter',
    stats: [['First flight', '2 Feb 1974'], ['Top speed', 'Mach 2'], ['Engines', '1 × turbofan'], ['Crew', '1 or 2']],
    facts: [
      'Its real first flight was an accident: on 20 January 1974 a fast taxi test went wrong and the pilot took off to stay safe.',
      'Pilots call it the Viper.',
      'It was built to pull 9g, and the seat is tilted back 30° to help the pilot cope.',
      'The bubble canopy has no frame at the front, giving the pilot an almost all round view.',
      'More than 4,600 have been built, flying with over 25 air forces.',
    ],
  },
  {
    id: 'phantom', photo: 'photography-hub-img/phantom-tiger.jpg', pos: '45% 50%',
    name: 'F-4 Phantom II', top: 'F-4', big: 'Phantom II', maker: 'McDonnell Douglas', role: 'Fighter bomber',
    stats: [['First flight', '27 May 1958'], ['Top speed', 'Mach 2.2'], ['Engines', '2 × J79 turbojet'], ['Crew', '2']],
    facts: [
      '5,195 Phantoms were built, more than any other American supersonic jet.',
      'It is the only jet flown by both the US Navy Blue Angels and the US Air Force Thunderbirds display teams.',
      'The upturned wingtips and drooping tailplane, added to keep it stable, give it its famous bent look.',
      'British Phantoms had Rolls-Royce Spey engines and served the Royal Navy and RAF until 1992.',
      'It set 16 world records for speed, height and time to climb.',
    ],
  },
  {
    id: 'c27j', photo: 'youtube-img/c27j.jpg', pos: '42% 55%',
    name: 'C-27J Spartan', top: 'C-27J', big: 'Spartan', maker: 'Leonardo', role: 'Tactical transport',
    stats: [['First flight', '24 Sep 1999'], ['Top speed', '375 mph'], ['Engines', '2 × AE 2100 turboprop'], ['Crew', '3']],
    facts: [
      'It grew out of the Italian G.222 and shares its engines, six blade propellers and cockpit systems with the C-130J Hercules.',
      'It can carry up to 11.5 tonnes or 60 troops.',
      'It can take off from rough strips only about 580 m long.',
      'Its strong airframe is built to take +3g, which makes for surprisingly lively air show displays.',
      'More than a dozen countries fly it, including Italy, the United States, Australia and Slovakia.',
    ],
  },
];

/* Data for overseas-visitors.html (Arriving From Abroad guide).
   Edit the words, times and prices here and the page follows.
   Times are rough door to door minutes. No dashes in visible text, 24 hour times. */
window.OVERSEAS = {

hubs: { LON:'London', BHM:'Birmingham New Street', MAN:'Manchester', LIV:'Liverpool', GLA:'Glasgow Central', CDF:'Cardiff Central', BRI:'Bristol Temple Meads' },

/* Trains between the big hub cities, used when an arrival point and a show use different hubs */
links: {
 'MAN>LON':[130,'Manchester Piccadilly to London Euston','Avanti West Coast, about 2 hours 10.','Euston'],
 'LIV>LON':[135,'Liverpool Lime Street to London Euston','Avanti West Coast, about 2 hours 15.','Euston'],
 'GLA>LON':[270,'Glasgow Central to London Euston','Avanti West Coast, about 4 hours 30.','Euston'],
 'BHM>LON':[85,'Birmingham New Street to London Euston','Avanti West Coast, about 1 hour 25.','Euston'],
 'BRI>LON':[105,'Bristol Temple Meads to London Paddington','GWR, about 1 hour 45.','Paddington'],
 'CDF>LON':[120,'Cardiff Central to London Paddington','GWR, about 2 hours.','Paddington'],
 'MAN>BHM':[90,'Manchester Piccadilly to Birmingham New Street','Avanti or CrossCountry, about 1 hour 30.'],
 'LIV>BHM':[100,'Liverpool Lime Street to Birmingham New Street','West Midlands Railway or Avanti, about 1 hour 40.'],
 'GLA>BHM':[240,'Glasgow Central to Birmingham New Street','Avanti or CrossCountry, about 4 hours.'],
 'BRI>BHM':[90,'Bristol Temple Meads to Birmingham New Street','CrossCountry, about 1 hour 30.'],
 'CDF>BHM':[120,'Cardiff Central to Birmingham New Street','CrossCountry, about 2 hours.'],
 'BRI>CDF':[50,'Bristol Temple Meads to Cardiff Central','GWR, about 50 minutes.'],
 'CDF>BRI':[50,'Cardiff Central to Bristol Temple Meads','GWR, about 50 minutes.'],
 'MAN>LIV':[50,'Manchester to Liverpool Lime Street','Northern or TransPennine, about 50 minutes.'],
 'LIV>MAN':[50,'Liverpool Lime Street to Manchester','Northern or TransPennine, about 50 minutes.'],
 'GLA>MAN':[210,'Glasgow Central to Manchester','TransPennine Express, about 3 hours 15.'],
 'BHM>MAN':[90,'Birmingham New Street to Manchester Piccadilly','Avanti or CrossCountry, about 1 hour 30.'],
 'BHM>BRI':[90,'Birmingham New Street to Bristol Temple Meads','CrossCountry, about 1 hour 30.'],
 'MAN>GLA':[210,'Manchester to Glasgow Central','TransPennine Express, about 3 hours 15.'],
 'CDF>MAN':[200,'Cardiff Central to Manchester Piccadilly','Transport for Wales, about 3 hours 20.']
},

/* Shows: from each hub [minutes, steps], then the last leg added to every route */
shows: {
 cosford:{ lonFrom:['Euston'], name:'The RAF Air Show, Cosford', short:'Cosford', where:'Shropshire', slug:'cosfordairshow', gates:'08:00', ends:'17:00', crowd:60,
  from:{ BHM:[35,[['train','Birmingham New Street to Cosford','West Midlands Railway towards Shrewsbury, about 35 minutes. Extra trains run on show day.']]],
         LON:[120,[['train','London Euston to Birmingham New Street','Avanti West Coast, about 1 hour 25.'],['train','Birmingham New Street to Cosford','West Midlands Railway, about 35 minutes.']]],
         MAN:[110,[['train','Manchester Piccadilly to Wolverhampton','Avanti or CrossCountry, about 1 hour 10.'],['train','Wolverhampton to Cosford','West Midlands Railway, about 15 minutes.']]] },
  last:[['walk','Cosford station to the show','Under 300 metres to the entrance. The easy one.']], lastMins:5 },
 midlands:{ lonFrom:['Euston'], name:'Midlands Air Festival', short:'Midlands Air Festival', where:'Ragley Estate, Warwickshire', slug:'midlandsairfestival', gates:'09:00', ends:'21:30', crowd:50,
  from:{ BHM:[40,[['train','Birmingham New Street to Redditch','West Midlands Railway Cross City line, about 40 minutes.']]],
         LON:[130,[['train','London Euston to Birmingham New Street','Avanti West Coast, about 1 hour 25.'],['train','Birmingham New Street to Redditch','Cross City line, about 40 minutes.']]] },
  last:[['bus','Redditch to Ragley','The Diamond 247 stops by the main entrance. There is no Sunday bus, so book a taxi that day.']], lastMins:30, note:'The festival runs into the evening with night glows, so check the last trains from Redditch before you stay late.' },
 eastbourne:{ lonFrom:['Victoria'], name:'Airbourne, Eastbourne International Airshow', short:'Eastbourne', where:'East Sussex seafront', slug:'eastbourneairshow', gates:'10:00', ends:'17:30', crowd:40,
  from:{ LON:[90,[['train','London Victoria to Eastbourne','Southern, about 1 hour 30. Some need a change at Lewes.']]] },
  last:[['walk','Eastbourne station to the seafront','About 10 to 15 minutes on foot to the Western Lawns.']], lastMins:15 },
 clacton:{ lonFrom:['Liverpool Street'], name:'Clacton Airshow', short:'Clacton', where:'Essex seafront', slug:'clactonairshow', gates:'10:00', ends:'17:00', crowd:40,
  from:{ LON:[90,[['train','London Liverpool Street to Clacton on Sea','Greater Anglia, about 1 hour 30. Some trains change at Colchester.']]] },
  last:[['walk','Clacton station to the seafront','About 15 minutes down to the West Greensward.']], lastMins:15 },
 wales:{ lonFrom:['Paddington'], name:'Wales National Airshow', short:'Swansea', where:'Swansea Bay', slug:'walesairshow', gates:'10:00', ends:'17:30', crowd:45,
  from:{ CDF:[55,[['train','Cardiff Central to Swansea','Transport for Wales or GWR, about 55 minutes.']]],
         BRI:[100,[['train','Bristol Temple Meads to Swansea','GWR, about 1 hour 40. Some change at Cardiff.']]],
         LON:[170,[['train','London Paddington to Swansea','GWR, about 2 hours 50.']]] },
  last:[['bus','Swansea station to the bay','Local buses run into town and towards the seafront. Stops move for road closures, so read the show page first.']], lastMins:25 },
 duxford:{ lonFrom:['Kings Cross','Liverpool Street'], name:'IWM Duxford Air Shows', short:'Duxford', where:'Cambridgeshire', slug:'duxfordairshows', gates:'09:00', ends:'17:30', crowd:60,
  from:{ LON:[60,[['train','London Kings Cross or Liverpool Street to Cambridge','Great Northern from Kings Cross is quickest, about 50 minutes. Greater Anglia runs from Liverpool Street.']]] },
  last:[['shuttle','Cambridge station to Duxford','Free Air Show shuttle bus from stand 5, about 30 minutes.']], lastMins:30 },
 shuttleworth:{ lonFrom:['St Pancras','Kings Cross'], name:'Shuttleworth Air Shows', short:'Shuttleworth', where:'Old Warden, Bedfordshire', slug:'shuttleworthairshows', gates:'09:00', ends:'17:00', crowd:40,
  from:{ LON:[50,[['train','London Kings Cross or St Pancras to Biggleswade','Thameslink or Great Northern, about 45 minutes.']]] },
  last:[['shuttle','Biggleswade to Old Warden','The show day shuttle bus. Book it with your show tickets.']], lastMins:15 },
 gransden:{ lonFrom:['St Pancras','Kings Cross'], name:'Little Gransden Air and Car Show', short:'Little Gransden', where:'Cambridgeshire', slug:'little-gransden-air-and-car-show', gates:'09:00', ends:'17:00', crowd:40,
  from:{ LON:[55,[['train','London Kings Cross or St Pancras to St Neots','Thameslink, about 50 minutes.']]] },
  last:[['taxi','St Neots to the airfield','About 6 miles, 15 to 20 minutes. I would book the taxi before you travel.']], lastMins:20 },
 headcorn:{ lonFrom:['London Bridge','Charing Cross'], name:'Headcorn Airshow', short:'Headcorn', where:'Kent', slug:'headcorn-air-show', gates:'09:00', ends:'17:00', crowd:40,
  from:{ LON:[65,[['train','London Charing Cross or London Bridge to Headcorn','Southeastern, about 1 hour.']]] },
  last:[['taxi','Headcorn station to the aerodrome','About a mile and a half of country lanes. A taxi takes a few minutes.']], lastMins:15 },
 southport:{ lonFrom:['Euston'], name:'Southport Air Show', short:'Southport', where:'Merseyside seafront', slug:'southport-air-show', gates:'10:00', ends:'17:00', crowd:40,
  from:{ LIV:[45,[['train','Liverpool Central to Southport','Merseyrail, about 45 minutes, every 15 minutes most of the day.']]],
         MAN:[75,[['train','Manchester to Southport','Northern via Wigan, about 1 hour 15.']]],
         LON:[195,[['train','London Euston to Liverpool Lime Street','Avanti West Coast, about 2 hours 15.'],['train','Liverpool to Southport','Merseyrail from Liverpool Central, a short hop from Lime Street.']]] },
  last:[['walk','Southport station to the seafront','About 10 minutes on foot.']], lastMins:10 },
 blackpool:{ lonFrom:['Euston'], name:'Blackpool Air Show', short:'Blackpool', where:'Lancashire seafront', slug:'blackpool-air-show', gates:'10:00', ends:'17:00', crowd:40,
  from:{ MAN:[75,[['train','Manchester to Blackpool North','Northern, about 1 hour 15. Some change at Preston.']]],
         LIV:[85,[['train','Liverpool Lime Street to Blackpool North','Northern, change at Preston, about 1 hour 25.']]],
         LON:[165,[['train','London Euston to Preston','Avanti West Coast, about 2 hours 10.'],['train','Preston to Blackpool North','About 25 minutes.']]],
         GLA:[200,[['train','Glasgow Central to Preston','Avanti West Coast or TransPennine, about 2 hours 50.'],['train','Preston to Blackpool North','About 25 minutes.']]] },
  last:[['walk','Blackpool North to the promenade','About 15 minutes to the Tower, or hop on a tram along the front.']], lastMins:20 },
 ayr:{ lonFrom:['Euston'], name:'The International Ayr Show, Festival of Flight', short:'Ayr', where:'Ayr seafront, Scotland', slug:'international-ayr-show', gates:'10:00', ends:'17:00', crowd:40,
  from:{ GLA:[55,[['train','Glasgow Central to Ayr','ScotRail, about 55 minutes, usually every 30 minutes.']]],
         LON:[330,[['train','London Euston to Glasgow Central','Avanti West Coast, about 4 hours 30.'],['train','Glasgow Central to Ayr','ScotRail, about 55 minutes.']]] },
  last:[['walk','Ayr station to the Low Green','About 15 to 20 minutes on foot.']], lastMins:20 },
 riat:{ lonFrom:['Waterloo'], name:'Royal International Air Tattoo', short:'RIAT', where:'MOD Boscombe Down, Wiltshire', slug:'riat', gates:'07:00', ends:'17:30', crowd:75,
  from:{ LON:[90,[['train','London Waterloo to Salisbury','South Western Railway, about 1 hour 30.']]],
         BRI:[65,[['train','Bristol Temple Meads to Salisbury','GWR, about 1 hour 5.']]] },
  last:[['taxi','Salisbury to Boscombe Down','RIAT moves here for 2027 and the travel plan isn\u2019t out yet. Salisbury is the nearest big station, so I have planned to there for now.']], lastMins:30,
  note:'RIAT moves to MOD Boscombe Down for 2027. Shuttle buses and Park and Ride details will be added as soon as they are announced.' }
},

/* Ways into the UK. lead = minutes you need to be there before departure */
gates: {
 LHR:{ lonAt:'Paddington', kind:'air', code:'LHR', name:'London Heathrow', from:'Long haul and Europe, the biggest UK airport', lead:180, leadText:'Three hours before a long haul flight, two for Europe',
  about:'The UK\u2019s main long haul airport, west of London. It has its own stations for the Elizabeth line, the Heathrow Express and the Piccadilly line.',
  to:{ LON:[40,[['train','Heathrow to London Paddington','Heathrow Express takes about 15 minutes. The Elizabeth line is cheaper, about 30 minutes, and carries on into central London.']]] },
  tip:'The Elizabeth line takes contactless, so you can tap your bank card at the gate and skip the ticket machine.',
  depart:'Heathrow is very busy on summer weekends. I would allow extra for security, especially from Terminal 5.' },
 LGW:{ lonAt:'Victoria', kind:'air', code:'LGW', name:'London Gatwick', from:'Europe and long haul, south of London', lead:150, leadText:'Two and a half hours for most flights',
  about:'South of London with its own station right by the South Terminal. Trains run north to London and south to the coast.',
  to:{ LON:[35,[['train','Gatwick to London','Gatwick Express to Victoria in about 30 minutes, or Thameslink and Southern trains for less.']]] },
  direct:{ eastbourne:[60,[['train','Gatwick Airport to Eastbourne','Southern, about 1 hour. Some change at Haywards Heath or Lewes.']]],
           headcorn:[75,[['train','Gatwick Airport to Tonbridge','Southern via Redhill, or change at East Croydon.'],['train','Tonbridge to Headcorn','Southeastern, about 20 minutes.']]] },
  tip:'For Eastbourne, don\u2019t go into London at all. The coast is the other way.',
  depart:'The free shuttle train links the North and South Terminals. Check which one your airline uses.' },
 STN:{ lonAt:'Liverpool Street', kind:'air', code:'STN', name:'London Stansted', from:'Ryanair and Europe, north east of London', lead:150, leadText:'Two and a half hours, security queues can be long',
  about:'North east of London with a station under the terminal. Trains go to London Liverpool Street and straight to Cambridge.',
  to:{ LON:[50,[['train','Stansted to London Liverpool Street','Stansted Express, about 50 minutes.']]] },
  direct:{ duxford:[40,[['train','Stansted Airport to Cambridge','CrossCountry or Greater Anglia, about 35 minutes, no London needed.']]],
           gransden:[75,[['train','Stansted Airport to Cambridge','About 35 minutes.'],['taxi','Cambridge to Little Gransden','About 30 minutes. I would book ahead.']]],
           clacton:[120,[['coach','Stansted to Colchester','National Express 717 coach.'],['train','Colchester to Clacton on Sea','Greater Anglia, about 25 minutes.']]] },
  tip:'Flying into Stansted for Duxford is a great shortcut. You can be at the shuttle bus in Cambridge about 40 minutes after leaving the terminal.',
  depart:'Stansted security can be very slow at peak times. I would not cut it fine here.' },
 LTN:{ lonAt:'St Pancras', kind:'air', code:'LTN', name:'London Luton', from:'easyJet, Wizz Air and Europe, north of London', lead:150, leadText:'Two and a half hours',
  about:'North of London. The DART shuttle runs from the terminal to Luton Airport Parkway station in a few minutes.',
  to:{ LON:[40,[['tram','DART shuttle to Luton Airport Parkway','About 4 minutes, paid separately unless it is on your train ticket.'],['train','Luton Airport Parkway to London St Pancras','Thameslink or East Midlands Railway, about 25 to 35 minutes.']]] },
  direct:{ shuttleworth:[50,[['tram','DART to Luton Airport Parkway','About 4 minutes.'],['taxi','Taxi to Old Warden','About 40 minutes across country. Book it before you land.']]] } ,
  depart:'Buy a train ticket that includes the DART and you won\u2019t pay for it twice.' },
 LCY:{ lonAt:'Bank', kind:'air', code:'LCY', name:'London City', from:'Short hops from Europe, in east London', lead:60, leadText:'An hour is usually plenty here',
  about:'A small airport in the Docklands, very quick to get through.',
  to:{ LON:[25,[['metro','London City Airport to Bank','DLR, about 22 minutes. Tap in with contactless.']]] },
  depart:'Small and quick, but I would still give it an hour.' },
 SEN:{ lonAt:'Liverpool Street', kind:'air', code:'SEN', name:'London Southend', from:'easyJet from Europe, in Essex', lead:90, leadText:'About an hour and a half',
  about:'A small airport in Essex, my home patch, with the station right outside the door.',
  to:{ LON:[60,[['train','Southend Airport to London Liverpool Street','Greater Anglia, about 55 minutes.']]] },
  direct:{ clacton:[105,[['train','Southend Airport to Shenfield','Greater Anglia.'],['train','Shenfield to Clacton on Sea','Greater Anglia, change at Colchester if needed.']]] },
  tip:'Quick to get through, and the train is seconds from arrivals.' },
 MAN:{ lonAt:'Euston', kind:'air', code:'MAN', name:'Manchester', from:'The biggest airport in the north, long haul too', lead:180, leadText:'Three hours long haul, two for Europe',
  about:'The station sits inside the airport complex, with trains across the north and to Scotland.',
  to:{ MAN:[20,[['train','Manchester Airport to Manchester Piccadilly','About 20 minutes.']]] },
  direct:{ blackpool:[90,[['train','Manchester Airport to Blackpool North','Northern. If yours doesn\u2019t run through, change at Preston.']]],
           southport:[110,[['train','Manchester Airport to Southport','Northern, change at Manchester or Wigan.']]] },
  tip:'If you are flying long haul and going to Blackpool or Southport, this is the airport I would choose.' },
 LPL:{ kind:'air', code:'LPL', name:'Liverpool John Lennon', from:'A smaller airport with plenty of Europe', lead:120, leadText:'Two hours',
  about:'A smaller, easy airport south of the city. Buses link it to Liverpool South Parkway station.',
  to:{ LIV:[35,[['bus','Airport to Liverpool South Parkway','Local bus, about 10 minutes.'],['train','South Parkway into Liverpool','Merseyrail or Northern, about 10 minutes.']]] },
  direct:{ southport:[75,[['bus','Airport to Liverpool South Parkway','About 10 minutes.'],['train','South Parkway to Southport','Merseyrail, change at Liverpool Central.']]] } },
 BHX:{ lonAt:'Euston', kind:'air', code:'BHX', name:'Birmingham', from:'Europe and some long haul, in the Midlands', lead:150, leadText:'Two and a half hours',
  about:'The AirRail Link takes you from the terminal to Birmingham International station in a couple of minutes.',
  to:{ BHM:[15,[['train','Birmingham International to New Street','About 10 minutes, trains every few minutes.']]],
       LON:[75,[['train','Birmingham International to London Euston','Avanti West Coast, about 1 hour 10.']]] },
  direct:{ cosford:[65,[['train','Birmingham International to Wolverhampton','About 35 minutes.'],['train','Wolverhampton to Cosford','West Midlands Railway, about 15 minutes.']]],
           midlands:[60,[['train','Birmingham International to New Street','About 10 minutes.'],['train','New Street to Redditch','Cross City line, about 40 minutes.']]] },
  tip:'For Cosford and the Midlands Air Festival, this is the airport to fly into.' },
 EDI:{ lonAt:'Kings Cross', kind:'air', code:'EDI', name:'Edinburgh', from:'Scotland\u2019s busiest airport', lead:150, leadText:'Two and a half hours for international flights',
  about:'Trams and the Airlink 100 bus run into Edinburgh. For Ayr you go across to Glasgow first.',
  to:{ GLA:[100,[['tram','Edinburgh Airport to Edinburgh Haymarket','Tram, about 25 minutes.'],['train','Haymarket to Glasgow Queen Street','ScotRail, about 50 minutes. Then walk five minutes to Glasgow Central.']]],
       LON:[300,[['bus','Airlink 100 to Edinburgh Waverley','About 30 minutes.'],['train','Edinburgh to London Kings Cross','LNER, about 4 hours 20.']]] } },
 GLA:{ kind:'air', code:'GLA', name:'Glasgow', from:'The main airport for the west of Scotland', lead:150, leadText:'Two and a half hours for international flights',
  about:'There is no train station, so the airport bus takes you into the city.',
  to:{ GLA:[25,[['bus','Glasgow Airport Express to the city centre','About 15 to 25 minutes. Get off for Glasgow Central.']]] } },
 PIK:{ kind:'air', code:'PIK', name:'Glasgow Prestwick', from:'Ryanair, mostly Spain, Portugal and the Canaries', lead:120, leadText:'Two hours',
  about:'The closest airport to any show on this page. It has its own station joined by a covered walkway.',
  to:{ GLA:[50,[['train','Prestwick Airport to Glasgow Central','ScotRail, about 45 minutes.']]] },
  direct:{ ayr:[10,[['train','Prestwick Airport to Ayr','ScotRail, about 10 minutes, usually two an hour. Buy online or on the train.']]] },
  tip:'Ten minutes from the plane to Ayr. It doesn\u2019t get easier than that.' },
 NCL:{ lonAt:'Kings Cross', kind:'air', code:'NCL', name:'Newcastle', from:'Europe and the Middle East, in the north east', lead:150, leadText:'Two and a half hours',
  about:'The Tyne and Wear Metro runs from the terminal into Newcastle Central.',
  to:{ LON:[200,[['metro','Airport to Newcastle Central','Metro, about 25 minutes.'],['train','Newcastle to London Kings Cross','LNER, about 2 hours 50.']]],
       MAN:[180,[['metro','Airport to Newcastle Central','About 25 minutes.'],['train','Newcastle to Manchester','TransPennine Express, about 2 hours 30.']]] } },
 BRS:{ kind:'air', code:'BRS', name:'Bristol', from:'Plenty of Europe, south west England', lead:120, leadText:'Two hours',
  about:'The Airport Flyer bus runs to Bristol Temple Meads station.',
  to:{ BRI:[30,[['bus','Airport Flyer A1 to Bristol Temple Meads','About 30 minutes.']]] },
  direct:{ wales:[150,[['bus','Airport Flyer A1 to Temple Meads','About 30 minutes.'],['train','Bristol Temple Meads to Swansea','GWR, about 1 hour 40.']]] } },
 CWL:{ kind:'air', code:'CWL', name:'Cardiff', from:'A handful of UK and European routes', lead:120, leadText:'Two hours',
  about:'A small airport. A shuttle bus links it to Rhoose station, or buses run into Cardiff.',
  to:{ CDF:[40,[['bus','Airport to Cardiff Central','Bus, or the shuttle to Rhoose then a train, about 40 minutes.']]] },
  direct:{ wales:[90,[['bus','Airport to Cardiff Central','About 40 minutes.'],['train','Cardiff Central to Swansea','About 55 minutes.']]] } },
 SOU:{ lonAt:'Waterloo', kind:'air', code:'SOU', name:'Southampton', from:'Small, with the Channel Islands and Europe', lead:90, leadText:'About an hour and a half',
  about:'Southampton Airport Parkway station is a short walk from the terminal.',
  to:{ LON:[75,[['train','Southampton Airport Parkway to London Waterloo','South Western Railway, about 1 hour 10.']]] },
  direct:{ riat:[45,[['train','Southampton Airport Parkway to Salisbury','About 40 minutes, sometimes with a change at Southampton Central.']]] } },

 STP:{ lonAt:'St Pancras', kind:'rail', code:'STP', name:'Eurostar, London St Pancras', from:'From Paris, Brussels, Lille, Amsterdam and Rotterdam', lead:75, leadText:'Eurostar asks Standard travellers to arrive 75 minutes before at St Pancras',
  about:'You step off in central London. Kings Cross is across the road, Euston is a short walk, and Thameslink leaves from under St Pancras.',
  to:{ LON:[0,[['walk','You are in central London','Most of the London stations for the shows are a short walk, or a quick Underground ride, from here.']]] },
  direct:{ shuttleworth:[45,[['train','St Pancras to Biggleswade','Thameslink from the platforms under St Pancras, about 45 minutes.']]],
           gransden:[50,[['train','St Pancras to St Neots','Thameslink, about 50 minutes.']]],
           duxford:[55,[['walk','Cross to Kings Cross','About 3 minutes across the road.'],['train','Kings Cross to Cambridge','Great Northern, about 50 minutes.']]] },
  tip:'Shuttleworth and Little Gransden are both on the Thameslink line from under St Pancras, so you hardly walk at all.',
  depart:'Going home, you pass the French border at St Pancras before boarding. If you aren\u2019t an EU citizen, you also register at the Entry Exit System kiosks there first, so don\u2019t arrive late.' },
 FOL:{ lonAt:'Victoria', kind:'rail', code:'FOL', name:'Le Shuttle, Folkestone', from:'Your car on the train from Calais, about 35 minutes. No foot passengers', lead:60, leadText:'Check in time is on your booking',
  about:'You drive off at Folkestone straight onto the M20. Remember, we drive on the left.',
  to:{ LON:[90,[['drive','Folkestone to London','M20 and M26, about 1 hour 30 without traffic. I would park outside London and take a train in.']]] },
  direct:{ headcorn:[40,[['drive','Folkestone to Headcorn','M20 to junction 8, then the A274 south, about 40 minutes.']]],
           eastbourne:[90,[['drive','Folkestone to Eastbourne','A259 along the coast, about 1 hour 30.']]] },
  depart:'Leaving the UK, French border checks happen at Folkestone before you board, so allow for a queue in summer.' },

 DOV:{ lonAt:'St Pancras', kind:'sea', code:'DOV', name:'Dover', from:'From Calais and Dunkirk', lead:120, leadText:'The port asks you not to arrive more than two hours before sailing',
  about:'The busiest port. If you are on foot, only P&O\u2019s Calais sailings take you when I last checked. Dunkirk is for vehicles only.',
  to:{ LON:[90,[['taxi','Port to Dover Priory station','A few minutes by taxi or bus.'],['train','Dover Priory to London St Pancras','Southeastern high speed, about 1 hour 5.']]] },
  direct:{ headcorn:[75,[['taxi','Port to Dover Priory','A few minutes.'],['train','Dover Priory to Ashford International','About 25 minutes.'],['train','Ashford to Headcorn','Southeastern, about 15 minutes.']]] },
  depart:'French border checks, including the Entry Exit System for non EU visitors, happen at Dover before you sail. Summer Saturdays bring long queues on the approach roads.' },
 NHV:{ lonAt:'Victoria', kind:'sea', code:'NHV', name:'Newhaven', from:'From Dieppe, foot passengers welcome', lead:90, leadText:'Check in usually closes 45 minutes before for foot passengers',
  about:'A quiet port on the Sussex coast with a station near the terminal.',
  to:{ LON:[100,[['train','Newhaven Town to Lewes','About 10 minutes.'],['train','Lewes to London Victoria','Southern, about 1 hour 10.']]] },
  direct:{ eastbourne:[45,[['train','Newhaven Town to Lewes','About 10 minutes.'],['train','Lewes to Eastbourne','Southern, about 20 minutes.']]] },
  tip:'Dieppe to Newhaven is the hidden gem for Eastbourne. You can sail in and be on the seafront within an hour of landing.' },
 PME:{ lonAt:'Waterloo', kind:'sea', code:'PME', name:'Portsmouth', from:'From Caen, Cherbourg, St Malo, Santander and Bilbao', lead:90, leadText:'Check in times vary, usually 45 to 90 minutes',
  about:'The ferry terminal is a short taxi ride from Portsmouth Harbour station.',
  to:{ LON:[120,[['taxi','Ferry terminal to Portsmouth Harbour','About 10 minutes.'],['train','Portsmouth Harbour to London Waterloo','South Western Railway, about 1 hour 40.']]] },
  direct:{ riat:[110,[['taxi','Ferry terminal to Portsmouth Harbour','About 10 minutes.'],['train','Portsmouth to Salisbury','Change at Southampton Central, about 1 hour 20.']]] } },
 PLY:{ lonAt:'Paddington', kind:'sea', code:'PLY', name:'Plymouth', from:'From Roscoff in season, and Santander', lead:90, leadText:'Check in usually 45 to 90 minutes',
  about:'Roscoff sailings run from spring to autumn. In the far south west, a short taxi ride from Plymouth station.',
  to:{ LON:[200,[['taxi','Millbay terminal to Plymouth station','About 10 minutes.'],['train','Plymouth to London Paddington','GWR, about 3 hours.']]],
       BRI:[130,[['taxi','Millbay terminal to Plymouth station','About 10 minutes.'],['train','Plymouth to Bristol Temple Meads','About 2 hours.']]] } },
 HWC:{ lonAt:'Liverpool Street', kind:'sea', code:'HWC', name:'Harwich', from:'From Hook of Holland, with rail and sail fares', lead:90, leadText:'Check in closes about 45 minutes before for foot passengers',
  about:'Harwich International station is right by the terminal. A favourite of mine for the Essex shows.',
  to:{ LON:[95,[['train','Harwich International to London Liverpool Street','Greater Anglia, change at Manningtree, about 1 hour 30.']]] },
  direct:{ clacton:[70,[['train','Harwich International to Colchester','Change at Manningtree, about 30 minutes.'],['train','Colchester to Clacton on Sea','Greater Anglia, about 25 minutes.']]],
           duxford:[140,[['train','Harwich International to Ipswich','Change at Manningtree.'],['train','Ipswich to Cambridge','Greater Anglia, about 1 hour 20.']]] },
  tip:'Sail overnight from the Netherlands, and you can be at Clacton seafront for breakfast time.' },
 HUL:{ lonAt:'Kings Cross', kind:'sea', code:'HUL', name:'Hull', from:'Overnight from Rotterdam', lead:120, leadText:'Check in usually closes an hour or more before',
  about:'An overnight crossing into the north of England. A bus links the terminal with Hull Paragon station.',
  to:{ LON:[180,[['bus','Ferry terminal to Hull Paragon','Port bus, about 20 minutes.'],['train','Hull to London Kings Cross','Hull Trains or LNER, about 2 hours 45.']]],
       MAN:[140,[['bus','Ferry terminal to Hull Paragon','About 20 minutes.'],['train','Hull to Manchester','TransPennine Express, about 2 hours.']]] } },
 NCS:{ lonAt:'Kings Cross', kind:'sea', code:'NCS', name:'Newcastle, North Shields', from:'Overnight from Amsterdam IJmuiden', lead:120, leadText:'Check in usually closes an hour or more before',
  about:'The DFDS terminal at North Shields has a bus into Newcastle city centre.',
  to:{ LON:[220,[['bus','Terminal to Newcastle Central','Ferry bus, about 30 minutes.'],['train','Newcastle to London Kings Cross','LNER, about 2 hours 50.']]],
       MAN:[200,[['bus','Terminal to Newcastle Central','About 30 minutes.'],['train','Newcastle to Manchester','TransPennine Express, about 2 hours 30.']]],
       GLA:[230,[['bus','Terminal to Newcastle Central','About 30 minutes.'],['train','Newcastle to Edinburgh, then Glasgow','LNER or CrossCountry, then ScotRail.']]] } },
 HLY:{ lonAt:'Euston', kind:'sea', code:'HLY', name:'Holyhead', from:'From Dublin', lead:90, leadText:'Check in usually 30 to 90 minutes',
  about:'The station is part of the ferry terminal on Anglesey, with trains along the North Wales coast.',
  to:{ MAN:[180,[['train','Holyhead to Manchester','Transport for Wales, often with a change at Chester, about 3 hours.']]],
       LIV:[160,[['train','Holyhead to Liverpool','Change at Chester, about 2 hours 40.']]],
       LON:[225,[['train','Holyhead to London Euston','Avanti West Coast, about 3 hours 45.']]],
       BHM:[200,[['train','Holyhead to Birmingham New Street','Transport for Wales, about 3 hours 20.']]] } },
 FGD:{ kind:'sea', code:'FGD', name:'Fishguard and Pembroke Dock', from:'From Rosslare', lead:90, leadText:'Check in usually 45 to 90 minutes',
  about:'Two West Wales ports with trains towards Swansea and Cardiff. Sailings are less frequent, so check the timetable.',
  to:{ CDF:[150,[['train','Fishguard Harbour or Pembroke Dock to Cardiff','Transport for Wales, about 2 hours 30.']]] },
  direct:{ wales:[120,[['train','Fishguard Harbour or Pembroke Dock to Swansea','Transport for Wales, about 2 hours, some with a change.']]] },
  tip:'For the Wales National Airshow, this is the most direct way in from Ireland.' },
 CAI:{ kind:'sea', code:'CAI', name:'Cairnryan', from:'From Belfast and Larne', lead:90, leadText:'Check in usually 45 to 60 minutes',
  about:'There is no station at the port. Stranraer, about 6 miles away, has trains to Ayr and Glasgow.',
  to:{ GLA:[180,[['taxi','Cairnryan to Stranraer station','About 15 minutes.'],['train','Stranraer to Glasgow Central','ScotRail, about 2 hours 20.']]] },
  direct:{ ayr:[110,[['taxi','Cairnryan to Stranraer station','About 15 minutes.'],['train','Stranraer to Ayr','ScotRail, about 1 hour 20. Trains are infrequent, so plan around them.']]] },
  tip:'Trains from Stranraer don\u2019t run often, so I would line up your ferry with the train times before you book.' },
 LVP:{ kind:'sea', code:'LVP', name:'Birkenhead, for Liverpool', from:'Overnight from Belfast, plus the Isle of Man ferry into Liverpool', lead:90, leadText:'Check in usually 45 to 90 minutes',
  about:'The Belfast ferry docks at Birkenhead, across the Mersey from Liverpool and a short ride from the Merseyrail network.',
  to:{ LIV:[20,[['taxi','Ferry terminal to Liverpool Lime Street or Central','About 10 to 15 minutes by taxi or Merseyrail.']]] },
  direct:{ southport:[60,[['train','Liverpool Central to Southport','Merseyrail, about 45 minutes.']]] } }
},

/* GBP to other currencies, rough guide */
rates: { GBP:1, EUR:1.19, USD:1.27 },

fares: {
 checked:'Fares checked 20 December 2026. Most rail fares rise a little each March, so I will update these before the season.',
 topNote:'Adult single fares. Children usually pay around half, and under 5s travel free on trains.',
 top:[ {tag:'LHR',name:'Heathrow, Piccadilly line',p:5.90,c:'#6950A1'},
       {tag:'LGW',name:'Gatwick, Thameslink off peak',p:10.70,c:'#C2255C'},
       {tag:'STN',name:'Stansted, National Express coach',p:7,c:'#D74949',from:true},
       {tag:'LTN',name:'Luton, DART and train, weekend',p:19.90,c:'#E0592A'} ],
 london:[ {tag:'Day',name:'Contactless day cap, zones 1 to 2',p:8.90,c:'#13293C'},
          {tag:'Day',name:'Contactless day cap, zones 1 to 6',p:16.30,c:'#00A6E2',i:'#13293C'} ],
 save:[ ['Book trains early','Advance','Advance tickets on long trips can be a fraction of the walk up price. Book once your show dates are confirmed.'],
        ['Two Together Railcard','1/3 off','Two named adults travelling together. Anyone can buy a railcard online, you don\u2019t need to live here.'],
        ['Family and Friends Railcard','1/3 off','A third off adults and 60% off kids. I would say it pays for itself on one family trip.'],
        ['Contactless','Tap in','In London and on many city routes, tap the same bank card or phone every time and the price caps for you.'],
        ['Bus fare cap','£2','From January 2027 most single bus fares in England outside London are capped at £2, so local buses to the shows are cheap.'] ],
 more:{
  air:{ t:[['Heathrow Express',26,'Walk up single, advance from £10'],['Elizabeth line',14.60,'Heathrow to Paddington, contactless'],['Gatwick Express',24.10,'Single to Victoria, 10% off online'],['Stansted Express',9.90,'Advance single, book early',true]],
        l:['Advance and group fares on the airport express trains can be much cheaper than the price at the machine.','The Piccadilly line from Heathrow is the cheapest way in at £5.90, but it takes about an hour and it is hard work with big cases.','Manchester, Birmingham and Prestwick airports all have their own stations. Booked ahead, Manchester Airport to Piccadilly can be under £3.'] },
  rail:{ t:[['Eurostar from Paris','€44','One way, book early',true],['Eurostar from London',39,'Each way, based on a return',true],['Le Shuttle, car',59,'One way, car and passengers',true],['Arrive at St Pancras','75 min','Before a Standard departure']],
        l:['Eurostar prices climb as the train fills, so book as soon as you know your show.','Le Shuttle prices are per car, not per person, so it works well for families.','St Pancras is the end of the line, and you are in central London.'] },
  sea:{ t:[['Dutchflyer, rail and sail',63.70,'One way, Greater Anglia station to Holland',true],['Amsterdam to Newcastle',69,'Each, overnight with DFDS',true],['Rotterdam to Hull',196,'Each way, overnight with P&O',true],['Dieppe to Newhaven','Foot','Foot passengers welcome']],
        l:['Not every ferry takes foot passengers. At Dover only P&O\u2019s Calais sailings did when I last checked. Brittany Ferries stopped sailing Le Havre to Portsmouth and Cherbourg to Poole in autumn 2026.','The Dutchflyer covers your train to Hook of Holland, the ferry and the train on from Harwich, so it suits the Essex shows well.','Overnight ferries save you a night in a hotel, which helps the budget.'] },
  pass:{ t:[['BritRail Pass','US$148','Unlimited travel, bought before you arrive',true],['Two Together Railcard',35,'A year, a third off'],['Family and Friends',35,'A year, a third off adults'],['16 to 25 Railcard',35,'A year, a third off']],
        l:['A BritRail Pass is only worth it if you are visiting more than one show or touring. For one trip, advance tickets usually work out cheaper.','You can buy railcards online as a visitor. The app version saves waiting for a card in the post.','Railcard discounts don\u2019t apply in the morning peak on weekdays for some cards, so check the rules for yours.'] },
  bus:{ t:[['Bus fare cap, England',2,'Most single fares outside London, all of 2027'],['London day cap, zones 1 to 2',8.90,'Bus, Tube and train, contactless'],['National Express coach',7,'Stansted to London, book ahead',true],['Edinburgh airport tram',7.90,'Single into the city']],
        l:['Show day shuttle buses are often separate from normal buses, with their own price. Each show page has the details.','Coaches are usually the cheapest way between cities, but trains are quicker.','Pay on buses with contactless almost everywhere now.'] }
 }
},

cards: [
 {c:'#D74949',i:'i-pass',t:'Entry and paperwork',p:'Most visitors who don\u2019t need a visa now need an Electronic Travel Authorisation before they travel, and that includes EU visitors.',
  r:[['Cost','£20 each, babies too'],['Apply','Official UK ETA app or gov.uk'],['Allow','At least three working days'],['Lasts','Two years, many trips']],a:'Please apply on the official gov.uk route only, and check what your passport needs before you book.'},
 {c:'#32B4AF',i:'i-pound',t:'Money at the show',p:'Most food vans, stalls and merch stands take card, contactless and phone payments now.',
  r:[['Currency','Pound sterling'],['Cash','Handy for a few small stalls'],['Tipping','Not expected at food vans']],a:'I would carry a little cash anyway. A signal drop on a busy airfield can stop card machines working.'},
 {c:'#6950A1',i:'i-sun',t:'British weather',p:'Unfortunately the weather on the day will be what it will be, so plan accordingly. If it\u2019s fresh, dress in layers to keep warm.',
  r:[['Summer days','Often 15 to 25\u00b0C'],['Sun cream','Yes, airfields have no shade'],['Rain coat','Always pack one']],a:'A sunny morning can turn chilly by the evening flying, so a light jacket in the bag saves the day.'},
 {c:'#13293C',i:'i-ear',t:'Noise and little ones',p:'Fast jets are loud, far louder than most people expect the first time.',
  r:[['Ear defenders','For every child'],['Ear plugs','For adults near the crowd line'],['Quiet spots','Ask a steward']],a:'Your child\u2019s ears are delicate, so try to protect them as much as possible.'},
 {c:'#2BA84A',i:'i-bag',t:'Luggage and bags',p:'Showgrounds search bags at the gate, and there is nowhere to leave a suitcase on site.',
  r:[['Suitcases','Leave them at your hotel'],['Left luggage','At big London stations'],['Day bag','Keep it small for a quicker search']],a:'If you are going straight from the airport, drop your case at a station left luggage office on the way.'},
 {c:'#44AED6',i:'i-phone',t:'Phones and data',p:'Big shows put a huge strain on mobile signal, especially in the afternoon.',
  r:[['Plugs','Type G, bring an adaptor'],['eSIM','Easy to set up before you fly'],['Offline','Save your tickets and maps']],a:'I would screenshot your show tickets and train tickets before you leave the hotel. Don\u2019t rely on signal at the gate.'}
],

plan: [
 {t:'Pick your show',when:'As soon as dates are out',p:'This is where it all starts. Think about how into aviation you are and what would suit you and your family.',
  items:[['Choose your show','Use <a href="https://www.ukairshowguide.co.uk/air-shows-guides" target="_top">Find your airshow</a> to see what each show offers.',1],['Check the dates are confirmed','Only book travel once the official show website confirms them.',1],['Buy show tickets','Many big shows sell out, and early tickets are usually cheaper.'],['Pick your way in','Use the route finder above to choose the airport, Eurostar or port that suits your show.']]},
 {t:'Paperwork',when:'At least a month before',p:'The boring bit, but it matters most.',
  items:[['Check your passport','Make sure it is valid for your whole stay and meets UK rules for your nationality.',1],['Apply for your ETA','£20 each on the official UK ETA app or gov.uk. Allow at least three working days, and remember every child needs one too.',1],['Travel insurance','Make sure it covers you in the UK, including any cancelled travel.'],['Driving licence','If you are hiring a car, check your licence is accepted in the UK.']]},
 {t:'Book your travel',when:'Two to three months before',p:'Book flights, trains and ferries in the right order and you save a lot.',
  items:[['Book your flight, Eurostar or ferry','I would aim to arrive at least the day before the show.',1],['Book your way home the day after the show','Same evening departures are risky. The Departures board above shows why.',1],['Book UK trains in advance','Advance tickets open about 12 weeks ahead on most routes.'],['Buy a railcard if it pays','Two Together or Family and Friends can take a third off.']]},
 {t:'Where to stay',when:'Two to three months before',p:'Rooms near big shows go early, and prices climb.',
  items:[['Book a room near the station','Somewhere close to a station on the line to your show makes the morning easy.',1],['Think about the night before you fly home','A hotel near your airport, St Pancras or port makes departure day calm.'],['Check the show page for campsites','Some shows have camping on site or close by.']]},
 {t:'Show day',when:'On the day',p:'This is the fun bit. Arrive early and enjoy it.',
  items:[['Arrive early','If you want a front row seat, head there first and save your pitch.',1],['Look around the static show','Speak to the pilots, see the trade stalls and check the food options. Some aircraft are opened up for you to take a look inside, and you can buy exclusive merch in or outside them.'],['Toilets before the flying starts','If you aren\u2019t waiting to see a particular display, use it as a toilet break.'],['Check your last train home','Note it down before the flying starts, and set a phone alarm.']]},
 {t:'Heading home',when:'Departure day',p:'Give yourself more time than you think.',
  items:[['Check live train times','Engineering work and delays happen, especially at weekends.',1],['Be at your gateway on time','Use the Departures board for your own leave by time.',1],['Keep your passport handy','Leaving by Eurostar, Le Shuttle or Dover, French checks happen in the UK before you board, and non EU visitors register on the Entry Exit System there.'],['Tell me how it went','I love hearing from visitors who came over. <a href="mailto:contactus@ukairshowguide.co.uk">Drop me a message</a>.']]}
],

faq: [
 ['Do I need an ETA to visit a UK airshow?','Most visitors who don\u2019t need a visa now need an Electronic Travel Authorisation, including visitors from the EU and the USA. It costs £20, babies and children included, and lasts two years. Irish citizens don\u2019t need one. Please check the official gov.uk page for your passport before you book anything.'],
 ['Is it better to hire a car or use the train?','For most shows on this site I would use the train. Show car parks get very busy, and driving on the left after a long flight is a lot. The car makes sense for Headcorn or if you bring the car over on Le Shuttle or a ferry.'],
 ['Can I bring my suitcase into the showground?','I would advise against it. Bags are searched at the gate and there is nowhere to store a case. Leave it at your hotel or at a left luggage office at a big station.'],
 ['Which airport should I fly into?','It depends on the show. Stansted suits Duxford, Birmingham suits Cosford and the Midlands Air Festival, Manchester suits Blackpool and Southport, Gatwick suits Eastbourne and Prestwick suits Ayr. Try the route finder and see which comes out quickest.'],
 ['Can I fly home on the evening of the show?','You can, but I wouldn\u2019t. Leaving a big show can take an hour before you even reach the station. Book the next morning and enjoy the whole day. The Departures board above shows how tight it gets.'],
 ['Do UK trains take contactless?','In London and some city areas you can tap a bank card or phone. For longer journeys, buy a ticket online or in an operator\u2019s app and keep it on your phone.'],
 ['Can I get the VAT back on things I buy?','Not in England, Scotland or Wales. Tax free shopping for visitors has stopped, so the price on the tag is what you pay unless the shop posts the item to your home abroad.'],
 ['Are drones allowed at airshows?','No. Flying a drone near an airshow is not allowed and can stop the flying display. Please leave it at home.'],
 ['Are the shows in English only?','Yes, the commentary is in English. Staff and stewards are friendly and will help if you ask, and most programmes are easy to follow with pictures of the aircraft.']
]
};

/* ===== Overseas Visitors Hub additions (20 Dec 2026). Facts checked on GOV.UK, NHS, TfL, National Rail and each show's official website. ===== */
(function(O){
var IMG='https://jskedge1.github.io/airshow-pages/find-img/';
O.ratesDate='rates checked 20 December 2026';

/* Station codes for the live National Rail links, and names for Google Maps */
var SC={cosford:['COS','RAF Cosford'],midlands:['RDC','Ragley Hall, Alcester'],eastbourne:['EBN','Western Lawns, Eastbourne'],clacton:['CLT','Clacton Pier'],wales:['SWA','Swansea Bay'],duxford:['CBG','IWM Duxford'],shuttleworth:['BIW','Shuttleworth, Old Warden'],gransden:['SNO','Little Gransden Airfield'],headcorn:['HCN','Headcorn Aerodrome'],southport:['SOP','Southport Pier'],blackpool:['BPN','Blackpool Tower'],ayr:['AYR','Low Green, Ayr'],riat:['SAL','MOD Boscombe Down']};
Object.keys(SC).forEach(function(k){ if(O.shows[k]){O.shows[k].crs=SC[k][0];O.shows[k].gmap=SC[k][1];} });
var GC={LHR:'HXX',LGW:'GTW',STN:'SSD',LTN:'LTN',SEN:'SIA',MAN:'MIA',LPL:'LPY',BHX:'BHI',EDI:'EDB',GLA:'PYG',PIK:'PRA',NCL:'NCL',BRS:'BRI',CWL:'RIA',SOU:'SOA',STP:'STP',FOL:'FKC',DOV:'DVP',NHV:'NVT',PME:'PMH',PLY:'PLY',HWC:'HPQ',HUL:'HUL',NCS:'NCL',HLY:'HHD',FGD:'FGH',CAI:'STR',LVP:'LIV'};
Object.keys(GC).forEach(function(k){ if(O.gates[k]) O.gates[k].crs=GC[k]; });
var GM={LHR:'Heathrow Airport',LGW:'Gatwick Airport',STN:'Stansted Airport',LTN:'Luton Airport',LCY:'London City Airport',SEN:'London Southend Airport',MAN:'Manchester Airport',LPL:'Liverpool John Lennon Airport',BHX:'Birmingham Airport',EDI:'Edinburgh Airport',GLA:'Glasgow Airport',PIK:'Glasgow Prestwick Airport',NCL:'Newcastle Airport',BRS:'Bristol Airport',CWL:'Cardiff Airport',SOU:'Southampton Airport',STP:'London St Pancras International',FOL:'Eurotunnel Le Shuttle Folkestone',DOV:'Port of Dover',NHV:'Newhaven Ferry Port',PME:'Portsmouth International Port',PLY:'Plymouth Ferry Port',HWC:'Harwich International Port',HUL:'Hull Ferry Terminal',NCS:'DFDS Terminal North Shields',HLY:'Holyhead Port',FGD:'Fishguard Harbour',CAI:'Cairnryan Port',LVP:'Birkenhead Ferry Terminal'};
Object.keys(GM).forEach(function(k){ if(O.gates[k]) O.gates[k].gmap=GM[k]; });
var INFO={LHR:'https://www.heathrow.com/transport-and-directions',LGW:'https://www.gatwickairport.com/transport-options/train.html',STN:'https://www.stanstedairport.com/getting-to-and-from/',MAN:'https://www.manchesterairport.co.uk/getting-to-and-from/'};
Object.keys(INFO).forEach(function(k){ O.gates[k].info=INFO[k]; });
var UPD={STP:'https://www.eurostar.com/uk-en/travel-info/travel-updates',DOV:'https://www.poferries.com/en/travel-information/sailing-updates',HUL:'https://www.poferries.com/en/travel-information/sailing-updates',CAI:'https://www.stenaline.co.uk/customer-service/latest-sailing-updates',NHV:'https://www.dfds.com/en-gb/passenger-ferries/travel-updates',NCS:'https://www.dfds.com/en-gb/passenger-ferries/travel-updates',HWC:'https://www.stenaline.co.uk/customer-service/latest-sailing-updates',HLY:'https://www.stenaline.co.uk/customer-service/latest-sailing-updates',FGD:'https://www.stenaline.co.uk/customer-service/latest-sailing-updates',LVP:'https://www.stenaline.co.uk/customer-service/latest-sailing-updates',PME:'https://www.brittany-ferries.co.uk/information/sailing-updates',PLY:'https://www.brittany-ferries.co.uk/information/sailing-updates'};
Object.keys(UPD).forEach(function(k){ O.gates[k].upd=UPD[k]; });

/* Plainer wording for check in at each gateway */
['LHR','MAN'].forEach(function(k){O.gates[k].leadText='Airlines usually ask for two to three hours before an international flight. Check what yours says.'});
['LGW','STN','LTN','BHX','EDI','GLA','NCL','BRS','LPL','PIK','CWL','SOU','SEN','LCY'].forEach(function(k){O.gates[k].leadText='Most airlines ask for about two hours before an international flight. Check what yours says, and allow longer in summer.'});
O.gates.STP.leadText='Eurostar asks Standard travellers to arrive 75 to 90 minutes before. If you are not an EU citizen, allow extra for the Entry Exit System kiosks.';

/* RIAT: say plainly that the travel plan is not out yet */
O.shows.riat.soon=true;
O.shows.riat.last=[['shuttle','Rail shuttle to Boscombe Down','The organisers plan rail shuttle buses from Salisbury, Andover and Swindon, plus Park and Ride. The details are due closer to the show.']];
O.shows.riat.note='RIAT moves to MOD Boscombe Down, near Amesbury, from 2027. The full travel plan is not out yet, so please check the official site and this page again before you book trains.';
O.shows.riat.ends='18:00';
O.shows.midlands.note='The 2027 dates were still to be confirmed on the official site when I last checked. The festival runs into the evening with night glows, so check the last trains from Redditch before you stay late.';

O.entryChecked='Checked on GOV.UK, NHS and TfL on 20 December 2026. Rules can change, so always read the official page before you travel.';
O.showsChecked='Dates and details checked on each show\u2019s official website on 20 December 2026. Hotel towns are my own suggestion.';

O.entry=[
 {c:'#D74949',i:'i-pass',t:'ETA, Electronic Travel Authorisation',p:'Most visitors who don\u2019t need a visa must get an ETA before they travel. It is permission to travel, not a visa.',
  r:[['Cost','£20 each, not refundable'],['Who','Everyone, babies included'],['Apply','UK ETA app or GOV.UK'],['Allow','Up to 3 working days'],['Lasts','2 years, trips up to 6 months']],
  l:['Not needed by British or Irish citizens, UK visa holders or people living in the UK.'],a:'Only use GOV.UK or the official UK ETA app. Copycat websites charge far more.',u:[['Apply on GOV.UK','https://www.gov.uk/eta'],['Who doesn\u2019t need one','https://www.gov.uk/eta/when-not-need-eta']]},
 {c:'#6950A1',i:'i-law',t:'Visas',p:'Some nationalities need a Standard Visitor visa instead of an ETA. The GOV.UK checker tells you in a couple of minutes.',
  r:[['Cost','£135'],['Stay','Up to 6 months'],['Apply','Up to 3 months before']],a:'If you need a visa, I would apply as soon as your show dates are confirmed.',u:[['Check if you need a visa','https://www.gov.uk/check-uk-visa'],['Standard Visitor visa','https://www.gov.uk/standard-visitor']]},
 {c:'#32B4AF',i:'i-shield',t:'At the border',p:'An officer may ask why you are visiting. Keep your passport out of its cover and families together.',
  r:[['Passport','Valid for your whole stay'],['eGates','Age 8 and over, biometric passport'],['Under 18s','Use eGates with an adult']],
  l:['eGates are open to passports from the EU, USA, Canada, Australia, New Zealand, Japan, Singapore, South Korea, Switzerland, Norway, Iceland and Liechtenstein.'],a:'Have your hotel booking and show tickets on your phone, so you can show why you are here.',u:[['At UK border control','https://www.gov.uk/uk-border-control/at-border-control']]},
 {c:'#44AED6',i:'i-bag',t:'What you can bring in',p:'The allowances are the same from the EU and the rest of the world.',
  r:[['Other goods','Up to £390'],['Spirits','4 litres'],['Wine','18 litres'],['Cigarettes','200'],['Cash','Declare £10,000 or more']],
  l:['From outside the EU, no meat or dairy at all.','From the EU, no pork, beef, lamb, cheese, milk or butter. Bread, biscuits and chocolate are fine.'],u:[['Bringing goods into the UK','https://www.gov.uk/bringing-goods-into-uk-personal-use/arriving-in-Great-Britain'],['Food you can bring','https://www.gov.uk/bringing-food-into-great-britain']]},
 {c:'#C2255C',i:'i-law',t:'Laws worth knowing',p:'A few UK rules surprise visitors, and some carry prison sentences.',
  l:['Knives: the only one you can carry in public without good reason is a folding, non locking pocket knife with a blade of 3 inches or less. Lock knives never count.','Pepper spray and stun guns are illegal and count as firearms.','Drones: never fly over crowds. I would leave yours at home on show day.','You must be 18 to buy alcohol.','No smoking indoors in public places or on public transport.'],
  a:'Showground security searches bags, so anything banned will be taken off you at the gate.',u:[['Carrying knives','https://www.gov.uk/buying-carrying-knives'],['Where you can fly a drone','https://www.caa.co.uk/drones/getting-started-with-drones-and-model-aircraft/where-you-can-fly/']]},
 {c:'#13293C',i:'i-car',t:'Driving here',p:'If you hire a car or bring your own, these are the big ones.',
  r:[['Drive on','The left'],['Licence','Up to 12 months on yours'],['Towns','30 mph, often 20 in Wales'],['Motorways','70 mph'],['Phone','No hand held use, even in a queue']],
  l:['The drink drive limit is lower in Scotland than in England and Wales. The only safe amount is none.','London\u2019s ULEZ costs £12.50 a day, and foreign vehicles must register even if they pass. There is a Congestion Charge in central London too.'],u:[['Driving on a foreign licence','https://www.gov.uk/driving-nongb-licence'],['London ULEZ','https://tfl.gov.uk/modes/driving/ultra-low-emission-zone']]},
 {c:'#2BA84A',i:'i-plus',t:'Health and the NHS',p:'You will be looked after in an emergency, but not all care is free for visitors.',
  r:[['A&E','Free for everyone'],['NHS 111','Free advice, call or online'],['Hospital stay','Usually charged to visitors'],['EU visitors','Bring your EHIC']],
  a:'I would always travel with insurance that covers medical care in the UK.',u:[['NHS care for visitors','https://www.nhs.uk/nhs-services/visiting-or-moving-to-england/visitors-who-do-not-need-to-pay-for-nhs-treatment/']]},
 {c:'#E0592A',i:'i-info',t:'Help and money',p:'Numbers to save in your phone before you land.',
  r:[['Emergency','999'],['Police, not urgent','101'],['Not English?','Say your language when they answer'],['VAT refunds','None in Great Britain shops']],
  a:'Most places take cards and phone payments, but I would carry a little cash for small stalls.',u:[['Contact the police','https://www.police.uk/contact/'],['Tax free shopping rules','https://www.gov.uk/tax-on-shopping/taxfree-shopping']]},
 {c:'#0E5F5B',i:'i-exit',t:'Leaving for Europe',p:'Going home by Eurostar, Le Shuttle or a Dover ferry, the European border is checked here in the UK before you board.',
  r:[['Where','St Pancras, Folkestone, Dover'],['Who','Non EU travellers'],['What','Fingerprints and a photo, first time'],['Cost','Free']],
  a:'This is the Entry Exit System. It adds time, so please don\u2019t arrive late for your train or ferry home.',u:[['EU Entry Exit System','https://www.gov.uk/guidance/eu-entryexit-system']]}
];

O.glossary=[
 ['ETA','Electronic Travel Authorisation. The digital permission most visitors need before travelling to the UK. It costs £20.'],
 ['EES','The EU Entry Exit System. Non EU travellers going to Europe give fingerprints and a photo at St Pancras, Folkestone or Dover.'],
 ['eGates','Automatic passport gates at UK airports and stations. You scan your own passport and face.'],
 ['Advance ticket','A cheaper train ticket for one named train only. If you miss that train, it is usually no longer valid.'],
 ['Off-Peak','A flexible train ticket for quieter times of day. You can take any train within those times.'],
 ['Anytime','The most flexible train ticket. Any train, any time on the day.'],
 ['Railcard','A card that costs £35 a year and takes a third off most train fares. Visitors can buy them too.'],
 ['Contactless','Paying by tapping a bank card, phone or watch on the reader. It works on London transport and many buses.'],
 ['The Tube','The London Underground, the city\u2019s metro.'],
 ['Elizabeth line','A newer London railway, shown in purple, running from Heathrow across central London.'],
 ['Park and Ride','You park in a big car park away from the show, then a bus takes you in.'],
 ['Showground','The whole area of the show, including car parks, stalls and the crowd line.'],
 ['Crowd line','The front edge of the public area, facing the runway or sea where the aircraft fly.'],
 ['Static display','Aircraft parked on the ground for you to look at, rather than flying.'],
 ['Shuttle bus','A bus run just for the show, usually between the station and the entrance.'],
 ['Rail replacement bus','A bus that runs in place of trains when a line is closed for work. It is shown on journey planners.'],
 ['A&E','Accident and Emergency, the hospital department for urgent care.'],
 ['Le Shuttle','The train that carries cars through the Channel Tunnel between Calais and Folkestone.'],
 ['Delay Repay','Money back from a train company when your train is late. Each company sets its own rules.']
];

O.big=[
 {k:'riat',c:'#6950A1',img:IMG+'rafale.jpg',alt:'A French Air Force Rafale jet in flight',dates:'16 to 18 July 2027',off:'https://www.airtattoo.com/',
  rows:[['Tickets','On sale now. Under 18s free with an adult'],['Fly into','Southampton is closest, then Bristol or Heathrow'],['Stay in','Salisbury. Amesbury is nearer but small, Andover is another option'],['Travel','Rail shuttle buses planned from Salisbury, Andover and Swindon, plus Park and Ride. Details due closer to the show'],['Hotels','RIAT is opening a hotel booking tool for ticket holders, with some free shuttles. An official campsite next to the airfield is planned too']],
  tip:'The world\u2019s biggest military airshow is moving home for 2027. I would book your room early and check back, as I will add the full travel plan the moment it is out.'},
 {k:'cosford',c:'#D74949',img:IMG+'typhoon-static.jpg',alt:'An RAF Typhoon on the ground',dates:'Sunday 13 June 2027',off:'https://cosfordairshow.co.uk/',
  rows:[['Tickets','Online only, in advance. Adults £50, under 16s free with an adult. No sales on the gate'],['Fly into','Birmingham'],['Stay in','Wolverhampton or Telford, a short train ride away'],['Travel','Cosford station is a few minutes\u2019 walk from the entrance. Expect queues at the station after the show'],['Hotels','No official partner. The show website lists local hotels']],
  tip:'Download or screenshot your ticket before you arrive. Phone signal on the airfield can be poor.'},
 {k:'duxford',c:'#32B4AF',img:IMG+'b17.jpg',alt:'A B-17 Flying Fortress in flight',dates:'June to October 2027',off:'https://www.iwm.org.uk/airshows',
  rows:[['Shows','Summer Air Show 19 to 20 June, Flying Evening 14 August, Battle of Britain 11 to 12 September, Flying Finale 2 October'],['Tickets','Buy in advance. Adults from £51, 15 and under free'],['Fly into','Stansted, then Cambridge in about 35 minutes'],['Stay in','Cambridge'],['Travel','Free event shuttle buses from Cambridge station and Trumpington Park and Ride']],
  tip:'If you drive, book a parking permit with your ticket. By train, the shuttle from Cambridge is the easy way in.'}
];

O.other=[
 {k:'shuttleworth',img:IMG+'swordfish.jpg',dates:'9 May to 25 September 2027',off:'https://www.shuttleworth.org/air-shows',rows:[['Entry','Ticketed, under 18s free'],['Station','Biggleswade, then the show shuttle, £10 return'],['Stay in','Biggleswade, or Bedford for more hotels'],['Fly into','Luton']]},
 {k:'midlands',img:IMG+'thunderbolt.jpg',dates:'Early June 2027, to be confirmed',off:'https://www.midlandsairfestival.com/',rows:[['Entry','Ticketed, with camping for 3 day ticket holders'],['Station','Redditch, then the 247 bus or a taxi'],['Stay in','Stratford upon Avon or Redditch'],['Fly into','Birmingham']]},
 {k:'headcorn',img:'https://jskedge1.github.io/airshow-pages/camping-layout/img/e0c95ed4bee341b0.webp',dates:'26 to 27 June 2027',off:'https://www.headcornaerodrome.co.uk/events',rows:[['Entry','Ticketed'],['Station','Headcorn, then a short taxi'],['Stay in','Ashford or Maidstone'],['Fly into','Gatwick, or come by Eurostar or Dover']]},
 {k:'southport',free:1,img:'https://static.wixstatic.com/media/a0546b_eca2a0e42f7a4b93bb8fd2e5bb4b471b~mv2.jpg',dates:'26 June 2027, with Armed Forces Day',off:'https://www.visitsouthport.com/airshow',rows:[['Entry','Free on the seafront'],['Station','Southport, about 10 minutes\u2019 walk'],['Stay in','Southport, or Liverpool by train'],['Fly into','Liverpool or Manchester']]},
 {k:'wales',free:1,img:IMG+'chinook.jpg',dates:'24 to 25 July 2027',off:'https://www.visitswanseabay.com/wales-airshow/',rows:[['Entry','Free on Swansea Bay'],['Station','Swansea, then local buses or Park and Ride'],['Stay in','Swansea'],['Fly into','Cardiff or Bristol, or sail into Fishguard or Pembroke']]},
 {k:'blackpool',free:1,img:'https://static.wixstatic.com/media/a0546b_a7b4f37f7bba44838efc5d671948ae61~mv2.jpg',dates:'7 to 8 August 2027',off:'https://www.visitblackpool.com/things-to-do/events/blackpool-air-show/',rows:[['Entry','Free on the promenade'],['Station','Blackpool North'],['Stay in','Blackpool'],['Fly into','Manchester']]},
 {k:'eastbourne',free:1,img:IMG+'blenheim-smoke.jpg',dates:'12 to 15 August 2027',off:'https://www.visiteastbourne.com/airshow',rows:[['Entry','Free on the seafront'],['Station','Eastbourne, then a walk or the number 3 bus'],['Stay in','Eastbourne'],['Fly into','Gatwick, or sail into Newhaven']]},
 {k:'clacton',free:1,img:IMG+'pitts.jpg',dates:'26 to 27 August 2027',off:'https://www.clactonairshow.com/',rows:[['Entry','Free on the seafront'],['Station','Clacton on Sea, 15 minutes\u2019 walk'],['Stay in','Clacton, or Colchester by train'],['Fly into','Stansted or Southend, or sail into Harwich']]},
 {k:'gransden',img:IMG+'spitfire.jpg',dates:'29 August 2027',off:'',rows:[['Entry','Ticketed'],['Station','St Neots, then a taxi'],['Stay in','St Neots or Cambridge'],['Fly into','Stansted or Luton']]},
 {k:'ayr',free:1,img:IMG+'c17.jpg',dates:'3 to 4 September 2027',off:'https://destinationsouthayrshire.co.uk/ayrshow/',rows:[['Entry','Free on the Low Green'],['Station','Ayr, 15 to 20 minutes\u2019 walk'],['Stay in','Ayr, or Glasgow by train'],['Fly into','Prestwick, ten minutes away']]}
];

/* Fares: checked date and today's price link per tab */
var M=O.fares.more;
M.air.checked='20 December 2026'; M.air.src=[['Heathrow','https://www.heathrow.com/transport-and-directions'],['Gatwick','https://www.gatwickairport.com/transport-options/train.html'],['Stansted Express','https://www.stanstedexpress.com/']];
M.rail.checked='20 December 2026'; M.rail.src=[['Eurostar','https://www.eurostar.com/uk-en'],['LeShuttle','https://www.leshuttle.com/']];
M.sea.checked='20 December 2026'; M.sea.src=[['Dutchflyer','https://www.greateranglia.co.uk/tickets-fares/discounts/dutchflyer-rail-and-sail-to-holland'],['DFDS','https://www.dfds.com/en-gb/passenger-ferries'],['P&O Ferries','https://www.poferries.com/']];
M.pass.checked='20 December 2026'; M.pass.src=[['Railcards','https://www.railcard.co.uk/'],['BritRail','https://www.britrail.com/']];
M.bus.checked='20 December 2026'; M.bus.src=[['£2 bus fares','https://www.gov.uk/government/speeches/2-bus-fares-from-january-2027'],['National Express','https://www.nationalexpress.com/']];
M.pass.l.push('Pay with Visa, Mastercard or Amex. I would buy an e-ticket online before you travel, so there is nothing to collect at a station machine.');

O.wrong=[
 {c:'#D74949',i:'i-train',t:'Missed or delayed train',p:'If a late train makes you miss your next one, Off-Peak and Anytime tickets let you take the next train. With an Advance ticket, take the next train from the same company and tell staff.',l:['Speak to staff or use a help point straight away.','Keep your tickets and any receipts.','Claim Delay Repay from the train company if you are late.'],u:[['Live disruption','https://www.nationalrail.co.uk/status-and-disruptions/'],['Refunds and compensation','https://www.nationalrail.co.uk/help-and-assistance/compensation-and-refunds/']]},
 {c:'#E0592A',i:'i-warn',t:'Engineering works and strikes',p:'Lines are often closed for work at weekends, which is when most shows are. A rail replacement bus may run instead.',l:['Check the week before and again the night before.','Strikes are announced in advance on National Rail.'],u:[['Engineering works','https://www.nationalrail.co.uk/engineering-works/'],['Strikes','https://www.nationalrail.co.uk/travel-information/industrial-action/']]},
 {c:'#44AED6',i:'i-ship',t:'Ferry or Eurostar disrupted',p:'Weather can delay sailings and the tunnel can have problems. Contact your operator before you set off for the port or station.',u:[['Eurostar updates','https://www.eurostar.com/uk-en/travel-info/travel-updates'],['P&O Ferries','https://www.poferries.com/en/travel-information/sailing-updates'],['DFDS','https://www.dfds.com/en-gb/passenger-ferries/travel-updates'],['Stena Line','https://www.stenaline.co.uk/customer-service/latest-sailing-updates'],['Brittany Ferries','https://www.brittany-ferries.co.uk/information/sailing-updates']]},
 {c:'#6950A1',i:'i-access',t:'Help with getting around',p:'If you are disabled or need help with bags or steps, train staff will help you on and off. Book through the Passenger Assist app, online or on 0800 022 3720, up to two hours before. You can also just turn up and ask.',u:[['Passenger Assist','https://www.nationalrail.co.uk/help-and-assistance/passenger-assist/']]},
 {c:'#13293C',i:'i-bed',t:'Stuck for the night',p:'If the railway lets you down, the train company will try to get you home or find you a room where it reasonably can. Taxis and hotels you book yourself are not normally paid back.',l:['A flexible ticket home gives you more choice.','Save a hotel near your gateway as a back up plan.'],u:[['National Rail Conditions of Travel','https://www.nationalrail.co.uk/nrcot/']]},
 {c:'#2BA84A',i:'i-plus',t:'Medical help',p:'Call 999 in an emergency. For anything less urgent, NHS 111 gives free advice by phone or online, and every show has first aid on site.',u:[['NHS 111','https://111.nhs.uk/']]}
];

O.keep=[
 ['Find your airshow','Every featured show','air-shows-guides','#6950A1','i-pin'],
 ['Public transport','Every train and bus, show by show','airshow-public-transport','#D74949','i-train'],
 ['Places to stay','Hotels near the shows','first-airshow-accommodation','#13293C','i-bed'],
 ['Camping at airshows','Pitch up at or near the show','camping-at-airshows','#2BA84A','i-bed'],
 ['Aircraft line ups','Who is flying in 2027','aircraft-participation','#32B4AF','i-plane'],
 ['Your first airshow','Start here if it is all new','planning-your-first-airshow','#44AED6','i-info'],
 ['What to pack','The kit list for the day','first-airshow-what-to-pack','#C2255C','i-bag'],
 ['Security and bag searches','What you can take in','airshow-security','#0E5F5B','i-shield'],
 ['Getting home','Beat the queues after the show','getting-home-from-an-airshow','#E0592A','i-exit'],
 ['The night before','A printable tick list','night-before-an-airshow','#6950A1','i-clock'],
 ['Airshows on a budget','Where the savings are','airshows-on-a-budget','#2BA84A','i-pound'],
 ['A calm visit','For those who find crowds hard','calm-airshow-visit','#44AED6','i-ear']
];

/* Trip planner wording */
O.plan[4].items[3]=['Leave before the rush if you have a connection','Check your last train or shuttle before the flying starts, and leave before the final displays if your journey is tight.'];
O.plan[5].items[1]=['Be at your gateway in good time','Use Heading Home above, and allow extra at St Pancras, Folkestone and Dover for the European border checks.',1];
O.plan[1].items[1]=['Apply for your ETA, or a visa if you need one','£20 each on the official UK ETA app or GOV.UK, babies included. Allow up to three working days. Check first whether your passport needs a visa instead.',1];

/* Questions */
O.faq=[
 ['Do I need an ETA to visit a UK airshow?','Most visitors who don\u2019t need a visa must get an ETA (Electronic Travel Authorisation) before they travel, including visitors from the EU and the USA. It costs £20 each, babies included, and lasts two years. British and Irish citizens don\u2019t need one. Please check the <a href="https://www.gov.uk/eta" target="_blank" rel="noopener">official GOV.UK page</a> for your passport before you book.'],
 ['Can I buy show tickets from abroad?','Yes. The ticketed shows sell online and send e-tickets, which you can keep on your phone. Some shows, like the RAF Air Show at Cosford, only sell in advance, with nothing on the gate. I would save or screenshot your tickets before you leave the hotel.'],
 ['Is RIAT still at RAF Fairford?','No. From 2027 the Royal International Air Tattoo moves to MOD Boscombe Down, near Amesbury in Wiltshire. The travel plan is not out yet. I will add it to this page as soon as it is.'],
 ['Which airport should I fly into?','It depends on the show. Stansted suits Duxford, Birmingham suits Cosford and the Midlands Air Festival, Manchester suits Blackpool and Southport, Gatwick suits Eastbourne and Headcorn, and Prestwick suits Ayr. For RIAT, Southampton is closest. Try the route finder to see which works best for you.'],
 ['Can I go home on the evening of the show?','You can, but I wouldn\u2019t. Everyone leaves a big show at once, and car parks, shuttles and stations fill up. If you must, leave before the final displays to beat the rush. Otherwise book your way home for the next day and enjoy the whole show.'],
 ['Is it better to hire a car or use the train?','For most shows on this site I would use the train. Show car parks get very busy, and driving on the left after a long flight is hard work. A car makes more sense for Headcorn, or if you bring your own over on Le Shuttle or a ferry.'],
 ['Can I bring my suitcase into the showground?','I would advise against it. Bags are searched at the gate and there is nowhere to store a case. Leave it at your hotel, or at a left luggage office at a big station on the way.'],
 ['Will my bank card work?','Visa and Mastercard work almost everywhere, including contactless on London transport and most buses. Some cards, like Diners or UnionPay, are often refused, so bring a Visa or Mastercard as well.'],
 ['I use a wheelchair. Can I still get there by train?','Yes. Book Passenger Assist through its app, online or on 0800 022 3720 and staff will help you on and off. Each show guide on this site has its own accessibility section, with parking and viewing areas.'],
 ['Can I get the VAT back on things I buy?','Not in England, Scotland or Wales. Tax free shopping for visitors has stopped, so the price on the tag is what you pay, unless the shop posts the item to your home abroad.'],
 ['Are drones allowed at airshows?','No. Never fly a drone over crowds or near an airshow. Please leave it at home.'],
 ['Is the show commentary only in English?','Yes, it is in English. Stewards are friendly and will help if you ask, and most programmes have photos of each aircraft, so they are easy to follow.']
];
})(window.OVERSEAS);
window.OVERSEAS.cards[0]={c:'#D74949',i:'i-ticket',t:'How the day runs',p:'Gates open in the morning, and the main flying usually runs from late morning through the afternoon.',r:[['Arrive','Early, an hour before flying'],['Front row seat','Head there first and save your pitch'],['Programme','Buy one, it lists the display order']],a:'Before the flying starts, look round the static aircraft, the trade stalls and the food. Some aircraft are opened up for you to take a look inside, and you can buy exclusive merch in or outside them.'};

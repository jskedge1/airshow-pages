/* Airshow travel: the door to show route engine. Taken from journey-planner.js without its screens, so the
   rail map, typical times, show arrival stations and live departures stay the same. stations-all.js sits beside it. */
(function () {
  'use strict';
  /* ---------- operators: brand colour, text colour ---------- */
  var OP = {
    'Greater Anglia': ['#D70428', '#fff'], 'c2c': ['#B7007C', '#fff'], 'LNER': ['#CE0E2D', '#fff'],
    'Avanti West Coast': ['#004354', '#fff'], 'GWR': ['#0A493E', '#fff'], 'CrossCountry': ['#660F21', '#fff'],
    'TransPennine Express': ['#1C4C9C', '#fff'], 'Northern': ['#262262', '#fff'], 'East Midlands Railway': ['#713563', '#fff'],
    'Thameslink': ['#E9438D', '#fff'], 'Great Northern': ['#2A6EBB', '#fff'], 'Southern': ['#5C9E2E', '#fff'],
    'Southeastern': ['#0B8FCF', '#fff'], 'South Western Railway': ['#24398C', '#fff'], 'Chiltern Railways': ['#0099C4', '#fff'],
    'West Midlands Railway': ['#E07709', '#fff'], 'Transport for Wales': ['#C8102E', '#fff'], 'Merseyrail': ['#FFD600', '#13293C'],
    'ScotRail': ['#1E467D', '#fff'], 'Elizabeth line': ['#6950A1', '#fff'], 'Stansted Express': ['#6B4C9A', '#fff'],
    'London Northwestern Railway': ['#00A651', '#fff'], 'Tube': ['#13293C', '#fff'], 'Walk': ['#6B7C89', '#fff']
  };

  /* ---------- stations: CRS code: [name, lat, lon] ---------- */
  var STA = {
    KGX: ['London Kings Cross', 51.5320, -0.1233], STP: ['London St Pancras', 51.5308, -0.1260], EUS: ['London Euston', 51.5282, -0.1337],
    PAD: ['London Paddington', 51.5154, -0.1755], LST: ['London Liverpool Street', 51.5178, -0.0817], FST: ['London Fenchurch Street', 51.5115, -0.0784],
    VIC: ['London Victoria', 51.4952, -0.1441], WAT: ['London Waterloo', 51.5031, -0.1132], LBG: ['London Bridge', 51.5050, -0.0860],
    CHX: ['London Charing Cross', 51.5080, -0.1247], MYB: ['London Marylebone', 51.5225, -0.1631], BFR: ['London Blackfriars', 51.5116, -0.1035],
    ZFD: ['Farringdon', 51.5203, -0.1053], CLJ: ['Clapham Junction', 51.4642, -0.1703], SRA: ['Stratford', 51.5416, -0.0034],
    SFA: ['Stratford International', 51.5448, -0.0087], TOM: ['Tottenham Hale', 51.5882, -0.0601], FPK: ['Finsbury Park', 51.5643, -0.1065],
    ECR: ['East Croydon', 51.3755, -0.0927], BKG: ['Barking', 51.5396, 0.0809], UPM: ['Upminster', 51.5590, 0.2510],
    BEF: ['Benfleet', 51.5442, 0.5617], LES: ['Leigh-on-Sea', 51.5414, 0.6503], SOC: ['Southend Central', 51.5374, 0.7116],
    WIC: ['Wickford', 51.6088, 0.5194], RLG: ['Rayleigh', 51.5876, 0.6025], SOV: ['Southend Victoria', 51.5415, 0.7115],
    SNF: ['Shenfield', 51.6309, 0.3297], CHM: ['Chelmsford', 51.7364, 0.4686], WTM: ['Witham', 51.8059, 0.6390],
    COL: ['Colchester', 51.9007, 0.8925], MNG: ['Manningtree', 51.9490, 1.0453], IPS: ['Ipswich', 52.0507, 1.1446],
    SMK: ['Stowmarket', 52.1900, 1.0000], DIS: ['Diss', 52.3740, 1.1235], NRW: ['Norwich', 52.6270, 1.3068],
    TLS: ['Thorpe-le-Soken', 51.8475, 1.1612], CLT: ['Clacton-on-Sea', 51.7940, 1.1543],
    HWN: ['Harlow Town', 51.7810, 0.0950], BIS: ['Bishops Stortford', 51.8667, 0.1647], SSD: ['Stansted Airport', 51.8888, 0.2610],
    AUD: ['Audley End', 52.0045, 0.2073], WLF: ['Whittlesford Parkway', 52.1036, 0.1659], CBG: ['Cambridge', 52.1943, 0.1374],
    NMK: ['Newmarket', 52.2378, 0.4061], BSE: ['Bury St Edmunds', 52.2537, 0.7130], ELY: ['Ely', 52.3913, 0.2669],
    TTF: ['Thetford', 52.4198, 0.7458], KLN: ['Kings Lynn', 52.7539, 0.4035], GYM: ['Great Yarmouth', 52.6122, 1.7206],
    LWT: ['Lowestoft', 52.4745, 1.7497],
    SVG: ['Stevenage', 51.9017, -0.2071], HIT: ['Hitchin', 51.9535, -0.2633], LET: ['Letchworth Garden City', 51.9800, -0.2295],
    RYS: ['Royston', 52.0533, -0.0269], BIW: ['Biggleswade', 52.0847, -0.2613], SDY: ['Sandy', 52.1249, -0.2810],
    SNO: ['St Neots', 52.2316, -0.2474], HUN: ['Huntingdon', 52.3285, -0.1918], PBO: ['Peterborough', 52.5748, -0.2502],
    SAC: ['St Albans City', 51.7504, -0.3277], LTN: ['Luton Airport Parkway', 51.8724, -0.3956], BDM: ['Bedford', 52.1362, -0.4793],
    KET: ['Kettering', 52.3935, -0.7311], MHR: ['Market Harborough', 52.4800, -0.9091], LEI: ['Leicester', 52.6314, -1.1253],
    LBO: ['Loughborough', 52.7790, -1.1960], DBY: ['Derby', 52.9165, -1.4632], CHD: ['Chesterfield', 53.2381, -1.4199],
    SHF: ['Sheffield', 53.3784, -1.4620], NOT: ['Nottingham', 52.9471, -1.1463],
    BTN: ['Brighton', 50.8290, -0.1413], HHE: ['Haywards Heath', 51.0053, -0.1053], GTW: ['Gatwick Airport', 51.1565, -0.1610],
    LWS: ['Lewes', 50.8706, 0.0113], EBN: ['Eastbourne', 50.7695, 0.2813], BEX: ['Bexhill', 50.8410, 0.4769],
    HGS: ['Hastings', 50.8577, 0.5761], WRH: ['Worthing', 50.8183, -0.3762], CCH: ['Chichester', 50.8320, -0.7817],
    HAV: ['Havant', 50.8545, -0.9816], SOU: ['Southampton Central', 50.9075, -1.4140], BMH: ['Bournemouth', 50.7272, -1.8645],
    PMH: ['Portsmouth Harbour', 50.7969, -1.1080], GLD: ['Guildford', 51.2370, -0.5800], WOK: ['Woking', 51.3185, -0.5569],
    BSK: ['Basingstoke', 51.2685, -1.0873], WIN: ['Winchester', 51.0672, -1.3197], ADV: ['Andover', 51.2115, -1.4920],
    SAL: ['Salisbury', 51.0705, -1.8064],
    SEV: ['Sevenoaks', 51.2766, 0.1817], TON: ['Tonbridge', 51.1913, 0.2709], PDW: ['Paddock Wood', 51.1824, 0.3891],
    MRN: ['Marden', 51.1715, 0.4930], SPU: ['Staplehurst', 51.1712, 0.5503], HCN: ['Headcorn', 51.1659, 0.6274],
    PLC: ['Pluckley', 51.1567, 0.7473], AFK: ['Ashford International', 51.1435, 0.8752], TBW: ['Tunbridge Wells', 51.1302, 0.2627],
    EBD: ['Ebbsfleet International', 51.4429, 0.3207], CBW: ['Canterbury West', 51.2843, 1.0752], RAM: ['Ramsgate', 51.3410, 1.4064],
    BMS: ['Bromley South', 51.4000, 0.0175], CTM: ['Chatham', 51.3803, 0.5210], FAV: ['Faversham', 51.3125, 0.8910],
    CBE: ['Canterbury East', 51.2741, 1.0767], DVP: ['Dover Priory', 51.1257, 1.3051],
    RDG: ['Reading', 51.4588, -0.9719], DID: ['Didcot Parkway', 51.6110, -1.2425], OXF: ['Oxford', 51.7535, -1.2700],
    SWI: ['Swindon', 51.5655, -1.7855], CPM: ['Chippenham', 51.4625, -2.1153], BTH: ['Bath Spa', 51.3776, -2.3571],
    BRI: ['Bristol Temple Meads', 51.4491, -2.5813], BPW: ['Bristol Parkway', 51.5137, -2.5420], NWP: ['Newport', 51.5888, -3.0002],
    CDF: ['Cardiff Central', 51.4760, -3.1791], BGN: ['Bridgend', 51.5070, -3.5753], PTA: ['Port Talbot Parkway', 51.5916, -3.7808],
    NTH: ['Neath', 51.6624, -3.8073], SWA: ['Swansea', 51.6253, -3.9415], LLE: ['Llanelli', 51.6739, -4.1612],
    CMN: ['Carmarthen', 51.8531, -4.3058], TAU: ['Taunton', 51.0234, -3.1026], EXD: ['Exeter St Davids', 50.7293, -3.5434],
    NTA: ['Newton Abbot', 50.5296, -3.5992], PLY: ['Plymouth', 50.3778, -4.1434], BOD: ['Bodmin Parkway', 50.4459, -4.6631],
    TRU: ['Truro', 50.2638, -5.0647], PNZ: ['Penzance', 50.1218, -5.5326], KEM: ['Kemble', 51.6767, -2.0222],
    STD: ['Stroud', 51.7445, -2.2193], GCR: ['Gloucester', 51.8655, -2.2387], CNM: ['Cheltenham Spa', 51.8973, -2.0993],
    HWY: ['High Wycombe', 51.6295, -0.7451], BIT: ['Bicester Village', 51.8935, -1.1488], BAN: ['Banbury', 52.0601, -1.3283],
    LMS: ['Leamington Spa', 52.2846, -1.5361], BMO: ['Birmingham Moor Street', 52.4791, -1.8924], BHM: ['Birmingham New Street', 52.4778, -1.8990],
    BHI: ['Birmingham International', 52.4508, -1.7258], COV: ['Coventry', 52.4006, -1.5134], RUG: ['Rugby', 52.3790, -1.2502],
    MKC: ['Milton Keynes Central', 52.0342, -0.7741], NMP: ['Northampton', 52.2378, -0.9068], NUN: ['Nuneaton', 52.5265, -1.4642],
    WVH: ['Wolverhampton', 52.5879, -2.1195], COS: ['Cosford', 52.6403, -2.3054], TFC: ['Telford Central', 52.6807, -2.4407],
    SHR: ['Shrewsbury', 52.7119, -2.7495], STA: ['Stafford', 52.8040, -2.1219], SOT: ['Stoke-on-Trent', 53.0080, -2.1808],
    MAC: ['Macclesfield', 53.2593, -2.1215], SPT: ['Stockport', 53.4055, -2.1626], MAN: ['Manchester Piccadilly', 53.4774, -2.2309],
    CRE: ['Crewe', 53.0896, -2.4329], RUN: ['Runcorn', 53.3387, -2.7392], LIV: ['Liverpool Lime Street', 53.4076, -2.9772],
    LVC: ['Liverpool Central', 53.4045, -2.9790], WBQ: ['Warrington Bank Quay', 53.3920, -2.6040], WGN: ['Wigan North Western', 53.5435, -2.6333],
    WGW: ['Wigan Wallgate', 53.5448, -2.6330], PRE: ['Preston', 53.7563, -2.7083], BON: ['Bolton', 53.5740, -2.4256],
    KKM: ['Kirkham and Wesham', 53.7870, -2.8818], BPN: ['Blackpool North', 53.8216, -3.0490], BPB: ['Blackpool Pleasure Beach', 53.7869, -3.0533],
    BPS: ['Blackpool South', 53.7986, -3.0493], FBY: ['Formby', 53.5531, -3.0710], SOP: ['Southport', 53.6466, -3.0024],
    LAN: ['Lancaster', 54.0486, -2.8075], OXN: ['Oxenholme Lake District', 54.3053, -2.7220], PNR: ['Penrith', 54.6618, -2.7586],
    CAR: ['Carlisle', 54.8906, -2.9335], LOC: ['Lockerbie', 55.1229, -3.3532], GLC: ['Glasgow Central', 55.8589, -4.2580],
    GLQ: ['Glasgow Queen Street', 55.8622, -4.2510], EDB: ['Edinburgh Waverley', 55.9520, -3.1890], HYM: ['Haymarket', 55.9459, -3.2184],
    PYG: ['Paisley Gilmour Street', 55.8472, -4.4243], KWN: ['Kilwinning', 55.6526, -4.7097], IRV: ['Irvine', 55.6110, -4.6750],
    TRN: ['Troon', 55.5429, -4.6553], PRA: ['Prestwick Airport', 55.5091, -4.6141], NOA: ['Newton-on-Ayr', 55.4733, -4.6249],
    AYR: ['Ayr', 55.4579, -4.6266], KMK: ['Kilmarnock', 55.6117, -4.4989], DMF: ['Dumfries', 55.0726, -3.6044],
    STG: ['Stirling', 56.1196, -3.9356], PTH: ['Perth', 56.3920, -3.4392], INV: ['Inverness', 57.4800, -4.2232],
    KDY: ['Kirkcaldy', 56.1123, -3.1673], DEE: ['Dundee', 56.4566, -2.9714], ABD: ['Aberdeen', 57.1435, -2.0985],
    LDS: ['Leeds', 53.7951, -1.5476], WKF: ['Wakefield Westgate', 53.6834, -1.5072], DON: ['Doncaster', 53.5222, -1.1400],
    RET: ['Retford', 53.3150, -0.9475], NNG: ['Newark North Gate', 53.0817, -0.7998], GRA: ['Grantham', 52.9063, -0.6420],
    YRK: ['York', 53.9577, -1.0932], DAR: ['Darlington', 54.5203, -1.5474], DHM: ['Durham', 54.7794, -1.5818],
    NCL: ['Newcastle', 54.9684, -1.6174], BWK: ['Berwick-upon-Tweed', 55.7743, -2.0107], HUD: ['Huddersfield', 53.6485, -1.7845],
    HUL: ['Hull', 53.7442, -0.3459], SBY: ['Selby', 53.7826, -1.0636], MBR: ['Middlesbrough', 54.5791, -1.2346],
    HEX: ['Hexham', 54.9733, -2.0947], HFX: ['Halifax', 53.7209, -1.8536], BBN: ['Blackburn', 53.7465, -2.4793],
    BYM: ['Burnley Manchester Road', 53.7856, -2.2491], BDI: ['Bradford Interchange', 53.7915, -1.7495], LCN: ['Lincoln', 53.2264, -0.5398],
    CTR: ['Chester', 53.1966, -2.8800], WRX: ['Wrexham General', 53.0503, -3.0021], RHL: ['Rhyl', 53.3184, -3.4891],
    LLJ: ['Llandudno Junction', 53.2837, -3.8092], BNG: ['Bangor', 53.2223, -4.1357], HHD: ['Holyhead', 53.3078, -4.6309],
    HFD: ['Hereford', 52.0612, -2.7084], AGV: ['Abergavenny', 51.8168, -3.0096], WOF: ['Worcester Foregate Street', 52.1956, -2.2216],
    GMV: ['Great Malvern', 52.1090, -2.3180], MCN: ['Machynlleth', 52.5951, -3.8547], AYW: ['Aberystwyth', 52.4140, -4.0817],
    UNI: ['University (Birmingham)', 52.4511, -1.9365], RDC: ['Redditch', 52.3060, -1.9450],
    SUN: ['Sunderland', 54.9054, -1.3826], HPL: ['Hartlepool', 54.6863, -1.2069], SCA: ['Scarborough', 54.2798, -0.4059],
    MDE: ['Maidstone East', 51.2779, 0.5213], MIA: ['Manchester Airport', 53.3650, -2.2730],
    SWF: ['South Woodham Ferrers', 51.6493, 0.6064], BUU: ['Burnham-on-Crouch', 51.6334, 0.8142], SMN: ['Southminster', 51.6607, 0.8350],
    BTR: ['Braintree', 51.8754, 0.5568], MKT: ['Marks Tey', 51.8810, 0.7832], KEL: ['Kelvedon', 51.8406, 0.7026], SUY: ['Sudbury', 52.0362, 0.7357],
    WON: ['Walton-on-the-Naze', 51.8460, 1.2675], FRI: ['Frinton-on-Sea', 51.8380, 1.2433], HPQ: ['Harwich International', 51.9474, 1.2554], HWC: ['Harwich Town', 51.9441, 1.2866],
    FLX: ['Felixstowe', 51.9670, 1.3505], CMR: ['Cromer', 52.9302, 1.2928], SHM: ['Sheringham', 52.9413, 1.2097], NWA: ['North Walsham', 52.8170, 1.3843],
    BXB: ['Broxbourne', 51.7466, -0.0110], WAR: ['Ware', 51.8079, -0.0287], HFE: ['Hertford East', 51.7990, -0.0730]
  };

  /* ---------- lines: [operator, line name, [code, minutes from start], ...] typical times ---------- */
  var LINES = [
    ['Greater Anglia', 'Liverpool Street to Norwich', [['LST', 0], ['SNF', 25], ['CHM', 35], ['WTM', 45], ['COL', 55], ['MNG', 65], ['IPS', 72], ['SMK', 84], ['DIS', 95], ['NRW', 112]]],
    ['Greater Anglia', 'Liverpool Street to Clacton-on-Sea', [['LST', 0], ['SNF', 25], ['CHM', 35], ['WTM', 45], ['COL', 57], ['TLS', 74], ['CLT', 86]]],
    ['Greater Anglia', 'Liverpool Street to Southend Victoria', [['LST', 0], ['SRA', 7], ['SNF', 25], ['WIC', 36], ['RLG', 43], ['SOV', 55]]],
    ['Greater Anglia', 'Liverpool Street to Cambridge', [['LST', 0], ['TOM', 12], ['HWN', 30], ['BIS', 40], ['AUD', 55], ['WLF', 63], ['CBG', 75]]],
    ['Stansted Express', 'Liverpool Street to Stansted Airport', [['LST', 0], ['TOM', 15], ['BIS', 38], ['SSD', 48]]],
    ['Greater Anglia', 'Cambridge to Ipswich', [['CBG', 0], ['NMK', 22], ['BSE', 42], ['SMK', 58], ['IPS', 72]]],
    ['Greater Anglia', 'Cambridge to Norwich', [['CBG', 0], ['ELY', 15], ['TTF', 40], ['NRW', 80]]],
    ['Greater Anglia', 'Norwich to Great Yarmouth', [['NRW', 0], ['GYM', 33]]],
    ['Greater Anglia', 'Norwich to Lowestoft', [['NRW', 0], ['LWT', 40]]],
    ['Greater Anglia', 'East Suffolk line', [['IPS', 0], ['LWT', 90]]],
    ['c2c', 'Fenchurch Street to Southend', [['FST', 0], ['BKG', 12], ['UPM', 21], ['BEF', 36], ['LES', 43], ['SOC', 50]]],
    ['Great Northern', 'Kings Cross to Cambridge', [['KGX', 0], ['FPK', 6], ['SVG', 25], ['HIT', 32], ['LET', 37], ['RYS', 47], ['CBG', 60]]],
    ['Great Northern', 'Cambridge to Kings Lynn', [['CBG', 0], ['ELY', 15], ['KLN', 45]]],
    ['Thameslink', 'Brighton to Bedford', [['BTN', 0], ['HHE', 15], ['GTW', 30], ['ECR', 45], ['LBG', 60], ['BFR', 64], ['ZFD', 68], ['STP', 72], ['SAC', 90], ['LTN', 100], ['BDM', 125]]],
    ['Thameslink', 'Horsham to Peterborough', [['GTW', 0], ['ECR', 15], ['LBG', 30], ['BFR', 34], ['ZFD', 38], ['STP', 42], ['FPK', 50], ['SVG', 70], ['HIT', 77], ['BIW', 88], ['SDY', 92], ['SNO', 100], ['HUN', 108], ['PBO', 122]]],
    ['LNER', 'East Coast main line', [['KGX', 0], ['SVG', 20], ['PBO', 45], ['GRA', 65], ['NNG', 78], ['RET', 92], ['DON', 100], ['YRK', 120], ['DAR', 150], ['DHM', 167], ['NCL', 180], ['BWK', 225], ['EDB', 270]]],
    ['LNER', 'Kings Cross to Leeds', [['KGX', 0], ['SVG', 20], ['PBO', 45], ['GRA', 65], ['NNG', 78], ['DON', 100], ['WKF', 118], ['LDS', 133]]],
    ['LNER', 'Newark to Lincoln', [['NNG', 0], ['LCN', 25]]],
    ['ScotRail', 'Edinburgh to Aberdeen', [['EDB', 0], ['HYM', 4], ['KDY', 35], ['DEE', 80], ['ABD', 145]]],
    ['ScotRail', 'Glasgow to Inverness', [['GLQ', 0], ['STG', 30], ['PTH', 62], ['INV', 210]]],
    ['ScotRail', 'Edinburgh to Glasgow Queen Street', [['EDB', 0], ['HYM', 4], ['GLQ', 50]]],
    ['ScotRail', 'Glasgow Central to Ayr', [['GLC', 0], ['PYG', 10], ['KWN', 30], ['IRV', 35], ['TRN', 42], ['PRA', 46], ['NOA', 52], ['AYR', 55]]],
    ['ScotRail', 'Carlisle to Glasgow via Kilmarnock', [['CAR', 0], ['DMF', 35], ['KMK', 110], ['GLC', 150]]],
    ['Avanti West Coast', 'Euston to Glasgow', [['EUS', 0], ['MKC', 32], ['RUG', 50], ['CRE', 95], ['WBQ', 115], ['WGN', 125], ['PRE', 140], ['LAN', 155], ['OXN', 170], ['PNR', 195], ['CAR', 210], ['GLC', 285]]],
    ['Avanti West Coast', 'Euston to Birmingham and Wolverhampton', [['EUS', 0], ['MKC', 32], ['RUG', 50], ['COV', 60], ['BHI', 70], ['BHM', 82], ['WVH', 102]]],
    ['Avanti West Coast', 'Euston to Manchester', [['EUS', 0], ['MKC', 32], ['SOT', 85], ['MAC', 100], ['SPT', 112], ['MAN', 125]]],
    ['Avanti West Coast', 'Euston to Liverpool', [['EUS', 0], ['MKC', 32], ['STA', 75], ['CRE', 95], ['RUN', 110], ['LIV', 130]]],
    ['Avanti West Coast', 'Euston to Blackpool North', [['EUS', 0], ['MKC', 32], ['CRE', 95], ['WGN', 125], ['PRE', 140], ['KKM', 152], ['BPN', 165]]],
    ['Avanti West Coast', 'Birmingham to Edinburgh', [['BHM', 0], ['WVH', 18], ['CRE', 55], ['PRE', 105], ['LAN', 120], ['OXN', 135], ['PNR', 160], ['CAR', 175], ['LOC', 195], ['EDB', 250]]],
    ['Avanti West Coast', 'Birmingham to Glasgow', [['BHM', 0], ['WVH', 18], ['CRE', 55], ['PRE', 105], ['LAN', 120], ['OXN', 135], ['PNR', 160], ['CAR', 175], ['GLC', 245]]],
    ['East Midlands Railway', 'Norwich to Liverpool', [['NRW', 0], ['TTF', 30], ['ELY', 55], ['PBO', 85], ['GRA', 110], ['NOT', 145], ['SHF', 195], ['SPT', 245], ['MAN', 255], ['LIV', 310]]],
    ['TransPennine Express', 'Manchester to Scotland', [['MAN', 0], ['BON', 15], ['PRE', 45], ['LAN', 60], ['OXN', 75], ['PNR', 100], ['CAR', 115], ['LOC', 135], ['EDB', 195]]],
    ['TransPennine Express', 'Newcastle to Liverpool', [['NCL', 0], ['DHM', 15], ['DAR', 33], ['YRK', 65], ['LDS', 90], ['HUD', 110], ['MAN', 140], ['LIV', 180]]],
    ['TransPennine Express', 'Leeds to Hull', [['LDS', 0], ['SBY', 30], ['HUL', 60]]],
    ['TransPennine Express', 'Manchester to Sheffield', [['MAN', 0], ['SHF', 52]]],
    ['Northern', 'Manchester to Blackpool North', [['MAN', 0], ['BON', 17], ['PRE', 50], ['KKM', 62], ['BPN', 75]]],
    ['Northern', 'Preston to Blackpool South', [['PRE', 0], ['KKM', 12], ['BPB', 28], ['BPS', 33]]],
    ['Northern', 'York to Blackpool North', [['YRK', 0], ['LDS', 25], ['BDI', 45], ['HFX', 57], ['BYM', 85], ['BBN', 100], ['PRE', 118], ['KKM', 128], ['BPN', 140]]],
    ['Northern', 'Manchester to Southport', [['MAN', 0], ['BON', 20], ['WGW', 40], ['SOP', 78]]],
    ['Northern', 'Newcastle to Carlisle', [['NCL', 0], ['HEX', 30], ['CAR', 85]]],
    ['Northern', 'Darlington to Middlesbrough', [['DAR', 0], ['MBR', 28]]],
    ['Northern', 'Sheffield to Leeds', [['SHF', 0], ['LDS', 45]]],
    ['Merseyrail', 'Northern line to Southport', [['LVC', 0], ['FBY', 30], ['SOP', 45]]],
    ['CrossCountry', 'North East to South West', [['EDB', 0], ['BWK', 40], ['NCL', 90], ['DHM', 105], ['DAR', 122], ['YRK', 150], ['LDS', 175], ['SHF', 215], ['DBY', 245], ['BHM', 285], ['CNM', 325], ['BPW', 355], ['BRI', 368], ['TAU', 400], ['EXD', 430], ['NTA', 450], ['PLY', 485], ['BOD', 515], ['TRU', 545], ['PNZ', 590]]],
    ['CrossCountry', 'Manchester to Birmingham', [['MAN', 0], ['SPT', 10], ['MAC', 22], ['SOT', 40], ['STA', 58], ['WVH', 72], ['BHM', 90]]],
    ['CrossCountry', 'Birmingham to Bournemouth', [['BHM', 0], ['LMS', 30], ['BAN', 50], ['OXF', 72], ['RDG', 98], ['BSK', 115], ['WIN', 132], ['SOU', 145], ['BMH', 180]]],
    ['CrossCountry', 'Birmingham to Stansted Airport', [['BHM', 0], ['NUN', 25], ['LEI', 55], ['PBO', 110], ['ELY', 140], ['CBG', 155], ['SSD', 185]]],
    ['East Midlands Railway', 'St Pancras to Sheffield', [['STP', 0], ['LTN', 25], ['BDM', 40], ['KET', 55], ['MHR', 65], ['LEI', 75], ['LBO', 86], ['DBY', 100], ['CHD', 120], ['SHF', 135]]],
    ['East Midlands Railway', 'St Pancras to Nottingham', [['STP', 0], ['LTN', 25], ['BDM', 40], ['KET', 55], ['MHR', 65], ['LEI', 75], ['NOT', 100]]],
    ['GWR', 'Paddington to Bristol', [['PAD', 0], ['RDG', 25], ['DID', 40], ['SWI', 55], ['CPM', 70], ['BTH', 82], ['BRI', 97]]],
    ['GWR', 'Paddington to Swansea', [['PAD', 0], ['RDG', 25], ['DID', 40], ['SWI', 55], ['BPW', 80], ['NWP', 98], ['CDF', 112], ['BGN', 132], ['PTA', 147], ['NTH', 155], ['SWA', 170]]],
    ['GWR', 'Paddington to Penzance', [['PAD', 0], ['RDG', 25], ['TAU', 105], ['EXD', 125], ['NTA', 145], ['PLY', 180], ['BOD', 215], ['TRU', 250], ['PNZ', 295]]],
    ['GWR', 'Paddington to Cheltenham', [['PAD', 0], ['RDG', 25], ['DID', 40], ['SWI', 55], ['KEM', 75], ['STD', 92], ['GCR', 108], ['CNM', 120]]],
    ['GWR', 'Paddington to Oxford', [['PAD', 0], ['RDG', 25], ['DID', 40], ['OXF', 55]]],
    ['GWR', 'Bristol to Exeter', [['BRI', 0], ['TAU', 35], ['EXD', 60]]],
    ['GWR', 'Cardiff to Portsmouth', [['CDF', 0], ['NWP', 15], ['BRI', 50], ['BTH', 65], ['SAL', 120], ['SOU', 155], ['PMH', 200]]],
    ['Transport for Wales', 'Manchester to South Wales', [['MAN', 0], ['CRE', 35], ['SHR', 70], ['HFD', 125], ['AGV', 150], ['NWP', 172], ['CDF', 187], ['BGN', 210], ['NTH', 238], ['SWA', 250]]],
    ['Transport for Wales', 'Holyhead to Cardiff', [['HHD', 0], ['BNG', 30], ['LLJ', 50], ['RHL', 65], ['CTR', 100], ['WRX', 115], ['SHR', 150], ['HFD', 205], ['AGV', 230], ['NWP', 252], ['CDF', 267]]],
    ['Transport for Wales', 'Chester to Crewe', [['CTR', 0], ['CRE', 25]]],
    ['Transport for Wales', 'Swansea to Carmarthen', [['SWA', 0], ['LLE', 15], ['CMN', 45]]],
    ['Transport for Wales', 'Cambrian line', [['BHI', 0], ['BHM', 12], ['WVH', 32], ['TFC', 52], ['SHR', 72], ['MCN', 150], ['AYW', 185]]],
    ['West Midlands Railway', 'Birmingham to Shrewsbury via Cosford', [['BHM', 0], ['WVH', 18], ['COS', 33], ['TFC', 43], ['SHR', 62]]],
    ['West Midlands Railway', 'Cross City line to Redditch', [['BHM', 0], ['UNI', 7], ['RDC', 35]]],
    ['West Midlands Railway', 'Birmingham to Worcester and Hereford', [['BMO', 0], ['WOF', 45], ['GMV', 60], ['HFD', 85]]],
    ['Chiltern Railways', 'Marylebone to Birmingham', [['MYB', 0], ['HWY', 25], ['BIT', 50], ['BAN', 62], ['LMS', 77], ['BMO', 105]]],
    ['Chiltern Railways', 'Marylebone to Oxford', [['MYB', 0], ['HWY', 25], ['BIT', 50], ['OXF', 65]]],
    ['Southern', 'Victoria to Eastbourne', [['VIC', 0], ['CLJ', 7], ['ECR', 17], ['GTW', 32], ['HHE', 45], ['LWS', 63], ['EBN', 86]]],
    ['Southern', 'Brighton to Hastings', [['BTN', 0], ['LWS', 15], ['EBN', 35], ['BEX', 50], ['HGS', 62]]],
    ['Southern', 'Ashford to Brighton via Hastings (Marshlink)', [['AFK', 0], ['HGS', 40], ['BEX', 52], ['EBN', 65], ['LWS', 85], ['BTN', 100]]],
    ['Southern', 'Brighton to Southampton', [['BTN', 0], ['WRH', 20], ['CCH', 50], ['HAV', 63], ['SOU', 105]]],
    ['Southern', 'Victoria to Brighton', [['VIC', 0], ['CLJ', 7], ['ECR', 17], ['GTW', 32], ['HHE', 45], ['BTN', 60]]],
    ['South Western Railway', 'Waterloo to Bournemouth', [['WAT', 0], ['CLJ', 7], ['WOK', 25], ['BSK', 45], ['WIN', 60], ['SOU', 75], ['BMH', 110]]],
    ['South Western Railway', 'Waterloo to Portsmouth', [['WAT', 0], ['CLJ', 7], ['WOK', 25], ['GLD', 35], ['HAV', 80], ['PMH', 95]]],
    ['South Western Railway', 'Waterloo to Exeter', [['WAT', 0], ['CLJ', 7], ['WOK', 25], ['BSK', 45], ['ADV', 65], ['SAL', 85], ['EXD', 200]]],
    ['Southeastern', 'Charing Cross to Ashford via Headcorn', [['CHX', 0], ['LBG', 7], ['SEV', 30], ['TON', 40], ['PDW', 47], ['MRN', 52], ['SPU', 56], ['HCN', 60], ['PLC', 66], ['AFK', 78]]],
    ['Southeastern', 'Charing Cross to Hastings', [['CHX', 0], ['LBG', 7], ['SEV', 30], ['TON', 40], ['TBW', 52], ['HGS', 95]]],
    ['Southeastern', 'High Speed to Ashford', [['STP', 0], ['SFA', 7], ['EBD', 17], ['AFK', 37]]],
    ['Southeastern', 'Ashford to Ramsgate', [['AFK', 0], ['CBW', 18], ['RAM', 42]]],
    ['Southeastern', 'Victoria to Dover', [['VIC', 0], ['BMS', 15], ['CTM', 40], ['FAV', 60], ['CBE', 70], ['DVP', 92]]],
    ['London Northwestern Railway', 'Euston to Birmingham via Northampton', [['EUS', 0], ['MKC', 35], ['NMP', 55], ['RUG', 75], ['COV', 88], ['BHI', 98], ['BHM', 110]]],
    ['Greater Anglia', 'Wickford to Southminster', [['WIC', 0], ['SWF', 8], ['BUU', 22], ['SMN', 28]]],
    ['Greater Anglia', 'Liverpool Street to Braintree', [['LST', 0], ['SRA', 7], ['SNF', 25], ['CHM', 35], ['WTM', 45], ['BTR', 62]]],
    ['Greater Anglia', 'Liverpool Street to Colchester (stopping)', [['LST', 0], ['SRA', 7], ['SNF', 25], ['CHM', 37], ['WTM', 48], ['KEL', 55], ['MKT', 61], ['COL', 68]]],
    ['Greater Anglia', 'Marks Tey to Sudbury', [['MKT', 0], ['SUY', 19]]],
    ['Greater Anglia', 'Colchester to Walton-on-the-Naze', [['COL', 0], ['TLS', 15], ['FRI', 24], ['WON', 28]]],
    ['Greater Anglia', 'Manningtree to Harwich Town', [['MNG', 0], ['HPQ', 13], ['HWC', 20]]],
    ['Greater Anglia', 'Ipswich to Felixstowe', [['IPS', 0], ['FLX', 26]]],
    ['Greater Anglia', 'Norwich to Sheringham', [['NRW', 0], ['NWA', 22], ['CMR', 45], ['SHM', 58]]],
    ['Greater Anglia', 'Liverpool Street to Hertford East', [['LST', 0], ['TOM', 13], ['BXB', 33], ['WAR', 47], ['HFE', 54]]],
    ['ScotRail', 'Glasgow to Aberdeen', [['GLQ', 0], ['STG', 28], ['PTH', 60], ['DEE', 85], ['ABD', 160]]],
    ['ScotRail', 'Edinburgh to Inverness', [['EDB', 0], ['HYM', 4], ['PTH', 75], ['INV', 215]]],
    ['ScotRail', 'Edinburgh to Stirling', [['EDB', 0], ['HYM', 4], ['STG', 50]]],
    ['Northern', 'Newcastle to Middlesbrough via Sunderland', [['NCL', 0], ['SUN', 20], ['HPL', 45], ['MBR', 70]]],
    ['TransPennine Express', 'York to Scarborough', [['YRK', 0], ['SCA', 50]]],
    ['TransPennine Express', 'Manchester Airport to Manchester', [['MIA', 0], ['MAN', 18]]],
    ['Northern', 'Liverpool to Blackpool North', [['LIV', 0], ['WGN', 35], ['PRE', 55], ['KKM', 68], ['BPN', 82]]],
    ['LNER', 'Kings Cross to Hull', [['KGX', 0], ['SVG', 20], ['PBO', 45], ['GRA', 65], ['NNG', 78], ['RET', 92], ['DON', 100], ['SBY', 125], ['HUL', 160]]],
    ['Southeastern', 'Victoria to Ashford via Maidstone East', [['VIC', 0], ['BMS', 15], ['MDE', 58], ['AFK', 88]]],
    ['Elizabeth line', 'Elizabeth line', [['PAD', 0], ['ZFD', 9], ['LST', 12], ['SRA', 20], ['SNF', 45]]],
    /* links between stations: walks and the Tube across London */
    ['Tube', 'Across London', [['KGX', 0], ['LST', 15]]], ['Tube', 'Across London', [['KGX', 0], ['VIC', 18]]],
    ['Tube', 'Across London', [['KGX', 0], ['WAT', 22]]], ['Tube', 'Across London', [['KGX', 0], ['PAD', 22]]],
    ['Tube', 'Across London', [['EUS', 0], ['VIC', 15]]], ['Tube', 'Across London', [['EUS', 0], ['WAT', 15]]],
    ['Tube', 'Across London', [['EUS', 0], ['LST', 20]]], ['Tube', 'Across London', [['EUS', 0], ['LBG', 18]]],
    ['Tube', 'Across London', [['LST', 0], ['VIC', 22]]], ['Tube', 'Across London', [['LST', 0], ['LBG', 15]]],
    ['Tube', 'Across London', [['LST', 0], ['WAT', 20]]], ['Tube', 'Across London', [['WAT', 0], ['LBG', 12]]],
    ['Tube', 'Across London', [['VIC', 0], ['WAT', 15]]], ['Tube', 'Across London', [['VIC', 0], ['PAD', 20]]],
    ['Tube', 'Across London', [['PAD', 0], ['WAT', 20]]], ['Tube', 'Across London', [['MYB', 0], ['PAD', 15]]],
    ['Tube', 'Across London', [['MYB', 0], ['KGX', 15]]], ['Tube', 'Across London', [['FST', 0], ['LBG', 15]]],
    ['Tube', 'Across London', [['CHX', 0], ['VIC', 12]]], ['Tube', 'Across London', [['STP', 0], ['LST', 15]]],
    ['Walk', 'Short walk', [['KGX', 0], ['STP', 6]]], ['Walk', 'Short walk', [['KGX', 0], ['EUS', 12]]],
    ['Walk', 'Short walk', [['LST', 0], ['FST', 10]]], ['Walk', 'Short walk', [['WAT', 0], ['CHX', 10]]],
    ['Walk', 'Short walk', [['SRA', 0], ['SFA', 10]]], ['Walk', 'Short walk', [['LIV', 0], ['LVC', 8]]],
    ['Walk', 'Short walk', [['GLQ', 0], ['GLC', 10]]], ['Walk', 'Short walk', [['BHM', 0], ['BMO', 6]]],
    ['Walk', 'Short walk', [['WGN', 0], ['WGW', 4]]], ['Walk', 'Short walk', [['BPN', 0], ['BPS', 40]]]
  ];

  /* ---------- the shows: arrival stations and the last leg ---------- */
  var SITE = 'https://www.ukairshowguide.co.uk/';
  var SHOWS = {
    cosford: { name: 'The RAF Air Show', page: 'cosfordairshow', train: 'train-to-cosford', dest: [52.6402, -2.3076], pc: 'TF11 8UP', time: '09:00',
      arr: [{ c: 'COS', m: 5, how: 'walk', t: 'Cosford station is under 300 metres from the entrance. It really is a few minutes on foot, so this is the easy one.' }] },
    midlands: { name: 'Midlands Air Festival', page: 'midlandsairfestival', train: 'train-to-midlands', dest: [52.1990, -1.8980], pc: 'B49 5NJ', time: '10:00',
      arr: [{ c: 'RDC', m: 30, how: 'bus', t: 'From Redditch station take the Diamond 247 bus, which stops right by the Ragley Hall main entrance. There is no Sunday service, so on a Sunday I would book a taxi from the station.' }] },
    eastbourne: { name: 'Eastbourne Airshow', page: 'eastbourneairshow', train: 'train-to-eastbourne', dest: [50.7615, 0.2830], time: '10:00',
      arr: [{ c: 'EBN', m: 15, how: 'walk', t: 'From Eastbourne station it is about 10 to 15 minutes on foot to the Western Lawns. If you want a shorter walk, the number 3 bus goes from stop R1 down towards Meads.' }] },
    clacton: { name: 'Clacton Air Show', page: 'clactonairshow', train: 'train-to-clacton', dest: [51.7860, 1.1400], time: '10:00',
      arr: [{ c: 'CLT', m: 15, how: 'walk', t: 'From Clacton-on-Sea station it is about a 15 minute walk down to the seafront and the West Greensward.' },
            { c: 'COL', m: 65, how: 'bus', t: 'If you are coming through Colchester, the Central Connect 74, 74B and 76 buses run into Clacton, or stay on the train to Clacton-on-Sea.' }] },
    wales: { name: 'Wales Airshow', page: 'walesairshow', train: 'train-to-swansea', dest: [51.6150, -3.9550], time: '10:00',
      arr: [{ c: 'SWA', m: 25, how: 'bus', t: 'From Swansea station the local buses run into town and towards the seafront, and they were free at weekends in 2026. Please read the road closures on the show page first, as stops can move on Airshow weekend.' }] },
    duxford: { name: 'Duxford Air Shows', page: 'duxfordairshows', train: 'train-to-duxford', dest: [52.0950, 0.1320], pc: 'CB22 4QR', time: '09:00',
      arr: [{ c: 'CBG', m: 30, how: 'shuttle', t: 'For the big Air Shows there is a free shuttle bus from Cambridge station, stand 5, taking about 30 minutes. This is the one I would use.' },
            { c: 'WLF', m: 10, how: 'taxi', t: 'Whittlesford Parkway is the nearest station. It is about 30 minutes on foot, or about 5 minutes in a taxi.' }] },
    shuttleworth: { name: 'Shuttleworth Air Shows', page: 'shuttleworthairshows', train: 'train-to-shuttleworth', dest: [52.0880, -0.3180], pc: 'SG18 9DT', time: '09:00',
      arr: [{ c: 'BIW', m: 15, how: 'shuttle', t: 'On show days the Shuttleworth shuttle bus runs from Biggleswade station, £10 return, and you book it with your tickets.' },
            { c: 'BDM', m: 25, how: 'taxi', t: 'Bedford is about 9.5 miles away, roughly 20 minutes by taxi. I would book it before you go.' }] },
    gransden: { name: 'Little Gransden Air & Car Show', page: 'little-gransden-air-and-car-show', train: 'train-to-little-gransden', dest: [52.1660, -0.1540], pc: 'SG19 3BP', time: '10:00',
      arr: [{ c: 'SNO', m: 20, how: 'taxi', t: 'St Neots is about 6 miles from the airfield, around 15 to 20 minutes by taxi. The Whippet 18 runs on weekdays and Saturdays only, so for a Sunday I would book a taxi or share a lift.' }] },
    headcorn: { name: 'Headcorn Airshow', page: 'headcorn-air-show', train: 'train-to-headcorn', dest: [51.1570, 0.6820], time: '10:00',
      arr: [{ c: 'HCN', m: 35, how: 'walk', t: 'Headcorn station is about a mile and a half from the aerodrome, along country lanes. I would think about a taxi for that last stretch, especially with children.' }] },
    southport: { name: 'Southport Air Show', page: 'southport-air-show', train: 'train-to-southport', dest: [53.6510, -3.0100], pc: 'PR8 1RY', time: '10:00',
      arr: [{ c: 'SOP', m: 10, how: 'walk', t: 'From Southport station it is about 10 minutes on foot to the seafront.' }] },
    blackpool: { name: 'Blackpool Air Show', page: 'blackpool-air-show', train: 'train-to-blackpool', dest: [53.8100, -3.0560], pc: 'FY1 4BJ', time: '10:00',
      arr: [{ c: 'BPN', m: 25, how: 'walk', t: 'From Blackpool North it is about 15 minutes to the Tower and a bit further to Central Pier. The trams along the front are handy if you have little legs with you.' },
            { c: 'BPS', m: 20, how: 'walk', t: 'Blackpool South and Pleasure Beach get trains from Preston, hourly on Saturdays and every two hours on Sundays, then it is a walk or tram up the front.' }] },
    ayr: { name: 'International Ayr Show', page: 'international-ayr-show', train: 'train-to-ayr', dest: [55.4630, -4.6340], pc: 'KA7 2UP', time: '10:00',
      arr: [{ c: 'AYR', m: 20, how: 'walk', t: 'From Ayr station it is about 15 to 20 minutes on foot to the Low Green.' }] },
    riat: { name: 'Royal International Air Tattoo', page: 'riat', dest: [51.1520, -1.7470], time: '08:00', soon: true,
      arr: [{ c: 'SAL', m: 30, how: 'taxi', t: 'RIAT moves to MOD Boscombe Down for 2027 and the travel plan isn’t out yet. Salisbury is the nearest big station, so I have planned to there for now. I will add the shuttles and Park and Ride as soon as they are announced.' }] }
  };
  var ORDER = ['riat', 'cosford', 'midlands', 'eastbourne', 'clacton', 'wales', 'duxford', 'shuttleworth', 'gransden', 'headcorn', 'southport', 'blackpool', 'ayr'];
  /* ---------- every major station, by region: [name shown, [station codes]] ---------- */
  var HUBS = [
    ['Big cities', [['London', ['KGX', 'STP', 'EUS', 'PAD', 'LST', 'FST', 'VIC', 'WAT', 'LBG', 'CHX', 'MYB']], ['Birmingham', ['BHM', 'BMO']], ['Manchester', ['MAN']], ['Liverpool', ['LIV']], ['Leeds', ['LDS']], ['Sheffield', ['SHF']], ['Newcastle', ['NCL']], ['Glasgow', ['GLC', 'GLQ']], ['Edinburgh', ['EDB']], ['Bristol', ['BRI']], ['Cardiff', ['CDF']], ['Nottingham', ['NOT']]]],
    ['London and the South East', [['London', ['KGX', 'STP', 'EUS', 'PAD', 'LST', 'FST', 'VIC', 'WAT', 'LBG', 'CHX', 'MYB']], ['Southend', ['SOC', 'SOV']], ['Chelmsford', ['CHM']], ['Brighton', ['BTN']], ['Gatwick Airport', ['GTW']], ['Ashford', ['AFK']], ['Maidstone', ['MDE']], ['Canterbury', ['CBW', 'CBE']], ['Dover', ['DVP']], ['Ramsgate', ['RAM']], ['Hastings', ['HGS']], ['Reading', ['RDG']], ['Oxford', ['OXF']], ['Guildford', ['GLD']], ['Portsmouth', ['PMH']], ['Southampton', ['SOU']], ['Milton Keynes', ['MKC']], ['Luton', ['LTN']]]],
    ['East of England', [['Cambridge', ['CBG']], ['Colchester', ['COL']], ['Ipswich', ['IPS']], ['Norwich', ['NRW']], ['Peterborough', ['PBO']], ['Ely', ['ELY']], ['Kings Lynn', ['KLN']], ['Bury St Edmunds', ['BSE']], ['Lowestoft', ['LWT']], ['Great Yarmouth', ['GYM']], ['Stansted Airport', ['SSD']], ['Bedford', ['BDM']], ['Stevenage', ['SVG']],
      ['Southend Victoria', ['SOV']], ['Southminster', ['SMN']], ['Braintree', ['BTR']], ['Sudbury', ['SUY']], ['Clacton-on-Sea', ['CLT']], ['Walton-on-the-Naze', ['WON']], ['Harwich Town', ['HWC']], ['Felixstowe', ['FLX']], ['Sheringham', ['SHM']], ['Hertford East', ['HFE']]]],
    ['South West', [['Penzance', ['PNZ']], ['Truro', ['TRU']], ['Plymouth', ['PLY']], ['Exeter', ['EXD']], ['Taunton', ['TAU']], ['Bristol', ['BRI']], ['Bath', ['BTH']], ['Swindon', ['SWI']], ['Gloucester', ['GCR']], ['Cheltenham', ['CNM']], ['Salisbury', ['SAL']], ['Bournemouth', ['BMH']]]],
    ['Wales', [['Cardiff', ['CDF']], ['Newport', ['NWP']], ['Swansea', ['SWA']], ['Carmarthen', ['CMN']], ['Aberystwyth', ['AYW']], ['Abergavenny', ['AGV']], ['Wrexham', ['WRX']], ['Llandudno Junction', ['LLJ']], ['Bangor', ['BNG']], ['Holyhead', ['HHD']]]],
    ['Midlands', [['Birmingham', ['BHM', 'BMO']], ['Coventry', ['COV']], ['Wolverhampton', ['WVH']], ['Leicester', ['LEI']], ['Nottingham', ['NOT']], ['Derby', ['DBY']], ['Stoke-on-Trent', ['SOT']], ['Stafford', ['STA']], ['Shrewsbury', ['SHR']], ['Telford', ['TFC']], ['Hereford', ['HFD']], ['Worcester', ['WOF']], ['Northampton', ['NMP']], ['Lincoln', ['LCN']]]],
    ['North West', [['Manchester', ['MAN']], ['Manchester Airport', ['MIA']], ['Liverpool', ['LIV']], ['Preston', ['PRE']], ['Blackpool', ['BPN']], ['Wigan', ['WGN']], ['Bolton', ['BON']], ['Lancaster', ['LAN']], ['Carlisle', ['CAR']], ['Chester', ['CTR']], ['Crewe', ['CRE']], ['Warrington', ['WBQ']]]],
    ['Yorkshire and the North East', [['Leeds', ['LDS']], ['Sheffield', ['SHF']], ['York', ['YRK']], ['Bradford', ['BDI']], ['Huddersfield', ['HUD']], ['Doncaster', ['DON']], ['Hull', ['HUL']], ['Scarborough', ['SCA']], ['Darlington', ['DAR']], ['Middlesbrough', ['MBR']], ['Durham', ['DHM']], ['Newcastle', ['NCL']], ['Sunderland', ['SUN']]]],
    ['Scotland', [['Glasgow', ['GLC', 'GLQ']], ['Edinburgh', ['EDB']], ['Stirling', ['STG']], ['Perth', ['PTH']], ['Dundee', ['DEE']], ['Aberdeen', ['ABD']], ['Inverness', ['INV']], ['Kirkcaldy', ['KDY']], ['Kilmarnock', ['KMK']], ['Dumfries', ['DMF']]]]
  ];

  /* ---------- graph ---------- */
  var ADJ = {}, SERVES = {}; // ADJ['CRS|li'] = [[CRS, li, mins]]
  LINES.forEach(function (L, li) {
    var st = L[2];
    for (var i = 0; i < st.length; i++) {
      (SERVES[st[i][0]] = SERVES[st[i][0]] || []).push(li);
      if (i) {
        var a = st[i - 1][0], b = st[i][0], d = Math.max(2, st[i][1] - st[i - 1][1]);
        (ADJ[a + '|' + li] = ADJ[a + '|' + li] || []).push([b, li, d]);
        (ADJ[b + '|' + li] = ADJ[b + '|' + li] || []).push([a, li, d]);
      }
    }
  });
  var isLink = function (li) { return LINES[li][0] === 'Tube' || LINES[li][0] === 'Walk'; };
  function route(from, to) {
    if (from === to) return { mins: 0, legs: [] };
    var dist = {}, prev = {}, Q = [];
    (SERVES[from] || []).forEach(function (li) { var k = from + '|' + li; dist[k] = 0; Q.push([0, k]); });
    var push = function (it) { Q.push(it); var i = Q.length - 1; while (i) { var j = (i - 1) >> 1; if (Q[j][0] <= Q[i][0]) break; var t = Q[i]; Q[i] = Q[j]; Q[j] = t; i = j; } };
    var pop = function () { var top = Q[0], last = Q.pop(); if (Q.length) { Q[0] = last; var i = 0; for (;;) { var a = 2 * i + 1, b = a + 1, m = i; if (a < Q.length && Q[a][0] < Q[m][0]) m = a; if (b < Q.length && Q[b][0] < Q[m][0]) m = b; if (m === i) break; var t = Q[i]; Q[i] = Q[m]; Q[m] = t; i = m; } } return top; };
    Q.sort(function (x, y) { return x[0] - y[0]; });
    while (Q.length) {
      var cur = pop(), d = cur[0], k = cur[1];
      if (d > dist[k]) continue;
      var p = k.split('|'), s = p[0], li = +p[1];
      if (s === to) {
        var legs = [], kk = k;
        while (kk) { legs.unshift(kk); kk = prev[kk]; }
        var out = [], seg = null;
        legs.forEach(function (x) {
          var q = x.split('|'), c = q[0], l = +q[1];
          if (!seg || seg.li !== l) { if (seg && seg.to !== seg.from) out.push(seg); seg = { li: l, from: c, to: c, stops: 0, mins: 0, t0: dist[x] }; }
          else { seg.to = c; seg.stops++; seg.mins = dist[x] - seg.t0; }
        });
        if (seg && seg.to !== seg.from) out.push(seg);
        return { mins: d, legs: out };
      }
      (ADJ[k] || []).forEach(function (e) {
        var nk = e[0] + '|' + e[1], nd = d + e[2];
        if (dist[nk] === undefined || nd < dist[nk]) { dist[nk] = nd; prev[nk] = k; push([nd, nk]); }
      });
      (SERVES[s] || []).forEach(function (l2) {
        if (l2 === li) return;
        var pen = (isLink(li) || isLink(l2)) ? 2 : 12;
        if (LINES[l2][1] === LINES[li][1] && LINES[l2][0] === LINES[li][0]) pen = 1;
        var nk = s + '|' + l2, nd = d + pen;
        if (dist[nk] === undefined || nd < dist[nk]) { dist[nk] = nd; prev[nk] = k; push([nd, nk]); }
      });
    }
    return null;
  }

  /* ---------- helpers ---------- */
  function miles(a, b, c, d) {
    var R = 3958.8, r = Math.PI / 180, x = (c - a) * r, y = (d - b) * r;
    var h = Math.sin(x / 2) * Math.sin(x / 2) + Math.cos(a * r) * Math.cos(c * r) * Math.sin(y / 2) * Math.sin(y / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function hm(m) { m = Math.round(m / 5) * 5; var h = Math.floor(m / 60), r = m % 60; return h ? (h + (h === 1 ? ' hour' : ' hours') + (r ? ' ' + r + ' min' : '')) : (r + ' min'); }
  function nearest(lat, lon, n) {
    return Object.keys(STA).map(function (c) { return [c, miles(lat, lon, STA[c][1], STA[c][2])]; })
      .sort(function (a, b) { return a[1] - b[1]; }).slice(0, n);
  }
  function access(mi) { return mi < 1 ? Math.max(5, Math.round(mi * 20)) : Math.round(10 + mi * 2.6); }
  function gmaps(o, d) { return 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent(o) + '&destination=' + encodeURIComponent(d) + '&travelmode=transit'; }
  function nrLink(o, d, date, hhmm) {
    var u = 'https://www.nationalrail.co.uk/journey-planner/?type=single&origin=' + o + '&destination=' + d + '&adults=1&extraTime=0';
    if (date && hhmm) {
      var p = date.split('-'); var t = hhmm.split(':');
      u += '&leavingType=departing&leavingDate=' + p[2] + p[1] + p[0].slice(2) + '&leavingHour=' + t[0] + '&leavingMin=' + t[1];
    }
    return u + '#O';
  }
  function live(c) { return 'https://www.nationalrail.co.uk/live-trains/departures/' + c + '/'; }
  function minus(hhmm, m) {
    var t = hhmm.split(':'), x = (+t[0]) * 60 + (+t[1]) - m; if (x < 300) x = 300;
    x = Math.floor(x / 15) * 15; return ('0' + Math.floor(x / 60)).slice(-2) + ':' + ('0' + x % 60).slice(-2);
  }

  /* ---------- every station in Great Britain (only for a box with data-all="1", the Public Transport page) ----------
     stations-all.js sits next to this file and loads the first time someone uses the planner.
     ALL is CRS: [name, lat, lon]; stations on the hand map keep their STA names. */
  var BASE = (function () { try { var s = document.currentScript && document.currentScript.src; if (s) return s.replace(/[^\/]*$/, ''); } catch (e) {} return 'https://jskedge1.github.io/airshow-pages/'; })();
  var ALL = null, ALLP = null;
  function loadAll() {
    if (ALL) return Promise.resolve(ALL);
    if (ALLP) return ALLP;
    ALLP = new Promise(function (res) {
      function parse() {
        var a = {};
        String(window.UKAG_STA_ALL || '').split(';').forEach(function (r) { var f = r.split('|'); if (f.length === 4) a[f[0]] = [STA[f[0]] ? STA[f[0]][0] : f[1], +f[2], +f[3]]; });
        Object.keys(STA).forEach(function (c) { if (!a[c]) a[c] = STA[c]; });
        ALL = a; return a;
      }
      if (window.UKAG_STA_ALL) return res(parse());
      var s = document.createElement('script'); s.src = BASE + 'stations-all.js'; s.async = true;
      s.onload = function () { res(window.UKAG_STA_ALL ? parse() : null); if (!ALL) ALLP = null; };
      s.onerror = function () { ALLP = null; res(null); };
      document.head.appendChild(s);
    });
    return ALLP;
  }
  function nearestAll(lat, lon, n) {
    return Object.keys(ALL).map(function (c) { return [c, miles(lat, lon, ALL[c][1], ALL[c][2])]; })
      .sort(function (a, b) { return a[1] - b[1]; }).slice(0, n);
  }
  function normName(s) { return String(s).toLowerCase().replace(/&/g, ' and ').replace(/['’.]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
  /* stations whose name or code matches what someone typed, best first */
  function matchAll(t, n) {
    var T = String(t).trim().toUpperCase(), w = normName(t); if (!ALL || w.length < 3) return [];
    var hits = [];
    Object.keys(ALL).forEach(function (c) {
      var nm = normName(ALL[c][0]), k = c === T ? 0 : nm === w ? 1 : nm.indexOf(w) === 0 ? 2 : nm.indexOf(w) >= 0 ? 3 : -1;
      if (k >= 0) hits.push([k, nm.length, c]);
    });
    return hits.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).slice(0, n).map(function (h) { return h[2]; });
  }
  /* the day to put in National Rail and Traveline links. Both only load times about 12 weeks ahead,
     so a later show day (or no date) uses the next same weekday instead, worked out in the browser on the day */
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function p2(n) { return ('0' + n).slice(-2); }
  function showDay(v) {
    var now = new Date(); now.setHours(12, 0, 0, 0);
    var d = /^\d{4}-\d\d-\d\d$/.test(v || '') ? new Date(v + 'T12:00:00') : null;
    var wd = d && !isNaN(d) ? d.getDay() : 6;
    if (d && (isNaN(d) || d < now - 864e5 / 2)) d = null;
    if (d && Math.round((d - now) / 864e5) <= 84) return { iso: v, typ: false };
    var x = new Date(now.getTime());
    do { x.setDate(x.getDate() + 1); } while (x.getDay() !== wd || /^(12-25|12-26|01-01)$/.test(p2(x.getMonth() + 1) + '-' + p2(x.getDate())));
    return { iso: x.getFullYear() + '-' + p2(x.getMonth() + 1) + '-' + p2(x.getDate()), typ: true, none: !d, txt: DAYS[x.getDay()] + ' ' + x.getDate() + ' ' + MONTHS[x.getMonth()] };
  }
  function nrArrive(o, d, iso, hhmm) {
    var p = iso.split('-'), t = hhmm.split(':');
    return 'https://www.nationalrail.co.uk/journey-planner/?type=single&origin=' + o + '&destination=' + d + '&adults=1&extraTime=0&leavingType=arriving&leavingDate=' + p[2] + p[1] + p[0].slice(2) + '&leavingHour=' + t[0] + '&leavingMin=' + t[1] + '#O';
  }
  function traveline(on, olat, olon, dn, dlat, dlon, iso, hhmm) {
    var e = encodeURIComponent;
    return 'https://www.traveline.info/directions?origin%5Bname%5D=' + e(on) + '&origin%5Blocation%5D%5Blat%5D=' + (+olat).toFixed(4) + '&origin%5Blocation%5D%5Blon%5D=' + (+olon).toFixed(4)
      + '&destination%5Bname%5D=' + e(dn) + '&destination%5Blocation%5D%5Blat%5D=' + (+dlat).toFixed(4) + '&destination%5Blocation%5D%5Blon%5D=' + (+dlon).toFixed(4)
      + '&time%5Bwhen%5D=arrive&time%5Bdate%5D=' + iso + '&time%5Btime%5D=' + e(hhmm);
  }

  /* best train link from a big station (or a group, like all the London terminals) to a show */
  var HUBC = {};
  function hubRoute(codes, show) {
    var key = codes.join(',') + '>' + show; if (HUBC[key] !== undefined) return HUBC[key];
    var S = SHOWS[show], best = null;
    codes.forEach(function (c) {
      S.arr.forEach(function (a) {
        var r = route(c, a.c); if (!r) return;
        var t = r.mins + a.m;
        if (!best || t < best.t) best = { r: r, a: a, t: t, from: c };
      });
    });
    if (best) {
      var tr = best.r.legs.filter(function (l) { return !isLink(l.li); });
      if (tr.length && tr[0].from !== best.from && best.r.legs[0] && isLink(best.r.legs[0].li) && codes.indexOf(tr[0].from) >= 0) {
        best.from = tr[0].from; best.r = { mins: best.r.mins - best.r.legs[0].mins, legs: best.r.legs.slice(1) };
      }
    }
    return (HUBC[key] = best);
  }

  /* best plans from a point to a show */
  function plan(lat, lon, show) {
    var S = SHOWS[show], cands = nearest(lat, lon, 6).filter(function (x) { return x[1] < 70; }), res = [];
    var direct = miles(lat, lon, S.dest[0], S.dest[1]);
    cands.forEach(function (c) {
      S.arr.forEach(function (a) {
        var r = route(c[0], a.c); if (!r) return;
        var acc = access(c[1]);
        res.push({ start: c[0], startMi: c[1], acc: acc, arr: a, rail: r, total: acc + r.mins + a.m });
      });
    });
    res.sort(function (a, b) { return a.total - b.total; });
    var seen = {}, out = [];
    res.forEach(function (r) {
      var key = r.rail.legs.map(function (l) { return LINES[l.li][0] + l.from + l.to; }).join('/') + r.arr.c;
      if (!seen[key] && out.length < 3) { seen[key] = 1; out.push(r); }
    });
    return { plans: out, direct: direct };
  }


  /* ---------- live times: the public National Rail live departure boards, same feed as the train route pages ---------- */
  var LIVE_HOSTS = ['https://huxley2.azurewebsites.net', 'https://national-rail-api.davwheat.dev'];
  var LIVE = {}, LIVEQ = {};
  function liveBoard(from, to, cb) {
    var key = from + '>' + to, L = LIVE[key];
    if (L && Date.now() - L.at < 55000) return cb(L);
    (LIVEQ[key] = LIVEQ[key] || []).push(cb); if (LIVEQ[key].length > 1) return;
    var done = function (r) { r.at = Date.now(); LIVE[key] = r; var q = LIVEQ[key]; LIVEQ[key] = []; q.forEach(function (f) { f(r); }); };
    (function attempt(h) {
      if (h >= LIVE_HOSTS.length || !window.fetch) return done({ ok: false });
      fetch(LIVE_HOSTS[h] + '/departures/' + from + '/to/' + to + '/6').then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (js) { done({ ok: true, js: js }); }).catch(function () { attempt(h + 1); });
    })(0);
  }

  window.ROUTES = { OP: OP, STA: STA, LINES: LINES, SHOWS: SHOWS, HUBS: HUBS, isLink: isLink, hm: hm, minus: minus, gmaps: gmaps, live: live, loadAll: loadAll,
    all: function () { return ALL; }, nearestAll: nearestAll, matchAll: matchAll, normName: normName, showDay: showDay, nrArrive: nrArrive, traveline: traveline,
    hubRoute: hubRoute, plan: plan, liveBoard: liveBoard };
})();

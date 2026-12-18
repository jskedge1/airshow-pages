/* Planning sheets: printable A4 pages in the photo poster style (one of Jack's photos across the top, the title
   on navy) with a white panel underneath to write on. Built by build.js, saved as JPEGs in posters/planning/
   and together as one PDF, posters/planning/airshow-planning-sheets.pdf.

   The 2027 calendar reads the show list from uk-airshow-calendar.html, so it stays in step with that page.
   CAL_FIX below holds what the research for the show posters (November 2026) found that the calendar page
   does not say yet: dates now published, shows not running, and names that have changed. */
module.exports = function (k) {
  const { C, W, H, HF, BF, r1, esc, fs, path, ROOT, MIME, copy } = k;
  const FOOT = 1284, X0 = 60, X1 = 940;
  const NAVY = C.navy, INK = '#1A2731', LINE = 'stroke="' + NAVY + '" stroke-opacity=".42" stroke-width="2"';

  function header(id, photo, align, ph, title, sub) {
    const data = fs.readFileSync(path.join(ROOT, photo)).toString('base64');
    return `<rect width="${W}" height="${H}" fill="${C.deep}"/>` +
      `<image href="data:${MIME[path.extname(photo).toLowerCase()]};base64,${data}" x="0" y="0" width="${W}" height="${ph}" preserveAspectRatio="${align || 'xMidYMid'} slice"/>` +
      `<linearGradient id="pl-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.deep}" stop-opacity="0"/><stop offset="1" stop-color="${C.deep}"/></linearGradient><rect y="${ph - 110}" width="${W}" height="112" fill="url(#pl-${id})"/>` +
      copy('plt-' + id, { top: ph + 14, lines: [title], head: { fill: C.cream, max: 104, gap: 0 } }) +
      `<text x="${X0}" y="${ph + 14 + 73 + 46}" font-family="${BF}" font-weight="700" font-size="29" fill="${C.yellow}" data-fitw="880">${esc(sub)}</text>`;
  }
  const panelTop = ph => ph + 14 + 73 + 46 + 30;
  const panel = top => `<rect y="${top}" width="${W}" height="${FOOT - top}" fill="${C.white}"/>`;
  const heading = (x, y, t, size) => `<text x="${x}" y="${y}" font-family="${HF}" font-weight="700" font-size="${size || 33}" fill="${NAVY}">${esc(t)}</text>`;
  const txt = (x, y, t, o) => { o = o || {}; return `<text x="${x}" y="${y}" font-family="${BF}" font-weight="${o.weight || 500}" font-size="${o.size || 22}" fill="${o.fill || INK}"${o.anchor ? ` text-anchor="${o.anchor}"` : ''}${o.fitw ? ` data-fitw="${o.fitw}"` : ''}>${esc(t)}</text>`; };
  const tick = (x, y) => `<rect x="${x}" y="${y - 19}" width="23" height="23" rx="4" fill="none" stroke="${NAVY}" stroke-width="2.6"/>`;
  const wline = (x1, x2, y) => `<path d="M${x1} ${y}H${x2}" ${LINE}/>`;
  const timebox = (x, y) => `<rect x="${x}" y="${y - 27}" width="96" height="36" rx="6" fill="none" stroke="${NAVY}" stroke-width="2.4"/><text x="${x + 48}" y="${y - 3}" text-anchor="middle" font-family="${BF}" font-weight="600" font-size="21" fill="${NAVY}" opacity=".35">:</text>`;
  /* a label with a write-on line after it */
  const field = (x, y, w, label, lw) => txt(x, y, label, { weight: 600, fitw: (lw || 190) - 10 }) + wline(x + (lw || 190), x + w, y + 4);
  const bullet = (x, y, t, fill, size) => `<path d="M0-50L6-30 8-10 40 20 40 28 8 22 6 36 18 46 18 50 0 46-18 50-18 46-6 36-8 22-40 28-40 20-8-10-6-30Z" transform="translate(${x + 11} ${y - 8}) rotate(90) scale(.27)" fill="${fill || C.teal}"/>` + txt(x + 34, y, t, { size: size || 22, fitw: X1 - x - 34 });

  const SHEETS = [];
  const PURPLE_WASH = '#E0D5F3', TEAL_WASH = '#CDEEE9';

  /* ---------- 1 and 2. the 2027 calendar ---------- */
  const CAL_FIX = {
    drop: ['Hampshire Air Festival', 'Old Buckenham Airshow'],
    date: {
      'Popham Model Show': [0, 8, '8 to 9'], 'Stow Maries Wings and Wheels': [0, 23, '23'], 'North Coates Wings & Wheels': [2, 17, '17 to 18'],
      'Large Model Association Airshow': [3, 7, '7 to 8', 'Elvington Large Models'], 'Rochester Airport Air Display': [3, 14, '14 to 15', 'Rochester Airport Airshow'],
      'The Stow Maries Air Show': [3, 15, '15', 'Stow Maries Air Show'], 'Henstridge Wings & Wheels': [3, 28, '28'], 'Sidmouth Regatta Airshow': [3, 27, '27 to 29', 'Sidmouth Regatta'],
      'Weymouth Air Festival': [3, 18, '18 to 20', 'Weymouth (proposed)'], 'Falmouth Week': [3, 11, '11', 'Falmouth Week air display'],
      'Wales National Airshow': [2, 24, '24 to 25'], 'Duxford Flying Day: The Americans': [2, 30, '30'], 'Southport Air Show': [1, 26, '26', 'Southport Air Show'],
      'East Kirkby Air Show': [2, 31, '31'], 'LAA Rally': [4, 3, '3 to 5'], 'Sywell Classic: Pistons & Props': [4, 25, '25 to 26'], 'Icons of the Sky': [4, 10, '10 to 12']
    },
    rename: { 'Duxford Flying Day: VE Day': 'Duxford: VE Day', 'Duxford Flying Day: D-Day': 'Duxford: D-Day', 'Duxford Flying Day: The Americans': 'Duxford: The Americans', 'Duxford Battle of Britain Air Show': 'Duxford Battle of Britain', 'Headcorn International Airshow': 'Headcorn Airshow', 'Little Gransden Air & Car Show': 'Little Gransden', 'Sywell Classic: Pistons & Props': 'Sywell Classic', 'Abingdon (Air) Country Show': 'Abingdon Country Show', 'Shuttleworth Military Air Show': 'Shuttleworth Military', 'Shuttleworth Summer Air Show': 'Shuttleworth Summer', 'Shuttleworth Festival of Flight': 'Shuttleworth Festival of Flight', 'Heveningham Hall Country Fair & Concours': 'Heveningham Country Fair', 'Stow Maries Large Model Air Show': 'Stow Maries Large Models', 'Withernsea Blue Light Weekend': 'Withernsea Blue Light', 'Weston Park Air International': 'Weston Park Model Air Show', 'Shuttleworth Season Premiere Air Show': 'Shuttleworth Season Premiere', 'Shuttleworth Season Finale Air Show': 'Shuttleworth Season Finale', 'Shuttleworth Wings & Wheels Air Show': 'Shuttleworth Wings & Wheels', 'Jersey International Air Display': 'Jersey Air Display', 'Lyme Regis RNLI Lifeboat Week': 'Lyme Regis Lifeboat Week', 'Bristol International Balloon Fiesta': 'Bristol Balloon Fiesta', 'Cromer Carnival Air Displays': 'Cromer Carnival', 'Scarborough Armed Forces Day': 'Scarborough Armed Forces', 'Lancaster & Morecambe Armed Forces Weekend': 'Morecambe Armed Forces', 'International Ayr Show: Festival of Flight': 'International Ayr Show', 'Airbourne: Eastbourne International Airshow': 'Airbourne, Eastbourne', 'Heveningham Hall Country Fair & Concours': 'Heveningham Hall Country Fair', 'Aero Legends Battle of Britain Airshow': 'Aero Legends Battle of Britain' },
    /* the county shown beside a show on the wall poster, where the calendar's own wording is long */
    where: { 'Withernsea Blue Light Weekend': 'East Yorkshire', 'G-George 1940s Weekend': 'East Yorkshire', 'International Ayr Show: Festival of Flight': 'Ayrshire', 'Wales National Airshow': 'Swansea', 'Large Model Association Airshow': 'York', 'Aero Legends Battle of Britain Airshow': 'Kent' },
    free: ['Weymouth Air Festival', 'Sidmouth Regatta Airshow', 'Lyme Regis RNLI Lifeboat Week', 'Guernsey Air Display', 'Blackpool Airshow', 'Wales National Airshow']
  };
  function calendar() {
    const page = fs.readFileSync(path.join(ROOT, 'uk-airshow-calendar.html'), 'utf8');
    const grab = name => { const i = page.indexOf('var ' + name + '=') + name.length + 5; return JSON.parse(page.slice(i, page.indexOf('];', i) + 1)); };
    const M = grab('MONTHS'), D = grab('D'), T = grab('T'), rows = [];
    D.forEach(d => {
      if (CAL_FIX.drop.includes(d[6])) return;
      const fx = CAL_FIX.date[d[6]];
      rows.push({ m: fx ? fx[0] : d[0], day: fx ? fx[1] : d[1], date: fx ? fx[2] : (d[0] !== d[2] ? d[1] + ' ' + M[d[0]].slice(0, 3) + ' to ' + d[3] + ' ' + M[d[2]].slice(0, 3) : d[4]), name: (fx && fx[3]) || CAL_FIX.rename[d[6]] || (d[6] === 'Battle Proms' ? 'Battle Proms, ' + d[7].split(' ')[0] : d[6]), free: !!d[12], feat: !!d[9], where: CAL_FIX.where[d[6]] || d[8] });
    });
    T.forEach(t => {
      if (CAL_FIX.drop.includes(t[0])) return;
      const fx = CAL_FIX.date[t[0]];
      rows.push({ m: fx ? fx[0] : M.indexOf(t[1]), day: fx ? fx[1] : 99, date: fx ? fx[2] : 'tbc', name: (fx && fx[3]) || CAL_FIX.rename[t[0]] || t[0], free: CAL_FIX.free.includes(t[0]), feat: !!t[4], where: CAL_FIX.where[t[0]] || t[2] });
    });
    rows.sort((a, b) => a.m - b.m || a.day - b.day || a.name.localeCompare(b.name));
    return { M, rows };
  }
  /* two sheets, so the print stays big enough to read on a wall */
  function calSheet(slug, title, months, photo, align, text) {
    return { slug, title, pose: 'map', photo, ph: 250, text, draw() {
      const { M, rows } = calendar(), top = panelTop(this.ph);
      const mine = rows.filter(r => months.includes(r.m)), dated = mine.filter(r => r.date !== 'tbc'), later = mine.filter(r => r.date === 'tbc');
      let s = header(slug, photo, align, this.ph, title.toUpperCase(), 'Every show in my calendar. Pin it up and circle the ones you want.') + panel(top);
      s += `<linearGradient id="cal-both" x1="0" y1="0" x2="1" y2="0"><stop offset="0.25" stop-color="${PURPLE_WASH}"/><stop offset="0.95" stop-color="${TEAL_WASH}"/></linearGradient>`;
      /* a month heading counts as a row and a half; split into two columns at a month boundary where it balances */
      const items = []; let last = -1;
      dated.forEach(r => { if (r.m !== last) { items.push({ head: M[r.m], u: 1.5 }); last = r.m; } items.push(Object.assign({ u: 1 }, r)); });
      const total = items.reduce((a, b) => a + b.u, 0);
      let best = 1, bestDiff = 1e9, run = 0;
      items.forEach((it, i) => { run += it.u; const next = items[i + 1]; if (!next) return; let d = Math.abs(total / 2 - run); if (!next.head) d += 6; if (it.head) d += 99; if (d < bestDiff) { bestDiff = d; best = i + 1; } });
      const cols = [items.slice(0, best), items.slice(best)];
      const boxH = later.length ? 116 : 0, y0 = top + 26, y1 = FOOT - 74 - boxH;
      const units = Math.max.apply(null, cols.map(c => c.reduce((a, b) => a + b.u, 0)));
      const lh = Math.min(42, (y1 - y0) / units), fs = r1(Math.min(22, lh * 0.56));
      cols.forEach((col, ci) => {
        const x = ci ? 516 : X0, w = 424; let y = y0;
        col.forEach((it, n) => {
          if (it.head) {
            const hh = lh * 1.5;
            s += `<rect x="${x}" y="${r1(y + hh * 0.18)}" width="${w}" height="${r1(hh * 0.7)}" rx="8" fill="#ECEFF2"/><text x="${x + 16}" y="${r1(y + hh * 0.7)}" font-family="${HF}" font-weight="800" font-size="${r1(fs * 1.25)}" fill="${NAVY}" letter-spacing="1">${esc(it.head.toUpperCase())}</text>`;
            y += hh; return;
          }
          const base = r1(y + lh * 0.66);
          const tint = it.feat && it.free ? 'url(#cal-both)' : it.feat ? PURPLE_WASH : it.free ? TEAL_WASH : null;
          if (tint) s += `<rect x="${x + 8}" y="${r1(y + 3)}" width="${w - 8}" height="${r1(lh - 6)}" rx="7" fill="${tint}"/>`;
          s += `<text x="${x + 22}" y="${base}" font-family="${BF}" font-weight="700" font-size="${fs}" fill="${NAVY}" data-fitw="114">${esc(it.date)}</text>`;
          s += `<text x="${x + 142}" y="${base}" font-family="${BF}" font-weight="500" font-size="${fs}" fill="${INK}" data-fitw="${w - 146}">${esc(it.name)}</text>`;
          const nx = col[n + 1];
          if (nx && !nx.head && !tint && !(nx.feat || nx.free)) s += `<path d="M${x + 22} ${r1(y + lh)}H${x + w}" stroke="#E3E9ED" stroke-width="1.5"/>`;
          y += lh;
        });
      });
      if (later.length) {
        const by = FOOT - 68 - boxH;
        s += `<rect x="${X0}" y="${by}" width="${X1 - X0}" height="${boxH - 14}" rx="12" fill="#F1F4F6"/>`;
        s += heading(X0 + 22, by + 36, 'Dates still to come', 24);
        const list = later.map(r => r.name + ' (' + M[r.m] + ')'), half = Math.ceil(list.length / 2);
        const lines = list.length > 2 ? [list.slice(0, half).join(', ') + ',', list.slice(half).join(', ')] : [list.join(', ')];
        lines.forEach((l, k) => { s += txt(X0 + 22, by + 66 + k * 27, l, { size: 19, fitw: X1 - X0 - 44 }); });
      }
      const sw = (x, fill, label) => `<rect x="${x}" y="${FOOT - 62}" width="34" height="22" rx="6" fill="${fill}"/>` + txt(x + 44, FOOT - 45, label, { size: 18, weight: 600 });
      s += sw(X0, PURPLE_WASH, 'Full guide on my site') + sw(X0 + 270, TEAL_WASH, 'Free to watch') + sw(X0 + 480, 'url(#cal-both)', 'Both') + txt(X0 + 600, FOOT - 45, 'Checked December 2026.', { size: 18, weight: 600, fitw: X1 - X0 - 600 });
      s += txt(X0, FOOT - 18, 'Dates can change, so check the show’s own website. Not running in 2027: Old Buckenham and the Hampshire Air Festival.', { size: 17, weight: 600, fitw: X1 - X0 });
      return s;
    } };
  }
  SHEETS.push(calSheet('calendar-2027-may-to-july', '2027 airshows: May to July', [0, 1, 2], 'camping-layout/img/p-4f31792c651aed.webp', 'xMidYMid',
    'Every show from May to July 2027 on one sheet, with the free to watch shows marked. Checked December 2026.'));
  SHEETS.push(calSheet('calendar-2027-august-to-october', '2027 airshows: August to October', [3, 4, 5], 'camping-layout/img/p-0dcac55a5c25fa.webp', 'xMidYMid',
    'Every show from August to October 2027 on one sheet, with the free to watch shows marked. Checked December 2026.'));

  /* ---------- 2. pack list ---------- */
  SHEETS.push({ slug: 'pack-list', title: 'Airshow pack list', pose: 'tip', photo: 'home-img/day-0830.webp', align: 'xMidYMax', ph: 400,
    text: 'A tick list for the night before: tickets and travel, chairs and weather, food, ears, phones and cameras, and children.',
    draw() {
      const top = panelTop(this.ph);
      let s = header(this.slug, this.photo, this.align, this.ph, 'AIRSHOW PACK LIST', 'Tick it off the night before. Bag by the door before bed.') + panel(top);
      const groups = [
        ['Tickets and travel', ['Tickets on your phone, plus a screenshot', 'Car park pass, or the gate postcode', 'Train or bus times, and the last one home', 'Cash and a card']],
        ['Chairs and weather', ['Low folding chairs and a blanket', 'Waterproof and a warm layer', 'Sun cream, hat and sunglasses', 'Comfy shoes, or wellies after rain']],
        ['Food and drink', ['Water, two litres each on a hot day', 'Packed lunch and snacks', 'Snacks kept back for the drive home', 'A bin bag and some wipes']],
        ['Ears and eyes', ['Ear defenders, one pair per child', 'Ear plugs for the grown ups', 'Binoculars']],
        ['Phones and cameras', ['Phones and power bank charged', 'The charging cable', 'Camera batteries and memory cards']],
        ['Children', ['Your number on a wristband', 'Spare clothes in a carrier bag', 'Something for the quiet bits', 'Plasters and any medication']]
      ];
      const colw = 420, gap = 14;
      [[0, 1, 2], [3, 4, 5]].forEach((gi, ci) => {
        const x = ci ? 520 : X0; let y = top + 46;
        gi.forEach(g => {
          s += heading(x, y, groups[g][0], 31); y += 44;
          groups[g][1].forEach(item => { s += tick(x, y) + txt(x + 38, y, item, { size: 21.5, fitw: colw - 40 }); y += 37; });
          y += gap;
        });
        if (ci) { s += heading(x, y, 'My extras', 31); y += 44; for (let i = 0; i < 2; i++) { s += tick(x, y) + wline(x + 38, x + colw, y + 3); y += 37; } }
      });
      return s;
    } });

  /* ---------- 3. show day plan ---------- */
  SHEETS.push({ slug: 'show-day-plan', title: 'My show day plan', pose: 'marshal', photo: 'camping-layout/img/p-f70c2586f4f574.webp', align: 'xMidYMax', ph: 360,
    text: 'Fill it in the week before: the show, gate and flying times, a meeting point, and a timeline for the day from parking to the drive home.',
    draw() {
      const top = panelTop(this.ph);
      let s = header(this.slug, this.photo, this.align, this.ph, 'MY SHOW DAY PLAN', 'Fill it in the week before. Times come from the show’s own website.') + panel(top);
      let y = top + 50;
      s += field(X0, y, 560, 'Show', 110) + field(640, y, X1 - 640, 'Date', 86); y += 52;
      s += field(X0, y, 420, 'Gates open', 180) + field(520, y, X1 - 520, 'Flying starts', 190); y += 52;
      s += field(X0, y, 420, 'Car parks open', 180) + field(520, y, X1 - 520, 'Meeting point', 190); y += 66;
      s += heading(X0, y, 'The day', 33) + txt(X0 + 140, y, 'Write the time in each box', { size: 19, weight: 600, fill: C.tealDk }); y += 50;
      ['Arrive and park, about an hour before the gates open.', 'Head to the crowd line first and save your pitch.', 'See the static aircraft, the stalls and the food.', 'Toilet stop before the flying starts.', 'Flying display. Back in your seat in good time.', 'Let the queue go first. Flask and snacks out.', 'Set off home, or walk to the last train.'].forEach(t => {
        s += timebox(X0, y) + txt(X0 + 120, y, t, { size: 22, fitw: X1 - X0 - 120 }); y += 47;
      });
      y += 18; s += heading(X0, y, 'Displays I don’t want to miss', 33); y += 50;
      for (let i = 0; i < 2; i++) { s += timebox(X0, y) + wline(X0 + 120, X1, y + 3); y += 47; }
      return s;
    } });

  /* ---------- 4. getting there and home ---------- */
  SHEETS.push({ slug: 'getting-there-and-home', title: 'Getting there and home', pose: 'map', photo: 'home-img/day-07.webp', align: 'xMidYMax', ph: 340,
    text: 'One sheet for the journey: the car park postcode, the road in, train and shuttle times, the last train home, a taxi number and where you parked.',
    draw() {
      const top = panelTop(this.ph);
      let s = header(this.slug, this.photo, this.align, this.ph, 'GETTING THERE AND HOME', 'Screenshot it in the morning. Signal is poor once the crowds arrive.') + panel(top);
      let y = top + 54;
      s += heading(X0, y, 'By car', 33); y += 50;
      s += field(X0, y, 880, 'Car park postcode or what3words', 380); y += 50;
      s += field(X0, y, 880, 'Road in and junction', 380); y += 50;
      s += txt(X0, y, 'Parking', { weight: 600 }) + tick(X0 + 190, y) + txt(X0 + 226, y, 'Booked', { size: 21 }) + tick(X0 + 350, y) + txt(X0 + 386, y, 'Pay on the day', { size: 21 }) + field(640, y, X1 - 640, 'Leave home', 150); y += 64;
      s += heading(X0, y, 'By train or bus', 33); y += 50;
      s += field(X0, y, 420, 'Station', 120) + field(520, y, X1 - 520, 'Train out at', 170); y += 50;
      s += field(X0, y, 420, 'Change at', 150) + field(520, y, X1 - 520, 'Arrive at', 170); y += 50;
      s += field(X0, y, 880, 'Shuttle bus or bus number and times', 400); y += 50;
      s += field(X0, y, 420, 'Last train home', 210) + field(520, y, X1 - 520, 'Taxi number', 170); y += 64;
      s += heading(X0, y, 'On the day', 33); y += 50;
      s += field(X0, y, 880, 'Where we parked (row, gate or landmark)', 450); y += 50;
      s += field(X0, y, 880, 'Meet back at', 170); y += 62;
      s += bullet(X0, y, 'Follow the show signs and stewards, not the sat nav.', C.teal, 21); y += 38;
      s += bullet(X0, y, 'Check the last train the night before, and again that morning.', C.teal, 21);
      return s;
    } });

  /* ---------- 5. budget ---------- */
  SHEETS.push({ slug: 'airshow-budget', title: 'Airshow budget', pose: 'tip', photo: 'home-img/day-11.webp', ph: 380,
    text: 'Plan what the day will cost, then keep track on the day: tickets, parking, travel, camping, food, treats and souvenirs.',
    draw() {
      const top = panelTop(this.ph), cx1 = 600, cx2 = 780, cw = 160;
      let s = header(this.slug, this.photo, 'xMidYMid', this.ph, 'AIRSHOW BUDGET', 'Plan it before you book, then keep track on the day.') + panel(top);
      let y = top + 50;
      s += heading(X0, y, 'What for', 30) + `<text x="${cx1 + cw / 2}" y="${y}" text-anchor="middle" font-family="${HF}" font-weight="700" font-size="30" fill="${NAVY}">Planned</text><text x="${cx2 + cw / 2}" y="${y}" text-anchor="middle" font-family="${HF}" font-weight="700" font-size="30" fill="${NAVY}">Spent</text>`;
      y += 16; s += `<path d="M${X0} ${y}H${X1}" stroke="${NAVY}" stroke-width="3"/>`; y += 40;
      const items = ['Tickets', 'Parking', 'Fuel, train or coach fares', 'Shuttle bus', 'Camping', 'Programme', 'Food and drink', 'Ice creams and treats', 'Souvenirs', ''];
      items.forEach((t, i) => {
        if (i % 2) s += `<rect x="${X0 - 12}" y="${y - 32}" width="${X1 - X0 + 24}" height="46" fill="${C.mist || '#F1F4F6'}"/>`;
        s += t ? txt(X0, y, t, { size: 22 }) : wline(X0, 520, y + 3);
        s += txt(cx1 + 6, y, '£', { size: 22, weight: 600, fill: C.tealDk }) + wline(cx1 + 26, cx1 + cw, y + 3) + txt(cx2 + 6, y, '£', { size: 22, weight: 600, fill: C.tealDk }) + wline(cx2 + 26, cx2 + cw, y + 3);
        y += 46;
      });
      s += `<path d="M${X0} ${y - 22}H${X1}" stroke="${NAVY}" stroke-width="3"/>`; y += 16;
      s += heading(X0, y, 'Total', 32) + txt(cx1 + 6, y, '£', { size: 24, weight: 700, fill: NAVY }) + `<path d="M${cx1 + 28} ${y + 4}H${cx1 + cw}" stroke="${NAVY}" stroke-width="3"/>` + txt(cx2 + 6, y, '£', { size: 24, weight: 700, fill: NAVY }) + `<path d="M${cx2 + 28} ${y + 4}H${cx2 + cw}" stroke="${NAVY}" stroke-width="3"/>`;
      y += 60;
      s += bullet(X0, y, 'Book early. Many shows sell tickets in advance only.', C.teal, 21); y += 38;
      s += bullet(X0, y, 'Check who goes free. Some shows let children in free.', C.teal, 21); y += 38;
      s += bullet(X0, y, 'Bring some cash. Card machines stop when the signal does.', C.teal, 21);
      return s;
    } });

  /* ---------- 6. first airshow checklist ---------- */
  SHEETS.push({ slug: 'first-airshow-checklist', title: 'First airshow checklist', pose: 'hello', photo: 'home-img/day-08.webp', ph: 380,
    text: 'For a family going for the first time: what to sort before you book, the week before, the night before and on the day.',
    draw() {
      const top = panelTop(this.ph);
      let s = header(this.slug, this.photo, 'xMidYMid', this.ph, 'FIRST AIRSHOW CHECKLIST', 'Everything I would tell a family going for the first time.') + panel(top);
      const groups = [
        ['Before you book', ['Pick a show that suits your group', 'Check whether children go free', 'Book early. Some shows are advance only', 'Check whether dogs are allowed']],
        ['The week before', ['Plan the journey and the last way home', 'Save the car park postcode, not the airfield', 'Read the show’s list of banned items', 'Check the forecast, then check it again']],
        ['The night before', ['Tickets on your phone, plus a screenshot', 'Phones and power bank charged', 'Bag packed and by the door', 'Two alarms set']],
        ['On the day', ['Arrive about an hour before the gates open', 'Crowd line first. Save your pitch', 'Agree a meeting point. Number on wrists', 'Ear defenders on before the jet arrives', 'Toilet before the flying starts', 'Let the queue go first on the way home']]
      ];
      [[0, 1], [2, 3]].forEach((gi, ci) => {
        const x = ci ? 520 : X0; let y = top + 48;
        gi.forEach(g => { s += heading(x, y, groups[g][0], 31); y += 44; groups[g][1].forEach(item => { s += tick(x, y) + txt(x + 38, y, item, { size: 21.5, fitw: 382 }); y += 38; }); y += 16; });
      });
      s += bullet(X0, FOOT - 40, 'New to it all? My planning guides take you through each step at ukairshowguide.co.uk', C.teal, 20);
      return s;
    } });

  /* ---------- 7. photographer's settings card ---------- */
  SHEETS.push({ slug: 'photographers-settings-card', title: 'Photographer’s settings card', pose: 'photo', photo: 'photography-hub-img/tornado-taxi.jpg', ph: 330,
    text: 'Starting shutter speeds for jets, propellers, helicopters, panning, static aircraft and crews, the camera set up, and what to do in grey, bright or dark light.',
    draw() {
      const top = panelTop(this.ph), c1 = 330, c2 = 640;
      let s = header(this.slug, this.photo, 'xMidYMid', this.ph, 'PHOTOGRAPHER’S SETTINGS CARD', 'Starting points from my photography guides. Check a frame, then adjust.') + panel(top);
      let y = top + 46;
      s += heading(X0, y, 'What’s flying', 30) + heading(c1, y, 'Start at', 30) + heading(c2, y, 'Then try', 30); y += 14;
      s += `<path d="M${X0} ${y}H${X1}" stroke="${NAVY}" stroke-width="3"/>`; y += 34;
      [['Fast jets', '1/1250, f/7.1 to f/8', '1/1000 to 1/1600'], ['Propeller aircraft', '1/320, f/8', '1/250, 1/200, then 1/160'], ['Helicopters', '1/125, f/8', '1/100, then 1/60 when steady'],
       ['Panning on the ground', '1/320 or 1/250', '1/160 or 1/125'], ['Static aircraft', 'Aperture priority', 'f/7.1 to f/11'], ['Crews and people', 'f/4 to f/8, 1/250', '1/500 if they are moving']].forEach((r, i) => {
        if (i % 2 === 0) s += `<rect x="${X0 - 12}" y="${y - 30}" width="${X1 - X0 + 24}" height="42" fill="${C.mist || '#F1F4F6'}"/>`;
        s += txt(X0, y, r[0], { size: 21.5, weight: 600, fitw: c1 - X0 - 14 }) + txt(c1, y, r[1], { size: 21.5, weight: 700, fill: NAVY, fitw: c2 - c1 - 14 }) + txt(c2, y, r[2], { size: 21.5, fitw: X1 - c2 });
        y += 42;
      });
      y += 4; s += bullet(X0, y, 'Shutter at least your focal length: at 500mm, 1/1000 or faster.', C.red, 20.5); y += 50;
      s += heading(X0, y, 'Camera set up', 30) + heading(520, y, 'The light', 30); y += 44;
      const setup = ['Continuous focus: AF-C or AI Servo', 'Small group or zone focus area', 'Continuous burst, in short bursts', 'Stabilisation on, panning mode', 'Auto ISO, top limit about 1200', 'RAW if you edit. JPEG is fine at first'];
      const light = ['Grey sky: +0.3 to +1.0 exposure compensation.', 'Bright sun on white paint: watch the highlights.', 'Dark cloud: keep 1/1000 for jets, let ISO rise.', 'Keep the sun behind or beside you. Check the sun guide on each show page.'];
      let ya = y; setup.forEach(t => { s += tick(X0, ya) + txt(X0 + 38, ya, t, { size: 20.5, fitw: 400 }); ya += 36; });
      let yb = y; light.forEach((t, i) => { const lines = i === 3 ? ['Keep the sun behind or beside you.', 'Check the sun guide on each show page.'] : [t]; lines.forEach((l, j) => { s += j ? txt(554, yb, l, { size: 20.5, fitw: X1 - 554 }) : bullet(520, yb, l, C.teal, 20.5); yb += 31; }); yb += 6; });
      return s;
    } });

  /* ---------- 8. camping weekend planner ---------- */
  SHEETS.push({ slug: 'camping-weekend-planner', title: 'Camping weekend planner', pose: 'sun', photo: 'camping-hub-img/pitch-windbreaks.jpg', align: 'xMidYMid', ph: 330,
    text: 'For an airshow camping weekend: the pitch booking, meals and show times for each day, and a camping kit tick list.',
    draw() {
      const top = panelTop(this.ph);
      let s = header(this.slug, this.photo, this.align, this.ph, 'CAMPING WEEKEND PLANNER', 'Book the pitch early, then plan the weekend around the flying.') + panel(top);
      let y = top + 46;
      s += heading(X0, y, 'Our pitch', 31); y += 46;
      s += field(X0, y, 420, 'Campsite', 140) + field(520, y, X1 - 520, 'Booking ref', 160); y += 46;
      s += field(X0, y, 420, 'Arrive from', 140) + field(520, y, X1 - 520, 'Leave by', 160); y += 46;
      s += field(X0, y, 420, 'Pitch number', 160) + field(520, y, X1 - 520, 'Campsite phone', 190); y += 60;
      const cols = [[X0, 'Day'], [200, 'Breakfast'], [385, 'Lunch'], [570, 'Evening meal'], [755, 'Show times']];
      s += cols.map(c => heading(c[0], y, c[1], 27)).join(''); y += 12; s += `<path d="M${X0} ${y}H${X1}" stroke="${NAVY}" stroke-width="3"/>`; y += 10;
      ['Friday', 'Saturday', 'Sunday'].forEach((d, i) => {
        if (i % 2 === 0) s += `<rect x="${X0 - 12}" y="${y}" width="${X1 - X0 + 24}" height="76" fill="${C.mist || '#F1F4F6'}"/>`;
        s += txt(X0, y + 46, d, { size: 21.5, weight: 600 });
        cols.slice(1).forEach((c, j) => { const x2 = j === 3 ? X1 : cols[j + 2][0] - 16; s += wline(c[0], x2, y + 32) + wline(c[0], x2, y + 64); });
        y += 76;
      });
      y += 46; s += heading(X0, y, 'Camping kit', 31); y += 44;
      const kit = ['Tent, pegs and a mallet', 'Sleeping mat and a warm bag', 'Head torch', 'Stove, fuel and a kettle', 'Cool box and ice packs', 'Windbreak, chairs and a table', 'A flag or lights to find your pitch', 'Power bank or solar charger', 'Wellies and a spare warm layer', 'Bin bags and toilet roll'];
      kit.forEach((t, i) => { const x = i < 5 ? X0 : 520, yy = y + (i % 5) * 37; s += tick(x, yy) + txt(x + 38, yy, t, { size: 21, fitw: 382 }); });
      return s;
    } });

  /* the calendar data and highlight colours, also used by the social calendar post (social-src/calendar-post.js) */
  SHEETS.calendar = calendar; SHEETS.wash = { purple: PURPLE_WASH, teal: TEAL_WASH };
  /* helpers for the one page show guides (guides.js) */
  SHEETS.kit = { header, panel, panelTop, heading, txt, tick, wline, timebox, field, bullet, X0, X1, FOOT, NAVY, INK };
  return SHEETS;
};

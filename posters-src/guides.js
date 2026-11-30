/* One page show guides: a printable A4 guide for each show that has no feature page on the site.
   Same look as the planning sheets: the show's photo across the top (the one its show poster uses), its name on
   navy, then a white panel with the details, the show's own tips and a few lines to plan the day on.
   The tips come from shows.js. DETAILS below holds where, when, entry and the website, from the calendar page
   and the November 2026 research; check them again before each season. */
/* slug: [where, when, entry, website]. Also used by the phone cards and videos (social-src/build.js). */
const DETAILS = {
  'english-riviera': ['Paignton Green and seafront, Torbay, Devon', '4 to 6 June 2027', 'Free to watch', 'englishrivieraairshow.co.uk'],
  'morecambe': ['Morecambe Promenade, Lancashire', '18 to 20 June 2027', 'Free to watch', 'facebook.com/MorecambeArmedForcesDay'],
  'scarborough': ['South Bay, Scarborough, North Yorkshire', 'Saturday 26 June 2027', 'Free to watch', 'scarborougharmedforcesday.co.uk'],
  'withernsea': ['South Promenade, Withernsea, East Yorkshire', '31 July to 1 August 2027', 'Free to watch', 'bluelightweekend.com'],
  'swanage': ['Swanage Bay, Dorset', '31 July to 7 August 2027. Air displays on some days', 'Free to watch', 'swanagecarnival.com'],
  'falmouth-week': ['Falmouth harbour and seafront, Cornwall', 'Air display on Wednesday 11 August 2027', 'Free to watch', 'falmouthweek.co.uk'],
  'whitby-regatta': ['Whitby harbour and seafront, North Yorkshire', '14 to 16 August 2027. Air displays not confirmed yet', 'Free to watch', 'whitbyregatta.co.uk'],
  'cromer-carnival': ['Cromer seafront, Norfolk', 'Carnival Day, Wednesday 18 August 2027', 'Free to watch', 'cromercarnival.co.uk'],
  'jersey': ['St Aubin’s Bay, St Helier, Jersey', 'Thursday 9 September 2027, 1pm to 5pm', 'Free to watch', 'jerseyairdisplay.org.uk'],
  'guernsey': ['St Peter Port harbour and seafront, Guernsey', 'September 2027, date to come', 'Seafront display. Check the website', 'guernseyairdisplay.com'],
  'lyme-regis': ['Marine Parade, Lyme Regis, Dorset', 'August 2027. Air display not confirmed yet', 'Seafront event. Check the website', 'rnli.org, Lyme Regis lifeboat station'],
  'sidmouth-regatta': ['The Esplanade, Sidmouth, Devon', 'Regatta 27 to 29 August 2027. Air display day to come', 'Seafront event. Check the website', 'sidmouth.gov.uk'],
  'weymouth': ['Weymouth seafront, Dorset', 'Proposed for 18 to 20 August 2027', 'Not confirmed yet', 'radioair.uk'],
  'east-kirkby': ['Lincolnshire Aviation Heritage Centre, East Kirkby, PE23 4DE', 'Usually early August. 2027 date to come', 'Tickets needed. Book ahead', 'lincsaviation.co.uk'],
  'rochester-airport': ['Rochester Airport, Maidstone Road, Chatham, Kent', '14 to 15 August 2027', 'Check the website', 'rochesterairport.co.uk'],
  'aero-legends-battle-of-britain': ['Kent. 2027 venue to come (2026 was Woodchurch, near Ashford)', 'August 2027, date to come', 'Tickets were advance only in 2026', 'aerolegends.co.uk'],
  'elvington-large-model-airshow': ['Elvington Airfield, near York, YO41 4AU', '7 to 8 August 2027', 'Tickets needed. The gate is card only', 'largemodelassociation.com'],
  'henstridge': ['Henstridge Airfield, Henstridge Marsh, Somerset, BA8 0TN', 'Saturday 28 August 2027, gates 10am', 'Tickets needed. You can pay on the gate', 'wingsandwheelshenstridge.com'],
  'laa-rally': ['Usually Leicester Airport, Stoughton, LE2 2FG', 'Late August or September. 2027 date to come', 'Tickets needed', 'laa.uk.com'],
  'sywell-classic': ['Sywell Aerodrome, near Northampton, NN6 0BN', 'Usually late September. 2027 date to come', 'Tickets needed', 'sywellclassic.co.uk'],
  'abingdon': ['Abingdon Airfield (Dalton Barracks), Oxfordshire', 'Saturday 12 June 2027', 'Tickets needed', 'abingdonairandcountry.co.uk'],
  'wallop-wheels-and-wings': ['Army Flying Museum, Middle Wallop, Hampshire', 'Saturday 10 July 2027, 10am to 4.30pm', 'Tickets needed. Book ahead', 'armyflying.com'],
  'breighton': ['Breighton Aerodrome, near Selby, East Yorkshire', 'Saturday 14 August 2027', 'Tickets needed', 'realaero.com'],
  'sleap-1940s-weekender': ['Sleap Airfield, Harmer Hill, Shropshire', '14 to 15 August 2027, 10am to 5pm', 'Tickets needed', 'dangeroussheep.com'],
  'the-victory-show': ['Foxlands Farm, Cosby, Leicestershire, LE9 1SG', '3 to 5 September 2027, gates 9am', 'Tickets needed', 'thevictoryshow.co.uk'],
  'popham-model-show': ['Popham Airfield, Hampshire, beside the A303', '8 to 9 May 2027, 10am to 5pm', 'Tickets needed. Booking early costs less', 'popham-airfield.co.uk'],
  'stow-maries': ['Stow Maries Great War Aerodrome, Essex', 'Wings and Wheels 23 May, Air Show 15 August 2027', 'Tickets needed. Book ahead', 'stowmaries.org.uk'],
  'old-buckenham': ['Old Buckenham Airfield, Norfolk', 'No airshow in 2027. Back in 2028', 'Not running in 2027', 'oldbuckenhamairshow.com'],
  'north-coates': ['North Coates Airfield, Lincolnshire', '17 to 18 July 2027', 'Check the website', 'northcoatesflyingclub.com'],
  'icons-of-the-sky': ['Longleat, near Warminster, Wiltshire', 'September 2027, date to come', 'Part of a Longleat day ticket', 'longleat.co.uk'],
  'weston-park': ['Weston Park, near Shifnal, on the A5', '18 to 20 June 2027', 'Tickets needed', 'airshowinternational.co.uk'],
  'heveningham-hall': ['Heveningham Hall, near Halesworth, Suffolk', '26 to 27 June 2027, 10am to 5pm', 'Tickets needed. The Concours is extra', 'countryfair.co.uk'],
  'capel-military-show': ['Aldhurst Farm, Temple Lane, Capel, Surrey, RH5 5HJ', '2 to 4 July 2027', 'Tickets needed', 'capelmilitaryshow.com'],
  'battle-proms': ['Burghley House, Hatfield Park and Highclere Castle', 'Burghley 10 July, Hatfield 17 July, Highclere 31 July 2027', 'Tickets needed', 'battleproms.com'],
  'goodwood-festival-of-speed': ['Goodwood Estate, Chichester, West Sussex', '15 to 18 July 2027', 'Tickets needed. Book ahead', 'goodwood.com'],
  'goodwood-revival': ['Goodwood Motor Circuit, Chichester, West Sussex', '17 to 19 September 2027', 'Advance tickets only', 'goodwood.com'],
  'bristol-balloon-fiesta': ['Ashton Court Estate, Bristol', '13 to 15 August 2027', 'Free entry. Book parking ahead', 'bristolballoonfiesta.co.uk'],
  'military-odyssey': ['Kent Showground, Detling, Kent', '28 to 30 August 2027', 'Tickets needed', 'militaryodyssey.com'],
  'chatsworth-country-fair': ['Chatsworth House, near Bakewell, Derbyshire', '3 to 5 September 2027, gates 9am', 'Tickets needed. Includes the house', 'chatsworth.org']
};

module.exports = function (k) {
  const { C, W, r1, esc, copy, shows, kit, fs, path, ROOT, MIME } = k;
  const { panel, heading, txt, wline, field, bullet, X0, X1, FOOT, NAVY } = kit;


  const PH = 340;
  function top(sh, ph) {
    let pic;
    if (sh.photo) {
      const data = fs.readFileSync(path.join(ROOT, sh.photo)).toString('base64');
      pic = `<image href="data:${MIME[path.extname(sh.photo).toLowerCase()]};base64,${data}" x="0" y="0" width="${W}" height="${ph}" preserveAspectRatio="${sh.align || 'xMidYMid'} slice"/>`;
    } else {
      /* no photo yet (Bristol): the drawn scene from its show poster */
      pic = `<svg x="0" y="0" width="${W}" height="${ph}" viewBox="38 70 924 640" preserveAspectRatio="xMidYMid slice">${sh.scene()}</svg>`;
    }
    return `<rect width="${W}" height="1414" fill="${C.deep}"/>` + pic +
      `<linearGradient id="gd-${sh.slug}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.deep}" stop-opacity="0"/><stop offset="1" stop-color="${C.deep}"/></linearGradient><rect y="${ph - 110}" width="${W}" height="112" fill="url(#gd-${sh.slug})"/>`;
  }

  return shows.filter(sh => sh.group !== 'feature').map(sh => {
    const d = DETAILS[sh.slug];
    if (!d) throw new Error('guides.js: no DETAILS for ' + sh.slug);
    const one = sh.name.length === 1, name = sh.name.join(' ');
    return {
      slug: sh.slug, group: sh.group, pose: sh.pose, name,
      text: d[0] + '. ' + d[1] + '. ' + sh.tips.join(' '),
      draw() {
        const ph = PH, ptop = one ? ph + 14 + 70 + 70 : ph + 14 + 140 + 74;
        let s = top(sh, ph) + copy('gt-' + sh.slug, { top: ph + 14, lines: sh.name, head: { fill: C.cream, max: one ? 100 : 92, gap: 12 }, gap: 22, block: { sub: ['Show guide. Checked November 2026.'], fill: C.yellow, subFill: C.yellow, subSize: 27 } }) + panel(ptop);
        /* lay the panel out at a natural size, then stretch or squeeze it to fill the space above the footer note */
        const rows = [['head', 'The details'], ...[['Where', d[0]], ['When', d[1]], ['Entry', d[2]], ['Website', d[3]]].map(r => ['detail', r]), ['gap'],
          ['head', 'Know before you go'], ...sh.tips.map(t => ['tip', t]), ['gap'], ['head', 'My plan for the day'], ['plan', 0], ['plan', 1], ['plan', 2]];
        const H0 = { head: 46, detail: 40, tip: 42, plan: 50, gap: 22 };
        const natural = rows.reduce((a, r) => a + H0[r[0]], 0), room = FOOT - 64 - (ptop + 40);
        const f = Math.max(0.9, Math.min(1.3, room / natural)), fs = Math.min(1.16, f);
        let y = ptop + 40;
        rows.forEach(r => {
          const h = H0[r[0]] * f;
          if (r[0] === 'head') s += heading(X0, r1(y + 6), r[1], r1(32 * fs));
          else if (r[0] === 'detail') s += txt(X0, r1(y + 8), r[1][0], { weight: 700, fill: NAVY, size: r1(22 * fs) }) + txt(X0 + r1(132 * fs), r1(y + 8), r[1][1], { size: r1(22 * fs), fitw: X1 - X0 - r1(132 * fs) });
          else if (r[0] === 'tip') s += bullet(X0, r1(y + 8), r[1], C.teal, r1(22.5 * fs));
          else if (r[0] === 'plan') {
            const yy = r1(y + 14), lw = r1(160 * fs);
            if (r[1] === 0) s += field(X0, yy, 420, 'Leave home', lw) + field(520, yy, X1 - 520, 'Arrive by', lw);
            if (r[1] === 1) s += field(X0, yy, 420, 'Meet at', lw) + field(520, yy, X1 - 520, 'Home by', lw);
            if (r[1] === 2) s += field(X0, yy, 880, 'Don’t miss', lw);
          }
          y += h;
        });
        s += txt(X0, FOOT - 22, 'Dates and travel can change. Check the official website before you go.', { size: 18, weight: 600, fitw: 880 });
        return s;
      }
    };
  });
};
module.exports.DETAILS = DETAILS;

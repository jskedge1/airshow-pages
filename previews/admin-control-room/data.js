/* Site control room: example data.
   Every person, email address (example.com), message, trader, booking and running order here is made up. Nothing is sent anywhere.
   The shows are real. Their 2027 dates, venues and official links are copied from uk-airshow-calendar.html (var D) and links.js.
   Anything the repo does not hold (gates, prices, postcodes, most line ups) is left as awaiting official confirmation.
   Shapes follow the live backend (velo/backend/*.web.js) so the demo answers in api.js can later be swapped for the real ones. */
(function () {
  var DAY = 864e5;
  function ago(d, h, m) { return new Date(Date.now() - (d || 0) * DAY - (h || 0) * 36e5 - (m || 0) * 6e4).toISOString(); }

  /* ---------- real shows, from uk-airshow-calendar.html ---------- */
  var SHOWS = [
    { key: 'riat', name: 'Royal International Air Tattoo', short: 'RIAT', venue: 'MOD Boscombe Down', county: 'Wiltshire', url: 'https://www.airtattoo.com/', free: false,
      events: [['Royal International Air Tattoo', '2027-07-16', '2027-07-18', '16 to 18 July 2027']] },
    { key: 'cosford', name: 'The RAF Air Show', short: 'RAF Air Show', venue: 'RAF Cosford', county: 'Shropshire', url: 'https://cosfordairshow.co.uk/', free: false,
      events: [['The RAF Air Show', '2027-06-13', '2027-06-13', 'Sunday 13 June 2027']] },
    { key: 'duxford', name: 'IWM Duxford Air Shows', short: 'Duxford', venue: 'IWM Duxford', county: 'Cambridgeshire', url: 'https://www.iwm.org.uk/airshows', free: false,
      events: [['Flying Day: VE Day', '2027-05-08', '2027-05-08', 'Saturday 8 May 2027', 'New date'], ['Flying Day: D-Day', '2027-06-05', '2027-06-05', 'Saturday 5 June 2027', 'New date'],
        ['Duxford Summer Air Show', '2027-06-19', '2027-06-20', '19 to 20 June 2027'], ['Flying Day: The Americans', '2027-07-30', '2027-07-30', 'Friday 30 July 2027'],
        ['Duxford Flying Evening', '2027-08-14', '2027-08-14', 'Saturday 14 August 2027'], ['Duxford Battle of Britain Air Show', '2027-09-11', '2027-09-12', '11 to 12 September 2027'],
        ['Duxford Flying Finale', '2027-10-02', '2027-10-02', 'Saturday 2 October 2027']] },
    { key: 'shuttleworth', name: 'Shuttleworth Air Shows', short: 'Shuttleworth', venue: 'Old Warden Aerodrome, Biggleswade', county: 'Bedfordshire', url: 'https://www.shuttleworth.org/events/season-premiere-air-show-2027', free: false,
      events: [['Season Premiere Air Show', '2027-05-09', '2027-05-09', 'Sunday 9 May 2027'], ['Military Air Show', '2027-05-29', '2027-05-29', 'Saturday 29 May 2027', 'Day and evening sessions'],
        ['Festival of Flight', '2027-06-26', '2027-06-27', '26 to 27 June 2027'], ['Summer Air Show', '2027-07-24', '2027-07-24', 'Saturday 24 July 2027'],
        ['Wings & Wheels Air Show', '2027-08-14', '2027-08-14', 'Saturday 14 August 2027'], ['Flying Proms', '2027-08-28', '2027-08-28', 'Saturday 28 August 2027'],
        ['Season Finale Air Show', '2027-09-25', '2027-09-25', 'Saturday 25 September 2027']] },
    { key: 'midlands', name: 'Midlands Air Festival', short: 'Midlands', venue: 'Ragley Hall, Alcester', county: 'Warwickshire', url: 'https://www.midlandsairfestival.com/', free: false,
      events: [['Midlands Air Festival', '2027-06-04', '2027-06-06', '4 to 6 June 2027']] },
    { key: 'southport', name: 'Southport Air Show', short: 'Southport', venue: 'Southport seafront', county: 'Merseyside', url: 'https://www.visitsouthport.com/airshow', free: false,
      events: [['Southport Air Show', '2027-06-26', '2027-06-26', 'Saturday 26 June 2027', 'Part of the national Armed Forces Day event, 2027 entry price to be confirmed']] },
    { key: 'headcorn', name: 'Headcorn Airshow', short: 'Headcorn', venue: 'Headcorn Aerodrome', county: 'Kent', url: 'https://headcornairshow.com/', free: false,
      events: [['Headcorn International Airshow', '2027-06-26', '2027-06-27', '26 to 27 June 2027']] },
    { key: 'wales', name: 'Wales National Airshow', short: 'Wales', venue: 'Swansea Bay', county: 'Swansea', url: 'https://www.walesnationalairshow.com/', free: true,
      events: [['Wales Airshow', '2027-07-24', '2027-07-25', '24 to 25 July 2027']] },
    { key: 'eastbourne', name: 'Eastbourne Airshow', short: 'Eastbourne', venue: 'Eastbourne seafront', county: 'East Sussex', url: 'https://www.visiteastbourne.com/airshow', free: true,
      events: [['Airbourne: Eastbourne International Airshow', '2027-08-12', '2027-08-15', '12 to 15 August 2027']] },
    { key: 'clacton', name: 'Clacton Air Show', short: 'Clacton', venue: 'West Greensward, Clacton-on-Sea', county: 'Essex', url: 'https://clactonairshow.com/', free: true,
      events: [['Clacton Airshow', '2027-08-26', '2027-08-27', '26 to 27 August 2027']] },
    { key: 'gransden', name: 'Little Gransden Air and Car Show', short: 'Little Gransden', venue: 'Little Gransden Airfield', county: 'Cambridgeshire', url: 'https://littlegransdenairshow.co.uk/', free: false,
      events: [['Little Gransden Air & Car Show', '2027-08-29', '2027-08-29', 'Sunday 29 August 2027']] },
    { key: 'ayr', name: 'International Ayr Show', short: 'Ayr', venue: 'Ayr seafront', county: 'South Ayrshire', url: 'https://destinationsouthayrshire.co.uk/ayrshow/', free: true,
      events: [['International Ayr Show: Festival of Flight', '2027-09-03', '2027-09-04', '3 to 4 September 2027', 'Friday evening and Saturday displays on the Low Green']] },
    { key: 'blackpool', name: 'Blackpool Air Show', short: 'Blackpool', venue: 'Lancashire seafront', county: 'Lancashire', url: 'https://www.visitblackpool.com/things-to-do/events/blackpool-air-show/', free: false, events: [] }
  ];

  function fact(v, src) { return { v: v || '', src: v ? src || '' : '', checked: null }; }
  function showFacts(s) {
    var d = s.events.length === 1 ? s.events[0][3] : s.events.length ? s.events.length + ' dates, ' + s.events[0][3].replace(/^[A-Za-z]+ /, '').replace(' 2027', '') + ' to ' + s.events[s.events.length - 1][3].replace(/^[A-Za-z]+ /, '') : '';
    return {
      dateText: fact(d, s.url), venue: fact(s.events.length ? s.venue + ', ' + s.county : '', s.url), postcode: fact(''), gatesOpen: fact(''),
      entry: fact(s.free ? 'Free to watch' : '', s.url), prices: fact(''), ticketsUrl: fact(''),
      statusTag: '', statusMessage: '', officialUrl: s.url
    };
  }

  /* ---------- made up people: id, name, joined days ago, last seen days ago, signed up to, town ---------- */
  var P = [
    ['m01', 'Hannah Pryce', 0, 0, ['hub', 'forum'], 'Telford'], ['m02', 'Tom Ashworth', 1, 0, ['hub'], 'Preston'], ['m03', 'Priya Nair', 2, 0, ['hub', 'forum'], 'Brighton'],
    ['m04', 'Gareth Lloyd', 3, 1, ['volunteer', 'hub'], 'Swansea'], ['m05', 'Chloe Bennett', 4, 4, [], 'Leeds'], ['m06', 'Owen Fletcher', 6, 5, ['trader'], 'Lincoln'],
    ['m07', 'Isla Murray', 8, 1, ['forum', 'hub'], 'Ayr'], ['m08', 'Danny Wilkes', 9, 2, ['hub', 'forum'], 'Wolverhampton'], ['m10', 'Sam Carter', 15, 0, ['volunteer', 'forum', 'hub'], 'Swindon'],
    ['m11', 'Megan Doyle', 19, 9, ['advert'], 'Eastbourne'], ['m12', 'Alfie Harding', 23, 23, [], 'Derby'], ['m13', 'Lucy Brennan', 27, 3, ['hub', 'forum'], 'Cambridge'],
    ['m14', 'Ben Rowley', 33, 11, ['hub'], 'Bedford'], ['m15', 'Nadia Kowalski', 38, 30, ['forum'], 'Luton'], ['m16', 'Craig Duncan', 44, 6, ['trader', 'hub'], 'Shifnal'],
    ['m17', 'Ellie Marsh', 51, 51, [], 'Norwich'], ['m18', 'Josh Pemberton', 57, 14, ['hub'], 'Southport'], ['m19', 'Dan Hughes', 0, 0, ['volunteer', 'forum'], 'Cirencester'],
    ['m20', 'Megan Lloyd', 40, 1, ['volunteer', 'hub'], 'Royston'], ['m21', 'Priya Shah', 62, 2, ['volunteer', 'forum'], 'Colchester'], ['m22', 'Tom Reid', 70, 4, ['volunteer'], 'Troon'],
    ['m23', 'Aisha Rahman', 1, 1, ['volunteer', 'hub'], 'Blackpool'], ['m24', 'Callum Fraser', 48, 0, ['volunteer', 'forum', 'hub'], 'Glasgow'], ['m25', 'Bethan Rees', 90, 35, ['volunteer'], 'Cardiff'],
    ['m26', 'Marcus Bell', 2, 2, ['volunteer'], 'Maidstone'], ['m27', 'Zoe Hartley', 75, 1, ['volunteer', 'forum', 'hub'], 'Huntingdon'], ['m28', 'Leo Whitfield', 55, 3, ['volunteer', 'hub'], 'Redditch'],
    ['m29', 'Paula Grant', 1, 1, ['trader'], 'Fairford'], ['m30', 'Rhys Morgan', 12, 2, ['hub', 'forum'], 'Newport'], ['m31', 'Amelia Stone', 16, 6, ['hub'], 'Chelmsford'],
    ['m32', 'Harvey Singh', 21, 3, ['forum'], 'Coventry'], ['m33', 'Freya Lindqvist', 5, 0, ['hub', 'forum'], 'York'], ['m34', 'George Abara', 29, 8, ['hub'], 'Reading'],
    ['m35', 'Niamh Gallagher', 7, 1, ['forum', 'hub'], 'Liverpool'], ['m36', 'Oliver Tanaka', 36, 17, ['hub'], 'Oxford'], ['m37', 'Sophie Mercer', 10, 4, ['trader', 'forum'], 'Ashford'],
    ['m38', 'Kieran Boyle', 3, 3, ['hub'], 'Kilmarnock'], ['m39', 'Wendy Clarke', 66, 20, ['advert'], 'Biggleswade'], ['m40', 'Reggie Osei', 13, 1, ['forum', 'hub'], 'Milton Keynes'],
    ['m41', 'Tilly Barnes', 18, 5, ['hub'], 'Clacton-on-Sea']
  ];

  var VOLS = {
    m10: ['active', ['Photographer'], ['riat', 'cosford'], 'I shoot most of the southern shows and I am happy to share a set from each.'],
    m20: ['active', ['Videographer'], ['duxford', 'shuttleworth'], 'I live ten minutes from Duxford and film every flying day.'],
    m21: ['active', ['Blogger or reviewer'], ['eastbourne', 'clacton'], 'I write up the seaside shows for my own blog and can send reviews.'],
    m22: ['active', ['Photographer'], ['ayr'], 'Ayr local. I can cover the Friday evening display.'],
    m04: ['active', ['Airshow expert', 'Blogger or reviewer'], ['wales', 'cosford'], 'Thirty years of shows. Glad to check facts and write tips.'],
    m24: ['active', ['Videographer'], ['ayr', 'riat'], 'I film for a small YouTube channel and can cut short clips.'],
    m27: ['active', ['Photographer'], ['duxford', 'gransden', 'headcorn'], 'Warbird photos are my thing. I am at Duxford most months.'],
    m28: ['active', ['Blogger or reviewer'], ['midlands', 'cosford'], 'Family days out writer, two kids in tow.'],
    m25: ['paused', ['Blogger or reviewer'], ['wales'], 'Taking a break until the spring.'],
    m19: ['waiting', ['Photographer', 'Plane spotting lead'], ['riat'], 'I have been going to RIAT since 2009 and spend the arrivals days on the fence. I would love to send photos and an arrivals report.'],
    m23: ['waiting', ['Social media helper'], ['southport', 'blackpool'], 'I run social media for a cafe on the front and could help with posts for the north west shows.'],
    m26: ['waiting', ['Videographer'], ['headcorn', 'eastbourne'], 'Drone pilot by trade, but I film from the ground at shows. Happy to send short clips.']
  };

  function build() {
    var people = P.map(function (p) {
      var o = { id: p[0], name: p[1], first: p[1].split(' ')[0], email: p[1].toLowerCase().replace(/ /g, '.') + '@example.com', joined: ago(p[2], 3), lastSeen: ago(p[3], 1, 20),
        status: 'active', reason: '', uses: p[4].slice(), town: p[5], notes: [], trips: [], forum: null, vol: null };
      if (VOLS[o.id]) { var v = VOLS[o.id]; o.vol = { status: v[0], roles: v[1], shows: v[2], applied: v[3], since: ago(p[2], 2) }; }
      if (o.uses.indexOf('forum') > -1) o.forum = { posts: 2 + (p[2] * 7) % 23, photos: (p[2] * 3) % 9, blocked: false, reports: 0 };
      return o;
    });
    function person(id) { return people.filter(function (x) { return x.id === id; })[0]; }
    person('m15').forum.blocked = true; person('m15').forum.reports = 4; person('m15').status = 'blocked'; person('m15').reason = 'Selling tickets in the forum after two warnings.';
    person('m08').forum.reports = 3;
    person('m25').status = 'active';
    person('m12').chatOff = true; person('m36').chatOff = true;
    person('m07').notes.push({ at: ago(6), text: 'Lovely photos. Ask about using one on the Ayr page.' });

    /* trips in the Airshow Hub (MemberTrips) */
    var TRIPS = { m01: ['cosford'], m02: ['southport', 'blackpool'], m03: ['eastbourne', 'riat'], m04: ['wales'], m07: ['ayr'], m08: ['cosford', 'riat'], m10: ['riat', 'cosford', 'duxford'], m13: ['duxford', 'gransden'],
      m14: ['shuttleworth'], m16: ['cosford'], m18: ['southport'], m20: ['duxford'], m23: ['southport'], m24: ['ayr', 'riat'], m27: ['duxford', 'headcorn'], m28: ['midlands'], m30: ['wales', 'riat'], m31: ['clacton'],
      m33: ['riat', 'eastbourne'], m34: ['riat'], m35: ['southport'], m36: ['riat', 'duxford'], m38: ['ayr'], m40: ['shuttleworth', 'riat'], m41: ['clacton'] };
    Object.keys(TRIPS).forEach(function (id) { person(id).trips = TRIPS[id]; });

    /* ---------- chat: private threads, rooms and contact messages ---------- */
    var mid = 0;
    function M(from, body, d, h, m, extra) { var o = { id: 'x' + (++mid), from: from, body: body, at: ago(d, h, m), seen: true }; if (extra) Object.keys(extra).forEach(function (k) { o[k] = extra[k]; }); return o; }
    function dm(id, pid, msgs, more) { var t = { id: id, kind: 'dm', personId: pid, msgs: msgs, unread: 0, pinned: false, snoozedUntil: null, closed: false }; if (more) Object.keys(more).forEach(function (k) { t[k] = more[k]; }); return t; }
    var threads = [
      dm('t1', 'm19', [M('m19', 'Hi Jack, I have just sent my sign up for the volunteer team. Is there anything else you need from me?', 0, 2, 10), M('m19', 'I can send a few photos from last year if that helps you decide.', 0, 2, 4, { img: 'img/typhoon-gear.webp' })], { unread: 2 }),
      dm('t2', 'm10', [M('me', 'Morning Sam. Any chance of a set from the RIAT arrivals day for the guide?', 1, 4), M('m10', 'Yes, I will be there from Wednesday. Do you want landscape only or a mix?', 1, 3, 30), M('me', 'A mix is perfect. Ten or so is plenty.', 1, 3, 12),
        M('m10', 'Great. One question, do you want my name on them or the team name?', 0, 1, 15)], { unread: 1, pinned: true }),
      dm('t3', 'm03', [M('m03', 'Hello, I started a trip for Eastbourne in my hub but it shows the wrong day for me. Can you take a look?', 0, 5, 30)], { unread: 1 }),
      dm('t4', 'm29', [M('m29', 'Hi, Paula from Spitfire Snacks here. I sent my trader application yesterday. Do you need a photo of the horsebox?', 0, 7), M('me', 'Hi Paula. Yes please, one photo of the stall helps people spot you on the day.', 0, 6, 40), M('m29', 'Will do, I will add it tonight.', 0, 6, 31)]),
      dm('t5', 'm20', [M('m20', 'Duxford VE Day clip is uploaded, about 90 seconds.', 3, 2), M('me', 'Watched it twice. Lovely work Megan, it goes live this week.', 3, 1), M('m20', 'Brilliant, thank you!', 3, 0, 50)]),
      dm('t6', 'm07', [M('me', 'Hi Isla, thanks for flagging that chat. I have looked at it and will deal with it today.', 0, 8), M('m07', 'Thank you. I did not want to make a fuss.', 0, 7, 50), M('me', 'You did the right thing.', 0, 7, 45)]),
      dm('t7', 'm16', [M('m16', 'Could I change my listing to add hot chocolate? I have put the edit in.', 0, 9), M('me', 'Seen it Craig, I will check it today.', 0, 8, 30)]),
      dm('t8', 'm13', [M('m13', 'Thanks for pinning my first timers thread, it has had loads of replies.', 1, 6), M('me', 'It is a great thread. Exactly what the forum is for.', 1, 5)]),
      dm('t9', 'm24', [M('me', 'Callum, are you still up for filming the Friday evening at Ayr?', 5, 3), M('m24', 'Definitely. I will bring the long lens too.', 5, 2)], { snoozedUntil: ago(-3) }),
      dm('t10', 'm11', [M('m11', 'Hi, is the Eastbourne guide advert still open? I sent a booking for Harbour View.', 2, 4), M('me', 'It is. I have accepted it, the email with the agreement should be with you.', 2, 3), M('m11', 'I have not had an email yet.', 1, 2)], { unread: 1 }),
      dm('t11', 'm33', [M('m33', 'Is there a trip group for RIAT from the north? I would share a lift from York.', 0, 22), M('me', 'There is one called RIAT from the north. I have sent you the link in your hub.', 0, 21)]),
      dm('t12', 'm28', [M('m28', 'Review of the Midlands festival family area is in the queue.', 6, 2), M('me', 'Thanks Leo. One small change asked for, see the note.', 6, 1), M('m28', 'Sorted and sent again.', 4, 3)], { closed: true }),
      dm('t13', 'm35', [M('m35', 'Loving the Southport page. Will you add the bus times when they are out?', 2, 8), M('me', 'Yes, as soon as the operator confirms them.', 2, 7), M('me', 'I will post in the Southport group when the page is updated.', 2, 6, 50, { failed: true, seen: false })]),
      dm('t14', 'm37', [M('m37', 'Hello, do you list craft stalls, or only food traders?', 4, 6), M('me', 'Any trader who will be at a show. Crafts are very welcome.', 4, 5)]),
      { id: 'r1', kind: 'room', room: 'team', name: 'Volunteer team', about: 'Every active volunteer', members: ['m10', 'm20', 'm21', 'm22', 'm04', 'm24', 'm27', 'm28'], unread: 2, pinned: true, snoozedUntil: null, closed: false,
        msgs: [M('me', 'Morning all. The 2027 dates are on the calendar now, so please have a look at which shows you can cover.', 2, 5), M('m27', 'I can do every Duxford flying day and Little Gransden.', 2, 4), M('m21', 'Eastbourne and Clacton for me, same as last year.', 2, 3),
          M('m04', 'Has anyone got Wales covered for photos? I can write but my camera is not up to it.', 0, 3), M('m24', 'I could do video at Wales if the dates work.', 0, 2, 40)] },
      { id: 'r2', kind: 'room', room: 'crew', show: 'riat', name: 'RIAT crew', about: 'Volunteers covering RIAT', members: ['m10', 'm24'], unread: 0, pinned: false, snoozedUntil: null, closed: false,
        msgs: [M('me', 'RIAT crew room. Sam on photos, Callum on video. Shout here if plans change.', 8, 2), M('m10', 'Arrivals from Wednesday for me.', 8, 1), M('m24', 'I am there Friday to Sunday.', 7, 6)] },
      { id: 'r3', kind: 'room', room: 'crew', show: 'duxford', name: 'Duxford crew', about: 'Volunteers covering Duxford', members: ['m20', 'm27'], unread: 0, pinned: false, snoozedUntil: null, closed: false,
        msgs: [M('me', 'Seven dates at Duxford this year. Megan and Zoe, can you split them between you?', 4, 4), M('m27', 'I will take the flying days.', 4, 3), M('m20', 'Then I have the three big shows.', 4, 2)] },
      { id: 'r4', kind: 'room', room: 'forum', name: 'Plane spotting and line ups', about: 'Forum group room', members: ['m03', 'm07', 'm10', 'm19', 'm30', 'm32', 'm35', 'm40'], unread: 1, pinned: false, snoozedUntil: null, closed: false,
        msgs: [M('m32', 'Anyone know when the first line up news usually comes out?', 1, 8), M('me', 'Organisers tend to start in the new year. I only add aircraft once the show itself has confirmed them.', 1, 7), M('m40', 'That is why I trust this site. Thanks Jack.', 0, 6)] },
      { id: 'r5', kind: 'room', room: 'forum', name: 'Meet ups and site feedback', about: 'Forum group room', members: ['m01', 'm08', 'm13', 'm15', 'm33', 'm35'], unread: 0, pinned: false, snoozedUntil: null, closed: false,
        msgs: [M('m13', 'The new calendar is much easier to read on my phone.', 3, 3), M('me', 'Good to hear. Tell me if anything looks off.', 3, 2)] },
      { id: 'r6', kind: 'room', room: 'trip', show: 'riat', name: 'RIAT from the north', about: 'Trip group room', members: ['m33', 'm08', 'm36', 'm40'], unread: 0, pinned: false, snoozedUntil: null, closed: false,
        msgs: [M('m36', 'I can drive from Oxford on the Saturday if anyone needs the last leg.', 2, 2), M('m33', 'I would take that, thank you.', 1, 20), M('me', 'I will be on site all three days if anyone wants to say hello.', 1, 19)] },
      { id: 'q1', kind: 'contact', box: 'contact', name: 'Ruth Okafor', email: 'ruth.okafor@example.com', topic: 'Parking at Duxford', repliedOn: null, unread: 1, pinned: false, snoozedUntil: null, closed: false,
        msgs: [M('them', 'Hi, is there a drop off point near the main entrance for my dad, who uses a wheelchair? Thanks, Ruth', 0, 3)] },
      { id: 'q2', kind: 'contact', box: 'contactForm', name: 'Kev Barker', email: 'kev.barker@example.com', topic: 'Advertising', repliedOn: null, unread: 1, pinned: false, snoozedUntil: null, closed: false,
        msgs: [M('them', 'I run a small campsite near Old Warden. What would a listing on the Shuttleworth guide cost?', 1, 6)] },
      { id: 'q3', kind: 'contact', box: 'contact', name: 'A visitor', email: '', topic: 'Website', repliedOn: null, unread: 1, pinned: false, snoozedUntil: null, closed: false,
        msgs: [M('them', 'The map on the Clacton page did not load on my phone.', 2, 2)] },
      { id: 'q4', kind: 'contact', box: 'contactForm', name: 'Jo Hartley', email: 'jo.hartley@example.com', topic: 'Volunteering', repliedOn: ago(4), unread: 0, pinned: false, snoozedUntil: null, closed: true,
        msgs: [M('them', 'Could I help with photos at Eastbourne next year?', 5, 1)] }
    ];

    return {
      v: 4,
      made: new Date().toISOString(),
      shows: SHOWS.map(function (s) {
        return { id: s.key, key: s.key, name: s.name, short: s.short, venue: s.venue, county: s.county, free: s.free,
          events: s.events.map(function (e, ei) { return { id: 'ev' + ei, name: e[0], start: e[1], end: e[2], text: e[3], note: e[4] || '', url: s.url }; }),
          facts: showFacts(s),
          lineup: s.key === 'shuttleworth' ? [
            { id: 'a1', aircraftName: 'Supermarine Spitfire', operator: 'The Shuttleworth Collection', event: 'Military Air Show, Saturday 29 May', status: 'Confirmed', flying: true, staticDisplay: false, sourceUrl: 'https://www.shuttleworth.org/events/military-air-show-2027', sourceCheckedAt: null },
            { id: 'a2', aircraftName: 'Westland Lysander', operator: 'The Shuttleworth Collection', event: 'Military Air Show, Saturday 29 May', status: 'Confirmed', flying: true, staticDisplay: false, sourceUrl: 'https://www.shuttleworth.org/events/military-air-show-2027', sourceCheckedAt: null }
          ] : [],
          news: [] };
      }),
      people: people,
      threads: threads,
      chatReports: [
        { id: 'c1', people: ['m07', 'm08'], reportedBy: 'm07', reason: 'Keeps asking for my phone number', at: ago(0, 9),
          messages: [{ from: 'm08', body: 'Are you going to Cosford?' }, { from: 'm07', body: 'Yes, with my brother.' }, { from: 'm08', body: 'Send me your number and we can meet up', flag: true }, { from: 'm07', body: 'I would rather keep it on here, thanks.' }, { from: 'm08', body: 'Come on, just send it', flag: true }] }
      ],
      savedGroups: [{ id: 'g1', name: 'RIAT crew and trip makers', ids: ['m10', 'm24', 'm03', 'm08', 'm30', 'm33', 'm34', 'm36', 'm40'] }, { id: 'g2', name: 'North west shows', ids: ['m02', 'm18', 'm23', 'm35'] }],
      team: {
        work: [
          { id: 'w1', memberId: 'm10', kind: 'photo', title: 'Cosford static line, 12 photos', show: 'cosford', link: '', status: 'sent', at: ago(0, 5), img: 'img/c17-cloud.webp', note: 'Taken from the public side, no ladders.', page: '', msg: '' },
          { id: 'w2', memberId: 'm21', kind: 'review', title: 'Clacton on a budget, a day by the pier', show: 'clacton', link: '', status: 'sent', at: ago(1, 2), img: '', note: 'About 600 words with three tips for families.', page: '', msg: '' },
          { id: 'w3', memberId: 'm27', kind: 'photo', title: 'Duxford warbird pairs, 8 photos', show: 'duxford', link: '', status: 'sent', at: ago(1, 9), img: 'img/spitfire.webp', note: '', page: '', msg: '' },
          { id: 'w4', memberId: 'm04', kind: 'tips', title: 'Where to stand at Swansea Bay', show: 'wales', link: '', status: 'checking', at: ago(3), img: '', note: 'Five spots with what you can see from each.', page: '', msg: '' },
          { id: 'w5', memberId: 'm22', kind: 'photo', title: 'Ayr evening display, 6 photos', show: 'ayr', link: '', status: 'removal', at: ago(12), img: 'img/hawks-smoke.webp', note: 'I would like to take these down, I have better ones.', page: 'International Ayr Show', msg: '' },
          { id: 'w6', memberId: 'm20', kind: 'video', title: 'Duxford VE Day in 90 seconds', show: 'duxford', link: 'example.com/ve-day-clip', status: 'live', at: ago(14), img: '', note: '', page: 'IWM Duxford Air Shows', msg: '' },
          { id: 'w7', memberId: 'm28', kind: 'review', title: 'Midlands Air Festival with two kids', show: 'midlands', link: '', status: 'live', at: ago(20), img: '', note: '', page: 'Midlands Air Festival', msg: '' }
        ],
        requests: [
          { id: 'rq1', title: 'Photos of the park and ride stops', show: 'riat', kind: 'photo', detail: 'So first timers know what to look for.', sort: 10 },
          { id: 'rq2', title: 'A short review of the family area', show: 'cosford', kind: 'review', detail: 'Around 300 words.', sort: 20 },
          { id: 'rq3', title: 'Video of the walk from the station', show: 'eastbourne', kind: 'video', detail: 'Phone footage is fine.', sort: 30 }
        ],
        notes: { all: 'Thanks for a great first year. The 2027 dates are on the calendar. Tell me which shows you can cover by the end of January.' }
      },
      forum: {
        groups: ['Meet ups and site feedback', 'Plane spotting and line ups', 'Kit, gear and buy and sell', 'First timers', 'Camping', 'General chat'],
        threads: [
          { id: 'f1', title: 'Where do you stand for the Red Arrows at Eastbourne?', by: 'm03', group: 'Plane spotting and line ups', when: ago(0, 4), comments: 6, likes: 11, reports: 0, reasons: [], pinned: false, locked: false, hidden: false },
          { id: 'f2', title: 'Selling a 150 to 600mm lens, barely used', by: 'm08', group: 'General chat', when: ago(0, 20), comments: 2, likes: 1, reports: 2, reasons: ['Selling outside the kit group', 'Looks like spam'], pinned: false, locked: false, hidden: false },
          { id: 'f3', title: 'First airshow with two under fives, any tips?', by: 'm13', group: 'First timers', when: ago(1, 3), comments: 9, likes: 14, reports: 0, reasons: [], pinned: true, locked: false, hidden: false },
          { id: 'f4', title: 'Camping at RIAT, which gate is quickest in the morning?', by: 'm10', group: 'Camping', when: ago(2, 1), comments: 4, likes: 5, reports: 0, reasons: [], pinned: false, locked: false, hidden: false },
          { id: 'f5', title: 'Cheap tickets, message me', by: 'm15', group: 'General chat', when: ago(3, 5), comments: 0, likes: 0, reports: 0, reasons: [], pinned: false, locked: true, hidden: true },
          { id: 'f6', title: 'Best ear defenders for a four year old', by: 'm35', group: 'First timers', when: ago(4, 2), comments: 7, likes: 9, reports: 0, reasons: [], pinned: false, locked: false, hidden: false },
          { id: 'f7', title: 'Lift share to Southport from Liverpool', by: 'm35', group: 'Meet ups and site feedback', when: ago(5, 6), comments: 3, likes: 2, reports: 0, reasons: [], pinned: false, locked: false, hidden: false },
          { id: 'f8', title: 'What settings for prop blur on a bright day?', by: 'm40', group: 'Kit, gear and buy and sell', when: ago(6, 3), comments: 12, likes: 16, reports: 0, reasons: [], pinned: false, locked: false, hidden: false }
        ],
        photos: [
          { id: 'ph1', title: 'Spitfire in invasion stripes under a grey sky', by: 'm07', when: ago(0, 6), img: 'img/spitfire.webp', hidden: false, reports: 0, reasons: [] },
          { id: 'ph2', title: 'Display team breaking with green, white and red smoke', by: 'm03', when: ago(1, 2), img: 'img/hawks-smoke.webp', hidden: false, reports: 1, reasons: ['Not their own photo'] },
          { id: 'ph3', title: 'C-17 low under the cloud', by: 'm10', when: ago(2, 4), img: 'img/c17-cloud.webp', hidden: false, reports: 0, reasons: [] },
          { id: 'ph4', title: 'Typhoon lifting off with the wheels still down', by: 'm13', when: ago(4, 1), img: 'img/typhoon-gear.webp', hidden: false, reports: 0, reasons: [] },
          { id: 'ph5', title: 'B-17 head on against dark cloud', by: 'm15', when: ago(6, 2), img: 'img/b17.webp', hidden: true, reports: 0, reasons: [] },
          { id: 'ph6', title: 'F-16 panned along the crowd line', by: 'm40', when: ago(7, 5), img: 'img/f16-pan.webp', hidden: false, reports: 0, reasons: [] }
        ],
        comments: [{ id: 'cm1', by: 'm08', thread: 'Camping at RIAT, which gate is quickest in the morning?', body: 'Ignore the stewards, just climb the fence by the car park, nobody checks.', reports: 1, reasons: ['Unsafe advice'], hidden: false }],
        pendingPosts: [{ id: 'pp1', title: 'Hello from a new member', by: 'm01', when: ago(0, 2), group: 'General chat', body: 'Hi all, going to my first show at Cosford next year. Any tips for the car park?' }],
        pendingGroups: [{ id: 'pg1', title: 'Night shoots and dusk displays', by: 'm07', when: ago(1, 4), description: 'For photos at the evening displays at Southport and Eastbourne.' }],
        settings: { holdFirstPost: true, holdLinksFromNew: true, hideAfterReports: 3, photosNeedApproval: false, blockedWords: 'tickets for sale, message me for price' }
      },
      hub: {
        tripGroups: [
          { id: 'tg1', title: 'RIAT from the north', show: 'riat', members: ['m33', 'm08', 'm36', 'm40'], when: ago(9), room: 'r6', mine: true },
          { id: 'tg2', title: 'Cosford with kids', show: 'cosford', members: ['m01', 'm16', 'm10'], when: ago(4), room: '', mine: false },
          { id: 'tg3', title: 'Ayr Friday night', show: 'ayr', members: ['m07', 'm38'], when: ago(2), room: '', mine: false }
        ],
        crowd: [
          { id: 'cr1', show: 'cosford', title: 'Queue for the park and ride', place: 'Car park B', status: 'Busy', note: 'About 25 minutes to board.', confirms: 4, when: ago(0, 1), hidden: false, by: 'm01' },
          { id: 'cr2', show: 'cosford', title: 'Toilets by the hangar', place: 'Hangar 1', status: 'Quiet', note: '', confirms: 2, when: ago(0, 2), hidden: false, by: 'm16' },
          { id: 'cr3', show: 'riat', title: 'Free tickets here, click my link', place: 'Gate', status: 'Other', note: 'Looks like spam.', confirms: 0, when: ago(0, 3), hidden: false, by: 'm12' }
        ],
        uploads: [
          { id: 'u1', title: 'Flying programme, page 2', show: 'cosford', by: 'm01', status: 'Held', when: ago(0, 4), img: 'img/swordfish.webp', checks: 'The automatic check could not read any times in this photo.', note: '', reports: 0 },
          { id: 'u2', title: 'Running order board at the gate', show: 'duxford', by: 'm13', status: 'Reported', when: ago(1, 1), img: 'img/f16-pan.webp', checks: '', note: 'A member said this is last year\'s board.', reports: 2 }
        ],
        notices: [
          { id: 'n1', audience: 'hub', heading: 'The 2027 calendar is live', body: 'Every date I have is on the calendar now. Add your trips to your hub.', link: '', sent: 21, read: 14, at: ago(9) },
          { id: 'n2', audience: 'volunteers', heading: 'Tell me your shows', body: 'Please pick the shows you can cover by the end of January.', link: '', sent: 8, read: 6, at: ago(2, 5) }
        ]
      },
      showday: {
        /* EXAMPLE running orders. These are not real programmes. Slots are generic on purpose. */
        orders: {
          cosford: (function () { var o = { notice: '', noticeOn: false, items: [
            { id: 's1', time: '11:00', was: '', name: 'Opening flypast', status: 'done' }, { id: 's2', time: '11:20', was: '', name: 'Parachute team', status: 'done' },
            { id: 's3', time: '11:45', was: '', name: 'Training aircraft pair', status: 'flying' }, { id: 's4', time: '12:10', was: '', name: 'Helicopter display', status: 'scheduled' },
            { id: 's5', time: '12:35', was: '', name: 'Lunch break', status: 'scheduled' }, { id: 's6', time: '13:30', was: '', name: 'Historic flight', status: 'scheduled' },
            { id: 's7', time: '14:05', was: '', name: 'Fast jet solo', status: 'scheduled' }, { id: 's8', time: '14:40', was: '', name: 'Transport aircraft flypast', status: 'scheduled' },
            { id: 's9', time: '15:15', was: '', name: 'Display team', status: 'scheduled' }, { id: 's10', time: '16:00', was: '', name: 'Closing display', status: 'scheduled' }
          ] }; return { live: o, draft: JSON.parse(JSON.stringify(o)), prev: null, publishedAt: ago(0, 1) }; })()
        }
      },
      traders: [
        { id: 'tr1', name: 'Spitfire Snacks', town: 'Fairford', cat: 'Food and drink', about: 'Bacon rolls, teas and coffees from a converted horsebox.', memberId: 'm29', plan: 'free', requestedPlan: 'founding', status: 'pending', changes: [], adminNote: '', submitted: ago(1, 4), lastChecked: null, shows: ['riat'] },
        { id: 'tr2', name: 'Craig\'s Coffee Van', town: 'Shifnal', cat: 'Food and drink', about: 'Fresh coffee and cakes.', memberId: 'm16', plan: 'flypast', requestedPlan: '', status: 'live', changes: [{ field: 'About', was: 'Fresh coffee and cakes.', now: 'Fresh coffee, cakes and hot chocolate for the kids.' }], adminNote: '', submitted: ago(0, 8), lastChecked: ago(20), shows: ['cosford'] },
        { id: 'tr3', name: 'Owen\'s Model Kits', town: 'Lincoln', cat: 'Models and gifts', about: 'Plastic kits and display stands.', memberId: 'm06', plan: 'free', requestedPlan: '', status: 'sentBack', changes: [], adminNote: 'Please add a photo of the stall.', submitted: ago(6), lastChecked: null, shows: ['duxford'] },
        { id: 'tr4', name: 'Mercer Made Crafts', town: 'Ashford', cat: 'Crafts', about: 'Hand stitched aircraft cushions and keyrings.', memberId: 'm37', plan: 'free', requestedPlan: '', status: 'pending', changes: [], adminNote: '', submitted: ago(0, 11), lastChecked: null, shows: ['headcorn', 'eastbourne'] },
        { id: 'tr5', name: 'Low Green Ices', town: 'Ayr', cat: 'Food and drink', about: 'Ice cream from a 1960s van.', memberId: '', plan: 'free', requestedPlan: '', status: 'live', changes: [], adminNote: '', submitted: ago(40), lastChecked: ago(33), shows: ['ayr'] },
        { id: 'tr6', name: 'Hangar Prints', town: 'Cambridge', cat: 'Art and prints', about: 'Aviation art prints, framed and unframed.', memberId: '', plan: 'flypast', requestedPlan: '', status: 'paused', changes: [], adminNote: '', submitted: ago(60), lastChecked: ago(45), shows: ['duxford', 'gransden'] }
      ],
      adverts: [
        { id: 'ad1', business: 'Old Warden Meadow Camping', contact: 'Kev Barker', email: 'kev.barker@example.com', package: 'Guide listing', guides: ['shuttleworth'], amount: 0, stage: 'new', note: 'Small campsite, 20 pitches.', at: ago(0, 6), artwork: '' },
        { id: 'ad2', business: 'Harbour View B&B', contact: 'Megan Doyle', email: 'megan.doyle@example.com', package: 'Guide listing', guides: ['eastbourne'], amount: 120, stage: 'accepted', note: '', at: ago(2), artwork: '' },
        { id: 'ad3', business: 'Biggleswade Taxis', contact: 'Wendy Clarke', email: 'wendy.clarke@example.com', package: 'Getting there box', guides: ['shuttleworth'], amount: 180, stage: 'agreed', note: '', at: ago(5), artwork: '' },
        { id: 'ad4', business: 'Ragley Farm Shop', contact: 'Neil Porter', email: 'neil.porter@example.com', package: 'Guide listing', guides: ['midlands'], amount: 120, stage: 'artwork', note: '', at: ago(8), artwork: 'img/swordfish.webp' },
        { id: 'ad5', business: 'Seafront Cycle Hire', contact: 'Jas Dhillon', email: 'jas.dhillon@example.com', package: 'Getting there box', guides: ['southport'], amount: 180, stage: 'paid', note: '', at: ago(11), artwork: '' },
        { id: 'ad6', business: 'The Propeller Inn', contact: 'Sal Whitby', email: 'sal.whitby@example.com', package: 'Guide listing', guides: ['duxford'], amount: 120, stage: 'approved', note: '', at: ago(30), artwork: '', endsOn: ago(-9) }
      ],
      payments: [
        { id: 'py1', title: 'Biggleswade Taxis, Getting there box', amount: 180, status: 'open', at: ago(4), ref: 'ad3' },
        { id: 'py2', title: 'Seafront Cycle Hire, Getting there box', amount: 180, status: 'paid', at: ago(10), ref: 'ad5' },
        { id: 'py3', title: 'The Propeller Inn, guide listing', amount: 120, status: 'paid', at: ago(28), ref: 'ad6' },
        { id: 'py4', title: 'Ragley Farm Shop, guide listing', amount: 120, status: 'paid', at: ago(8), ref: 'ad4' },
        { id: 'py5', title: 'Hangar Prints, Flypast plan', amount: 45, status: 'expired', at: ago(50), ref: 'tr6' }
      ],
      emails: [
        { id: 'e1', title: 'Advert accepted: Harbour View B&B', kind: 'Advert', toEmail: 'megan.doyle@example.com', toJack: false, status: 'failed', error: 'The email service did not answer in time.', date: ago(1, 2), tries: 2 },
        { id: 'e2', title: 'New trader application: Spitfire Snacks', kind: 'Trader', toEmail: '', toJack: true, status: 'stuck', error: 'It started but did not finish, so it may not have gone.', date: ago(0, 5), tries: 1 },
        { id: 'e3', title: 'Trader approved: Craig\'s Coffee Van', kind: 'Trader', toEmail: 'craig.duncan@example.com', toJack: false, status: 'sent', error: '', date: ago(2), tries: 1 },
        { id: 'e4', title: 'Payment link: Biggleswade Taxis', kind: 'Payment', toEmail: 'wendy.clarke@example.com', toJack: false, status: 'held', error: 'Trader payments are switched off, so this is waiting for me.', date: ago(3), tries: 0 },
        { id: 'e5', title: 'Sent back: Owen\'s Model Kits', kind: 'Trader', toEmail: 'owen.fletcher@example.com', toJack: false, status: 'sent', error: '', date: ago(6), tries: 1 },
        { id: 'e6', title: 'Welcome to the team: Leo Whitfield', kind: 'Volunteer', toEmail: 'leo.whitfield@example.com', toJack: false, status: 'sent', error: '', date: ago(9), tries: 1 },
        { id: 'e7', title: 'New work sent in: Cosford static line', kind: 'Volunteer', toEmail: '', toJack: true, status: 'sent', error: '', date: ago(0, 5), tries: 1 },
        { id: 'e8', title: 'Your work is live: Duxford VE Day in 90 seconds', kind: 'Volunteer', toEmail: 'megan.lloyd@example.com', toJack: false, status: 'sent', error: '', date: ago(14), tries: 1 }
      ],
      site: {
        live: true, lastPublished: ago(3, 2), offline: null,
        banner: { on: false, text: 'The 2027 airshow calendar is here.', linkText: 'See every date', link: 'air-shows-guides', tone: 'navy', endsAt: '' },
        switches: { signups: true, forumPosting: true, volunteerSignup: true, traderPayments: false, chat: true },
        doors: [
          { id: 'd1', name: 'Find a show', items: 'Find a show, UK airshow calendar, Airshow map' },
          { id: 'd2', name: 'Plan your day', items: 'Your first airshow, Camping, Security, On a budget, Night before, Getting home' },
          { id: 'd3', name: 'Photography', items: 'Airshow Photography Hub, Kit calculator, Camera guides' },
          { id: 'd4', name: 'Aircraft and family', items: 'Aircraft A to Z, Spotter cards, Family quiz, A calm visit' },
          { id: 'd5', name: 'News and community', items: 'Airshow news, Forum, My Airshow Hub, Meet the team' }
        ],
        /* page names and states from links.js (live flags) and admin/unpublished.json (preview and idea pages) */
        pages: [
          ['Royal International Air Tattoo', 'Show guide', 'live'], ['The RAF Air Show', 'Show guide', 'live'], ['Duxford Air Shows', 'Show guide', 'live'], ['Shuttleworth Air Shows', 'Show guide', 'live'],
          ['Little Gransden Air and Car Show', 'Show guide', 'live'], ['Eastbourne Airshow', 'Show guide', 'live'], ['Clacton Air Show', 'Show guide', 'live'], ['Wales National Airshow', 'Show guide', 'live'],
          ['Midlands Air Festival', 'Show guide', 'live'], ['Blackpool Air Show', 'Show guide', 'live'], ['Southport Air Show', 'Show guide', 'live'], ['International Ayr Show', 'Show guide', 'live'],
          ['Headcorn Airshow', 'Show guide', 'live'], ['Hampshire Air Festival', 'Show guide', 'none'],
          ['Find a show', 'Planning guide', 'live'], ['Airshow Photography Hub', 'Planning guide', 'live'], ['Your first airshow', 'Planning guide', 'live'], ['Camping at airshows', 'Planning guide', 'live'],
          ['Airshow Security and Bag Searches', 'Planning guide', 'live'], ['Airshow Questions and Answers', 'Planning guide', 'live'], ['The Night Before An Airshow', 'Planning guide', 'live'],
          ['Getting Home From An Airshow', 'Planning guide', 'live'], ['Rainy Day Plan', 'Planning guide', 'live'], ['A Calm Airshow Visit', 'Planning guide', 'live'], ['Aircraft Spotter Cards', 'Planning guide', 'live'],
          ['Airshow Aircraft A To Z', 'Planning guide', 'live'], ['Airshows On A Budget', 'Planning guide', 'live'],
          ['New to Aviation Photography', 'Planning guide', 'preview'], ['Nikon D500 3D Camera Guide', 'Planning guide', 'preview'], ['Overseas Visitors Hub', 'Planning guide', 'preview'],
          ['Show Day Live', 'Tool', 'preview'], ['Contact The Guide', 'Site page', 'preview'], ['Airshow Traders, new layout', 'Site page', 'preview'],
          ['Partner And Member Hubs', 'Idea', 'none'], ['Community Forum Guide', 'Idea', 'none'], ['How Joining Works', 'Idea', 'none'], ['Airshow Passport', 'Idea', 'none'], ['Will It Fly Today', 'Idea', 'none'], ['Display Gap Finder', 'Idea', 'none']
        ].map(function (p, i) {
          /* addresses as they are in links.js. A page with no address there gets no link here. */
          var SLUG = { 'Royal International Air Tattoo': 'riat', 'The RAF Air Show': 'cosfordairshow', 'Duxford Air Shows': 'duxfordairshows', 'Shuttleworth Air Shows': 'shuttleworthairshows', 'Little Gransden Air and Car Show': 'little-gransden-air-and-car-show', 'Eastbourne Airshow': 'eastbourneairshow', 'Clacton Air Show': 'clactonairshow', 'Wales National Airshow': 'walesairshow', 'Midlands Air Festival': 'midlandsairfestival', 'Blackpool Air Show': 'blackpool-air-show', 'Southport Air Show': 'southport-air-show', 'International Ayr Show': 'international-ayr-show', 'Headcorn Airshow': 'headcorn-air-show', 'Find a show': 'air-shows-guides', 'Airshow Photography Hub': 'airshow-photography-hub', 'Your first airshow': 'planning-your-first-airshow', 'Camping at airshows': 'camping-at-airshows', 'Airshow Security and Bag Searches': 'airshow-security', 'Airshow Questions and Answers': 'airshow-questions', 'The Night Before An Airshow': 'night-before-an-airshow', 'Getting Home From An Airshow': 'getting-home-from-an-airshow', 'Rainy Day Plan': 'airshow-rainy-day-plan', 'A Calm Airshow Visit': 'calm-airshow-visit', 'Aircraft Spotter Cards': 'aircraft-spotter-cards', 'Airshow Aircraft A To Z': 'airshow-aircraft-a-to-z', 'Airshows On A Budget': 'airshows-on-a-budget' };
          var c = p[2] === 'live' ? (i % 7 === 3 ? ['Clear', 'Check', 'Clear'] : i % 5 === 4 ? ['Clear', 'Clear', 'Not checked'] : ['Clear', 'Clear', 'Clear']) : ['Not checked', 'Not checked', 'Not checked'];
          return { id: 'pg' + i, name: p[0], slug: SLUG[p[0]] || '', kind: p[1], state: p[2], desktop: c[0], mobile: c[1], tablet: c[2], lastChecked: p[2] === 'live' ? ago(4 + i) : null };
        })
      },
      plans: [
        { id: 'pl1', title: 'Add bus times to the seaside show pages', detail: 'Once each operator confirms the 2027 timetable.', due: 'SPRING', gate: 'Show guides', status: 'Scheduled' },
        { id: 'pl2', title: 'Finish the Overseas Visitors Hub', detail: 'Ferries and Eurostar sections still to check.', due: 'JAN', gate: 'Planning guides', status: 'Boarding' },
        { id: 'pl3', title: 'Put the Nikon D500 camera guide on the site', detail: '', due: 'JAN', gate: 'Photography', status: 'Scheduled' },
        { id: 'pl4', title: 'Open trader payments', detail: 'Waiting on the payment provider check.', due: 'FEB', gate: 'Traders', status: 'Delayed' },
        { id: 'pl5', title: 'Put the 2027 calendar live', detail: '', due: 'DEC', gate: 'Find a show', status: 'Departed', doneOn: ago(9).slice(0, 10) }
      ],
      ideas: [
        { id: 'id1', title: 'Airshow Passport', detail: 'A stamp for every show a member visits.', area: 'Airshow Hub', votes: 4, status: 'standby' },
        { id: 'id2', title: 'Will it fly today', detail: 'A plain weather check for the morning of a show.', area: 'Show Day', votes: 6, status: 'standby' },
        { id: 'id3', title: 'Display gap finder', detail: 'Shows the quiet gaps for food and toilets.', area: 'Show Day', votes: 2, status: 'standby' },
        { id: 'id4', title: 'Volunteer of the month', detail: 'A thank you on the Meet the team page.', area: 'Volunteers', votes: 3, status: 'standby' }
      ],
      log: [
        { id: 'l1', at: ago(0, 8), text: 'Replied to Isla Murray about a reported chat', area: 'Chat' },
        { id: 'l2', at: ago(1, 3), text: 'Pinned the thread: First airshow with two under fives, any tips?', area: 'Forum' },
        { id: 'l3', at: ago(2, 3), text: 'Advert accepted: Harbour View B&B', area: 'Traders and adverts' },
        { id: 'l4', at: ago(2, 5), text: 'Notice sent to 8 volunteers: Tell me your shows', area: 'Airshow Hub' },
        { id: 'l5', at: ago(3, 2), text: 'Site published', area: 'Website' },
        { id: 'l6', at: ago(3, 5), text: 'Blocked in the forum: Nadia Kowalski', area: 'Forum' },
        { id: 'l7', at: ago(6, 1), text: 'Asked Leo Whitfield for a change on Midlands Air Festival with two kids', area: 'Volunteers' },
        { id: 'l8', at: ago(9), text: 'Notice sent to 21 hub members: The 2027 calendar is live', area: 'Airshow Hub' },
        { id: 'l9', at: ago(9, 2), text: 'Finished: Put the 2027 calendar live', area: 'Plans' },
        { id: 'l10', at: ago(14), text: 'Put live: Duxford VE Day in 90 seconds from Megan Lloyd, on IWM Duxford Air Shows', area: 'Volunteers' }
      ],
      settings: {
        replies: [
          { id: 'sr1', name: 'Thanks, looking into it', text: 'Hi [first name], thanks for getting in touch. I am looking into this and will come back to you shortly. Jack' },
          { id: 'sr2', name: 'Welcome to the team', text: 'Hi [first name], welcome to the volunteer team. Your hub is open now, and the What I need list shows where help is wanted most. Jack' },
          { id: 'sr3', name: 'Awaiting official confirmation', text: 'Hi [first name], the organiser has not confirmed that yet. As soon as it is on the official site I will update the guide. Jack' },
          { id: 'sr4', name: 'Photo needed', text: 'Hi [first name], could you add one clear photo so I can put this live? Thanks, Jack' },
          { id: 'sr5', name: 'Forum rules reminder', text: 'Hi [first name], a quick reminder that buying and selling belongs in the kit group only. Thanks for keeping the forum friendly. Jack' }
        ],
        notify: { volunteerSignup: true, newWork: true, forumReport: true, chatMessage: true, contactMessage: true, traderApplication: true, emailFailed: true, weeklyDigest: false },
        quiet: { on: true, from: '21:00', to: '07:30' },
        admins: [{ id: 'jack', name: 'Jack', role: 'Owner', email: 'jack@example.com' }],
        theme: 'auto'
      },
      putOff: {}, drafts: {},
      seq: 500
    };
  }

  window.CR_SEED = build;
})();

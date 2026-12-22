/* What volunteers send in: the kinds, the upload terms, the reference numbers, the receipts and the email that comes to Jack.
   One copy, used by the control room and by My guide, so the two sides always say the same thing. */
(function () {
  'use strict';
  var U = window.UP = {}, YG = window.YG;
  U.MAIL = 'contactus@ukairshowguide.co.uk';
  U.POLICY = 'https://www.ukairshowguide.co.uk/policies';
  /* key, name, what it is, one of it, what the files are, needs a file or link */
  U.KINDS = [
    ['photo', 'Photos', 'Aircraft, the crowd, the day', 'photos'],
    ['video', 'Video', 'Displays and walk rounds', 'a video'],
    ['short', 'TikTok or short video', 'Upright, under three minutes', 'a short video'],
    ['review', 'Review', 'How my day went', 'a review'],
    ['tips', 'Show tips', 'Things I learnt by going', 'show tips'],
    ['arrivals', 'Arrivals report', 'What landed and when', 'an arrivals report'],
    ['social', 'Post idea', 'Something for social media', 'a post idea'],
    ['other', 'Something else', 'A map, a leaflet, a sound', 'something else']
  ];
  U.kind = function (k) { return U.KINDS.filter(function (x) { return x[0] === k; })[0] || U.KINDS[7]; };
  U.MARKS = [['parking', 'Getting in and out'], ['view', 'The view of the flying'], ['food', 'Food, drink and toilets'], ['value', 'Value for money']];
  U.PLACES = [['top', 'At the top'], ['one', 'After my first paragraph'], ['two', 'After my second paragraph'], ['end', 'At the end']];

  /* Built from section 10 of the copyright policy that is already on the site. If the wording changes, change v, and everyone is asked again. */
  U.TERMS = { v: '1', from: '22 December 2026', points: [
    ['My work stays mine', 'I keep the copyright in everything I send. Sending it does not give it away.'],
    ['It is shared on the website and on social media', 'Jack can show it on the UK Airshow Guide website and on the guide\'s own social media pages. That covers anything I have already sent in as well.'],
    ['My name goes with it', 'I choose how my name is shown, or I can ask for no name at all.'],
    ['Small edits only', 'Jack can crop, resize, shorten or tidy it to fit the page, without changing what it shows or what I meant.'],
    ['It is not sold or passed on', 'It is used by the guide only. If anyone else asks for it, Jack sends them to me.'],
    ['I can ask for it to come down', 'Jack takes it off the website within 14 days. Posts already shared on social media may stay up, but they are removed where possible.'],
    ['It is my own work', 'I took it, filmed it or wrote it myself, and that includes any music. If someone else did, I have their permission.'],
    ['People in it are happy to be in it', 'There are no close ups of children unless their parent or carer has said yes.'],
    ['Nothing that affects safety', 'Nothing from restricted areas, and nothing that shows security checks or how they work.'],
    ['It is voluntary', 'It is unpaid, I send things when I want to, and Jack may not use everything.'],
    ['If I am 16 or 17', 'A parent or carer says yes first, and only my first name is shown.'],
    ['My details', 'Jack keeps my contact details with what I sent, so he can credit it and find it. Hidden details in a photo, such as where it was taken, are left out of the copy that goes on the website.']
  ] };

  U.size = function (n) { return !n ? '' : n < 1024 * 1024 ? Math.max(1, Math.round(n / 1024)) + ' KB' : (n / 1048576).toFixed(n < 10485760 ? 1 : 0) + ' MB'; };
  U.len = function (s) { s = Math.round(s || 0); return s < 60 ? s + ' seconds' : Math.floor(s / 60) + ' min ' + (s % 60 ? (s % 60) + ' sec' : ''); };
  U.day = function (d) { return d ? new Date(d + 'T12:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).replace(',', '') : ''; };
  U.stamp = function (i) { var d = new Date(i); return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) + ' at ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); };
  U.code = function (hash) { return hash ? hash.slice(0, 16).replace(/(.{4})(?=.)/g, '$1 ') : ''; };
  U.person = function (db, w) { return db.people.filter(function (p) { return p.id === w.memberId; })[0] || { name: 'A volunteer', first: 'A volunteer', email: '' }; };
  U.showName = function (db, w) { var s = db.shows.filter(function (x) { return x.key === w.show; })[0]; return s ? s.name : w.showName || 'Another show'; };
  U.ref = function (db, at) { db.upNo = (db.upNo || 0) + 1; var d = new Date(at); return 'UKAG-' + String(d.getFullYear()).slice(2) + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('000' + db.upNo).slice(-4); };
  U.count = function (w) { return w.n || (w.files || []).length; };

  /* a member of 16 or 17 only ever gets their first name */
  U.name = function (db, w) { var p = U.person(db, w), g = (db.x.guide || {})[p.id] || {}; if (w.credit === 'none') return ''; if (YG.care(p) || w.credit === 'first') return p.first; return (g.pen || p.name) + (w.credit === 'handle' && g.insta ? ', @' + g.insta : ''); };
  U.credit = function (db, w) { var n = U.name(db, w); return !n ? 'No name shown' : (w.kind === 'photo' ? 'Photo by ' : w.kind === 'video' || w.kind === 'short' ? 'Filmed by ' : w.kind === 'review' ? 'Reviewed by ' : 'From ') + n; };
  U.agreed = function (g) { return !!(g && g.signed && (g.signedV || '1') === U.TERMS.v); };
  /* why a photo or film cannot go on the site yet */
  U.stop = function (db, w) { var p = U.person(db, w); if (['photo', 'video', 'short'].indexOf(w.kind) < 0 && !(w.files || []).length) return ''; if (YG.teen(p) && !(p.guard && p.guard.ok && p.guard.can.photos)) return p.first + ' is 16 or 17, and a parent or carer has not said yes to using their photos.'; return ''; };
  /* the same file sent before, by anyone */
  U.twin = function (db, hash, not) { var o = null; if (hash) db.team.work.forEach(function (w) { if (w.id !== not && w.status !== 'gone' && (w.files || []).some(function (f) { return f.hash === hash; })) o = w; }); return o; };

  U.words = function (w) {
    if (w.kind === 'arrivals') return (w.rows || []).map(function (r) { return [r.time, r.what, r.serial, r.did].filter(Boolean).join(', '); }).join('\n');
    if (w.kind === 'tips') return (w.text || '').split('\n').filter(Boolean).map(function (x, i) { return (i + 1) + '. ' + x; }).join('\n');
    return w.text || '';
  };
  /* the email that goes to contactus@ukairshowguide.co.uk each time something is sent */
  U.email = function (db, w) {
    var p = U.person(db, w), l = [], add = function (n, v) { if (v) l.push(n + ': ' + v); };
    add('Reference', w.ref); add('From', p.name + (p.email ? ' (' + p.email + ')' : '')); add('Airshow', U.showName(db, w)); add('Day', w.day ? U.day(w.day) + (w.dayTo ? ' to ' + U.day(w.dayTo) : '') : 'Not about one day'); add('Sending', U.kind(w.kind)[1]); l.push('');
    add('What', w.what); add('Where', w.where); add('When', w.when); add('Link', w.link); add('Caption', w.caption); add('Sound', w.sound);
    if (w.marks) add('Marks out of 5', U.MARKS.map(function (m) { return m[1] + ' ' + w.marks[m[0]]; }).join(', ')); if (w.again) add('Would go again', w.again);
    if (U.words(w)) l.push('', U.words(w)); if (w.note) l.push('', 'Also: ' + w.note);
    if ((w.files || []).length) { l.push('', 'Files:'); w.files.forEach(function (f, i) { l.push((i + 1) + '. ' + f.name + (f.size ? ', ' + U.size(f.size) : '') + (f.cap ? ', ' + f.cap : '')); }); }
    l.push('', 'Name to show: ' + (U.name(db, w) || 'none')); l.push(w.terms ? 'Upload terms agreed: version ' + w.terms.v + ', ' + U.stamp(w.terms.at) : 'Upload terms: not agreed yet');
    return { to: U.MAIL, subject: 'Upload ' + w.ref + ': ' + w.title, body: l.join('\n') };
  };
  U.mailto = function (m) { var b = m.body.length > 1500 ? m.body.slice(0, 1480) + '\n(shortened)' : m.body; return 'mailto:' + m.to + '?subject=' + encodeURIComponent(m.subject) + '&body=' + encodeURIComponent(b.replace(/\n/g, '\r\n')); };

  /* fill in the example data. Safe to run again. */
  var MORE = {
    w1: { n: 12, what: 'C 17, Chinook and Typhoon on the ground', where: 'Static display, public side', when: 'Mid morning, before the flying', files: [{ name: 'c17-01.jpg', size: 6920000, w: 6000, h: 4000, thumb: 'img/c17-cloud.webp', cap: 'C 17 under a big cloud' }, { name: 'chinook-04.jpg', size: 7410000, w: 6000, h: 4000, thumb: 'img/chinook.webp', cap: 'Chinook' }, { name: 'typhoon-09.jpg', size: 5830000, w: 6000, h: 4000, thumb: 'img/typhoon-gear.webp', cap: 'Typhoon with its wheels down' }] },
    w2: { text: 'We took the train and a bag of sandwiches, and spent far less than we expected.\nThe best tip I have is to get to the beach early and pick a spot near the steps, because it saves a long walk back up with tired legs.\nWe would do it again.', marks: { parking: 4, view: 5, food: 3, value: 5 }, again: 'Yes' },
    w3: { n: 8, what: 'Spitfires flying in pairs', files: [{ name: 'spitfire-pair-02.jpg', size: 5120000, w: 5400, h: 3600, thumb: 'img/spitfire.webp', cap: 'Spitfire' }] },
    w4: { text: 'Stand near the top of the slope if you have small children, they can see over everyone.\nBring something to sit on.\nKeep an eye on the tide if you go down on to the sand.' },
    w6: { credit: 'first', what: 'Clips from the day, cut to 90 seconds' },
    w7: { text: 'We took two children and stayed all day.\nThe little one loved the balloons more than the jets, so I would not worry if yours are not aircraft mad.\nTake ear defenders, a blanket and more snacks than you think.', marks: { parking: 3, view: 5, food: 4, value: 4 }, again: 'Yes', files: [{ name: 'hawks.jpg', size: 4300000, w: 4800, h: 3200, thumb: 'img/hawks-smoke.webp', cap: 'Green and white Hawks with coloured smoke', place: 'one' }] }
  };
  var ABOUT = { m10: ['I shoot most of the southern shows. Static lines in the morning, displays after lunch.', 'example.shots'], m27: ['Warbird photos are my thing. I am at Duxford most months.', 'example.warbirds'], m28: ['Family days out, two children in tow.', ''], m04: ['Thirty years of shows, and still learning where to stand.', ''] };
  U.fill = function (db) {
    db.x.guide = db.x.guide || { m13: { steps: {}, signed: '', tell: { dates: true, replies: true, news: false } } };
    db.people.forEach(function (p) { if (!p.vol || p.vol.status === 'waiting') return; var g = db.x.guide[p.id] = db.x.guide[p.id] || { steps: {}, signed: '', tell: { dates: true, replies: true, news: false } }; if (g.about != null) return; g.about = (ABOUT[p.id] || [''])[0]; g.insta = (ABOUT[p.id] || ['', ''])[1]; g.open = !!ABOUT[p.id] && !YG.care(p); g.credit = 'name'; if (p.id !== 'm27' && !g.signed) { g.signed = p.vol.since; g.signedV = '1'; } });
    db.team.work.slice().sort(function (a, b) { return new Date(a.at) - new Date(b.at); }).forEach(function (w) { if (w.ref) return; var m = MORE[w.id] || {}, g = db.x.guide[w.memberId]; Object.keys(m).forEach(function (k) { if (w[k] == null) w[k] = m[k]; }); w.ref = U.ref(db, w.at); w.files = w.files || []; w.day = w.day || ''; w.credit = w.credit || 'name'; w.thanks = w.thanks || 0; if (w.terms === undefined) w.terms = U.agreed(g) ? { v: '1', at: g.signed } : null; });
    return db;
  };
  var old = YG.fill; YG.fill = function (db) { old(db); return U.fill(db); };
})();

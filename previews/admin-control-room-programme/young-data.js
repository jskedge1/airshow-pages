/* Looking after members who are 16 or 17. One set of rules, used by the control room and by My guide, so the two sides always agree.
   A person's age is kept as 'adult', 'teen' (16 or 17) or nothing, which means they have not said. No date of birth is kept, only the month a teen turns 18.
   Someone who has not said is treated with the same care as a teen until they do. */
(function () {
  'use strict';
  var DAY = 864e5, Y = window.YG = {};
  function ago(d) { return new Date(Date.now() - d * DAY).toISOString(); }
  function month(n) { var x = new Date(); x.setDate(1); x.setMonth(x.getMonth() + n); return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2); }
  Y.month = month;
  Y.fill = function (db) {
    db.x = db.x || {};
    if (!db.x.young) {
      db.x.young = { second: 'm10', rules: { two: true, parent: true, quiet: true, hidden: true, dms: true }, before: {},
        concerns: [{ id: 'yc1', who: 'm35', at: new Date(Date.now() - 5 * 36e5).toISOString(), text: 'Another member asked in the forum which school they go to. I have hidden the post.', urgent: false, open: true, notes: [] }] };
      if (!db.people.some(function (p) { return p.id === 'm42'; })) db.people.push({ id: 'm42', name: 'Ffion Parry', first: 'Ffion', email: 'ffion.parry@example.com', joined: ago(1.2), lastSeen: ago(.2), status: 'active', reason: '', uses: ['volunteer', 'hub'], town: 'Shifnal', notes: [], trips: ['cosford'], forum: null,
        vol: { status: 'waiting', roles: ['Photographer'], shows: ['cosford'], applied: 'I am doing A level photography and live close to Cosford. My dad comes to every show with me.', since: ago(1.1) } });
      var T = { m20: [5, { name: 'Karen Lloyd', email: 'karen.lloyd@example.com', asked: ago(39), ok: ago(38), can: { chat: true, vol: true, photos: true }, spoke: ago(37) }], m35: [14, null], m38: [8, { name: 'Maeve Boyle', email: 'maeve.boyle@example.com', asked: ago(2) }], m42: [10, null] };
      db.people.forEach(function (p) {
        if (T[p.id]) { p.age = 'teen'; p.adultFrom = month(T[p.id][0]); p.guard = T[p.id][1]; }
        else if (p.age == null) p.age = ['m05', 'm17', 'm41'].indexOf(p.id) > -1 ? '' : 'adult';
      });
    }
    var nowM = month(0); db.people.forEach(function (p) { if (p.age === 'teen' && p.adultFrom && p.adultFrom <= nowM) p.age = 'adult'; }); /* they turn 18 and the extra care comes off by itself */
    return db;
  };
  Y.teen = function (p) { return !!p && p.age === 'teen'; };
  Y.care = function (p) { return !!p && p.age !== 'adult'; };
  Y.ageText = function (p) { return p.age === 'adult' ? '18 or over' : p.age === 'teen' ? '16 or 17' : 'Has not said'; };
  Y.adultText = function (p) { return p.adultFrom ? new Date(p.adultFrom + '-15T12:00').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : ''; };
  Y.second = function (db) { var id = db.x.young.second, a = db.settings.admins.filter(function (x) { return x.id === id && id !== 'jack'; })[0], p = a && db.people.filter(function (x) { return x.id === id; })[0]; return p && p.age === 'adult' && p.status === 'active' ? p : null; };
  Y.said = function (p) { var g = p.guard; return !g ? '' : g.ok ? 'yes' : g.no ? 'no' : 'asked'; };
  /* why a private chat cannot happen yet. Empty means it can */
  Y.why = function (db, p) {
    if (!Y.care(p)) return ''; if (!Y.teen(p)) return 'has not said how old they are';
    var r = db.x.young.rules, s = Y.said(p);
    if (r.two && !Y.second(db)) return 'no second adult is picked to read the chat';
    if (r.parent && !(s === 'yes' && p.guard.can.chat)) return s === 'yes' ? 'a parent said no to private chat' : s === 'no' ? 'a parent said no' : s === 'asked' ? 'waiting for a parent to say yes' : 'a parent has not been asked yet';
    return '';
  };
  Y.volWhy = function (db, p) {
    if (!Y.care(p)) return ''; if (!Y.teen(p)) return p.first + ' has not said how old they are. Ask them first.';
    if (!db.x.young.rules.parent) return ''; var s = Y.said(p);
    if (!(s === 'yes' && p.guard.can.vol)) return p.first + ' is 16 or 17, so a parent has to say yes to volunteering first.';
    return p.guard.spoke ? '' : 'Speak to ' + p.guard.name + ' first. A yes by email can be faked, so I ring once before a 16 or 17 year old joins the team.';
  };
  /* the plain things that should never be in a private chat with a teen. It catches the obvious ones, not everything */
  var STOP = [[/(?:\+?\d[\s().-]{0,2}){10,}/, 'a phone number'], [/[\w.+-]+@[\w-]+\.[a-z]{2,}/i, 'an email address'], [/\b[a-z]{1,2}\d[a-z\d]?\s*\d(?!nd|rd|st|th)[a-z]{2}\b/i, 'a postcode'], [/\b(snapchat|whatsapp|whats app|instagram|insta|telegram|discord|tiktok|facetime)\b/i, 'another chat app'],
    [/\b(what|which) school\b|\bwhere (do|does) (you|they) (live|go to school)\b|\byour (home )?address\b/i, 'a question about home or school'], [/\bkeep (this|it) (a secret|between us|secret)\b|\b(our|little) secret\b|\bdon.?t tell (your|my) (mum|dad|parents?|carer)\b/i, 'something about keeping a secret'],
    [/\bmeet (me|you|up|in person)\b|\b(pick|drop) you (up|off)\b|\bgive you a lift\b|\bcome (alone|on your own)\b/i, 'meeting up or a lift'], [/\b(photo|picture|pic|selfie)s? of (you|yourself|me|myself)\b|\bselfie\b/i, 'a photo of someone']];
  Y.risky = function (text) { for (var i = 0; i < STOP.length; i++) if (STOP[i][0].test(text || '')) return STOP[i][1]; return ''; };
  /* nine in the evening until eight in the morning */
  Y.night = function (db, at) { var n = (at || new Date()).getHours(); return !!db.x.young.rules.quiet && (n >= 21 || n < 8); };
  Y.morning = function (at) { var d = new Date(at || Date.now()); if (d.getHours() >= 8) d.setDate(d.getDate() + 1); d.setHours(8, 0, 0, 0); return d.toISOString(); };
  Y.held = function (m) { return !!(m && m.hold && new Date(m.hold) > new Date()); };
  var seed = window.CR_SEED; window.CR_SEED = function () { return Y.fill(seed()); };
})();

/* Example data for the larger tools: reports, money, calendar, team jobs, automations, health, access.
   Every number, person and event here is made up so the tools can be tried. */
(function () {
  var H = 36e5, DAY = 864e5, seed = window.CR_SEED;
  function ago(d, h) { return new Date(Date.now() - (d || 0) * DAY - (h || 0) * H).toISOString(); }
  function at(d, time) { var x = new Date(Date.now() + d * DAY), t = time.split(':'); x.setHours(+t[0], +t[1], 0, 0); return x.toISOString(); }
  function day(d) { var x = new Date(Date.now() + d * DAY); return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
  window.CR_EXTRA = function () {
    return {
      layout: { order: ['problem', 'people', 'check', 'season'], off: [], brief: true },
      targets: { problem: 4, chat: 24, people: 48, check: 72 },
      given: {},
      alerts: [{ id: 'al1', at: ago(0, 1), title: 'Aisha Rahman is waiting to join the team', text: 'Signed up yesterday.', go: 'volunteers', rule: true }, { id: 'al2', at: ago(1, 1), title: 'An email did not send: Advert accepted: Harbour View B&B', text: 'The email service did not answer in time.', go: 'emails', rule: true }], alertRead: {}, alertPref: { late: true, jobs: true, health: true, access: true, rules: true },
      goals: [
        { id: 'go1', what: 'visits', name: 'Visits in the last 28 days', target: 12000, by: day(30) },
        { id: 'go2', what: 'members', name: 'Members signed up', target: 60, by: '2027-05-01' },
        { id: 'go3', what: 'volunteers', name: 'Active volunteers', target: 14, by: '2027-05-01' },
        { id: 'go4', what: 'income', name: 'Advert and trader income, in pounds', target: 1500, by: '2027-06-30' },
        { id: 'go5', what: 'ready', name: 'Shows with a volunteer', target: 12, by: '2027-04-30' }
      ],
      reports: [
        { id: 'rp1', name: 'Monday summary', parts: ['headline', 'visits', 'members', 'waiting'], every: 'week', to: 'jack', on: true, last: ago(1, 6) },
        { id: 'rp2', name: 'Season check for the team', parts: ['season', 'jobs'], every: 'month', to: 'team', on: false, last: '' }
      ],
      jobs: [
        { id: 'jb1', title: 'Phone the Duxford press office about 2027 gate times', detail: 'The gates and prices are still awaiting official confirmation.', who: 'jack', due: day(2), status: 'todo', prio: 'high', area: 'Shows and facts', from: '', at: ago(3), checks: [{ t: 'Find the press number on the official site', done: true }, { t: 'Phone them', done: false }, { t: 'Add the source link', done: false }], notes: [] },
        { id: 'jb2', title: 'Tidy the first timers group', detail: 'Pin the best answers and close the old threads.', who: 'm10', due: day(-1), status: 'doing', prio: '', area: 'Forum', from: '', at: ago(6), checks: [], notes: [{ by: 'm10', at: ago(1, 3), text: 'Three threads pinned so far.' }] },
        { id: 'jb3', title: 'Write up the Swansea Bay viewing spots', detail: 'Gareth sent five spots. They need turning into a section.', who: 'm04', due: day(6), status: 'check', prio: '', area: 'Volunteers', from: '', at: ago(5), checks: [{ t: 'Draft written', done: true }, { t: 'Map checked', done: true }], notes: [{ by: 'm04', at: ago(0, 7), text: 'Draft is ready for you to read.' }] },
        { id: 'jb4', title: 'Check every seaside page on a phone', detail: '', who: 'm28', due: day(12), status: 'todo', prio: '', area: 'Website', from: '', at: ago(2), checks: [{ t: 'Eastbourne', done: false }, { t: 'Clacton', done: false }, { t: 'Southport', done: false }, { t: 'Blackpool', done: false }], notes: [] },
        { id: 'jb5', title: 'Send the January notice to volunteers', detail: '', who: 'jack', due: day(9), status: 'todo', prio: '', area: 'Volunteers', from: '', at: ago(1), checks: [], notes: [] },
        { id: 'jb7', title: 'Ask The Propeller Inn about another year', detail: 'Made by an automation.', who: 'jack', due: day(1), status: 'todo', prio: '', area: 'Traders and adverts', from: '', at: ago(4), checks: [], notes: [] },
        { id: 'jb6', title: 'Reply to the Shuttleworth taxi firm', detail: '', who: 'jack', due: day(-4), status: 'done', prio: '', area: 'Traders and adverts', from: '', at: ago(9), doneAt: ago(4), checks: [], notes: [] }
      ],
      approvals: [
        { id: 'ap1', by: 'm10', at: ago(0, 6), title: 'Block Danny Wilkes from the forum for a week', why: 'Three reports this month and a warning already given.', does: 'forumBlock', payload: { memberId: 'm08', blocked: true, reason: 'For a week' }, status: 'waiting' },
        { id: 'ap2', by: 'm04', at: ago(1, 4), title: 'Put a banner up for the volunteer deadline', why: 'The end of January is close and four shows have nobody.', does: 'saveBanner', payload: { on: true, text: 'Could you cover a show in 2027? Volunteer sign up closes on 31 January.', linkText: 'Join the team', link: '', tone: 'teal', endsAt: '' }, status: 'waiting' }
      ],
      calendar: [
        { id: 'ca1', kind: 'banner', title: 'Volunteer deadline banner', at: at(5, '08:00'), text: 'Two weeks left to join the volunteer team for 2027.', status: 'waiting' },
        { id: 'ca2', kind: 'notice', title: 'January notice to volunteers', at: at(9, '18:30'), audience: 'volunteers', text: 'Please pick the shows you can cover before the end of the month.', status: 'waiting' },
        { id: 'ca3', kind: 'page', title: 'Put the Nikon D500 camera guide live', at: at(14, '09:00'), page: 'Nikon D500 3D Camera Guide', status: 'waiting' },
        { id: 'ca4', kind: 'reminder', title: 'Check for new line up news', at: at(3, '10:15'), text: 'Look at each official site for announcements.', status: 'waiting' },
        { id: 'ca5', kind: 'reminder', title: 'Renew the domain name', at: at(40, '10:00'), text: 'It renews once a year.', status: 'waiting' },
        { id: 'ca6', kind: 'notice', title: 'The 2027 calendar is live', at: ago(9), audience: 'hub', text: 'Every date I have is on the calendar now.', status: 'done' }
      ],
      rules: [
        { id: 'ru1', when: 'held', n: 12, then: 'alert', who: '', on: true, runs: 14, last: ago(1, 2), seen: [] },
        { id: 'ru2', when: 'signup', n: 24, then: 'alert', who: '', on: true, runs: 6, last: ago(0, 1), seen: ['vom23'] },
        { id: 'ru3', when: 'advert', n: 14, then: 'job', who: 'jack', on: true, runs: 2, last: ago(4), seen: ['adad6'] },
        { id: 'ru4', when: 'email', n: 1, then: 'alert', who: '', on: true, runs: 9, last: ago(1, 1), seen: ['eme1'] },
        { id: 'ru5', when: 'page', n: 20, then: 'job', who: 'm28', on: false, runs: 0, last: '', seen: [] },
        { id: 'ru6', when: 'quiet', n: 30, then: 'alert', who: '', on: false, runs: 0, last: '', seen: [] }
      ],
      ruleLog: [
        { id: 'rl1', at: ago(0, 1), text: 'Told me: Aisha Rahman is waiting to join the team' },
        { id: 'rl2', at: ago(1, 1), text: 'Told me: an email to Harbour View B&B did not send' },
        { id: 'rl3', at: ago(4), text: 'Made a job for me: ask The Propeller Inn about renewing' }
      ],
      incidents: [
        { id: 'in1', title: 'Some emails are not sending', part: 'email', level: 'part', at: ago(1, 2), open: true, notes: [{ at: ago(1, 2), text: 'The email service stopped answering. Two emails are waiting.' }, { at: ago(0, 5), text: 'It is answering again, but slowly.' }] },
        { id: 'in2', title: 'The airshow map did not load', part: 'map', level: 'down', at: ago(23, 4), open: false, closedAt: ago(23, 3), notes: [{ at: ago(23, 4), text: 'The map tiles stopped loading on every show page.' }, { at: ago(23, 3), text: 'The tile service came back by itself after 50 minutes.' }] },
        { id: 'in3', title: 'Sign in was slow for an hour', part: 'signin', level: 'part', at: ago(61, 2), open: false, closedAt: ago(61, 1), notes: [{ at: ago(61, 2), text: 'Members waited around ten seconds to sign in.' }] }
      ],
      faults: [
        { id: 'fa1', page: 'Clacton Air Show', what: 'The map is slow to appear on a phone', why: 'A visitor told me about this through the contact form.', level: 'high', fixed: false },
        { id: 'fa2', page: 'Getting Home From An Airshow', what: 'One link goes to a page that has moved', why: 'The train operator changed its address.', level: 'high', fixed: false },
        { id: 'fa3', page: 'Airshow Photography Hub', what: 'Two photos are larger than they need to be', why: 'Smaller files would make the page open about a second sooner.', level: '', fixed: false },
        { id: 'fa4', page: 'Wales National Airshow', what: 'One photo has no description', why: 'People using a screen reader cannot tell what it shows.', level: '', fixed: false }
      ],
      lastCheck: ago(2, 3),
      costs: [
        { id: 'co1', name: 'Website plan', amount: 22, every: 'month' }, { id: 'co2', name: 'Domain name', amount: 14, every: 'year' }, { id: 'co3', name: 'Printed postcards for shows', amount: 60, every: 'once' }
      ],
      chance: { new: 30, accepted: 60, agreed: 85, renew: 70 },
      whatIf: { n: 4, price: 120 },
      chased: {},
      perms: {
        Editor: { today: 2, chat: 1, people: 1, matching: 1, volunteers: 2, forum: 1, hub: 2, 'show-day': 2, shows: 2, traders: 1, website: 2, emails: 1, plans: 2, calendar: 2, jobs: 2, reports: 1, money: 0, automations: 1, health: 1, log: 1, access: 0, 'site-settings': 0 },
        Moderator: { today: 2, chat: 2, people: 1, matching: 0, volunteers: 0, forum: 2, hub: 2, 'show-day': 0, shows: 1, traders: 0, website: 0, emails: 0, plans: 1, calendar: 1, jobs: 2, reports: 1, money: 0, automations: 0, health: 1, log: 1, access: 0, 'site-settings': 0 },
        'Volunteer lead': { today: 2, chat: 2, people: 1, matching: 2, volunteers: 2, forum: 1, hub: 1, 'show-day': 2, shows: 1, traders: 0, website: 0, emails: 0, plans: 1, calendar: 1, jobs: 2, reports: 1, money: 0, automations: 0, health: 0, log: 1, access: 0, 'site-settings': 0 },
        'View only': { today: 1, chat: 0, people: 0, matching: 0, volunteers: 1, forum: 1, hub: 1, 'show-day': 1, shows: 1, traders: 1, website: 1, emails: 0, plans: 1, calendar: 1, jobs: 1, reports: 1, money: 0, automations: 0, health: 1, log: 0, access: 0, 'site-settings': 0 }
      },
      twoStep: { jack: true, m10: true, m04: false, m28: false }, needTwo: false,
      signins: [
        { id: 'si1', who: 'jack', at: ago(0, 1), device: 'Chrome on Windows', place: 'My usual place', ok: true, here: true },
        { id: 'si2', who: 'm10', at: ago(0, 7), device: 'Safari on iPhone', place: 'Swindon', ok: true },
        { id: 'si3', who: 'jack', at: ago(0, 11), device: 'Chrome on Android', place: 'My usual place', ok: true },
        { id: 'si4', who: 'm04', at: ago(1, 5), device: 'Edge on Windows', place: 'Swansea', ok: true },
        { id: 'si5', who: 'm28', at: ago(2, 2), device: 'Firefox on Linux', place: 'A place Leo has not signed in from before', ok: false, odd: true },
        { id: 'si6', who: 'm28', at: ago(3, 4), device: 'Safari on iPad', place: 'Redditch', ok: true }
      ],
      dataReqs: [
        { id: 'dr1', who: 'm12', kind: 'copy', at: ago(12), status: 'open' },
        { id: 'dr2', who: 'm17', kind: 'delete', at: ago(24), status: 'open' },
        { id: 'dr3', who: 'm14', kind: 'copy', at: ago(70), status: 'done', doneAt: ago(66) }
      ],
      keep: { chat: 24, contact: 12, log: 36, quiet: 24 }
    };
  };
  window.CR_SEED = function () {
    var db = seed(); db.v = 5; db.x = window.CR_EXTRA();
    [['m10', 'Moderator'], ['m04', 'Volunteer lead'], ['m28', 'Editor']].forEach(function (a) { var p = db.people.filter(function (x) { return x.id === a[0]; })[0]; db.settings.admins.push({ id: p.id, name: p.name, role: a[1], email: p.email }); });
    return db;
  };
})();

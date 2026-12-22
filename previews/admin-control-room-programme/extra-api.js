/* Actions for the larger tools. Same rules as api.js: each returns what changed, a line for the log, and the steps that undo it.
   None of these exist on the live site yet. BUILD-NOTES says what each one needs. */
(function () {
  'use strict';
  var CR = window.CR, D = CR._D, h = CR._h, fail = h.fail, find = h.find, nid = h.nid, now = h.now, patch = h.patch, add = h.add, drop = h.drop, set = h.set, text = h.text;
  function day(v, need) { if (!v && !need) return ''; if (!/^\d{4}-\d\d-\d\d$/.test(v || '')) fail(need || 'Pick a date.'); return v; }
  function mate(id) { if (!CR.db.settings.admins.some(function (a) { return a.id === id; })) fail('Pick someone on the team.'); return id; }
  function whole(v, min, max, need) { var n = Number(v); if (!isFinite(n) || n < min || n > max) fail(need); return n; }
  /* save an item: change it if it has an id, add it if not */
  function keep(path, id, fields, prefix, extra) { return id ? patch(path, id, fields) : add(path, Object.assign({ id: nid(prefix) }, fields, extra || {})); }

  /* which page each action belongs to, so a helper can only do what their role allows */
  var OWN = {
    chat: 'message roomMessage messageMany createRoom roomUpdate retryMessage openChatReport chatNote chatState replied clearChat', people: 'memberStatus memberNote saveGroup deleteGroup',
    volunteers: 'vol decide addReq doneReq upReq note workLook workThank termsAsk', forum: 'hideItem restoreItem clearReports forumAction forumBlock threadState forumSettings', hub: 'upload groupNotice hideCrowd',
    'show-day': 'saveOrder publishOrder revertOrder', shows: 'saveFact factChecked saveStatus addShow saveEvent removeEvent saveLineup lineupStatus removeLineup saveNews removeNews',
    traders: 'approveTrader sendBackTrader traderStatus traderChecked acceptAdvert declineAdvert approveArtwork askForChanges sendPaymentLink renewAdvert newPaymentLink markPaidByHand',
    website: 'check publish unpublish saveBanner setSwitch saveMenu', emails: 'resendEmail', plans: 'planStatus addPlan addIdea editPlan removePlan vote schedule', today: 'putOff saveLayout giveItem laterMany',
    'site-settings': 'saveReply removeReply saveNotify saveQuiet saveTargets teamNote', access: 'addAdmin removeAdmin setRole setPerm signOut twoStep needTwo dataDone saveKeep decideApproval ygAsk ygSpoke ygAge ygAskAge ygSecond ygRule ygTick ygConcern ygConcernNote ygConcernClose', jobs: 'saveJob jobStatus jobTick jobNote removeJob',
    calendar: 'saveEntry moveEntry removeEntry runEntry', automations: 'saveRule ruleOn removeRule runRule', health: 'saveIncident incidentNote closeIncident fixFault checkSite', reports: 'saveGoal removeGoal saveReport removeReport reportOn', money: 'addCost removeCost chase saveChance saveWhatIf'
  }, AREA = {};
  Object.keys(OWN).forEach(function (k) { OWN[k].split(' ').forEach(function (a) { AREA[a] = k; }); });
  CR.guard = function (action) {
    if (!CR.viewRole || action.charAt(0) === '_') return '';
    var k = AREA[action]; return !k || CR.can(k) === 2 ? '' : 'A ' + CR.viewRole.toLowerCase() + ' cannot do that. Nothing was changed.';
  };

  Object.assign(D, {
    /* ---------- team jobs ---------- */
    saveJob: function (p) {
      var f = { title: text(p.title, 120, 'Give the job a name.'), detail: text(p.detail, 500), who: mate(p.who || 'jack'), due: day(p.due), prio: p.prio === 'high' ? 'high' : '', area: text(p.area, 40) || 'Anything' };
      var old = p.id ? find('x.jobs', p.id, 'That job') : null, was = old ? old.checks : [];
      f.checks = String(p.checks || '').split('\n').map(function (l) { return l.trim().slice(0, 120); }).filter(Boolean).map(function (l) { var o = was.filter(function (c) { return c.t === l; })[0]; return { t: l, done: !!(o && o.done) }; });
      var undo = [keep('x.jobs', p.id, f, 'jb', { status: 'todo', from: p.from || '', at: now(), notes: [] })]; if (p.from) undo.push(set('x.given.' + p.from, CR.db.x.jobs[CR.db.x.jobs.length - 1].id));
      return { data: { msg: p.id ? 'Job saved' : 'Job given to ' + CR.mate(f.who).replace(/^Me$/, 'me') }, undo: undo, log: [(p.id ? 'Changed the job: ' : 'New job for ' + CR.mate(f.who).replace(/^Me$/, 'me') + ': ') + f.title, 'Team jobs'] };
    },
    jobStatus: function (p) {
      var j = find('x.jobs', p.id, 'That job'), st = ['todo', 'doing', 'check', 'done'].indexOf(p.status) > -1 ? p.status : fail('Pick where the job is.'), open = j.checks.filter(function (c) { return !c.done; }).length;
      if (st === 'done' && open && !p.sure) fail('There ' + (open === 1 ? 'is 1 step' : 'are ' + open + ' steps') + ' still to tick on this job. Tick them first, or take them off.');
      var u = [patch('x.jobs', j.id, { status: st, doneAt: st === 'done' ? now() : '' })]; if (st === 'done' && j.from) u.push(set('x.given.' + j.from, undefined));
      return { data: { msg: { todo: 'Moved back to do', doing: 'Being worked on', check: 'Waiting for a second look', done: 'Finished' }[st] }, undo: u, log: [{ todo: 'Moved back to do: ', doing: 'Started: ', check: 'Ready to check: ', done: 'Finished the job: ' }[st] + j.title, 'Team jobs'] };
    },
    jobTick: function (p) { var j = find('x.jobs', p.id, 'That job'), c = h.clone(j.checks); if (!c[p.i]) fail('That step has gone.'); c[p.i].done = !c[p.i].done; patch('x.jobs', j.id, { checks: c }); return { data: {} }; },
    jobNote: function (p) { var j = find('x.jobs', p.id, 'That job'), t = text(p.text, 500, 'Write the note first.'); return { data: { msg: 'Note added' }, undo: [patch('x.jobs', j.id, { notes: j.notes.concat([{ by: 'jack', at: now(), text: t }]) })], log: ['Wrote a note on the job: ' + j.title, 'Team jobs'] }; },
    removeJob: function (p) { var j = find('x.jobs', p.id, 'That job'), u = [drop('x.jobs', j.id)]; if (j.from) u.push(set('x.given.' + j.from, undefined)); return { data: { msg: 'Job removed' }, undo: u, log: ['Removed the job: ' + j.title, 'Team jobs'] }; },
    giveItem: function (p) { p.checks = ''; return D.saveJob(p); },
    laterMany: function (p) { var po = Object.assign({}, CR.db.putOff || {}); p.items.forEach(function (i) { po[i.id] = { until: p.until, title: i.title }; }); return { data: { msg: CR.plural(p.items.length, 'thing') + ' put off until ' + CR.day(p.until) + ' at ' + CR.clock(p.until) }, undo: [set('putOff', po)], log: ['Put off ' + CR.plural(p.items.length, 'thing') + ' until ' + CR.day(p.until), 'Today'] }; },
    decideApproval: function (p) {
      var a = find('x.approvals', p.id, 'That request'); if (a.status !== 'waiting') fail('That has been decided already.');
      if (p.ok) { var r = D[a.does](a.payload), u = (r.undo || []).slice(); u.push(patch('x.approvals', a.id, { status: 'yes', at2: now() })); return { data: { msg: 'Agreed, and done' }, undo: u, log: ['Agreed to ' + CR.mate(a.by) + '\'s request: ' + a.title, 'Team jobs'] }; }
      var note = text(p.note, 300, 'Tell them why, in a few words.'); return { data: { msg: 'Turned down. ' + CR.mate(a.by).split(' ')[0] + ' sees my note' }, undo: [patch('x.approvals', a.id, { status: 'no', note: note, at2: now() })], log: ['Turned down ' + CR.mate(a.by) + '\'s request: ' + a.title, 'Team jobs'] };
    },

    /* ---------- the calendar ---------- */
    saveEntry: function (p) {
      var kind = ['banner', 'notice', 'page', 'reminder'].indexOf(p.kind) > -1 ? p.kind : fail('Pick what should happen.');
      if (!p.at) fail('Pick a date and time.'); var when = new Date(p.at); if (isNaN(when)) fail('Pick a date and time.'); if (when.getTime() < Date.now() - 6e4) fail('That time has already gone. Pick a later one.');
      var f = { kind: kind, title: text(p.title, 90, 'Give it a name.'), at: when.toISOString(), text: text(p.text, 300), audience: '', page: '', status: 'waiting' };
      if ((kind === 'banner' || kind === 'notice') && !f.text) fail('Write the words that will show.');
      if (kind === 'notice') { if (!CR.AUD[p.audience]) fail('Pick who the notice is for.'); f.audience = p.audience; }
      if (kind === 'page') { if (!CR.db.site.pages.some(function (g) { return g.name === p.page; })) fail('Pick a page.'); f.page = p.page; }
      return { data: { msg: 'In the calendar for ' + CR.day(f.at) + ' at ' + CR.clock(f.at) }, undo: [keep('x.calendar', p.id, f, 'ca')], log: [(p.id ? 'Changed in the calendar: ' : 'Added to the calendar: ') + f.title + ', ' + CR.day(f.at) + ' ' + CR.clock(f.at), 'Calendar'] };
    },
    moveEntry: function (p) {
      var e = find('x.calendar', p.id, 'That entry'), o = new Date(e.at), d = String(p.day).split('-'); if (e.status !== 'waiting') fail('That has already happened, so it cannot be moved.');
      var n = new Date(+d[0], +d[1] - 1, +d[2], o.getHours(), o.getMinutes()); if (n.getTime() < Date.now()) fail('That day has already gone.');
      return { data: { msg: 'Moved to ' + CR.day(n) + ' at ' + CR.clock(n) }, undo: [patch('x.calendar', e.id, { at: n.toISOString() })], log: ['Moved in the calendar: ' + e.title + ', now ' + CR.day(n), 'Calendar'] };
    },
    removeEntry: function (p) { var e = find('x.calendar', p.id, 'That entry'); return { data: { msg: 'Taken out of the calendar' }, undo: [drop('x.calendar', e.id)], log: ['Took out of the calendar: ' + e.title, 'Calendar'] }; },
    runEntry: function (p) { /* what the calendar does when the time comes, or when I press Do it now */
      var e = find('x.calendar', p.id, 'That entry'), u = [], r; if (e.status !== 'waiting') fail('That has already happened.');
      if (e.kind === 'banner') r = D.saveBanner({ on: true, text: e.text, tone: 'navy' });
      if (e.kind === 'notice') r = D.groupNotice({ audience: e.audience, heading: e.title, body: e.text });
      if (e.kind === 'page') { var g = CR.db.site.pages.filter(function (x) { return x.name === e.page; })[0] || fail('That page has gone.'); u.push(patch('site.pages', g.id, { state: 'live' })); }
      if (e.kind === 'reminder') u.push(add('x.alerts', { id: nid('al'), at: now(), title: e.title, text: e.text || 'A reminder from the calendar.', go: 'calendar' }, true));
      if (r && r.undo) u = u.concat(r.undo); u.push(patch('x.calendar', e.id, { status: 'done', at: now() }));
      return { data: { msg: { banner: 'The banner is showing', notice: 'The notice has gone', page: e.page + ' is live', reminder: 'Reminder moved to my alerts' }[e.kind] }, undo: e.kind === 'notice' ? null : u, log: ['From the calendar: ' + e.title, 'Calendar'] };
    },

    /* ---------- automations ---------- */
    saveRule: function (p) {
      if (!CR.RULES[p.when]) fail('Pick what to watch for.'); var n = whole(p.n, 1, 365, 'Give a number from 1 to 365.'), then = p.then === 'job' ? 'job' : 'alert';
      var f = { when: p.when, n: n, then: then, who: then === 'job' ? mate(p.who || 'jack') : '', seen: [] };
      return { data: { msg: p.id ? 'Automation saved' : 'Automation is on' }, undo: [keep('x.rules', p.id, f, 'ru', { on: true, runs: 0, last: '' })], log: [(p.id ? 'Changed an automation: ' : 'New automation: ') + CR.ruleText(f), 'Automations'] };
    },
    ruleOn: function (p) { var r = find('x.rules', p.id, 'That automation'); return { data: { msg: p.on ? 'Automation on' : 'Automation off' }, undo: [patch('x.rules', r.id, { on: !!p.on })], log: ['Switched ' + (p.on ? 'on' : 'off') + ': ' + CR.ruleText(r), 'Automations'] }; },
    removeRule: function (p) { var r = find('x.rules', p.id, 'That automation'); return { data: { msg: 'Automation removed' }, undo: [drop('x.rules', r.id)], log: ['Removed an automation: ' + CR.ruleText(r), 'Automations'] }; },
    runRule: function (p) {
      var r = find('x.rules', p.id, 'That automation'), hits = CR.RULES[r.when].match(r.n).filter(function (m) { return r.seen.indexOf(m.id) < 0; }), u = [];
      if (!hits.length) return { data: { n: 0, msg: 'Checked. Nothing new to act on' } };
      hits.forEach(function (m) {
        if (r.then === 'job') u.push(add('x.jobs', { id: nid('jb'), title: m.job || m.title, detail: 'Made by an automation: ' + CR.ruleText(r) + '.', who: r.who, due: CR.isoDay(Date.now() + 3 * 864e5), status: 'todo', prio: '', area: m.area, from: '', at: now(), checks: [], notes: [] }));
        else u.push(add('x.alerts', { id: nid('al'), at: now(), title: m.title, text: m.text, go: m.go, rule: true }, true));
        u.push(add('x.ruleLog', { id: nid('rl'), at: now(), text: (r.then === 'job' ? 'Made a job for ' + CR.mate(r.who).replace(/^Me$/, 'me') + ': ' : 'Told me: ') + (r.then === 'job' ? m.job || m.title : m.title) }, true));
      });
      u.push(patch('x.rules', r.id, { seen: r.seen.concat(hits.map(function (m) { return m.id; })), runs: r.runs + hits.length, last: now() }));
      return { data: { n: hits.length, msg: r.then === 'job' ? CR.plural(hits.length, 'job') + ' made' : CR.plural(hits.length, 'new alert') }, undo: u, log: ['An automation acted on ' + CR.plural(hits.length, 'thing') + ': ' + CR.ruleText(r), 'Automations'] };
    },

    /* ---------- site health ---------- */
    saveIncident: function (p) { var t = text(p.title, 100, 'Say what has gone wrong.'); return { data: { msg: 'Problem recorded' }, undo: [add('x.incidents', { id: nid('in'), title: t, part: p.part, level: p.level === 'down' ? 'down' : 'part', at: now(), open: true, notes: [{ at: now(), text: text(p.text, 300) || 'Found and being looked at.' }] }, true)], log: ['Recorded a site problem: ' + t, 'Site health'] }; },
    incidentNote: function (p) { var i = find('x.incidents', p.id, 'That problem'), t = text(p.text, 300, 'Write the update first.'); return { data: { msg: 'Update added' }, undo: [patch('x.incidents', i.id, { notes: i.notes.concat([{ at: now(), text: t }]) })], log: ['Updated a site problem: ' + i.title, 'Site health'] }; },
    closeIncident: function (p) { var i = find('x.incidents', p.id, 'That problem'); return { data: { msg: 'Marked as fixed' }, undo: [patch('x.incidents', i.id, { open: false, closedAt: now(), notes: i.notes.concat([{ at: now(), text: 'Fixed.' }]) })], log: ['Fixed: ' + i.title, 'Site health'] }; },
    fixFault: function (p) { var f = find('x.faults', p.id, 'That one'); return { data: { msg: 'Marked as put right' }, undo: [patch('x.faults', f.id, { fixed: true })], log: ['Put right on ' + f.page + ': ' + f.what, 'Site health'] }; },
    checkSite: function () { set('x.lastCheck', now()); return { data: { msg: 'Every live page has been checked' }, log: ['Ran a check of every live page', 'Site health'] }; },

    /* ---------- reports and goals ---------- */
    saveGoal: function (p) {
      if (!CR.GOALS[p.what]) fail('Pick what to count.'); var t = whole(p.target, 1, 1e7, 'Give a target above nothing.'), f = { what: p.what, name: text(p.name, 80) || CR.GOALS[p.what].name, target: t, by: day(p.by, 'Pick the date to reach it by.') };
      return { data: { msg: 'Goal saved' }, undo: [keep('x.goals', p.id, f, 'go')], log: [(p.id ? 'Changed the goal: ' : 'New goal: ') + f.name + ', ' + CR.num(t), 'Reports'] };
    },
    removeGoal: function (p) { var g = find('x.goals', p.id, 'That goal'); return { data: { msg: 'Goal removed' }, undo: [drop('x.goals', g.id)], log: ['Removed the goal: ' + g.name, 'Reports'] }; },
    saveReport: function (p) {
      var parts = p.parts || []; if (!parts.length) fail('Pick at least one part for the report.');
      var f = { name: text(p.name, 60, 'Give the report a name.'), parts: parts, every: ['week', 'month', 'once'].indexOf(p.every) > -1 ? p.every : 'week', to: p.to === 'team' ? 'team' : 'jack' };
      return { data: { msg: 'Report saved' }, undo: [keep('x.reports', p.id, f, 'rp', { on: true, last: '' })], log: [(p.id ? 'Changed the report: ' : 'New report: ') + f.name, 'Reports'] };
    },
    removeReport: function (p) { var r = find('x.reports', p.id, 'That report'); return { data: { msg: 'Report removed' }, undo: [drop('x.reports', r.id)], log: ['Removed the report: ' + r.name, 'Reports'] }; },
    reportOn: function (p) { var r = find('x.reports', p.id, 'That report'); return { data: { msg: p.on ? r.name + ' will be sent' : r.name + ' is paused' }, undo: [patch('x.reports', r.id, { on: !!p.on })], log: [(p.on ? 'Switched on the report: ' : 'Paused the report: ') + r.name, 'Reports'] }; },

    /* ---------- money ---------- */
    addCost: function (p) { var n = text(p.name, 60, 'Say what the cost is.'), a = whole(p.amount, .01, 1e6, 'Give the amount in pounds.'); return { data: { msg: 'Cost added' }, undo: [add('x.costs', { id: nid('co'), name: n, amount: a, every: ['month', 'year', 'once'].indexOf(p.every) > -1 ? p.every : 'once' })], log: ['Added a cost: ' + n + ', ' + CR.gbp(a), 'Money'] }; },
    removeCost: function (p) { var c = find('x.costs', p.id, 'That cost'); return { data: { msg: 'Cost removed' }, undo: [drop('x.costs', c.id)], log: ['Removed a cost: ' + c.name, 'Money'] }; },
    chase: function (p) { var y = find('payments', p.id, 'That payment'); if (y.status !== 'open') fail('That one is not waiting to be paid.'); return { data: { msg: 'Reminder ready to go with the next emails' }, undo: [set('x.chased.' + y.id, now())], log: ['Asked again for payment: ' + y.title, 'Money'] }; },
    saveChance: function (p) { var c = {}; ['new', 'accepted', 'agreed', 'renew'].forEach(function (k) { c[k] = whole(p[k], 0, 100, 'Each chance is a number from 0 to 100.'); }); return { data: { msg: 'Forecast updated' }, undo: [set('x.chance', c)], log: ['Changed how likely each advert is to go ahead', 'Money'] }; },
    saveWhatIf: function (p) { set('x.whatIf', { n: whole(p.n, 0, 200, 'Give a number of adverts from 0 to 200.'), price: whole(p.price, 0, 10000, 'Give a price in pounds.') }); return { data: {} }; },

    /* ---------- access and safety ---------- */
    setRole: function (p) { var a = find('settings.admins', p.id, 'That person'); if (a.role === 'Owner') fail('The owner always has full access.'); if (!CR.db.x.perms[p.role]) fail('Pick a role.'); return { data: { msg: a.name + ' is now: ' + p.role.toLowerCase() }, undo: [patch('settings.admins', a.id, { role: p.role })], log: ['Changed ' + a.name + '\'s role to ' + p.role.toLowerCase(), 'Access and safety'] }; },
    setPerm: function (p) { var r = CR.db.x.perms[p.role] || fail('Pick a role.'), v = whole(p.v, 0, 2, 'Pick what they can do.'); if (p.area === 'access' || p.area === 'site-settings') if (v) fail('Only the owner can open that page.'); return { data: { msg: 'Saved' }, undo: [set('x.perms.' + p.role + '.' + p.area, v)], log: [p.role + ' can now ' + ['not open', 'look at', 'change'][v] + ' ' + CR.areas[p.area].title, 'Access and safety'] }; },
    signOut: function (p) { var s = find('x.signins', p.id, 'That sign in'); if (s.here) fail('That is this device. Sign out from the menu instead.'); return { data: { msg: 'Signed out of ' + s.device }, undo: [patch('x.signins', s.id, { out: true })], log: ['Signed ' + CR.mate(s.who).replace(/^Me$/, 'myself') + ' out of ' + s.device, 'Access and safety'] }; },
    twoStep: function (p) { return { data: { msg: p.on ? 'Two step sign in is on' : 'Two step sign in is off' }, undo: [set('x.twoStep.' + p.id, !!p.on)], log: ['Two step sign in ' + (p.on ? 'on' : 'off') + ' for ' + CR.mate(p.id).replace(/^Me$/, 'me'), 'Access and safety'] }; },
    needTwo: function (p) { return { data: { msg: p.on ? 'Everyone on the team now needs two steps' : 'Two steps are each person\'s choice again' }, undo: [set('x.needTwo', !!p.on)], log: ['Two step sign in ' + (p.on ? 'required for the whole team' : 'no longer required'), 'Access and safety'] }; },
    dataDone: function (p) { var r = find('x.dataReqs', p.id, 'That request'), u = [patch('x.dataReqs', r.id, { status: 'done', doneAt: now() })]; if (r.kind === 'delete') u.push(patch('people', r.who, { status: 'deleting', reason: 'They asked for it', deleteOn: new Date(Date.now() + 14 * 864e5).toISOString() })); return { data: { msg: r.kind === 'delete' ? 'Their account is set to be deleted' : 'Marked as sent' }, undo: u, log: [(r.kind === 'delete' ? 'Started deleting the data of ' : 'Sent a copy of their data to ') + CR.pname(r.who), 'Access and safety'] }; },
    saveKeep: function (p) { var k = {}; ['chat', 'contact', 'log', 'quiet'].forEach(function (x) { k[x] = whole(p[x], 1, 120, 'Each one is a number of months from 1 to 120.'); }); return { data: { msg: 'Saved' }, undo: [set('x.keep', k)], log: ['Changed how long information is kept', 'Access and safety'] }; },
    saveLayout: function (p) { return { data: { msg: 'Today is arranged' }, undo: [set('x.layout', { order: p.order, off: p.off, brief: !!p.brief })], log: ['Arranged the Today page', 'Today'] }; },
    teamNote: function (p) { var t = String(p.text || '').trim().slice(0, 400); return { data: { msg: t ? 'Note saved. The whole team sees it' : 'Note taken down' }, undo: [set('x.teamNote', t ? { text: t, at: new Date().toISOString() } : null)], log: [t ? 'Wrote a note for the team' : 'Took down the note for the team', 'Settings'] }; },
    saveTargets: function (p) { var t = {}; ['problem', 'chat', 'people', 'check'].forEach(function (k) { t[k] = whole(p[k], 1, 720, 'Each target is a number of hours from 1 to 720.'); }); return { data: { msg: 'Targets saved' }, undo: [set('x.targets', t)], log: ['Changed how quickly I aim to answer', 'Today'] }; },
    readAlerts: function (p) { var m = Object.assign({}, CR.db.x.alertRead); p.ids.forEach(function (i) { m[i] = 1; }); set('x.alertRead', m); return { data: {} }; },
    alertPref: function (p) { set('x.alertPref.' + p.key, !!p.on); return { data: {} }; }
  });
})();

/* Today has two sides: my day, and the whole site. The second is one plain list of counts, the news as it happens, what comes next and a note for the team.
   Create new sits at the top of every page. */
(function () {
  'use strict';
  var CR = window.CR, html = CR.html, DAY = 864e5, day = CR.areas.today.render;
  function to(area, tab) { return area + (tab ? ':' + tab : ''); }
  function counts() {
    var db = CR.db, x = db.x, q = CR.queue(), now = Date.now(), f = db.forum, of = function (r) { return q.filter(function (s) { return r.test(s.id); }).length; }, ads = function (s) { return db.adverts.filter(function (a) { return a.stage === s; }).length; }, m = CR.money();
    var facts = db.shows.reduce(function (n, s) { return n + ['gatesOpen', 'postcode', 'prices', 'ticketsUrl'].filter(function (k) { return !(s.facts[k] && s.facts[k].v) && !(k === 'prices' && s.free); }).length; }, 0);
    return [
      ['Reports to look at', of(/^(rep|crep):/), 'today', '', 1], ['Messages not answered', of(/^(chat|con):/), 'chat'], ['Volunteers waiting to join', of(/^vol:/), to('volunteers', 'signups')], ['Volunteer work to check', of(/^work:/), to('volunteers', 'work')],
      ['Under 18s to look after', CR.youngCount(), to('access', 'young')], ['Shows with no volunteer', db.shows.filter(function (s) { return !CR.crew(s.key).length; }).length, to('matching', 'crew')], ['Forum posts and groups to approve', of(/^(pp|pg):/), 'forum'], ['Traders to check', of(/^tr:/), to('traders')],
      ['Adverts to accept', ads('new'), to('traders', 'adverts')], ['Advert pictures to check', ads('artwork'), to('traders', 'adverts')], ['Agreements not signed yet', ads('accepted'), to('traders', 'adverts')], ['Adverts agreed but not paid', ads('agreed'), 'money', m.open ? CR.gbp(m.open) + ' owed' : ''],
      ['Adverts ending in 30 days', db.adverts.filter(function (a) { return a.stage === 'approved' && a.endsOn && new Date(a.endsOn) - now < 30 * DAY; }).length, to('traders', 'adverts')], ['Emails that did not go', db.emails.filter(function (e) { return e.status !== 'sent'; }).length, 'emails', '', 1],
      ['Site problems open', x.incidents.filter(function (i) { return i.open; }).length, 'health', '', 1], ['Show facts still to confirm', facts, to('reports', 'season')], ['Team jobs late', x.jobs.filter(CR.jobLate).length, 'jobs', '', 1],
      ['Waiting for my agreement', x.approvals.filter(function (a) { return a.status === 'waiting'; }).length, 'jobs'], ['Data requests open', x.dataReqs.filter(function (r) { return r.status === 'open'; }).length, to('access', 'data')],
      ['Joined in the last week', db.people.filter(function (p) { return now - new Date(p.joined) < 7 * DAY; }).length, 'people'], ['Not seen for 60 days', db.people.filter(function (p) { return now - new Date(p.lastSeen) > 60 * DAY; }).length, 'people']
    ].filter(function (r) { return CR.can(r[2].split(':')[0]) > 0; });
  }
  /* everything that happened, mine and everybody else's, newest first */
  function news() {
    var db = CR.db, l = db.log.map(function (e) { return { at: e.at, text: e.text, area: e.area }; });
    db.people.forEach(function (p) { l.push({ at: p.joined, text: p.name + ' joined the guide', area: 'People' }); if (p.vol && p.vol.since) l.push({ at: p.vol.since, text: p.name + ' asked to volunteer', area: 'Volunteers' }); });
    db.team.work.forEach(function (w) { if (w.status === 'sent') l.push({ at: w.at, text: CR.pname(w.memberId) + ' sent ' + w.title, area: 'Volunteers' }); });
    db.adverts.forEach(function (a) { if (a.stage === 'new') l.push({ at: a.at, text: a.business + ' asked for an advert', area: 'Traders and adverts' }); });
    (db.x.feedback || []).forEach(function (f) { l.push({ at: f.at, text: CR.pname(f.by) + ' told me how ' + CR.sname(f.show) + ' went', area: 'Shows and facts' }); });
    (db.x.problems || []).forEach(function (f) { l.push({ at: f.at, text: CR.pname(f.by) + ' reported a problem: ' + f.kind.charAt(0).toLowerCase() + f.kind.slice(1), area: 'Chat' }); });
    return l.filter(function (e) { return new Date(e.at) <= Date.now() + 6e4; }).sort(function (a, b) { return new Date(b.at) - new Date(a.at); });
  }
  function next() {
    var db = CR.db, t = CR.isoDay(Date.now()), l = [];
    db.x.calendar.forEach(function (c) { if (c.status === 'waiting') l.push([CR.isoDay(c.at), c.title, 'calendar']); });
    db.x.jobs.forEach(function (j) { if (j.due && j.status !== 'done' && j.due >= t) l.push([j.due, j.title + ', ' + CR.mate(j.who).replace(/^Me$/, 'mine'), 'jobs']); });
    db.adverts.forEach(function (a) { if (a.stage === 'approved' && a.endsOn) l.push([CR.isoDay(a.endsOn), a.business + ' advert ends', 'traders']); });
    var s = []; db.shows.forEach(function (x) { x.events.forEach(function (e) { if (e.start >= t) s.push([e.start, x.short + ', ' + e.name, 'calendar']); }); }); s.sort();
    return l.sort().filter(function (r) { return CR.can(r[2]) > 0; }).slice(0, 5).concat(CR.can('calendar') ? s.slice(0, 1) : []);
  }
  var PARTS = [['parking', 'getting in and out'], ['view', 'the view'], ['food', 'food and toilets'], ['value', 'value']];
  function said() {
    var l = CR.db.x.feedback || []; if (!l.length) return '';
    return html`<section class="sec"><div class="sec-h"><h2>What visitors said</h2></div><ul class="reel">${l.slice(0, 5).map(function (f) { var low = PARTS.filter(function (p) { return f[p[0]] < 3; }); return html`<li><b>${CR.sname(f.show)}</b><p>${f.text || 'No comment'}</p><span>${CR.pname(f.by)}, ${CR.ago(f.at)}. Average ${(PARTS.reduce(function (n, p) { return n + f[p[0]]; }, 0) / 4).toFixed(1)} out of 5${low.length ? '. Low marks for ' + CR.listWords(low.map(function (p) { return p[1]; })) : ''}</span></li>`; })}</ul></section>`;
  }
  function whole() {
    var u = CR.ui.today, all = counts(), some = all.filter(function (r) { return r[1]; }), none = all.filter(function (r) { return !r[1]; }), n = news(), areas = n.map(function (e) { return e.area; }).filter(function (a, i, l) { return a && l.indexOf(a) === i; }).sort(), since = { day: 1, week: 7, month: 31 }[u.nWhen || 'month'], note = CR.db.x.teamNote;
    var list = n.filter(function (e) { return (!u.nArea || e.area === u.nArea) && Date.now() - new Date(e.at) < since * DAY; }), full = u.nAll ? list : list.slice(0, 9);
    var opt = function (v, t, cur) { return html`<option value="${v}" ${v === cur ? CR.raw('selected') : ''}>${t}</option>`; };
    return html`<div class="ov"><section class="sec"><div class="sec-h"><h2>Where everything stands</h2></div><ul class="ov-l">${some.map(function (r) { return html`<li><button type="button" class="${r[4] ? 'bad' : ''}" data-act="ovGo" data-to="${r[2]}"><span><b>${r[0]}</b>${r[3] ? html`<small>${r[3]}</small>` : ''}</span><span class="c">${r[1]}</span></button></li>`; })}</ul>${none.length ? html`<p class="ov-q">Nothing waiting under: ${CR.listWords(none.map(function (r) { return r[0].charAt(0).toLowerCase() + r[0].slice(1); }))}.</p>` : ''}</section>
      <div><section class="sec"><div class="sec-h"><h2>What has been happening</h2></div><div class="reel-f"><label><span class="sr">Which part</span><select class="in" id="nArea" data-change="ovArea">${opt('', 'Every part', u.nArea || '')}${areas.map(function (a) { return opt(a, a, u.nArea); })}</select></label><label><span class="sr">How far back</span><select class="in" id="nWhen" data-change="ovWhen">${opt('day', 'Today', u.nWhen)}${opt('week', 'The last week', u.nWhen)}${opt('month', 'The last month', u.nWhen || 'month')}</select></label></div>
        <ul class="reel">${full.length ? full.map(function (e) { return html`<li><p>${e.text}</p><span>${e.area}, ${CR.ago(e.at)}</span></li>`; }) : html`<li><p>Nothing in that time.</p></li>`}</ul>${list.length > 9 ? html`<p style="margin-top:12px"><button type="button" class="link" data-act="ovAll">${u.nAll ? 'Show less' : 'Show all ' + list.length}</button></p>` : ''}</section>
        ${said()}
        <section class="sec"><div class="sec-h"><h2>What comes next</h2></div><ul class="nxt">${next().map(function (r) { return html`<li><time datetime="${r[0]}">${new Date(r[0] + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: r[0].slice(0, 4) === String(new Date().getFullYear()) ? undefined : '2-digit' })}</time><button type="button" class="link plain" data-act="ovGo" data-to="${r[2]}">${r[1]}</button></li>`; })}</ul></section>
        <section class="sec"><div class="sec-h"><h2>A note for the team</h2></div>${note ? html`<p class="tnote">${note.text}</p><p class="small mute">${CR.ago(note.at)}</p>` : html`<p style="margin-top:14px" class="mute">Nothing up at the moment.</p>`}${CR.can('site-settings') > 1 ? html`<p style="margin-top:12px"><button type="button" class="link" data-act="ovNote">${note ? 'Change it' : 'Write one'}</button></p>` : ''}</section></div></div>`;
  }
  CR.areas.today.render = function () {
    var u = CR.ui.today, side = u.tab === 'site'; if (u.panel && !side) return day();
    var tabs = CR.tabs('today', [['day', 'My day'], ['site', 'The whole site']], side ? 'site' : 'day'); return side ? html`${tabs}${whole()}` : html`${tabs}${day()}`;
  };
  CR.acts.ovGo = function (d) { var g = d.to.split(':'); if (g[1]) CR.ui[g[0]].tab = g[1]; if (g[0] === 'today') { CR.ui.today.tab = 'day'; CR.render(); window.scrollTo(0, 0); } else CR.go(g[0]); };
  CR.acts.ovArea = function (d, el) { CR.ui.today.nArea = el.value; CR.render(); };
  CR.acts.ovWhen = function (d, el) { CR.ui.today.nWhen = el.value; CR.render(); };
  CR.acts.ovAll = function () { CR.ui.today.nAll = !CR.ui.today.nAll; CR.render(); };
  CR.acts.ovNote = function () { var n = CR.db.x.teamNote; CR.ask({ title: 'A note for the team', field: 'What everyone should know', value: n ? n.text : '', hint: 'Leave it empty to take the note down.', required: false, label: 'Save the note', danger: false }).then(function (t) { if (t != null) CR.run('teamNote', { text: t === true ? '' : t }); }); };

  /* ---------- Create new, on every page ---------- */
  var MAKE = [['chat', 'Message', 'To one person', function () { CR.acts.newChat(); }], ['chat', 'Message to several people', 'Volunteers, members or a group', function () { CR.acts.messageMany({}); }], ['jobs', 'Team job', 'For me or a helper', function () { CR.jobForm(); }], ['calendar', 'Something set for later', 'A banner, a notice, a page or a reminder', function () { CR.acts.caNew({}); }],
    ['hub', 'Notice for hub members', '', function () { CR.ui.hub.tab = 'notices'; CR.go('hub'); }], ['shows', 'Show', 'A new guide to fill in', function () { CR.go('shows'); setTimeout(CR.acts.sfAddShow, 60); }], ['website', 'Site banner', '', function () { CR.ui.website.tab = 'banner'; CR.go('website'); }], ['money', 'Cost', '', function () { CR.acts.moCost(); }], ['automations', 'Automation', 'If this happens, do that', function () { CR.acts.ruEdit({ id: '' }); }], ['health', 'Site problem', 'So I can keep notes on it', function () { CR.acts.heNew(); }]];
  CR.acts.make = function (d, el) { CR.menu(el, MAKE.filter(function (m) { return CR.can(m[0]) > 1; }).map(function (m) { return { label: m[1], sub: m[2], fn: m[3] }; })); };

  /* step through to what somebody sees when they sign in on the website */
  CR.acts.seeAs = function (d) { try { localStorage.setItem('ukagMyGuideWho', d.id); } catch (e) { /* they can still pick on the page */ } location.href = 'my-guide/index.html#home'; };
  CR.jumps.push({ label: 'See the whole site at a glance', hint: 'Today', fn: function () { CR.ui.today.tab = 'site'; CR.go('today'); CR.render(); } }, { label: 'See the website side, My guide', hint: 'Preview', fn: function () { location.href = 'my-guide/index.html#home'; } });
  /* coming back from the website side: read what was sent there */
  window.addEventListener('storage', function (e) { if (e.key && e.key.indexOf('ukagControlRoomProgramme') === 0 && e.newValue) { CR.load(); CR.soft(); } });
  window.addEventListener('pageshow', function (e) { if (e.persisted) { CR.load(); CR.render(); } });
})();

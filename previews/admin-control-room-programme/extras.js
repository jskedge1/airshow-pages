/* What ties the larger tools together: alerts, the morning briefing, a Today I can arrange, giving things to people, questions in the search box, the big screen and the sign in screen. */
(function () {
  'use strict';
  var CR = window.CR, html = CR.html, $ = CR.$, H = 36e5;
  /* ---------- which page each waiting thing belongs to, so a helper only sees their own ---------- */
  var OF = { vol: 'volunteers', work: 'volunteers', chat: 'chat', con: 'chat', crep: 'chat', up: 'hub', tr: 'traders', ad: 'traders', renew: 'traders', pp: 'forum', pg: 'forum', rep: 'forum', em: 'emails', show: 'shows' };
  var queue = CR.queue;
  CR.queue = function () {
    var t = CR.db.x.targets, given = CR.db.x.given;
    return queue().filter(function (s) { return CR.can(OF[s.id.split(':')[0]]) > 0; }).map(function (s) {
      var lim = /^(rep|crep):/.test(s.id) ? t.problem : /^(chat|con):/.test(s.id) ? t.chat : s.bay === 'people' ? t.people : s.bay === 'check' || s.bay === 'problem' ? t.check : 0;
      s.late = lim && Date.now() - new Date(s.at) > lim * H; s.lim = lim;
      var j = given[s.id] && CR.db.x.jobs.filter(function (x) { return x.id === given[s.id]; })[0]; s.with = j ? j.who : ''; return s;
    });
  };
  /* ---------- alerts ---------- */
  function alerts() {
    var x = CR.db.x, p = x.alertPref, l = [], late = CR.queue().filter(function (s) { return s.late; }), jobs = x.jobs.filter(CR.jobLate);
    if (p.rules) x.alerts.forEach(function (a) { l.push({ id: a.id, at: a.at, title: a.title, text: a.text, go: a.go }); });
    if (p.late && late.length) l.push({ id: 'late' + late.length, at: late[late.length - 1].at, title: CR.plural(late.length, 'thing has', 'things have') + ' waited longer than I aim for', text: 'The first is ' + late[0].title + '.', go: 'today' });
    if (p.jobs) jobs.forEach(function (j) { l.push({ id: 'job' + j.id, at: j.due + 'T09:00', title: 'Late: ' + j.title, text: CR.mate(j.who) + ', due ' + CR.dueText(j.due) + '.', go: 'jobs' }); });
    if (p.health) x.incidents.forEach(function (i) { if (i.open) l.push({ id: 'inc' + i.id, at: i.at, title: i.title, text: i.notes[i.notes.length - 1].text, go: 'health' }); });
    if (p.access) { x.signins.forEach(function (s) { if (s.odd && !s.out) l.push({ id: 'sig' + s.id, at: s.at, title: 'An odd sign in to look at', text: 'Someone tried to sign in as ' + CR.mate(s.who) + ' from somewhere new.', go: 'access:signs' }); }); x.dataReqs.forEach(function (r) { var d = new Date(r.at); d.setMonth(d.getMonth() + 1); var n = Math.ceil((d - Date.now()) / 864e5); if (r.status === 'open' && n < 10) l.push({ id: 'dat' + r.id, at: r.at, title: CR.pname(r.who) + '\'s data request is due ' + (n < 0 ? 'already' : 'in ' + CR.plural(n, 'day')), text: 'They asked for their data to be ' + (r.kind === 'copy' ? 'copied' : 'deleted') + '.', go: 'access:data' }); }); x.approvals.forEach(function (a) { if (a.status === 'waiting') l.push({ id: 'apr' + a.id, at: a.at, title: CR.mate(a.by) + ' needs my agreement', text: a.title + '.', go: 'jobs:asks' }); }); }
    return l.filter(function (a) { return CR.can(a.go.split(':')[0]); }).sort(function (a, b) { return new Date(b.at) - new Date(a.at); });
  }
  CR.alertCount = function () { var r = CR.db.x.alertRead; return alerts().filter(function (a) { return !r[a.id]; }).length; };
  var PREF = [['rules', 'What my automations find'], ['late', 'Things waiting too long'], ['jobs', 'Late team jobs'], ['health', 'Site problems'], ['access', 'Sign ins, data requests and agreements']];
  function alertBody() { var l = alerts(), r = CR.db.x.alertRead, fresh = l.filter(function (a) { return !r[a.id]; });
    return html`${fresh.length ? html`<p style="margin-bottom:10px"><button type="button" class="link" data-act="alAll">Mark all as read</button></p>` : ''}${l.length ? html`<ul class="al">${l.map(function (a) { return html`<li class="${r[a.id] ? 'read' : ''}"><button type="button" class="link plain" data-act="alGo" data-id="${a.id}" data-go="${a.go}">${a.title}</button><p>${a.text}</p><span class="mute small">${r[a.id] ? '' : 'New. '}${CR.ago(a.at)}</span></li>`; })}</ul>` : html`<p class="empty">Nothing to tell me.</p>`}
      <h3 style="margin:34px 0 4px">Tell me about</h3>${PREF.map(function (p) { var on = CR.db.x.alertPref[p[0]]; return html`<div class="sw"><b>${p[1]}</b><button type="button" class="sw-b" role="switch" aria-checked="${on ? 'true' : 'false'}" aria-label="${p[1]}" data-act="alPref" data-k="${p[0]}">${on ? 'On' : 'Off'}</button></div>`; })}`; }
  CR.acts.alerts = function () { CR.dialog({ title: 'Alerts', cls: 'panel', body: alertBody() }); };
  CR.acts.alAll = function () { CR.api('readAlerts', { ids: alerts().map(function (a) { return a.id; }) }).then(function () { CR.dialogBody(alertBody()); CR.nav(); }); };
  CR.acts.alPref = function (d) { CR.api('alertPref', { key: d.k, on: !CR.db.x.alertPref[d.k] }).then(function () { CR.dialogBody(alertBody()); var b = $('[data-act="alPref"][data-k="' + d.k + '"]'); if (b) b.focus(); CR.nav(); }); };
  CR.acts.alGo = function (d) { CR.api('readAlerts', { ids: [d.id] }).then(function () { var g = d.go.split(':'); CR.closeDialog(); if (g[1]) CR.ui[g[0]].tab = g[1]; CR.go(g[0]); CR.render(); }); };

  /* ---------- Today: a briefing at the top, sections in my own order, and things I can give away or put off together ---------- */
  /* a short welcome with the one thing to do next */
  CR.todayTop = function (q) {
    if (!CR.db.x.layout.brief) return '';
    var u = CR.ui.today, late = q.filter(function (s) { return s.late; }), safe = q.filter(function (s) { return s.alarm; }), first = q.filter(function (s) { return s.bay !== 'soon'; })[0], h = new Date().getHours();
    return html`<section class="hb" aria-label="Where things stand"><img src="img/crowd-wide.webp" alt="">
      <svg class="hb-w" viewBox="0 0 1000 240" preserveAspectRatio="none" aria-hidden="true"><path class="n" d="M0 0H610C560 70 520 150 505 240H0Z"/><path class="r" d="M610 -4C560 70 520 150 505 244"/><path class="t" d="M622 -4C573 70 534 150 519 244"/></svg>
      <svg class="hb-s" viewBox="0 0 390 60" preserveAspectRatio="none" aria-hidden="true"><path class="n" d="M0 34C120 52 270 40 390 6V60H0Z"/><path class="r" d="M-4 33C120 52 270 40 394 5"/><path class="t" d="M-4 25C120 44 270 32 394 -3"/></svg>
      <div class="hb-t"><p>${new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).replace(',', '')}</p><h2>${h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'}, Jack</h2>
        <p class="hb-l">${!first ? 'Nothing is waiting for me.' : safe.length ? CR.plural(safe.length, 'report', 'reports') + ' from people ' + (safe.length === 1 ? 'comes' : 'come') + ' first.' : 'No reports today.'} ${late.length ? CR.plural(late.length, 'thing has', 'things have') + ' waited too long.' : 'Everyone has had an answer in good time.'}</p>
        <div class="hb-b">${first ? html`<button type="button" class="btn red" data-act="qPanel" data-id="${first.id}">Start with the first one</button>` : ''}${late.length ? html`<button type="button" class="link" data-act="bfLate">${u.late ? 'Show everything' : 'Show only the late ones'}</button>` : ''}</div></div></section>`;
  };
  /* the short list beside the board: what is due, what is wrong and what is next */
  CR.todayNotes = function () {
    var x = CR.db.x, li = function (h, t, s) { return html`<li><a class="link" href="${h}">${t}</a>${s ? html`<span>${s}</span>` : ''}</li>`; };
    var mine = x.jobs.filter(function (j) { return j.who === 'jack' && j.status !== 'done' && j.due && j.due <= CR.isoDay(Date.now() + 2 * 864e5); }), inc = x.incidents.filter(function (i) { return i.open; }), soon = x.calendar.filter(function (c) { return c.status === 'waiting' && new Date(c.at) - Date.now() < 7 * 864e5; }).sort(function (a, b) { return a.at.localeCompare(b.at); }), now = CR.visitSum(0, 7), was = CR.visitSum(7, 7), p = Math.round((now - was) / was * 100);
    return html`${mine.length ? li('#jobs', CR.plural(mine.length, 'job') + ' for me', 'Due by ' + CR.day(new Date(Date.now() + 2 * 864e5))) : ''}${inc.length ? li('#health', inc[0].title, 'Site health') : ''}${soon.length ? li('#calendar', soon[0].title, 'Calendar, ' + CR.day(soon[0].at)) : ''}${CR.can('reports') ? li('#reports', 'Visits ' + (p >= 0 ? 'up ' : 'down ') + Math.abs(p) + '% on last week', 'Example figures') : ''}`;
  };
  CR.todayTools = function () { var u = CR.ui.today; return html`<div class="today-tools">${u.late ? html`<button type="button" class="link" data-act="bfLate">Show everything</button>` : ''}<button type="button" class="link" data-act="tdPick">${u.pick ? 'Stop choosing' : 'Choose several'}</button>${u.panel ? '' : html`<button type="button" class="link" data-act="tdArrange">Arrange</button>`}</div>`; };
  CR.pickBar = function (q) { var u = CR.ui.today; if (!u.pick) return ''; var n = q.filter(function (s) { return u.pick[s.id]; }).length; return html`<div class="pick-bar" role="status"><b>${n ? CR.plural(n, 'thing') + ' chosen' : 'Tick the things to deal with together'}</b><div class="btns"><button type="button" class="btn" data-act="tdDo" ${n ? '' : CR.raw('disabled')}>Approve what can be approved</button><button type="button" class="btn line" data-act="tdLater" ${n ? '' : CR.raw('disabled')}>Put them off</button><button type="button" class="btn line" data-act="tdPick">Cancel</button></div></div>`; };
  CR.acts.tdPick = function () { var u = CR.ui.today; u.pick = u.pick ? null : {}; u.open = null; CR.render(); };
  CR.acts.tdTick = function (d, el) { CR.ui.today.pick[d.id] = el.checked; CR.render(); };
  function chosen() { var u = CR.ui.today; return CR.queue().filter(function (s) { return u.pick && u.pick[s.id]; }); }
  CR.acts.tdLater = function (d, el) { CR.menu(el, CR.snoozeItems(function (iso) { CR.run('laterMany', { until: iso, items: chosen().map(function (s) { return { id: s.id, title: s.title }; }) }).then(function (r) { if (r.ok) { CR.ui.today.pick = null; CR.render(); } }); })); };
  /* only plain approvals. Anything that needs a decision in words, a report or an email address stays for me to do one at a time */
  var EASY = { volOn: function (s) { return ['vol', { id: s.ref, a: 'on' }]; }, upLive: function (s) { return ['upload', { id: s.ref, a: 'live' }]; }, trOk: function (s) { return ['approveTrader', { id: s.ref }]; }, adArtOk: function (s) { return ['approveArtwork', { id: s.ref }]; }, ppOk: function (s) { return ['forumAction', { action: 'approvePost', id: s.ref }]; }, pgOk: function (s) { return ['forumAction', { action: 'approveGroup', id: s.ref }]; }, emAgain: function (s) { return ['resendEmail', { id: s.ref }]; } };
  CR.acts.tdDo = function () {
    var l = chosen(), easy = l.filter(function (s) { return EASY[s.btns[0][1]]; }), hard = l.filter(function (s) { return !EASY[s.btns[0][1]]; });
    if (!easy.length) { CR.toast('None of those can be approved in one go. They each need their own answer', { bad: true }); return; }
    CR.ask({ title: 'Approve ' + CR.plural(easy.length, 'thing') + '?', text: html`${CR.listWords(easy.map(function (s) { return s.title; }))}.${hard.length ? ' ' + CR.listWords(hard.map(function (s) { return s.title; })) + (hard.length === 1 ? ' needs its' : ' need their') + ' own answer, so I will leave ' + (hard.length === 1 ? 'it' : 'them') + ' on the board.' : ''} Each one can be undone from the activity log.`, label: 'Approve', danger: false }).then(function (ok) {
      if (!ok) return; var good = 0, bad = [];
      easy.reduce(function (p, s) { return p.then(function () { var j = EASY[s.btns[0][1]](s); return CR.api(j[0], j[1]).then(function (r) { if (r.ok) good++; else bad.push(s.title + ': ' + r.error); }); }); }, Promise.resolve()).then(function () { CR.ui.today.pick = null; CR.ui.today.cleared = (CR.ui.today.cleared || 0) + good; CR.toast(CR.plural(good, 'thing') + ' approved' + (bad.length ? '. ' + bad.join(' ') : ''), bad.length ? { bad: true } : null); CR.render(); });
    });
  };
  CR.acts.qGive = function (d) { var s = CR.queue().filter(function (x) { return x.id === d.id; })[0]; if (!s) return; if (s.with) { CR.acts.jbOpen({ id: CR.db.x.given[s.id] }); return; } var a = { forum: 'Forum', volunteers: 'Volunteers', hub: 'Airshow Hub', traders: 'Traders and adverts', emails: 'Emails', shows: 'Shows and facts' }[OF[s.id.split(':')[0]]] || 'Anything';
    CR.jobForm({ title: s.title, detail: s.kind + '. ' + s.text, who: (CR.team()[1] || CR.team()[0]).id, due: CR.isoDay(Date.now() + 864e5), area: a, from: s.id }); };
  CR.acts.bfLate = function () { CR.ui.today.late = !CR.ui.today.late; CR.render(); };
  CR.acts.bfGo = function (d) { CR.go(d.to); };
  var SEC = { problem: 'Reports and problems', people: 'People waiting on me', check: 'Ready for my decision', season: 'The season diary' };
  function arrange(l) { return html`<p style="margin-bottom:14px">Put what matters most at the top. Hidden sections still count on the menu.</p><ol class="order">${l.order.map(function (k, i) { var off = l.off.indexOf(k) > -1; return html`<li><span class="num">${i + 1}</span><b class="${off ? 'mute' : ''}">${SEC[k]}${off ? ', hidden' : ''}</b><div class="btns"><button type="button" class="btn line sm" data-act="arMove" data-k="${k}" data-by="-1" ${i ? '' : CR.raw('disabled')} aria-label="Move ${SEC[k]} up">Up</button><button type="button" class="btn line sm" data-act="arMove" data-k="${k}" data-by="1" ${i < l.order.length - 1 ? '' : CR.raw('disabled')} aria-label="Move ${SEC[k]} down">Down</button><button type="button" class="btn line sm" data-act="arHide" data-k="${k}">${off ? 'Show' : 'Hide'}</button></div></li>`; })}</ol>
    <label class="chk"><input type="checkbox" data-change="arBrief" ${l.brief ? CR.raw('checked') : ''}><span>Show the welcome at the top</span></label>
    <h3 style="margin:26px 0 4px">How quickly I aim to answer</h3><form data-submit="arTargets"><div class="row-in">${[['problem', 'Reports'], ['chat', 'Messages'], ['people', 'Sign ups'], ['check', 'Decisions']].map(function (t) { return html`<label class="fld"><span>${t[1]}, in hours</span><input class="in num" type="number" min="1" max="720" name="${t[0]}" value="${CR.db.x.targets[t[0]]}"></label>`; })}</div><p class="small mute" style="margin:10px 0">Anything waiting longer is marked late.</p><button type="submit" class="btn">Save</button></form>`; }
  function layout(fn) { var l = JSON.parse(JSON.stringify(CR.db.x.layout)); fn(l); CR.api('saveLayout', l).then(function (r) { if (!r.ok) CR.toast(r.error, { bad: true }); CR.render(); CR.dialogBody(arrange(CR.db.x.layout)); }); }
  CR.acts.tdArrange = function () { CR.dialog({ title: 'Arrange this page', body: arrange(CR.db.x.layout) }); };
  CR.acts.arMove = function (d) { layout(function (l) { var i = l.order.indexOf(d.k), j = i + +d.by; l.order.splice(i, 1); l.order.splice(j, 0, d.k); }); };
  CR.acts.arHide = function (d) { layout(function (l) { var i = l.off.indexOf(d.k); if (i < 0) l.off.push(d.k); else l.off.splice(i, 1); }); };
  CR.acts.arBrief = function (d, el) { var on = el.checked; layout(function (l) { l.brief = on; }); };
  CR.acts.arTargets = function (d, form) { CR.run('saveTargets', CR.form(form)); };

  /* ---------- questions in the search box, answered from the data ---------- */
  function showIn(q) { return CR.db.shows.filter(function (s) { return [s.short, s.name, s.key].some(function (n) { return q.indexOf(n.toLowerCase()) > -1; }); })[0]; }
  function names(l) { return l.length > 6 ? CR.listWords(l.slice(0, 5).concat([l.length - 5 + ' more'])) : CR.listWords(l); }
  CR.answer = function (raw) {
    var q = raw.toLowerCase().replace(/[?.!]/g, ''), s = showIn(q), go = function (a, tab) { return function () { if (tab) CR.ui[a].tab = tab; CR.go(a); CR.render(); }; }, P = CR.db.people, out = null; if (q.length < 6 || !/\b(who|how|what|when|which|are|is|any|did)\b/.test(q)) return null;
    var A = [
      [s && /cover|volunteer|crew|photograph/.test(q), 'matching', function () { var c = CR.crew(s.key).map(function (p) { return p.name; }); return [c.length ? names(c) + (c.length === 1 ? ' covers ' : ' cover ') + s.short : 'Nobody covers ' + s.short + ' yet', function () { CR.ui.matching.key = s.key; CR.go('matching'); CR.render(); }]; }],
      [s && /going|trip|member/.test(q), 'people', function () { var c = P.filter(function (p) { return p.trips.indexOf(s.key) > -1; }).map(function (p) { return p.name; }); return [c.length ? names(c) + (c.length === 1 ? ' is' : ' are') + ' going to ' + s.short : 'Nobody has added ' + s.short + ' to their trips yet', function () { CR.ui.matching.key = s.key; CR.ui.matching.tab = 'news'; CR.go('matching'); CR.render(); }]; }],
      [s && /when|date|ready|fact|missing/.test(q), 'shows', function () { var r = CR.ready(s); return [/when|date/.test(q) ? s.events.length ? s.short + ' is on ' + names(s.events.map(function (e) { return e.text; })) : 'We are awaiting official confirmation of the ' + s.short + ' date' : s.short + ' is ' + r.score + '% ready. Next: ' + r.next[0].toLowerCase(), function () { CR.ui.shows.key = s.key; CR.go('shows'); CR.render(); }]; }],
      [/without|no volunteer|nobody|uncovered/.test(q), 'matching', function () { var c = CR.db.shows.filter(function (x) { return !CR.crew(x.key).length; }).map(function (x) { return x.short; }); return [c.length ? 'Nobody covers ' + names(c) : 'Every show has a volunteer', go('matching', 'crew')]; }],
      [/how many volunteer/.test(q), 'volunteers', function () { return [CR.audience('volunteers').length + ' active volunteers, and ' + P.filter(function (p) { return p.vol && p.vol.status === 'waiting'; }).length + ' waiting to join', go('volunteers')]; }],
      [/joined|new member|signed up/.test(q), 'people', function () { var c = P.filter(function (p) { return Date.now() - new Date(p.joined) < 7 * 864e5; }).map(function (p) { return p.name; }); return [c.length ? names(c) + ' joined in the last week' : 'Nobody joined in the last week', go('people')]; }],
      [/how many member|how many people/.test(q), 'people', function () { return [P.length + ' members', go('people')]; }],
      [/late|overdue/.test(q), 'jobs', function () { var c = CR.db.x.jobs.filter(CR.jobLate); return [c.length ? names(c.map(function (j) { return j.title + ' (' + CR.mate(j.who).replace(/^Me$/, 'mine') + ')'; })) : 'No jobs are late', go('jobs', 'board')]; }],
      [/waiting|needs me|to do/.test(q), 'today', function () { var c = CR.queue(); return [CR.plural(c.length, 'thing') + ' waiting for me' + (c[0] ? ', starting with ' + c[0].title : ''), go('today')]; }],
      [/money|earn|paid|income|owe/.test(q), 'money', function () { var m = CR.money(); return [CR.gbp(m.paid) + ' paid in, and ' + CR.gbp(m.open) + ' still owed', go('money')]; }],
      [/visit|busy|traffic|popular/.test(q), 'reports', function () { return [CR.num(CR.visitSum(0, 7)) + ' visits in the last 7 days (example figure)', go('reports', 'visitors')]; }],
      [/email/.test(q), 'emails', function () { var c = CR.db.emails.filter(function (e) { return e.status !== 'sent'; }).length; return [c ? CR.plural(c, 'email has', 'emails have') + ' not gone' : 'Every email has gone', go('emails')]; }],
      [/next show|first show/.test(q), 'calendar', function () { var l = []; CR.db.shows.forEach(function (x) { x.events.forEach(function (e) { if (e.start >= CR.isoDay(Date.now())) l.push(e); }); }); l.sort(function (a, b) { return a.start.localeCompare(b.start); }); return [l[0] ? l[0].name + ', ' + l[0].text : 'No dates are set', go('calendar')]; }],
      [/work|down|problem|broken/.test(q), 'health', function () { var c = CR.db.x.incidents.filter(function (i) { return i.open; }); return [c.length ? c.map(function (i) { return i.title; }).join('. ') : 'Everything is working', go('health')]; }]
    ];
    A.some(function (a) { if (a[0] && CR.can(a[1])) { var r = a[2](); out = { text: r[0], fn: r[1] }; return true; } return false; }); return out;
  };

  /* ---------- the big screen: one view for a laptop or television on show day ---------- */
  function wall() {
    var k = CR.showLive() || CR.ui['show-day'].key || Object.keys(CR.db.showday.orders)[0], o = CR.db.showday.orders[k], q = CR.queue(), safe = q.filter(function (s) { return s.alarm; }).length, crowd = CR.db.hub.crowd.filter(function (c) { return c.show === k && !c.hidden; });
    if (!o || !o.live) return html`<p class="wall-n">No running order is published.</p>`; var it = o.live.items, fly = it.filter(function (i) { return i.status === 'flying'; })[0], next = it.filter(function (i) { return i.status === 'scheduled'; });
    return html`<div class="wall-t"><span>${CR.sname(k)}, example running order</span><time class="num">${CR.clock(new Date())}</time></div><div class="wall-g"><div><p>Flying now</p><p class="wall-n">${fly ? fly.name : 'Nothing in the air'}</p><p class="wall-s">${next[0] ? 'Next at ' + next[0].time + ', ' + next[0].name : 'That was the last display'}</p>${o.live.noticeOn && o.live.notice ? html`<p class="wall-s">${o.live.notice}</p>` : ''}</div>
      <div><p>Later on</p><ol>${next.slice(1, 7).map(function (i) { return html`<li><time class="num">${i.time}</time> ${i.name}</li>`; })}</ol></div><div><p>Around the site</p><ul>${crowd.length ? crowd.map(function (c) { return html`<li><b>${c.title}</b>, ${c.status.toLowerCase()}</li>`; }) : html`<li>No crowd reports</li>`}</ul><p style="margin-top:28px">Needs me</p><ul><li>${safe ? html`<b>${CR.plural(safe, 'report')}</b> to look at` : 'No reports'}</li><li>${CR.plural(q.length - safe, 'other thing')} waiting</li></ul></div></div><p class="wall-x"><button type="button" class="link" data-act="wallFull">Fill the screen</button><button type="button" class="link" data-act="closeDialog">Close the big screen</button></p>`;
  }
  CR.acts.wall = function () { var t, s = CR.dialog({ title: 'Big screen', bare: true, cls: 'wall', scrim: 'wall-sc', body: html`<div id="wallIn">${wall()}</div>`, onClose: function () { clearInterval(t); if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen(); } }); t = setInterval(function () { var w = $('#wallIn', s); if (w && !w.contains(document.activeElement)) w.innerHTML = String(wall()); else if (w) { var c = $('time', w); if (c) c.textContent = CR.clock(new Date()); } }, 5000); };
  CR.acts.wallFull = function () { var el = $('.wall-sc'), no = function () { CR.toast('This browser will not fill the screen inside a preview. Press F11 instead'); }; try { var p = el.requestFullscreen(); if (p && p.catch) p.catch(no); } catch (e) { no(); } };

  /* ---------- the sign in screen, as a look only. It takes no real details ---------- */
  function sign(step) { return html`<div class="si"><div class="si-f"><img src="img/logo-light.webp" class="on-light" width="180" height="60" alt="UK Airshow Guide"><img src="img/logo.webp" class="on-dark" width="180" height="60" alt="UK Airshow Guide">
      ${step === 2 ? html`<h2>Enter the code from my phone</h2><form data-submit="siGo" data-step="2" autocomplete="off"><label class="fld"><span>Six numbers</span><input class="in num si-code" value="000 000" readonly autofocus></label><button type="submit" class="btn">Sign in</button><p><button type="button" class="link" data-act="siBack">Go back</button></p></form>`
      : html`<h2>Sign in to the control room</h2><form data-submit="siGo" data-step="1" autocomplete="off"><label class="fld"><span>Email address</span><input class="in" value="jack@example.com" readonly></label><label class="fld"><span>Password</span><input class="in" value="example only" readonly></label><label class="chk"><input type="checkbox" checked><span>Keep me signed in on this device</span></label><button type="submit" class="btn" autofocus>Carry on</button><p><button type="button" class="link" data-act="siHelp">I have forgotten my password</button></p></form>`}
      <p class="mute small">This is how signing in would look. It is a preview, so the boxes are filled in with example details and nothing can be typed.</p><p><a href="my-guide/index.html#signin">Members and volunteers sign in on the website</a></p><p><button type="button" class="link" data-act="closeDialog">Back to the control room</button></p></div><div class="si-p" role="img" aria-label="Hurricanes parked in front of the crowd at an airshow"></div></div>`; }
  CR.acts.signScreen = function () { CR.dialog({ title: 'Sign in screen', bare: true, cls: 'si-d', scrim: 'si-sc', body: sign(1) }); };
  CR.acts.siGo = function (d) { if (d.step === '1') { $('.si-d .dlg-body').innerHTML = String(sign(2)); var f = $('.si-code'); if (f) f.focus(); } else { CR.closeDialog(); CR.go('today'); CR.toast('Signed in, as an example'); } };
  CR.acts.siBack = function () { $('.si-d .dlg-body').innerHTML = String(sign(1)); };
  CR.acts.siHelp = function () { CR.toast('On the real site, a reset link would go to my email'); };

  /* the counts beside the new pages on the menu */
  var counts = CR.counts; CR.counts = function () { var c = counts(), x = CR.db.x, t = CR.isoDay(Date.now()); c.jobs = x.jobs.filter(function (j) { return j.who === 'jack' && j.status !== 'done' && j.due && j.due <= t; }).length + x.approvals.filter(function (a) { return a.status === 'waiting'; }).length + x.jobs.filter(function (j) { return j.status === 'check'; }).length; c.health = x.incidents.filter(function (i) { return i.open; }).length; c.access = x.dataReqs.filter(function (r) { return r.status === 'open'; }).length + x.signins.filter(function (s) { return s.odd && !s.out; }).length; return c; };
  /* automations look every minute while the page is open, and once at the start */
  function sweep() { if (!CR.db || CR.viewRole || CR.dialogOpen()) return; CR.db.x.rules.filter(function (r) { return r.on; }).reduce(function (p, r) { return p.then(function () { return CR.api('runRule', { id: r.id }); }); }, Promise.resolve()).then(function () { CR.soft(); }); }
  setTimeout(sweep, 4000); setInterval(sweep, 60000);
  CR.jumps.push({ label: 'Open the big screen', hint: 'Show day', fn: function () { CR.acts.wall(); } }, { label: 'See my alerts', hint: 'Action', fn: function () { CR.acts.alerts(); } }, { label: 'Arrange the Today page', hint: 'Action', fn: function () { CR.go('today'); CR.acts.tdArrange(); } });
})();

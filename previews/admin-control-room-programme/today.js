/* Today: everything waiting for me as flight strips racked in three bays, and the 2027 season on one line per show. */
(function () {
  'use strict';
  var CR = window.CR, html = CR.html, $ = CR.$;
  var KIND = {}; window.UP.KINDS.forEach(function (k) { KIND[k[0]] = k[1]; });

  /* The queue is worked out from the data each time, so a strip leaves as soon as its job is done anywhere in the app. */
  CR.queue = function () {
    var db = CR.db, q = [], now = Date.now();
    db.people.forEach(function (p) {
      if (p.vol && p.vol.status === 'waiting') q.push({ id: 'vol:' + p.id, bay: 'people', kind: 'Volunteer sign up', at: p.vol.since, title: p.name + ' wants to join the team',
        text: p.vol.roles.join(', ') + '. ' + p.vol.shows.map(CR.sname).join(', '), more: p.vol.applied, btns: [['Approve', 'volOn', ''], ['Approve and chat', 'volChat', 'line'], ['Not now', 'volLater', 'line']], ref: p.id });
    });
    db.threads.forEach(function (t) {
      if (!t.unread || t.closed || (t.snoozedUntil && new Date(t.snoozedUntil).getTime() > now)) return;
      var last = t.msgs[t.msgs.length - 1];
      if (t.kind === 'contact') q.push({ id: 'con:' + t.id, bay: 'people', kind: 'Contact form, ' + t.topic, at: last.at, title: t.name, text: last.body, ref: t.id,
        btns: t.email ? [['Reply by email', 'x:email', ''], ['Open', 'openThread', 'line']] : [['Mark as read', 'conRead', 'red'], ['Open', 'openThread', 'line']], sub: t.email ? '' : 'No email address was left, so I cannot reply.' });
      else q.push({ id: 'chat:' + t.id, bay: 'people', kind: t.kind === 'room' ? 'Room' : 'Chat' + (t.unread > 1 ? ', ' + t.unread + ' new' : ''), at: last.at, title: CR.threadName(t),
        text: (t.kind === 'room' ? CR.pname(last.from).split(' ')[0] + ': ' : '') + (last.body || 'Sent a photo'), ref: t.id, btns: [['Reply', 'x:reply', 'red'], ['Open chat', 'openThread', 'line']] });
    });
    db.team.work.forEach(function (w) {
      var who = CR.pname(w.memberId);
      if (w.status === 'sent') q.push({ id: 'work:' + w.id, bay: 'check', kind: 'Volunteer work, ' + KIND[w.kind].replace(/^[A-Z](?=[a-z]+( |$))/, function (c) { return c.toLowerCase(); }), at: w.at, title: w.title, text: 'From ' + who + ' for ' + window.UP.showName(db, w), more: [w.note, window.UP.stop(db, w) || (w.terms ? '' : 'The upload terms are not agreed yet, so it cannot go live.'), w.ref + '.'].filter(Boolean).join(' '), img: w.img, ref: w.id,
        btns: [['Put live', 'x:live', 'red'], ['Ask for a change', 'x:change', 'line'], ['Open it', 'workSee', 'line'], ['Say no', 'workNo', 'line']] });
      if (w.status === 'removal') q.push({ id: 'work:' + w.id, bay: 'check', kind: 'Volunteer asks to take down', at: w.at, title: w.title, text: who + ': ' + w.note, img: w.img, ref: w.id, btns: [['Take it down', 'workGone', 'red'], ['Keep it live', 'workKeep', 'line']] });
    });
    db.hub.uploads.forEach(function (u) {
      q.push({ id: 'up:' + u.id, bay: 'check', kind: 'Programme photo, ' + (u.status === 'Held' ? 'held by the check' : 'reported'), at: u.when, title: u.title, text: CR.sname(u.show) + ', from ' + CR.pname(u.by), more: u.checks || u.note, img: u.img, ref: u.id,
        btns: [['Put live', 'upLive', 'red'], ['Remove', 'upRemove', 'line']] });
    });
    db.traders.forEach(function (t) {
      if (t.status === 'pending') q.push({ id: 'tr:' + t.id, bay: 'check', kind: 'Trader application', at: t.submitted, title: t.name + ', ' + t.town, text: t.about, more: t.cat + '. Shows: ' + t.shows.map(CR.sname).join(', ') + (t.requestedPlan === 'founding' ? '. Asked to be a founding trader.' : ''), ref: t.id, btns: [['Approve', 'trOk', 'red'], ['Send back', 'x:trBack', 'line']] });
      else if (t.changes.length) q.push({ id: 'tr:' + t.id, bay: 'check', kind: 'Trader changed their listing', at: t.submitted, title: t.name, text: t.changes.map(function (c) { return c.field + ' now reads: ' + c.now; }).join(' '), more: 'It used to read: ' + t.changes[0].was, ref: t.id, btns: [['Approve changes', 'trOk', 'red'], ['Send back', 'x:trBack', 'line']] });
    });
    db.adverts.forEach(function (a) {
      if (a.stage === 'new') q.push({ id: 'ad:' + a.id, bay: 'check', kind: 'Advert booking', at: a.at, title: a.business, text: a.package + ' on ' + a.guides.map(CR.sname).join(', ') + '. ' + a.note, ref: a.id, btns: [['Accept', 'x:adAccept', 'red'], ['Decline', 'x:adDecline', 'line']] });
      if (a.stage === 'artwork') q.push({ id: 'ad:' + a.id, bay: 'check', kind: 'Advert artwork to check', at: a.at, title: a.business, text: a.package + ' on ' + a.guides.map(CR.sname).join(', '), img: a.artwork, ref: a.id, btns: [['Approve artwork', 'adArtOk', 'red'], ['Ask for changes', 'x:adArtNo', 'line']] });
    });
    db.forum.pendingPosts.forEach(function (p) { q.push({ id: 'pp:' + p.id, bay: 'check', kind: 'First post, held', at: p.when, title: p.title, text: CR.pname(p.by) + ': ' + p.body, ref: p.id, btns: [['Approve', 'ppOk', 'red'], ['Turn down', 'ppNo', 'line']] }); });
    db.forum.pendingGroups.forEach(function (g) { q.push({ id: 'pg:' + g.id, bay: 'check', kind: 'Forum group suggested', at: g.when, title: g.title, text: CR.pname(g.by) + ': ' + g.description, ref: g.id, btns: [['Approve', 'pgOk', 'red'], ['Turn down', 'pgNo', 'line']] }); });
    [['thread', db.forum.threads], ['photo', db.forum.photos], ['comment', db.forum.comments]].forEach(function (pair) {
      pair[1].forEach(function (x) {
        if (!x.reports || x.hidden) return;
        q.push({ id: 'rep:' + pair[0] + ':' + x.id, bay: 'problem', kind: 'Forum ' + pair[0] + ', ' + CR.plural(x.reports, 'report'), at: x.when || new Date(now - 36e5 * 5).toISOString(), title: x.title || 'Reply by ' + CR.pname(x.by), text: (x.body ? x.body + ' ' : 'By ' + CR.pname(x.by) + '. ') + 'Reported for: ' + x.reasons.join(', ') + '.', img: x.img, ref: x.id, itemKind: pair[0],
          btns: [['Hide it', 'repHide', 'red'], ['Keep it', 'repKeep', 'line']] });
      });
    });
    db.chatReports.forEach(function (c) { q.push({ id: 'crep:' + c.id, bay: 'problem', kind: 'Private chat, reported', at: c.at, title: c.people.map(CR.pname).join(' and '), text: CR.pname(c.reportedBy) + ' reported it: ' + c.reason, ref: c.id, btns: [['Read the report', 'crepOpen', 'red'], ['Clear it', 'crepClear', 'line']] }); });
    db.emails.forEach(function (e) { if (e.status !== 'sent') q.push({ id: 'em:' + e.id, bay: 'problem', kind: 'Email ' + ({ failed: 'did not send', held: 'held', stuck: 'stuck' })[e.status], at: e.date, title: e.title, text: (e.toJack ? 'To me. ' : 'To ' + e.toEmail + '. ') + e.error, ref: e.id, btns: [['Send again', 'emAgain', 'red']] }); });
    db.adverts.forEach(function (a) {
      if (a.stage !== 'approved' || !a.endsOn || a.renewAsked) return; var left = Math.ceil((new Date(a.endsOn).getTime() - now) / 864e5);
      if (left <= 14) q.push({ id: 'renew:' + a.id, bay: 'soon', kind: 'Advert ends in ' + CR.plural(left, 'day'), at: new Date(now - 36e5).toISOString(), title: a.business, text: a.package + ' on ' + a.guides.map(CR.sname).join(', ') + ' ends on ' + CR.date(a.endsOn) + '. Ask now if they want another year.', ref: a.id, btns: [['Ask about renewing', 'adRenew', 'red']] });
    });
    db.shows.forEach(function (s) { s.events.forEach(function (e) {
      var left = Math.ceil((new Date(e.start + 'T00:00:00').getTime() - now) / 864e5);
      if (left >= 0 && left <= 21) q.push({ id: 'show:' + s.key + e.start, bay: 'soon', kind: 'Show in ' + CR.plural(left, 'day'), at: new Date(now - 36e5).toISOString(), title: e.name, text: e.text + ' at ' + s.venue + '. Check the facts and get the running order ready.', ref: s.key, btns: [['Check the facts', 'showFacts', 'red'], ['Show Day', 'showDay', 'line']] });
    }); });
    var b = db.site.banner; if (b.on && b.endsAt && new Date(b.endsAt).getTime() - now < 2 * 864e5) q.push({ id: 'banner', bay: 'soon', kind: 'Site banner ends soon', at: new Date(now - 36e5).toISOString(), title: b.text, text: 'It comes down by itself on ' + CR.day(b.endsAt) + ' at ' + CR.clock(b.endsAt) + '.', ref: '', btns: [['Open the banner', 'goBanner', 'red']] });
    var po = db.putOff || {};
    q = q.filter(function (s) { return !(po[s.id] && new Date(po[s.id].until).getTime() > now); });
    /* red means a report or a take down, nothing else. Safety reports sort above emails. */
    q.forEach(function (s) {
      s.alarm = /^(rep|crep):/.test(s.id);
      s.btns = s.btns.map(function (b) { return [b[0], b[1], b[2] === 'red' ? (s.alarm || b[1] === 'workGone' ? 'red' : '') : b[2]]; });
    });
    var BO = { problem: 0, people: 1, check: 2, soon: 3 };
    q.sort(function (a, b) { return BO[a.bay] - BO[b.bay] || (b.alarm ? 1 : 0) - (a.alarm ? 1 : 0) || new Date(a.at) - new Date(b.at); });
    return q;
  };
  /* things I have put off, and chats I snoozed, each with the time it comes back */
  CR.putOffList = function () {
    var db = CR.db, now = Date.now(), l = [], po = db.putOff || {};
    Object.keys(po).forEach(function (id) { if (po[id] && new Date(po[id].until).getTime() > now) l.push({ id: id, title: po[id].title, until: po[id].until, what: 'strip' }); });
    db.threads.forEach(function (t) { if (!t.closed && t.snoozedUntil && new Date(t.snoozedUntil).getTime() > now) l.push({ id: t.id, title: 'Chat with ' + CR.threadName(t), until: t.snoozedUntil, what: 'chat' }); });
    return l.sort(function (a, b) { return new Date(a.until) - new Date(b.until); });
  };

  function expanded(s, mode) {
    var f = function (label, name, ph, submit, rows) {
      return html`<form class="strip-x" data-submit="qForm" data-id="${s.id}" data-do="${mode}"><label for="sx-${s.id}">${label}</label>
        ${rows === 1 ? html`<input class="in" id="sx-${s.id}" name="${name}" placeholder="${ph}" value="${mode === 'live' ? window.UP.showName(CR.db, CR.db.team.work.filter(function (w) { return w.id === s.ref; })[0]) : ''}" autocomplete="off" data-safe>` : html`<textarea class="in" id="sx-${s.id}" name="${name}" rows="3" placeholder="${ph}" data-keep data-safe></textarea>`}
        <p class="err-msg" role="alert" hidden></p>
        <div class="btns" style="margin-top:8px"><button class="btn" type="submit">${submit}</button><button class="btn line" type="button" data-act="qClose">Cancel</button></div></form>`;
    };
    if (mode === 'more') return html`<div class="strip-x">${s.img ? html`<img src="${s.img}" alt="">` : ''}${s.more ? html`<blockquote>${s.more}</blockquote>` : ''}</div>`;
    if (mode === 'reply') return f('My reply to ' + s.title, 'body', 'Write a reply', 'Send reply');
    if (mode === 'live') return f('Which page does it go on?', 'page', 'The page name', 'Put it live', 1);
    if (mode === 'change') return f('What should change? They see this note in their hub.', 'note', 'A short, friendly note', 'Ask for the change');
    if (mode === 'trBack') return f('What should they change? This goes to them by email.', 'note', 'A short note', 'Send it back');
    if (mode === 'adAccept') return f('Price for 12 months, in pounds', 'amount', 'For example 120', 'Accept and send the agreement', 1);
    if (mode === 'adDecline') return f('Why not? This goes to them by email.', 'note', 'A short note', 'Decline');
    if (mode === 'adArtNo') return f('What should change in the artwork?', 'note', 'A short note', 'Ask for new artwork');
    if (mode === 'email') {
      var t = CR.db.threads.filter(function (x) { return x.id === s.ref; })[0];
      return html`<div class="strip-x"><p style="margin-bottom:8px">${t.name} has no account, so my reply goes by email from my own email app. Nothing is sent from here.</p>
        <label for="sx-${s.id}">My reply</label><textarea class="in" id="sx-${s.id}" rows="4" data-keep data-safe placeholder="Write the reply, then open my email app or copy it">Hi ${t.name.split(' ')[0]},\n\n</textarea>
        <p class="small" style="margin:8px 0">It goes to ${t.email}</p>
        <div class="btns"><a class="btn" href="mailto:${t.email}" data-act="mailHref" data-from="sx-${s.id}" data-to="${t.email}" data-subject="Re: ${t.topic}">Open in my email app</a><button class="btn line" type="button" data-act="copyFrom" data-from="sx-${s.id}">Copy reply</button><button class="btn line" type="button" data-act="q" data-id="${s.id}" data-do="conDone">Mark as replied</button><button class="btn line" type="button" data-act="qClose">Cancel</button></div></div>`;
    }
    return '';
  }
  function buttons(s, extra) {
    return html`<div class="strip-a">${s.btns.map(function (b) {
      return b[1].indexOf('x:') === 0 ? html`<button type="button" class="btn ${b[2]}" data-act="qOpen" data-id="${s.id}" data-mode="${b[1].slice(2)}">${b[0]}</button>` : html`<button type="button" class="btn ${b[2]}" data-act="q" data-id="${s.id}" data-do="${b[1]}">${b[0]}</button>`; })}${extra || ''}</div>`;
  }
  function later(s) {
    return s.bay === 'soon' ? '' : html`<span class="strip-l"><button type="button" class="link" data-act="qLater" data-id="${s.id}" aria-haspopup="menu">Later</button>${/^safe:/.test(s.id) ? '' : html`<button type="button" class="link" data-act="qGive" data-id="${s.id}">${s.with ? 'See the job' : 'Give to someone'}</button>`}</span>`;
  }
  /* one row: what it is, how long it has waited, the usual answer and a menu for the rest */
  function strip(s) {
    var w = CR.wait(s.at), u = CR.ui.today, open = u.open, inPanel = u.panel === s.id, mode = !inPanel && open && open.id === s.id ? open.mode : '', b = s.btns[0], x = b[1].indexOf('x:') === 0;
    return html`<li class="strip rw ${inPanel ? 'cur' : ''} ${s.img ? 'has-img' : ''}" id="strip-${s.id}">
      ${u.pick ? html`<label class="chk tick"><input type="checkbox" data-change="tdTick" data-id="${s.id}" ${u.pick[s.id] ? CR.raw('checked') : ''}><span class="sr">Choose ${s.title}</span></label>` : ''}
      <div class="strip-m"><p class="strip-k ${s.alarm || /^em:/.test(s.id) ? 'bad' : ''}">${s.kind}${s.with ? '. With ' + CR.mate(s.with).replace(/^Me$/, 'me') : ''}</p>
        <h4><button type="button" class="link" data-act="qPanel" data-id="${s.id}" aria-label="Open ${s.title}">${s.title}</button></h4>
        <p class="clip">${s.text}</p>${s.sub ? html`<p class="rw-s">${s.sub}</p>` : ''}</div>
      ${s.img ? html`<img class="rw-i" src="${s.img}" alt="">` : ''}
      <p class="strip-w ${s.late ? 'bad' : ''}" title="Waiting since ${CR.day(s.at)} ${CR.clock(s.at)}">${s.bay === 'soon' ? '' : w[0] + ' ' + w[1]}${s.late ? html`<span>Late</span>` : ''}</p>
      <div class="strip-a">${x ? html`<button type="button" class="btn ${b[2]}" data-act="qOpen" data-id="${s.id}" data-mode="${b[1].slice(2)}" aria-expanded="${mode ? 'true' : 'false'}">${b[0]}</button>` : html`<button type="button" class="btn ${b[2]}" data-act="q" data-id="${s.id}" data-do="${b[1]}">${b[0]}</button>`}<button type="button" class="link rw-m" data-act="qMenu" data-id="${s.id}" aria-haspopup="menu" aria-label="More for ${s.title}">More</button></div>
      ${mode ? html`<div class="rw-x">${expanded(s, mode)}</div>` : ''}</li>`;
  }
  /* who a strip is about, so the panel can show their card and our chat */
  function personOf(s) {
    var db = CR.db, p = s.id.split(':'), one = function (l) { return l.filter(function (x) { return x.id === s.ref; })[0] || {}; }, th;
    switch (p[0]) {
      case 'vol': case 'ask': case 'safe': return s.ref || '';
      case 'chat': th = one(db.threads); return th.kind === 'dm' ? th.personId : '';
      case 'work': return one(db.team.work).memberId;
      case 'up': return one(db.hub.uploads).by;
      case 'tr': return one(db.traders).memberId;
      case 'pp': return one(db.forum.pendingPosts).by;
      case 'pg': return one(db.forum.pendingGroups).by;
      case 'rep': return one(db.forum[p[1] === 'thread' ? 'threads' : p[1] === 'photo' ? 'photos' : 'comments']).by;
      case 'crep': var c = one(db.chatReports); return (c.people || []).filter(function (id) { return id !== c.reportedBy; })[0];
    }
    return '';
  }
  function panel(q) {
    var u = CR.ui.today, i = q.map(function (s) { return s.id; }).indexOf(u.panel); if (i < 0) return '';
    var s = q[i], open = u.open, mode = open && open.id === s.id ? open.mode : '', pid = personOf(s), p = pid ? CR.person(pid) : null;
    var th = p ? CR.db.threads.filter(function (x) { return x.kind === 'dm' && x.personId === p.id; })[0] : /^chat:/.test(s.id) ? CR.db.threads.filter(function (x) { return x.id === s.ref; })[0] : null;
    var msgs = th ? th.msgs.filter(function (m) { return !m.note; }).slice(-5) : [], can = p ? CR.canReceive({ personId: p.id }) : th ? CR.canReceive({ thread: th }) : null;
    var hist = p ? CR.db.log.filter(function (l) { return l.text.indexOf(p.name) > -1; }).slice(0, 5) : [];
    return html`<aside class="tp" id="todayPanel" aria-label="${s.title}">
      <div class="tp-h"><span class="small mute">${i + 1} of ${q.length}</span><span class="btns" style="flex-wrap:nowrap"><button type="button" class="btn line sm" data-act="qStep" data-by="-1" ${i ? '' : CR.raw('disabled')}>Previous</button><button type="button" class="btn line sm" data-act="qStep" data-by="1" ${i < q.length - 1 ? '' : CR.raw('disabled')}>Next</button><button type="button" class="btn line sm" data-act="qPanel" data-id="">Close</button></span></div>
      <p class="small ${/^em:/.test(s.id) ? 'bad' : 'mute'}">${s.kind}. Waiting since ${CR.day(s.at).replace(/^(Today|Yesterday)/, function (x) { return x.toLowerCase(); })} at ${CR.clock(s.at)}</p>
      <h3 tabindex="-1" id="tpTitle">${s.title}</h3><p>${s.text}</p>${s.sub ? html`<p><i>${s.sub}</i></p>` : ''}
      ${s.img ? html`<img class="full" src="${s.img}" alt="The photo sent with this">` : ''}${s.more ? html`<p class="card-note" style="margin-top:8px">${s.more}</p>` : ''}
      ${s.alarm ? html`<p class="note-box warn" style="margin-top:10px">Replying to someone here does not close the report. Use the buttons below when I have decided.</p>` : ''}
      <div class="strip" style="display:block;margin-top:12px;box-shadow:none"><div class="strip-m">${mode && mode !== 'more' ? expanded(s, mode) : buttons(s, later(s))}</div></div>
      ${p ? html`<h4>About ${p.name}</h4>${CR.personFacts(p)}<p style="margin-top:8px"><button type="button" class="btn line sm" data-act="openPerson" data-id="${p.id}">Open full profile</button></p>` : ''}
      ${th || p ? html`<h4>${p ? 'Our chat' : 'The room'}</h4>${msgs.length ? html`<div class="msgs">${msgs.map(function (m) { return html`<div class="msg ${m.from === 'me' ? 'me' : ''} ${m.failed ? 'failed' : ''}"><div class="msg-b">${m.img ? html`<img src="${m.img}" alt="Photo">` : ''}${m.body}</div><span class="msg-f"><span>${m.from === 'me' ? 'Me' : CR.pname(m.from).split(' ')[0]}, ${CR.when(m.at)}${m.failed ? ', not sent' : ''}</span></span></div>`; })}</div>` : html`<p class="small mute">We have not chatted yet.</p>`}
        ${can && can.ok ? html`<form data-submit="tpReply" data-person="${p ? p.id : ''}" data-thread="${th ? th.id : ''}"><label class="fld"><span class="sr">Message</span><textarea class="in" name="body" id="tpBox" rows="2" data-keep placeholder="Write to ${p ? p.first : 'the room'}"></textarea></label><p class="err-msg" role="alert" hidden></p><div class="btns"><button class="btn" type="submit">Send</button>${th ? html`<button type="button" class="btn line" data-act="openThreadBtn" data-id="${th.id}">Open the whole chat</button>` : ''}</div></form>` : can ? html`<p class="small bad">${can.why}</p>` : ''}` : ''}
      ${hist.length ? html`<h4>What I have done before</h4><ul class="small">${hist.map(function (l) { return html`<li style="padding:4px 0;border-bottom:1px solid var(--rule-2)">${l.text} <span class="mute">${CR.ago(l.at)}</span></li>`; })}</ul>` : ''}
    </aside>`;
  }
  var SEC = { problem: 'Reports and problems', people: 'People waiting on me', check: 'Ready for my decision', soon: 'Coming up' };
  function group(key, q, all) {
    var l = q.filter(function (s) { return s.bay === key; }); if (!l.length) return '';
    var u = CR.ui.today, ids = l.map(function (s) { return s.id; }), show = all ? l.length : Math.max(3, ids.indexOf(u.panel) + 1, u.open ? ids.indexOf(u.open.id) + 1 : 0);
    return html`<section class="bay" id="bay-${key}" aria-label="${SEC[key]}">${all ? '' : html`<div class="bay-h"><h3>${SEC[key]}</h3>${l.length > show ? html`<button type="button" class="link" data-act="qTab" data-key="${key}">See all ${l.length}</button>` : ''}</div>`}<ol class="bay-rest">${l.slice(0, show).map(strip)}</ol></section>`;
  }
  function offBay() {
    var l = CR.putOffList();
    return l.length ? html`<section class="bay bay-off" aria-label="Put off for now"><ol class="bay-rest">${l.map(function (x) {
      return html`<li class="strip rw k-off"><div class="strip-m"><p class="strip-k">Comes back ${CR.day(x.until).replace(/^(Today|Tomorrow)/, function (w) { return w.toLowerCase(); })} at ${CR.clock(x.until)}</p><h4>${x.title}</h4></div>
        <div class="strip-a"><button type="button" class="btn" data-act="qBack" data-id="${x.id}" data-what="${x.what}" data-title="${x.title}">Bring it back</button></div></li>`; })}</ol></section>` : html`<p class="bay-empty">Nothing is put off.</p>`;
  }
  /* when the site is not in its normal state, for the Good to know box */
  function stateBits() {
    var s = CR.db.site, bits = [], sw = { signups: 'New sign ups are', forumPosting: 'Forum posting is', volunteerSignup: 'Volunteer sign up is', traderPayments: 'Trader payments are', chat: 'Chat is' };
    if (s.banner.on) bits.push(['The site banner is showing' + (s.banner.endsAt ? ' until ' + CR.day(s.banner.endsAt) + ' ' + CR.clock(s.banner.endsAt) : ''), 'banner']);
    Object.keys(sw).forEach(function (k) { if (!s.switches[k]) bits.push([sw[k] + ' switched off', 'switches']); });
    Object.keys(CR.db.showday.orders).forEach(function (k) { var o = CR.db.showday.orders[k]; if (o.live && o.live.items.some(function (i) { return i.status === 'flying'; })) bits.push(['Show Day is live for ' + CR.sname(k) + ' (example)', 'showday:' + k]); });
    return bits.map(function (b) { return html`<li><button type="button" class="link" data-act="stateGo" data-to="${b[1]}">${b[0]}</button></li>`; });
  }

  /* ---------- the season ---------- */
  var S0 = Date.UTC(2027, 4, 1), SPAN = 184; /* 1 May to 31 October 2027 */
  function pos(iso) { var p = iso.split('-'); return (Date.UTC(+p[0], +p[1] - 1, +p[2]) - S0) / 864e5; }
  function dates() { var all = []; CR.db.shows.forEach(function (s) { s.events.forEach(function (e) { all.push({ s: s, e: e }); }); }); return all.sort(function (a, b) { return pos(a.e.start) - pos(b.e.start); }); }
  function nextShows() {
    var all = dates(), today = CR.isoDay(Date.now()), l = all.filter(function (x) { return (x.e.end || x.e.start) >= today; }).slice(0, 5), days = l[0] ? Math.ceil((new Date(l[0].e.start + 'T00:00:00').getTime() - Date.now()) / 864e5) : 0, M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return html`<section class="tb nx"><header><h2>Next shows</h2>${days > 0 ? html`<p>${CR.plural(days, 'day')} to go</p>` : ''}</header><ol>${l.map(function (x) { return html`<li><time datetime="${x.e.start}"><b>${+x.e.start.slice(8)}</b>${M[+x.e.start.slice(5, 7) - 1]}</time><div><button type="button" class="link plain" data-act="seasonShow" data-key="${x.s.key}">${x.e.name}</button><span>${x.s.venue}</span></div></li>`; })}</ol>
      <footer><button type="button" class="link" data-act="tdSeason" aria-expanded="${CR.ui.today.season ? 'true' : 'false'}">${CR.ui.today.season ? 'Hide the full season' : 'See all ' + all.length + ' dates'}</button></footer></section>`;
  }
  function season() {
    var shows = CR.db.shows.slice().sort(function (a, b) { return (a.events[0] ? pos(a.events[0].start) : 999) - (b.events[0] ? pos(b.events[0].start) : 999); });
    var all = []; shows.forEach(function (s) { s.events.forEach(function (e) { all.push({ s: s, e: e }); }); });
    all.sort(function (a, b) { return pos(a.e.start) - pos(b.e.start); });
    var first = all[0], days = first ? Math.ceil((new Date(first.e.start + 'T00:00:00').getTime() - Date.now()) / 864e5) : 0;
    return html`<section class="tb full-s" id="season"><header><h2 tabindex="-1" id="seasonT">The 2027 season</h2><p>${all.length} dates across ${shows.length} featured shows${days > 0 ? html`. ${days} days until ${first.s.short} opens it on ${first.e.text.replace(' 2027', '')}` : ''}.</p></header>
      <div class="diary">${[5, 6, 7, 8, 9, 10].map(function (m) { var l = all.filter(function (x) { return +x.e.start.split('-')[1] === m; }); return l.length ? html`<section><h3>${['May', 'June', 'July', 'August', 'September', 'October'][m - 5]}</h3><ol>${l.map(function (x) { return html`<li><time datetime="${x.e.start}">${+x.e.start.split('-')[2]}</time><div><button type="button" class="link plain" data-act="seasonShow" data-key="${x.s.key}">${x.e.name}</button><span>${x.e.text.replace(' 2027', '')}, ${x.s.venue}</span></div></li>`; })}</ol></section>` : ''; })}
        ${shows.some(function (s) { return !s.events.length; }) ? html`<section><h3>No date yet</h3><ol class="undated">${shows.filter(function (s) { return !s.events.length; }).map(function (s) { return html`<li><div><button type="button" class="link plain" data-act="seasonShow" data-key="${s.key}">${s.name}</button><span>We are awaiting official confirmation. As soon as it is available, this will be updated.</span></div></li>`; })}</ol></section>` : ''}</div>
      <p class="small mute full-n">Dates come from the calendar page, each with its official link. Pick a show to see its facts and sources.</p></section>`;
  }

  CR.area('today', {
    title: 'Today',
    render: function () {
      var u = CR.ui.today, L = CR.db.x.layout, q = CR.queue().filter(function (s) { return !u.late || s.late; }), n = q.length, order = L.order.filter(function (k) { return L.off.indexOf(k) < 0; }), cleared = u.cleared || 0, off = CR.putOffList().length, cnt = function (k) { return q.filter(function (s) { return s.bay === k; }).length; };
      if (u.panel && !q.some(function (s) { return s.id === u.panel; })) u.panel = '';
      var keys = order.filter(function (k) { return SEC[k]; }).concat(['soon']), todo = keys.reduce(function (a, k) { return a + cnt(k); }, 0);
      var tabs = [['', 'Everything', todo]].concat(keys.map(function (k) { return [k, { problem: 'Reports', people: 'People', check: 'Decisions', soon: 'Coming up' }[k], cnt(k)]; })).concat([['off', 'Put off', off]]).filter(function (t) { return !t[0] || t[2]; });
      if (u.tab && !tabs.some(function (t) { return t[0] === u.tab; })) u.tab = '';
      var body = u.tab === 'off' ? offBay() : u.tab ? group(u.tab, q, true) : keys.map(function (k) { return group(k, q); });
      return html`${u.panel ? '' : CR.todayTop(q)}<div class="td ${u.panel ? 'with-panel' : ''}"><section class="tb board" aria-label="Needs me">
        <header class="board-h"><h2>${todo ? CR.plural(todo, u.late ? 'late thing needs me' : 'thing needs me', u.late ? 'late things need me' : 'things need me') : 'Nothing needs me'}</h2>${CR.todayTools()}</header>
        <nav class="jump" aria-label="Show">${tabs.map(function (t) { return html`<button type="button" data-act="qTab" data-key="${t[0]}" aria-pressed="${(u.tab || '') === t[0] ? 'true' : 'false'}">${t[1]}<span>${t[2]}</span></button>`; })}</nav>
        ${CR.pickBar(q)}<div class="bays">${todo || u.tab ? body : html`<p class="bay-empty">Nothing is waiting. All clear.</p>`}</div>
        <footer class="board-f"><span>Cleared this visit: <b class="num">${cleared}</b></span><button type="button" class="link" data-act="goLog">See everything I have done</button></footer>
      </section>${u.panel ? panel(q) : html`<aside class="rail" aria-label="Good to know"><section class="tb gk"><header><h2>Good to know</h2></header><ul>${CR.todayNotes(q)}${stateBits()}</ul></section>${order.indexOf('season') > -1 ? nextShows() : ''}</aside>`}</div>
      ${order.indexOf('season') > -1 && u.season && !u.panel ? season() : ''}`;
    },
    esc: function () { if (CR.ui.today.panel) CR.acts.qPanel({ id: '' }); }
  });
  CR.acts.qPanel = function (d) {
    var u = CR.ui.today, was = u.panel; u.panel = d.id; u.open = null; CR.render();
    if (d.id) { var h = document.getElementById('tpTitle'); if (h) h.focus({ preventScroll: true }); var pn = document.getElementById('todayPanel'); if (pn && window.innerWidth <= 1180) window.scrollTo(0, 0); else { var st = document.getElementById('strip-' + d.id); if (st && st.scrollIntoView) st.scrollIntoView({ block: 'nearest' }); } }
    else if (was) { var b = document.querySelector('#strip-' + (window.CSS && CSS.escape ? CSS.escape(was) : was) + ' h4 .link'); if (b) b.focus(); }
  };
  CR.acts.qStep = function (d) { var q = CR.queue(), i = q.map(function (s) { return s.id; }).indexOf(CR.ui.today.panel), nx = q[i + +d.by]; if (nx) CR.acts.qPanel({ id: nx.id }); };
  CR.acts.qTab = function (d) { var u = CR.ui.today; u.tab = d.key; u.open = null; CR.render(); var b = document.querySelector('.jump [data-key="' + d.key + '"]'), t = document.querySelector('.jump'); if (b) b.focus({ preventScroll: true }); if (t && t.getBoundingClientRect().top < 0) window.scrollTo(0, t.getBoundingClientRect().top + window.scrollY - 80); };
  CR.acts.tdSeason = function () { var u = CR.ui.today; u.season = !u.season; CR.render(); if (u.season) { var h = document.getElementById('seasonT'); window.scrollTo(0, h.getBoundingClientRect().top + window.scrollY - 90); h.focus({ preventScroll: true }); } };
  /* everything else I can do with one item */
  CR.acts.qMenu = function (d, el) {
    var s = CR.queue().filter(function (x) { return x.id === d.id; })[0]; if (!s) return;
    CR.menu(el, s.btns.slice(1).map(function (b) { return { label: b[0], fn: function () { if (b[1].indexOf('x:') === 0) CR.acts.qOpen({ id: s.id, mode: b[1].slice(2) }); else doStrip(s.id, b[1]); } }; }).concat([{ label: 'See the details', fn: function () { CR.acts.qPanel({ id: s.id }); } }, { label: 'Put it off', fn: function () { setTimeout(function () { CR.acts.qLater({ id: s.id }, document.querySelector('[data-act="qMenu"][data-id="' + s.id + '"]') || el); }, 0); } }], /^safe:/.test(s.id) ? [] : [{ label: s.with ? 'See the job' : 'Give it to someone', fn: function () { CR.acts.qGive({ id: s.id }); } }]));
  };
  CR.acts.mailHref = function (d, el) { var box = document.getElementById(d.from); el.href = 'mailto:' + d.to + '?subject=' + encodeURIComponent(d.subject) + '&body=' + encodeURIComponent(box ? box.value : ''); };
  CR.acts.tpReply = function (d, form) {
    var f = CR.form(form), th = d.thread ? CR.db.threads.filter(function (x) { return x.id === d.thread; })[0] : null, room = th && th.kind === 'room';
    CR.api(room ? 'roomMessage' : 'message', room ? { roomId: th.id, body: f.body } : { memberId: d.person, body: f.body }).then(function (r) {
      if (!r.ok) { var e = $('.err-msg', form); e.hidden = false; e.textContent = r.error; return; }
      var box = document.getElementById('tpBox'); if (box) box.value = '';
      CR.api('chatState', { id: r.data.threadId, unread: false }).then(function () { CR.toast('Sent'); CR.render(); if (CR.expectReply) CR.expectReply(r.data.threadId, f.body); });
    });
  };
  CR.acts.goLog = function () { CR.go('log'); };
  CR.acts.stateGo = function (d) { if (d.to.indexOf('showday:') === 0) { CR.ui['show-day'].key = d.to.slice(8); CR.go('show-day'); } else { CR.ui.website.tab = d.to; CR.go('website'); } };
  CR.acts.qLater = function (d, el) {
    var s = CR.queue().filter(function (x) { return x.id === d.id; })[0]; if (!s) return;
    CR.menu(el, CR.snoozeItems(function (iso, say) { CR.run('putOff', { id: s.id, until: iso, title: s.title }, say); }).concat([{ label: s.with ? 'See the job' : 'Give it to someone', sub: s.with ? 'With ' + CR.mate(s.with).replace(/^Me$/, 'me') : 'Makes a team job', fn: function () { CR.acts.qGive({ id: s.id }); } }]));
  };
  CR.acts.qBack = function (d) { if (d.what === 'chat') CR.run('chatState', { id: d.id, snoozedUntil: null }, 'Back on the board'); else CR.run('putOff', { id: d.id, until: null, title: d.title }, 'Back on the board'); };
  CR.acts.seasonShow = function (d) { CR.ui.shows.key = d.key; CR.go('shows'); };
  CR.acts.qOpen = function (d) { if (d.mode === 'more' && window.innerWidth > 1180 && !CR.ui.today.panel) { /* More opens the full item beside the board */ CR.acts.qPanel({ id: d.id }); return; } var o = CR.ui.today.open; CR.ui.today.open = o && o.id === d.id && o.mode === d.mode ? null : { id: d.id, mode: d.mode }; CR.render(); var f = document.getElementById('sx-' + d.id); if (f && CR.ui.today.open) { f.focus(); if (f.setSelectionRange && f.tagName === 'TEXTAREA') f.setSelectionRange(f.value.length, f.value.length); } };
  CR.acts.qClose = function () { CR.ui.today.open = null; CR.render(); };
  CR.acts.copyFrom = function (d) {
    var el = document.getElementById(d.from), text = el ? el.value : '';
    if (!text.trim()) { CR.toast('Write the reply first', { bad: true }); return; }
    var ok = function () { CR.toast('Reply copied. Paste it into my email app'); }, manual = function () { el.focus(); el.select(); CR.toast('Press Ctrl C to copy the reply'); };
    try { navigator.clipboard.writeText(text).then(ok, manual); } catch (e) { manual(); }
  };

  /* what each strip button does: [action, payload] */
  function job(s, what, f) {
    switch (what) {
      case 'volOn': case 'volChat': return ['vol', { id: s.ref, a: 'on' }];
      case 'adRenew': return ['renewAdvert', { id: s.ref }];
      case 'volLater': return ['vol', { id: s.ref, a: 'later' }];
      case 'reply': return CR.db.threads.filter(function (t) { return t.id === s.ref; })[0].kind === 'room' ? ['roomMessage', { roomId: s.ref, body: f.body }, 'Reply sent'] : ['message', { memberId: CR.db.threads.filter(function (t) { return t.id === s.ref; })[0].personId, body: f.body }, 'Reply sent'];
      case 'conRead': return ['chatState', { id: s.ref, closed: true }, 'Marked as read'];
      case 'conDone': return ['replied', { id: s.ref, box: 'contact' }, 'Marked as replied'];
      case 'live': return ['decide', { id: s.ref, a: 'live', page: f.page }];
      case 'change': return ['decide', { id: s.ref, a: 'change', note: f.note }];
      case 'workNo': return ['decide', { id: s.ref, a: 'no' }];
      case 'workGone': return ['decide', { id: s.ref, a: 'gone' }];
      case 'workKeep': return ['decide', { id: s.ref, a: 'keep' }];
      case 'upLive': return ['upload', { id: s.ref, a: 'live' }];
      case 'upRemove': return ['upload', { id: s.ref, a: 'remove' }];
      case 'trOk': return ['approveTrader', { id: s.ref }];
      case 'trBack': return ['sendBackTrader', { id: s.ref, note: f.note }];
      case 'adAccept': return ['acceptAdvert', { id: s.ref, amount: f.amount }];
      case 'adDecline': return ['declineAdvert', { id: s.ref, note: f.note }];
      case 'adArtOk': return ['approveArtwork', { id: s.ref }];
      case 'adArtNo': return ['askForChanges', { id: s.ref, note: f.note }];
      case 'ppOk': return ['forumAction', { action: 'approvePost', id: s.ref }, 'Approved. It is live in the forum'];
      case 'ppNo': return ['forumAction', { action: 'rejectPost', id: s.ref }, 'Turned down'];
      case 'pgOk': return ['forumAction', { action: 'approveGroup', id: s.ref }, 'Group approved'];
      case 'pgNo': return ['forumAction', { action: 'rejectGroup', id: s.ref }, 'Group turned down'];
      case 'repHide': return ['hideItem', { kind: s.itemKind, id: s.ref }, 'Hidden from the forum'];
      case 'repKeep': return ['clearReports', { kind: s.itemKind, id: s.ref }, 'Kept, and the reports are cleared'];
      case 'crepClear': return ['clearChat', { chatId: s.ref }, 'Report cleared'];
      case 'emAgain': return ['resendEmail', { id: s.ref }];
    }
    return null;
  }
  function doStrip(id, what, f, form) {
    var s = CR.queue().filter(function (x) { return x.id === id; })[0]; if (!s) { CR.render(); return; }
    if (what === 'openThread') { CR.openThread(s.ref); return; }
    if (what === 'workSee') { CR.acts.workSee({ id: s.ref }); return; }
    if (what === 'chatPerson') { CR.chatWith(s.ref); return; }
    if (what === 'crepOpen') { CR.openReport(s.ref); return; }
    if (what === 'showFacts') { CR.ui.shows.key = s.ref; CR.go('shows'); return; }
    if (what === 'showDay') { CR.ui['show-day'].key = s.ref; CR.go('show-day'); return; }
    if (what === 'goBanner') { CR.ui.website.tab = 'banner'; CR.go('website'); return; }
    var j = job(s, what, f || {}); if (!j) return;
    var el = document.getElementById('strip-' + id), sibs = [].slice.call(document.querySelectorAll('.bays .strip')), nextEl = el && (sibs[sibs.indexOf(el) + 1] || sibs[sibs.indexOf(el) - 1]), nextId = nextEl ? nextEl.id : '';
    var q0 = CR.queue(), i0 = q0.map(function (x) { return x.id; }).indexOf(id), after0 = (q0[i0 + 1] || q0[i0 - 1] || {}).id || '', inPanel = CR.ui.today.panel === id;
    CR.api(j[0], j[1]).then(function (r) {
      if (!r.ok) { var em = form && $('.err-msg', form); if (em) { em.hidden = false; em.textContent = r.error; } else CR.toast(r.error, { bad: true }); return; }
      var after = what === 'reply' ? CR.api('chatState', { id: s.ref, unread: false }) : Promise.resolve();
      after.then(function () {
        var gone = !CR.queue().some(function (x) { return x.id === id; });
        var finish = function () {
          CR.ui.today.open = null; if (gone) CR.ui.today.cleared = (CR.ui.today.cleared || 0) + 1;
          if (gone && inPanel) CR.ui.today.panel = after0;
          if (what === 'reply' && CR.expectReply) CR.expectReply(r.data.threadId, f.body);
          var undo = r.undo && what !== 'reply' ? { undo: function () { CR.ui.today.cleared = Math.max(0, (CR.ui.today.cleared || 1) - 1); CR.undo(r.logId); } } : null;
          CR.toast(j[2] || r.data.msg || 'Done', undo);
          if (what === 'volChat') { CR.chatWelcome(s.ref); return; }
          CR.render();
          if (inPanel) { var h = document.getElementById('tpTitle'); if (h) h.focus({ preventScroll: true }); return; }
          var nx = nextId && document.getElementById(nextId), nb = nx && nx.querySelector('.strip-a .btn'); if (nb) nb.focus({ preventScroll: true });
        };
        if (el && gone && !inPanel && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) { el.classList.add('go'); setTimeout(finish, 300); } else finish();
      });
    });
  }
  CR.acts.q = function (d) { doStrip(d.id, d.do); };
  CR.acts.qForm = function (d, form) { doStrip(d.id, d.do, CR.form(form), form); };
})();

/* Airshow Hub: trips by show, trip groups, crowd reports, programme photos to check, and notices to members. */
(function () {
  'use strict';
  var CR = window.CR, html = CR.html, $ = CR.$;
  function trips() {
    var tally = CR.db.shows.map(function (s) { return [s, CR.db.people.filter(function (p) { return p.trips.indexOf(s.key) > -1; })]; }).sort(function (a, b) { return b[1].length - a[1].length; }), max = Math.max(1, tally[0][1].length);
    return html`<p class="lede">How many members have each show in their hub. Message the people going to a show from its row.</p><ul class="bars">${tally.map(function (t) { return html`<li><span>${t[0].name}</span><i style="width:${Math.max(2, t[1].length / max * 100)}%"></i><b>${t[1].length}</b>${t[1].length ? html`<button type="button" class="btn line sm" data-act="messageMany" data-ids="${t[1].map(function (p) { return p.id; }).join(',')}" aria-label="Message the ${t[1].length} going to ${t[0].name}">Message</button>` : html`<span></span>`}</li>`; })}</ul>`;
  }
  function groups() {
    return html`<p class="lede">Groups members made to travel together. I can only read and write in a group's room if I am a member of it.</p><ul class="rows">${CR.db.hub.tripGroups.map(function (g) { return html`<li class="rowx"><div><h3>${g.title}</h3><p>${CR.sname(g.show)}. ${g.members.map(CR.pname).join(', ')}. Made ${CR.ago(g.when)}</p></div>
      <div class="btns">${g.mine && g.room ? html`<button type="button" class="btn" data-act="openThreadBtn" data-id="${g.room}">Open the room</button>` : html`<span class="small mute">I am not in this group</span>`}<button type="button" class="btn line" data-act="messageMany" data-ids="${g.members.join(',')}">Message members</button></div></li>`; })}</ul>`;
  }
  function crowd() {
    return html`<p class="lede">What members report on the day, such as queues. These are example reports. Hide one if it is wrong or spam.</p><ul class="rows">${CR.db.hub.crowd.map(function (c) { return html`<li class="rowx"><div><h3>${c.title}</h3><p>${CR.sname(c.show)}, ${c.place}. ${c.status}. Confirmed by ${c.confirms}. From ${CR.pname(c.by)}, ${CR.ago(c.when)}</p>${c.note ? html`<p class="say">${c.note}</p>` : ''}</div>
      <div class="btns">${c.hidden ? html`<span class="st bad">Hidden</span><button type="button" class="btn sm" data-act="crowdHide" data-id="${c.id}" data-v="0">Show again</button>` : html`<button type="button" class="btn line sm" data-act="crowdHide" data-id="${c.id}" data-v="1">Hide</button>`}</div></li>`; })}</ul>`;
  }
  function uploads() {
    var l = CR.db.hub.uploads;
    return html`<p class="lede">Photos of the printed flying programme that members send on the day. These failed the automatic check or were reported, so they wait for me.</p>${l.length ? html`<ul class="rows">${l.map(function (u) { return html`<li class="rowx"><div style="display:flex;gap:14px"><img class="thumb" src="${u.img}" alt=""><div><h3>${u.title}</h3><p>${CR.sname(u.show)}, from ${CR.pname(u.by)}, ${CR.ago(u.when)}</p><p class="say">${u.checks || u.note}</p><p><span class="st ${u.status === 'Reported' ? 'bad' : 'wait'}">${u.status === 'Reported' ? 'Reported ' + CR.plural(u.reports, 'time') : 'Held by the check'}</span></p></div></div>
      <div class="btns"><button type="button" class="btn" data-act="upDo" data-id="${u.id}" data-a="live">Put live</button><button type="button" class="btn line" data-act="upDo" data-id="${u.id}" data-a="remove">Remove</button></div></li>`; })}</ul>` : html`<p class="empty">No photos waiting.</p>`}`;
  }
  var AUD = [['hub', 'Airshow Hub members'], ['volunteers', 'Active volunteers'], ['forum', 'Forum members'], ['traders', 'Traders'], ['all', 'Everyone signed up']];
  function notices() {
    return html`<div class="split"><form data-submit="noticeCheck" novalidate><h2 style="margin-bottom:6px">Send a notice</h2><p class="lede">A notice lands on the bell in each person's hub. It is not an email and nobody can reply to it.</p>
      <label class="fld"><span>Who is it for?</span><select class="in" name="audience">${AUD.map(function (a) { return html`<option value="${a[0]}">${a[1]} (${CR.audience(a[0]).length})</option>`; })}</select></label>
      <label class="fld"><span>Heading</span><input class="in" name="heading" maxlength="80" data-keep id="ntH"></label>
      <label class="fld"><span>Message</span><textarea class="in" name="body" rows="3" maxlength="300" data-keep id="ntB"></textarea></label>
      <div class="fld"><span>Link to a page, if any</span>${CR.pageField('link', '', 'ntL')}</div>
      <div class="fld"><span>Take it off the bell by itself on, if wanted</span>${CR.whenField('endsAt', '')}</div>
      <p class="err-msg" role="alert" hidden></p><button class="btn" type="submit">Check it before sending</button></form>
      <div><h2 style="margin-bottom:10px">Sent</h2><ul class="rows">${CR.db.hub.notices.map(function (n) { return html`<li><h3>${n.heading}</h3><p class="small mute">To ${n.sent} ${CR.AUD[n.audience]}, ${CR.ago(n.at)}. Read by ${n.read}.${n.endsAt ? ' Comes off ' + CR.day(n.endsAt) + '.' : ''}</p><p class="small">${n.body}</p></li>`; })}</ul></div></div>`;
  }
  CR.area('hub', {
    title: 'Airshow Hub',
    render: function () {
      var h = CR.db.hub, tab = CR.ui.hub.tab || 'trips', trippers = CR.db.people.filter(function (p) { return p.trips.length; });
      return html`<div class="facts"><div><b class="num">${trippers.reduce(function (n, p) { return n + p.trips.length; }, 0)}</b><span>trips planned</span></div><div><b class="num">${trippers.length}</b><span>members with a trip</span></div><div><b class="num">${h.tripGroups.length}</b><span>trip groups</span></div><div><b class="num">${h.uploads.length}</b><span>photos to check</span></div></div>
        ${CR.tabs('hub', [['trips', 'Trips by show'], ['groups', 'Trip groups'], ['crowd', 'Crowd reports'], ['uploads', 'Programme photos', h.uploads.length], ['notices', 'Notices']], tab)}${{ trips: trips, groups: groups, crowd: crowd, uploads: uploads, notices: notices }[tab]()}`;
    }
  });
  CR.acts.crowdHide = function (d) { CR.run('hideCrowd', { id: d.id, hidden: d.v === '1' }); };
  CR.acts.upDo = function (d) { CR.run('upload', { id: d.id, a: d.a }); };
  /* a notice to a whole group: the exact wording, the count, who is left out, a tick, then a 10 second countdown */
  CR.acts.noticeCheck = function (d, form) {
    var f = CR.form(form), err = $('.err-msg', form), all = CR.db.people, go = CR.audience(f.audience);
    if (f.heading.trim().length < 3) { err.hidden = false; err.textContent = 'Give the notice a heading.'; return; }
    if (f.endsAtBad || (f.endsAt && new Date(f.endsAt).getTime() < Date.now())) { err.hidden = false; err.textContent = f.endsAtBad || 'That time has already passed.'; return; }
    var left = all.filter(function (p) { return (p.status === 'blocked' || p.status === 'deleting') && go.indexOf(p) < 0; });
    CR.acts.noticeGo = function (x, fm) {
      if (!CR.form(fm).sure) { var e = $('.err-msg', fm); e.hidden = false; e.textContent = 'Tick the box to say it is right.'; return; }
      CR.closeDialog();
      CR.countdown('Sending the notice to ' + CR.plural(go.length, 'person', 'people'), 10, function () {
        CR.api('groupNotice', { audience: f.audience, heading: f.heading, body: f.body, link: f.link, endsAt: f.endsAt ? new Date(f.endsAt).toISOString() : '' }).then(function (r) { if (!r.ok) { CR.toast(r.error, { bad: true }); return; } ['ntH', 'ntB', 'ntL', 'ntL-pick'].forEach(function (id) { var el = document.getElementById(id); if (el) el.value = ''; }); CR.toast(r.data.msg); CR.soft(); });
      });
    };
    CR.dialog({ title: 'Check the notice', body: html`<form data-submit="noticeGo" novalidate><p class="count-line">This goes to <b class="num">${go.length}</b> ${CR.AUD[f.audience]}.</p>
      <p class="lbl">Exactly what they will see on the bell</p><div class="card-note" style="margin:6px 0 14px;font-size:16px"><b>${f.heading}</b><br>${f.body}${f.link ? html`<br><u>${f.link}</u>` : ''}</div>
      <p class="small mute">It cannot be taken back once it has gone.${left.length ? ' Left out: ' + left.map(function (p) { return p.name + ' (' + CR.cantMessage(p) + ')'; }).join(', ') + '.' : ''}</p>
      <label class="chk" style="margin-top:10px"><input type="checkbox" name="sure"><span>I have read it and it is right</span></label><p class="err-msg" role="alert" hidden></p>
      <div class="btns" style="justify-content:flex-end;margin-top:8px"><button type="button" class="btn line" data-act="closeDialog">Go back</button><button type="submit" class="btn">Send to ${CR.plural(go.length, 'person', 'people')}</button></div></form>` });
  };
  CR.jumps.push({ label: 'Send a notice to hub members', hint: 'Action', fn: function () { CR.ui.hub.tab = 'notices'; CR.go('hub'); } });
})();

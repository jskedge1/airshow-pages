/* Volunteers: sign ups, work to check, crew cover per show, what I need, and the team note. */
(function () {
  'use strict';
  var CR = window.CR, html = CR.html, $ = CR.$;
  var KIND = { photo: 'Photos', video: 'Video', review: 'Review', tips: 'Show tips', arrivals: 'Arrivals report', social: 'Post idea' };
  var WS = { sent: ['Sent, waiting for me', 'wait'], checking: ['I am checking it', 'wait'], live: ['Live', 'ok'], change: ['Change asked', ''], removal: ['They asked to take it down', 'bad'], no: ['Not this time', ''], gone: ['Taken down', ''] };
  var COVER = [['Photos', /Photographer|spotting/], ['Video', /Videographer|YouTuber/], ['Reviews and words', /Blogger|expert/]];
  function vols(st) { return CR.db.people.filter(function (p) { return p.vol && p.vol.status === st; }); }
  function signups() {
    var w = vols('waiting');
    return html`<p class="lede">People who asked to join the team. Approving sends the welcome email and opens their volunteer hub.</p>
      ${w.length ? html`<ul class="rows">${w.map(function (p) { return html`<li class="rowx"><div><button type="button" class="link plain who" data-act="openPerson" data-id="${p.id}">${CR.avatar(p.name)}<span><b>${p.name}</b><span>${p.vol.roles.join(', ')}. ${p.vol.shows.map(CR.sname).join(', ')}. Asked ${CR.ago(p.vol.since)}</span></span></button><p class="say">${p.vol.applied}</p></div>
        <div class="btns"><button type="button" class="btn" data-act="volSet" data-id="${p.id}" data-a="on">Approve</button><button type="button" class="btn line" data-act="volChat" data-id="${p.id}">Approve and chat</button><button type="button" class="btn line" data-act="volSet" data-id="${p.id}" data-a="later">Not now</button></div></li>`; })}</ul>` : html`<p class="empty">No sign ups waiting.</p>`}
      <div class="sec" style="margin-top:30px"><div class="sec-h"><h2>The team</h2><p>${vols('active').length} active, ${vols('paused').length} paused</p></div>
      <table class="tbl stack"><thead><tr><th>Volunteer</th><th>Does</th><th>Covers</th><th>Status</th><th></th></tr></thead><tbody>${vols('active').concat(vols('paused')).map(function (p) { return html`<tr><td><button type="button" class="link plain" data-act="openPerson" data-id="${p.id}"><b>${p.name}</b></button></td><td data-l="Does">${p.vol.roles.join(', ')}</td><td data-l="Covers">${p.vol.shows.map(function (k) { return CR.show(k).short; }).join(', ')}</td>
        <td data-l="Status"><span class="st ${p.vol.status === 'active' ? 'ok' : ''}">${p.vol.status === 'active' ? 'Active' : 'Paused'}</span></td><td class="acts"><button type="button" class="btn sm" data-act="chatWith" data-id="${p.id}">Message</button><button type="button" class="btn line sm" data-act="volSet" data-id="${p.id}" data-a="${p.vol.status === 'active' ? 'pause' : 'on'}">${p.vol.status === 'active' ? 'Pause' : 'Back on'}</button></td></tr>`; })}</tbody></table></div>`;
  }
  function work() {
    var u = CR.ui.volunteers, l = CR.db.team.work.filter(function (w) { return w.status !== 'gone'; }).sort(function (a, b) { var o = { sent: 0, removal: 0, checking: 1, change: 2, live: 3, no: 4 }; return o[a.status] - o[b.status]; });
    return html`<p class="lede">Photos, videos and words the team has sent. Nothing shows on the site until I put it live.</p><ul class="rows">${l.map(function (w) {
      var open = u.open && u.open.id === w.id ? u.open.mode : '';
      return html`<li class="rowx"><div style="display:flex;gap:14px">${w.img ? html`<img class="thumb" src="${w.img}" alt="">` : ''}<div><h3>${w.title}</h3><p>${KIND[w.kind]} from <button type="button" class="link" data-act="openPerson" data-id="${w.memberId}">${CR.pname(w.memberId)}</button> for ${CR.sname(w.show)}, ${CR.ago(w.at)}</p>
          ${w.note ? html`<p class="say">${w.note}</p>` : ''}${w.status === 'change' ? html`<p class="say">My note: ${w.msg}</p>` : ''}${w.status === 'live' ? html`<p>On the page: ${w.page}</p>` : ''}<p style="margin-top:4px"><span class="st ${WS[w.status][1]}">${WS[w.status][0]}</span></p></div></div>
        <div class="btns">${w.status === 'sent' || w.status === 'checking' ? html`${w.status === 'sent' ? html`<button type="button" class="btn line" data-act="workDo" data-id="${w.id}" data-a="check">Mark as checking</button>` : ''}<button type="button" class="btn" data-act="workOpen" data-id="${w.id}" data-mode="live">Put live</button><button type="button" class="btn line" data-act="workOpen" data-id="${w.id}" data-mode="change">Ask for a change</button><button type="button" class="btn line" data-act="workDo" data-id="${w.id}" data-a="no">Say no</button>` : ''}
          ${w.status === 'removal' ? html`<button type="button" class="btn red" data-act="workDo" data-id="${w.id}" data-a="gone">Take it down</button><button type="button" class="btn line" data-act="workDo" data-id="${w.id}" data-a="keep">Keep it live</button>` : ''}
          ${w.status === 'live' ? html`<button type="button" class="btn line" data-act="workDo" data-id="${w.id}" data-a="gone">Take it down</button>` : ''}
          ${w.status === 'no' || w.status === 'change' ? html`<button type="button" class="btn line" data-act="workDo" data-id="${w.id}" data-a="check">Look again</button>` : ''}</div>
        ${open ? html`<form class="inline-form" data-submit="workForm" data-id="${w.id}" data-a="${open}"><label class="fld"><span>${open === 'live' ? 'Which page does it go on?' : 'What should change? They see this note in their hub.'}</span>${open === 'live' ? html`<input class="in" name="page" id="wf-${w.id}" value="${CR.sname(w.show)}">` : html`<textarea class="in" name="note" id="wf-${w.id}" rows="2"></textarea>`}</label><p class="err-msg" role="alert" hidden></p>
          <div class="btns"><button class="btn" type="submit">${open === 'live' ? 'Put it live' : 'Send the note'}</button><button type="button" class="btn line" data-act="workOpen" data-id="${w.id}" data-mode="">Cancel</button></div></form>` : ''}</li>`; })}</ul>`;
  }
  function cover() {
    var act = vols('active');
    return html`<p class="lede">Who covers what at each featured show, from the roles and shows each active volunteer picked. A gap means nobody on the team has that show for that job yet.</p>
      <table class="tbl stack"><thead><tr><th>Show</th>${COVER.map(function (c) { return html`<th>${c[0]}</th>`; })}<th></th></tr></thead><tbody>${CR.db.shows.map(function (s) {
        var crew = act.filter(function (p) { return p.vol.shows.indexOf(s.key) > -1; }), gaps = 0;
        var cells = COVER.map(function (c) { var who = crew.filter(function (p) { return p.vol.roles.some(function (r) { return c[1].test(r); }); }); if (!who.length) gaps++; return html`<td data-l="${c[0]}">${who.length ? who.map(function (p, i) { return html`${i ? ', ' : ''}<button type="button" class="link plain" data-act="openPerson" data-id="${p.id}">${p.name}</button>`; }) : html`<span class="st bad">Gap</span>`}</td>`; });
        return html`<tr><td><b>${s.name}</b><br><span class="small mute">${s.events.length ? (s.events.length === 1 ? s.events[0].text : s.events.length + ' dates in 2027') : 'Date awaiting official confirmation'}</span></td>${cells}
          <td class="acts">${crew.length ? html`<button type="button" class="btn sm" data-act="messageMany" data-ids="${crew.map(function (p) { return p.id; }).join(',')}">Message crew</button>` : ''}${gaps ? html`<button type="button" class="btn line sm" data-act="coverAsk" data-show="${s.key}">Ask the team</button>` : ''}</td></tr>`; })}</tbody></table>`;
  }
  function requests() {
    var l = CR.db.team.requests.slice().sort(function (a, b) { return a.sort - b.sort; });
    return html`<p class="lede">The list volunteers see in their hub under What I need. The top one is asked for first.</p><div class="split"><div><ul class="rows">${l.length ? l.map(function (r, i) { return html`<li class="rowx"><div><h3>${r.title}</h3><p>${KIND[r.kind]} for ${CR.sname(r.show)}. ${r.detail}</p></div>
        <div class="btns"><button type="button" class="btn line sm" data-act="reqUp" data-id="${r.id}" ${i ? '' : CR.raw('disabled')}>Move up</button><button type="button" class="btn sm" data-act="reqDone" data-id="${r.id}">Done</button></div></li>`; }) : html`<li class="empty">Nothing on the list.</li>`}</ul></div>
      <form data-submit="reqAdd"><h2 style="margin-bottom:12px">Ask for something</h2><label class="fld"><span>What I need</span><input class="in" name="t" id="reqT" maxlength="70" value="${CR.ui.volunteers.prefill || ''}"></label>
        <label class="fld"><span>Show</span><select class="in" name="show">${CR.db.shows.map(function (s) { return html`<option value="${s.key}" ${CR.ui.volunteers.preShow === s.key ? CR.raw('selected') : ''}>${s.name}</option>`; })}</select></label>
        <label class="fld"><span>Kind</span><select class="in" name="k">${Object.keys(KIND).map(function (k) { return html`<option value="${k}">${KIND[k]}</option>`; })}</select></label>
        <label class="fld"><span>Any detail</span><input class="in" name="s" maxlength="140"></label><button class="btn" type="submit">Add to the list</button></form></div>`;
  }
  function note() {
    var u = CR.ui.volunteers, who = u.noteWho || 'all', notes = CR.db.team.notes;
    return html`<p class="lede">A note pinned at the top of the volunteer hub, for everyone or for one person.</p><div class="split"><form data-submit="noteSave">
      <label class="fld"><span>Who is it for?</span><select class="in" name="who" data-change="noteWho"><option value="all">Everyone on the team</option>${vols('active').map(function (p) { return html`<option value="${p.id}" ${who === p.id ? CR.raw('selected') : ''}>${p.name}</option>`; })}</select></label>
      <label class="fld"><span>Note</span><textarea class="in" name="text" rows="5" maxlength="600">${notes[who] || ''}</textarea><small>Leave it empty and save to clear the note.</small></label><button class="btn" type="submit">Save note</button></form>
      <div><h2 style="margin-bottom:10px">Notes showing now</h2>${Object.keys(notes).length ? Object.keys(notes).map(function (k) { return html`<p class="card-note" style="margin-bottom:8px"><b>${k === 'all' ? 'Everyone' : CR.pname(k)}</b><br>${notes[k]}</p>`; }) : html`<p class="mute">No notes are showing.</p>`}</div></div>`;
  }
  CR.area('volunteers', {
    title: 'Volunteers',
    render: function () {
      var u = CR.ui.volunteers, tab = u.tab || 'signups', w = CR.db.team.work;
      return html`${CR.tabs('volunteers', [['signups', 'Sign ups', vols('waiting').length], ['work', 'Work to check', w.filter(function (x) { return x.status === 'sent' || x.status === 'removal'; }).length], ['cover', 'Crew cover'], ['requests', 'What I need'], ['note', 'Team note']], tab)}
        ${{ signups: signups, work: work, cover: cover, requests: requests, note: note }[tab]()}`;
    }
  });
  CR.acts.workOpen = function (d) { CR.ui.volunteers.open = d.mode ? { id: d.id, mode: d.mode } : null; CR.render(); var f = document.getElementById('wf-' + d.id); if (f) f.focus(); };
  CR.acts.workDo = function (d) { CR.run('decide', { id: d.id, a: d.a }); };
  CR.acts.workForm = function (d, form) { var f = CR.form(form); CR.api('decide', { id: d.id, a: d.a, page: f.page, note: f.note }).then(function (r) { if (!r.ok) { var e = $('.err-msg', form); e.hidden = false; e.textContent = r.error; return; } CR.ui.volunteers.open = null; CR.toast(r.data.msg, { undo: function () { CR.undo(r.logId); } }); CR.render(); }); };
  CR.acts.coverAsk = function (d) { var u = CR.ui.volunteers; u.tab = 'requests'; u.prefill = 'Cover for ' + CR.show(d.show).short; u.preShow = d.show; CR.render(); var f = $('#reqT'); if (f) f.focus(); };
  CR.acts.reqAdd = function (d, form) { CR.run('addReq', CR.form(form), 'Added to What I need').then(function (r) { if (r.ok) { CR.ui.volunteers.prefill = ''; CR.ui.volunteers.preShow = ''; CR.render(); } }); };
  CR.acts.reqDone = function (d) { CR.run('doneReq', { id: d.id }, 'Request done'); };
  CR.acts.reqUp = function (d) { CR.run('upReq', { id: d.id }, false); };
  CR.acts.noteWho = function (d, el) { CR.ui.volunteers.noteWho = el.value; CR.render(); };
  CR.acts.noteSave = function (d, form) { CR.run('note', CR.form(form)); };
})();

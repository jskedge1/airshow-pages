/* People: everyone signed up, with search, filters, saved groups, bulk messaging and the full profile panel. */
(function () {
  'use strict';
  var CR = window.CR, html = CR.html, $ = CR.$;
  function ui() { var u = CR.ui.people; if (!u.sel) { u.sel = []; u.q = ''; u.from = 'all'; u.status = 'all'; u.sort = 'joined'; u.group = ''; } return u; }
  var ST = { active: ['Active', 'ok'], paused: ['Paused', 'bad'], blocked: ['Blocked', 'bad'], deleting: ['Closing', 'bad'] };
  function list() {
    var u = ui(), q = u.q.trim().toLowerCase(), g = CR.db.savedGroups.filter(function (x) { return x.id === u.group; })[0];
    var l = CR.db.people.filter(function (p) {
      if (g && g.ids.indexOf(p.id) < 0) return false;
      if (u.from === 'none' ? p.uses.length : u.from !== 'all' && p.uses.indexOf(u.from) < 0) return false;
      if (u.status === 'teen' || u.status === 'noage') { if (u.status === 'teen' ? !window.YG.teen(p) : !(window.YG.care(p) && !window.YG.teen(p))) return false; }
      else if (u.status === 'waiting' ? !(p.vol && p.vol.status === 'waiting') : u.status !== 'all' && p.status !== u.status) return false;
      return !q || (p.name + ' ' + p.email + ' ' + p.town).toLowerCase().indexOf(q) > -1;
    });
    var by = { joined: function (a, b) { return new Date(b.joined) - new Date(a.joined); }, seen: function (a, b) { return new Date(b.lastSeen) - new Date(a.lastSeen); }, name: function (a, b) { return a.name.localeCompare(b.name); }, quiet: function (a, b) { return new Date(a.lastSeen) - new Date(b.lastSeen); } };
    return l.sort(by[u.sort]);
  }
  CR.area('people', {
    title: 'People',
    render: function () {
      var u = ui(), l = list(), all = CR.db.people, week = all.filter(function (p) { return Date.now() - new Date(p.joined).getTime() < 7 * 864e5; }).length;
      var opt = function (v, t, cur) { return html`<option value="${v}" ${cur === v ? CR.raw('selected') : ''}>${t}</option>`; };
      var allSel = l.length && l.every(function (p) { return u.sel.indexOf(p.id) > -1; });
      var cnt = function (k) { return k === 'all' ? all.length : all.filter(function (p) { return p.uses.indexOf(k) > -1; }).length; };
      return html`<div class="tabs" role="tablist" aria-label="Signed up to">${[['all', 'Everyone'], ['volunteer', 'Volunteers'], ['forum', 'Forum'], ['hub', 'Airshow Hub'], ['trader', 'Traders']].map(function (t) {
          return html`<button type="button" role="tab" id="ppl-tab-${t[0]}" aria-selected="${u.from === t[0] ? 'true' : 'false'}" data-act="pplFrom" data-k="${t[0]}">${t[1]}<span class="cnt">${cnt(t[0])}</span></button>`; })}</div>
      <div class="tools"><label class="fld grow"><span>Search</span><input class="in" type="search" id="pplQ" data-search data-safe data-input="pplSet" data-k="q" value="${u.q}" placeholder="Name, email or town"></label>
        <details class="flt" id="pplFlt" ${u.fopen || u.status !== 'all' || window.innerWidth > 920 ? CR.raw('open') : ''}><summary>Filters and sorting</summary><div class="tools" style="margin:0">
        <label class="fld"><span>Status</span><select class="in" id="pplStatus" data-change="pplSet" data-k="status">${opt('all', 'Any', u.status)}${opt('active', 'Active', u.status)}${opt('paused', 'Paused', u.status)}${opt('blocked', 'Blocked', u.status)}${opt('waiting', 'Volunteer sign up waiting', u.status)}${opt('teen', '16 or 17', u.status)}${opt('noage', 'Age not known', u.status)}</select></label>
        <label class="fld"><span>Sort by</span><select class="in" id="pplSort" data-change="pplSet" data-k="sort">${opt('joined', 'Newest first', u.sort)}${opt('seen', 'Last seen', u.sort)}${opt('quiet', 'Quiet the longest', u.sort)}${opt('name', 'Name', u.sort)}</select></label></div></details></div>
      <p class="small mute" style="margin-bottom:8px">${week ? CR.plural(week, 'person', 'people') + ' joined this week.' : 'Nobody new this week.'}</p>
      <p class="small" style="margin-bottom:12px"><b>Saved groups:</b> ${CR.db.savedGroups.length ? CR.db.savedGroups.map(function (g) { return html`<button type="button" class="link" style="margin:0 12px 0 4px" data-act="pplGroup" data-id="${g.id}" aria-pressed="${u.group === g.id ? 'true' : 'false'}">${g.name} (${g.ids.length})</button>`; }) : 'none yet. Tick some people, then save them as a group.'}
        ${u.group ? html`<button type="button" class="link" data-act="pplGroup" data-id="">Show everyone</button> <button type="button" class="link" style="margin-left:12px" data-act="pplGroupDel" data-id="${u.group}">Remove this group</button>` : ''}</p>
      <div class="btns bulk" aria-live="polite"><b>${u.sel.length ? CR.plural(u.sel.length, 'person', 'people') + ' ticked' : l.length + ' shown'}</b>
        ${u.sel.length ? html`<button type="button" class="btn sm" data-act="messageMany" data-ids="${u.sel.join(',')}">Message them</button><button type="button" class="btn line sm" data-act="pplSaveGroup">Save as a group</button>${CR.db.savedGroups.length ? html`<button type="button" class="btn line sm" data-act="pplAddGroup">Add to a saved group</button>` : ''}<button type="button" class="btn line sm" data-act="pplClear">Clear ticks</button>` : ''}</div>
      <table class="tbl stack"><thead><tr><th><input type="checkbox" aria-label="Tick everyone shown" data-change="pplAll" ${allSel ? CR.raw('checked') : ''}></th><th>Person</th><th>Signed up to</th><th>Joined</th><th>Last seen</th><th></th></tr></thead>
        <tbody>${l.length ? l.map(function (p) { var on = u.sel.indexOf(p.id) > -1; return html`<tr class="${on ? 'sel' : ''}"><td class="tick"><input type="checkbox" aria-label="Tick ${p.name}" data-change="pplTick" value="${p.id}" ${on ? CR.raw('checked') : ''}></td>
          <td><button type="button" class="link plain who" data-act="openPerson" data-id="${p.id}">${CR.avatar(p.name)}<span><b>${p.name}</b><span>${p.email}</span></span></button></td>
          <td data-l="Signed up to">${CR.usesText(p)}${p.vol && p.vol.status === 'waiting' ? html`<br><span class="st wait">Volunteer sign up waiting</span>` : ''}${p.status !== 'active' ? html`<br><span class="st ${ST[p.status][1]}">${ST[p.status][0]}</span>` : ''}</td><td data-l="Joined" class="nowrap">${CR.date(p.joined)}</td><td data-l="Last seen" class="nowrap">${CR.ago(p.lastSeen)}</td>
          <td class="acts"><button type="button" class="btn sm" data-act="chatWith" data-id="${p.id}">Message</button></td></tr>`; }) : html`<tr><td colspan="6" class="empty">Nobody matches that. Try fewer filters.</td></tr>`}</tbody></table>`;
    }
  });
  CR.acts.pplSet = function (d, el) { ui()[d.k] = el.value; CR.render(); };
  CR.acts.pplFrom = function (d) { ui().from = d.k; CR.render(); var t = document.getElementById('ppl-tab-' + d.k); if (t) t.focus(); };
  /* add the ticked people, or one person, to a group I already have, or start a new one */
  CR.addToGroup = function (ids, done) {
    var gs = CR.db.savedGroups, who = ids.length === 1 ? CR.pname(ids[0]) : CR.plural(ids.length, 'person', 'people');
    CR.acts.agOk = function (x, form) {
      var f = CR.form(form), e = $('.err-msg', form), fresh = f.to === 'new';
      CR.api('saveGroup', fresh ? { name: f.name, ids: ids } : { id: f.to, ids: ids }).then(function (r) {
        if (!r.ok) { e.hidden = false; e.textContent = r.error; return; }
        CR.closeDialog(); CR.toast(r.data.msg || 'Group saved', { undo: function () { CR.undo(r.logId); } }); if (done) done(); CR.render();
      });
    };
    CR.acts.agPick = function (x, el) { var n = $('#agName'); if (n) n.hidden = el.value !== 'new'; };
    CR.dialog({ title: 'Add ' + who + ' to a saved group', body: html`<form data-submit="agOk" novalidate><fieldset class="how"><legend class="sr">Which group</legend>
      ${gs.map(function (g, i) { return html`<label class="chk"><input type="radio" name="to" value="${g.id}" data-change="agPick" ${i ? '' : CR.raw('checked autofocus')}><span><b>${g.name}</b> <span class="small mute">${CR.plural(g.ids.length, 'person', 'people')}</span></span></label>`; })}
      <label class="chk"><input type="radio" name="to" value="new" data-change="agPick" ${gs.length ? '' : CR.raw('checked')}><span><b>A new group</b></span></label></fieldset>
      <label class="fld" id="agName" ${gs.length ? CR.raw('hidden') : ''}><span>Name of the new group</span><input class="in" name="name" maxlength="50" autocomplete="off"></label><p class="err-msg" role="alert" hidden></p>
      <div class="btns" style="justify-content:flex-end"><button type="button" class="btn line" data-act="closeDialog">Cancel</button><button type="submit" class="btn">Add to the group</button></div></form>` });
  };
  CR.acts.pplAddGroup = function () { var u = ui(); CR.addToGroup(u.sel.slice(), function () { u.sel = []; }); };
  CR.acts.pplTick = function (d, el) { var u = ui(), i = u.sel.indexOf(el.value); if (el.checked && i < 0) u.sel.push(el.value); if (!el.checked && i > -1) u.sel.splice(i, 1); CR.render(); };
  CR.acts.pplAll = function (d, el) { var u = ui(); list().forEach(function (p) { var i = u.sel.indexOf(p.id); if (el.checked && i < 0) u.sel.push(p.id); if (!el.checked && i > -1) u.sel.splice(i, 1); }); CR.render(); };
  CR.acts.pplClear = function () { ui().sel = []; CR.render(); };
  CR.acts.pplGroup = function (d) { ui().group = d.id; CR.render(); };
  CR.acts.pplGroupDel = function (d) { ui().group = ''; CR.run('deleteGroup', { id: d.id }, 'Group removed'); };
  CR.acts.pplSaveGroup = function () { var u = ui(); CR.ask({ title: 'Save ' + CR.plural(u.sel.length, 'person', 'people') + ' as a group', field: 'Name of the group', multiline: false, label: 'Save group', danger: false }).then(function (name) { if (name) CR.run('saveGroup', { name: name, ids: u.sel }, 'Group saved').then(function () { u.sel = []; CR.render(); }); }); };

  /* ---------- the full profile, in a side panel ---------- */
  var openId = null;
  function profile(p) {
    var th = CR.db.threads.filter(function (t) { return t.kind === 'dm' && t.personId === p.id; })[0], why = CR.cantMessage(p);
    var hist = CR.db.log.filter(function (l) { return l.text.indexOf(p.name) > -1; }).slice(0, 5);
    return html`<div class="card-h">${CR.avatar(p.name, 'lg')}<div><h3 style="font-size:20px">${p.name}</h3><p class="small mute">${p.town}. ${p.age === 'adult' ? '' : window.YG.teen(p) ? '16 or 17. ' : 'Has not said how old they are. '}${th && th.msgs.length ? CR.plural(th.msgs.length, 'message') + ' between us' : 'We have not chatted yet'}</p></div></div>
      ${p.status === 'deleting' ? html`<p class="note-box warn" style="margin-bottom:12px"><b>This account will be deleted for good on ${CR.date(p.deleteOn)}.</b> Until then nothing has gone and I can still change my mind. <button type="button" class="link" data-act="personSet" data-id="${p.id}" data-to="active">Cancel the deletion</button></p>` : ''}
      <div class="btns" style="margin-bottom:14px">${why ? html`<span class="st bad">Cannot be messaged: ${why}</span>${CR.youngNext(p)}` : html`<button type="button" class="btn" data-act="chatWith" data-id="${p.id}">Message ${p.first}</button>`}<button type="button" class="btn line" data-act="seeAs" data-id="${p.id}">See the website as ${p.first}</button>
        ${p.vol && p.vol.status === 'waiting' && !window.YG.volWhy(CR.db, p) ? html`<button type="button" class="btn" data-act="volSet" data-id="${p.id}" data-a="on">Approve as a volunteer</button><button type="button" class="btn line" data-act="volChat" data-id="${p.id}">Approve and chat</button>` : ''}
        ${p.vol && p.vol.status === 'active' ? html`<button type="button" class="btn line" data-act="volSet" data-id="${p.id}" data-a="pause">Pause as a volunteer</button>` : ''}
        ${p.vol && p.vol.status === 'paused' ? html`<button type="button" class="btn line" data-act="volSet" data-id="${p.id}" data-a="on">Back on the team</button>` : ''}
        ${p.status === 'active' ? html`<button type="button" class="btn line" data-act="personStatus" data-id="${p.id}" data-to="paused">Pause or block</button>` : p.status !== 'deleting' ? html`<button type="button" class="btn" data-act="personSet" data-id="${p.id}" data-to="active">${p.status === 'blocked' ? 'Unblock' : 'Switch back on'}</button>` : ''}
        ${p.forum && p.status === 'active' ? html`<button type="button" class="btn line" data-act="forumBlock" data-id="${p.id}" data-on="${p.forum.blocked ? 0 : 1}">${p.forum.blocked ? 'Unblock in the forum' : 'Block in the forum only'}</button>` : ''}
        ${p.status !== 'deleting' ? html`<button type="button" class="btn line" data-act="personMore" data-id="${p.id}" aria-haspopup="menu">More</button>` : ''}</div>
      ${CR.personFacts(p)}
      ${p.vol && p.vol.applied ? html`<h3 style="margin:18px 0 6px">What they wrote when signing up</h3><p>${p.vol.applied}</p>` : ''}
      <h3 style="margin:18px 0 6px">My private notes</h3>
      <form data-submit="personNoteAdd" data-id="${p.id}" class="row-in"><label class="fld"><span class="sr">New note</span><input class="in" name="text" placeholder="Only I see these" autocomplete="off"></label><button class="btn" type="submit">Add note</button></form>
      ${p.notes.length ? p.notes.map(function (n) { return html`<p class="card-note">${n.text}<br><span class="small">${CR.date(n.at)}</span></p>`; }) : html`<p class="small mute" style="margin-top:8px">No notes yet.</p>`}
      ${hist.length ? html`<h3 style="margin:18px 0 6px">What I have done</h3><ul class="small">${hist.map(function (l) { return html`<li style="padding:4px 0;border-bottom:1px solid var(--rule-2)">${l.text} <span class="mute">${CR.ago(l.at)}</span></li>`; })}</ul>` : ''}`;
  }
  CR.openPerson = function (id) {
    var p = CR.person(id); if (!p) return;
    if (openId && CR.dialogOpen() && $('.dlg.panel')) { openId = id; CR.dialogBody(profile(p)); return; }
    while (CR.dialogOpen()) CR.closeDialog();
    openId = id; CR.dialog({ title: 'Profile', cls: 'panel', body: profile(p), onClose: function () { openId = null; } });
  };
  function again(r) { if (openId && $('.dlg.panel') && CR.person(openId)) CR.dialogBody(profile(CR.person(openId))); return r; }
  CR.acts.openPerson = function (d) { CR.openPerson(d.id); };
  CR.acts.personNoteAdd = function (d, form) { CR.run('memberNote', { id: d.id, text: CR.form(form).text }, 'Note added').then(again); };
  CR.acts.personNote = function (d) { CR.ask({ title: 'Private note about ' + CR.pname(d.id), field: 'Note, only I see this', label: 'Save note', danger: false }).then(function (t) { if (t) CR.run('memberNote', { id: d.id, text: t }, 'Note added').then(again); }); };
  CR.acts.volSet = function (d) { CR.run('vol', { id: d.id, a: d.a }).then(again); };
  CR.acts.volChat = function (d) { CR.run('vol', { id: d.id, a: 'on' }).then(function (r) { if (r && r.ok) CR.chatWelcome(d.id); }); };
  CR.acts.personSet = function (d) { CR.run('memberStatus', { id: d.id, status: d.to }).then(again); };
  CR.acts.forumBlock = function (d) {
    var p = CR.person(d.id);
    if (d.on === '1') CR.ask({ title: 'Block ' + p.name + ' in the forum?', text: p.first + ' can still read the forum and use the rest of the site, but cannot post, reply or add photos.', field: 'Reason, for my own records', label: 'Block in the forum' }).then(function (reason) { if (reason) CR.run('forumBlock', { memberId: p.id, blocked: true, reason: reason }).then(again); });
    else CR.run('forumBlock', { memberId: p.id, blocked: false }).then(again);
  };
  /* pausing is the gentle default. Blocking is the stronger choice. Deleting sits under More. */
  CR.acts.personStatus = function (d) {
    var p = CR.person(d.id); if (d.to === 'active') { CR.acts.personSet(d); return; }
    CR.acts.psOk = function (x, form) {
      var f = CR.form(form); CR.api('memberStatus', { id: p.id, status: f.how, reason: f.reason }).then(function (r) {
        if (!r.ok) { var e = $('.err-msg', form); e.hidden = false; e.textContent = r.error; return; }
        CR.closeDialog(); CR.toast(r.data.msg, { undo: function () { CR.undo(r.logId).then(again); } }); CR.render(); again();
      });
    };
    CR.dialog({ title: 'Pause or block ' + p.name, body: html`<form data-submit="psOk" novalidate><fieldset class="how"><legend class="sr">What to do</legend>
      <label class="chk"><input type="radio" name="how" value="paused" checked data-change="psHow"><span><b>Pause</b><br><span class="small mute">${p.first} can still sign in and read, but cannot post, message or join groups. Easy to switch back on.</span></span></label>
      <label class="chk"><input type="radio" name="how" value="blocked" data-change="psHow"><span><b>Block</b><br><span class="small mute">${p.first} cannot sign in at all. Their posts stay, they are left out of rooms and group messages, and I can still read our chat.</span></span></label></fieldset>
      <label class="fld"><span>Reason, for my own records</span><textarea class="in" name="reason" rows="2" autofocus></textarea></label><p class="err-msg" role="alert" hidden></p>
      <div class="btns" style="justify-content:flex-end"><button type="button" class="btn line" data-act="closeDialog">Cancel</button><button type="submit" class="btn red" id="psGo">Pause ${p.first}</button></div></form>` });
    CR.acts.psHow = function (x, el) { $('#psGo').textContent = (el.value === 'blocked' ? 'Block ' : 'Pause ') + p.first; };
  };
  CR.acts.personMore = function (d, el) {
    var p = CR.person(d.id);
    CR.menu(el, [{ label: 'Add them to a saved group', fn: function () { CR.addToGroup([p.id]); } }, { label: 'Delete this account for good', sub: 'Held for 14 days first', fn: function () {
      CR.acts.delOk = function (x, form) { var f = CR.form(form); CR.api('memberStatus', { id: p.id, status: 'deleting', reason: f.reason, typed: f.typed }).then(function (r) {
        if (!r.ok) { var e = $('.err-msg', form); e.hidden = false; e.textContent = r.error; return; } CR.closeDialog(); CR.toast(r.data.msg, { undo: function () { CR.undo(r.logId).then(again); } }); CR.render(); again(); }); };
      var th = CR.db.threads.filter(function (t) { return t.kind === 'dm' && t.personId === p.id; })[0];
      CR.dialog({ title: 'Delete ' + p.name + ' for good', body: html`<form data-submit="delOk" novalidate><p>Pausing is nearly always enough. Deleting cannot be put back once the 14 days are up. This is exactly what goes:</p>
        <ul style="list-style:disc;padding-left:20px;margin:10px 0">${[p.name + '\'s account and sign in', p.forum ? CR.plural(p.forum.posts, 'forum post') + ' and ' + CR.plural(p.forum.photos, 'photo') : '', p.trips.length ? CR.plural(p.trips.length, 'trip') + ' in the Airshow Hub' : '', p.vol ? 'Their place on the volunteer team (work already live stays, with their name removed)' : '', th ? 'Our chat, ' + CR.plural(th.msgs.length, 'message') : '', 'My private notes about them'].filter(Boolean).map(function (x) { return html`<li>${x}</li>`; })}</ul>
        <p class="note-box" style="margin-bottom:14px">Nothing is removed for 14 days. Until then the account is closed and I can cancel from their profile.</p>
        <label class="fld"><span>Reason, for my own records</span><input class="in" name="reason" autocomplete="off"></label>
        <label class="fld"><span>Type ${p.name} to go ahead</span><input class="in" name="typed" autocomplete="off" autofocus></label><p class="err-msg" role="alert" hidden></p>
        <div class="btns" style="justify-content:flex-end"><button type="button" class="btn line" data-act="closeDialog">Cancel</button><button type="submit" class="btn red">Close it and delete in 14 days</button></div></form>` });
    } }]);
  };
})();

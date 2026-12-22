/* Forum: reports, held posts, threads, photos, group suggestions, blocked members and the moderation settings. */
(function () {
  'use strict';
  var CR = window.CR, html = CR.html;
  function reported() { var f = CR.db.forum, l = []; [['thread', f.threads], ['photo', f.photos], ['comment', f.comments]].forEach(function (p) { p[1].forEach(function (x) { if (x.reports > 0 && !x.hidden) l.push([p[0], x]); }); }); return l; }
  function reports() {
    var f = CR.db.forum, l = reported();
    return html`<div class="sec"><div class="sec-h"><h2>Reported</h2><p>Several reports about one thing show as one row</p></div>${l.length ? html`<ul class="rows">${l.map(function (p) { var x = p[1];
      return html`<li class="rowx"><div style="display:flex;gap:14px">${x.img ? html`<img class="thumb" src="${x.img}" alt="">` : ''}<div><h3>${x.title || 'Reply in: ' + x.thread}</h3><p>${{ thread: 'Thread', photo: 'Photo', comment: 'Reply' }[p[0]]} by <button type="button" class="link" data-act="openPerson" data-id="${x.by}">${CR.pname(x.by)}</button>. ${CR.plural(x.reports, 'report')}: ${x.reasons.join(', ')}</p>${x.body ? html`<p class="say">${x.body}</p>` : ''}</div></div>
        <div class="btns"><button type="button" class="btn red" data-act="fHide" data-kind="${p[0]}" data-id="${x.id}">Hide it</button><button type="button" class="btn" data-act="fKeep" data-kind="${p[0]}" data-id="${x.id}">Keep it</button><button type="button" class="btn line" data-act="chatWith" data-id="${x.by}">Message ${CR.pname(x.by).split(' ')[0]}</button></div></li>`; })}</ul>` : html`<p class="empty">Nothing is reported.</p>`}</div>
      <div class="sec"><div class="sec-h"><h2>First posts held for me</h2><p>New members wait for a yes on their first post</p></div>${f.pendingPosts.length ? html`<ul class="rows">${f.pendingPosts.map(function (p) { return html`<li class="rowx"><div><h3>${p.title}</h3><p>By <button type="button" class="link" data-act="openPerson" data-id="${p.by}">${CR.pname(p.by)}</button> in ${p.group}, ${CR.ago(p.when)}</p><p class="say">${p.body}</p></div>
        <div class="btns"><button type="button" class="btn" data-act="fAct" data-a="approvePost" data-id="${p.id}">Approve</button><button type="button" class="btn line" data-act="fAct" data-a="rejectPost" data-id="${p.id}">Turn down</button></div></li>`; })}</ul>` : html`<p class="empty">No posts are held.</p>`}</div>`;
  }
  function threads() {
    var f = CR.db.forum, u = CR.ui.forum, q = (u.q || '').toLowerCase(), l = f.threads.filter(function (t) { return !q || (t.title + ' ' + CR.pname(t.by)).toLowerCase().indexOf(q) > -1; });
    return html`<div class="tools"><label class="fld grow"><span>Search threads</span><input class="in" type="search" id="forumQ" data-search data-safe data-input="forumQ" value="${u.q || ''}" placeholder="Title or author"></label></div>
      <table class="tbl stack"><thead><tr><th>Thread</th><th>Group</th><th>Replies</th><th>State</th><th></th></tr></thead><tbody>${l.map(function (t) { return html`<tr><td><b>${t.title}</b><br><span class="small mute">${CR.pname(t.by)}, ${CR.ago(t.when)}</span></td>
        <td data-l="Group"><select class="in" style="min-width:170px" aria-label="Group for ${t.title}" data-change="fMove" data-id="${t.id}">${f.groups.map(function (g) { return html`<option ${g === t.group ? CR.raw('selected') : ''}>${g}</option>`; })}</select></td><td data-l="Replies" class="num">${t.comments}</td>
        <td data-l="State">${t.hidden ? html`<span class="st bad">Hidden</span>` : html`<span class="st ok">Showing</span>`}${t.pinned ? html`<br><span class="st">Pinned</span>` : ''}${t.locked ? html`<br><span class="st">Locked</span>` : ''}</td>
        <td class="acts"><button type="button" class="btn line sm" data-act="fThread" data-k="pinned" data-v="${t.pinned ? 0 : 1}" data-id="${t.id}">${t.pinned ? 'Unpin' : 'Pin'}</button><button type="button" class="btn line sm" data-act="fThread" data-k="locked" data-v="${t.locked ? 0 : 1}" data-id="${t.id}">${t.locked ? 'Unlock' : 'Lock'}</button>${t.hidden ? html`<button type="button" class="btn sm" data-act="fShow" data-kind="thread" data-id="${t.id}">Show</button>` : html`<button type="button" class="btn sm" data-act="fHide" data-kind="thread" data-id="${t.id}">Hide</button>`}</td></tr>`; })}</tbody></table>`;
  }
  function photos() {
    return html`<ul class="photos">${CR.db.forum.photos.map(function (p) { return html`<li class="${p.hidden ? 'off' : ''}"><img src="${p.img}" alt="${p.title}" loading="lazy"><h3>${p.title}</h3><p class="small mute">${CR.pname(p.by)}, ${CR.ago(p.when)}${p.reports ? ', ' + CR.plural(p.reports, 'report') : ''}</p>
      <div class="btns" style="margin-top:8px">${p.hidden ? html`<span class="st bad">Hidden</span><button type="button" class="btn sm" data-act="fShow" data-kind="photo" data-id="${p.id}">Show again</button>` : html`<button type="button" class="btn line sm" data-act="fHide" data-kind="photo" data-id="${p.id}">Hide</button>`}</div></li>`; })}</ul>`;
  }
  function groups() {
    var f = CR.db.forum;
    return html`<div class="split"><div><div class="sec-h"><h2>Suggested by members</h2></div>${f.pendingGroups.length ? html`<ul class="rows">${f.pendingGroups.map(function (g) { return html`<li class="rowx"><div><h3>${g.title}</h3><p>Suggested by ${CR.pname(g.by)}, ${CR.ago(g.when)}</p><p class="say">${g.description}</p></div><div class="btns"><button type="button" class="btn" data-act="fAct" data-a="approveGroup" data-id="${g.id}">Approve</button><button type="button" class="btn line" data-act="fAct" data-a="rejectGroup" data-id="${g.id}">Turn down</button></div></li>`; })}</ul>` : html`<p class="empty">No suggestions waiting.</p>`}</div>
      <div><div class="sec-h"><h2>Groups now</h2></div><ul class="rows">${f.groups.map(function (g) { return html`<li style="padding:10px 0"><b>${g}</b> <span class="mute small">${CR.plural(f.threads.filter(function (t) { return t.group === g; }).length, 'thread')}</span></li>`; })}</ul></div></div>`;
  }
  function blocked() {
    var l = CR.db.people.filter(function (p) { return p.forum && p.forum.blocked; });
    return html`<p class="lede">Blocked members can read the forum but cannot post, reply or add photos.</p>${l.length ? html`<ul class="rows">${l.map(function (p) { return html`<li class="rowx"><div><button type="button" class="link plain who" data-act="openPerson" data-id="${p.id}">${CR.avatar(p.name)}<span><b>${p.name}</b><span>${CR.plural(p.forum.posts, 'post')}, reported ${CR.plural(p.forum.reports, 'time')}</span></span></button></div><div class="btns"><button type="button" class="btn" data-act="forumBlock" data-id="${p.id}" data-on="0">Unblock</button></div></li>`; })}</ul>` : html`<p class="empty">Nobody is blocked.</p>`}
      <p style="margin-top:16px"><button type="button" class="btn line" data-act="fBlockPick">Block someone in the forum</button></p>`;
  }
  function settings() {
    var s = CR.db.forum.settings, sw = function (k, t, sub) { return html`<div class="sw"><div><b>${t}</b><p>${sub}</p></div><button type="button" class="sw-b" role="switch" aria-checked="${s[k] ? 'true' : 'false'}" aria-label="${t}" data-act="fSet" data-k="${k}">${s[k] ? 'On' : 'Off'}</button></div>`; };
    return html`<div style="max-width:720px">${sw('holdFirstPost', 'Hold a new member\'s first post', 'It waits for my yes before anyone sees it.')}${sw('holdLinksFromNew', 'Hold posts with links from new members', 'For their first week.')}${sw('photosNeedApproval', 'Check every photo before it shows', 'Slower, but nothing slips through.')}
      <form data-submit="fSetForm" style="margin-top:18px"><label class="fld"><span>Hide a post by itself after this many reports</span><input class="in" style="max-width:120px" type="number" min="1" max="10" name="hideAfterReports" value="${s.hideAfterReports}"></label>
      <label class="fld"><span>Words and phrases that hold a post</span><textarea class="in" name="blockedWords" rows="3">${s.blockedWords}</textarea><small>Separate them with commas.</small></label><button class="btn" type="submit">Save settings</button></form></div>`;
  }
  CR.area('forum', {
    title: 'Forum',
    render: function () {
      var f = CR.db.forum, tab = CR.ui.forum.tab || 'reports';
      return html`${CR.tabs('forum', [['reports', 'Reports and held posts', reported().length + f.pendingPosts.length], ['threads', 'Threads'], ['photos', 'Photos'], ['groups', 'Groups', f.pendingGroups.length], ['blocked', 'Blocked members'], ['settings', 'Moderation settings']], tab)}
        ${{ reports: reports, threads: threads, photos: photos, groups: groups, blocked: blocked, settings: settings }[tab]()}`;
    }
  });
  CR.acts.forumQ = function (d, el) { CR.ui.forum.q = el.value; CR.render(); };
  CR.acts.fHide = function (d) { CR.run('hideItem', { kind: d.kind, id: d.id }, 'Hidden from the forum'); };
  CR.acts.fShow = function (d) { CR.run('restoreItem', { kind: d.kind, id: d.id }, 'Showing again'); };
  CR.acts.fKeep = function (d) { CR.run('clearReports', { kind: d.kind, id: d.id }, 'Kept, and the reports are cleared'); };
  CR.acts.fAct = function (d) { CR.run('forumAction', { action: d.a, id: d.id }, { approvePost: 'Approved. It is live in the forum', rejectPost: 'Turned down', approveGroup: 'Group approved', rejectGroup: 'Group turned down' }[d.a]); };
  CR.acts.fThread = function (d) { var p = { id: d.id }; p[d.k] = d.v === '1'; CR.run('threadState', p); };
  CR.acts.fMove = function (d, el) { CR.run('threadState', { id: d.id, group: el.value }); };
  CR.acts.fBlockPick = function () { CR.pickOne('Block who in the forum?', function (id) { var p = CR.person(id); if (!p.forum) { CR.toast(p.first + ' has no forum profile, so there is nothing to block', { bad: true }); return; } CR.acts.forumBlock({ id: id, on: '1' }); }); };
  CR.acts.fSet = function (d) { var p = {}; p[d.k] = !CR.db.forum.settings[d.k]; CR.run('forumSettings', p, 'Setting saved'); };
  CR.acts.fSetForm = function (d, form) { CR.run('forumSettings', CR.form(form), 'Settings saved'); };
})();

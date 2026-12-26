/* Site control room: the data layer.
   The whole app changes data only through CR.api(action, payload), which returns a promise of {ok, data, error}.
   In this preview the answers come from the example data kept in this browser. To go live, replace the body of CR.api with
   the postMessage call that admin/hq.js already uses (source 'ukag-hq', or 'ukag-team' for the team actions): the action names
   that exist today are kept exactly as velo/page-code/site-admin.js has them. BUILD-NOTES.md lists every action and where it lives.
   Actions that start with an underscore exist only for the preview (other people replying, and the steps behind Undo). */
(function () {
  'use strict';
  var CR = window.CR;
  function fail(m) { throw new Error(m); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function at(path) { return path.split('.').reduce(function (o, k) { return o[k]; }, CR.db); }
  function find(path, id, what) { var l = at(path); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; fail((what || 'That item') + ' could not be found. It may have gone already.'); }
  function nid(p) { CR.db.seq = (CR.db.seq || 500) + 1; return p + CR.db.seq; }
  function now() { return new Date().toISOString(); }
  /* the three ways data changes, each handing back the step that undoes it */
  function patch(path, id, changes) { var it = find(path, id), was = {}; Object.keys(changes).forEach(function (k) { was[k] = it[k] === undefined ? null : clone(it[k]); it[k] = changes[k]; }); return ['_restore', { path: path, id: id, was: was, now: clone(changes) }]; }
  function add(path, item, top) { var l = at(path); if (top) l.unshift(item); else l.push(item); return ['_remove', { path: path, id: item.id }]; }
  function drop(path, id) { var l = at(path), it = find(path, id), i = l.indexOf(it); l.splice(i, 1); return ['_insert', { path: path, item: it, index: i }]; }
  /* set one value at a path. Passing undefined removes the key. Each step remembers what it set, so Undo can tell if it has been changed since. */
  function set(path, value) { var parts = path.split('.'), key = parts.pop(), o = parts.length ? at(parts.join('.')) : CR.db, had = key in o, was = had ? clone(o[key]) : null; if (value === undefined) delete o[key]; else o[key] = value; return ['_set', { path: path, was: was, had: had, now: value === undefined ? null : clone(value), gone: value === undefined }]; }
  function same(a, b) { return JSON.stringify(a === undefined ? null : a) === JSON.stringify(b === undefined ? null : b); }
  var STALE = 'That has been changed again since, so undoing it now would wipe the newer change. Change it by hand.';
  var LIMIT = 2000;
  function tooLong(body) { if (String(body || '').trim().length > LIMIT) fail('That message is ' + String(body).trim().length + ' characters. The most a chat message can hold is ' + LIMIT + ', so please shorten it. Nothing was sent.'); }
  /* THE one check for anything that sends: can this person, or this room, receive a chat message right now?
     Every send, retry, room post, group message and simulated reply goes through here. */
  CR.members = function (t) { /* team and crew rooms follow the volunteer records, so they never drift */
    if (t.room === 'team' || t.room === 'crew') return CR.db.people.filter(function (p) { return p.vol && p.vol.status === 'active' && (t.room === 'team' || p.vol.shows.indexOf(t.show) > -1); }).map(function (p) { return p.id; });
    return t.members || [];
  };
  CR.canReceive = function (target) {
    var out = { ok: false, why: '', go: [], out: [] };
    if (!CR.db.site.switches.chat) { out.why = 'Chat is switched off for the whole site. Turn it back on under Website first.'; return out; }
    var ids = target.ids || (target.thread ? (target.thread.kind === 'room' ? CR.members(target.thread) : target.thread.kind === 'dm' ? [target.thread.personId] : []) : [target.personId]), seen = {};
    ids.forEach(function (id) { if (seen[id]) return; seen[id] = 1; var p = CR.person(id), why = CR.cantMessage(p) || (target.thread && target.thread.room === 'trip' && window.YG.care(p) ? 'trip rooms are for adults' : ''); if (why) out.out.push({ id: id, name: p ? p.name : 'Someone', why: why }); else out.go.push(id); });
    out.ok = out.go.length > 0;
    if (!out.ok) out.why = out.out.length === 1 ? out.out[0].name.split(' ')[0] + ' cannot be messaged: ' + out.out[0].why + '.' : 'Nobody here can be messaged right now.';
    return out;
  };
  function email(title, kind, to, toJack) { CR.db.emails.unshift({ id: nid('e'), title: title, kind: kind, toEmail: to || '', toJack: !!toJack, status: 'sent', error: '', date: now(), tries: 1 }); }
  function text(v, max, need) { v = String(v == null ? '' : v).trim().slice(0, max || 500); if (need && v.length < 2) fail(need); return v; }
  function isUrl(v) { return /^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(\/\S*)?$/i.test(String(v || '').trim()); }
  function dmFor(memberId) {
    var t = CR.db.threads.filter(function (x) { return x.kind === 'dm' && x.personId === memberId; })[0];
    if (!t) { t = { id: nid('t'), kind: 'dm', personId: memberId, msgs: [], unread: 0, pinned: false, snoozedUntil: null, closed: false }; CR.db.threads.push(t); }
    return t;
  }
  function pushMsg(t, p, from) {
    tooLong(p.body); var m = { id: nid('x'), from: from, body: text(p.body, LIMIT), at: now(), seen: false };
    if (p.img) m.img = p.img; if (p.quote) m.quote = { who: text(p.quote.who, 60), body: text(p.quote.body, 160) };
    if (t.kind === 'dm' && window.YG.teen(CR.person(t.personId)) && from === 'me') {
      if (p.img) fail('No photos in a private chat with a 16 or 17 year old.'); var stop = window.YG.risky(m.body); if (stop) fail('That has ' + stop + ' in it. It does not go in a private chat with a 16 or 17 year old. Take it out, or go through their parent.');
      if (window.YG.night(CR.db)) m.hold = window.YG.morning();
    }
    t.msgs.push(m); return m;
  }
  var AUD = { all: 'members', hub: 'hub members', forum: 'forum members', volunteers: 'volunteers', traders: 'traders' };
  CR.audience = function (a) {
    return CR.db.people.filter(function (p) {
      if (p.status === 'blocked') return false;
      if (p.status === 'deleting') return false;
      if (a === 'all') return true; if (a === 'hub') return p.uses.indexOf('hub') > -1; if (a === 'forum') return p.forum && !p.forum.blocked;
      if (a === 'volunteers') return p.vol && p.vol.status === 'active'; if (a === 'traders') return p.uses.indexOf('trader') > -1; return false;
    });
  };
  CR.AUD = AUD;
  var ITEMS = { thread: 'forum.threads', photo: 'forum.photos', comment: 'forum.comments' };
  var KIND = { photo: 'photos', video: 'a video', review: 'a review', tips: 'show tips', arrivals: 'an arrivals report', social: 'a post idea', short: 'a short video', other: 'something else' };

  var D = {
    /* ---------- chat ---------- */
    message: function (p) { /* hq.web.js sendMemberMessage */
      var who = CR.person(p.memberId) || fail('Pick who the message goes to.');
      var can = CR.canReceive({ personId: who.id }); if (!can.ok) fail(can.why);
      if (text(p.body, 9999).length < 2 && !p.img) fail('Write the message first.');
      var t = dmFor(who.id), m = pushMsg(t, p, 'me'); t.closed = false; t.snoozedUntil = null;
      return { data: { threadId: t.id, msgId: m.id }, log: ['Sent a private message to ' + who.name, 'Chat'] };
    },
    roomMessage: function (p) {
      var t = find('threads', p.roomId, 'That room'); if (text(p.body, 9999).length < 2 && !p.img) fail('Write the message first.');
      var can = CR.canReceive({ thread: t }); if (!can.ok) fail(can.why);
      var m = pushMsg(t, p, 'me'); m.to = can.go; if (can.out.length) m.leftOut = can.out.map(function (o) { return o.name + ' (' + o.why + ')'; });
      return { data: { threadId: t.id, msgId: m.id, leftOut: can.out }, log: ['Posted in ' + t.name + (can.out.length ? ', leaving out ' + can.out.map(function (o) { return o.name; }).join(', ') : ''), 'Chat'] };
    },
    messageMany: function (p) {
      var can = CR.canReceive({ ids: p.ids || [] }); if (!can.ok) fail((p.ids || []).length ? can.why : 'Pick at least one person.');
      if (text(p.body, 9999).length < 2) fail('Write the message first.');
      can.go.forEach(function (id) { tooLong(CR.fill(p.body, CR.person(id).first)); var stop = window.YG.teen(CR.person(id)) && window.YG.risky(p.body); if (stop) fail('That has ' + stop + ' in it, and ' + CR.person(id).name + ' is 16 or 17. Take it out, or leave them off the list. Nothing was sent.'); });
      can.go.forEach(function (id) { var who = CR.person(id), t = dmFor(id); pushMsg(t, { body: CR.fill(p.body, who.first) }, 'me'); t.closed = false; });
      return { data: { sent: can.go.length, ids: can.go, leftOut: can.out }, log: ['Sent the same private message to ' + CR.plural(can.go.length, 'person', 'people'), 'Chat'] };
    },
    createRoom: function (p) {
      var can = CR.canReceive({ ids: p.ids || [] }); if (!can.ok) fail(can.why);
      if (can.go.length < 2) fail('A room needs at least two people who can be messaged.'); var name = text(p.name, 50, 'Give the room a name.');
      var body = CR.fill(p.body, 'all'); tooLong(body); if (text(body, 9999).length < 2) fail('Write the message first.');
      var t = { id: nid('r'), kind: 'room', room: 'mine', name: name, about: 'A room I opened', members: can.go, unread: 0, pinned: false, snoozedUntil: null, closed: false, msgs: [] };
      CR.db.threads.push(t); pushMsg(t, { body: body }, 'me');
      return { data: { threadId: t.id, leftOut: can.out }, log: ['Opened the room ' + name + ' with ' + can.go.length + ' people', 'Chat'] };
    },
    roomUpdate: function (p) { /* rename a room I opened, or add or remove someone */
      var t = find('threads', p.id, 'That room'); if (t.kind !== 'room' || t.room !== 'mine') fail('Only a room I opened can be changed here. Team, forum and trip rooms follow their own lists.');
      if (p.name != null) { var name = text(p.name, 50, 'Give the room a name.'); return { data: { msg: 'Room renamed' }, undo: [patch('threads', t.id, { name: name })], log: ['Renamed a room to ' + name, 'Chat'] }; }
      if (p.add) { var who = CR.person(p.add) || fail('Pick a person.'), why = CR.cantMessage(who); if (why) fail(who.first + ' cannot be added: ' + why + '.'); if (t.members.indexOf(who.id) > -1) fail(who.first + ' is already in this room.');
        return { data: { msg: who.first + ' added. They see messages from now on, not earlier ones' }, undo: [patch('threads', t.id, { members: t.members.concat([who.id]) })], log: ['Added ' + who.name + ' to the room ' + t.name, 'Chat'] }; }
      if (p.remove) { if (t.members.length <= 2) fail('A room needs at least two people. Close the room if it is finished.');
        return { data: { msg: CR.pname(p.remove) + ' removed from the room' }, undo: [patch('threads', t.id, { members: t.members.filter(function (m) { return m !== p.remove; }) })], log: ['Removed ' + CR.pname(p.remove) + ' from the room ' + t.name, 'Chat'] }; }
      fail('Nothing to change.');
    },
    retryMessage: function (p) { /* a retry never sends twice: if it has already gone, nothing happens */
      var t = find('threads', p.threadId, 'That conversation'), m = t.msgs.filter(function (x) { return x.id === p.msgId; })[0] || fail('That message has gone.');
      var can = CR.canReceive({ thread: t }); if (m.failed && !can.ok) fail(can.why);
      if (m.failed) { delete m.failed; m.at = now(); m.seen = false; t.msgs.splice(t.msgs.indexOf(m), 1); t.msgs.push(m); }
      return { data: { msgId: m.id } };
    },
    openChatReport: function (p) { var c = find('chatReports', p.chatId, 'That report'); return { data: {}, log: ['Opened the reported chat between ' + c.people.map(CR.pname).join(' and '), 'Chat'] }; },
    putOff: function (p) {
      if (!CR.db.putOff) CR.db.putOff = {};
      return { data: {}, undo: [set('putOff.' + p.id, p.until ? { until: p.until, title: text(p.title, 120) } : undefined)], log: [(p.until ? 'Put off until ' + CR.day(p.until) + ' ' + CR.clock(p.until) + ': ' : 'Brought back: ') + text(p.title, 120), 'Today'] };
    },
    chatNote: function (p) {
      var t = find('threads', p.threadId, 'That conversation'), m = { id: nid('x'), from: 'me', body: text(p.body, 1000, 'Write the note first.'), at: now(), note: true, seen: true };
      t.msgs.push(m); return { data: { msgId: m.id } };
    },
    chatState: function (p) {
      var t = find('threads', p.id, 'That conversation'), ch = {}, said = '';
      if ('pinned' in p) { ch.pinned = !!p.pinned; said = p.pinned ? 'Pinned' : 'Unpinned'; }
      if ('closed' in p) { ch.closed = !!p.closed; if (p.closed) ch.unread = 0; said = p.closed ? 'Closed' : 'Reopened'; }
      if ('snoozedUntil' in p) { ch.snoozedUntil = p.snoozedUntil; said = p.snoozedUntil ? 'Snoozed' : 'Snooze ended'; }
      if ('unread' in p) { ch.unread = p.unread ? Math.max(1, t.unread) : 0; said = p.unread ? 'Marked as unread' : ''; }
      var u = patch('threads', t.id, ch);
      return said && !('unread' in p) ? { data: { msg: said }, undo: [u], log: [said + ' the chat with ' + CR.threadName(t), 'Chat'] } : { data: { msg: said } };
    },
    replied: function (p) { /* command.web.js markReplied */
      var t = find('threads', p.id, 'That message'); if (t.kind !== 'contact') fail('That message could not be found.');
      return { undo: [patch('threads', t.id, { repliedOn: now(), unread: 0, closed: true })], log: ['Replied to ' + t.name + ' from the contact form', 'Chat'] };
    },
    clearChat: function (p) { /* hq.web.js clearChatReported */
      find('chatReports', p.chatId, 'That chat'); return { undo: [drop('chatReports', p.chatId)], log: ['Cleared a reported member chat', 'Chat'] };
    },
    _openChat: function (p) { var who = CR.person(p.memberId) || fail('Pick a person.'); return { data: { threadId: dmFor(who.id).id } }; },
    _incoming: function (p) {
      var t = find('threads', p.threadId), who = CR.person(p.from), can = CR.canReceive({ thread: t });
      if (!who || who.status !== 'active' || can.go.indexOf(p.from) < 0) return { data: { skipped: true } }; /* paused, blocked or switched off since: no reply arrives */
      t.msgs.push({ id: nid('x'), from: p.from, body: p.body, at: now(), seen: true });
      if (!p.watching) t.unread = (t.unread || 0) + 1; if (t.closed) t.closed = false; return { data: {} };
    },
    _seen: function (p) { var t = find('threads', p.threadId); t.msgs.forEach(function (m) { if (m.from === 'me') m.seen = true; }); return {}; },

    /* ---------- people ---------- */
    memberStatus: function (p) {
      var who = CR.person(p.id) || fail('That person could not be found.'), st = ['active', 'paused', 'blocked', 'deleting'].indexOf(p.status) > -1 ? p.status : fail('Pick a status.');
      if (CR.db.settings.admins.some(function (a) { return a.id === who.id; }) && st !== 'active') fail(who.name + ' has admin access. Remove that first.');
      if (st === 'deleting' && String(p.typed || '').trim().toLowerCase() !== who.name.toLowerCase()) fail('Type their full name exactly to go ahead.');
      var reason = st === 'active' ? '' : text(p.reason, 300, 'Please give a reason, so I know why later.');
      var said = st === 'active' ? who.name + ' is active again' : st === 'paused' ? 'Paused ' + who.name : st === 'blocked' ? 'Blocked ' + who.name : who.name + ' will be deleted in 14 days';
      return { data: { msg: said }, undo: [patch('people', who.id, { status: st, reason: reason, deleteOn: st === 'deleting' ? new Date(Date.now() + 14 * 864e5).toISOString() : null })], log: [said + (reason ? ': ' + reason : ''), 'People'] };
    },
    memberNote: function (p) {
      var who = CR.person(p.id) || fail('That person could not be found.'), notes = clone(who.notes);
      notes.unshift({ at: now(), text: text(p.text, 600, 'Write the note first.') });
      return { undo: [patch('people', who.id, { notes: notes })], log: ['Added a private note about ' + who.name, 'People'] };
    },
    saveGroup: function (p) {
      if (!(p.ids || []).length) fail('Pick at least one person.');
      if (p.id) { var ex = find('savedGroups', p.id, 'That group'), more = p.ids.filter(function (i) { return ex.ids.indexOf(i) < 0; });
        if (!more.length) fail(p.ids.length === 1 ? 'They are already in ' + ex.name + '.' : 'They are all already in ' + ex.name + '.');
        return { data: { id: ex.id, msg: CR.plural(more.length, 'person', 'people') + ' added to ' + ex.name }, undo: [patch('savedGroups', ex.id, { ids: ex.ids.concat(more) })], log: ['Added ' + CR.plural(more.length, 'person', 'people') + ' to the saved group ' + ex.name, 'People'] }; }
      var name = text(p.name, 50, 'Give the group a name.');
      var g = { id: nid('g'), name: name, ids: p.ids.slice() }; return { data: { id: g.id }, undo: [add('savedGroups', g)], log: ['Saved the group ' + name + ' with ' + CR.plural(g.ids.length, 'person', 'people'), 'People'] };
    },
    deleteGroup: function (p) { var g = find('savedGroups', p.id, 'That group'); return { undo: [drop('savedGroups', p.id)], log: ['Removed the saved group ' + g.name, 'People'] }; },

    /* ---------- volunteers (team.web.js) ---------- */
    vol: function (p) { /* setVolunteer */
      var who = CR.person(p.id); if (!who || !who.vol) fail('That volunteer could not be found.');
      var v = clone(who.vol), was = v.status, said, no = p.a === 'on' ? window.YG.volWhy(CR.db, who) : ''; if (no) fail(no);
      if (p.a === 'on') { v.status = 'active'; said = was === 'waiting' ? who.name + ' is on the team. Welcome email sent' : who.name + ' is back on the team'; if (was === 'waiting') email('Welcome to the team: ' + who.name, 'Volunteer', who.email); }
      else if (p.a === 'pause') { v.status = 'paused'; said = who.name + ' paused'; }
      else if (p.a === 'later') {
        var uses = who.uses.filter(function (u) { return u !== 'volunteer'; });
        return { data: { msg: who.name + ' not added for now' }, undo: [patch('people', who.id, { vol: null, uses: uses })], log: [who.name + ' not added for now', 'Volunteers'] };
      } else fail('Unknown choice.');
      return { data: { msg: said }, undo: [patch('people', who.id, { vol: v })], log: [said, 'Volunteers'] };
    },
    decide: function (p) { /* decideTeamWork */
      var w = find('team.work', p.id, 'That piece of work'), who = CR.pname(w.memberId), ch, said;
      if (p.a === 'check') { ch = { status: 'checking' }; said = 'Checking ' + w.title; }
      else if (p.a === 'live') { ch = { status: 'live', page: text(p.page, 120) || 'the guide', msg: '' }; said = 'Put live: ' + w.title + ' from ' + who + ', on ' + ch.page; }
      else if (p.a === 'change') { ch = { status: 'change', msg: text(p.note, 420, 'Please write a short note.') }; said = 'Asked ' + who + ' for a change on ' + w.title; }
      else if (p.a === 'no') { ch = { status: 'no' }; said = 'Not this time: ' + w.title + ' from ' + who; }
      else if (p.a === 'gone') { ch = { status: 'gone' }; said = 'Taken down: ' + w.title + ' from ' + who; }
      else if (p.a === 'keep') { ch = { status: 'live' }; said = 'Kept ' + w.title + ' live for now'; }
      else fail('Unknown choice.');
      return { data: { msg: said }, undo: [patch('team.work', w.id, ch)], log: [said, 'Volunteers'] };
    },
    addReq: function (p) { /* addTeamRequest */
      var title = text(p.t, 70), show = CR.show(p.show); if (!title || !show) fail('Please say what I need and pick the show.');
      var sort = CR.db.team.requests.reduce(function (n, r) { return Math.max(n, r.sort); }, 0) + 10;
      return { undo: [add('team.requests', { id: nid('rq'), title: title, show: show.key, kind: KIND[p.k] ? p.k : 'photo', detail: text(p.s, 140) || 'Anything you have.', sort: sort })], log: ['New request: ' + title, 'Volunteers'] };
    },
    doneReq: function (p) { var r = find('team.requests', p.id, 'That request'); return { undo: [drop('team.requests', p.id)], log: ['Request done: ' + r.title, 'Volunteers'] }; },
    upReq: function (p) { /* moveTeamRequestUp */
      var l = CR.db.team.requests.slice().sort(function (a, b) { return a.sort - b.sort; }), i = l.map(function (r) { return r.id; }).indexOf(p.id);
      if (i > 0) { var s = l[i].sort; l[i].sort = l[i - 1].sort; l[i - 1].sort = s; } return {};
    },
    note: function (p) { /* saveTeamNote */
      var who = text(p.who, 60, 'Please pick who the note is for.'), t = text(p.text, 600);
      if (who !== 'all' && !(CR.person(who) && CR.person(who).vol)) fail('That volunteer could not be found.');
      var said = (t ? 'Note saved for ' : 'Note cleared for ') + (who === 'all' ? 'everyone' : CR.pname(who));
      return { data: { msg: said }, undo: [set('team.notes.' + who, t || undefined)], log: [said, 'Volunteers'] };
    },

    /* ---------- forum ---------- */
    hideItem: function (p) { /* command.web.js hideForumItem */
      var path = ITEMS[p.kind] || fail('Pick a post, photo or comment.'), it = find(path, p.id);
      return { undo: [patch(path, p.id, { hidden: true })], log: ['Forum ' + p.kind + ' hidden: ' + (it.title || it.body).slice(0, 60), 'Forum'] };
    },
    restoreItem: function (p) { /* hq.web.js restoreForumItem */
      var path = ITEMS[p.kind] || fail('Pick a post, photo or comment.'), it = find(path, p.id);
      return { undo: [patch(path, p.id, { hidden: false })], log: ['Forum ' + p.kind + ' shown again: ' + (it.title || it.body).slice(0, 60), 'Forum'] };
    },
    clearReports: function (p) { /* command.web.js clearForumReports */
      var path = ITEMS[p.kind] || fail('Pick a post, photo or comment.'), it = find(path, p.id);
      return { undo: [patch(path, p.id, { reports: 0, reasons: [] })], log: ['Kept and cleared the reports on: ' + (it.title || it.body).slice(0, 60), 'Forum'] };
    },
    forumAction: function (p) { /* forum.web.js adminAction */
      var it;
      if (p.action === 'approvePost') { it = find('forum.pendingPosts', p.id, 'That post'); var u1 = drop('forum.pendingPosts', p.id); var th = { id: nid('f'), title: it.title, by: it.by, group: it.group, when: now(), body: it.body || '', comments: 0, likes: 0, reports: 0, reasons: [], pinned: false, locked: false, hidden: false }; return { undo: [u1, add('forum.threads', th, true)], log: ['Approved a first post: ' + it.title, 'Forum'] }; }
      if (p.action === 'rejectPost') { it = find('forum.pendingPosts', p.id, 'That post'); return { undo: [drop('forum.pendingPosts', p.id)], log: ['Turned down a first post: ' + it.title, 'Forum'] }; }
      if (p.action === 'approveGroup') { it = find('forum.pendingGroups', p.id, 'That group'); var u2 = drop('forum.pendingGroups', p.id); return { undo: [u2, set('forum.groups', CR.db.forum.groups.concat([it.title]))], log: ['Approved the forum group: ' + it.title, 'Forum'] }; }
      if (p.action === 'rejectGroup') { it = find('forum.pendingGroups', p.id, 'That group'); return { undo: [drop('forum.pendingGroups', p.id)], log: ['Turned down the forum group: ' + it.title, 'Forum'] }; }
      fail('Unknown request.');
    },
    forumBlock: function (p) { /* hq.web.js setForumBlocked */
      var who = CR.person(p.memberId) || fail('Pick a member.'); if (!who.forum) fail('They have no forum profile yet, so there is nothing to block.');
      var f = clone(who.forum); f.blocked = p.blocked === true;
      var said = (f.blocked ? 'Blocked in the forum: ' : 'Unblocked in the forum: ') + who.name;
      return { data: { msg: said }, undo: [patch('people', who.id, { forum: f })], log: [said + (p.reason ? '. ' + text(p.reason, 200) : ''), 'Forum'] };
    },
    threadState: function (p) {
      var t = find('forum.threads', p.id, 'That thread'), ch = {}, said;
      if ('pinned' in p) { ch.pinned = !!p.pinned; said = (p.pinned ? 'Pinned' : 'Unpinned') + ' the thread: ' + t.title; }
      else if ('locked' in p) { ch.locked = !!p.locked; said = (p.locked ? 'Locked' : 'Unlocked') + ' the thread: ' + t.title; }
      else if ('group' in p) { if (CR.db.forum.groups.indexOf(p.group) < 0) fail('Pick a group.'); ch.group = p.group; said = 'Moved to ' + p.group + ': ' + t.title; }
      else fail('Unknown choice.');
      return { data: { msg: said.split(':')[0] }, undo: [patch('forum.threads', t.id, ch)], log: [said, 'Forum'] };
    },
    forumSettings: function (p) {
      var cur = CR.db.forum.settings, steps = [];
      Object.keys(p).forEach(function (k) { if (!(k in cur)) return; var v = k === 'hideAfterReports' ? Math.min(10, Math.max(1, parseInt(p[k], 10) || 3)) : k === 'blockedWords' ? text(p[k], 400) : !!p[k]; if (!same(cur[k], v)) steps.push(set('forum.settings.' + k, v)); });
      if (!steps.length) return { data: { msg: 'Nothing changed' } };
      return { undo: steps, log: ['Changed the forum moderation settings', 'Forum'] };
    },

    /* ---------- Airshow Hub ---------- */
    upload: function (p) { /* hq.web.js decideUpload */
      var u = find('hub.uploads', p.id, 'That photo'); if (p.a !== 'live' && p.a !== 'remove') fail('Pick put live or remove.');
      var said = 'Show Day programme photo ' + (p.a === 'live' ? 'put live' : 'removed') + ': ' + u.title;
      return { data: { msg: p.a === 'live' ? 'Put live on Show Day' : 'Photo removed' }, undo: [drop('hub.uploads', p.id)], log: [said, 'Airshow Hub'] };
    },
    groupNotice: function (p) { /* hq.web.js sendGroupNotice */
      if (!AUD[p.audience]) fail('Pick who the notice is for.');
      var ids = CR.audience(p.audience); if (p.check === true) return { data: { audience: p.audience, count: ids.length } };
      var heading = text(p.heading, 80); if (!heading) fail('Give the notice a heading.'); if (!ids.length) fail('Nobody is in that group yet.');
      var link = text(p.link, 200); if (link && !/^[a-z0-9\-\/]+$/i.test(link) && !isUrl(link)) fail('The link should be a page on the site, like uk-airshow-calendar, or a full https address.');
      var n = { id: nid('n'), audience: p.audience, heading: heading, body: text(p.body, 300), link: link, sent: ids.length, read: 0, at: now(), endsAt: p.endsAt || '' };
      CR.db.hub.notices.unshift(n);
      return { data: { sent: ids.length, msg: 'Notice sent to ' + ids.length + ' ' + AUD[p.audience] }, log: ['Notice sent to ' + ids.length + ' ' + AUD[p.audience] + ': ' + heading, 'Airshow Hub'] };
    },
    hideCrowd: function (p) {
      var c = find('hub.crowd', p.id, 'That report');
      return { data: { msg: p.hidden ? 'Report hidden from Show Day' : 'Report shown again' }, undo: [patch('hub.crowd', p.id, { hidden: !!p.hidden })], log: [(p.hidden ? 'Hid a crowd report: ' : 'Showed a crowd report again: ') + c.title, 'Airshow Hub'] };
    },

    /* ---------- Show Day ---------- */
    saveOrder: function (p) { /* saves my working copy only. Visitors see nothing until publishOrder. */
      var s = CR.show(p.show) || fail('Pick a show.'), o = p.order || fail('Nothing to save.');
      var orders = CR.db.showday.orders, cur = orders[s.key] || { live: null, draft: null, prev: null, publishedAt: null };
      cur.draft = { notice: text(o.notice, 200), noticeOn: !!o.noticeOn, items: o.items }; orders[s.key] = cur; return { data: {} };
    },
    publishOrder: function (p) {
      var s = CR.show(p.show) || fail('Pick a show.'), cur = CR.db.showday.orders[s.key]; if (!cur || !cur.draft) fail('There is nothing to publish yet.');
      cur.draft.items.forEach(function (it) { if (!/^\d\d:\d\d$/.test(it.time)) fail('Every slot needs a time, like 14:05.'); if (!text(it.name)) fail('Every slot needs a name.'); });
      if (cur.draft.noticeOn && !text(cur.draft.notice)) fail('Write the notice, or switch it off.');
      var n = clone(cur); n.prev = n.live; n.live = clone(n.draft); n.publishedAt = now();
      return { data: { msg: 'Published. Visitors see it now' }, undo: [set('showday.orders.' + s.key, n)], log: ['Published the running order for ' + s.name, 'Show Day'] };
    },
    revertOrder: function (p) {
      var s = CR.show(p.show) || fail('Pick a show.'), cur = CR.db.showday.orders[s.key]; if (!cur || !cur.prev) fail('There is no earlier version to go back to.');
      var n = clone(cur), was = n.live; n.live = n.prev; n.draft = clone(n.prev); n.prev = was; n.publishedAt = now();
      return { data: { msg: 'Back to the previous version' }, undo: [set('showday.orders.' + s.key, n)], log: ['Went back to the previous running order for ' + s.name, 'Show Day'] };
    },

    /* ---------- shows and facts. The rule: no official source link, no confirmed fact. ---------- */
    saveFact: function (p) {
      var s = CR.show(p.show) || fail('Pick a show.'); if (!(p.field in s.facts) || typeof s.facts[p.field] !== 'object') fail('Unknown fact.');
      var v = text(p.value, 200), src = text(p.sourceUrl, 300), nv, sp = 'shows.' + CR.db.shows.indexOf(s) + '.facts.';
      if (p.confirmed) {
        if (!v) fail('Write the fact first.');
        if (!isUrl(src)) fail('I can only save this as confirmed with a link to the official source, starting https. Without one, visitors see that we are awaiting official confirmation.');
        nv = { v: v, src: src, checked: now() };
      } else nv = { v: '', src: '', checked: null };
      return { data: { msg: p.confirmed ? 'Saved as confirmed' : 'Set to awaiting official confirmation' }, undo: [set(sp + p.field, nv)], log: [(p.confirmed ? 'Confirmed ' : 'Set to awaiting: ') + p.label + ' for ' + s.name, 'Shows and facts'] };
    },
    factChecked: function (p) {
      var s = CR.show(p.show) || fail('Pick a show.'), f = s.facts[p.field]; if (!f || !f.v) fail('There is nothing confirmed to check yet.');
      return { data: { msg: 'Marked as checked today' }, undo: [set('shows.' + CR.db.shows.indexOf(s) + '.facts.' + p.field + '.checked', now())], log: ['Checked ' + p.label + ' for ' + s.name + ' against the official source', 'Shows and facts'] };
    },
    saveStatus: function (p) {
      var s = CR.show(p.show) || fail('Pick a show.'), tag = text(p.statusTag, 30), src = text(p.sourceUrl, 300), sp = 'shows.' + CR.db.shows.indexOf(s) + '.facts.';
      if (tag === 'Cancelled' && !isUrl(src)) fail('A show can only be marked as cancelled with a link to the official announcement.');
      if (src && !isUrl(src)) fail('The source link should be a full address starting https.');
      return { data: { msg: 'Status saved' }, undo: [set(sp + 'statusTag', tag), set(sp + 'statusMessage', text(p.statusMessage, 200)), set(sp + 'statusSource', src)], log: ['Status for ' + s.name + ': ' + (tag || 'none'), 'Shows and facts'] };
    },
    addShow: function (p) { /* a new show starts with every fact awaiting official confirmation */
      var name = text(p.name, 80, 'Give the show its name.'), url = text(p.officialUrl, 300); if (!isUrl(url)) fail('A new show needs its official website, starting https, so every fact can be checked against it.');
      var key = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || nid('show'); if (CR.show(key)) fail('There is already a show with that name.');
      var blank = function () { return { v: '', src: '', checked: null }; };
      var show = { id: key, key: key, name: name, short: text(p.short, 20) || name.split(' ').slice(0, 2).join(' '), venue: '', county: '', events: [], lineup: [], news: [],
        facts: { dateText: blank(), venue: blank(), postcode: blank(), gatesOpen: blank(), entry: blank(), prices: blank(), ticketsUrl: blank(), statusTag: '', statusMessage: '', statusSource: '', officialUrl: url } };
      return { data: { msg: name + ' added. Every fact is awaiting official confirmation', key: key }, undo: [add('shows', show)], log: ['New show added: ' + name, 'Shows and facts'] };
    },
    saveEvent: function (p) { /* a calendar date needs its official link, like any other fact */
      var s = CR.show(p.show) || fail('Pick a show.'), start = text(p.start, 10), end = text(p.end, 10) || start, url = text(p.url, 300);
      if (!/^\d{4}-\d\d-\d\d$/.test(start) || !/^\d{4}-\d\d-\d\d$/.test(end) || end < start) fail('Set the first and last day.');
      if (!isUrl(url)) fail('A date can only go in the calendar with a link to the official source, starting https.');
      var d = function (iso) { var x = new Date(iso + 'T12:00:00'); return x.getDate() + ' ' + ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][x.getMonth()]; };
      var ev = { id: p.id || nid('ev'), name: text(p.name, 80) || s.name, start: start, end: end, text: (start === end ? d(start) : d(start).split(' ')[0] + (start.slice(5, 7) === end.slice(5, 7) ? '' : ' ' + d(start).split(' ')[1]) + ' to ' + d(end)) + ' ' + start.slice(0, 4), note: text(p.note, 120), url: url };
      var evs = clone(s.events), i = evs.map(function (e) { return e.id; }).indexOf(p.id); if (p.id && i > -1) evs[i] = ev; else evs.push(ev);
      evs.sort(function (a, b) { return a.start < b.start ? -1 : 1; });
      return { data: { msg: 'Date saved with its official link' }, undo: [patch('shows', s.key, { events: evs })], log: ['Calendar date for ' + s.name + ': ' + ev.text, 'Shows and facts'] };
    },
    removeEvent: function (p) { var s = CR.show(p.show) || fail('Pick a show.'); return { data: { msg: 'Date removed from the calendar' }, undo: [patch('shows', s.key, { events: s.events.filter(function (e, i) { return (e.id || 'i' + i) !== p.id; }) })], log: ['Removed a calendar date for ' + s.name, 'Shows and facts'] }; },
    saveLineup: function (p) {
      var s = CR.show(p.show) || fail('Pick a show.'), name = text(p.aircraftName, 80, 'Name the aircraft or team.'), st = ['Confirmed', 'Listed', 'Cancelled'].indexOf(p.status) > -1 ? p.status : 'Listed', src = text(p.sourceUrl, 300);
      if (st === 'Confirmed' && !isUrl(src)) fail('An aircraft can only be saved as confirmed with a link to the official source, starting https. Save it as listed until the organiser confirms it.');
      if (src && !isUrl(src)) fail('The source link should be a full address starting https.');
      var row = { id: nid('a'), aircraftName: name, operator: text(p.operator, 80), event: text(p.event, 80), status: st, flying: p.role !== 'static', staticDisplay: p.role === 'static', sourceUrl: src, sourceCheckedAt: src ? now() : null };
      return { data: { msg: name + ' added as ' + st.toLowerCase() }, undo: [patch('shows', s.key, { lineup: s.lineup.concat([row]) })], log: ['Line up for ' + s.name + ': added ' + name + ' as ' + st.toLowerCase(), 'Shows and facts'] };
    },
    lineupStatus: function (p) {
      var s = CR.show(p.show) || fail('Pick a show.'), l = clone(s.lineup), r = l.filter(function (x) { return x.id === p.id; })[0] || fail('That aircraft has gone.');
      if (p.status === 'Confirmed' && !isUrl(r.sourceUrl)) fail('This one has no official source link, so it cannot be confirmed. Remove it and add it again with the link.');
      r.status = p.status; return { data: { msg: r.aircraftName + ' is now ' + p.status.toLowerCase() }, undo: [patch('shows', s.key, { lineup: l })], log: ['Line up for ' + s.name + ': ' + r.aircraftName + ' is ' + p.status.toLowerCase(), 'Shows and facts'] };
    },
    removeLineup: function (p) {
      var s = CR.show(p.show) || fail('Pick a show.'), r = s.lineup.filter(function (x) { return x.id === p.id; })[0] || fail('That aircraft has gone.');
      return { data: { msg: r.aircraftName + ' removed' }, undo: [patch('shows', s.key, { lineup: s.lineup.filter(function (x) { return x.id !== p.id; }) })], log: ['Line up for ' + s.name + ': removed ' + r.aircraftName, 'Shows and facts'] };
    },
    saveNews: function (p) {
      var s = CR.show(p.show) || fail('Pick a show.'), title = text(p.title, 120, 'Give the news a heading.'), src = text(p.sourceUrl, 300);
      if (!isUrl(src)) fail('News needs a link to the official source, starting https, so visitors can check it.');
      var n = { id: nid('nw'), title: title, body: text(p.body, 500), sourceUrl: src, at: now() };
      return { data: { msg: 'News added' }, undo: [patch('shows', s.key, { news: [n].concat(s.news) })], log: ['News for ' + s.name + ': ' + title, 'Shows and facts'] };
    },
    removeNews: function (p) {
      var s = CR.show(p.show) || fail('Pick a show.');
      return { data: { msg: 'News removed' }, undo: [patch('shows', s.key, { news: s.news.filter(function (x) { return x.id !== p.id; }) })], log: ['Removed a news item for ' + s.name, 'Shows and facts'] };
    },

    /* ---------- traders (traders.web.js) and adverts (business.web.js) ---------- */
    approveTrader: function (p) {
      var t = find('traders', p.id, 'That trader'), ch = t.status === 'pending' ? { status: 'live', lastChecked: now() } : { changes: [], lastChecked: now() };
      if (t.changes.length) { ch.changes = []; t.changes.forEach(function (c) { if (c.field === 'About') ch.about = c.now; }); }
      if (t.status === 'pending') email('Trader approved: ' + t.name, 'Trader', CR.person(t.memberId) ? CR.person(t.memberId).email : '');
      var said = t.status === 'pending' ? t.name + ' is live in the directory' : 'Changes to ' + t.name + ' are live';
      return { data: { msg: said }, undo: [patch('traders', t.id, ch)], log: [said, 'Traders and adverts'] };
    },
    sendBackTrader: function (p) {
      var t = find('traders', p.id, 'That trader'), note = text(p.note, 500, 'Please write a short note to say what to change.');
      return { data: { msg: 'Sent back to ' + t.name + ' with my note' }, undo: [patch('traders', t.id, { status: t.status === 'pending' ? 'sentBack' : t.status, changes: [], adminNote: note })], log: ['Sent back: ' + t.name, 'Traders and adverts'] };
    },
    traderStatus: function (p) {
      var t = find('traders', p.id, 'That trader'), st = p.status === 'live' || p.status === 'paused' ? p.status : fail('Unknown status.');
      return { data: { msg: t.name + (st === 'live' ? ' is live again' : ' is paused') }, undo: [patch('traders', t.id, { status: st })], log: [t.name + (st === 'live' ? ' set live' : ' paused'), 'Traders and adverts'] };
    },
    traderChecked: function (p) { var t = find('traders', p.id, 'That trader'); return { data: { msg: 'Marked as checked today' }, undo: [patch('traders', t.id, { lastChecked: now() })], log: ['Checked the listing for ' + t.name, 'Traders and adverts'] }; },
    acceptAdvert: function (p) {
      var a = find('adverts', p.id, 'That booking'); if (a.stage !== 'new') fail('That booking has already moved on.');
      var amount = Math.round(Number(p.amount)); if (!(amount > 0)) fail('Set the price in pounds first.');
      email('Advert accepted: ' + a.business, 'Advert', a.email);
      return { data: { msg: 'Accepted. The agreement email has gone to ' + a.contact }, undo: [patch('adverts', a.id, { stage: 'accepted', amount: amount })], log: ['Advert accepted: ' + a.business + ' at £' + amount, 'Traders and adverts'] };
    },
    declineAdvert: function (p) {
      var a = find('adverts', p.id, 'That booking'), note = text(p.note, 500, 'Please write a short note to say why.');
      return { data: { msg: 'Declined, with my note' }, undo: [patch('adverts', a.id, { stage: 'declined', note: note })], log: ['Advert declined: ' + a.business, 'Traders and adverts'] };
    },
    approveArtwork: function (p) {
      var a = find('adverts', p.id, 'That booking'); if (a.stage !== 'artwork') fail('There is no artwork waiting on that booking.');
      return { data: { msg: 'Artwork approved for ' + a.business }, undo: [patch('adverts', a.id, { stage: 'approved' })], log: ['Artwork approved: ' + a.business, 'Traders and adverts'] };
    },
    askForChanges: function (p) {
      var a = find('adverts', p.id, 'That booking'), note = text(p.note, 500, 'Please write a short note to say what to change.'); if (a.stage !== 'artwork') fail('There is no artwork waiting on that booking.');
      return { data: { msg: 'Asked ' + a.contact + ' for new artwork' }, undo: [patch('adverts', a.id, { stage: 'changes', note: note })], log: ['Asked for artwork changes: ' + a.business, 'Traders and adverts'] };
    },
    sendPaymentLink: function (p) {
      var a = find('adverts', p.recordId, 'That booking'); if (a.stage !== 'agreed') fail('There is nothing to pay on that one yet.');
      if (!CR.db.site.switches.traderPayments) fail('Trader payments are switched off, so the link would be held. Switch them on under Website first.');
      email('Payment link: ' + a.business, 'Payment', a.email); return { data: { msg: 'Payment link sent to ' + a.contact }, log: ['Payment link sent: ' + a.business, 'Traders and adverts'] };
    },
    renewAdvert: function (p) {
      var a = find('adverts', p.id, 'That booking'); email('Time to renew: ' + a.business, 'Advert', a.email);
      return { data: { msg: 'Renewal email sent to ' + a.contact }, undo: [patch('adverts', a.id, { renewAsked: now() })], log: ['Asked ' + a.business + ' about renewing', 'Traders and adverts'] };
    },
    newPaymentLink: function (p) {
      var pay = find('payments', p.id, 'That payment'); if (pay.status !== 'expired') fail('That link has not expired.');
      if (!CR.db.site.switches.traderPayments) fail('Trader payments are switched off, so a new link would be held. Switch them on under Website first.');
      email('New payment link: ' + pay.title, 'Payment', '');
      return { data: { msg: 'A fresh payment link has been sent' }, undo: [patch('payments', pay.id, { status: 'open', at: now() })], log: ['Sent a fresh payment link: ' + pay.title, 'Traders and adverts'] };
    },
    markPaidByHand: function (p) {
      var a = find('adverts', p.id, 'That booking'); if (a.stage !== 'agreed') fail('That booking is not waiting for payment.');
      var steps = [patch('adverts', a.id, { stage: 'paid' })], pay = CR.db.payments.filter(function (x) { return x.ref === a.id && x.status === 'open'; })[0];
      if (pay) steps.push(patch('payments', pay.id, { status: 'paid' }));
      return { data: { msg: a.business + ' marked as paid' }, undo: steps, log: ['Marked as paid by hand: ' + a.business, 'Traders and adverts'] };
    },

    /* ---------- website (admin.web.js) ---------- */
    check: function (p) { /* setCheck */
      var pg = find('site.pages', p.id, 'That page'), f = ['desktop', 'mobile', 'tablet'].indexOf(p.field) > -1 ? p.field : fail('Pick desktop, mobile or tablet.');
      var ch = { lastChecked: now() }; ch[f] = ['Clear', 'Check', 'Not checked'].indexOf(p.value) > -1 ? p.value : fail('Pick Clear or Check.');
      patch('site.pages', pg.id, ch); return { data: {} };
    },
    publish: function () { set('site.live', true); set('site.offline', null); set('site.lastPublished', now()); return { data: { msg: 'The site is published' }, log: ['Site published from the control room', 'Website'] }; },
    unpublish: function (p) {
      set('site.live', false); set('site.offline', { message: text(p.message, 200) || 'We are making some changes. Please come back soon.', backAt: p.backAt || '', since: now() });
      return { data: { msg: 'The site is offline' }, log: ['Site taken offline from the control room' + (p.backAt ? ', due back ' + CR.day(p.backAt) + ' ' + CR.clock(p.backAt) : ''), 'Website'] };
    },
    saveBanner: function (p) {
      var b = { on: !!p.on, text: text(p.text, 120), linkText: text(p.linkText, 40), link: text(p.link, 200), tone: ['navy', 'teal', 'red'].indexOf(p.tone) > -1 ? p.tone : 'navy', endsAt: p.endsAt || '' };
      if (b.on && !b.text) fail('Write the banner first, or switch it off.');
      return { data: { msg: b.on ? 'Banner is showing on every page' : 'Banner saved, and switched off' }, undo: [set('site.banner', b)], log: [b.on ? 'Site banner on: ' + b.text : 'Site banner off', 'Website'] };
    },
    setSwitch: function (p) {
      if (!(p.key in CR.db.site.switches)) fail('Unknown switch.');
      return { data: { msg: p.label + (p.on ? ' switched on' : ' switched off') }, undo: [set('site.switches.' + p.key, !!p.on)], log: [p.label + (p.on ? ' switched on' : ' switched off'), 'Website'] };
    },
    saveMenu: function (p) {
      var doors = p.doors; if (!Array.isArray(doors) || doors.length !== 5) fail('The menu has five doors.');
      return { data: { msg: 'Menu order saved' }, undo: [set('site.doors', doors)], log: ['Changed the menu order', 'Website'] };
    },

    /* ---------- emails (business.web.js) ---------- */
    resendEmail: function (p) {
      var e = find('emails', p.id, 'That email'); if (e.status === 'sent') fail('That email is not waiting to be sent again.');
      if (e.status === 'held' && e.kind === 'Payment' && !CR.db.site.switches.traderPayments) fail('Trader payments are still switched off, so this would be held again. Switch them on under Website first.');
      return { data: { msg: 'Sent again. It went this time' }, undo: [patch('emails', e.id, { status: 'sent', error: '', tries: e.tries + 1, date: now() })], log: ['Sent an email again: ' + e.title, 'Emails and notices'] };
    },

    /* ---------- plans (admin.web.js) ---------- */
    planStatus: function (p) {
      var pl = find('plans', p.id, 'That job'), st = ['Scheduled', 'Boarding', 'Delayed', 'Departed'].indexOf(p.status) > -1 ? p.status : fail('Pick a status.');
      return { data: { msg: st === 'Departed' ? 'Finished: ' + pl.title : 'Plan updated' }, undo: [patch('plans', pl.id, { status: st, doneOn: st === 'Departed' ? now().slice(0, 10) : '' })], log: st === 'Departed' ? ['Finished: ' + pl.title, 'Plans'] : null };
    },
    addPlan: function (p) { var t = text(p.title, 90); if (!t) fail('Give the job a name.'); return { data: { msg: 'Plan added' }, undo: [add('plans', { id: nid('pl'), title: t, detail: text(p.detail, 200), due: p.due || 'LATER', gate: text(p.gate, 40), status: 'Scheduled' })], log: ['New plan: ' + t, 'Plans'] }; },
    addIdea: function (p) { var t = text(p.title, 90); if (!t) fail('Give the idea a name.'); return { data: { msg: 'Idea added' }, undo: [add('ideas', { id: nid('id'), title: t, detail: text(p.detail, 200), area: text(p.area, 40), votes: 0, status: 'standby' })], log: ['New idea: ' + t, 'Plans'] }; },
    editPlan: function (p) { var t = text(p.title, 90, 'Give it a name.'), path = p.kind === 'idea' ? 'ideas' : 'plans'; find(path, p.id, 'That one'); return { data: { msg: 'Saved' }, undo: [patch(path, p.id, { title: t, detail: text(p.detail, 200) })], log: ['Changed: ' + t, 'Plans'] }; },
    removePlan: function (p) { var path = p.kind === 'idea' ? 'ideas' : 'plans', it = find(path, p.id, 'That one'); return { data: { msg: 'Removed' }, undo: [drop(path, p.id)], log: ['Removed: ' + it.title, 'Plans'] }; },
    vote: function (p) { var i = find('ideas', p.id, 'That idea'); i.votes = (i.votes || 0) + 1; return { data: { votes: i.votes } }; },
    schedule: function (p) {
      var i = find('ideas', p.id, 'That idea');
      return { data: { msg: 'Moved to the plans' }, undo: [patch('ideas', i.id, { status: 'scheduled' }), add('plans', { id: nid('pl'), title: i.title, detail: i.detail, due: p.due || 'WINTER', gate: i.area, status: 'Scheduled', fromIdea: i.id })], log: ['Idea moved to the plans: ' + i.title, 'Plans'] };
    },
    log: function (p) { var w = text(p.what, 200); if (!w) fail('Say what changed.'); return { data: { msg: 'Added to the log' }, log: [w, text(p.area, 40) || 'Notes'] }; },

    /* ---------- site settings ---------- */
    saveReply: function (p) {
      var name = text(p.name, 50, 'Give the reply a short name.'), body = text(p.text, 800, 'Write the reply first.');
      if (p.id) return { data: { msg: 'Saved reply updated' }, undo: [patch('settings.replies', p.id, { name: name, text: body })], log: ['Changed the saved reply: ' + name, 'Site settings'] };
      return { data: { msg: 'Saved reply added' }, undo: [add('settings.replies', { id: nid('sr'), name: name, text: body })], log: ['New saved reply: ' + name, 'Site settings'] };
    },
    removeReply: function (p) { var r = find('settings.replies', p.id, 'That reply'); return { data: { msg: 'Saved reply removed' }, undo: [drop('settings.replies', p.id)], log: ['Removed the saved reply: ' + r.name, 'Site settings'] }; },
    saveNotify: function (p) { var n = clone(CR.db.settings.notify); if (!(p.key in n)) fail('Unknown choice.'); n[p.key] = !!p.on; set('settings.notify', n); return { data: {} }; },
    saveQuiet: function (p) {
      if (!/^\d\d:\d\d$/.test(p.from) || !/^\d\d:\d\d$/.test(p.to)) fail('Write both times on the 24 hour clock, like 21:00 and 07:30.');
      return { data: { msg: p.on ? 'Quiet hours saved' : 'Quiet hours are off' }, undo: [set('settings.quiet', { on: !!p.on, from: p.from, to: p.to })], log: [p.on ? 'Quiet hours set from ' + p.from + ' to ' + p.to : 'Quiet hours switched off', 'Site settings'] };
    },
    addAdmin: function (p) {
      var who = CR.person(p.memberId) || fail('Pick a person.'); if (who.status !== 'active') fail('Only an active member can be given admin access.'); if (window.YG.care(who)) fail('Everyone on the admin team has to be 18 or over.');
      if (CR.db.settings.admins.some(function (a) { return a.id === who.id; })) fail(who.name + ' already has admin access.');
      return { data: { msg: who.name + ' can now open the control room' }, undo: [add('settings.admins', { id: who.id, name: who.name, role: CR.db.x.perms[p.role] ? p.role : 'View only', email: who.email })], log: ['Gave admin access to ' + who.name, 'Site settings'] };
    },
    removeAdmin: function (p) {
      var a = find('settings.admins', p.id, 'That person'); if (a.role === 'Owner') fail('The owner account cannot be removed.');
      return { data: { msg: a.name + ' no longer has admin access' }, undo: [drop('settings.admins', p.id)], log: ['Removed admin access from ' + a.name, 'Site settings'] };
    },

    /* ---------- undo, and the steps behind it ---------- */
    undo: function (p) { /* puts back only what that one action changed, and refuses if any of it has been changed again since */
      var e = find('log', p.id, 'That log entry'); if (!e.undo || e.undone) fail('That one cannot be undone any more.');
      var keep = JSON.stringify(CR.db);
      try { e.undo.slice().reverse().forEach(function (step) { D[step[0]](step[1]); }); }
      catch (err) { var back = JSON.parse(keep); Object.keys(CR.db).forEach(function (k) { delete CR.db[k]; }); Object.keys(back).forEach(function (k) { CR.db[k] = back[k]; }); throw err; }
      find('log', p.id).undone = true; return { data: {}, log: ['Undone: ' + e.text, e.area] };
    },
    _restore: function (p) { var it = find(p.path, p.id); if (p.now) Object.keys(p.now).forEach(function (k) { if (!same(it[k], p.now[k])) fail(STALE); }); Object.keys(p.was).forEach(function (k) { it[k] = p.was[k]; }); },
    _remove: function (p) { var l = at(p.path); for (var i = l.length - 1; i >= 0; i--) if (l[i].id === p.id) l.splice(i, 1); },
    _insert: function (p) { var l = at(p.path); if (!l.some(function (x) { return x.id === p.item.id; })) l.splice(Math.min(p.index, l.length), 0, p.item); },
    _set: function (p) { var parts = p.path.split('.'), key = parts.pop(), o = parts.length ? at(parts.join('.')) : CR.db; if ('now' in p && !same(key in o ? o[key] : null, p.now)) fail(STALE); if (p.had === false) delete o[key]; else o[key] = p.was; }
  };

  CR._D = D; CR._h = { fail: fail, find: find, nid: nid, now: now, patch: patch, add: add, drop: drop, set: set, text: text, clone: clone, isUrl: isUrl };

  CR.api = function (action, payload) {
    return new Promise(function (resolve) {
      setTimeout(function () {
        var fn = D[action], res;
        if (!fn) { resolve({ ok: false, error: 'Unknown request.' }); return; }
        var no = CR.guard && CR.guard(action); if (no) { resolve({ ok: false, error: no }); return; }
        try {
          var out = fn(payload || {}) || {}, logId = '';
          if (out.log) { var entry = { id: 'l' + (CR.db.seq = (CR.db.seq || 500) + 1), at: now(), text: out.log[0], area: out.log[1] }; if (out.undo && out.undo.length) entry.undo = out.undo; CR.db.log.unshift(entry); logId = entry.id; }
          if (CR.db.log.length > 300) CR.db.log.length = 300;
          res = { ok: true, data: out.data || {}, undo: !!(out.undo && out.undo.length && out.log), logId: logId };
        } catch (e) { res = { ok: false, error: e && e.message ? e.message : 'Something went wrong.' }; }
        CR.save(); resolve(res);
      }, 70);
    });
  };
})();

/* Chat: one inbox for volunteers, forum members, Airshow Hub members, traders and contact form messages, plus the rooms.
   One person has one thread, whichever parts of the site they use. In this preview the example people answer after a moment. */
(function () {
  'use strict';
  var CR = window.CR, html = CR.html, $ = CR.$, $$ = CR.$$;
  function ui() { var u = CR.ui.chat; if (!u.mode) { u.mode = {}; u.quote = {}; u.attach = {}; u.typing = {}; u.landed = {}; u.from = 'all'; u.state = 'open'; u.q = ''; u.view = 'inbox'; u.pane = 'list'; u.newBelow = 0; } return u; }
  function drafts() { return CR.db.drafts || (CR.db.drafts = {}); }
  var saveSoon = 0;
  function thread(id) { return CR.db.threads.filter(function (t) { return t.id === id; })[0] || null; }
  function snoozed(t) { return !!(t.snoozedUntil && new Date(t.snoozedUntil).getTime() > Date.now()); }
  function lastAt(t) { return t.msgs.length ? t.msgs[t.msgs.length - 1].at : new Date().toISOString(); }
  function first(t) { return t.kind === 'room' ? 'all' : CR.threadName(t).split(' ')[0]; }
  /* the first name token reads as plain words in every box: [first name] */
  CR.TOKEN = '[first name]';
  CR.fill = function (text, name) { return String(text || '').replace(/\{first\}|\[first name\]/gi, name); };
  CR.badToken = function (text) { return /[{}]|\[first|first name\]/i.test(CR.fill(text, 'x')) ? 'Something is left over from the first name marker. Use the Insert first name button, or take the brackets out.' : ''; };
  CR.acts.insToken = function (d) { var el = document.getElementById(d.into); if (!el) return; var a = el.selectionStart == null ? el.value.length : el.selectionStart; el.value = el.value.slice(0, a) + CR.TOKEN + el.value.slice(el.selectionEnd == null ? a : el.selectionEnd); el.focus(); el.setSelectionRange(a + CR.TOKEN.length, a + CR.TOKEN.length); el.dispatchEvent(new Event('input', { bubbles: true })); };
  CR.threadName = function (t) { return t.kind === 'dm' ? CR.pname(t.personId) : t.name; };
  /* why I cannot write to someone, or '' if I can */
  CR.cantMessage = function (p) {
    if (!p) return 'no account';
    if (p.status === 'blocked') return 'blocked'; if (p.status === 'deleting') return 'account closing';
    if (p.chatOff) return 'has chat turned off'; return window.YG.why(CR.db, p);
  };
  function sub(t) {
    if (t.kind === 'room') return t.about + ', ' + CR.plural(CR.members(t).length, 'person', 'people');
    if (t.kind === 'contact') return 'Contact form, no account';
    var p = CR.person(t.personId); return p ? CR.usesText(p) + (window.YG.teen(p) ? ', 16 or 17' : '') + (p.status !== 'active' ? ', ' + p.status : '') : '';
  }
  var FROM = [['all', 'Everyone'], ['volunteer', 'Volunteers'], ['forum', 'Forum members'], ['hub', 'Airshow Hub members'], ['trader', 'Traders and advertisers'], ['contact', 'Contact form'], ['rooms', 'Rooms']];
  function inFrom(t, f) {
    if (f === 'all') return true; if (f === 'rooms') return t.kind === 'room'; if (f === 'contact') return t.kind === 'contact';
    if (t.kind !== 'dm') return false; var p = CR.person(t.personId); if (!p) return false;
    return f === 'trader' ? p.uses.indexOf('trader') > -1 || p.uses.indexOf('advert') > -1 : p.uses.indexOf(f) > -1;
  }
  function inState(t, s) { return s === 'open' ? !t.closed && !snoozed(t) : s === 'unread' ? t.unread > 0 && !t.closed : s === 'snoozed' ? snoozed(t) && !t.closed : t.closed; }
  function shown() {
    var u = ui(), q = u.q.trim().toLowerCase();
    return CR.db.threads.filter(function (t) {
      if (q) return (CR.threadName(t) + ' ' + (t.topic || '')).toLowerCase().indexOf(q) > -1 || t.msgs.some(function (m) { return (m.body || '').toLowerCase().indexOf(q) > -1; });
      return inFrom(t, u.from) && inState(t, u.state);
    }).sort(function (a, b) { return (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || new Date(lastAt(b)) - new Date(lastAt(a)); });
  }

  /* ---------- the list ---------- */
  function listPane() {
    var u = ui(), list = shown(), all = CR.db.threads, rep = CR.db.chatReports.length, dr = drafts();
    var n = function (f) { return all.filter(function (t) { return inFrom(t, f) && t.unread > 0 && !t.closed && !snoozed(t); }).length; };
    return html`<section class="c-list" aria-label="Conversations">
      <div class="c-tools">
        <div class="btns"><button type="button" class="btn" data-act="newChat">New chat</button><button type="button" class="btn line" data-act="messageMany">Message several</button></div>
        <input class="in" type="search" id="chatQ" data-search data-safe data-input="chatQ" value="${u.q}" placeholder="Search" aria-label="Search names and messages">
        <div class="c-two">
          <select class="in" data-change="chatFrom" data-safe aria-label="Where they signed up">${FROM.map(function (f) { var c = n(f[0]); return html`<option value="${f[0]}" ${u.from === f[0] ? CR.raw('selected') : ''}>${f[1]}${c ? ' (' + c + ')' : ''}</option>`; })}</select>
          <select class="in" data-change="chatStateF" data-safe aria-label="Which conversations">${[['open', 'Open'], ['unread', 'Unread'], ['snoozed', 'Snoozed'], ['closed', 'Closed']].map(function (s) { return html`<option value="${s[0]}" ${u.state === s[0] ? CR.raw('selected') : ''}>${s[1]}</option>`; })}</select>
        </div>
        <button type="button" class="btn line sm" data-act="chatReports" aria-pressed="${u.view === 'reports' ? 'true' : 'false'}" style="justify-content:space-between">Reported private chats${rep ? html`<span class="n">${rep}</span>` : html`<span>None</span>`}</button>
      </div>
      <div class="c-items" id="chatItems" data-scroll>${list.length ? list.map(function (t) {
        var last = t.msgs.filter(function (m) { return !m.note; }).slice(-1)[0], name = CR.threadName(t), d = (dr[t.id] || '').trim();
        var prev = !last ? 'No messages yet' : (last.failed ? 'Not sent: ' : last.from === 'me' ? 'Me: ' : t.kind === 'room' ? CR.pname(last.from).split(' ')[0] + ': ' : '') + (last.body || 'Photo');
        return html`<button type="button" class="c-item ${t.unread ? 'unread' : ''}" data-act="chatOpen" data-id="${t.id}" aria-current="${u.view === 'inbox' && u.id === t.id ? 'true' : 'false'}">
          ${CR.avatar(name)}<span class="c-name">${name}</span><span class="c-time">${last ? CR.when(last.at) : ''}</span>
          <span class="c-prev">${d && u.id !== t.id ? html`<b class="c-draft">Draft:</b> ${d}` : prev}</span><span class="c-side">${t.unread ? html`<span class="n" aria-label="${t.unread} unread">${t.unread}</span>` : ''}</span>
          <span class="c-meta">${t.pinned ? html`<b>Pinned</b>` : ''}${snoozed(t) ? html`<b>Snoozed until ${CR.when(t.snoozedUntil)}</b>` : ''}${t.closed ? html`<b>Closed</b>` : ''}</span></button>`;
      }) : html`<p class="c-none">${u.q ? 'Nothing matches that search.' : u.state === 'open' ? 'No open conversations here.' : 'Nothing here.'}</p>`}</div></section>`;
  }

  /* ---------- the thread ---------- */
  function bubble(t, m, lastMine) {
    var mine = m.from === 'me', u = ui(), q = u.q.trim().toLowerCase();
    var who = mine ? 'Me' : t.kind === 'contact' ? t.name : CR.pname(m.from);
    var state = !mine || m.note ? '' : m.failed ? 'failed' : window.YG.held(m) ? 'Goes at 8 in the morning' : u.sending === m.id ? 'Sending' : m.id === lastMine && t.kind !== 'room' ? (m.seen ? 'Seen' : 'Sent') : '';
    return html`<div class="msg ${m.note ? 'note' : mine ? 'me' : ''} ${m.failed ? 'failed' : ''} ${q && (m.body || '').toLowerCase().indexOf(q) > -1 ? 'hit' : ''}">
      <b class="msg-n">${who}</b>
      <div class="msg-b">${m.note ? html`<b>Private note, only I see this</b>\n` : ''}${m.quote ? html`<div class="msg-q"><b>${m.quote.who}</b>${m.quote.body}</div>` : ''}${m.img ? html`<img src="${m.img}" alt="Photo sent by ${who}">` : ''}${m.body}</div>
      <span class="msg-f"><span>${CR.clock(m.at)}</span>${state === 'failed' ? html`<b class="bad">Not sent</b><button type="button" class="link show" data-act="chatRetry" data-m="${m.id}">Try again</button>` : state ? html`<b>${state}</b>` : ''}${m.note || m.failed || t.closed || t.kind === 'contact' ? '' : html`<button type="button" class="link" data-act="chatQuote" data-m="${m.id}">Reply to this</button>`}</span></div>`;
  }
  function composer(t) {
    var u = ui(), dr = drafts(), mode = u.mode[t.id] || 'reply', p = t.kind === 'dm' ? CR.person(t.personId) : null, name = first(t);
    var noteBtn = html`<button type="button" class="btn line sm" data-act="chatMode" data-mode="note">Add a private note</button>`;
    if (mode === 'note') return html`<div class="c-compose as-note"><div class="c-opts"><button type="button" class="btn line sm" data-act="chatMode" data-mode="reply">Back to ${t.kind === 'contact' ? 'the email reply' : 'my reply'}</button><span class="grow small">Notes stay with me. ${t.kind === 'room' ? 'Nobody in the room sees them.' : name + ' never sees them.'}</span></div>
      <div class="c-send"><textarea class="in" id="chatBox" data-safe data-input="chatDraft" rows="2" placeholder="Write a private note" aria-label="Private note">${dr[t.id + ':note'] || ''}</textarea><button type="button" class="btn" data-act="chatSend">Save note</button></div></div>`;
    if (t.closed) return html`<div class="c-closed"><span>This conversation is closed.</span><div class="btns">${noteBtn}<button type="button" class="btn sm" data-act="chatSet" data-k="closed" data-v="0">Reopen</button></div></div>`;
    if (t.kind === 'contact') {
      if (!t.email) return html`<div class="c-email"><p><b>No email address was left, so I cannot reply.</b> I can still keep a note and mark it as read.</p><div class="btns"><button type="button" class="btn" data-act="chatSet" data-k="closed" data-v="1">Mark as read and close</button>${noteBtn}</div></div>`;
      return html`<div class="c-email"><p><b>${t.name} has no account, so my reply goes by email.</b> Nothing is sent from here. I write it, copy it into my own email app, then mark it as replied.</p>
        <textarea class="in" id="chatBox" data-safe data-input="chatDraft" rows="4" aria-label="My reply by email">${dr[t.id] == null ? 'Hi ' + name + ',\n\n' : dr[t.id]}</textarea>
        <p class="small">It goes to ${t.email}</p>
        <div class="btns"><a class="btn" href="mailto:${t.email}" data-act="mailHref" data-from="chatBox" data-to="${t.email}" data-subject="Re: ${t.topic}">Open in my email app</a><button type="button" class="btn line" data-act="copyFrom" data-from="chatBox">Copy reply</button><button type="button" class="btn line" data-act="chatSaved">Saved replies</button><button type="button" class="btn line" data-act="chatMode" data-mode="note">Private note</button><span style="flex:1"></span><button type="button" class="btn line" data-act="chatReplied">Mark as replied</button></div></div>`;
    }
    var can = CR.canReceive({ thread: t });
    if (t.kind === 'room' && !can.ok && CR.db.site.switches.chat) return html`<div class="c-closed"><span><b>Nobody in this room can be messaged right now.</b> ${can.out.map(function (o) { return o.name + ': ' + o.why; }).join('. ')}.</span><div class="btns">${noteBtn}</div></div>`;
    if (!CR.db.site.switches.chat) return html`<div class="c-closed"><span><b>Chat is switched off for the whole site</b>, so nothing can be sent. The history is still here to read.</span><div class="btns">${noteBtn}<button type="button" class="btn sm" data-act="goWebsite">Open the switches</button></div></div>`;
    var why = p ? CR.cantMessage(p) : '';
    if (why === 'blocked') return html`<div class="c-closed"><span><b>Blocked.</b> Unblock to reply. ${p.reason}</span><div class="btns">${noteBtn}<button type="button" class="btn sm" data-act="personStatus" data-id="${p.id}" data-to="active">Unblock ${p.first}</button></div></div>`;
    if (why === 'account closing') return html`<div class="c-closed"><span><b>This account is being closed</b>, so messages no longer reach ${p.first}.</span><div class="btns">${noteBtn}<button type="button" class="btn sm" data-act="openPerson" data-id="${p.id}">Open profile</button></div></div>`;
    if (p && why && why !== 'has chat turned off') return html`<div class="c-closed"><span><b>I cannot write to ${p.first} yet</b>: ${why}.</span><div class="btns">${CR.youngNext(p)}${noteBtn}</div></div>`;
    if (why) return html`<div class="c-closed"><span><b>${p.first} has turned chat off</b>, so a message here would not reach them. Email them instead: <a href="mailto:${p.email}">${p.email}</a></span><div class="btns">${noteBtn}</div></div>`;
    var qt = u.quote[t.id], at = u.attach[t.id];
    var yg = window.YG.teen(p);
    return html`<div class="c-compose">
      ${yg ? html`<p class="small yg-line"><b>${p.first} is 16 or 17.</b> ${CR.db.x.young.rules.two ? window.YG.second(CR.db).name + ' can read everything here too.' : ''}${window.YG.night(CR.db) ? ' It is late, so what I write now goes at 8 in the morning.' : ''} <button type="button" class="link" data-act="ygConcern" data-id="${p.id}">Write down a worry</button></p>` : ''}
      ${qt ? html`<div class="c-quote"><p><b>Replying to ${qt.who}:</b> ${qt.body}</p><button type="button" class="link" data-act="chatQuoteOff">Remove</button></div>` : ''}
      ${at ? html`<div class="c-attach"><img src="${at}" alt="The photo I am about to send"><span>Photo ready to send</span><button type="button" class="link" data-act="chatAttachOff">Remove</button></div>` : ''}
      ${t.kind === 'room' && can.out.length ? html`<p class="small msg-left">Left out of anything I send here: ${can.out.map(function (o) { return o.name + ' (' + o.why + ')'; }).join(', ')}.</p>` : ''}
      ${(dr[t.id] || '').length > 1700 ? html`<p class="small ${(dr[t.id] || '').length > 2000 ? 'bad' : 'mute'}" id="chatLen">${(dr[t.id] || '').length} of 2000 characters</p>` : ''}
      ${u.landed[t.id] ? html`<p class="small c-landed" role="status">${u.landed[t.id]} replied while I was writing. What I was writing is still here.</p>` : ''}
      <div class="c-send"><textarea class="in" id="chatBox" data-safe data-input="chatDraft" rows="1" placeholder="Write to ${t.kind === 'room' ? 'the room' : name}" aria-label="Message">${dr[t.id] || ''}</textarea><button type="button" class="btn" data-act="chatSend">Send</button></div>
      <div class="c-opts"><button type="button" class="btn line sm" data-act="chatSaved">Saved replies</button>${yg ? '' : html`<button type="button" class="btn line sm" data-act="chatAttach">Attach photo</button>`}<button type="button" class="btn line sm" data-act="chatMode" data-mode="note">Private note</button>
        <input type="file" id="chatFile" accept="image/*" hidden data-change="chatFile"></div></div>`;
  }
  function threadPane() {
    var u = ui(), t = thread(u.id);
    if (u.view === 'reports') return reportsPane();
    if (!t) return html`<section class="c-thread" aria-label="Conversation"><div class="c-blank"><div><h2>Pick a conversation</h2><p style="margin-top:6px">Or start one with anyone who has signed up.</p><p style="margin-top:14px"><button type="button" class="btn" data-act="newChat">New chat</button></p></div></div></section>`;
    var lastMine = ''; t.msgs.forEach(function (m) { if (m.from === 'me' && !m.note && !m.failed) lastMine = m.id; });
    var out = [], prevDay = '';
    t.msgs.forEach(function (m) { var d = CR.day(m.at); if (d !== prevDay) { out.push(html`<div class="c-day" role="separator">${d}</div>`); prevDay = d; } out.push(bubble(t, m, lastMine)); });
    var name = CR.threadName(t);
    return html`<section class="c-thread" aria-label="Conversation with ${name}">
      <header class="c-head"><button type="button" class="ib c-back" data-act="chatBack" aria-label="Back to all conversations">Back</button>
        <div class="who">${CR.avatar(name)}<div style="min-width:0"><h2>${name}</h2><span>${sub(t)}${snoozed(t) ? ', snoozed until ' + CR.when(t.snoozedUntil) : ''}</span></div></div>
        <div class="btns" style="flex-wrap:nowrap"><button type="button" class="btn line sm c-pin" data-act="chatSet" data-k="pinned" data-v="${t.pinned ? 0 : 1}" aria-pressed="${t.pinned ? 'true' : 'false'}">${t.pinned ? 'Pinned' : 'Pin'}</button>
          <button type="button" class="btn line sm" data-act="chatMore" aria-haspopup="menu">Actions</button><button type="button" class="btn line sm c-about" data-act="chatCard">About</button></div></header>
      <div class="c-msgs" id="chatMsgs" data-scroll tabindex="0" aria-label="Messages">${out.length ? out : html`<p class="mute" style="margin:auto">No messages yet.</p>`}
        ${u.typing[t.id] ? html`<div class="typing"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>${u.typing[t.id]} is typing</div>` : ''}</div>
      ${u.newBelow ? html`<button type="button" class="btn sm c-new" data-act="chatBottom">${CR.plural(u.newBelow, 'new reply', 'new replies')}, jump to ${u.newBelow === 1 ? 'it' : 'them'}</button>` : ''}
      ${composer(t)}</section>`;
  }
  function reportsPane() {
    var reps = CR.db.chatReports, u = ui(), c = reps.filter(function (x) { return x.id === u.rep; })[0];
    var head = function (title, subt, back) { return html`<header class="c-head"><button type="button" class="ib c-back" data-act="${back}" aria-label="Back">Back</button><div class="who"><div><h2>${title}</h2><span>${subt}</span></div></div><button type="button" class="btn line sm" data-act="chatReports">Back to my inbox</button></header>`; };
    if (c) {
      var other = c.people.filter(function (id) { return id !== c.reportedBy; })[0], o = CR.person(other), r = CR.person(c.reportedBy);
      return html`<section class="c-thread" aria-label="Reported chat">${head(c.people.map(CR.pname).join(' and '), 'Read only. I cannot write in this chat', 'repList')}
        <div class="c-reports"><p class="note-box warn"><b>${r.first} told me:</b> ${c.reason}. Do not tell ${o.first} who reported it. Opening this report was written to the activity log.</p>
        <p class="small mute" style="margin:0 16px 10px">Only the reported messages and the few around them are shown. The rest of their chat stays private.</p>
        <div class="c-msgs" style="flex:none;overflow:visible">${c.messages.map(function (m) { return html`<div class="msg ${m.flag ? 'flag' : ''}"><span class="msg-f"><b>${CR.pname(m.from)}</b>${m.flag ? html`<b class="bad">Reported</b>` : ''}</span><div class="msg-b">${m.body}</div></div>`; })}</div>
        <div class="report" style="margin-top:16px"><h3>What next</h3><p class="small mute" style="margin:4px 0 10px">Messaging either person opens my own chat with them. It does not close the report.</p>
          <div class="btns"><button type="button" class="btn red" data-act="personStatus" data-id="${other}" data-to="paused">Pause ${o.first}</button><button type="button" class="btn" data-act="chatWith" data-id="${other}">Message ${o.first}</button><button type="button" class="btn" data-act="chatWith" data-id="${c.reportedBy}">Message ${r.first}</button><button type="button" class="btn line" data-act="repClear" data-id="${c.id}">Clear the report</button></div></div></div></section>`;
    }
    return html`<section class="c-thread" aria-label="Reported private chats">${head('Reported private chats', CR.plural(reps.length, 'report') + ' waiting', 'chatBack')}
      <div class="c-reports"><p class="note-box">I can only read a private chat between two members when one of them reports it. Every other private chat between members stays private, and none of them are listed here.</p>
      ${reps.length ? reps.map(function (x) { return html`<article class="report"><h3>${x.people.map(CR.pname).join(' and ')}</h3><p class="small mute" style="margin:4px 0 10px">Reported ${CR.ago(x.at)}. ${CR.plural(x.messages.filter(function (m) { return m.flag; }).length, 'message')} flagged.</p>
          <div class="btns"><button type="button" class="btn red" data-act="repOpen" data-id="${x.id}">Read the report</button><button type="button" class="btn line" data-act="repClear" data-id="${x.id}">Clear the report</button></div></article>`;
      }) : html`<p class="c-none">No private chats have been reported.</p>`}</div></section>`;
  }

  /* ---------- the person card beside the thread ---------- */
  CR.personFacts = function (p) {
    var work = CR.db.team.work.filter(function (w) { return w.memberId === p.id; }), trader = CR.db.traders.filter(function (t) { return t.memberId === p.id; })[0];
    var rooms = CR.db.threads.filter(function (t) { return t.kind === 'room' && CR.members(t).indexOf(p.id) > -1; });
    var acc = { active: 'Active', paused: 'Paused', blocked: 'Blocked', deleting: 'Closing on ' + CR.date(p.deleteOn) }[p.status];
    return html`<dl class="dl">
      <div><dt>Signed up to</dt><dd>${CR.usesText(p)}</dd></div>
      <div><dt>Account</dt><dd><span class="st ${p.status === 'active' ? 'ok' : 'bad'}">${acc}</span>${p.reason ? html`<br><span class="small mute">${p.reason}</span>` : ''}${p.chatOff ? html`<br><span class="small mute">Has chat turned off</span>` : ''}</dd></div>
      <div><dt>Joined</dt><dd>${CR.date(p.joined)}</dd></div>
      <div><dt>Last seen</dt><dd>${CR.ago(p.lastSeen)}</dd></div>
      <div><dt>Age</dt><dd>${window.YG.ageText(p)}${window.YG.teen(p) ? html`<br><span class="small mute">${CR.youngLine(p)}</span>` : ''}</dd></div>
      <div><dt>Email</dt><dd>${window.YG.teen(p) ? p.guard && p.guard.ok ? html`<a href="mailto:${p.email}?cc=${p.guard.email}">${p.email}</a><br><span class="small mute">${p.guard.name} is copied in</span>` : html`<span class="mute">Shown once a parent has said yes</span>` : html`<a href="mailto:${p.email}">${p.email}</a>`}</dd></div>
      <div><dt>Town</dt><dd>${p.town}</dd></div>
      ${p.vol ? html`<div><dt>Volunteer</dt><dd><span class="st ${p.vol.status === 'active' ? 'ok' : p.vol.status === 'waiting' ? 'wait' : ''}">${{ active: 'On the team', waiting: 'Waiting for me', paused: 'Paused' }[p.vol.status]}</span><br>${p.vol.roles.join(', ')}<br><span class="small mute">Covers ${p.vol.shows.map(function (k) { return CR.show(k).short; }).join(', ')}. ${work.length ? CR.plural(work.length, 'piece') + ' of work sent, ' + work.filter(function (w) { return w.status === 'live'; }).length + ' live.' : 'No work sent yet.'}</span></dd></div>` : ''}
      ${p.trips.length ? html`<div><dt>Trips</dt><dd>${p.trips.map(function (k) { return CR.show(k).short; }).join(', ')}</dd></div>` : ''}
      ${p.forum ? html`<div><dt>Forum</dt><dd>${p.forum.blocked ? html`<span class="st bad">Blocked from posting</span><br>` : ''}${CR.plural(p.forum.posts, 'post')}, ${CR.plural(p.forum.photos, 'photo')}${p.forum.reports ? html`<br><span class="small bad">Reported ${CR.plural(p.forum.reports, 'time')}</span>` : html`<br><span class="small mute">Never reported</span>`}</dd></div>` : ''}
      ${trader ? html`<div><dt>Trader</dt><dd>${trader.name}, ${{ pending: 'application waiting', live: 'live', paused: 'paused', sentBack: 'sent back' }[trader.status]}</dd></div>` : ''}
      ${rooms.length ? html`<div><dt>Rooms</dt><dd>${rooms.map(function (t, i) { return html`${i ? ', ' : ''}<button type="button" class="link" data-act="openThreadBtn" data-id="${t.id}">${t.name}</button>`; })}</dd></div>` : ''}</dl>`;
  };
  CR.acts.roomAdd = function (d) { CR.pickOne('Add who to the room?', function (id) { CR.run('roomUpdate', { id: d.id, add: id }); }); };
  CR.acts.roomRemove = function (d) { CR.run('roomUpdate', { id: d.id, remove: d.p }); };
  CR.acts.roomName = function (d) { var t = thread(d.id); CR.ask({ title: 'Rename the room', field: 'Name of the room', multiline: false, value: t.name, label: 'Save name', danger: false }).then(function (v) { if (v) CR.run('roomUpdate', { id: d.id, name: v }); }); };
  CR.chatWelcome = function (personId) { /* approve and chat: the welcome is loaded into the box for me to read and send myself */
    var p = CR.person(personId), rs = CR.db.settings.replies, w = rs.filter(function (x) { return x.id === 'sr2'; })[0] || rs.filter(function (x) { return /welcome/i.test(x.name); })[0];
    CR.api('_openChat', { memberId: personId }).then(function (r) { if (!r.ok) { CR.toast(r.error, { bad: true }); CR.render(); return; } drafts()[r.data.threadId] = CR.fill(w ? w.text : 'Hi [first name], welcome to the volunteer team. Jack', p.first); CR.save(); while (CR.dialogOpen()) CR.closeDialog(); CR.openThread(r.data.threadId, true); });
  };
  CR.acts.openThreadBtn = function (d) { while (CR.dialogOpen()) CR.closeDialog(); CR.openThread(d.id); };
  function cardPane() {
    var u = ui(), t = thread(u.id), close = html`<button type="button" class="btn line sm c-about" data-act="chatCardOff" style="margin-bottom:12px">Back to the chat</button>`;
    if (u.view === 'reports' || !t) return html`<aside class="c-card" aria-label="About">${close}<p class="mute">${u.view === 'reports' ? 'Reports are read only. Open one to see what was said and what I can do.' : 'Pick a conversation to see who it is with.'}</p></aside>`;
    if (t.kind === 'room') { var mem = CR.members(t), canR = CR.canReceive({ thread: t }), mine = t.room === 'mine';
      return html`<aside class="c-card" aria-label="About this room">${close}<div class="card-h">${CR.avatar(t.name, 'lg')}<div><h2>${t.name}</h2><p class="small mute">${t.about}</p></div></div>
      <p class="small mute">Everyone in the room sees every message and reply. ${t.room === 'team' || t.room === 'crew' ? 'This room follows the volunteer list, so approving or pausing someone changes who is in it.' : 'Someone added later sees messages from then on, not earlier ones.'}</p>
      ${canR.out.length ? html`<p class="note-box warn" style="margin-top:10px">Left out of anything I send: ${canR.out.map(function (o) { return o.name + ' (' + o.why + ')'; }).join(', ')}.</p>` : ''}
      <div class="card-acts"><button type="button" class="btn" data-act="messageMany" data-ids="${mem.join(',')}">Message members one by one</button>
        ${mine ? html`<button type="button" class="btn line" data-act="roomAdd" data-id="${t.id}">Add a person</button><button type="button" class="btn line" data-act="roomName" data-id="${t.id}">Rename the room</button>` : ''}</div>
      <h3>${CR.plural(mem.length, 'person', 'people')} in this room</h3><ul class="rows">${mem.map(function (id) { var p = CR.person(id); return html`<li style="padding:8px 0;display:flex;justify-content:space-between;gap:8px;align-items:center"><button type="button" class="link plain who" data-act="openPerson" data-id="${id}">${CR.avatar(p.name)}<span><b>${p.name}</b><span>${CR.cantMessage(p) ? 'Left out: ' + CR.cantMessage(p) : CR.usesText(p)}</span></span></button>${mine ? html`<button type="button" class="btn line sm" data-act="roomRemove" data-id="${t.id}" data-p="${id}" aria-label="Remove ${p.name} from the room">Remove</button>` : ''}</li>`; })}</ul></aside>`; }
    if (t.kind === 'contact') return html`<aside class="c-card" aria-label="About ${t.name}">${close}<div class="card-h">${CR.avatar(t.name, 'lg')}<div><h2>${t.name}</h2><p class="small mute">Website contact form</p></div></div>
      <dl class="dl"><div><dt>Account</dt><dd>None. They wrote through the contact form.</dd></div><div><dt>Email</dt><dd>${t.email ? html`<a href="mailto:${t.email}">${t.email}</a>` : 'Not given'}</dd></div><div><dt>About</dt><dd>${t.topic}</dd></div><div><dt>Sent</dt><dd>${CR.day(t.msgs[0].at)} at ${CR.clock(t.msgs[0].at)}</dd></div><div><dt>Replied</dt><dd>${t.repliedOn ? CR.date(t.repliedOn) : 'Not yet'}</dd></div></dl></aside>`;
    var p = CR.person(t.personId);
    return html`<aside class="c-card" aria-label="About ${p.name}">${close}<div class="card-h">${CR.avatar(p.name, 'lg')}<div><h2>${p.name}</h2><p class="small mute">${p.town}</p></div></div>
      ${CR.personFacts(p)}
      <div class="card-acts">
        ${p.vol && p.vol.status === 'waiting' && !window.YG.volWhy(CR.db, p) ? html`<button type="button" class="btn" data-act="volSet" data-id="${p.id}" data-a="on">Approve as a volunteer</button>` : ''}
        <button type="button" class="btn" data-act="openPerson" data-id="${p.id}">Open full profile</button>
        <button type="button" class="btn line" data-act="personNote" data-id="${p.id}">Add a private note</button>
        ${p.status === 'active' ? html`<button type="button" class="btn line" data-act="personStatus" data-id="${p.id}" data-to="paused">Pause or block</button>` : ''}
      </div>
      ${p.notes.length ? html`<h3>My notes</h3>${p.notes.slice(0, 3).map(function (n) { return html`<p class="card-note">${n.text}<br><span class="small">${CR.date(n.at)}</span></p>`; })}` : ''}</aside>`;
  }

  CR.area('chat', {
    title: 'Chat', fill: true,
    render: function () { var u = ui();
      if (!u.id && u.view === 'inbox' && window.innerWidth > 720) { var last = thread(CR.db.lastChat), pickT = last && !last.closed ? last : shown()[0]; if (pickT) { u.id = pickT.id; u.pane = 'thread'; u.toBottom = true; u.peek = pickT.unread > 0; } }
      return html`<div class="chat" data-pane="${u.pane}">${listPane()}${threadPane()}${cardPane()}</div>`; },
    after: function (main) {
      var u = ui(), box = $('#chatMsgs', main);
      if (box && u.toBottom) { box.scrollTop = box.scrollHeight; u.toBottom = false; }
      if (box) box.addEventListener('scroll', function () { if (u.newBelow && box.scrollHeight - box.scrollTop - box.clientHeight < 40) { u.newBelow = 0; var b = $('.c-new'); if (b) b.remove(); } });
      var th = $('.c-thread', main); if (th) th.addEventListener('click', function (e) { var m = e.target.closest('.msg'); if (m && !e.target.closest('button,a')) { $$('.msg.tap', th).forEach(function (x) { if (x !== m) x.classList.remove('tap'); }); m.classList.toggle('tap'); } if (u.peek && u.id) { u.peek = false; CR.api('chatState', { id: u.id, unread: false }).then(function () { CR.nav(); var it = $('.c-item[aria-current="true"]'); if (it) { it.classList.remove('unread'); var n = $('.c-side .n', it); if (n) n.remove(); } }); } });
      if (th) th.addEventListener('focusin', function (e) { if (u.peek && e.target.id === 'chatBox') th.click(); });
      var hit = $('.msg.hit', main); if (hit && u.jump) { hit.scrollIntoView({ block: 'center' }); u.jump = false; }
      var ta = $('#chatBox', main);
      if (ta) {
        var grow = function () { if (ta.rows > 2) return; ta.style.height = 'auto'; ta.style.height = Math.min(180, ta.scrollHeight + 2) + 'px'; }; grow();
        ta.addEventListener('input', grow);
        ta.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && ta.rows < 3) { e.preventDefault(); CR.acts.chatSend(); } });
        if (u.focusBox) { u.focusBox = false; ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }
      }
    },
    esc: function () { var u = ui(); if (u.pane === 'card') { u.pane = 'thread'; CR.render(); } },
    keys: {
      j: function () { step(1); }, k: function () { step(-1); },
      r: function () { var b = $('#chatBox'); if (b) b.focus(); },
      e: function () { var t = thread(ui().id); if (t) CR.acts.chatSet({ k: 'closed', v: t.closed ? '0' : '1' }); },
      u: function () { CR.acts.chatUnread(); },
      p: function () { var t = thread(ui().id); if (t) CR.acts.chatSet({ k: 'pinned', v: t.pinned ? '0' : '1' }); }
    }
  });
  function step(d) { var l = shown(), i = l.map(function (t) { return t.id; }).indexOf(ui().id), n = l[Math.min(l.length - 1, Math.max(0, i + d))]; if (n) open(n.id); }
  function open(id, focus) {
    var u = ui(), t = thread(id); if (!t) return;
    u.id = id; u.peek = false; CR.db.lastChat = id; u.view = 'inbox'; u.pane = 'thread'; u.toBottom = true; u.newBelow = 0; delete u.landed[id]; u.focusBox = !!focus; if (u.q) u.jump = true;
    if (t.unread) CR.api('chatState', { id: id, unread: false }).then(CR.render); else CR.render();
  }
  CR.openThread = function (id, focus) {
    var u = ui(), t = thread(id); if (!t) return;
    u.q = ''; u.from = 'all'; u.state = t.closed ? 'closed' : snoozed(t) ? 'snoozed' : 'open'; u.id = id; u.peek = false; CR.db.lastChat = id; u.view = 'inbox'; u.pane = 'thread'; u.toBottom = true; u.newBelow = 0; u.focusBox = !!focus;
    var go = function () { if (CR.route === 'chat') CR.render(); else CR.go('chat'); };
    if (t.unread) CR.api('chatState', { id: id, unread: false }).then(go); else go();
  };
  CR.chatWith = function (personId) { CR.api('_openChat', { memberId: personId }).then(function (r) { if (r.ok) { while (CR.dialogOpen()) CR.closeDialog(); CR.openThread(r.data.threadId, true); } else CR.toast(r.error, { bad: true }); }); };
  CR.acts.chatWith = function (d) { CR.chatWith(d.id); };
  CR.acts.chatOpen = function (d) { open(d.id, window.innerWidth > 920); };
  CR.acts.chatBack = function () { var u = ui(); u.pane = 'list'; u.view = 'inbox'; u.rep = null; CR.render(); };
  CR.acts.chatCard = function () { ui().pane = 'card'; CR.render(); var b = $('.c-card .c-about'); if (b) b.focus(); };
  CR.acts.chatCardOff = function () { ui().pane = 'thread'; CR.render(); };
  CR.acts.chatBottom = function () { var u = ui(); u.newBelow = 0; u.toBottom = true; delete u.landed[u.id]; CR.render(); };
  CR.acts.chatQ = function (d, el) { ui().q = el.value; CR.render(); };
  CR.acts.chatFrom = function (d, el) { ui().from = el.value; CR.render(); };
  CR.acts.chatStateF = function (d, el) { ui().state = el.value; CR.render(); };
  CR.acts.chatReports = function () { var u = ui(); u.view = u.view === 'reports' ? 'inbox' : 'reports'; u.rep = null; u.pane = u.view === 'reports' ? 'thread' : 'list'; CR.render(); };
  CR.acts.repList = function () { ui().rep = null; CR.render(); };
  CR.acts.repOpen = function (d) { CR.api('openChatReport', { chatId: d.id }).then(function (r) { if (!r.ok) { CR.toast(r.error, { bad: true }); return; } var u = ui(); u.view = 'reports'; u.rep = d.id; u.pane = 'thread'; if (CR.route === 'chat') CR.render(); else CR.go('chat'); }); };
  CR.openReport = function (id) { CR.acts.repOpen({ id: id }); };
  CR.acts.goWebsite = function () { CR.ui.website.tab = 'switches'; CR.go('website'); };
  CR.acts.chatDraft = function (d, el) { var u = ui(), k = u.id + (u.mode[u.id] === 'note' ? ':note' : ''); if (el.value) drafts()[k] = el.value; else delete drafts()[k]; var ln = $('#chatLen'); if ((el.value.length > 1700) !== !!ln) { u.focusBox = false; CR.render(); } else if (ln) { ln.textContent = el.value.length + ' of 2000 characters'; ln.className = 'small ' + (el.value.length > 2000 ? 'bad' : 'mute'); } clearTimeout(saveSoon); saveSoon = setTimeout(CR.save, 400); };
  CR.acts.chatMode = function (d) { var u = ui(); u.mode[u.id] = d.mode; u.focusBox = true; CR.render(); };
  CR.acts.chatQuote = function (d) { var u = ui(), t = thread(u.id), m = t.msgs.filter(function (x) { return x.id === d.m; })[0]; if (!m) return; u.quote[t.id] = { who: m.from === 'me' ? 'me' : CR.pname(m.from), body: (m.body || 'Photo').slice(0, 160) }; u.focusBox = true; CR.render(); };
  CR.acts.chatQuoteOff = function () { var u = ui(); delete u.quote[u.id]; u.focusBox = true; CR.render(); };
  CR.acts.chatAttach = function () { $('#chatFile').click(); };
  CR.acts.chatAttachOff = function () { var u = ui(); delete u.attach[u.id]; CR.render(); };
  CR.acts.chatFile = function (d, el) {
    var f = el.files && el.files[0], u = ui(), id = u.id; if (!f) return;
    if (!/^image\//.test(f.type)) { CR.toast('That is not a photo. Pick a JPG or PNG', { bad: true }); return; }
    var rd = new FileReader();
    rd.onload = function () { var img = new Image(); img.onload = function () {
      var k = Math.min(1, 720 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); u.attach[id] = c.toDataURL('image/jpeg', 0.72); u.focusBox = true; CR.render();
    }; img.onerror = function () { CR.toast('That photo could not be opened', { bad: true }); }; img.src = rd.result; };
    rd.readAsDataURL(f);
  };
  CR.acts.chatSaved = function (d, el) {
    var u = ui(), t = thread(u.id), name = first(t);
    CR.menu(el, CR.db.settings.replies.map(function (r) { var body = CR.fill(r.text, name); return { label: r.name, sub: body, fn: function () { drafts()[t.id] = body; CR.save(); u.focusBox = true; CR.render(); } }; })
      .concat([{ label: 'Edit my saved replies', sub: 'Opens Site settings', fn: function () { CR.go('site-settings'); } }]));
  };
  var busy = false;
  CR.acts.chatSend = function () {
    var u = ui(), t = thread(u.id); if (!t || busy) return;
    var note = u.mode[t.id] === 'note', key = t.id + (note ? ':note' : ''), body = (drafts()[key] || '').trim(), call;
    busy = true;
    if (note) call = CR.api('chatNote', { threadId: t.id, body: body });
    else if (t.kind === 'room') call = CR.api('roomMessage', { roomId: t.id, body: body, img: u.attach[t.id], quote: u.quote[t.id] });
    else call = CR.api('message', { memberId: t.personId, body: body, img: u.attach[t.id], quote: u.quote[t.id] });
    call.then(function (r) {
      busy = false;
      if (!r.ok) { CR.toast(r.error, { bad: true }); return; }
      if (t.unread || u.peek) { u.peek = false; CR.api('chatState', { id: t.id, unread: false }).then(CR.nav); }
      if (r.data.leftOut && r.data.leftOut.length) CR.toast('Sent. Left out: ' + r.data.leftOut.map(function (o) { return o.name + ' (' + o.why + ')'; }).join(', '));
      delete drafts()[key]; CR.save(); delete u.quote[t.id]; delete u.attach[t.id]; delete u.landed[t.id]; if (note) u.mode[t.id] = 'reply';
      u.toBottom = true; u.newBelow = 0; u.focusBox = true;
      if (!note) { u.sending = r.data.msgId; setTimeout(function () { if (u.sending === r.data.msgId) { u.sending = null; redraw(); } }, 650); }
      CR.render(); CR.say(note ? 'Note saved' : 'Message sent');
      if (!note) CR.expectReply(t.id, body);
    });
  };
  CR.acts.chatRetry = function (d) { var u = ui(); CR.api('retryMessage', { threadId: u.id, msgId: d.m }).then(function (r) { if (!r.ok) { CR.toast(r.error, { bad: true }); return; } CR.toast('Sent this time'); u.toBottom = true; CR.render(); CR.expectReply(u.id, ''); }); };
  CR.acts.chatReplied = function () { var u = ui(), id = u.id; CR.run('replied', { id: id, box: 'contact' }, 'Marked as replied, and closed').then(function () { delete drafts()[id]; CR.save(); }); };
  CR.acts.chatSet = function (d) { var u = ui(), p = { id: u.id }; p[d.k] = d.v === '1'; CR.run('chatState', p); };
  CR.acts.chatUnread = function () { var u = ui(); if (!u.id) return; CR.api('chatState', { id: u.id, unread: true }).then(function () { u.id = null; u.pane = 'list'; CR.render(); CR.toast('Marked as unread'); }); };
  CR.snoozeItems = function (set) { /* shared with the Today board */
    var at = function (days, h) { var x = new Date(); x.setDate(x.getDate() + days); x.setHours(h, 0, 0, 0); return x.toISOString(); }, nextMon = (8 - new Date().getDay()) % 7 || 7;
    return [{ label: 'For an hour', fn: function () { set(new Date(Date.now() + 36e5).toISOString(), 'Put off for an hour'); } }, { label: 'Until tomorrow morning', sub: 'Back at 08:00', fn: function () { set(at(1, 8), 'Put off until tomorrow at 08:00'); } }, { label: 'Until Monday', sub: 'Back at 08:00', fn: function () { set(at(nextMon, 8), 'Put off until Monday at 08:00'); } }, { label: 'Until next month', sub: 'Back on the 1st at 08:00', fn: function () { var x = new Date(); x.setMonth(x.getMonth() + 1, 1); x.setHours(8, 0, 0, 0); set(x.toISOString(), 'Put off until ' + CR.date(x)); } }];
  };
  CR.acts.chatMore = function (d, el) {
    var u = ui(), t = thread(u.id);
    var snooze = function (iso, say) { CR.run('chatState', { id: t.id, snoozedUntil: iso }, say).then(function () { if (iso) { u.id = null; u.pane = 'list'; CR.render(); } }); };
    var items = [{ label: 'Mark as unread', fn: CR.acts.chatUnread }, { label: t.pinned ? 'Unpin' : 'Pin to the top', fn: function () { CR.acts.chatSet({ k: 'pinned', v: t.pinned ? '0' : '1' }); } }, { label: t.closed ? 'Reopen' : 'Close the conversation', sub: t.closed ? '' : 'It comes back if they write again', fn: function () { CR.acts.chatSet({ k: 'closed', v: t.closed ? '0' : '1' }); } }];
    if (snoozed(t)) items.push({ label: 'End the snooze', fn: function () { snooze(null, 'Back in my inbox'); } });
    else CR.snoozeItems(snooze).forEach(function (it) { items.push({ label: 'Snooze ' + it.label.charAt(0).toLowerCase() + it.label.slice(1), sub: it.sub, fn: it.fn }); });
    items.push({ label: 'Add a private note', fn: function () { CR.acts.chatMode({ mode: 'note' }); } });
    CR.menu(el, items);
  };
  CR.acts.repClear = function (d) { ui().rep = null; CR.run('clearChat', { chatId: d.id }, 'Report cleared'); };

  /* ---------- the example people answer (preview only) ---------- */
  var timers = [];
  CR.resetTimers = function () { timers.forEach(clearTimeout); timers = []; };
  function later(ms, fn) { timers.push(setTimeout(fn, ms)); }
  var POOL = {
    q: ['Yes, that works for me.', 'I think so. Let me check and come back to you.', 'Yes please, that would be great.', 'Not sure yet. Can I let you know tomorrow?', 'Yes. Is the end of the week soon enough?', 'Good question. I will find out and message you.'],
    thanks: ['No problem at all.', 'Happy to help!', 'Any time, Jack.', 'Glad it was useful.', 'You are welcome. See you at the show.'],
    photo: ['Got the photo, thanks.', 'That came through fine. Nice shot!', 'Lovely, I can see it now.'],
    plain: ['Thanks Jack, got it.', 'Perfect, thank you.', 'Great, thanks for letting me know.', 'Understood. I will sort that today.', 'Brilliant, speak soon.', 'OK, will do.', 'That is really helpful, thank you.', 'Thanks for the quick reply!'],
    room: ['Sounds good to me.', 'I am in.', 'Works for me, thanks Jack.', 'Noted, thank you.', 'Count me in for that.', 'Thanks for the update.']
  };
  function canned(t, mine, hadPhoto) {
    var s = (mine || '').toLowerCase(), pool = t.kind === 'room' ? POOL.room : hadPhoto ? POOL.photo : /\?/.test(s) ? POOL.q : /thank|cheers|lovely|well done|great work|brilliant/.test(s) ? POOL.thanks : POOL.plain;
    var used = t.msgs.map(function (m) { return m.body; }), fresh = pool.filter(function (x) { return used.indexOf(x) < 0; });
    pool = fresh.length ? fresh : pool; return pool[Math.floor(Math.random() * pool.length)];
  }
  function watching(id) { return CR.route === 'chat' && ui().id === id && ui().view === 'inbox' && !document.hidden && (window.innerWidth > 720 || ui().pane !== 'list'); }
  function redraw() { if (CR.route === 'chat' && !CR.dialogOpen()) CR.render(); else CR.soft(); }
  function nearBottom() { var b = $('#chatMsgs'); return !b || b.scrollHeight - b.scrollTop - b.clientHeight < 90; }
  function stillOk(t, from) { var w = CR.person(from), can = CR.canReceive({ thread: t }); return !!(w && w.status === 'active' && can.go.indexOf(from) > -1 && !t.closed); }
  CR.expectReply = function (id, mine) {
    var t = thread(id); if (!t || t.kind === 'contact' || window.YG.held(t.msgs[t.msgs.length - 1])) return;
    var pool = t.kind === 'room' ? CR.canReceive({ thread: t }).go.filter(function (m) { return CR.person(m).status === 'active'; }) : [t.personId];
    var from = pool[Math.floor(Math.random() * pool.length)], who = CR.person(from);
    if (!who || !stillOk(t, from)) return;
    var hadPhoto = !!(t.msgs[t.msgs.length - 1] || {}).img, u = ui();
    later(1300, function () { if (stillOk(t, from)) CR.api('_seen', { threadId: id }).then(redraw); });
    later(2600, function () { if (!stillOk(t, from)) return; u.typing[id] = who.first; if (watching(id)) { if (nearBottom()) u.toBottom = true; redraw(); } });
    later(5200 + Math.random() * 1600, function () {
      var had = !!u.typing[id]; delete u.typing[id];
      if (!stillOk(t, from)) { if (had) redraw(); return; } /* paused, blocked, closed or chat switched off in the meantime: nothing arrives */
      var w = watching(id), near = nearBottom();
      CR.api('_incoming', { threadId: id, from: from, body: canned(t, mine, hadPhoto), watching: w }).then(function (r) {
        if (!r.ok || r.data.skipped) { redraw(); return; }
        if (w) { if (near) u.toBottom = true; else u.newBelow++; if ((drafts()[id] || '').trim()) u.landed[id] = who.first; }
        else CR.toast(who.first + ' replied' + (t.kind === 'room' ? ' in ' + t.name : ''));
        CR.say('New message from ' + who.name); redraw();
      });
    });
  };

  /* ---------- pick people: one for a new chat, or many ---------- */
  var PICK = [['all', 'Everyone'], ['volunteer', 'Volunteers'], ['forum', 'Forum'], ['hub', 'Airshow Hub'], ['trader', 'Traders']];
  function pickList(st) {
    var q = st.q.trim().toLowerCase();
    return CR.db.people.filter(function (p) { return (st.from === 'all' || p.uses.indexOf(st.from) > -1 || (st.from === 'trader' && p.uses.indexOf('advert') > -1)) && (!q || (p.name + ' ' + p.email + ' ' + p.town).toLowerCase().indexOf(q) > -1); })
      .sort(function (a, b) { return a.name.localeCompare(b.name); });
  }
  function pickHead(st, multi) {
    return html`<div class="row-in" style="margin-bottom:10px"><label class="fld"><span>Search</span><input class="in" id="pickQ" data-input="pickQ" value="${st.q}" placeholder="Name, email or town" autocomplete="off" ${multi ? '' : CR.raw('autofocus')}></label>
      <label class="fld"><span>Signed up to</span><select class="in" data-change="pickFrom">${PICK.map(function (f) { return html`<option value="${f[0]}" ${st.from === f[0] ? CR.raw('selected') : ''}>${f[1]}</option>`; })}</select></label></div>
      ${multi && CR.db.savedGroups.length ? html`<p class="small" style="margin-bottom:8px">Add a saved group: ${CR.db.savedGroups.map(function (g) { return html`<button type="button" class="link" data-act="pickGroup" data-id="${g.id}" style="margin-right:12px">${g.name} (${g.ids.length})</button>`; })}</p>` : ''}`;
  }
  function pickRows(st, multi) {
    var l = pickList(st);
    if (!l.length) return html`<p class="c-none">Nobody matches that.</p>`;
    return html`${l.map(function (p) {
      var why = CR.cantMessage(p), inner = html`${CR.avatar(p.name)}<span class="who" style="display:block"><b>${p.name}</b><span>${why ? 'Cannot be messaged: ' + why : CR.usesText(p) + ', ' + p.town + (p.status === 'paused' ? ', paused' : '')}</span></span>`;
      return multi ? html`<label><input type="checkbox" data-change="pickTick" value="${p.id}" ${st.ids.indexOf(p.id) > -1 ? CR.raw('checked') : ''}>${inner}</label>` : html`<button type="button" data-act="pickOne" data-id="${p.id}">${inner}</button>`;
    })}`;
  }
  var pickSt = null;
  function pickRedraw() { $('#pickList').innerHTML = pickRows(pickSt, pickSt.multi).s; }
  CR.acts.pickQ = function (d, el) { pickSt.q = el.value; pickRedraw(); };
  CR.acts.pickFrom = function (d, el) { pickSt.from = el.value; pickRedraw(); };
  CR.acts.pickOne = function (d) { var done = pickSt.done; CR.closeDialog(); done(d.id); };
  CR.pickOne = function (title, done) {
    pickSt = { q: '', from: 'all', ids: [], multi: false, done: done };
    CR.dialog({ title: title, body: html`${pickHead(pickSt, false)}<div class="pick" id="pickList" style="max-height:52vh">${pickRows(pickSt, false)}</div>` });
  };
  CR.acts.newChat = function () { CR.pickOne('New chat with', function (id) { CR.chatWith(id); }); };

  /* ---------- message several people: who, what and how, then a check before anything goes ---------- */
  var mm = null;
  function mmSplit() { /* who gets it, and who is left out and why */
    var seen = {}, go = [], out = [], dupes = 0;
    mm.ids.forEach(function (id) { if (seen[id]) { dupes++; return; } seen[id] = 1; var p = CR.person(id); if (!p) return; var why = CR.cantMessage(p); if (why) out.push([p, why]); else go.push(p); });
    return { go: go, out: out, dupes: dupes };
  }
  function mmCount() { var c = $('#mmCount'); if (c) c.textContent = mm.ids.length ? CR.plural(mm.ids.length, 'person', 'people') + ' picked' : 'Nobody picked yet'; var n = $('#mmNext'); if (n) n.disabled = !mm.ids.length; }
  function mmDraw() {
    var steps = html`<div class="steps" aria-label="Steps"><span aria-current="${mm.step === 1 ? 'step' : 'false'}">Who</span><span aria-current="${mm.step === 2 ? 'step' : 'false'}">What and how</span><span aria-current="${mm.step === 3 ? 'step' : 'false'}">Check and send</span></div>`;
    if (mm.step === 1) { pickSt = { q: pickSt && pickSt.multi ? pickSt.q : '', from: 'all', ids: mm.ids, multi: true };
      var showOpts = CR.db.shows.map(function (s) { return html`<option value="${s.key}">${s.short}</option>`; }), rooms = CR.db.threads.filter(function (t) { return t.kind === 'room' && t.room === 'forum'; });
      var row = function (g, label, sel) { return html`<div><span><b>${label}</b> ${sel || ''}</span><span class="btns" style="flex-wrap:nowrap;align-items:center"><span class="small mute" id="gc-${g}">${grpCount(g)}</span><button type="button" class="btn sm" data-act="mmGroup" data-g="${g}" aria-label="Add ${label}" ${g === 'vols' ? CR.raw('autofocus') : ''}>Add</button></span></div>`; };
      CR.dialogBody(html`${steps}<p class="lbl">Choose a group</p><div class="grp">
        ${row('vols', 'All volunteers')}
        ${row('volShow', 'Volunteers for', html`<select class="in" id="g-volShow" aria-label="Which show" data-change="mmGrpCount" data-g="volShow">${showOpts}</select>`)}
        ${row('going', 'People going to', html`<select class="in" id="g-going" aria-label="Which show" data-change="mmGrpCount" data-g="going">${showOpts}</select>`)}
        ${row('hub', 'Everyone in the Airshow Hub')}
        ${rooms.length ? row('forumRoom', 'Forum group', html`<select class="in" id="g-forumRoom" aria-label="Which forum group" data-change="mmGrpCount" data-g="forumRoom">${rooms.map(function (t) { return html`<option value="${t.id}">${t.name}</option>`; })}</select>`) : ''}
        ${row('forum', 'Everyone in the forum')}</div>
        <p class="lbl">Or pick names</p>${pickHead(pickSt, true)}<div class="pick" id="pickList" style="max-height:34vh">${pickRows(pickSt, true)}</div>
        <div class="dlg-f" style="margin:14px -18px -18px;justify-content:space-between;align-items:center"><span><b id="mmCount"></b> <button type="button" class="link" data-act="mmAll" style="margin-left:10px">Tick everyone shown</button> <button type="button" class="link" data-act="mmNone" style="margin-left:10px">Clear</button></span><button type="button" class="btn" id="mmNext" data-act="mmStep" data-to="2">Next, write it</button></div>`);
      mmCount(); return; }
    if (mm.step === 2) { CR.dialogBody(html`${steps}
      <fieldset class="how"><legend class="lbl">How should it go?</legend>
        <label class="chk"><input type="radio" name="how" value="each" data-change="mmHow" ${mm.how === 'each' ? CR.raw('checked') : ''}><span><b>Private message to each</b><br><span class="small mute">Everyone gets their own chat. Replies come only to me, and nobody sees who else got it.</span></span></label>
        <label class="chk"><input type="radio" name="how" value="room" data-change="mmHow" ${mm.how === 'room' ? CR.raw('checked') : ''}><span><b>One shared room</b><br><span class="small mute">A new room with all of them in it. Everyone sees every reply and who else is there.</span></span></label></fieldset>
      <div id="mmRoom" ${mm.how === 'room' ? '' : CR.raw('hidden')}><label class="fld"><span>Name of the room</span><input class="in" data-input="mmName" value="${mm.name}" maxlength="50" autocomplete="off"></label></div>
      <label class="fld"><span>Start from a saved reply</span><select class="in" data-change="mmSaved"><option value="">Write my own</option>${CR.db.settings.replies.map(function (r) { return html`<option value="${r.id}">${r.name}</option>`; })}</select></label>
      <label class="fld"><span>Message</span><textarea class="in" id="mmBody" rows="5" data-input="mmBody" autofocus>${mm.body}</textarea><small id="mmHint">${mm.how === 'room' ? 'One message to the whole room.' : html`<span class="token">[first name]</span> becomes each person's own first name.`} <span id="mmLen">${mm.body.length}</span> of 2000 characters.</small></label>
      <p id="mmTok" ${mm.how === 'room' ? CR.raw('hidden') : ''}><button type="button" class="btn line sm" data-act="insToken" data-into="mmBody">Insert first name</button></p>
      <p class="err-msg" id="mmErr" role="alert" hidden></p>
      <div class="dlg-f" style="margin:14px -18px -18px"><button type="button" class="btn line" data-act="mmStep" data-to="1">Back</button><button type="button" class="btn" data-act="mmStep" data-to="3">Next, check it</button></div>`); return; }
    var s = mmSplit(), people = s.go, f = people[0], room = mm.how === 'room';
    CR.dialogBody(html`${steps}${people.length ? html`<p class="count-line">${room ? html`This opens one shared room, ${mm.name}, with <b class="num">${people.length}</b> ${people.length === 1 ? 'person' : 'people'} in it.` : html`This goes to <b class="num">${people.length}</b> ${people.length === 1 ? 'person' : 'people'}, as ${people.length === 1 ? 'a private chat' : people.length + ' separate private chats'}.`}</p>
      <p class="small mute">${room ? 'Everyone in the room sees this message, every reply and each other\'s names.' : 'Nobody sees who else got it. Replies come back to my inbox one by one.'}</p>
      <p class="lbl" style="margin-top:14px">${room ? 'Exactly what the room will see' : 'Exactly what ' + f.first + ' will see'}</p><div class="preview-msg">${CR.fill(mm.body, room ? 'all' : f.first)}</div>
      <p class="lbl">Going to</p><p class="names">${people.map(function (p) { return p.name; }).join(', ')}</p>` : html`<p class="note-box warn">Nobody on this list can be messaged, so there is nothing to send.</p>`}
      ${s.out.length || s.dupes ? html`<p class="lbl" style="margin-top:12px">Left out</p><ul class="small">${s.out.map(function (o) { return html`<li>${o[0].name}: ${o[1]}</li>`; })}${s.dupes ? html`<li>${CR.plural(s.dupes, 'name')} picked twice, sent once</li>` : ''}</ul>` : ''}
      ${people.some(function (p) { return p.status === 'paused'; }) ? html`<p class="note-box warn" style="margin-top:12px">${people.filter(function (p) { return p.status === 'paused'; }).map(function (p) { return p.first; }).join(', ')}: paused, so they can read it but cannot reply.</p>` : ''}
      <div class="dlg-f" style="margin:16px -18px -18px"><button type="button" class="btn line" data-act="mmStep" data-to="2">Back</button><button type="button" class="btn" data-act="mmSend" ${people.length ? CR.raw('autofocus') : CR.raw('disabled')}>${room ? 'Open the room' : 'Send to ' + CR.plural(people.length, 'person', 'people')}</button></div>`);
  }
  CR.acts.messageMany = function (d) {
    var ids = d && d.ids ? String(d.ids).split(',').filter(CR.person) : [];
    while (CR.dialogOpen()) CR.closeDialog();
    mm = { step: ids.length ? 2 : 1, ids: ids, body: (d && d.body) || 'Hi [first name],\n\n', how: 'each', name: 'New room' }; pickSt = null;
    CR.dialog({ title: 'Message several people', cls: 'wide', body: '' }); mmDraw();
  };
  CR.acts.pickTick = function (d, el) { var i = mm.ids.indexOf(el.value); if (el.checked && i < 0) mm.ids.push(el.value); if (!el.checked && i > -1) mm.ids.splice(i, 1); mmCount(); };
  CR.acts.pickGroup = function (d) { var g = CR.db.savedGroups.filter(function (x) { return x.id === d.id; })[0]; g.ids.forEach(function (id) { if (CR.person(id) && mm.ids.indexOf(id) < 0) mm.ids.push(id); }); pickRedraw(); mmCount(); };
  CR.acts.mmAll = function () { pickList(pickSt).forEach(function (p) { if (mm.ids.indexOf(p.id) < 0) mm.ids.push(p.id); }); pickRedraw(); mmCount(); };
  CR.acts.mmNone = function () { mm.ids.length = 0; pickRedraw(); mmCount(); };
  CR.acts.mmBody = function (d, el) { mm.body = el.value; var l = $('#mmLen'); if (l) l.textContent = el.value.length; var er = $('.dlg .err-msg'); if (er) er.hidden = true; };
  function grpIds(g) {
    var P = CR.db.people, v = function (id) { var el = document.getElementById(id); return el ? el.value : ''; };
    if (g === 'vols') return P.filter(function (p) { return p.vol && p.vol.status === 'active'; }).map(function (p) { return p.id; });
    if (g === 'volShow') { var k = v('g-volShow') || CR.db.shows[0].key; return P.filter(function (p) { return p.vol && p.vol.status === 'active' && p.vol.shows.indexOf(k) > -1; }).map(function (p) { return p.id; }); }
    if (g === 'going') { var k2 = v('g-going') || CR.db.shows[0].key; return P.filter(function (p) { return p.trips.indexOf(k2) > -1; }).map(function (p) { return p.id; }); }
    if (g === 'hub') return P.filter(function (p) { return p.uses.indexOf('hub') > -1; }).map(function (p) { return p.id; });
    if (g === 'forum') return P.filter(function (p) { return p.forum; }).map(function (p) { return p.id; });
    if (g === 'forumRoom') { var t = thread(v('g-forumRoom')) || CR.db.threads.filter(function (x) { return x.room === 'forum'; })[0]; return t ? CR.members(t) : []; }
    return [];
  }
  function grpCount(g) { var ids = grpIds(g), can = ids.length ? CR.canReceive({ ids: ids }) : { go: [], out: [] }; return CR.plural(can.go.length, 'person', 'people') + (can.out.length ? ', ' + can.out.length + ' left out' : ''); }
  CR.acts.mmGrpCount = function (d) { $('#gc-' + d.g).textContent = grpCount(d.g); };
  CR.acts.mmGroup = function (d) { var ids = grpIds(d.g), n = 0; ids.forEach(function (id) { if (mm.ids.indexOf(id) < 0) { mm.ids.push(id); n++; } }); pickRedraw(); mmCount(); CR.say(n + ' added. ' + mm.ids.length + ' picked'); if (!ids.length) CR.toast('Nobody is in that group yet'); };
  CR.acts.mmName = function (d, el) { mm.name = el.value; };
  CR.acts.mmHow = function (d, el) { mm.how = el.value; var room = mm.how === 'room'; $('#mmRoom').hidden = !room; $('#mmTok').hidden = room;
    mm.body = room ? mm.body.replace(/^Hi (\[first name\]|\{first\}),/i, 'Hi all,') : mm.body.replace(/^Hi all,/i, 'Hi [first name],'); $('#mmBody').value = mm.body;
    $('#mmHint').firstChild.textContent = ''; $('#mmHint').innerHTML = (room ? 'One message to the whole room. ' : '<span class="token">[first name]</span> becomes each person\'s own first name. ') + '<span id="mmLen">' + mm.body.length + '</span> of 2000 characters.'; };
  CR.acts.mmSaved = function (d, el) { var r = CR.db.settings.replies.filter(function (x) { return x.id === el.value; })[0]; if (r) { mm.body = CR.fill(r.text, mm.how === 'room' ? 'all' : CR.TOKEN); $('#mmBody').value = mm.body; $('#mmLen').textContent = mm.body.length; } };
  CR.acts.mmStep = function (d) {
    var to = +d.to, e = $('#mmErr');
    if (to === 3 && mm.body.replace(/^Hi (\[first name\]|\{first\}|all),/i, '').trim().length < 2) { e.hidden = false; e.textContent = 'Write the message first.'; return; }
    if (to === 3 && CR.badToken(mm.body)) { e.hidden = false; e.textContent = CR.badToken(mm.body); return; }
    if (to === 3) { var longest = mmSplit().go.reduce(function (n, p) { return Math.max(n, CR.fill(mm.body, mm.how === 'room' ? 'all' : p.first).trim().length); }, mm.body.trim().length); if (longest > 2000) { e.hidden = false; e.textContent = 'That message is ' + longest + ' characters. The most a chat message can hold is 2000, so please shorten it.'; return; } }
    if (to === 3 && mm.how === 'room' && mm.name.trim().length < 3) { e.hidden = false; e.textContent = 'Give the room a name.'; return; }
    mm.step = to; mmDraw();
  };
  CR.acts.mmSend = function () {
    var job = mm, ids = mmSplit().go.map(function (p) { return p.id; }); CR.closeDialog();
    CR.countdown(job.how === 'room' ? 'Opening the room' : 'Sending to ' + CR.plural(ids.length, 'person', 'people'), 5, function () {
      CR.api(job.how === 'room' ? 'createRoom' : 'messageMany', { ids: ids, body: job.body, name: job.name }).then(function (r) {
        if (!r.ok) { CR.toast(r.error, { bad: true }); return; }
        if (CR.ui.people) CR.ui.people.sel = [];
        if (job.how === 'room') { CR.toast('Room opened with ' + CR.plural(ids.length, 'person', 'people')); CR.openThread(r.data.threadId); CR.expectReply(r.data.threadId, job.body); return; }
        CR.toast('Sent to ' + CR.plural(r.data.sent, 'person', 'people')); CR.soft();
        ids.slice().sort(function () { return Math.random() - 0.5; }).slice(0, 2).forEach(function (pid, i) { var t = CR.db.threads.filter(function (x) { return x.kind === 'dm' && x.personId === pid; })[0]; if (t) later(i * 2500, function () { CR.expectReply(t.id, job.body); }); });
      });
    });
  };
  CR.jumps.push({ label: 'New chat', hint: 'Action', fn: function () { CR.acts.newChat(); } }, { label: 'Message several people', hint: 'Action', fn: function () { CR.acts.messageMany({}); } }, { label: 'Reported private chats', hint: 'Action', fn: function () { var u = ui(); u.view = 'reports'; u.rep = null; u.pane = 'thread'; CR.go('chat'); } });
  CR.boot = function () { ui(); };
})();

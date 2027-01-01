/* Under 18s: who they are, whether a parent has said yes, the second adult, worries written down, and the rules.
   The rules themselves are in young-data.js, which My guide uses too. */
(function () {
  'use strict';
  var CR = window.CR, html = CR.html, YG = window.YG, D = CR._D, h = CR._h, fail = h.fail, find = h.find, patch = h.patch, add = h.add, set = h.set, text = h.text, now = h.now, AREA = 'Access and safety';
  function who(id) { return CR.person(id) || fail('That person could not be found.'); }
  function teens() { return CR.db.people.filter(function (p) { return YG.teen(p) && p.status !== 'deleting'; }); }
  function noAge() { return CR.db.people.filter(function (p) { return YG.care(p) && !YG.teen(p) && p.status !== 'deleting'; }); }
  function open() { return CR.db.x.young.concerns.filter(function (c) { return c.open; }); }
  function waitVol(p) { return p.vol && p.vol.status === 'waiting'; }
  function needs(p) { var s = YG.said(p); return CR.db.x.young.rules.parent && (!s || (s === 'yes' && waitVol(p) && p.guard.can.vol && !p.guard.spoke)); }
  CR.youngCount = function () { return open().length + teens().filter(needs).length + (CR.db.x.young.rules.two && !YG.second(CR.db) ? 1 : 0); };
  CR.youngLine = function (p) {
    var g = p.guard, s = YG.said(p), can = g && g.can || {}, yes = [can.chat && 'chat with me', can.vol && 'volunteering', can.photos && 'using their photos'].filter(Boolean);
    return !s ? 'No parent has been asked yet' : s === 'asked' ? g.name + ' was asked ' + CR.ago(g.asked) + ', no answer yet' : s === 'no' ? g.name + ' said no ' + CR.ago(g.no) : g.name + ' said yes to ' + CR.listWords(yes) + (g.spoke ? ', and we have spoken' : '');
  };
  /* the one button that moves things on for this person */
  CR.youngNext = function (p, vol) {
    if (!YG.care(p)) return ''; var s = YG.said(p), b = function (act, label, line) { return html`<button type="button" class="btn ${line ? 'line' : ''}" data-act="${act}" data-id="${p.id}">${label}</button>`; };
    if (!YG.teen(p)) return b('ygAge', 'Set their age');
    if (CR.db.x.young.rules.two && !YG.second(CR.db) && !vol) return html`<button type="button" class="btn" data-act="ygPage">Pick the second adult</button>`;
    return !s ? b('ygAsk', 'Ask a parent') : s === 'asked' ? html`${b('ygSee', 'See what the parent gets')}${b('ygAsk', 'Ask again', 1)}` : s === 'yes' && waitVol(p) && p.guard.can.vol && !p.guard.spoke ? b('ygSpoke', 'I have spoken to ' + p.guard.name.split(' ')[0]) : s === 'no' || !p.guard.can.chat || (vol && !p.guard.can.vol) ? b('ygAsk', 'Ask again', 1) : '';
  };

  Object.assign(D, {
    ygAsk: function (p) {
      var k = who(p.id), name = text(p.name, 60, 'Put in the name of their parent or carer.'), mail = text(p.email, 120).toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(mail)) fail('Put in the email address of their parent or carer.'); if (mail === k.email.toLowerCase()) fail('That is ' + k.first + '\'s own email address. It has to be their parent\'s or carer\'s.');
      return { data: { msg: name + ' has been asked' }, undo: [patch('people', k.id, { guard: { name: name, email: mail, asked: now() } }), add('emails', { id: h.nid('e'), title: 'A question about ' + k.first + '\'s account', kind: 'Parent or carer', toEmail: mail, toJack: false, status: 'sent', error: '', date: now(), tries: 1 }, true)], log: ['Asked a parent for ' + k.name, AREA] };
    },
    ygSpoke: function (p) { var k = who(p.id); if (YG.said(k) !== 'yes') fail('Their parent has not said yes yet.'); return { data: { msg: 'Noted. ' + k.first + ' can join the team now' }, undo: [patch('people', k.id, { guard: Object.assign({}, k.guard, { spoke: now() }) })], log: ['Spoke to a parent of ' + k.name, AREA] }; },
    ygAge: function (p) {
      var k = who(p.id), u;
      if (p.age === 'under' && p.sure === false) fail('Tick the box to say the account can be closed.');
      if (p.age === 'under') return { data: { msg: k.first + '\'s account closes in 14 days, and nothing more can be sent' }, undo: [patch('people', k.id, { status: 'deleting', reason: 'Under 16', deleteOn: new Date(Date.now() + 14 * 864e5).toISOString() })], log: ['Closed the account of ' + k.name + ', who is under 16', AREA] };
      if (p.age === 'teen') { if (!/^\d{4}-\d\d$/.test(p.from || '')) fail('Pick the month they turn 18.'); if (p.from <= YG.month(0)) fail('That month has already come, so they are 18.'); if (p.from > YG.month(24)) fail('That would make them younger than 16.'); u = { age: 'teen', adultFrom: p.from }; }
      else if (p.age === 'adult') u = { age: 'adult', adultFrom: '' }; else fail('Pick how old they are.');
      return { data: { msg: k.first + ' is down as ' + (u.age === 'teen' ? '16 or 17' : '18 or over') }, undo: [patch('people', k.id, u)], log: ['Set the age of ' + k.name, AREA] };
    },
    ygAskAge: function () { var l = noAge(); if (!l.length) fail('Everyone has said.'); return { data: { msg: CR.plural(l.length, 'person', 'people') + ' asked how old they are' }, undo: l.map(function (k) { return add('emails', { id: h.nid('e'), title: 'One quick question: ' + k.name, kind: 'Age check', toEmail: k.email, toJack: false, status: 'sent', error: '', date: now(), tries: 1 }, true); }), log: ['Asked ' + CR.plural(l.length, 'person', 'people') + ' how old they are', AREA] }; },
    ygSecond: function (p) { if (p.id) { var k = who(p.id); if (k.age !== 'adult') fail('It has to be someone who is 18 or over.'); if (!CR.team().some(function (a) { return a.id === k.id; })) fail('Pick someone on the team.'); } return { data: { msg: p.id ? CR.pname(p.id) + ' can read every private chat with an under 18' : 'Nobody is picked, so those chats are closed' }, undo: [set('x.young.second', p.id || '')], log: [p.id ? 'Picked ' + CR.pname(p.id) + ' as the second adult' : 'Took the second adult off', AREA] }; },
    ygRule: function (p) { if (!(p.k in CR.db.x.young.rules)) fail('That rule has gone.'); return { data: { msg: p.on ? 'Rule on' : 'Rule off' }, undo: [set('x.young.rules.' + p.k, !!p.on)], log: ['Under 18s, ' + RULES[p.k][0].toLowerCase() + ': ' + (p.on ? 'on' : 'off'), AREA] }; },
    ygTick: function (p) { return { data: { msg: p.on ? 'Ticked off' : 'Back on the list' }, undo: [set('x.young.before.' + p.k, !!p.on)] }; },
    ygConcern: function (p) { /* the log says that a worry was written down, never who it is about, because the team can read the log */
      return { data: { msg: 'Written down. Only I can open it' }, undo: [add('x.young.concerns', { id: h.nid('yc'), who: p.who || '', at: now(), text: text(p.text, 1500, 'Write what happened, in their own words if I can.'), urgent: !!p.urgent, open: true, notes: [] }, true)], log: ['Wrote down a worry about an under 18', AREA] };
    },
    ygConcernNote: function (p) { var c = find('x.young.concerns', p.id, 'That worry'), t = text(p.text, 800, 'Write what I did.'); return { data: { msg: 'Added' }, undo: [patch('x.young.concerns', c.id, { notes: c.notes.concat([{ at: now(), to: text(p.to, 60), text: t }]) })], log: ['Added to a worry about an under 18', AREA] }; },
    ygConcernClose: function (p) { var c = find('x.young.concerns', p.id, 'That worry'); if (p.on) return { data: { msg: 'Open again' }, undo: [patch('x.young.concerns', c.id, { open: true })], log: ['Opened a worry about an under 18 again', AREA] }; if (!c.notes.length) fail('Write what I did about it first, so there is a record.'); return { data: { msg: 'Marked as dealt with. It stays on file' }, undo: [patch('x.young.concerns', c.id, { open: false })], log: ['Dealt with a worry about an under 18', AREA] }; }
  });

  /* ---------- on Today ---------- */
  var queue = CR.queue;
  CR.queue = function () {
    var q = queue(), po = CR.db.putOff || {}; if (CR.can('access') < 1) return q; var top = [], mid = [];
    q.forEach(function (s) { if (!/^vol:/.test(s.id)) return; var p = CR.person(s.ref), why = p && YG.volWhy(CR.db, p); if (!why) return; var st = YG.said(p); s.sub = why;
      s.btns = [!YG.teen(p) ? ['Set their age', 'ygAge', ''] : !st || st === 'no' || (st === 'yes' && !p.guard.can.vol) ? ['Ask a parent', 'ygAsk', ''] : st === 'asked' ? ['See what the parent gets', 'ygSee', ''] : ['I have spoken to ' + p.guard.name.split(' ')[0], 'ygSpoke', ''], ['Not now', 'volLater', 'line']]; });
    open().forEach(function (c) { top.push({ id: 'safe:' + c.id, bay: 'problem', kind: c.urgent ? 'Under 18, urgent' : 'Under 18, a worry', at: c.at, title: c.who ? 'A worry about ' + CR.pname(c.who) : 'A worry about an under 18', text: c.text, ref: c.who, alarm: true, btns: [['Open it', 'ygOpen', 'red']] }); });
    teens().filter(function (p) { return needs(p) && !waitVol(p); }).forEach(function (p) { mid.push({ id: 'ask:' + p.id, bay: 'people', kind: '16 or 17, no parent asked', at: p.joined, title: p.name + ' needs a parent to say yes', text: 'I cannot answer ' + p.first + ' in private chat until a parent or carer has agreed.', ref: p.id, btns: [['Ask a parent', 'ygAsk', ''], ['Open profile', 'openPerson', 'line']] }); });
    var keep = function (s) { return !(po[s.id] && new Date(po[s.id].until).getTime() > Date.now()); };
    top = top.filter(keep); var i = q.map(function (s) { return s.bay; }).lastIndexOf('people'); q.splice.apply(q, [i + 1, 0].concat(mid.filter(keep))); return top.concat(q);
  };
  var q0 = CR.acts.q; CR.acts.q = function (d, el) { var id = d.id.slice(d.id.indexOf(':') + 1); if (/^yg|^openPerson$/.test(d.do)) return CR.acts[d.do]({ id: id }, el); return q0(d, el); };

  /* a worry stays with me: it cannot be given away as a job, and the log never carries the name */
  var G0 = CR.acts.qGive, P0 = D.putOff, L0 = D.laterMany, J0 = D.saveJob, PLAIN = 'a worry about an under 18';
  CR.acts.qGive = function (d, el) { if (/^safe:/.test(d.id)) { CR.toast('A worry about an under 18 stays with me', { bad: true }); return; } return G0(d, el); };
  D.saveJob = function (p) { if (/^safe:/.test(p.from || '')) fail('A worry about an under 18 stays with me. It cannot be given to someone as a job.'); return J0(p); };
  D.putOff = function (p) { return P0(/^safe:/.test(p.id) ? Object.assign({}, p, { title: PLAIN }) : p); };
  D.laterMany = function (p) { return L0(Object.assign({}, p, { items: p.items.map(function (i) { return /^safe:/.test(i.id) ? { id: i.id, title: PLAIN } : i; }) })); };

  /* ---------- the page ---------- */
  var RULES = {
    parent: ['A parent or carer says yes first', 'Before any private chat with me, and before joining the volunteer team'], two: ['A second adult can read the chat', 'So I am never the only adult in a private chat with them'],
    quiet: ['Nothing is sent to them late at night', 'From 9 in the evening to 8 in the morning, my message waits until 8'], hidden: ['They are left off the Members page', 'Their name, town and photo. This one is for the real site, so there is nothing to see here'], dms: ['Other members cannot start a private chat with them', 'They can still talk in the open forum. This one is for the real site too']
  }, FIXED = [['Accounts are for 16 and over', 'If someone is younger, the account closes and their information is deleted'], ['Lifts, pitch sharing and meet ups are for adults', 'They are left out of trip rooms'], ['No photos in private chat', 'Photos for the guide go through the volunteer page, where they are checked'], ['Phone numbers, addresses, other chat apps and meeting up are stopped', 'It catches the plain ones, so I still have to read with care']];
  var BEFORE = [['access', 'Ofcom\'s check on whether children are likely to use the site', 'Sites where members post or message each other have to do this one', 'https://www.ofcom.org.uk/os-toolkit/child-access-assessment/childrens-access-assessment-tool'], ['risk', 'Ofcom\'s children\'s risk assessment', 'Needed when the answer to the first one is yes', 'https://www.ofcom.org.uk/online-safety/protecting-children/protection-of-children-duties-under-the-online-safety-act'],
    ['code', 'The Information Commissioner\'s children\'s code', 'Settings for under 18s start at the most private', 'https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/'], ['policy', 'Write a safeguarding policy and put it on the policies page', 'The NSPCC has guidance for groups that run online communities', 'https://learning.nspcc.org.uk/online-safety/social-media-online-communities-safeguarding'], ['words', 'Change the private messages part of the policies page', 'It says only the two people in a chat can see it. With an under 18, the second adult can too', 'https://www.ukairshowguide.co.uk/policies'], ['second', 'Agree the job with the second adult', 'They know what to look for, and who to ring', '']];
  function worry(c) {
    return html`<li class="yg-c" id="yc-${c.id}"><h3>${c.who ? html`<button type="button" class="link plain" data-act="openPerson" data-id="${c.who}">${CR.pname(c.who)}</button>` : 'Someone under 18'}</h3><p class="small ${c.urgent ? 'bad' : 'mute'}">${c.urgent ? 'Urgent. ' : ''}${c.open ? '' : 'Dealt with. '}Written down ${CR.ago(c.at)}</p><p class="say">${c.text}</p>
      ${c.notes.length ? html`<ul class="yg-n">${c.notes.map(function (n) { return html`<li><b>${CR.day(n.at)} at ${CR.clock(n.at)}${n.to ? ', told ' + n.to.charAt(0).toLowerCase() + n.to.slice(1) : ''}</b><br>${n.text}</li>`; })}</ul>` : ''}
      <div class="btns">${c.open ? html`<button type="button" class="btn" data-act="ygNote" data-id="${c.id}">Write what I did</button><button type="button" class="btn line" data-act="ygDone" data-id="${c.id}" data-on="">It is dealt with</button>` : html`<button type="button" class="btn line sm" data-act="ygDone" data-id="${c.id}" data-on="1">Open it again</button>`}</div></li>`;
  }
  CR.youngPage = function () {
    var y = CR.db.x.young, T = teens(), N = noAge(), o = open(), done = y.concerns.filter(function (c) { return !c.open; }), s2 = YG.second(CR.db), left = BEFORE.filter(function (b) { return !y.before[b[0]]; }).length, u = CR.ui.access;
    var sw = function (k) { var on = y.rules[k]; return html`<div class="sw"><div><b>${RULES[k][0]}</b><p class="small mute">${RULES[k][1]}</p></div><button type="button" class="sw-b" role="switch" aria-checked="${on ? 'true' : 'false'}" aria-label="${RULES[k][0]}" data-act="ygRule" data-k="${k}">${on ? 'On' : 'Off'}</button></div>`; };
    return html`<p class="lede">My policies page says accounts are for people aged 16 and over. This is how the site looks after the ones who are 16 or 17.</p>
      <div class="yg"><div>
        <div class="sec"><div class="sec-h"><h2>Worries</h2><p>${o.length ? CR.plural(o.length, 'open one') : 'Nothing open'}</p></div>${o.length ? html`<ul class="rows">${o.map(worry)}</ul>` : html`<p class="empty">If something about an under 18 does not feel right, I write it down here on the same day.</p>`}
          <div class="btns" style="margin-top:18px"><button type="button" class="btn ${o.length ? 'line' : ''}" data-act="ygConcern">Write down a worry</button>${done.length ? html`<button type="button" class="btn line" data-act="ygOld">${u.old ? 'Hide' : 'Show'} ${CR.plural(done.length, 'older one')}</button>` : ''}</div>${u.old && done.length ? html`<ul class="rows">${done.map(worry)}</ul>` : ''}</div>
        <div class="sec"><div class="sec-h"><h2>Who is 16 or 17</h2><p>${CR.plural(T.length, 'person', 'people')}</p></div><ul class="rows">${T.map(function (p) { return html`<li class="rowx"><div><h3><button type="button" class="link plain" data-act="openPerson" data-id="${p.id}">${p.name}</button></h3><p>${CR.usesText(p)}${waitVol(p) ? ', waiting to join the team' : ''}. Turns 18 in ${YG.adultText(p)}.</p><p class="say">${CR.youngLine(p)}.</p></div><div class="btns">${CR.youngNext(p) || (YG.why(CR.db, p) ? '' : html`<button type="button" class="btn line" data-act="chatWith" data-id="${p.id}">Message ${p.first}</button>`)}</div></li>`; })}</ul><p class="small mute" style="margin-top:14px">I keep the month they turn 18, not their date of birth. The extra care comes off by itself that month.</p></div>
        <div class="sec"><div class="sec-h"><h2>Age not known</h2><p>${CR.plural(N.length, 'person', 'people')}</p></div>${N.length ? html`<p style="margin-top:14px">They joined before anyone was asked. Until they say, private chat stays closed.</p><ul class="rows">${N.map(function (p) { return html`<li class="rowx"><div><h3><button type="button" class="link plain" data-act="openPerson" data-id="${p.id}">${p.name}</button></h3><p>Joined ${CR.ago(p.joined)}</p></div><div class="btns"><button type="button" class="btn line" data-act="ygAge" data-id="${p.id}">Set their age</button></div></li>`; })}</ul><div class="btns" style="margin-top:18px"><button type="button" class="btn" data-act="ygAskAge">Ask them all by email</button></div>` : html`<p class="empty">Everyone has said.</p>`}</div>
      </div><div>
        <div class="sec"><div class="sec-h"><h2>If something is wrong</h2></div><dl class="yg-t"><dt>999</dt><dd>Anyone is in danger now. Ring first, write it down after.</dd><dt>101</dt><dd>The police, when it is not an emergency.</dd><dt>0808 800 5000</dt><dd>NSPCC Helpline, for adults worried about a child. Monday to Friday, 10am to 4pm.</dd><dt>0800 1111</dt><dd>Childline, for the young person to ring. Free, any day.</dd></dl><p class="small mute" style="margin-top:14px">Listen, write down their own words, and never promise to keep it secret. Do not look into it myself or speak to the person it is about.</p></div>
        <div class="sec"><div class="sec-h"><h2>The second adult</h2></div><p style="margin:14px 0">${s2 ? s2.name + ' can open every private chat I have with an under 18. The young person is told this, on their own messages page.' : html`<span class="bad">Nobody is picked, so private chat with under 18s is closed.</span>`}</p><label class="fld"><span>Who it is</span><select class="in" data-change="ygSecond">${CR.opts([['', 'Nobody']].concat(CR.team().filter(function (a) { return a.id !== 'jack' && CR.person(a.id) && CR.person(a.id).age === 'adult'; }).map(function (a) { return [a.id, a.name + ', ' + a.role.toLowerCase()]; })), s2 ? s2.id : '')}</select></label><p class="small mute">If a young person's worry is about me, it goes to them and not to me.</p></div>
        <div class="sec"><div class="sec-h"><h2>The rules</h2></div>${Object.keys(RULES).map(sw)}${FIXED.map(function (f) { return html`<div class="sw"><div><b>${f[0]}</b><p class="small mute">${f[1]}</p></div><span class="mute yg-a">Always on</span></div>`; })}</div>
      </div></div>
      <div class="sec"><div class="sec-h"><h2>Before chat goes live</h2><p>${left ? left + ' left to do' : 'All done'}</p></div><ul class="yg-b">${BEFORE.map(function (b) { return html`<li><label class="chk"><input type="checkbox" data-change="ygTick" data-k="${b[0]}" ${y.before[b[0]] ? CR.raw('checked') : ''}><span><b>${b[1]}</b><br><span class="mute">${b[2]}</span></span></label>${b[3] ? html`<a href="${b[3]}" target="_blank" rel="noopener">${b[0] === 'words' ? 'Open the page' : 'Open the guidance'}</a>` : ''}</li>`; })}</ul></div>`;
  };

  /* ---------- buttons ---------- */
  function shut() { while (CR.dialogOpen()) CR.closeDialog(); }
  CR.acts.ygPage = function () { shut(); CR.ui.access.tab = 'young'; if (CR.route === 'access') CR.render(); else CR.go('access'); };
  CR.acts.ygOpen = function (d) { CR.acts.ygPage(); setTimeout(function () { var e = document.getElementById('yc-' + d.id); if (e) e.scrollIntoView({ block: 'center' }); }, 60); };
  CR.acts.ygAsk = function (d) { var p = CR.person(d.id), g = p.guard || {}; shut(); CR.formBox({ title: 'Ask a parent or carer about ' + p.first, action: 'ygAsk', base: { id: p.id }, ok: 'Ask them', intro: 'They get an email with a link. It says what ' + p.first + ' would like to do, who reads the chat, and lets them say yes or no to each part.', fields: [{ n: 'name', l: 'Their name', v: g.name }, { n: 'email', l: 'Their email address', t: 'email', v: g.email }] }); };
  CR.acts.ygSee = function (d) { location.href = 'my-guide/index.html#parent-' + d.id; };
  CR.acts.ygSpoke = function (d) { CR.run('ygSpoke', { id: d.id }).then(function () { if (CR.dialogOpen()) CR.openPerson(d.id); }); };
  CR.acts.ygAge = function (d) { var p = CR.person(d.id), M = []; for (var i = 1; i <= 24; i++) { var v = YG.month(i); M.push([v, YG.adultText({ adultFrom: v })]); } shut();
    CR.formBox({ title: 'How old is ' + p.first + '?', action: 'ygAge', base: { id: p.id }, pick: { n: 'age', l: 'They told me they are', v: 'adult', o: [['adult', '18 or over'], ['teen', '16 or 17'], ['under', 'Under 16']] }, kinds: function (k) { return k === 'teen' ? [{ n: 'from', l: 'The month they turn 18', t: 'select', o: M, h: 'Only the month is kept, not a date of birth' }] : k === 'under' ? [{ n: 'sure', l: 'I understand the account closes and their information is deleted', t: 'check', v: true }] : []; } }); };
  CR.acts.ygAskAge = function () { CR.run('ygAskAge', {}); };
  CR.acts.ygSecond = function (d, el) { CR.run('ygSecond', { id: el.value }); };
  CR.acts.ygTick = function (d, el) { CR.run('ygTick', { k: d.k, on: el.checked }); };
  CR.acts.ygRule = function (d) { var on = !CR.db.x.young.rules[d.k]; if (on) { CR.run('ygRule', { k: d.k, on: true }); return; } CR.ask({ title: 'Turn this rule off?', text: RULES[d.k][0] + '. It is there to keep 16 and 17 year olds safe, and me too.', label: 'Turn it off' }).then(function (ok) { if (ok) CR.run('ygRule', { k: d.k, on: false }); }); };
  CR.acts.ygOld = function () { CR.ui.access.old = !CR.ui.access.old; CR.render(); };
  CR.acts.ygConcern = function (d) { shut(); CR.formBox({ title: 'Write down a worry', action: 'ygConcern', ok: 'Save it', intro: 'If anyone is in danger now, ring 999 first. This does not tell the police or anyone else.', fields: [{ n: 'who', l: 'Who it is about', t: 'select', o: [['', 'Someone I cannot name']].concat(teens().map(function (p) { return [p.id, p.name]; })), v: d && d.id || '' }, { n: 'text', l: 'What happened, or what they said', t: 'area', rows: 5, max: 1500, h: 'Use their own words. Say when it was.' }, { n: 'urgent', l: 'This is urgent', t: 'check' }] }); };
  CR.acts.ygNote = function (d) { CR.formBox({ title: 'What I did about it', action: 'ygConcernNote', base: { id: d.id }, fields: [{ n: 'to', l: 'Who I told', t: 'select', o: [['', 'Nobody yet'], ['Their parent or carer', 'Their parent or carer'], ['The second adult', 'The second adult'], ['The NSPCC Helpline', 'The NSPCC Helpline'], ['The police', 'The police'], ['The council\'s children\'s services', 'The council\'s children\'s services']] }, { n: 'text', l: 'What I did, and what was said', t: 'area', rows: 4, max: 800 }] }); };
  CR.acts.ygDone = function (d) { CR.run('ygConcernClose', { id: d.id, on: !!d.on }); };
})();

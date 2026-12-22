/* Volunteers, Work to check and Upload terms. Everything a volunteer sends lands here, with what it is, the proof, and what still needs a look before it goes on the guide.
   The wording, the reference numbers and the checks come from uploads-data.js, which My guide uses too. */
(function () {
  'use strict';
  var CR = window.CR, html = CR.html, UP = window.UP, YG = window.YG, D = CR._D, h = CR._h, KIND = {};
  UP.KINDS.forEach(function (k) { KIND[k[0]] = k[1]; }); CR.KIND = KIND;
  var WS = { sent: ['Sent, waiting for me', 'wait'], checking: ['I am checking it', 'wait'], live: ['On the guide', 'ok'], change: ['Change asked', ''], removal: ['They asked to take it down', 'bad'], no: ['Not this time', ''], gone: ['Taken down', ''] };
  var LOOK = [['kids', 'No close ups of children, or a parent has said yes'], ['secure', 'No security checks or restricted areas'], ['facts', 'The aircraft names and facts are right']];
  function one(id) { return CR.db.team.work.filter(function (w) { return w.id === id; })[0]; }
  function guide(id) { return (CR.db.x.guide || {})[id] || {}; }
  function first(w) { return UP.person(CR.db, w).first; }

  /* a photo with no terms, or a 16 or 17 year old without a parent's yes, cannot go on the site from anywhere, not even from Today */
  var decide = D.decide;
  D.decide = function (p) {
    var w = one(p.id), stop = w && p.a === 'live' ? UP.stop(CR.db, w) : ''; if (stop) h.fail(stop);
    if (w && p.a === 'live' && !w.terms) h.fail(first(w) + ' has not agreed to the upload terms yet, so it cannot go on the site.');
    var r = decide(p); if (w && p.a === 'live' && p.alt) r.undo.push(h.patch('team.work', w.id, { alt: h.text(p.alt, 160) })); return r;
  };
  D.workLook = function (p) { var w = h.find('team.work', p.id, 'That piece of work'), l = Object.assign({}, w.look || {}); l[p.k] = !!p.on; h.patch('team.work', w.id, { look: l }); return { data: { msg: 'Saved' } }; };
  D.workThank = function (p) {
    var w = h.find('team.work', p.id, 'That piece of work'), who = UP.person(CR.db, w), r = D.message({ memberId: who.id, body: p.body });
    h.patch('team.work', w.id, { thanked: h.now() }); return { data: { msg: 'Thank you sent to ' + who.name }, log: ['Thanked ' + who.name + ' for ' + w.title, 'Volunteers'], more: r };
  };
  D.termsAsk = function () {
    var l = CR.db.people.filter(function (p) { return p.vol && p.vol.status === 'active' && !UP.agreed(guide(p.id)); }), out = [], n = 0;
    l.forEach(function (p) { try { D.message({ memberId: p.id, body: 'Hi ' + p.first + ', before I can put your work on the guide, could you read the upload terms and tick the box? They are on your profile. Your work stays yours. Jack' }); n++; } catch (e) { out.push(p.name + ': ' + e.message); } });
    if (!n) h.fail(out[0] || 'Everyone on the team has agreed already.'); return { data: { msg: 'Asked ' + CR.plural(n, 'person', 'people') + (out.length ? '. Not sent to ' + out.join(' ') : '') }, log: ['Asked ' + CR.plural(n, 'volunteer') + ' to read the upload terms', 'Volunteers'] };
  };

  /* ---------- the list ---------- */
  function actions(w, open) {
    var b = function (a, name, cls) { return html`<button type="button" class="btn ${cls || 'line'}" data-act="workDo" data-id="${w.id}" data-a="${a}">${name}</button>`; }, f = function (m, name, cls) { return html`<button type="button" class="btn ${cls || 'line'}" data-act="workOpen" data-id="${w.id}" data-mode="${m}">${name}</button>`; };
    return html`${w.status === 'sent' || w.status === 'checking' ? html`${f('live', 'Put live', ' ')}${f('change', 'Ask for a change')}${open && w.status === 'sent' ? b('check', 'Mark as checking') : ''}${b('no', 'Say no')}` : ''}${w.status === 'removal' ? html`${b('gone', 'Take it down', 'red')}${b('keep', 'Keep it live')}` : ''}${w.status === 'live' ? b('gone', 'Take it down') : ''}${w.status === 'no' || w.status === 'change' ? b('check', 'Look again') : ''}`;
  }
  var CHANGES = ['Could you send a bigger copy of the photo?', 'Could you send a copy with the real sound?', 'Which aircraft is this?', 'Could you tell me where it was taken from?'];
  function form(w) {
    var u = CR.ui.volunteers, m = u.open && u.open.id === w.id ? u.open.mode : ''; if (!m) return '';
    return html`<form class="inline-form" data-submit="workForm" data-id="${w.id}" data-a="${m}">${m === 'live' ? html`<label class="fld"><span>Which page does it go on?</span><input class="in" name="page" id="wf-${w.id}" value="${UP.showName(CR.db, w)}"></label>${w.files.length ? html`<label class="fld"><span>What the photo shows, for people who cannot see it</span><input class="in" name="alt" id="wa-${w.id}" maxlength="160" value="${(w.files[0] || {}).cap || w.what || ''}"></label>` : ''}`
      : html`<label class="fld"><span>What should change? They see this note beside their upload.</span><textarea class="in" name="note" id="wf-${w.id}" rows="2"></textarea></label><p class="up-q">${CHANGES.map(function (c) { return html`<button type="button" class="link" data-act="workQuick" data-id="${w.id}" data-t="${c}">${c}</button>`; })}</p>`}<p class="err-msg" role="alert" hidden></p>
      <div class="btns"><button class="btn" type="submit">${m === 'live' ? 'Put it live' : 'Send the note'}</button><button type="button" class="btn line" data-act="workOpen" data-id="${w.id}" data-mode="">Cancel</button></div></form>`;
  }
  CR.workList = function () {
    var u = CR.ui.volunteers, f = u.wf || 'all', q = (u.wq || '').toLowerCase(), order = { sent: 0, removal: 0, checking: 1, change: 2, live: 3, no: 4 };
    if (u.see && one(u.see)) return see(one(u.see));
    var l = CR.db.team.work.filter(function (w) { return w.status !== 'gone'; }).filter(function (w) { return (f === 'all' || (f === 'wait' ? order[w.status] < 2 : f === 'live' ? w.status === 'live' : w.kind === f)) && (!q || (w.ref + ' ' + w.title + ' ' + CR.pname(w.memberId) + ' ' + UP.showName(CR.db, w)).toLowerCase().indexOf(q) > -1); }).sort(function (a, b) { return order[a.status] - order[b.status] || new Date(b.at) - new Date(a.at); });
    return html`<p class="lede">Photos, videos and words the team has sent. Each one also comes to ${UP.MAIL}. Nothing shows on the site until I put it live.</p>
      <div class="tools"><label class="fld"><span>Show</span><select class="in" id="wf-pick" data-change="workF">${[['all', 'Everything'], ['wait', 'Waiting for me'], ['live', 'On the guide']].concat(UP.KINDS.map(function (k) { return [k[0], k[1]]; })).map(function (x) { return html`<option value="${x[0]}" ${f === x[0] ? CR.raw('selected') : ''}>${x[1]}</option>`; })}</select></label><label class="fld grow"><span>Find by name, show or reference</span><input class="in" id="wq" type="search" value="${u.wq || ''}" data-change="workQ" data-safe></label></div>
      <ul class="rows">${l.length ? l.map(function (w) { var stop = w.status === 'sent' || w.status === 'checking' ? UP.stop(CR.db, w) || (w.terms ? '' : first(w) + ' has not agreed to the upload terms yet.') : '';
        return html`<li class="rowx"><div style="display:flex;gap:14px">${w.img ? html`<img class="thumb" src="${w.img}" alt="">` : ''}<div><h3><button type="button" class="link plain" data-act="workSee" data-id="${w.id}">${w.title}</button></h3><p>${KIND[w.kind]}${UP.count(w) > 1 ? ', ' + UP.count(w) + ' files' : ''} from <button type="button" class="link" data-act="openPerson" data-id="${w.memberId}">${CR.pname(w.memberId)}</button> for ${UP.showName(CR.db, w)}, ${CR.ago(w.at)}. <span class="num">${w.ref}</span></p>
          ${w.note ? html`<p class="say">${w.note}</p>` : ''}${w.status === 'change' ? html`<p class="say">My note: ${w.msg}</p>` : ''}${w.status === 'live' ? html`<p>On the page: ${w.page}${w.thanks ? '. ' + CR.plural(w.thanks, 'visitor') + ' said thank you' : ''}</p>` : ''}${stop ? html`<p class="bad">${stop}</p>` : ''}<p style="margin-top:4px"><span class="st ${WS[w.status][1]}">${WS[w.status][0]}</span></p></div></div>
        <div class="btns"><button type="button" class="btn line" data-act="workSee" data-id="${w.id}">Open it</button>${actions(w)}</div>${form(w)}</li>`; }) : html`<li class="empty">Nothing matches.</li>`}</ul>`;
  };

  /* ---------- one piece of work, opened ---------- */
  function checks(w) {
    var l = [], stop = UP.stop(CR.db, w), twin = null, p = UP.person(CR.db, w), taken = w.files.filter(function (f) { return f.taken; })[0], tiny = w.files.filter(function (f) { return f.w && Math.max(f.w, f.h) < 1200; }).length;
    w.files.forEach(function (f) { twin = twin || UP.twin(CR.db, f.hash, w.id); });
    l.push(w.terms ? ['ok', 'Upload terms agreed', 'Version ' + w.terms.v + ', ' + UP.stamp(w.terms.at)] : ['bad', 'Upload terms not agreed', 'It cannot go on the site until ' + p.first + ' ticks them.']);
    if (YG.care(p)) l.push(stop ? ['bad', 'A parent has not said yes to photos', stop] : ['ok', '16 or 17', 'Only the first name is shown.']);
    if (w.files.length) { l.push(twin ? ['bad', 'The same file is in another upload', twin.ref + ', from ' + CR.pname(twin.memberId)] : ['ok', 'Not in any other upload', '']); if (w.kind !== 'video' && w.kind !== 'short') l.push(tiny ? ['bad', CR.plural(tiny, 'photo') + ' may look soft', 'Under 1,200 pixels across. A bigger copy would help.'] : ['ok', 'Big enough for the page', '']); }
    if (taken && w.day) l.push(taken.taken >= w.day && taken.taken <= (w.dayTo || w.day) ? ['ok', 'The photo\'s own date matches', UP.day(taken.taken)] : ['bad', 'The photo\'s own date is different', 'It says ' + UP.day(taken.taken) + '. They said ' + UP.day(w.day) + '.']);
    if (/song/.test(w.sound || '')) l.push(['bad', 'It has someone else\'s song on it', 'Use it without the sound on the website, or ask for the real sound.']);
    return l;
  }
  function see(w) {
    var p = UP.person(CR.db, w), m = UP.email(CR.db, w), words = UP.words(w), cap = (w.caption || w.title + '.') + '\n\n' + UP.showName(CR.db, w) + (w.day ? ', ' + UP.day(w.day) : '') + '\n' + UP.credit(CR.db, w), stopped = UP.stop(CR.db, w) || !w.terms, row = function (a, b) { return b ? html`<div><dt>${a}</dt><dd>${b}</dd></div>` : ''; };
    return html`<p style="margin-bottom:20px"><button type="button" class="link" data-act="workBack">Back to all the work</button></p><div class="up-h"><div><h2>${w.title}</h2><p class="mute">${KIND[w.kind]} from <button type="button" class="link" data-act="openPerson" data-id="${p.id}">${p.name}</button>. <span class="num">${w.ref}</span></p></div><span class="st ${WS[w.status][1]}">${WS[w.status][0]}</span></div>
      <div class="up-a"><div class="btns">${actions(w, true)}<button type="button" class="btn line" data-act="chatWith" data-id="${p.id}">Message ${p.first}</button></div>${form(w)}</div>
      <div class="split up-s"><div>
        ${w.files.length ? html`<section class="sec"><div class="sec-h"><h2>What was sent</h2><p>${CR.plural(UP.count(w), 'file')}${UP.count(w) > w.files.length ? ', the first ' + w.files.length + ' shown' : ''}</p></div><ul class="up-f">${w.files.map(function (f) { return html`<li>${f.thumb ? html`<img src="${f.thumb}" alt="${f.cap}">` : html`<p class="mute">No picture for this file</p>`}<p><b>${f.cap || f.name}</b><br><span class="small mute">${[f.cap ? f.name : '', UP.size(f.size), f.w ? f.w + ' by ' + f.h : '', f.dur ? UP.len(f.dur) : '', f.camera].filter(Boolean).join(', ')}</span>${w.kind === 'review' && f.place ? html`<br><span class="small mute">${UP.PLACES.filter(function (x) { return x[0] === f.place; })[0][1]}</span>` : ''}</p></li>`; })}</ul><p class="small mute" style="margin-top:12px">The preview keeps a small picture of each. On the website the full size file opens from here.</p></section>` : ''}
        ${words || w.marks ? html`<section class="sec"><div class="sec-h"><h2>The words</h2></div>${words ? html`<p class="up-w">${words}</p>` : ''}${w.marks ? html`<dl class="dl" style="margin-top:18px">${UP.MARKS.map(function (x) { return row(x[1], w.marks[x[0]] + ' out of 5'); })}${row('Would go again', w.again)}</dl>` : ''}</section>` : ''}
        <section class="sec"><div class="sec-h"><h2>Where, what and when</h2></div><dl class="dl">${row('Airshow', UP.showName(CR.db, w))}${row('Day', w.day ? UP.day(w.day) + (w.dayTo ? ' to ' + UP.day(w.dayTo) : '') : '')}${row('What', w.what)}${row('Where', w.where)}${row('When', w.when)}${row('Sound', w.sound)}${row('Link', w.link)}${row('Also', w.note)}${row('Name to show', UP.credit(CR.db, w))}${row('Received', UP.stamp(w.at))}</dl></section>
        <section class="sec"><div class="sec-h"><h2>The email I get</h2><p>To ${UP.MAIL}</p></div><p style="margin:12px 0 6px"><b>${m.subject}</b></p><p class="up-w up-m">${m.body}</p></section>
      </div><div>
        <section class="sec"><div class="sec-h"><h2>Before it goes live</h2></div><ul class="up-c">${checks(w).map(function (c) { return html`<li><span class="st ${c[0]}">${c[0] === 'ok' ? 'Fine' : 'Look'}</span><p><b>${c[1]}</b>${c[2] ? html`<br><span class="small mute">${c[2]}</span>` : ''}</p></li>`; })}</ul>${LOOK.map(function (x) { return html`<label class="chk"><input type="checkbox" data-change="workLook" data-id="${w.id}" data-k="${x[0]}" id="lk-${x[0]}" ${(w.look || {})[x[0]] ? CR.raw('checked') : ''}><span>${x[1]}</span></label>`; })}</section>
        <section class="sec"><div class="sec-h"><h2>Ready to post</h2></div>${stopped ? html`<p style="margin-top:14px">This opens once the red lines above are sorted.</p>` : html`<label class="fld" style="margin-top:14px"><span>Words for social media, with their name on</span><textarea class="in" id="upCap" rows="6">${cap}</textarea></label><button type="button" class="btn line" data-act="workCopy">Copy the words</button>`}</section>
        ${w.status === 'live' ? html`<section class="sec"><div class="sec-h"><h2>Say thank you</h2></div>${w.thanked ? html`<p style="margin-top:14px">Sent ${CR.ago(w.thanked)}.</p>` : html`<form data-submit="workThank" data-id="${w.id}" style="margin-top:14px"><label class="fld"><span>Message to ${p.first}</span><textarea class="in" name="body" id="upTy" rows="4">Hi ${p.first}, ${w.title} is on the guide now, on ${w.page}. Thank you for sending it. Jack</textarea></label><button class="btn" type="submit">Send it</button></form>`}<p class="small mute" style="margin-top:12px">${w.thanks ? CR.plural(w.thanks, 'visitor') + ' said thank you on the page.' : 'No visitor has pressed thank you yet.'}</p></section>` : ''}
        <p><a href="my-guide/index.html#seen-${w.id}">See it as a visitor would</a></p>
      </div></div>`;
  }

  /* ---------- the terms ---------- */
  CR.termsPage = function () {
    var l = CR.db.people.filter(function (p) { return p.vol && p.vol.status !== 'waiting'; }), no = l.filter(function (p) { return !UP.agreed(guide(p.id)); });
    return html`<p class="lede">What volunteers agree to before their work goes on the guide. In short, it stays theirs, and I can share it on the website and on social media.</p><div class="split"><section class="sec"><div class="sec-h"><h2>The wording</h2><p>Version ${UP.TERMS.v}</p></div><ol class="up-t">${UP.TERMS.points.map(function (t) { return html`<li><b>${t[0]}</b><p>${t[1]}</p></li>`; })}</ol><p class="btns"><button type="button" class="btn line" data-act="termsCopy">Copy the wording</button><a href="my-guide/index.html#terms">See it as a volunteer does</a></p></section>
      <div><section class="sec"><div class="sec-h"><h2>Who has agreed</h2><p>${l.length - no.length} of ${l.length}</p></div><dl class="dl">${l.map(function (p) { var g = guide(p.id); return html`<div><dt><button type="button" class="link plain" data-act="openPerson" data-id="${p.id}">${p.name}</button></dt><dd>${UP.agreed(g) ? UP.stamp(g.signed) : html`<span class="st bad">Not yet</span>`}</dd></div>`; })}</dl>${no.length ? html`<p style="margin-top:16px"><button type="button" class="btn" data-act="termsAsk">Ask the ${no.length === 1 ? 'one who has not' : no.length + ' who have not'}</button></p>` : ''}</section>
      <section class="sec"><div class="sec-h"><h2>My policies page</h2></div><p style="margin:14px 0">The copyright policy already covers volunteers, in section 10. These terms say the same in shorter words and add the parts about music, selling, safety and hidden photo details.</p><p style="margin-bottom:14px"><b>One line to put right.</b> Section 10 of the website terms says I always ask before sharing a member's post on social media. That is about forum posts. For uploads, the tick is the asking, so the page should say so.</p><p><a href="${UP.POLICY}" target="_blank" rel="noopener">Read my policies page</a></p></section></div></div>`;
  };

  CR.acts.workSee = function (d) { var u = CR.ui.volunteers; u.tab = 'work'; u.see = d.id; u.open = null; if (CR.route !== 'volunteers') CR.go('volunteers'); else CR.render(); window.scrollTo(0, 0); };
  CR.acts.workBack = function () { CR.ui.volunteers.see = ''; CR.ui.volunteers.open = null; CR.render(); };
  CR.acts.workF = function (d, el) { CR.ui.volunteers.wf = el.value; CR.render(); };
  CR.acts.workQ = function (d, el) { CR.ui.volunteers.wq = el.value; CR.render(); };
  CR.acts.workLook = function (d, el) { CR.api('workLook', { id: d.id, k: d.k, on: el.checked }).then(function (r) { if (!r.ok) CR.toast(r.error, { bad: true }); CR.render(); }); };
  CR.acts.workQuick = function (d) { var t = document.getElementById('wf-' + d.id); t.value = (t.value ? t.value.trim() + ' ' : '') + d.t; t.focus(); };
  CR.acts.workThank = function (d, form) { CR.run('workThank', { id: d.id, body: CR.form(form).body }); };
  function copy(t, el) { var hand = function () { if (el) { el.focus(); el.select(); CR.toast('Press Ctrl C to copy it'); } else CR.toast('Copying is blocked here', { bad: true }); }; try { navigator.clipboard.writeText(t).then(function () { CR.toast('Copied'); }, hand); } catch (e) { hand(); } }
  CR.acts.workCopy = function () { var el = document.getElementById('upCap'); copy(el.value, el); };
  CR.acts.termsCopy = function () { copy('Upload terms, version ' + UP.TERMS.v + '\n\n' + UP.TERMS.points.map(function (t, i) { return (i + 1) + '. ' + t[0] + '\n' + t[1]; }).join('\n\n')); };
  CR.acts.termsAsk = function () { CR.run('termsAsk', {}); };
})();

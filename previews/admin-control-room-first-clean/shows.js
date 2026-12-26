/* Shows and facts. The rule: a fact with no official source link cannot be saved as confirmed.
   Until it has one, visitors read: We are awaiting official confirmation. As soon as it is available, this will be updated. */
(function () {
  'use strict';
  var CR = window.CR, html = CR.html, $ = CR.$;
  var AWAIT = 'We are awaiting official confirmation. As soon as it is available, this will be updated.';
  var FACTS = [['dateText', 'Dates'], ['venue', 'Venue'], ['postcode', 'Postcode'], ['gatesOpen', 'Gates open'], ['entry', 'Entry'], ['prices', 'Ticket prices'], ['ticketsUrl', 'Where to buy tickets']];
  function key() { var u = CR.ui.shows; if (!u.key) u.key = 'riat'; return u.key; }
  function ext(url) { return html`<a href="${url}" target="_blank" rel="noopener">${url.replace(/^https:\/\/(www\.)?/, '')}</a>`; }
  function factRow(s, f) {
    var v = s.facts[f[0]], u = CR.ui.shows, open = u.edit === f[0];
    return html`<div class="fact"><dt>${f[1]}</dt><dd>${v.v ? html`<b>${v.v}</b><br><span class="src">Official source: ${ext(v.src)}. ${v.checked ? 'Last checked ' + CR.date(v.checked) : 'Check date not recorded'}</span>` : html`<span class="await">${AWAIT}</span>`}</dd>
      <dd class="btns">${v.v ? html`<button type="button" class="btn line sm" data-act="sfChecked" data-f="${f[0]}" data-l="${f[1]}">Checked today</button>` : ''}<button type="button" class="btn sm" data-act="sfEdit" data-f="${open ? '' : f[0]}" aria-expanded="${open ? 'true' : 'false'}">${v.v ? 'Change' : 'Add'}</button></dd>
      ${open ? html`<form class="fact-form" data-submit="sfSave" data-f="${f[0]}" data-l="${f[1]}" novalidate><label class="fld"><span>${f[1]}</span><input class="in" name="value" id="sf-val" value="${v.v}" autocomplete="off"></label>
        <label class="fld"><span>Link to the official source</span><input class="in" name="sourceUrl" value="${v.src}" placeholder="https://" autocomplete="off" inputmode="url"><small>The show's own website, or the official operator or venue. Not a news site or social media.</small></label>
        <p class="err-msg" role="alert" hidden></p><div class="btns"><button type="submit" class="btn">Save as confirmed</button>${v.v ? html`<button type="button" class="btn line" data-act="sfAwait" data-f="${f[0]}" data-l="${f[1]}">Set back to awaiting</button>` : ''}<button type="button" class="btn line" data-act="sfEdit" data-f="">Cancel</button></div></form>` : ''}</div>`;
  }
  CR.area('shows', {
    title: 'Shows and facts',
    render: function () {
      var k = key(), s = CR.show(k), conf = function (x) { return FACTS.filter(function (f) { return x.facts[f[0]].v; }).length; };
      var ev = CR.ui.shows.ev || '', evForm = function (e) { return html`<form class="fact-form" data-submit="sfEvSave" data-id="${e.id || ''}" novalidate style="margin-top:12px"><div class="row-in"><label class="fld"><span>Name of the date</span><input class="in" name="name" id="ev-name" maxlength="80" value="${e.name || s.name}"></label><label class="fld" style="flex:0 1 170px"><span>First day</span><input class="in" type="date" name="start" value="${e.start || ''}"></label><label class="fld" style="flex:0 1 170px"><span>Last day</span><input class="in" type="date" name="end" value="${e.end || ''}"></label></div>
          <label class="fld" style="margin-top:10px"><span>Note, if any</span><input class="in" name="note" maxlength="120" value="${e.note || ''}"></label>
          <label class="fld"><span>Link to the official source</span><input class="in" name="url" placeholder="https://" inputmode="url" autocomplete="off" value="${e.url || ''}"><small>A date only goes in the calendar with its official link.</small></label>
          <p class="err-msg" role="alert" hidden></p><div class="btns"><button type="submit" class="btn">Save the date</button><button type="button" class="btn line" data-act="sfEv" data-id="">Cancel</button></div></form>`; };
      return html`<label class="fld sf-select"><span>Show</span><select class="in" data-change="sfPick">${CR.db.shows.map(function (x) { return html`<option value="${x.key}" ${x.key === k ? CR.raw('selected') : ''}>${x.name}</option>`; })}</select></label><p class="sf-select"><button type="button" class="btn line sm" data-act="sfAddShow">Add a show</button></p>
      <div class="sf"><nav class="sf-list" aria-label="Shows">${CR.db.shows.map(function (x) { return html`<button type="button" data-act="sfPick" data-key="${x.key}" aria-current="${x.key === k ? 'true' : 'false'}"><b>${x.name}</b><span>${conf(x)} of ${FACTS.length} facts confirmed</span></button>`; })}<button type="button" class="sf-add" data-act="sfAddShow">Add a show</button></nav>
      <div><div class="sec"><div class="sec-h"><h2>${s.name}</h2><p>${ext(s.facts.officialUrl)}</p></div>
        <p class="note-box" style="margin-top:12px">A fact only shows as confirmed when it has a link to the official source. Without one, visitors read: ${AWAIT}</p>
        <dl>${FACTS.map(function (f) { return factRow(s, f); })}</dl></div>
      <div class="sec"><div class="sec-h"><h2>Status on the show page</h2></div>
        <form data-submit="sfStatus" class="row-in" style="margin-top:12px"><label class="fld" style="flex:0 0 170px"><span>Tag</span><select class="in" name="statusTag">${['', 'New date', 'Tickets on sale', 'Sold out', 'Changed', 'Cancelled'].map(function (t) { return html`<option value="${t}" ${s.facts.statusTag === t ? CR.raw('selected') : ''}>${t || 'No tag'}</option>`; })}</select></label>
          <label class="fld"><span>Short message</span><input class="in" name="statusMessage" value="${s.facts.statusMessage}" maxlength="200"></label><label class="fld"><span>Official source, needed for Cancelled</span><input class="in" name="sourceUrl" placeholder="https://" value="${s.facts.statusSource || ''}"></label><button class="btn" type="submit">Save status</button></form>
        <p class="small" style="margin-top:8px" id="sfStatusNow">${s.facts.statusTag || s.facts.statusMessage ? html`Showing now: <b>${s.facts.statusTag || 'No tag'}</b>${s.facts.statusMessage ? '. ' + s.facts.statusMessage : ''} ${s.facts.statusSource ? html`<span class="src">Official source: ${ext(s.facts.statusSource)}</span>` : html`<span class="mute">No source link saved with it.</span>`}` : html`<span class="mute">No status is showing on the page.</span>`}</p></div>
      <div class="sec"><div class="sec-h"><h2>Dates in the calendar</h2><p>From the calendar page, each with its official link</p></div>
        ${s.events.length ? html`<table class="tbl stack"><tbody>${s.events.map(function (e, n) { var id = e.id || 'i' + n; return html`<tr><td><b>${e.name}</b>${e.note ? html`<br><span class="small mute">${e.note}</span>` : ''}</td><td data-l="Date">${e.text}</td><td data-l="Source" class="small">${ext(e.url)}</td>
          <td class="acts"><button type="button" class="btn line sm" data-act="sfEv" data-id="${ev === id ? '' : id}" aria-expanded="${ev === id ? 'true' : 'false'}" aria-label="Change ${e.name}, ${e.text}">Change</button><button type="button" class="btn line sm" data-act="sfEvDel" data-id="${id}" aria-label="Remove ${e.name}, ${e.text}">Remove</button></td></tr>${ev === id ? html`<tr><td colspan="4">${evForm({ id: id, name: e.name, start: e.start, end: e.end, note: e.note, url: e.url })}</td></tr>` : ''}`; })}</tbody></table>` : html`<p class="empty await">${AWAIT}</p>`}
        ${ev === 'new' ? evForm({}) : html`<p style="margin-top:12px"><button type="button" class="btn sm" data-act="sfEv" data-id="new">Add a date</button></p>`}</div>
      <div class="sec"><div class="sec-h"><h2>Line up</h2><p>${s.lineup.filter(function (a) { return a.status === 'Confirmed'; }).length} confirmed, ${s.lineup.filter(function (a) { return a.status === 'Listed'; }).length} listed</p></div>
        ${s.lineup.length ? html`<table class="tbl stack"><thead><tr><th>Aircraft or team</th><th>Operator</th><th>Flying or static</th><th>Status</th><th></th></tr></thead><tbody>${s.lineup.map(function (a) { return html`<tr><td><b>${a.aircraftName}</b>${a.event ? html`<br><span class="small mute">${a.event}</span>` : ''}${a.sourceUrl ? html`<br><span class="small">${ext(a.sourceUrl)}</span>` : ''}</td><td data-l="Operator">${a.operator || 'Not named yet'}</td><td data-l="Role">${a.staticDisplay ? 'Static' : 'Flying'}</td>
          <td data-l="Status"><select class="in" style="min-width:130px" aria-label="Status of ${a.aircraftName}" data-change="sfLine" data-id="${a.id}">${['Confirmed', 'Listed', 'Cancelled'].map(function (x) { return html`<option ${a.status === x ? CR.raw('selected') : ''}>${x}</option>`; })}</select></td><td class="acts"><button type="button" class="btn line sm" data-act="sfLineDel" data-id="${a.id}">Remove</button></td></tr>`; })}</tbody></table>` : html`<p class="empty await">No aircraft yet. ${AWAIT}</p>`}
        <form data-submit="sfLineAdd" novalidate style="margin-top:14px"><h3 style="margin-bottom:8px">Add an aircraft or team</h3><div class="row-in"><label class="fld"><span>Aircraft or team</span><input class="in" name="aircraftName" data-keep id="la-n"></label><label class="fld"><span>Operator</span><input class="in" name="operator" data-keep id="la-o"></label>
          <label class="fld" style="flex:0 0 130px"><span>Role</span><select class="in" name="role"><option value="flying">Flying</option><option value="static">Static</option></select></label><label class="fld" style="flex:0 0 140px"><span>Status</span><select class="in" name="status"><option>Listed</option><option>Confirmed</option></select></label></div>
          <label class="fld" style="margin-top:10px"><span>Link to the official source, needed for Confirmed</span><input class="in" name="sourceUrl" placeholder="https://" data-keep id="la-s"></label><p class="err-msg" role="alert" hidden></p><button class="btn" type="submit">Add to the line up</button></form></div>
      <div class="sec"><div class="sec-h"><h2>News</h2></div>${s.news.length ? html`<ul class="rows">${s.news.map(function (n) { return html`<li class="rowx"><div><h3>${n.title}</h3><p>${CR.date(n.at)}. Source: ${ext(n.sourceUrl)}</p>${n.body ? html`<p class="say">${n.body}</p>` : ''}</div><div class="btns"><button type="button" class="btn line sm" data-act="sfNewsDel" data-id="${n.id}">Remove</button></div></li>`; })}</ul>` : html`<p class="empty">No news for this show yet.</p>`}
        <form data-submit="sfNewsAdd" novalidate style="margin-top:6px"><h3 style="margin-bottom:8px">Add news</h3><label class="fld"><span>Heading</span><input class="in" name="title" maxlength="120" data-keep id="nw-t"></label><label class="fld"><span>A sentence or two</span><textarea class="in" name="body" rows="2" maxlength="500" data-keep id="nw-b"></textarea></label>
          <label class="fld"><span>Link to the official source</span><input class="in" name="sourceUrl" placeholder="https://" data-keep id="nw-s"></label><p class="err-msg" role="alert" hidden></p><button class="btn" type="submit">Add news</button></form></div></div></div>`;
    }
  });
  function send(action, payload, form, clear) {
    CR.api(action, payload).then(function (r) {
      if (!r.ok) { var e = form && $('.err-msg', form); if (e) { e.hidden = false; e.textContent = r.error; e.scrollIntoView({ block: 'nearest' }); } else CR.toast(r.error, { bad: true }); if (!form) CR.render(); return; }
      (clear || []).forEach(function (id) { var el = document.getElementById(id); if (el) el.value = ''; });
      CR.ui.shows.edit = ''; CR.toast(r.data.msg, r.undo ? { undo: function () { CR.undo(r.logId); } } : null); CR.render();
    });
  }
  CR.acts.sfPick = function (d, el) { CR.ui.shows.key = d.key || el.value; CR.ui.shows.edit = ''; CR.ui.shows.ev = ''; CR.render(); window.scrollTo(0, 0); };
  CR.acts.sfEv = function (d) { CR.ui.shows.ev = d.id; CR.render(); var f = $('#ev-name'); if (f && d.id) f.focus(); };
  CR.acts.sfEvSave = function (d, form) { var f = CR.form(form); f.show = key(); if (d.id) f.id = d.id;
    CR.api('saveEvent', f).then(function (r) { if (!r.ok) { var e = $('.err-msg', form); e.hidden = false; e.textContent = r.error; return; } CR.ui.shows.ev = ''; CR.toast(r.data.msg || 'Date saved', { undo: function () { CR.undo(r.logId); } }); CR.render(); }); };
  CR.acts.sfEvDel = function (d) { CR.ui.shows.ev = ''; send('removeEvent', { show: key(), id: d.id }); };
  /* a new show starts with every fact awaiting official confirmation */
  CR.acts.sfAddShow = function () {
    CR.acts.sfAddGo = function (x, form) { var f = CR.form(form); CR.api('addShow', f).then(function (r) { if (!r.ok) { var e = $('.err-msg', form); e.hidden = false; e.textContent = r.error; return; }
      CR.closeDialog(); CR.ui.shows.key = r.data.key; CR.ui.shows.edit = ''; CR.toast(r.data.msg, { undo: function () { CR.ui.shows.key = 'riat'; CR.undo(r.logId); } }); CR.render(); window.scrollTo(0, 0); }); };
    CR.dialog({ title: 'Add a show', body: html`<form data-submit="sfAddGo" novalidate><p style="margin-bottom:12px">The show starts with every fact reading: ${AWAIT} I add each fact afterwards, with its official link.</p>
      <label class="fld"><span>Name of the show</span><input class="in" name="name" maxlength="80" autocomplete="off" autofocus></label><label class="fld"><span>Short name, for tight spaces</span><input class="in" name="short" maxlength="20" autocomplete="off"></label>
      <label class="fld"><span>The show's official website</span><input class="in" name="officialUrl" placeholder="https://" inputmode="url" autocomplete="off"></label><p class="err-msg" role="alert" hidden></p>
      <div class="btns" style="justify-content:flex-end"><button type="button" class="btn line" data-act="closeDialog">Cancel</button><button type="submit" class="btn">Add the show</button></div></form>` });
  };
  CR.acts.sfEdit = function (d) { CR.ui.shows.edit = d.f; CR.render(); var f = $('#sf-val'); if (f) f.focus(); };
  CR.acts.sfSave = function (d, form) { var f = CR.form(form); send('saveFact', { show: key(), field: d.f, label: d.l, value: f.value, sourceUrl: f.sourceUrl, confirmed: true }, form); };
  CR.acts.sfAwait = function (d) { send('saveFact', { show: key(), field: d.f, label: d.l, confirmed: false }); };
  CR.acts.sfChecked = function (d) { send('factChecked', { show: key(), field: d.f, label: d.l }); };
  CR.acts.sfStatus = function (d, form) { var f = CR.form(form); f.show = key(); send('saveStatus', f); };
  CR.acts.sfLine = function (d, el) { send('lineupStatus', { show: key(), id: d.id, status: el.value }); };
  CR.acts.sfLineDel = function (d) { send('removeLineup', { show: key(), id: d.id }); };
  CR.acts.sfLineAdd = function (d, form) { var f = CR.form(form); f.show = key(); send('saveLineup', f, form, ['la-n', 'la-o', 'la-s']); };
  CR.acts.sfNewsAdd = function (d, form) { var f = CR.form(form); f.show = key(); send('saveNews', f, form, ['nw-t', 'nw-b', 'nw-s']); };
  CR.acts.sfNewsDel = function (d) { send('removeNews', { show: key(), id: d.id }); };
})();

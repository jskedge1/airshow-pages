/* Show Day: one show's running order. Edits are a working copy kept on this device. Visitors only see what I publish.
   The running order here is EXAMPLE data with generic slots. It is not a real programme. */
(function () {
  'use strict';
  var CR = window.CR, html = CR.html, $ = CR.$, $$ = CR.$$;
  var ST = { scheduled: 'Still to fly', flying: 'Flying now', done: 'Done', cancelled: 'Cancelled' };
  function key() { var u = CR.ui['show-day']; if (!u.key) u.key = 'cosford'; return u.key; }
  function cur() { return CR.db.showday.orders[key()] || null; }
  function copy(o) { return JSON.parse(JSON.stringify(o)); }
  function addMin(t, m) { var p = t.split(':'), n = (+p[0] * 60 + +p[1] + m + 1440) % 1440; return ('0' + Math.floor(n / 60)).slice(-2) + ':' + ('0' + n % 60).slice(-2); }
  function changes(o) {
    if (!o || !o.draft) return 0; if (!o.live) return o.draft.items.length + (o.draft.noticeOn ? 1 : 0) || 1;
    var n = 0, L = {}, a = o.live, b = o.draft; a.items.forEach(function (i) { L[i.id] = i; });
    b.items.forEach(function (i) { var w = L[i.id]; if (!w) n++; else { if (w.time !== i.time || w.name !== i.name || w.status !== i.status) n++; delete L[i.id]; } });
    n += Object.keys(L).length;
    var ids = function (v) { return v.items.map(function (i) { return i.id; }).filter(function (id) { return a.items.some(function (x) { return x.id === id; }) && b.items.some(function (x) { return x.id === id; }); }).join(); };
    if (ids(a) !== ids(b)) n++;
    if (a.notice !== b.notice || a.noticeOn !== b.noticeOn) n++;
    return n;
  }
  function save(draft, k) { return CR.api('saveOrder', { show: k || key(), order: draft }).then(function (r) { if (!r.ok) CR.toast(r.error, { bad: true }); CR.render(); return r; }); }
  function edit(fn) { var k = key(), o = cur(), d = copy(o.draft); fn(d); return save(d, k); }
  function phone(v, label) {
    var s = CR.show(key()), now = v.items.filter(function (i) { return i.status === 'flying'; })[0], next = v.items.filter(function (i) { return i.status === 'scheduled'; })[0];
    return html`<div class="phone" aria-label="${label}"><div class="phone-top"><small>Show Day</small><b>${s.name}</b></div><div class="phone-ex">Example running order, not the real programme</div>
      ${v.noticeOn && v.notice ? html`<div class="phone-note">${v.notice}</div>` : ''}
      <div class="phone-now">${now ? html`<small>Flying now</small><b>${now.name}</b>` : html`<small>Nothing flying right now</small>`}${next ? html`<span>Up next at ${next.time}: ${next.name}</span>` : ''}</div>
      <ol>${v.items.map(function (i) { return html`<li class="s-${i.status}"><time>${i.time}${i.was && i.was !== i.time ? html`<s>${i.was}</s>` : ''}</time><span>${i.name}${i.status === 'cancelled' ? html`<em>Cancelled</em>` : i.status === 'flying' ? html`<em style="color:#0E7C78">Flying now</em>` : i.was && i.was !== i.time ? html`<em>Running late</em>` : ''}</span></li>`; })}</ol></div>`;
  }
  CR.area('show-day', {
    title: 'Show Day',
    render: function () {
      var u = CR.ui['show-day'], k = key(), o = cur(), n = changes(o), view = u.view || 'draft';
      var pick = html`<div class="tools"><label class="fld" style="min-width:min(340px,100%)"><span>Show</span><select class="in" data-change="sdShow">${CR.db.shows.map(function (s) { return html`<option value="${s.key}" ${s.key === k ? CR.raw('selected') : ''}>${s.name}${CR.db.showday.orders[s.key] ? ' (has a running order)' : ''}</option>`; })}</select></label><button type="button" class="btn line" data-act="wall">Open the big screen</button></div>`, eg = html`<p class="note-box" style="margin:18px 0"><b>Example data.</b> These slots are made up and generic, so the tools can be tried. Real running orders come from the organiser on the day.</p>`;
      if (!o) return html`${pick}${eg}<p class="empty">There is no running order for ${CR.sname(k)} yet.</p><button type="button" class="btn" data-act="sdStart">Start a running order</button>`;
      var d = o.draft, fly = d.items.filter(function (i) { return i.status === 'flying'; })[0], nxt = d.items.filter(function (i) { return i.status === 'scheduled'; })[0];
      var nowBar = fly || nxt ? html`<div class="sdnow" id="sdNow"><div><small>Flying now</small><b>${fly ? fly.name : 'Nothing yet'}</b></div><div><small>Next up${nxt ? ' at ' + nxt.time : ''}</small><b>${nxt ? nxt.name : 'That is the last slot'}</b></div>
        <button type="button" class="btn" id="sdNext" data-act="sdNext">${nxt ? nxt.name + ' is flying now' : fly.name + ' has finished'}</button></div>` : '';
      return html`${pick}${nowBar}<div class="pub ${n ? 'has' : ''}" role="status"><div><b>${n ? CR.plural(n, 'change') + ' waiting to publish' : o.live ? 'Visitors see this version' : 'Not published yet'}</b>
          <span class="small">${n ? 'Kept on this device, even with no signal. Visitors see nothing new until I publish.' : o.publishedAt ? 'Published ' + CR.ago(o.publishedAt) + '.' : ''}</span></div>
          <div class="btns">${n ? html`<button type="button" class="btn" data-act="sdPublish">Publish ${CR.plural(n, 'change')}</button>${o.live ? html`<button type="button" class="btn line" data-act="sdDiscard">Throw them away</button>` : ''}` : ''}${o.prev ? html`<button type="button" class="btn line" data-act="sdRevert">Back to the previous version</button>` : ''}</div></div>
        <div class="sd"><div>
          <details class="sd-delay" id="sdDelayBox" ${u.delayOpen || window.innerWidth > 920 ? CR.raw('open') : ''}><summary>Running late? Delay what is still to fly</summary>
          <div class="tools"><label class="fld"><span>Delay everything still to fly by</span><select class="in" id="sdMin">${[5, 10, 15, 20, 30, 45, 60].map(function (m) { return html`<option value="${m}" ${m === 15 ? CR.raw('selected') : ''}>${m} minutes</option>`; })}</select></label><button type="button" class="btn" data-act="sdDelay">Delay</button><button type="button" class="btn line" data-act="sdDelay" data-back="1">Bring forward</button></div></details>
          <ol class="ro" id="roList">${d.items.length ? d.items.map(function (i, x) { return html`<li class="s-${i.status}" draggable="true" data-id="${i.id}">
            <button type="button" class="grip" aria-label="Drag to move ${i.name}" tabindex="-1">Drag</button>
            <div><input class="in t24" type="text" inputmode="numeric" maxlength="5" autocomplete="off" placeholder="14:05" id="ro-${i.id}-t" aria-label="Time for ${i.name}, 24 hour clock" value="${i.time}" data-change="sdField" data-id="${i.id}" data-k="time">${i.was && i.was !== i.time ? html`<span class="ro-was">was ${i.was}</span>` : ''}</div>
            <div class="ro-name"><input class="in" id="ro-${i.id}-n" aria-label="Name of the slot at ${i.time}" value="${i.name}" maxlength="60" data-change="sdField" data-id="${i.id}" data-k="name"></div>
            <div class="ro-acts"><select class="in" id="ro-${i.id}-s" aria-label="Status of ${i.name}" data-change="sdField" data-id="${i.id}" data-k="status">${Object.keys(ST).map(function (s) { return html`<option value="${s}" ${i.status === s ? CR.raw('selected') : ''}>${ST[s]}</option>`; })}</select>
              <button type="button" class="ib" id="ro-${i.id}-u" data-act="sdMove" data-id="${i.id}" data-by="-1" aria-label="Move ${i.name} up" ${x ? '' : CR.raw('disabled')}>Up</button><button type="button" class="ib" id="ro-${i.id}-d" data-act="sdMove" data-id="${i.id}" data-by="1" aria-label="Move ${i.name} down" ${x < d.items.length - 1 ? '' : CR.raw('disabled')}>Down</button>
              <button type="button" class="ib" data-act="sdRemove" data-id="${i.id}" aria-label="Remove ${i.name}">Remove</button></div></li>`; }) : html`<li style="display:block" class="mute">No slots yet. Add the first one below.</li>`}</ol>
          ${eg}
          <form class="row-in" data-submit="sdAdd" style="margin-top:14px"><label class="fld" style="flex:0 0 130px;min-width:120px"><span>Time, 24 hour</span><input class="in" type="text" inputmode="numeric" maxlength="5" autocomplete="off" placeholder="14:05" name="time" required></label><label class="fld"><span>New slot</span><input class="in" name="name" maxlength="60" placeholder="For example, Helicopter display" required></label><button class="btn" type="submit">Add a slot</button></form>
          <div class="sec" style="margin-top:30px"><div class="sec-h"><h2>Notice for this show's visitors</h2></div>
            <form data-submit="sdNotice" style="margin-top:12px"><label class="fld"><span>Notice</span><textarea class="in" name="notice" rows="2" maxlength="200" placeholder="For example, flying is paused for a rain shower">${d.notice}</textarea></label>
            <label class="chk"><input type="checkbox" name="noticeOn" ${d.noticeOn ? CR.raw('checked') : ''}><span>Show it at the top of Show Day for this show</span></label><button class="btn" type="submit" style="margin-top:6px">Save the notice to my changes</button></form></div>
        </div><div>
          <div class="btns" style="margin-bottom:10px" role="group" aria-label="Which version to preview"><button type="button" class="btn line sm" data-act="sdView" data-v="draft" aria-pressed="${view === 'draft' ? 'true' : 'false'}">After I publish</button><button type="button" class="btn line sm" data-act="sdView" data-v="live" aria-pressed="${view === 'live' ? 'true' : 'false'}" ${o.live ? '' : CR.raw('disabled')}>What visitors see now</button></div>
          ${phone(view === 'live' && o.live ? o.live : d, 'Preview of a visitor phone')}</div></div>`;
    },
    after: function (main) {
      var box = $('#sdDelayBox', main); if (box) box.addEventListener('toggle', function () { CR.ui['show-day'].delayOpen = box.open; });
      var list = $('#roList', main), from = null; if (!list) return;
      $$('li[draggable]', list).forEach(function (li) {
        li.addEventListener('dragstart', function (e) { from = li.dataset.id; li.classList.add('drag'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', from); } catch (x) { /* not needed */ } });
        li.addEventListener('dragend', function () { li.classList.remove('drag'); $$('.over', list).forEach(function (x) { x.classList.remove('over'); }); });
        li.addEventListener('dragover', function (e) { if (from && from !== li.dataset.id) { e.preventDefault(); $$('.over', list).forEach(function (x) { x.classList.remove('over'); }); li.classList.add('over'); } });
        li.addEventListener('drop', function (e) { e.preventDefault(); var to = li.dataset.id, f = from; from = null; if (!f || f === to) return;
          edit(function (d) { var a = d.items.map(function (i) { return i.id; }).indexOf(f), it = d.items.splice(a, 1)[0], b = d.items.map(function (i) { return i.id; }).indexOf(to); d.items.splice(b, 0, it); }); });
      });
    }
  });
  CR.acts.sdShow = function (d, el) { CR.ui['show-day'].key = el.value; CR.ui['show-day'].view = 'draft'; CR.render(); };
  CR.acts.sdView = function (d) { CR.ui['show-day'].view = d.v; CR.render(); };
  CR.acts.sdStart = function () { save({ notice: '', noticeOn: false, items: [] }); };
  CR.acts.sdField = function (d, el) {
    var tv = d.k === 'time' ? CR.time(el.value) : el.value;
    if (d.k === 'time' && !tv) { CR.toast('Use the 24 hour clock, like 14:05', { bad: true }); CR.render(); return; }
    if (d.k === 'name' && !el.value.trim()) { CR.toast('A slot needs a name', { bad: true }); CR.render(); return; }
    edit(function (dr) { dr.items.forEach(function (i) { if (d.k === 'status' && el.value === 'flying' && i.status === 'flying' && i.id !== d.id) i.status = 'done'; if (i.id === d.id) i[d.k] = d.k === 'name' ? el.value.trim() : tv; }); });
  };
  CR.acts.sdMove = function (d) { edit(function (dr) { var a = dr.items.map(function (i) { return i.id; }).indexOf(d.id), b = a + +d.by; if (b < 0 || b >= dr.items.length) return; var it = dr.items.splice(a, 1)[0]; dr.items.splice(b, 0, it); }).then(function () { var b = document.getElementById('ro-' + d.id + (d.by === '1' ? '-d' : '-u')); if (b && !b.disabled) b.focus(); }); };
  CR.acts.sdRemove = function (d) { var k = key(), was = copy(cur().draft); edit(function (dr) { dr.items = dr.items.filter(function (i) { return i.id !== d.id; }); }).then(function () { CR.toast('Slot removed from my changes', { undo: function () { save(was, k); } }); }); };
  CR.acts.sdAdd = function (d, form) { var f = CR.form(form); f.time = CR.time(f.time); if (!f.time || !f.name.trim()) { CR.toast('Give the slot a name and a 24 hour time, like 14:05', { bad: true }); return; }
    edit(function (dr) { dr.items.push({ id: 's' + Date.now(), time: f.time, was: '', name: f.name.trim(), status: 'scheduled' }); dr.items.sort(function (a, b) { return a.time < b.time ? -1 : a.time > b.time ? 1 : 0; }); }); };
  CR.acts.sdDelay = function (d) { var k = key(), m = +$('#sdMin').value * (d.back ? -1 : 1), was = copy(cur().draft), n = 0;
    edit(function (dr) { dr.items.forEach(function (i) { if (i.status === 'scheduled' || i.status === 'flying') { if (!i.was) i.was = i.time; i.time = addMin(i.time, m); if (i.was === i.time) i.was = ''; n++; } }); }).then(function () { CR.toast(n ? CR.plural(n, 'slot') + ' moved ' + Math.abs(m) + ' minutes ' + (m > 0 ? 'later' : 'earlier') + '. Publish when ready' : 'Nothing is still to fly', n ? { undo: function () { save(was, k); } } : null); }); };
  /* one tap: the flying slot is done and the next one is flying. If nothing else is waiting, it is published straight away. */
  CR.acts.sdNext = function () {
    var k = key(), o = cur(), was = copy(o.draft), clean = changes(o) === 0 && !!o.live, name = '';
    var d = copy(o.draft), nx = d.items.filter(function (i) { return i.status === 'scheduled'; })[0];
    d.items.forEach(function (i) { if (i.status === 'flying') i.status = 'done'; }); if (nx) { nx.status = 'flying'; name = nx.name; }
    var back = function () { var b = document.getElementById('sdNext'); if (b) b.focus(); };
    save(d, k).then(function (r) {
      if (!r.ok) return;
      if (!clean) { CR.toast((name ? name + ' is marked as flying' : 'Marked as finished') + ' in my changes. Publish when ready', { undo: function () { save(was, k); } }); back(); return; }
      CR.api('publishOrder', { show: k }).then(function (p) {
        if (!p.ok) { CR.toast(p.error, { bad: true }); CR.render(); return; }
        CR.toast((name ? name + ' is flying now' : 'Marked as finished') + '. Visitors can see it', { undo: function () { CR.undo(p.logId).then(function () { save(was, k); }); } }); CR.render(); back();
      });
    });
  };
  CR.acts.sdNotice = function (d, form) { var f = CR.form(form); if (f.noticeOn && !f.notice.trim()) { CR.toast('Write the notice, or leave the box unticked', { bad: true }); return; } edit(function (dr) { dr.notice = f.notice.trim(); dr.noticeOn = !!f.noticeOn; }).then(function () { CR.toast('Notice saved to my changes. Publish when ready'); }); };
  CR.acts.sdDiscard = function () { var k = key(), o = cur(), was = copy(o.draft); save(copy(o.live), k).then(function () { CR.toast('Changes thrown away', { undo: function () { save(was, k); } }); }); };
  CR.acts.sdRevert = function () { CR.run('revertOrder', { show: key() }); };
  /* publishing shows before and after, side by side, and waits for a yes */
  CR.acts.sdPublish = function () {
    var o = cur(), n = changes(o);
    CR.acts.sdPubGo = function () { CR.closeDialog(); CR.run('publishOrder', { show: key() }); };
    CR.dialog({ title: 'Publish ' + CR.plural(n, 'change') + ' to ' + CR.sname(key()), cls: 'wide', body: html`<div class="two ba">${o.live ? html`<div><p class="lbl">Visitors see this now</p>${phone(o.live, 'Before')}</div>` : ''}<div><p class="lbl">After I publish</p>${phone(o.draft, 'After')}</div></div>
      <div class="btns" style="justify-content:flex-end;margin-top:16px"><button type="button" class="btn line" data-act="closeDialog">Not yet</button><button type="button" class="btn" data-act="sdPubGo" autofocus>Publish now</button></div>
      <p class="small mute" style="margin-top:8px;text-align:right">One tap takes it back to the previous version afterwards.</p>` });
  };
})();

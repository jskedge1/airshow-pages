/* Activity log: everything done from the control room, newest first, with Undo where it can still be undone. */
(function () {
  'use strict';
  var CR = window.CR, html = CR.html;
  CR.area('log', {
    title: 'Activity log',
    render: function () {
      var u = CR.ui.log, q = (u.q || '').toLowerCase(), f = u.f || 'all', all = CR.db.log.slice().sort(function (a, b) { return new Date(b.at) - new Date(a.at); });
      var areas = all.map(function (l) { return l.area; }).filter(function (a, i, x) { return x.indexOf(a) === i; }).sort();
      var l = all.filter(function (x) { return (f === 'all' || x.area === f) && (!q || x.text.toLowerCase().indexOf(q) > -1); }), day = '';
      return html`<p class="lede">Everything I have done from here, newest first. Anything that can still be put back has an Undo.</p>
        <div class="tools"><label class="fld grow"><span>Search the log</span><input class="in" type="search" id="logQ" data-search data-safe data-input="logQ" value="${u.q || ''}"></label><label class="fld"><span>Area</span><select class="in" data-change="logF"><option value="all">Every area</option>${areas.map(function (a) { return html`<option ${f === a ? CR.raw('selected') : ''}>${a}</option>`; })}</select></label></div>
        <form data-submit="logAdd" class="row-in" style="margin-bottom:18px"><label class="fld"><span>Add my own note to the log</span><input class="in" name="what" maxlength="200" placeholder="For example, phoned the organiser about parking" data-keep id="log-w"></label><button class="btn" type="submit">Add note</button></form>
        ${l.length ? html`<ul class="rows">${l.map(function (x) { var d = CR.day(x.at), head = d !== day ? html`<li class="log-day"><h2>${d}</h2></li>` : ''; day = d;
          return html`${head}<li class="rowx"><div><p style="color:var(--ink)">${x.text}</p><p class="small">${CR.clock(x.at)}, ${x.area}${x.undone ? ', undone' : ''}</p></div><div class="btns">${x.undo && !x.undone ? html`<button type="button" class="btn line sm" data-act="logUndo" data-id="${x.id}">Undo</button>` : ''}</div></li>`; })}</ul>` : html`<p class="empty">Nothing in the log matches.</p>`}`;
    }
  });
  CR.acts.logQ = function (d, el) { CR.ui.log.q = el.value; CR.render(); };
  CR.acts.logF = function (d, el) { CR.ui.log.f = el.value; CR.render(); };
  CR.acts.logUndo = function (d) { CR.undo(d.id); };
  CR.acts.logAdd = function (d, form) { CR.api('log', { what: CR.form(form).what, type: 'note', area: 'Notes' }).then(function (r) { if (!r.ok) { CR.toast(r.error, { bad: true }); return; } var el = document.getElementById('log-w'); if (el) el.value = ''; CR.toast('Added to the log'); CR.render(); }); };
})();
